import { useState } from 'react'
import type { Environment, KeyValuePair } from '../types'
import { useSettings } from '../contexts/SettingsContext'
import KeyValueEditor from './KeyValueEditor'

interface EnvironmentManagerProps {
  environments: Environment[]
  onUpdate: (environments: Environment[]) => void
  onClose: () => void
}

export default function EnvironmentManager({
  environments,
  onUpdate,
  onClose
}: EnvironmentManagerProps): React.JSX.Element {
  const { t } = useSettings()
  const [selectedId, setSelectedId] = useState<string | null>(
    environments.length > 0 ? environments[0].id : null
  )

  const selected = environments.find((e) => e.id === selectedId) || null

  const addEnvironment = (): void => {
    const env: Environment = {
      id: crypto.randomUUID(),
      name: 'New Environment',
      variables: [{ key: '', value: '', enabled: true }]
    }
    const updated = [...environments, env]
    onUpdate(updated)
    setSelectedId(env.id)
  }

  const deleteEnvironment = (id: string): void => {
    onUpdate(environments.filter((e) => e.id !== id))
    if (selectedId === id) setSelectedId(environments.length > 1 ? environments[0].id : null)
  }

  const updateEnvName = (id: string, name: string): void => {
    onUpdate(environments.map((e) => (e.id === id ? { ...e, name } : e)))
  }

  const updateEnvVars = (id: string, variables: KeyValuePair[]): void => {
    onUpdate(environments.map((e) => (e.id === id ? { ...e, variables } : e)))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="w-[700px] max-h-[80vh] bg-dark-surface [body.light_&]:bg-light-surface border border-dark-border [body.light_&]:border-light-border rounded-xl shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border [body.light_&]:border-light-border">
          <h2 className="text-sm font-semibold text-dark-text [body.light_&]:text-light-text">
            {t('environmentVariables')}
          </h2>
          <button
            onClick={onClose}
            className="text-dark-text-secondary hover:text-dark-text [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex flex-1 min-h-0">
          <div className="w-48 border-r border-dark-border [body.light_&]:border-light-border p-3 overflow-y-auto">
            {environments.map((env) => (
              <div
                key={env.id}
                onClick={() => setSelectedId(env.id)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg mb-1 cursor-pointer text-xs transition-colors ${
                  selectedId === env.id
                    ? 'bg-dark-accent/15 text-dark-accent'
                    : 'text-dark-text [body.light_&]:text-light-text hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover'
                }`}
              >
                <span className="truncate">{env.name}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteEnvironment(env.id)
                  }}
                  className="opacity-0 group-hover:opacity-100 text-dark-text-secondary hover:text-method-delete ml-1 shrink-0"
                >
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            ))}
            <button
              onClick={addEnvironment}
              className="w-full flex items-center gap-1 px-3 py-2 text-xs text-dark-text-secondary hover:text-dark-accent [body.light_&]:text-light-text-secondary transition-colors"
            >
              <svg
                className="w-3 h-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              {t('newEnvironment')}
            </button>
          </div>

          <div className="flex-1 p-5 overflow-y-auto">
            {selected ? (
              <div className="space-y-4">
                <input
                  type="text"
                  value={selected.name}
                  onChange={(e) => updateEnvName(selected.id, e.target.value)}
                  className="w-full px-3 py-2 text-sm font-semibold rounded-lg border bg-dark-bg border-dark-border text-dark-text focus:outline-none focus:border-dark-accent [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text"
                />
                <p className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary">
                  {t('envUsageHint')}
                </p>
                <KeyValueEditor
                  pairs={selected.variables}
                  onChange={(vars) => updateEnvVars(selected.id, vars)}
                  keyPlaceholder={t('variableName')}
                  valuePlaceholder={t('value')}
                />
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary">
                  {t('selectOrCreateEnv')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
