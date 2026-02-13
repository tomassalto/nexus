import { ElectronAPI } from '@electron-toolkit/preload'

interface RequestConfig {
  method: string
  url: string
  headers: { key: string; value: string; enabled: boolean }[]
  body: string
  bodyType: string
  formData: { key: string; value: string; enabled: boolean }[]
}

interface ResponseData {
  status: number
  statusText: string
  headers: Record<string, string>
  body: string
  time: number
  size: number
  error?: boolean
}

interface ApiInterface {
  sendRequest: (config: RequestConfig) => Promise<ResponseData>
  loadProjects: () => Promise<unknown[]>
  saveProjects: (projects: unknown[]) => Promise<{ success: boolean; error?: string }>
  deleteProjectData: (projectId: string) => Promise<{ success: boolean; error?: string }>
  saveHistory: (projectId: string, history: unknown[]) => Promise<{ success: boolean; error?: string }>
  loadHistory: (projectId: string) => Promise<unknown[]>
  saveCollections: (projectId: string, collections: unknown[]) => Promise<{ success: boolean; error?: string }>
  loadCollections: (projectId: string) => Promise<unknown[]>
  saveEnvironments: (projectId: string, environments: unknown[]) => Promise<{ success: boolean; error?: string }>
  loadEnvironments: (projectId: string) => Promise<unknown[]>
  exportCollection: (data: { name: string; content: string }) =>
    Promise<{ success: boolean; canceled?: boolean; error?: string }>
  importFile: () =>
    Promise<{ success: boolean; canceled?: boolean; content?: string; error?: string }>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: ApiInterface
  }
}
