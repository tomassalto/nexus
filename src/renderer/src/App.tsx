import { useState, useEffect, useCallback } from 'react'
import { SettingsProvider } from './contexts/SettingsContext'
import HomeScreen from './components/HomeScreen'
import TitleBar from './components/TitleBar'
import CollectionSidebar from './components/CollectionSidebar'
import TabBar from './components/TabBar'
import RequestPanel from './components/RequestPanel'
import ResponsePanel from './components/ResponsePanel'
import ResizablePanel from './components/ResizablePanel'
import EnvironmentManager from './components/EnvironmentManager'
import CodeGenerator from './components/CodeGenerator'
import SettingsModal from './components/SettingsModal'
import {
  type Tab, type HistoryItem, type RequestConfig, type Collection,
  type Environment, type CollectionItem, type Project,
  createNewTab, createDefaultAuth, replaceVariables, BODY_TYPE_CONTENT_TYPES
} from './types'

// =========================================================================
// Workspace: la vista de un proyecto abierto (todo lo que habia antes)
// =========================================================================
function Workspace({
  project,
  onBack,
  onUpdateProject,
  onOpenSettings
}: {
  project: Project
  onBack: () => void
  onUpdateProject: (p: Project) => void
  onOpenSettings: () => void
}): React.JSX.Element {
  const projectId = project.id

  // --- Estado de tabs ---
  const [tabs, setTabs] = useState<Tab[]>([createNewTab()])
  const [activeTabId, setActiveTabId] = useState<string>(tabs[0].id)

  // --- Estado de datos del proyecto ---
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [environments, setEnvironments] = useState<Environment[]>([])
  const [activeEnvId, setActiveEnvId] = useState<string | null>(null)

  // --- Modales ---
  const [showEnvManager, setShowEnvManager] = useState(false)
  const [showCodeGen, setShowCodeGen] = useState(false)

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0]
  const activeEnv = environments.find((e) => e.id === activeEnvId) || null

  // --- Cargar datos del proyecto ---
  useEffect(() => {
    window.api.loadHistory(projectId).then((data) => {
      if (Array.isArray(data)) setHistory(data as HistoryItem[])
    })
    window.api.loadCollections(projectId).then((data) => {
      if (Array.isArray(data)) setCollections(data as Collection[])
    })
    window.api.loadEnvironments(projectId).then((data) => {
      if (Array.isArray(data)) setEnvironments(data as Environment[])
    })
    const savedEnv = localStorage.getItem(`active-env-${projectId}`)
    if (savedEnv) setActiveEnvId(savedEnv)
  }, [projectId])

  // --- Persistencia (scoped por proyecto) ---
  const saveHistory = useCallback((h: HistoryItem[]) => {
    setHistory(h)
    window.api.saveHistory(projectId, h)
  }, [projectId])

  const saveCollections = useCallback((c: Collection[]) => {
    setCollections(c)
    window.api.saveCollections(projectId, c)
    // Actualizar updatedAt del proyecto
    onUpdateProject({ ...project, updatedAt: Date.now() })
  }, [projectId, project, onUpdateProject])

  const saveEnvironments = useCallback((e: Environment[]) => {
    setEnvironments(e)
    window.api.saveEnvironments(projectId, e)
  }, [projectId])

  const handleSelectEnv = (id: string | null): void => {
    setActiveEnvId(id)
    if (id) localStorage.setItem(`active-env-${projectId}`, id)
    else localStorage.removeItem(`active-env-${projectId}`)
  }

  // --- Tabs ---
  const handleSelectTab = (id: string): void => setActiveTabId(id)

  const handleCloseTab = (id: string): void => {
    const remaining = tabs.filter((t) => t.id !== id)
    if (remaining.length === 0) {
      const nt = createNewTab()
      setTabs([nt])
      setActiveTabId(nt.id)
    } else {
      setTabs(remaining)
      if (activeTabId === id) setActiveTabId(remaining[remaining.length - 1].id)
    }
  }

  const handleNewTab = (): void => {
    const nt = createNewTab()
    setTabs((prev) => [...prev, nt])
    setActiveTabId(nt.id)
  }

  const handleUpdateRequest = (request: RequestConfig): void => {
    setTabs((prev) => prev.map((t) => (t.id === activeTabId ? { ...t, request } : t)))
  }

  // --- Enviar peticion ---
  const handleSend = async (): Promise<void> => {
    const tab = tabs.find((t) => t.id === activeTabId)
    if (!tab || tab.loading || !tab.request.url.trim()) return

    setTabs((prev) =>
      prev.map((t) => (t.id === activeTabId ? { ...t, loading: true, response: null } : t))
    )

    const envVars = activeEnv?.variables || []
    let url = replaceVariables(tab.request.url, envVars)
    const activeParams = tab.request.params.filter((p) => p.enabled && p.key.trim())
    if (activeParams.length > 0) {
      try {
        const urlObj = new URL(url)
        activeParams.forEach((p) => {
          urlObj.searchParams.append(
            replaceVariables(p.key, envVars),
            replaceVariables(p.value, envVars)
          )
        })
        url = urlObj.toString()
      } catch {
        const ps = activeParams
          .map((p) => `${encodeURIComponent(replaceVariables(p.key, envVars))}=${encodeURIComponent(replaceVariables(p.value, envVars))}`)
          .join('&')
        url = url.includes('?') ? `${url}&${ps}` : `${url}?${ps}`
      }
    }

    const authHeaders: { key: string; value: string; enabled: boolean }[] = []
    const auth = tab.request.auth
    if (auth?.type === 'bearer' && auth.bearer?.token) {
      authHeaders.push({ key: 'Authorization', value: `Bearer ${replaceVariables(auth.bearer.token, envVars)}`, enabled: true })
    } else if (auth?.type === 'basic' && auth.basic) {
      const encoded = btoa(`${replaceVariables(auth.basic.username, envVars)}:${replaceVariables(auth.basic.password, envVars)}`)
      authHeaders.push({ key: 'Authorization', value: `Basic ${encoded}`, enabled: true })
    } else if (auth?.type === 'apikey' && auth.apikey) {
      if (auth.apikey.addTo === 'header') {
        authHeaders.push({ key: replaceVariables(auth.apikey.key, envVars), value: replaceVariables(auth.apikey.value, envVars), enabled: true })
      } else {
        url += (url.includes('?') ? '&' : '?') +
          `${encodeURIComponent(replaceVariables(auth.apikey.key, envVars))}=${encodeURIComponent(replaceVariables(auth.apikey.value, envVars))}`
      }
    }

    const finalHeaders = [
      ...tab.request.headers.map((h) => ({
        ...h,
        key: replaceVariables(h.key, envVars),
        value: replaceVariables(h.value, envVars)
      })),
      ...authHeaders
    ]

    const bodyType = tab.request.bodyType || 'json'
    const hasUserContentType = finalHeaders.some(
      (h) => h.enabled && h.key.toLowerCase() === 'content-type'
    )
    if (!hasUserContentType && bodyType !== 'multipart') {
      if (tab.request.body.trim()) {
        finalHeaders.push({ key: 'Content-Type', value: BODY_TYPE_CONTENT_TYPES[bodyType], enabled: true })
      }
    }

    const finalBody = replaceVariables(tab.request.body, envVars)
    const finalFormData = (tab.request.formData || []).map((f) => ({
      ...f,
      key: replaceVariables(f.key, envVars),
      value: replaceVariables(f.value, envVars)
    }))

    try {
      const response = await window.api.sendRequest({
        method: tab.request.method, url, headers: finalHeaders,
        body: finalBody, bodyType, formData: finalFormData
      })

      setTabs((prev) =>
        prev.map((t) => (t.id === activeTabId ? { ...t, loading: false, response } : t))
      )

      const historyItem: HistoryItem = {
        id: crypto.randomUUID(), request: { ...tab.request }, response, timestamp: Date.now()
      }
      saveHistory([historyItem, ...history].slice(0, 100))
      onUpdateProject({ ...project, updatedAt: Date.now() })
    } catch {
      setTabs((prev) =>
        prev.map((t) =>
          t.id === activeTabId
            ? { ...t, loading: false, response: { status: 0, statusText: 'Error', headers: {}, body: 'Error inesperado', time: 0, size: 0, error: true } }
            : t
        )
      )
    }
  }

  // --- Historial ---
  const handleSelectHistory = (item: HistoryItem): void => {
    const nt: Tab = {
      id: crypto.randomUUID(),
      request: {
        ...item.request, id: crypto.randomUUID(),
        auth: item.request.auth || createDefaultAuth(),
        bodyType: item.request.bodyType || 'json',
        formData: item.request.formData || [{ key: '', value: '', enabled: true }]
      },
      response: item.response, loading: false
    }
    setTabs((prev) => [...prev, nt])
    setActiveTabId(nt.id)
  }

  // --- Colecciones ---
  const handleOpenRequest = (request: RequestConfig): void => {
    const nt: Tab = {
      id: crypto.randomUUID(),
      request: {
        ...request, id: crypto.randomUUID(),
        auth: request.auth || createDefaultAuth(),
        bodyType: request.bodyType || 'json',
        formData: request.formData || [{ key: '', value: '', enabled: true }]
      },
      response: null, loading: false
    }
    setTabs((prev) => [...prev, nt])
    setActiveTabId(nt.id)
  }

  const handleAddToCollection = (collectionId: string, request: RequestConfig): void => {
    const newItem: CollectionItem = {
      id: crypto.randomUUID(),
      name: request.name || request.url || 'New Request',
      type: 'request',
      request: { ...request, id: crypto.randomUUID() }
    }
    saveCollections(collections.map((col) =>
      col.id === collectionId ? { ...col, items: [...col.items, newItem] } : col
    ))
  }

  const handleCreateCollectionWithRequest = (request: RequestConfig): void => {
    const newItem: CollectionItem = {
      id: crypto.randomUUID(),
      name: request.name || request.url || 'New Request',
      type: 'request',
      request: { ...request, id: crypto.randomUUID() }
    }
    saveCollections([...collections, {
      id: crypto.randomUUID(), name: 'Nueva coleccion', items: [newItem], expanded: true
    }])
  }

  const handleExportCollection = async (collection: Collection): Promise<void> => {
    await window.api.exportCollection({ name: collection.name, content: JSON.stringify(collection, null, 2) })
  }

  const handleImportCollection = async (): Promise<void> => {
    const result = await window.api.importFile()
    if (!result.success || !result.content) return
    try {
      const data = JSON.parse(result.content)
      if (data.id && data.name && Array.isArray(data.items)) {
        saveCollections([...collections, { ...data, id: crypto.randomUUID() }])
        return
      }
      if (data.info && data.item) {
        saveCollections([...collections, convertPostmanCollection(data)])
        return
      }
    } catch { /* formato no reconocido */ }
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TitleBar
        projectName={project.name}
        environments={environments}
        activeEnvId={activeEnvId}
        onSelectEnv={handleSelectEnv}
        onOpenEnvManager={() => setShowEnvManager(true)}
        onOpenSettings={onOpenSettings}
        onBackToProjects={onBack}
      />

      <div className="flex flex-1 min-h-0">
        <CollectionSidebar
          collections={collections} history={history}
          onUpdateCollections={saveCollections} onSelectHistory={handleSelectHistory}
          onClearHistory={() => saveHistory([])} onOpenRequest={handleOpenRequest}
          onExportCollection={handleExportCollection} onImportCollection={handleImportCollection}
        />

        <div className="flex flex-col flex-1 min-w-0">
          <TabBar
            tabs={tabs} activeTabId={activeTabId} collections={collections}
            onSelectTab={handleSelectTab} onCloseTab={handleCloseTab} onNewTab={handleNewTab}
            onAddToCollection={handleAddToCollection}
            onCreateCollectionWithRequest={handleCreateCollectionWithRequest}
          />

          <ResizablePanel
            topPanel={
              <RequestPanel
                request={activeTab.request} loading={activeTab.loading}
                onUpdateRequest={handleUpdateRequest} onSend={handleSend}
                onGenerateCode={() => setShowCodeGen(true)}
              />
            }
            bottomPanel={<ResponsePanel response={activeTab.response} loading={activeTab.loading} />}
          />
        </div>
      </div>

      {showEnvManager && (
        <EnvironmentManager environments={environments} onUpdate={saveEnvironments} onClose={() => setShowEnvManager(false)} />
      )}
      {showCodeGen && (
        <CodeGenerator request={activeTab.request} onClose={() => setShowCodeGen(false)} />
      )}
    </div>
  )
}

// =========================================================================
// AppContent: maneja proyectos y routing Home <-> Workspace
// =========================================================================
function AppContent(): React.JSX.Element {
  const [projects, setProjects] = useState<Project[]>([])
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)

  // Cargar proyectos al iniciar
  useEffect(() => {
    window.api.loadProjects().then((data) => {
      if (Array.isArray(data)) setProjects(data as Project[])
    })
    // Recuperar ultimo proyecto abierto
    const lastProject = localStorage.getItem('last-project-id')
    if (lastProject) setActiveProjectId(lastProject)
  }, [])

  const saveProjects = useCallback((p: Project[]) => {
    setProjects(p)
    window.api.saveProjects(p)
  }, [])

  const handleCreateProject = (name: string): void => {
    const now = Date.now()
    const p: Project = { id: crypto.randomUUID(), name, createdAt: now, updatedAt: now }
    saveProjects([...projects, p])
  }

  const handleRenameProject = (id: string, name: string): void => {
    saveProjects(projects.map((p) => p.id === id ? { ...p, name, updatedAt: Date.now() } : p))
  }

  const handleDeleteProject = (id: string): void => {
    saveProjects(projects.filter((p) => p.id !== id))
    window.api.deleteProjectData(id)
    if (activeProjectId === id) {
      setActiveProjectId(null)
      localStorage.removeItem('last-project-id')
    }
  }

  const handleOpenProject = (project: Project): void => {
    setActiveProjectId(project.id)
    localStorage.setItem('last-project-id', project.id)
  }

  const handleBackToHome = (): void => {
    setActiveProjectId(null)
    localStorage.removeItem('last-project-id')
  }

  const handleUpdateProject = useCallback((p: Project) => {
    setProjects((prev) => prev.map((pr) => pr.id === p.id ? p : pr))
    window.api.saveProjects(projects.map((pr) => pr.id === p.id ? p : pr))
  }, [projects])

  const activeProject = projects.find((p) => p.id === activeProjectId)

  // Si hay un proyecto activo guardado pero no se encontro (fue eliminado), limpiar
  useEffect(() => {
    if (activeProjectId && projects.length > 0 && !activeProject) {
      setActiveProjectId(null)
      localStorage.removeItem('last-project-id')
    }
  }, [activeProjectId, projects, activeProject])

  return (
    <>
      {activeProject ? (
        <Workspace
          key={activeProject.id}
          project={activeProject}
          onBack={handleBackToHome}
          onUpdateProject={handleUpdateProject}
          onOpenSettings={() => setShowSettings(true)}
        />
      ) : (
        <HomeScreen
          projects={projects}
          onOpenProject={handleOpenProject}
          onCreateProject={handleCreateProject}
          onRenameProject={handleRenameProject}
          onDeleteProject={handleDeleteProject}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
    </>
  )
}

// =========================================================================
// Convertir Postman Collection v2.1
// =========================================================================
function convertPostmanCollection(data: Record<string, unknown>): Collection {
  const info = data.info as Record<string, string>
  const items = data.item as Record<string, unknown>[]

  function convertItems(postmanItems: Record<string, unknown>[]): CollectionItem[] {
    return postmanItems.map((item) => {
      if (Array.isArray(item.item)) {
        return {
          id: crypto.randomUUID(),
          name: (item.name as string) || 'Folder',
          type: 'folder' as const,
          children: convertItems(item.item as Record<string, unknown>[]),
          expanded: false
        }
      }
      const req = item.request as Record<string, unknown> | undefined
      const method = (typeof req?.method === 'string' ? req.method : 'GET') as RequestConfig['method']
      const urlObj = req?.url as Record<string, unknown> | string | undefined
      let url = ''
      if (typeof urlObj === 'string') url = urlObj
      else if (urlObj && typeof urlObj.raw === 'string') url = urlObj.raw

      const headers: RequestConfig['headers'] = []
      if (Array.isArray(req?.header)) {
        for (const h of req.header as Record<string, string>[]) {
          headers.push({ key: h.key || '', value: h.value || '', enabled: true })
        }
      }

      let body = ''
      if (req?.body && typeof req.body === 'object') {
        const b = req.body as Record<string, unknown>
        if (typeof b.raw === 'string') body = b.raw
      }

      return {
        id: crypto.randomUUID(),
        name: (item.name as string) || 'Request',
        type: 'request' as const,
        request: {
          id: crypto.randomUUID(), method, url,
          headers: headers.length > 0 ? headers : [{ key: '', value: '', enabled: true }],
          body, bodyType: 'json' as const,
          formData: [{ key: '', value: '', enabled: true }],
          params: [{ key: '', value: '', enabled: true }],
          name: (item.name as string) || 'Request',
          auth: { type: 'none' }
        }
      }
    })
  }

  return {
    id: crypto.randomUUID(),
    name: info?.name || 'Imported Collection',
    items: convertItems(items),
    expanded: true
  }
}

// =========================================================================
// Root
// =========================================================================
function App(): React.JSX.Element {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  )
}

export default App
