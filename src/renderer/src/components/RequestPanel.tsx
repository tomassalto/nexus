import { useState } from 'react'
import type { RequestConfig, HttpMethod, KeyValuePair, AuthConfig, BodyType } from '../types'
import { METHOD_BG_COLORS } from '../types'
import { useSettings } from '../contexts/SettingsContext'
import KeyValueEditor from './KeyValueEditor'
import AuthConfigPanel from './AuthConfigPanel'

interface RequestPanelProps {
  request: RequestConfig
  loading: boolean
  onUpdateRequest: (request: RequestConfig) => void
  onSend: () => void
  onGenerateCode: () => void
}

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']

type ConfigTab = 'params' | 'headers' | 'body' | 'auth'

const BODY_TYPES: { value: BodyType; label: string }[] = [
  { value: 'json', label: 'JSON' },
  { value: 'xml', label: 'XML' },
  { value: 'text', label: 'Text' },
  { value: 'multipart', label: 'Multipart' }
]

const BODY_PLACEHOLDERS: Record<BodyType, string> = {
  json: '{\n  "key": "value"\n}',
  xml: '<?xml version="1.0"?>\n<root>\n  <element>value</element>\n</root>',
  text: 'Your text content here...',
  multipart: ''
}

export default function RequestPanel({
  request,
  loading,
  onUpdateRequest,
  onSend,
  onGenerateCode
}: RequestPanelProps): React.JSX.Element {
  const { t } = useSettings()
  const [activeConfigTab, setActiveConfigTab] = useState<ConfigTab>('params')
  const [methodDropdownOpen, setMethodDropdownOpen] = useState(false)

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter' && !loading) onSend()
  }

  const activeParamsCount = request.params.filter((p) => p.enabled && p.key.trim()).length
  const activeHeadersCount = request.headers.filter((h) => h.enabled && h.key.trim()).length
  const hasAuth = request.auth?.type !== 'none'
  const bodyType = request.bodyType || 'json'

  const hasBody =
    bodyType === 'multipart'
      ? request.formData?.some((f) => f.enabled && f.key.trim())
      : !!request.body.trim()

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* URL Bar */}
      <div className="flex items-center gap-4 px-4 py-4">
        <div className="relative">
          <button
            onClick={() => setMethodDropdownOpen(!methodDropdownOpen)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-lg transition-colors ${METHOD_BG_COLORS[request.method]}`}
          >
            {request.method}
            <svg
              className="w-3 h-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {methodDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMethodDropdownOpen(false)}
              />
              <div className="absolute z-20 top-full mt-1 left-0 w-28 py-1 rounded-lg border border-dark-border bg-dark-surface shadow-xl [body.light_&]:bg-light-surface [body.light_&]:border-light-border">
                {METHODS.map((method) => (
                  <button
                    key={method}
                    onClick={() => {
                      onUpdateRequest({ ...request, method })
                      setMethodDropdownOpen(false)
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs font-bold hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors ${METHOD_BG_COLORS[method]}`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <input
          type="text"
          value={request.url}
          onChange={(e) => onUpdateRequest({ ...request, url: e.target.value })}
          onKeyDown={handleKeyDown}
          placeholder="https://api.example.com/endpoint"
          className="flex-1 px-4 py-2.5 text-sm rounded-lg border bg-dark-bg border-dark-border text-dark-text placeholder-dark-text-secondary focus:outline-none focus:border-dark-accent transition-colors [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text [body.light_&]:placeholder-light-text-secondary [body.light_&]:focus:border-light-accent"
        />

        <button
          onClick={onGenerateCode}
          title={t('generateCode')}
          className="flex items-center justify-center w-10 h-10 rounded-lg text-dark-text-secondary hover:text-dark-accent hover:bg-dark-surface-hover [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-accent [body.light_&]:hover:bg-light-surface-hover transition-colors shrink-0"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
            />
          </svg>
        </button>

        <button
          onClick={onSend}
          disabled={loading || !request.url.trim()}
          className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-dark-accent hover:bg-dark-accent-hover rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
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
              {t('sending')}
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
              {t('send')}
            </>
          )}
        </button>
      </div>

      {/* Config Tabs */}
      <div className="flex items-center gap-1 px-4 border-b border-dark-border [body.light_&]:border-light-border">
        {([
          { key: 'params' as ConfigTab, label: t('params'), badge: activeParamsCount },
          { key: 'headers' as ConfigTab, label: t('headers'), badge: activeHeadersCount },
          { key: 'body' as ConfigTab, label: t('body'), badge: hasBody ? 1 : 0 },
          { key: 'auth' as ConfigTab, label: t('auth'), badge: hasAuth ? 1 : 0 }
        ]).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveConfigTab(tab.key)}
            className={`px-4 py-2.5 text-xs font-medium border-b-2 transition-colors ${
              activeConfigTab === tab.key
                ? 'border-dark-accent text-dark-text [body.light_&]:text-light-text'
                : 'border-transparent text-dark-text-secondary hover:text-dark-text [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text'
            }`}
          >
            {tab.label}
            {tab.badge > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 text-[10px] rounded-full bg-dark-accent/20 text-dark-accent">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Config Content */}
      <div className="flex-1 overflow-y-auto px-4 py-5 min-h-0">
        {activeConfigTab === 'params' && (
          <KeyValueEditor
            pairs={request.params}
            onChange={(params: KeyValuePair[]) => onUpdateRequest({ ...request, params })}
            keyPlaceholder={t('parameterName')}
            valuePlaceholder={t('value')}
          />
        )}
        {activeConfigTab === 'headers' && (
          <KeyValueEditor
            pairs={request.headers}
            onChange={(headers: KeyValuePair[]) => onUpdateRequest({ ...request, headers })}
            keyPlaceholder={t('headerName')}
            valuePlaceholder={t('value')}
          />
        )}
        {activeConfigTab === 'body' && (
          <div className="flex flex-col gap-4 h-full">
            {/* Body format selector */}
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary shrink-0">
                {t('bodyFormat')}
              </span>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-dark-bg [body.light_&]:bg-light-bg border border-dark-border [body.light_&]:border-light-border">
                {BODY_TYPES.map((bt) => (
                  <button
                    key={bt.value}
                    onClick={() => onUpdateRequest({ ...request, bodyType: bt.value })}
                    className={`px-3 py-1.5 text-[11px] font-medium rounded-md transition-all ${
                      bodyType === bt.value
                        ? 'bg-dark-accent text-white shadow-sm'
                        : 'text-dark-text-secondary hover:text-dark-text [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text'
                    }`}
                  >
                    {bt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Body content */}
            {bodyType === 'multipart' ? (
              <div className="flex-1">
                <p className="text-[10px] text-dark-text-secondary [body.light_&]:text-light-text-secondary mb-3">
                  {t('formFields')}
                </p>
                <KeyValueEditor
                  pairs={request.formData || [{ key: '', value: '', enabled: true }]}
                  onChange={(formData: KeyValuePair[]) =>
                    onUpdateRequest({ ...request, formData })
                  }
                  keyPlaceholder={t('formFieldKey')}
                  valuePlaceholder={t('formFieldValue')}
                />
              </div>
            ) : (
              <textarea
                value={request.body}
                onChange={(e) => onUpdateRequest({ ...request, body: e.target.value })}
                placeholder={BODY_PLACEHOLDERS[bodyType]}
                spellCheck={false}
                className="w-full flex-1 min-h-[120px] px-4 py-3 text-xs font-mono rounded-lg border resize-none bg-dark-bg border-dark-border text-dark-text placeholder-dark-text-secondary focus:outline-none focus:border-dark-accent transition-colors [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text [body.light_&]:placeholder-light-text-secondary [body.light_&]:focus:border-light-accent"
              />
            )}
          </div>
        )}
        {activeConfigTab === 'auth' && (
          <AuthConfigPanel
            auth={request.auth}
            onChange={(auth: AuthConfig) => onUpdateRequest({ ...request, auth })}
          />
        )}
      </div>
    </div>
  )
}
