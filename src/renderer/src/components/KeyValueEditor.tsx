import type { KeyValuePair } from '../types'
import { useSettings } from '../contexts/SettingsContext'

interface KeyValueEditorProps {
  pairs: KeyValuePair[]
  onChange: (pairs: KeyValuePair[]) => void
  keyPlaceholder?: string
  valuePlaceholder?: string
}

export default function KeyValueEditor({
  pairs,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value'
}: KeyValueEditorProps): React.JSX.Element {
  const { t } = useSettings()

  const updatePair = (index: number, field: keyof KeyValuePair, value: string | boolean): void => {
    const updated = pairs.map((pair, i) => (i === index ? { ...pair, [field]: value } : pair))
    onChange(updated)
  }

  const removePair = (index: number): void => {
    if (pairs.length <= 1) {
      onChange([{ key: '', value: '', enabled: true }])
      return
    }
    onChange(pairs.filter((_, i) => i !== index))
  }

  const addPair = (): void => {
    onChange([...pairs, { key: '', value: '', enabled: true }])
  }

  return (
    <div className="space-y-2.5">
      {pairs.map((pair, index) => (
        <div key={index} className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={pair.enabled}
            onChange={(e) => updatePair(index, 'enabled', e.target.checked)}
            className="w-4 h-4 rounded accent-dark-accent shrink-0"
          />
          <input
            type="text"
            value={pair.key}
            onChange={(e) => updatePair(index, 'key', e.target.value)}
            placeholder={keyPlaceholder}
            className={`flex-1 px-3 py-2 text-xs rounded-lg border bg-dark-bg border-dark-border text-dark-text placeholder-dark-text-secondary focus:outline-none focus:border-dark-accent transition-colors [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text [body.light_&]:placeholder-light-text-secondary [body.light_&]:focus:border-light-accent ${
              !pair.enabled ? 'opacity-40' : ''
            }`}
          />
          <input
            type="text"
            value={pair.value}
            onChange={(e) => updatePair(index, 'value', e.target.value)}
            placeholder={valuePlaceholder}
            className={`flex-1 px-3 py-2 text-xs rounded-lg border bg-dark-bg border-dark-border text-dark-text placeholder-dark-text-secondary focus:outline-none focus:border-dark-accent transition-colors [body.light_&]:bg-light-bg [body.light_&]:border-light-border [body.light_&]:text-light-text [body.light_&]:placeholder-light-text-secondary [body.light_&]:focus:border-light-accent ${
              !pair.enabled ? 'opacity-40' : ''
            }`}
          />
          <button
            onClick={() => removePair(index)}
            className="flex items-center justify-center w-7 h-7 rounded-md text-dark-text-secondary hover:text-method-delete hover:bg-dark-surface-hover [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-method-delete [body.light_&]:hover:bg-light-surface-hover transition-colors shrink-0"
          >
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
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      ))}

      <button
        onClick={addPair}
        className="flex items-center gap-2 px-3 py-1.5 mt-1 text-xs text-dark-text-secondary hover:text-dark-accent [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-accent transition-colors rounded-md"
      >
        <svg
          className="w-3.5 h-3.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        {t('add')}
      </button>
    </div>
  )
}
