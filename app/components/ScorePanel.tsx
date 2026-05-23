'use client'

import { GamePhase } from '@/app/game/types'

type ScorePanelProps = {
  score: number
  highScore: number
  level: number
  phase: GamePhase
  isPaused: boolean
  onStart: () => void
  onPause: () => void
}

export default function ScorePanel({ score, highScore, level, phase, isPaused, onStart, onPause }: ScorePanelProps) {
  const isIdle = phase === 'idle'
  const isGameOver = phase === 'gameover'
  const isPlaying = !isIdle && !isGameOver

  return (
    <div
      className="flex flex-col gap-3 p-4 rounded-xl border border-white/10 min-w-[140px]"
      style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(8px)' }}
    >
      {/* スコア */}
      <div>
        <div className="text-xs text-slate-500 font-mono tracking-widest mb-0.5">SCORE</div>
        <div className="text-2xl font-bold font-mono text-white tabular-nums">
          {score.toLocaleString()}
        </div>
      </div>

      {/* ハイスコア */}
      <div>
        <div className="text-xs text-slate-500 font-mono tracking-widest mb-0.5">BEST</div>
        <div className="text-base font-mono text-yellow-400/80 tabular-nums">
          {highScore.toLocaleString()}
        </div>
      </div>

      {/* レベル */}
      <div>
        <div className="text-xs text-slate-500 font-mono tracking-widest mb-0.5">LEVEL</div>
        <div className="text-lg font-bold font-mono text-blue-400 tabular-nums">{level + 1}</div>
      </div>

      <div className="border-t border-white/10" />

      {/* ボタン */}
      {(isIdle || isGameOver) && (
        <button
          onClick={onStart}
          className="w-full py-2 px-3 rounded-lg text-sm font-bold font-mono tracking-wide
            bg-blue-600 hover:bg-blue-500 active:bg-blue-700
            text-white transition-colors cursor-pointer"
        >
          {isGameOver ? 'RETRY' : 'START'}
        </button>
      )}

      {isPlaying && (
        <div className="flex flex-col gap-2">
          <button
            onClick={onPause}
            className="w-full py-2 px-3 rounded-lg text-sm font-bold font-mono tracking-wide
              bg-slate-700 hover:bg-slate-600 active:bg-slate-800
              text-white transition-colors cursor-pointer"
          >
            {isPaused ? 'RESUME' : 'PAUSE'}
          </button>
          <button
            onClick={onStart}
            className="w-full py-2 px-3 rounded-lg text-sm font-bold font-mono tracking-wide
              bg-slate-800 hover:bg-slate-700 active:bg-slate-900
              text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            RESTART
          </button>
        </div>
      )}

      {/* 操作説明 */}
      {isPlaying && !isPaused && (
        <div className="text-[10px] text-slate-600 font-mono space-y-0.5 leading-relaxed">
          <div>← → : 移動</div>
          <div>Z / X : 回転</div>
          <div>↓ : 加速</div>
          <div>Space : 落下</div>
          <div>P / Esc : 一時停止</div>
          <div>R : リスタート</div>
        </div>
      )}
    </div>
  )
}
