import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  // HTTP
  sendRequest: (config: {
    method: string
    url: string
    headers: { key: string; value: string; enabled: boolean }[]
    body: string
    bodyType: string
    formData: { key: string; value: string; enabled: boolean }[]
  }) => ipcRenderer.invoke('send-request', config),

  // Proyectos
  loadProjects: () => ipcRenderer.invoke('load-projects'),
  saveProjects: (projects: unknown[]) => ipcRenderer.invoke('save-projects', projects),
  deleteProjectData: (projectId: string) => ipcRenderer.invoke('delete-project-data', projectId),

  // Historial (scoped por proyecto)
  saveHistory: (projectId: string, history: unknown[]) =>
    ipcRenderer.invoke('save-history', projectId, history),
  loadHistory: (projectId: string) => ipcRenderer.invoke('load-history', projectId),

  // Colecciones (scoped por proyecto)
  saveCollections: (projectId: string, collections: unknown[]) =>
    ipcRenderer.invoke('save-collections', projectId, collections),
  loadCollections: (projectId: string) => ipcRenderer.invoke('load-collections', projectId),

  // Environments (scoped por proyecto)
  saveEnvironments: (projectId: string, environments: unknown[]) =>
    ipcRenderer.invoke('save-environments', projectId, environments),
  loadEnvironments: (projectId: string) => ipcRenderer.invoke('load-environments', projectId),

  // Import/Export
  exportCollection: (data: { name: string; content: string }) =>
    ipcRenderer.invoke('export-collection', data),
  importFile: () => ipcRenderer.invoke('import-file')
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
