'use client'

import { PuyoPair, PuyoColor } from '@/app/game/types'

const PUYO_BG: Record<Exclude<PuyoColor, null>, string> = {
  red:    'radial-gradient(circle at 35% 30%, #fca5a5, #ef4444, #b91c1c)',
  green:  'radial-gradient(circle at 35% 30%, #86efac, #22c55e, #15803d)',
  blue:   'radial-gradient(circle at 35% 30%, #93c5fd, #3b82f6, #1d4ed8)',
  yellow: 'radial-gradient(circle at 35% 30%, #fde047, #eab308, #a16207)',
}

type MiniPuyoProps = {
  color: PuyoColor
  size?: 'sm' | 'md'
}

function MiniPuyo({ color, size = 'md' }: MiniPuyoProps) {
  const px = size === 'md' ? 32 : 24
  if (!color) return <div style={{ width: px, height: px }} />
  return (
    <div
      style={{
        width: px,
        height: px,
        borderRadius: '50%',
        background: PUYO_BG[color],
        boxShadow: 'inset -2px -3px 4px rgba(0,0,0,.3)',
      }}
    />
  )
}

type PairPreviewProps = {
  pair: PuyoPair
  label: string
  size?: 'sm' | 'md'
}

function PairPreview({ pair, label, size = 'md' }: PairPreviewProps) {
  const { rotation } = pair
  const axisColor = pair.axis.color
  const childColor = pair.child.color

  // rotation: 0=child上, 1=child右, 2=child下, 3=child左
  const isVertical = rotation === 0 || rotation === 2

  let first: PuyoColor, second: PuyoColor
  if (rotation === 0)      { first = childColor; second = axisColor }
  else if (rotation === 1) { first = axisColor;  second = childColor }
  else if (rotation === 2) { first = axisColor;  second = childColor }
  else                     { first = childColor; second = axisColor }

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs text-slate-500 font-mono tracking-widest">{label}</span>
      <div className={`flex ${isVertical ? 'flex-col' : 'flex-row'} gap-1`}>
        <MiniPuyo color={first} size={size} />
        <MiniPuyo color={second} size={size} />
      </div>
    </div>
  )
}

type NextPuyoPreviewProps = {
  nextPairs: [PuyoPair, PuyoPair]
}

export default function NextPuyoPreview({ nextPairs }: NextPuyoPreviewProps) {
  return (
    <div
      className="flex flex-col gap-4 p-4 rounded-xl border border-white/10"
      style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(8px)' }}
    >
      <PairPreview pair={nextPairs[0]} label="NEXT" size="md" />
      <div className="border-t border-white/10" />
      <PairPreview pair={nextPairs[1]} label="NEXT2" size="sm" />
    </div>
  )
}
