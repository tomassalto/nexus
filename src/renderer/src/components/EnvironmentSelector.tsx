import { useState } from 'react'
import type { Environment } from '../types'
import { useSettings } from '../contexts/SettingsContext'

interface EnvironmentSelectorProps {
  environments: Environment[]
  activeEnvId: string | null
  onSelectEnv: (id: string | null) => void
  onOpenManager: () => void
}

export default function EnvironmentSelector({
  environments,
  activeEnvId,
  onSelectEnv,
  onOpenManager
}: EnvironmentSelectorProps): React.JSX.Element {
  const { t } = useSettings()
  const [open, setOpen] = useState(false)
  const activeEnv = environments.find((e) => e.id === activeEnvId)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg border border-dark-border [body.light_&]:border-light-border hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors"
      >
        <svg
          className="w-3.5 h-3.5 text-dark-accent"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span
          className={
            activeEnv
              ? 'text-dark-accent'
              : 'text-dark-text-secondary [body.light_&]:text-light-text-secondary'
          }
        >
          {activeEnv ? activeEnv.name : t('noEnvironment')}
        </span>
        <svg
          className="w-3 h-3 text-dark-text-secondary"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute z-40 right-0 top-full mt-1 w-48 py-1 rounded-lg border border-dark-border bg-dark-surface shadow-xl [body.light_&]:bg-light-surface [body.light_&]:border-light-border">
            <button
              onClick={() => {
                onSelectEnv(null)
                setOpen(false)
              }}
              className={`w-full text-left px-3 py-1.5 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors ${
                !activeEnvId
                  ? 'text-dark-accent font-semibold'
                  : 'text-dark-text [body.light_&]:text-light-text'
              }`}
            >
              {t('noEnvironment')}
            </button>
            {environments.map((env) => (
              <button
                key={env.id}
                onClick={() => {
                  onSelectEnv(env.id)
                  setOpen(false)
                }}
                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors ${
                  activeEnvId === env.id
                    ? 'text-dark-accent font-semibold'
                    : 'text-dark-text [body.light_&]:text-light-text'
                }`}
              >
                {env.name}
              </button>
            ))}
            <div className="border-t border-dark-border [body.light_&]:border-light-border mt-1 pt-1">
              <button
                onClick={() => {
                  onOpenManager()
                  setOpen(false)
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-dark-text-secondary hover:text-dark-accent [body.light_&]:text-light-text-secondary transition-colors"
              >
                {t('manageEnvironments')}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
