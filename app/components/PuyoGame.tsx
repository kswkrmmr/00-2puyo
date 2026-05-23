'use client'

import { useCallback } from 'react'
import { useGameState, Action } from '@/app/hooks/useGameState'
import { useGameLoop } from '@/app/hooks/useGameLoop'
import { useKeyboard, KeyAction } from '@/app/hooks/useKeyboard'
import GameBoard from '@/app/components/GameBoard'
import NextPuyoPreview from '@/app/components/NextPuyoPreview'
import ScorePanel from '@/app/components/ScorePanel'

export default function PuyoGame() {
  const { state, displayBoard, fallIntervalMs, dispatch, tick } = useGameState()

  const isFalling = (state.phase === 'falling' || state.phase === 'locking') && !state.isPaused

  useGameLoop(tick, isFalling, state.isSoftDrop ? 50 : fallIntervalMs)

  const handleKeyAction = useCallback(
    (action: KeyAction) => {
      const map: Partial<Record<KeyAction, Action>> = {
        moveLeft:      { type: 'MOVE_LEFT' },
        moveRight:     { type: 'MOVE_RIGHT' },
        rotateLeft:    { type: 'ROTATE_LEFT' },
        rotateRight:   { type: 'ROTATE_RIGHT' },
        softDropStart: { type: 'SOFT_DROP_START' },
        softDropEnd:   { type: 'SOFT_DROP_END' },
        hardDrop:      { type: 'HARD_DROP' },
        pause:         { type: 'TOGGLE_PAUSE' },
        restart:       state.phase !== 'idle' ? { type: 'START_GAME' } : undefined,
        start: state.phase === 'idle' || state.phase === 'gameover'
          ? { type: 'START_GAME' }
          : undefined,
      }
      const a = map[action]
      if (a) dispatch(a)
    },
    [dispatch, state.phase]
  )

  useKeyboard(handleKeyAction, true)

  const handleStart = useCallback(() => dispatch({ type: 'START_GAME' }), [dispatch])
  const handlePause = useCallback(() => dispatch({ type: 'TOGGLE_PAUSE' }), [dispatch])

  return (
    <main
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg, #020617 0%, #0f172a 50%, #020617 100%)' }}
    >
      <div className="flex flex-col items-center gap-6">
        <h1
          className="text-3xl font-bold font-mono tracking-[0.2em] text-transparent bg-clip-text"
          style={{ backgroundImage: 'linear-gradient(90deg, #ef4444, #eab308, #22c55e, #3b82f6)' }}
        >
          PUYO PUYO
        </h1>

        <div className="flex gap-3 items-start">
          <ScorePanel
            score={state.score}
            highScore={state.highScore}
            level={state.level}
            phase={state.phase}
            isPaused={state.isPaused}
            onStart={handleStart}
            onPause={handlePause}
          />

          <div className="relative">
            <div style={{ width: '192px' }}>
              <GameBoard board={displayBoard} />
            </div>

            {state.chain >= 2 && (
              <div
                key={state.chain}
                className="absolute top-1/3 left-1/2 pointer-events-none animate-chain-pop z-10"
                style={{ whiteSpace: 'nowrap' }}
              >
                <span
                  className="text-3xl font-black font-mono drop-shadow-lg"
                  style={{
                    color: '#fff',
                    textShadow: '0 0 20px rgba(250,204,21,0.8), 0 2px 4px rgba(0,0,0,0.9)',
                  }}
                >
                  {state.chain}連鎖!!
                </span>
              </div>
            )}

            {state.phase === 'gameover' && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center rounded-lg animate-fade-in"
                style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
              >
                <div className="text-xl font-black font-mono text-red-400 tracking-widest mb-2">
                  GAME OVER
                </div>
                <div className="text-sm font-mono text-slate-400">
                  Enter or Start to retry
                </div>
              </div>
            )}

            {state.phase === 'idle' && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center rounded-lg"
                style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
              >
                <div className="text-sm font-mono text-slate-300 tracking-wider animate-pulse">
                  Press START
                </div>
              </div>
            )}

            {state.isPaused && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center rounded-lg gap-3 animate-fade-in"
                style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}
              >
                <div className="text-2xl font-black font-mono text-white tracking-[0.2em]">
                  PAUSE
                </div>
                <button
                  onClick={handlePause}
                  className="w-32 py-2 rounded-lg text-sm font-bold font-mono tracking-wide
                    bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white transition-colors cursor-pointer"
                >
                  RESUME
                </button>
                <button
                  onClick={handleStart}
                  className="w-32 py-2 rounded-lg text-sm font-bold font-mono tracking-wide
                    bg-slate-700 hover:bg-slate-600 active:bg-slate-800 text-white transition-colors cursor-pointer"
                >
                  RESTART
                </button>
                <div className="text-[10px] text-slate-500 font-mono mt-1">P / Esc to resume</div>
              </div>
            )}
          </div>

          <NextPuyoPreview nextPairs={state.nextPairs} />
        </div>
      </div>
    </main>
  )
}
