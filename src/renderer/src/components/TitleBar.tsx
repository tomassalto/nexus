import { useSettings } from '../contexts/SettingsContext'
import type { Environment } from '../types'
import EnvironmentSelector from './EnvironmentSelector'

interface TitleBarProps {
  projectName: string
  environments: Environment[]
  activeEnvId: string | null
  onSelectEnv: (id: string | null) => void
  onOpenEnvManager: () => void
  onOpenSettings: () => void
  onBackToProjects: () => void
}

export default function TitleBar({
  projectName,
  environments,
  activeEnvId,
  onSelectEnv,
  onOpenEnvManager,
  onOpenSettings,
  onBackToProjects
}: TitleBarProps): React.JSX.Element {
  const { t } = useSettings()

  return (
    <header className="no-select flex items-center justify-between h-14 px-4 border-b border-dark-border bg-dark-surface [body.light_&]:bg-light-surface [body.light_&]:border-light-border shrink-0">
      <div className="flex items-center gap-2">
        {/* Back button */}
        <button
          onClick={onBackToProjects}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-dark-text-secondary hover:text-dark-accent [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-accent rounded-lg hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors"
          title={t('backToProjects')}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          {t('backToProjects')}
        </button>

        <div className="w-px h-5 bg-dark-border [body.light_&]:bg-light-border mx-1"></div>

        <div className="flex items-center gap-2.5">
          <div className="w-3 h-3 rounded-full bg-dark-accent"></div>
          <h1 className="text-sm font-semibold tracking-wide text-dark-text [body.light_&]:text-light-text">
            {projectName}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <EnvironmentSelector
          environments={environments}
          activeEnvId={activeEnvId}
          onSelectEnv={onSelectEnv}
          onOpenManager={onOpenEnvManager}
        />

        <button
          onClick={onOpenSettings}
          className="flex items-center justify-center w-9 h-9 rounded-lg transition-colors hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover text-dark-text-secondary hover:text-dark-text [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text"
          title={t('settings')}
        >
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>
    </header>
  )
}
