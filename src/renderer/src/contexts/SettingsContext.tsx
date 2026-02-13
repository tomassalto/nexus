import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import translations, { type Language, type TranslationKey } from '../i18n/translations'

export type Theme = 'dark' | 'light'

export const FONT_OPTIONS = [
  { value: "'Inter', sans-serif", label: 'Inter' },
  { value: "'Segoe UI', sans-serif", label: 'Segoe UI' },
  { value: "system-ui, sans-serif", label: 'System Default' },
  { value: "'Cascadia Code', monospace", label: 'Cascadia Code' },
  { value: "'Consolas', monospace", label: 'Consolas' },
  { value: "'Courier New', monospace", label: 'Courier New' },
  { value: "'Arial', sans-serif", label: 'Arial' },
  { value: "'Verdana', sans-serif", label: 'Verdana' }
]

interface SettingsContextType {
  theme: Theme
  language: Language
  fontFamily: string
  setTheme: (theme: Theme) => void
  setLanguage: (language: Language) => void
  setFontFamily: (font: string) => void
  t: (key: TranslationKey) => string
  toggleTheme: () => void
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

export function SettingsProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme')
    return saved === 'light' || saved === 'dark' ? saved : 'dark'
  })

  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('language')
    return saved === 'es' || saved === 'en' ? saved : 'es'
  })

  const [fontFamily, setFontFamilyState] = useState<string>(() => {
    return localStorage.getItem('fontFamily') || "'Inter', sans-serif"
  })

  // Aplicar tema al body
  useEffect(() => {
    document.body.classList.remove('dark', 'light')
    document.body.classList.add(theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  // Aplicar fuente al body
  useEffect(() => {
    document.body.style.fontFamily = fontFamily
    localStorage.setItem('fontFamily', fontFamily)
  }, [fontFamily])

  // Guardar idioma
  useEffect(() => {
    localStorage.setItem('language', language)
  }, [language])

  const setTheme = useCallback((t: Theme) => setThemeState(t), [])
  const setLanguage = useCallback((l: Language) => setLanguageState(l), [])
  const setFontFamily = useCallback((f: string) => setFontFamilyState(f), [])

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const t = useCallback(
    (key: TranslationKey): string => {
      return translations[language][key]
    },
    [language]
  )

  return (
    <SettingsContext.Provider
      value={{ theme, language, fontFamily, setTheme, setLanguage, setFontFamily, t, toggleTheme }}
    >
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings(): SettingsContextType {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useSettings debe usarse dentro de un SettingsProvider')
  }
  return context
}
