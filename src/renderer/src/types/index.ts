export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

export type BodyType = 'json' | 'xml' | 'text' | 'multipart'

export interface KeyValuePair {
  key: string
  value: string
  enabled: boolean
}

// --- Auth Config (Fase 3) ---
export interface AuthConfig {
  type: 'none' | 'bearer' | 'basic' | 'apikey'
  bearer?: { token: string }
  basic?: { username: string; password: string }
  apikey?: { key: string; value: string; addTo: 'header' | 'query' }
}

export interface RequestConfig {
  id: string
  method: HttpMethod
  url: string
  headers: KeyValuePair[]
  body: string
  bodyType: BodyType
  formData: KeyValuePair[]
  params: KeyValuePair[]
  name: string
  auth: AuthConfig
}

export interface ResponseData {
  status: number
  statusText: string
  headers: Record<string, string>
  body: string
  time: number
  size: number
  error?: boolean
}

export interface Tab {
  id: string
  request: RequestConfig
  response: ResponseData | null
  loading: boolean
}

export interface HistoryItem {
  id: string
  request: RequestConfig
  response: ResponseData
  timestamp: number
}

// --- Colecciones (Fase 1) ---
export interface CollectionItem {
  id: string
  name: string
  type: 'folder' | 'request'
  children?: CollectionItem[]
  request?: RequestConfig
  expanded?: boolean
}

export interface Collection {
  id: string
  name: string
  items: CollectionItem[]
  expanded?: boolean
}

// --- Variables de entorno (Fase 2) ---
export interface Environment {
  id: string
  name: string
  variables: KeyValuePair[]
}

// --- Proyectos ---
export interface Project {
  id: string
  name: string
  createdAt: number
  updatedAt: number
}

// Colores por metodo HTTP para usar en la UI
export const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: 'text-method-get',
  POST: 'text-method-post',
  PUT: 'text-method-put',
  DELETE: 'text-method-delete',
  PATCH: 'text-method-patch'
}

export const METHOD_BG_COLORS: Record<HttpMethod, string> = {
  GET: 'bg-method-get/15 text-method-get',
  POST: 'bg-method-post/15 text-method-post',
  PUT: 'bg-method-put/15 text-method-put',
  DELETE: 'bg-method-delete/15 text-method-delete',
  PATCH: 'bg-method-patch/15 text-method-patch'
}

export function createDefaultAuth(): AuthConfig {
  return { type: 'none' }
}

// Helper para crear una peticion vacia
export function createEmptyRequest(): RequestConfig {
  return {
    id: crypto.randomUUID(),
    method: 'GET',
    url: '',
    headers: [{ key: '', value: '', enabled: true }],
    body: '',
    bodyType: 'json',
    formData: [{ key: '', value: '', enabled: true }],
    params: [{ key: '', value: '', enabled: true }],
    name: 'New Request',
    auth: createDefaultAuth()
  }
}

// Content-Type por tipo de body
export const BODY_TYPE_CONTENT_TYPES: Record<BodyType, string> = {
  json: 'application/json',
  xml: 'application/xml',
  text: 'text/plain',
  multipart: 'multipart/form-data'
}

// Helper para crear un tab nuevo
export function createNewTab(): Tab {
  return {
    id: crypto.randomUUID(),
    request: createEmptyRequest(),
    response: null,
    loading: false
  }
}

// Reemplazar {{variables}} en un string
export function replaceVariables(
  text: string,
  variables: KeyValuePair[]
): string {
  let result = text
  for (const v of variables) {
    if (v.enabled && v.key.trim()) {
      result = result.replaceAll(`{{${v.key}}}`, v.value)
    }
  }
  return result
}
