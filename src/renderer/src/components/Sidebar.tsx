import { type HistoryItem, METHOD_COLORS } from '../types'

interface SidebarProps {
  history: HistoryItem[]
  onSelectHistory: (item: HistoryItem) => void
  onClearHistory: () => void
}

export default function Sidebar({
  history,
  onSelectHistory,
  onClearHistory
}: SidebarProps): React.JSX.Element {
  // Formatear timestamp a hora legible
  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()

    if (isToday) {
      return date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
    }
    return date.toLocaleDateString('es', { day: '2-digit', month: 'short' })
  }

  // Extraer la parte visible de la URL (sin protocolo)
  const formatUrl = (url: string): string => {
    try {
      const parsed = new URL(url)
      return parsed.hostname + (parsed.pathname !== '/' ? parsed.pathname : '')
    } catch {
      return url || 'Sin URL'
    }
  }

  return (
    <aside className="no-select flex flex-col w-72 min-w-[288px] border-r border-dark-border bg-dark-surface [body.light_&]:bg-light-surface [body.light_&]:border-light-border">
      {/* Header del sidebar */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-dark-border [body.light_&]:border-light-border">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-dark-text-secondary [body.light_&]:text-light-text-secondary px-2">
          Historial
        </h2>
        {history.length > 0 && (
          <button
            onClick={onClearHistory}
            className="text-xs text-dark-text-secondary hover:text-method-delete transition-colors [body.light_&]:text-light-text-secondary"
            title="Limpiar historial"
          >
            Limpiar
          </button>
        )}
      </div>

      {/* Lista de historial */}
      <div className="flex-1 overflow-y-auto">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full px-4 text-center">
            <svg
              className="w-10 h-10 mb-3 text-dark-border [body.light_&]:text-light-border"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-sm text-dark-text-secondary [body.light_&]:text-light-text-secondary">
              Las peticiones que envies apareceran aqui
            </p>
          </div>
        ) : (
          <ul className="p-3">
            {history.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => onSelectHistory(item)}
                  className="w-full text-left px-5 py-3.5 rounded-lg mb-1.5 hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-[11px] font-bold tracking-wider ${METHOD_COLORS[item.request.method]}`}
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
                  <div className="flex items-center gap-2 mt-1.5">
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
    </aside>
  )
}
