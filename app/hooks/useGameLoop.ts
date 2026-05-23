'use client'

import { useEffect, useRef } from 'react'

export function useGameLoop(
  onTick: () => void,
  isActive: boolean,
  intervalMs: number
): void {
  const onTickRef = useRef(onTick)
  onTickRef.current = onTick

  useEffect(() => {
    if (!isActive) return

    let rafId: number
    let lastTime = 0
    let accumulator = 0

    const loop = (time: number) => {
      if (lastTime !== 0) {
        const delta = Math.min(time - lastTime, 200) // 最大200msでクランプ（タブ非アクティブ対策）
        accumulator += delta
        if (accumulator >= intervalMs) {
          accumulator -= intervalMs
          onTickRef.current()
        }
      }
      lastTime = time
      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [isActive, intervalMs])
}
