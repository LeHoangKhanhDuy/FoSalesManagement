import { useEffect, useRef, type RefObject } from 'react'

interface BarcodeScannerOptions {
  manualInput?: RefObject<HTMLInputElement | null>
  enabled?: boolean
  minLength?: number
  maxKeyInterval?: number
}

const isEditable = (el: EventTarget | null) => {
  if (!(el instanceof HTMLElement)) return false
  if (el.isContentEditable) return true
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) return true
  if (el instanceof HTMLInputElement) return !['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'color', 'file'].includes(el.type)
  return false
}

export function useBarcodeScanner(
  onScan: (code: string) => void,
  { manualInput, enabled = true, minLength = 4, maxKeyInterval = 50 }: BarcodeScannerOptions = {},
) {
  const onScanRef = useRef(onScan)
  onScanRef.current = onScan

  useEffect(() => {
    if (!enabled) return
    let buffer = ''
    let lastTime = 0
    let lastTarget: EventTarget | null = null
    let originalInput: { element: HTMLInputElement; value: string; start: number; end: number } | undefined

    const onKeyDown = (e: KeyboardEvent) => {
      const editable = isEditable(e.target)
      const otherInput = manualInput && e.target instanceof HTMLInputElement && e.target !== manualInput.current
        && ['text', 'search'].includes(e.target.type) ? e.target : null
      if (e.ctrlKey || e.metaKey || e.altKey || (editable && !otherInput)) {
        buffer = ''
        return
      }
      const now = performance.now()
      const fast = e.target === lastTarget && now - lastTime <= maxKeyInterval
      lastTarget = e.target
      lastTime = now

      if (e.key === 'Enter' || e.key === 'Tab') {
        if (fast && buffer.length >= minLength) {
          e.preventDefault()
          e.stopPropagation()
          if (originalInput?.element === otherInput && originalInput) {
            const { element, value, start, end } = originalInput
            if (element.value === value.slice(0, start) + buffer + value.slice(end)) {
              element.setRangeText(value.slice(start, end), start, start + buffer.length, 'select')
              element.setSelectionRange(start, end)
              element.dispatchEvent(new Event('input', { bubbles: true }))
            }
          }
          onScanRef.current(buffer)
        }
        buffer = ''
        return
      }

      if (e.key.length !== 1) return
      if (!fast || !buffer) {
        originalInput = otherInput ? {
          element: otherInput, value: otherInput.value,
          start: otherInput.selectionStart ?? 0, end: otherInput.selectionEnd ?? 0,
        } : undefined
      }
      buffer = fast ? buffer + e.key : e.key
      if (!editable && buffer.length > 1) e.preventDefault()
    }

    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [enabled, minLength, maxKeyInterval, manualInput])
}
