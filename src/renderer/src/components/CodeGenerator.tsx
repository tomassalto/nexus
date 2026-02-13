import { useState } from 'react'
import type { RequestConfig, KeyValuePair } from '../types'
import { useSettings } from '../contexts/SettingsContext'

interface CodeGeneratorProps {
  request: RequestConfig
  onClose: () => void
}

type CodeFormat = 'curl' | 'fetch' | 'axios' | 'python'

function getActiveHeaders(headers: KeyValuePair[]): KeyValuePair[] {
  return headers.filter((h) => h.enabled && h.key.trim())
}

function generateCurl(req: RequestConfig): string {
  const parts: string[] = [`curl -X ${req.method}`]
  parts.push(`  '${req.url}'`)

  for (const h of getActiveHeaders(req.headers)) {
    parts.push(`  -H '${h.key}: ${h.value}'`)
  }

  if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.body.trim()) {
    parts.push(`  -d '${req.body.replace(/'/g, "\\'")}'`)
  }

  return parts.join(' \\\n')
}

function generateFetch(req: RequestConfig): string {
  const headers = getActiveHeaders(req.headers)
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(req.method) && req.body.trim()

  let code = `const response = await fetch('${req.url}', {\n`
  code += `  method: '${req.method}',\n`

  if (headers.length > 0) {
    code += `  headers: {\n`
    for (const h of headers) {
      code += `    '${h.key}': '${h.value}',\n`
    }
    code += `  },\n`
  }

  if (hasBody) {
    code += `  body: ${JSON.stringify(req.body)},\n`
  }

  code += `})\n\n`
  code += `const data = await response.json()\n`
  code += `console.log(data)`

  return code
}

function generateAxios(req: RequestConfig): string {
  const headers = getActiveHeaders(req.headers)
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(req.method) && req.body.trim()
  const method = req.method.toLowerCase()

  let code = `import axios from 'axios'\n\n`

  if (hasBody) {
    code += `const { data } = await axios.${method}('${req.url}', ${req.body}`
    if (headers.length > 0) {
      code += `, {\n  headers: {\n`
      for (const h of headers) {
        code += `    '${h.key}': '${h.value}',\n`
      }
      code += `  },\n}`
    }
    code += `)\n`
  } else {
    code += `const { data } = await axios.${method}('${req.url}'`
    if (headers.length > 0) {
      code += `, {\n  headers: {\n`
      for (const h of headers) {
        code += `    '${h.key}': '${h.value}',\n`
      }
      code += `  },\n}`
    }
    code += `)\n`
  }

  code += `\nconsole.log(data)`
  return code
}

function generatePython(req: RequestConfig): string {
  const headers = getActiveHeaders(req.headers)
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(req.method) && req.body.trim()

  let code = `import requests\n\n`
  code += `response = requests.${req.method.toLowerCase()}(\n`
  code += `    '${req.url}',\n`

  if (headers.length > 0) {
    code += `    headers={\n`
    for (const h of headers) {
      code += `        '${h.key}': '${h.value}',\n`
    }
    code += `    },\n`
  }

  if (hasBody) {
    code += `    json=${req.body},\n`
  }

  code += `)\n\n`
  code += `print(response.json())`

  return code
}

const GENERATORS: Record<CodeFormat, (req: RequestConfig) => string> = {
  curl: generateCurl,
  fetch: generateFetch,
  axios: generateAxios,
  python: generatePython
}

const FORMAT_LABELS: Record<CodeFormat, string> = {
  curl: 'cURL',
  fetch: 'JavaScript Fetch',
  axios: 'Axios',
  python: 'Python Requests'
}

export default function CodeGenerator({
  request,
  onClose
}: CodeGeneratorProps): React.JSX.Element {
  const { t } = useSettings()
  const [format, setFormat] = useState<CodeFormat>('curl')
  const [copied, setCopied] = useState(false)

  const code = GENERATORS[format](request)

  const handleCopy = async (): Promise<void> => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="w-[600px] max-h-[80vh] bg-dark-surface [body.light_&]:bg-light-surface border border-dark-border [body.light_&]:border-light-border rounded-xl shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border [body.light_&]:border-light-border">
          <h2 className="text-sm font-semibold text-dark-text [body.light_&]:text-light-text">
            {t('generateCodeTitle')}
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

        <div className="flex items-center gap-1 px-6 py-3 border-b border-dark-border [body.light_&]:border-light-border">
          {(Object.keys(GENERATORS) as CodeFormat[]).map((f) => (
            <button
              key={f}
              onClick={() => setFormat(f)}
              className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                format === f
                  ? 'bg-dark-accent/15 text-dark-accent font-semibold'
                  : 'text-dark-text-secondary hover:text-dark-text [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-text'
              }`}
            >
              {FORMAT_LABELS[f]}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-auto p-6">
          <pre className="text-xs font-mono whitespace-pre-wrap break-all leading-relaxed p-4 rounded-lg bg-dark-bg [body.light_&]:bg-light-bg text-dark-text [body.light_&]:text-light-text">
            {code}
          </pre>
        </div>

        <div className="flex justify-end px-6 py-4 border-t border-dark-border [body.light_&]:border-light-border">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-dark-accent hover:bg-dark-accent-hover rounded-lg transition-colors"
          >
            {copied ? (
              <>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                {t('copied')}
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
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                {t('copyCode')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
