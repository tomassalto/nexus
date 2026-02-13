import { useState, useRef, useCallback, useEffect, type ReactNode } from 'react'

interface ResizablePanelProps {
  topPanel: ReactNode
  bottomPanel: ReactNode
  storageKey?: string
  defaultRatio?: number
  minTopPx?: number
  minBottomPx?: number
}

export default function ResizablePanel({
  topPanel,
  bottomPanel,
  storageKey = 'panel-split-ratio',
  defaultRatio = 45,
  minTopPx = 180,
  minBottomPx = 180
}: ResizablePanelProps): React.JSX.Element {
  const [ratio, setRatio] = useState<number>(() => {
    const saved = localStorage.getItem(storageKey)
    return saved ? parseFloat(saved) : defaultRatio
  })

  const containerRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    dragging.current = true
    document.body.style.cursor = 'row-resize'
    document.body.style.userSelect = 'none'
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent): void => {
      if (!dragging.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const y = e.clientY - rect.top
      const totalHeight = rect.height

      // Calcular limites en porcentaje basados en px minimos
      const minTopPercent = (minTopPx / totalHeight) * 100
      const maxTopPercent = 100 - (minBottomPx / totalHeight) * 100

      let newRatio = (y / totalHeight) * 100
      newRatio = Math.max(minTopPercent, Math.min(maxTopPercent, newRatio))

      setRatio(newRatio)
    }

    const handleMouseUp = (): void => {
      if (dragging.current) {
        dragging.current = false
        document.body.style.cursor = ''
        document.body.style.userSelect = ''
        // Persistir
        const container = containerRef.current
        if (container) {
          const rect = container.getBoundingClientRect()
          const topH = rect.height * (ratio / 100)
          const minP = (minTopPx / rect.height) * 100
          const maxP = 100 - (minBottomPx / rect.height) * 100
          const clamped = Math.max(minP, Math.min(maxP, (topH / rect.height) * 100))
          localStorage.setItem(storageKey, String(clamped))
        }
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [ratio, storageKey, minTopPx, minBottomPx])

  // Guardar ratio al cambiar
  useEffect(() => {
    localStorage.setItem(storageKey, String(ratio))
  }, [ratio, storageKey])

  return (
    <div ref={containerRef} className="flex flex-col flex-1 min-h-0 relative">
      {/* Top panel */}
      <div
        className="flex flex-col overflow-hidden border-b border-dark-border [body.light_&]:border-light-border"
        style={{ height: `${ratio}%` }}
      >
        {topPanel}
      </div>

      {/* Drag handle */}
      <div
        onMouseDown={handleMouseDown}
        className="h-1.5 cursor-row-resize hover:bg-dark-accent/30 active:bg-dark-accent/50 transition-colors shrink-0 flex items-center justify-center group"
      >
        <div className="w-8 h-0.5 rounded-full bg-dark-border group-hover:bg-dark-accent/50 [body.light_&]:bg-light-border transition-colors" />
      </div>

      {/* Bottom panel */}
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
        {bottomPanel}
      </div>
    </div>
  )
}
