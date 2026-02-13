import { useState } from 'react'
import { type Tab, type Collection, type CollectionItem, type RequestConfig, METHOD_COLORS } from '../types'
import { useSettings } from '../contexts/SettingsContext'

interface TabBarProps {
  tabs: Tab[]
  activeTabId: string
  collections: Collection[]
  onSelectTab: (id: string) => void
  onCloseTab: (id: string) => void
  onNewTab: () => void
  onAddToCollection: (collectionId: string, request: RequestConfig) => void
  onCreateCollectionWithRequest: (request: RequestConfig) => void
}

function requestExistsInItems(items: CollectionItem[], req: RequestConfig): boolean {
  for (const item of items) {
    if (item.type === 'request' && item.request) {
      if (item.request.url === req.url && item.request.method === req.method) {
        return true
      }
    }
    if (item.type === 'folder' && item.children) {
      if (requestExistsInItems(item.children, req)) return true
    }
  }
  return false
}

export default function TabBar({
  tabs,
  activeTabId,
  collections,
  onSelectTab,
  onCloseTab,
  onNewTab,
  onAddToCollection,
  onCreateCollectionWithRequest
}: TabBarProps): React.JSX.Element {
  const { t } = useSettings()
  const [contextMenu, setContextMenu] = useState<{ tabId: string; x: number; y: number } | null>(
    null
  )

  const getTabLabel = (tab: Tab): string => {
    if (tab.request.url) {
      try {
        const parsed = new URL(tab.request.url)
        const path =
          parsed.pathname !== '/' ? parsed.pathname.split('/').pop() || '' : ''
        return path || parsed.hostname || t('newRequestLabel')
      } catch {
        return tab.request.url.slice(0, 20) || t('newRequestLabel')
      }
    }
    return t('newRequestLabel')
  }

  const contextTab = contextMenu ? tabs.find((tab) => tab.id === contextMenu.tabId) : null

  return (
    <div className="no-select flex items-center h-11 border-b border-dark-border bg-dark-surface [body.light_&]:bg-light-surface [body.light_&]:border-light-border overflow-x-auto shrink-0">
      <div className="flex items-stretch h-full">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`group flex items-center gap-2 px-5 min-w-[140px] max-w-[220px] cursor-pointer border-r border-dark-border [body.light_&]:border-light-border transition-colors ${
              tab.id === activeTabId
                ? 'bg-dark-bg [body.light_&]:bg-light-bg border-b-2 border-b-dark-accent'
                : 'hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover'
            }`}
            onClick={() => onSelectTab(tab.id)}
            onContextMenu={(e) => {
              e.preventDefault()
              setContextMenu({ tabId: tab.id, x: e.clientX, y: e.clientY })
            }}
          >
            <span className={`text-xs font-bold ${METHOD_COLORS[tab.request.method]}`}>
              {tab.request.method}
            </span>
            <span className="text-xs truncate flex-1 text-dark-text [body.light_&]:text-light-text">
              {getTabLabel(tab)}
            </span>
            {tabs.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onCloseTab(tab.id)
                }}
                className="opacity-0 group-hover:opacity-100 flex items-center justify-center w-4 h-4 rounded text-dark-text-secondary hover:text-dark-text hover:bg-dark-border [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text [body.light_&]:hover:bg-light-border transition-all"
              >
                <svg
                  className="w-3 h-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={onNewTab}
        className="flex items-center justify-center w-9 h-9 ml-2 rounded-lg text-dark-text-secondary hover:text-dark-text hover:bg-dark-surface-hover [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text [body.light_&]:hover:bg-light-surface-hover transition-colors shrink-0"
        title={t('newRequest')}
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </button>

      {/* Context menu */}
      {contextMenu && contextTab && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setContextMenu(null)} />
          <div
            className="fixed z-50 w-56 py-1 rounded-lg border border-dark-border bg-dark-surface shadow-2xl [body.light_&]:bg-light-surface [body.light_&]:border-light-border"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-dark-text-secondary [body.light_&]:text-light-text-secondary">
              {t('addToCollection')}
            </div>

            {collections.length === 0 ? (
              <button
                onClick={() => {
                  onCreateCollectionWithRequest(contextTab.request)
                  setContextMenu(null)
                }}
                className="w-full text-left px-3 py-2 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors text-dark-accent flex items-center gap-2"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                {t('createNewCollection')}
              </button>
            ) : (
              <>
                {collections.map((col) => {
                  const alreadyExists = requestExistsInItems(col.items, contextTab.request)
                  return (
                    <button
                      key={col.id}
                      disabled={alreadyExists}
                      onClick={() => {
                        if (!alreadyExists) {
                          onAddToCollection(col.id, contextTab.request)
                          setContextMenu(null)
                        }
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors ${
                        alreadyExists
                          ? 'opacity-50 cursor-not-allowed text-dark-text-secondary [body.light_&]:text-light-text-secondary'
                          : 'hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover text-dark-text [body.light_&]:text-light-text'
                      }`}
                    >
                      <svg
                        className="w-3.5 h-3.5 text-dark-accent shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                        />
                      </svg>
                      <span className="flex-1 truncate">{col.name}</span>
                      {alreadyExists && (
                        <span className="flex items-center gap-1 text-[10px] text-status-success shrink-0">
                          <svg
                            className="w-3 h-3"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2.5}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                          {t('added')}
                        </span>
                      )}
                    </button>
                  )
                })}

                <div className="border-t border-dark-border [body.light_&]:border-light-border mt-1 pt-1">
                  <button
                    onClick={() => {
                      onCreateCollectionWithRequest(contextTab.request)
                      setContextMenu(null)
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors text-dark-text-secondary hover:text-dark-accent [body.light_&]:text-light-text-secondary flex items-center gap-2"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    {t('newCollectionEllipsis')}
                  </button>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
