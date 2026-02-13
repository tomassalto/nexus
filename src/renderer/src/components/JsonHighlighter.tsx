// Syntax highlighting simple para JSON sin librerias externas.
// Tokeniza el JSON y aplica colores via spans.

interface JsonHighlighterProps {
  json: string
}

interface Token {
  type: 'key' | 'string' | 'number' | 'boolean' | 'null' | 'bracket' | 'text'
  value: string
}

const TOKEN_COLORS: Record<Token['type'], string> = {
  key: 'text-[#67d4f1]',       // cyan
  string: 'text-[#a5d66b]',    // verde
  number: 'text-[#f0a05a]',    // naranja
  boolean: 'text-[#c792ea]',   // violeta
  null: 'text-[#ef5350]',      // rojo
  bracket: 'text-dark-text-secondary [body.light_&]:text-light-text-secondary',
  text: 'text-dark-text [body.light_&]:text-light-text'
}

function tokenize(json: string): Token[] {
  const tokens: Token[] = []
  // Regex para matchear partes del JSON
  const regex = /("(?:\\.|[^"\\])*")\s*:|("(?:\\.|[^"\\])*")|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|(\btrue\b|\bfalse\b)|(\bnull\b)|([\[\]{}:,])|(\s+)|(.)/g

  let match: RegExpExecArray | null
  while ((match = regex.exec(json)) !== null) {
    if (match[1]) {
      // Key (string followed by colon)
      tokens.push({ type: 'key', value: match[1] })
      // Find the colon
      const colonIdx = match[0].indexOf(':', match[1].length)
      if (colonIdx !== -1) {
        tokens.push({ type: 'bracket', value: ':' })
      }
    } else if (match[2]) {
      tokens.push({ type: 'string', value: match[2] })
    } else if (match[3]) {
      tokens.push({ type: 'number', value: match[3] })
    } else if (match[4]) {
      tokens.push({ type: 'boolean', value: match[4] })
    } else if (match[5]) {
      tokens.push({ type: 'null', value: match[5] })
    } else if (match[6]) {
      tokens.push({ type: 'bracket', value: match[6] })
    } else if (match[7]) {
      // whitespace - preserve as-is
      tokens.push({ type: 'text', value: match[7] })
    } else if (match[8]) {
      tokens.push({ type: 'text', value: match[8] })
    }
  }

  return tokens
}

export default function JsonHighlighter({ json }: JsonHighlighterProps): React.JSX.Element {
  // Intentar formatear el JSON primero
  let formatted = json
  try {
    formatted = JSON.stringify(JSON.parse(json), null, 2)
  } catch {
    // No es JSON valido, mostrar tal cual
  }

  const tokens = tokenize(formatted)

  return (
    <pre className="text-xs font-mono whitespace-pre-wrap break-all leading-relaxed p-4 rounded-lg bg-dark-surface [body.light_&]:bg-light-surface">
      {tokens.map((token, i) => (
        <span key={i} className={TOKEN_COLORS[token.type]}>
          {token.value}
        </span>
      ))}
    </pre>
  )
}
