import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { readFile, writeFile, mkdir, rm } from 'fs/promises'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// --- Helper para rutas de persistencia ---
function getDataPath(filename: string): string {
  return join(app.getPath('userData'), filename)
}

async function ensureDataDir(): Promise<void> {
  await mkdir(app.getPath('userData'), { recursive: true })
}

async function loadJsonFile(filename: string): Promise<unknown> {
  try {
    const data = await readFile(getDataPath(filename), 'utf-8')
    return JSON.parse(data)
  } catch {
    return null
  }
}

async function saveJsonFile(filename: string, data: unknown): Promise<{ success: boolean; error?: string }> {
  try {
    await ensureDataDir()
    await writeFile(getDataPath(filename), JSON.stringify(data, null, 2), 'utf-8')
    return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' }
  }
}

// --- IPC: Enviar peticion HTTP ---
ipcMain.handle(
  'send-request',
  async (
    _event,
    config: {
      method: string
      url: string
      headers: { key: string; value: string; enabled: boolean }[]
      body: string
      bodyType: string
      formData: { key: string; value: string; enabled: boolean }[]
    }
  ) => {
    const startTime = performance.now()
    try {
      const headers: Record<string, string> = {}
      for (const h of config.headers) {
        if (h.enabled && h.key.trim()) {
          headers[h.key.trim()] = h.value
        }
      }

      const fetchOptions: RequestInit = { method: config.method, headers }

      if (['POST', 'PUT', 'PATCH'].includes(config.method)) {
        if (config.bodyType === 'multipart' && Array.isArray(config.formData)) {
          // Construir FormData para multipart
          const formData = new FormData()
          for (const field of config.formData) {
            if (field.enabled && field.key.trim()) {
              formData.append(field.key.trim(), field.value)
            }
          }
          fetchOptions.body = formData
          // No setear Content-Type manualmente, fetch lo genera con el boundary
          delete headers['Content-Type']
          delete headers['content-type']
          fetchOptions.headers = headers
        } else if (config.body.trim()) {
          fetchOptions.body = config.body
        }
      }

      const response = await fetch(config.url, fetchOptions)
      const responseBody = await response.text()
      const endTime = performance.now()

      const responseHeaders: Record<string, string> = {}
      response.headers.forEach((value, key) => {
        responseHeaders[key] = value
      })

      return {
        status: response.status,
        statusText: response.statusText,
        headers: responseHeaders,
        body: responseBody,
        time: Math.round(endTime - startTime),
        size: new TextEncoder().encode(responseBody).length
      }
    } catch (error) {
      const endTime = performance.now()
      return {
        status: 0,
        statusText: 'Error',
        headers: {},
        body: error instanceof Error ? error.message : 'Error desconocido al hacer la peticion',
        time: Math.round(endTime - startTime),
        size: 0,
        error: true
      }
    }
  }
)

// --- Helper para rutas scoped por proyecto ---
function getProjectPath(projectId: string, filename: string): string {
  return join(app.getPath('userData'), 'projects', projectId, filename)
}

async function ensureProjectDir(projectId: string): Promise<void> {
  await mkdir(join(app.getPath('userData'), 'projects', projectId), { recursive: true })
}

async function loadProjectFile(projectId: string, filename: string): Promise<unknown> {
  try {
    const data = await readFile(getProjectPath(projectId, filename), 'utf-8')
    return JSON.parse(data)
  } catch {
    return null
  }
}

async function saveProjectFile(projectId: string, filename: string, data: unknown): Promise<{ success: boolean; error?: string }> {
  try {
    await ensureProjectDir(projectId)
    await writeFile(getProjectPath(projectId, filename), JSON.stringify(data, null, 2), 'utf-8')
    return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' }
  }
}

// --- IPC: Proyectos CRUD ---
ipcMain.handle('load-projects', async () => (await loadJsonFile('projects.json')) || [])
ipcMain.handle('save-projects', async (_event, data: unknown) => saveJsonFile('projects.json', data))
ipcMain.handle('delete-project-data', async (_event, projectId: string) => {
  try {
    const projectDir = join(app.getPath('userData'), 'projects', projectId)
    await rm(projectDir, { recursive: true, force: true })
    return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Error' }
  }
})

// --- IPC: Historial (scoped por proyecto) ---
ipcMain.handle('save-history', async (_event, projectId: string, data: unknown) => saveProjectFile(projectId, 'history.json', data))
ipcMain.handle('load-history', async (_event, projectId: string) => (await loadProjectFile(projectId, 'history.json')) || [])

// --- IPC: Colecciones (scoped por proyecto) ---
ipcMain.handle('save-collections', async (_event, projectId: string, data: unknown) => saveProjectFile(projectId, 'collections.json', data))
ipcMain.handle('load-collections', async (_event, projectId: string) => (await loadProjectFile(projectId, 'collections.json')) || [])

// --- IPC: Environments (scoped por proyecto) ---
ipcMain.handle('save-environments', async (_event, projectId: string, data: unknown) => saveProjectFile(projectId, 'environments.json', data))
ipcMain.handle('load-environments', async (_event, projectId: string) => (await loadProjectFile(projectId, 'environments.json')) || [])

// --- IPC: Export coleccion como archivo ---
ipcMain.handle('export-collection', async (_event, data: { name: string; content: string }) => {
  try {
    const result = await dialog.showSaveDialog({
      title: 'Exportar coleccion',
      defaultPath: `${data.name}.json`,
      filters: [{ name: 'JSON', extensions: ['json'] }]
    })
    if (result.canceled || !result.filePath) return { success: false, canceled: true }
    await writeFile(result.filePath, data.content, 'utf-8')
    return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Error al exportar' }
  }
})

// --- IPC: Import archivo JSON ---
ipcMain.handle('import-file', async () => {
  try {
    const result = await dialog.showOpenDialog({
      title: 'Importar coleccion',
      filters: [{ name: 'JSON', extensions: ['json'] }],
      properties: ['openFile']
    })
    if (result.canceled || result.filePaths.length === 0) return { success: false, canceled: true }
    const content = await readFile(result.filePaths[0], 'utf-8')
    return { success: true, content }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Error al importar' }
  }
})

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.nexus.app')
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })
  createWindow()
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
