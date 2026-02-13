import { useState } from 'react'
import type { ResponseData } from '../types'
import { useSettings } from '../contexts/SettingsContext'
import JsonHighlighter from './JsonHighlighter'

interface ResponsePanelProps {
  response: ResponseData | null
  loading: boolean
}

type ResponseTab = 'body' | 'headers'

function getStatusColor(status: number): string {
  if (status === 0) return 'text-status-client-error'
  if (status >= 200 && status < 300) return 'text-status-success'
  if (status >= 300 && status < 400) return 'text-status-redirect'
  if (status >= 400 && status < 500) return 'text-status-client-error'
  return 'text-status-server-error'
}

function getStatusBgColor(status: number): string {
  if (status === 0) return 'bg-status-client-error/10'
  if (status >= 200 && status < 300) return 'bg-status-success/10'
  if (status >= 300 && status < 400) return 'bg-status-redirect/10'
  return 'bg-status-client-error/10'
}

function formatSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function isJson(str: string): boolean {
  try {
    JSON.parse(str)
    return true
  } catch {
    return false
  }
}

export default function ResponsePanel({
  response,
  loading
}: ResponsePanelProps): React.JSX.Element {
  const { t } = useSettings()
  const [activeTab, setActiveTab] = useState<ResponseTab>('body')

  if (!response && !loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-4">
        <svg
          className="w-16 h-16 mb-4 text-dark-border [body.light_&]:text-light-border"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
          />
        </svg>
        <p className="text-sm text-dark-text-secondary [body.light_&]:text-light-text-secondary">
          {t('enterUrlPrompt')}
        </p>
        <p className="text-xs text-dark-text-secondary/60 [body.light_&]:text-light-text-secondary/60 mt-1">
          {t('pressEnterHint')}
        </p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <svg
          className="w-10 h-10 animate-spin text-dark-accent mb-3"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        <p className="text-sm text-dark-text-secondary [body.light_&]:text-light-text-secondary">
          {t('sendingRequest')}
        </p>
      </div>
    )
  }

  const headerEntries = Object.entries(response!.headers)

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Status bar */}
      <div className="flex items-center gap-5 px-4 py-3 border-b border-dark-border [body.light_&]:border-light-border shrink-0">
        <span
          className={`px-2.5 py-1 rounded-md text-xs font-bold ${getStatusColor(response!.status)} ${getStatusBgColor(response!.status)}`}
        >
          {response!.status === 0
            ? 'ERROR'
            : `${response!.status} ${response!.statusText}`}
        </span>
        <div className="flex items-center gap-1 text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary">
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          {response!.time} ms
        </div>
        <div className="flex items-center gap-1 text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary">
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"
            />
          </svg>
          {formatSize(response!.size)}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 px-4 border-b border-dark-border [body.light_&]:border-light-border shrink-0">
        <button
          onClick={() => setActiveTab('body')}
          className={`px-4 py-2.5 text-xs font-medium border-b-2 transition-colors ${activeTab === 'body' ? 'border-dark-accent text-dark-text [body.light_&]:text-light-text' : 'border-transparent text-dark-text-secondary hover:text-dark-text [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text'}`}
        >
          {t('body')}
        </button>
        <button
          onClick={() => setActiveTab('headers')}
          className={`px-4 py-2.5 text-xs font-medium border-b-2 transition-colors ${activeTab === 'headers' ? 'border-dark-accent text-dark-text [body.light_&]:text-light-text' : 'border-transparent text-dark-text-secondary hover:text-dark-text [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text'}`}
        >
          {t('headers')}
          {headerEntries.length > 0 && (
            <span className="ml-1.5 px-1.5 py-0.5 text-[10px] rounded-full bg-dark-accent/20 text-dark-accent">
              {headerEntries.length}
            </span>
          )}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto px-4 py-5 min-h-0">
        {activeTab === 'body' &&
          (response!.error ? (
            <pre className="text-xs font-mono whitespace-pre-wrap break-all text-method-delete leading-relaxed p-4 rounded-lg bg-dark-surface [body.light_&]:bg-light-surface">
              {response!.body}
            </pre>
          ) : isJson(response!.body) ? (
            <JsonHighlighter json={response!.body} />
          ) : (
            <pre className="text-xs font-mono whitespace-pre-wrap break-all text-dark-text [body.light_&]:text-light-text leading-relaxed p-4 rounded-lg bg-dark-surface [body.light_&]:bg-light-surface">
              {response!.body}
            </pre>
          ))}

        {activeTab === 'headers' && (
          <div className="space-y-1.5">
            {headerEntries.map(([key, value]) => (
              <div
                key={key}
                className="flex gap-4 py-2 px-3 rounded-lg text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors"
              >
                <span className="font-semibold text-dark-accent shrink-0 min-w-[160px]">
                  {key}
                </span>
                <span className="text-dark-text [body.light_&]:text-light-text break-all">
                  {value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
