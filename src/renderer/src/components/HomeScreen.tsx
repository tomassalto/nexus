import { useState } from 'react'
import type { Project } from '../types'
import { useSettings } from '../contexts/SettingsContext'

interface HomeScreenProps {
  projects: Project[]
  onOpenProject: (project: Project) => void
  onCreateProject: (name: string) => void
  onRenameProject: (id: string, name: string) => void
  onDeleteProject: (id: string) => void
  onOpenSettings: () => void
}

export default function HomeScreen({
  projects,
  onOpenProject,
  onCreateProject,
  onRenameProject,
  onDeleteProject,
  onOpenSettings
}: HomeScreenProps): React.JSX.Element {
  const { t, language } = useSettings()
  const [showNewProject, setShowNewProject] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const locale = language === 'es' ? 'es' : 'en'

  const handleCreate = (): void => {
    const name = newProjectName.trim()
    if (name) {
      onCreateProject(name)
    }
    setNewProjectName('')
    setShowNewProject(false)
  }

  const handleRename = (id: string): void => {
    const name = editName.trim()
    if (name) {
      onRenameProject(id, name)
    }
    setEditingId(null)
  }

  const formatDate = (ts: number): string => {
    return new Date(ts).toLocaleDateString(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="no-select flex items-center justify-between h-14 px-6 border-b border-dark-border bg-dark-surface [body.light_&]:bg-light-surface [body.light_&]:border-light-border shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-3.5 h-3.5 rounded-full bg-dark-accent"></div>
          <h1 className="text-base font-semibold tracking-wide text-dark-text [body.light_&]:text-light-text">
            Nexus
          </h1>
        </div>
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
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-8 py-10">
          {/* Title + New project button */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-dark-text [body.light_&]:text-light-text">
              {t('myProjects')}
            </h2>
            <button
              onClick={() => setShowNewProject(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-dark-accent hover:bg-dark-accent-hover rounded-lg transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              {t('newProject')}
            </button>
          </div>

          {/* New project input */}
          {showNewProject && (
            <div className="mb-6 p-4 rounded-xl border border-dark-accent/30 bg-dark-surface [body.light_&]:bg-light-surface [body.light_&]:border-light-accent/30">
              <div className="flex items-center gap-3">
                <input
                  autoFocus
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreate()
                    if (e.key === 'Escape') { setShowNewProject(false); setNewProjectName('') }
                  }}
                  placeholder={t('projectName')}
                  className="flex-1 px-4 py-2.5 text-sm rounded-lg border bg-dark-bg border-dark-border text-dark-text placeholder-dark-text-secondary focus:outline-none focus:border-dark-accent [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text [body.light_&]:placeholder-light-text-secondary"
                />
                <button
                  onClick={handleCreate}
                  disabled={!newProjectName.trim()}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-dark-accent hover:bg-dark-accent-hover rounded-lg transition-colors disabled:opacity-40"
                >
                  {t('newProject')}
                </button>
                <button
                  onClick={() => { setShowNewProject(false); setNewProjectName('') }}
                  className="px-4 py-2.5 text-xs text-dark-text-secondary hover:text-dark-text [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text rounded-lg transition-colors"
                >
                  {t('cancel')}
                </button>
              </div>
            </div>
          )}

          {/* Empty state */}
          {projects.length === 0 && !showNewProject && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <svg className="w-20 h-20 mb-5 text-dark-border [body.light_&]:text-light-border" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={0.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
              <p className="text-sm text-dark-text-secondary [body.light_&]:text-light-text-secondary mb-2">
                {t('noProjects')}
              </p>
              <p className="text-xs text-dark-text-secondary/60 [body.light_&]:text-light-text-secondary/60 mb-6 max-w-sm">
                {t('noProjectsHint')}
              </p>
              <button
                onClick={() => setShowNewProject(true)}
                className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-dark-accent hover:bg-dark-accent-hover rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                {t('createFirstProject')}
              </button>
            </div>
          )}

          {/* Project cards grid */}
          {projects.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="group relative flex flex-col p-5 rounded-xl border border-dark-border bg-dark-surface hover:border-dark-accent/50 [body.light_&]:bg-light-surface [body.light_&]:border-light-border [body.light_&]:hover:border-light-accent/50 transition-all cursor-pointer"
                  onClick={() => {
                    if (editingId !== project.id && deletingId !== project.id) {
                      onOpenProject(project)
                    }
                  }}
                >
                  {/* Project icon + name */}
                  <div className="flex items-start gap-3 mb-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-dark-accent/10 text-dark-accent shrink-0 mt-0.5">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      {editingId === project.id ? (
                        <input
                          autoFocus
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleRename(project.id)
                            if (e.key === 'Escape') setEditingId(null)
                          }}
                          onBlur={() => handleRename(project.id)}
                          className="w-full px-2 py-1 text-sm font-semibold rounded border bg-dark-bg border-dark-accent text-dark-text [body.light_&]:bg-light-bg [body.light_&]:text-light-text outline-none"
                        />
                      ) : (
                        <h3 className="text-sm font-semibold text-dark-text [body.light_&]:text-light-text truncate">
                          {project.name}
                        </h3>
                      )}
                      <p className="text-[10px] text-dark-text-secondary [body.light_&]:text-light-text-secondary mt-1">
                        {t('updated')} {formatDate(project.updatedAt)}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setEditingId(project.id)
                        setEditName(project.name)
                      }}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] text-dark-text-secondary hover:text-dark-text [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text rounded-md hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors"
                    >
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      {t('rename')}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setDeletingId(project.id)
                      }}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] text-dark-text-secondary hover:text-method-delete [body.light_&]:text-light-text-secondary rounded-md hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors"
                    >
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      {t('delete')}
                    </button>
                  </div>

                  {/* Delete confirmation */}
                  {deletingId === project.id && (
                    <div
                      className="absolute inset-0 z-10 flex flex-col items-center justify-center p-4 rounded-xl bg-dark-surface/95 [body.light_&]:bg-light-surface/95 border border-method-delete/30"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <p className="text-xs text-dark-text [body.light_&]:text-light-text text-center mb-4 leading-relaxed">
                        {t('confirmDeleteProject')}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            onDeleteProject(project.id)
                            setDeletingId(null)
                          }}
                          className="px-4 py-2 text-xs font-semibold text-white bg-method-delete hover:bg-method-delete/80 rounded-lg transition-colors"
                        >
                          {t('delete')}
                        </button>
                        <button
                          onClick={() => setDeletingId(null)}
                          className="px-4 py-2 text-xs text-dark-text-secondary hover:text-dark-text [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text rounded-lg transition-colors"
                        >
                          {t('cancel')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
