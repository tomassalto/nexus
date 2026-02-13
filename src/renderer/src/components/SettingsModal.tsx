import { useSettings, FONT_OPTIONS, type Theme } from '../contexts/SettingsContext'
import type { Language } from '../i18n/translations'

interface SettingsModalProps {
  onClose: () => void
}

export default function SettingsModal({ onClose }: SettingsModalProps): React.JSX.Element {
  const { theme, language, fontFamily, setTheme, setLanguage, setFontFamily, t } = useSettings()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="w-[480px] bg-dark-surface [body.light_&]:bg-light-surface border border-dark-border [body.light_&]:border-light-border rounded-xl shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border [body.light_&]:border-light-border">
          <h2 className="text-sm font-semibold text-dark-text [body.light_&]:text-light-text">
            {t('settings')}
          </h2>
          <button
            onClick={onClose}
            className="text-dark-text-secondary hover:text-dark-text [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* --- Tema --- */}
          <div className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-dark-text-secondary [body.light_&]:text-light-text-secondary">
              {t('theme')}
            </label>
            <div className="flex gap-3">
              {([
                { value: 'dark' as Theme, label: t('darkMode'), icon: 'moon' },
                { value: 'light' as Theme, label: t('lightMode'), icon: 'sun' }
              ]).map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setTheme(opt.value)}
                  className={`flex-1 flex items-center justify-center gap-2.5 px-4 py-3 rounded-lg border text-xs font-medium transition-all ${
                    theme === opt.value
                      ? 'border-dark-accent bg-dark-accent/10 text-dark-accent'
                      : 'border-dark-border [body.light_&]:border-light-border text-dark-text-secondary [body.light_&]:text-light-text-secondary hover:border-dark-accent/50 hover:text-dark-text [body.light_&]:hover:text-light-text'
                  }`}
                >
                  {opt.icon === 'moon' ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                      />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                      />
                    </svg>
                  )}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* --- Idioma --- */}
          <div className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-dark-text-secondary [body.light_&]:text-light-text-secondary">
              {t('language')}
            </label>
            <div className="flex gap-3">
              {([
                { value: 'es' as Language, label: t('spanish'), flag: '🇪🇸' },
                { value: 'en' as Language, label: t('english'), flag: '🇺🇸' }
              ]).map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setLanguage(opt.value)}
                  className={`flex-1 flex items-center justify-center gap-2.5 px-4 py-3 rounded-lg border text-xs font-medium transition-all ${
                    language === opt.value
                      ? 'border-dark-accent bg-dark-accent/10 text-dark-accent'
                      : 'border-dark-border [body.light_&]:border-light-border text-dark-text-secondary [body.light_&]:text-light-text-secondary hover:border-dark-accent/50 hover:text-dark-text [body.light_&]:hover:text-light-text'
                  }`}
                >
                  <span className="text-base">{opt.flag}</span>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* --- Fuente --- */}
          <div className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-dark-text-secondary [body.light_&]:text-light-text-secondary">
              {t('font')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {FONT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setFontFamily(opt.value)}
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border text-xs transition-all ${
                    fontFamily === opt.value
                      ? 'border-dark-accent bg-dark-accent/10 text-dark-accent font-medium'
                      : 'border-dark-border [body.light_&]:border-light-border text-dark-text-secondary [body.light_&]:text-light-text-secondary hover:border-dark-accent/50 hover:text-dark-text [body.light_&]:hover:text-light-text'
                  }`}
                >
                  <span className="text-sm" style={{ fontFamily: opt.value }}>
                    Aa
                  </span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Preview */}
            <div className="mt-3 p-4 rounded-lg bg-dark-bg [body.light_&]:bg-light-bg border border-dark-border [body.light_&]:border-light-border">
              <p
                className="text-xs text-dark-text [body.light_&]:text-light-text leading-relaxed"
                style={{ fontFamily }}
              >
                The quick brown fox jumps over the lazy dog. 0123456789
              </p>
              <p
                className="text-xs text-dark-text-secondary [body.light_&]:text-light-text-secondary mt-1"
                style={{ fontFamily }}
              >
                GET https://api.example.com/users
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
