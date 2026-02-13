import { useState } from 'react'
import type { HistoryItem, Collection, RequestConfig } from '../types'
import { METHOD_COLORS } from '../types'
import { useSettings } from '../contexts/SettingsContext'
import CollectionTree from './CollectionTree'

interface CollectionSidebarProps {
  collections: Collection[]
  history: HistoryItem[]
  onUpdateCollections: (collections: Collection[]) => void
  onSelectHistory: (item: HistoryItem) => void
  onClearHistory: () => void
  onOpenRequest: (request: RequestConfig) => void
  onExportCollection: (collection: Collection) => void
  onImportCollection: () => void
}

export default function CollectionSidebar({
  collections,
  history,
  onUpdateCollections,
  onSelectHistory,
  onClearHistory,
  onOpenRequest,
  onExportCollection,
  onImportCollection
}: CollectionSidebarProps): React.JSX.Element {
  const { t, language } = useSettings()
  const [collectionsOpen, setCollectionsOpen] = useState(true)
  const [historyOpen, setHistoryOpen] = useState(true)

  const locale = language === 'es' ? 'es' : 'en'

  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp)
    const now = new Date()
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
    }
    return date.toLocaleDateString(locale, { day: '2-digit', month: 'short' })
  }

  const formatUrl = (url: string): string => {
    try {
      const parsed = new URL(url)
      return parsed.hostname + (parsed.pathname !== '/' ? parsed.pathname : '')
    } catch {
      return url || t('noUrl')
    }
  }

  return (
    <aside className="no-select flex flex-col w-72 min-w-[288px] border-r border-dark-border bg-dark-surface [body.light_&]:bg-light-surface [body.light_&]:border-light-border">
      <div className="flex-1 overflow-y-auto">
        {/* Seccion: Colecciones */}
        <div className="border-b border-dark-border [body.light_&]:border-light-border">
          <button
            onClick={() => setCollectionsOpen(!collectionsOpen)}
            className="w-full flex items-center justify-between px-5 py-3 hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors"
          >
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-dark-text-secondary [body.light_&]:text-light-text-secondary">
              {t('collections')}
            </h2>
            <svg
              className={`w-3 h-3 text-dark-text-secondary transition-transform ${collectionsOpen ? 'rotate-0' : '-rotate-90'}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {collectionsOpen && (
            <div className="px-3 pb-3">
              <CollectionTree
                collections={collections}
                onUpdateCollections={onUpdateCollections}
                onOpenRequest={onOpenRequest}
                onExportCollection={onExportCollection}
                onImportCollection={onImportCollection}
              />
            </div>
          )}
        </div>

        {/* Seccion: Historial */}
        <div>
          <button
            onClick={() => setHistoryOpen(!historyOpen)}
            className="w-full flex items-center justify-between px-5 py-3 hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors"
          >
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-dark-text-secondary [body.light_&]:text-light-text-secondary">
              {t('history')}
            </h2>
            <div className="flex items-center gap-2">
              {history.length > 0 && (
                <span
                  onClick={(e) => {
                    e.stopPropagation()
                    onClearHistory()
                  }}
                  className="text-[10px] text-dark-text-secondary hover:text-method-delete [body.light_&]:text-light-text-secondary transition-colors"
                >
                  {t('clear')}
                </span>
              )}
              <svg
                className={`w-3 h-3 text-dark-text-secondary transition-transform ${historyOpen ? 'rotate-0' : '-rotate-90'}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>

          {historyOpen && (
            <div className="px-2 pb-2">
              {history.length === 0 ? (
                <p className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary text-center py-6">
                  {t('noHistory')}
                </p>
              ) : (
                <ul>
                  {history.map((item) => (
                    <li key={item.id}>
                      <button
                        onClick={() => onSelectHistory(item)}
                        className="w-full text-left px-4 py-2.5 rounded-lg mb-0.5 hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors"
                      >
                        <div className="flex items-center gap-2 mb-0.5">
                          <span
                            className={`text-[10px] font-bold tracking-wider ${METHOD_COLORS[item.request.method]}`}
                          >
                            {item.request.method}
                          </span>
                          <span className="text-[10px] text-dark-text-secondary [body.light_&]:text-light-text-secondary ml-auto">
                            {formatTime(item.timestamp)}
                          </span>
                        </div>
                        <p className="text-xs text-dark-text [body.light_&]:text-light-text truncate">
                          {formatUrl(item.request.url)}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`text-[10px] font-medium ${
                              item.response.status >= 200 && item.response.status < 300
                                ? 'text-status-success'
                                : item.response.status >= 400
                                  ? 'text-status-client-error'
                                  : 'text-status-redirect'
                            }`}
                          >
                            {item.response.status || 'ERR'}
                          </span>
                          <span className="text-[10px] text-dark-text-secondary [body.light_&]:text-light-text-secondary">
                            {item.response.time}ms
                          </span>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
