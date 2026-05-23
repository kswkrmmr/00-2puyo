'use client'

import { useEffect, useRef } from 'react'

export type KeyAction =
  | 'moveLeft'
  | 'moveRight'
  | 'rotateLeft'
  | 'rotateRight'
  | 'softDropStart'
  | 'softDropEnd'
  | 'hardDrop'
  | 'start'
  | 'pause'
  | 'restart'

const KEY_MAP: Record<string, KeyAction> = {
  ArrowLeft: 'moveLeft',
  a: 'moveLeft',
  ArrowRight: 'moveRight',
  d: 'moveRight',
  z: 'rotateLeft',
  Z: 'rotateLeft',
  x: 'rotateRight',
  X: 'rotateRight',
  ArrowUp: 'rotateRight',
  ArrowDown: 'softDropStart',
  s: 'softDropStart',
  S: 'softDropStart',
  ' ': 'hardDrop',
  Enter: 'start',
  p: 'pause',
  P: 'pause',
  Escape: 'pause',
  r: 'restart',
  R: 'restart',
}

const DAS_DELAY = 200
const DAS_INTERVAL = 60

export function useKeyboard(
  onAction: (action: KeyAction) => void,
  isActive: boolean
): void {
  const onActionRef = useRef(onAction)
  onActionRef.current = onAction

  useEffect(() => {
    const held = new Set<string>()
    const dasTimers = new Map<string, ReturnType<typeof setTimeout>>()
    const dasIntervals = new Map<string, ReturnType<typeof setInterval>>()

    const clearDas = (key: string) => {
      const t = dasTimers.get(key)
      if (t !== undefined) clearTimeout(t)
      const i = dasIntervals.get(key)
      if (i !== undefined) clearInterval(i)
      dasTimers.delete(key)
      dasIntervals.delete(key)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return

      const action = KEY_MAP[e.key]
      if (!action) return

      e.preventDefault()

      if (!isActive && action !== 'start' && action !== 'pause' && action !== 'restart') return

      held.add(e.key)
      onActionRef.current(action)

      if (action === 'moveLeft' || action === 'moveRight') {
        const timer = setTimeout(() => {
          const interval = setInterval(() => {
            if (held.has(e.key)) onActionRef.current(action)
          }, DAS_INTERVAL)
          dasIntervals.set(e.key, interval)
        }, DAS_DELAY)
        dasTimers.set(e.key, timer)
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      held.delete(e.key)
      clearDas(e.key)

      const action = KEY_MAP[e.key]
      if (action === 'softDropStart') {
        onActionRef.current('softDropEnd')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      for (const key of held) clearDas(key)
    }
  }, [isActive])
}
