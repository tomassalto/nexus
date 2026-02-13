import type { AuthConfig } from '../types'
import { useSettings } from '../contexts/SettingsContext'

interface AuthConfigPanelProps {
  auth: AuthConfig
  onChange: (auth: AuthConfig) => void
}

export default function AuthConfigPanel({
  auth,
  onChange
}: AuthConfigPanelProps): React.JSX.Element {
  const { t } = useSettings()

  const AUTH_TYPES = [
    { value: 'none' as const, label: t('noAuth') },
    { value: 'bearer' as const, label: 'Bearer Token' },
    { value: 'basic' as const, label: 'Basic Auth' },
    { value: 'apikey' as const, label: 'API Key' }
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <label className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary shrink-0">
          {t('type')}
        </label>
        <select
          value={auth.type}
          onChange={(e) => onChange({ ...auth, type: e.target.value as AuthConfig['type'] })}
          className="px-3 py-2 text-xs rounded-lg border bg-dark-bg border-dark-border text-dark-text [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text outline-none"
        >
          {AUTH_TYPES.map((at) => (
            <option key={at.value} value={at.value}>
              {at.label}
            </option>
          ))}
        </select>
      </div>

      {auth.type === 'bearer' && (
        <div className="space-y-2">
          <label className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary">
            {t('token')}
          </label>
          <input
            type="text"
            value={auth.bearer?.token || ''}
            onChange={(e) => onChange({ ...auth, bearer: { token: e.target.value } })}
            placeholder="eyJhbGciOiJIUzI1NiIs..."
            className="w-full px-3 py-2 text-xs font-mono rounded-lg border bg-dark-bg border-dark-border text-dark-text placeholder-dark-text-secondary focus:outline-none focus:border-dark-accent [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text [body.light_&]:placeholder-light-text-secondary"
          />
          <p className="text-[10px] text-dark-text-secondary [body.light_&]:text-light-text-secondary">
            {t('bearerHint')}
          </p>
        </div>
      )}

      {auth.type === 'basic' && (
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary">
              {t('username')}
            </label>
            <input
              type="text"
              value={auth.basic?.username || ''}
              onChange={(e) =>
                onChange({
                  ...auth,
                  basic: { username: e.target.value, password: auth.basic?.password || '' }
                })
              }
              placeholder="username"
              className="w-full px-3 py-2 text-xs rounded-lg border bg-dark-bg border-dark-border text-dark-text placeholder-dark-text-secondary focus:outline-none focus:border-dark-accent [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text [body.light_&]:placeholder-light-text-secondary"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary">
              {t('password')}
            </label>
            <input
              type="password"
              value={auth.basic?.password || ''}
              onChange={(e) =>
                onChange({
                  ...auth,
                  basic: { username: auth.basic?.username || '', password: e.target.value }
                })
              }
              placeholder="password"
              className="w-full px-3 py-2 text-xs rounded-lg border bg-dark-bg border-dark-border text-dark-text placeholder-dark-text-secondary focus:outline-none focus:border-dark-accent [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text [body.light_&]:placeholder-light-text-secondary"
            />
          </div>
          <p className="text-[10px] text-dark-text-secondary [body.light_&]:text-light-text-secondary">
            {t('basicHint')}
          </p>
        </div>
      )}

      {auth.type === 'apikey' && (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <label className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary shrink-0">
              {t('addTo')}
            </label>
            <select
              value={auth.apikey?.addTo || 'header'}
              onChange={(e) =>
                onChange({
                  ...auth,
                  apikey: {
                    key: auth.apikey?.key || '',
                    value: auth.apikey?.value || '',
                    addTo: e.target.value as 'header' | 'query'
                  }
                })
              }
              className="px-3 py-2 text-xs rounded-lg border bg-dark-bg border-dark-border text-dark-text [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text outline-none"
            >
              <option value="header">Header</option>
              <option value="query">Query Param</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary">
              {t('key')}
            </label>
            <input
              type="text"
              value={auth.apikey?.key || ''}
              onChange={(e) => onChange({ ...auth, apikey: { ...auth.apikey!, key: e.target.value } })}
              placeholder="X-API-Key"
              className="w-full px-3 py-2 text-xs rounded-lg border bg-dark-bg border-dark-border text-dark-text placeholder-dark-text-secondary focus:outline-none focus:border-dark-accent [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text [body.light_&]:placeholder-light-text-secondary"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary">
              {t('value')}
            </label>
            <input
              type="text"
              value={auth.apikey?.value || ''}
              onChange={(e) =>
                onChange({ ...auth, apikey: { ...auth.apikey!, value: e.target.value } })
              }
              placeholder="tu-api-key"
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border bg-dark-bg border-dark-border text-dark-text placeholder-dark-text-secondary focus:outline-none focus:border-dark-accent [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text [body.light_&]:placeholder-light-text-secondary"
            />
          </div>
        </div>
      )}

      {auth.type === 'none' && (
        <p className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary py-4">
          {t('noAuthDescription')}
        </p>
      )}
    </div>
  )
}
