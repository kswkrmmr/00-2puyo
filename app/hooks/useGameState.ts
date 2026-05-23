'use client'

import { useReducer, useEffect, useCallback } from 'react'
import {
  GameState,
  FALL_SPEEDS,
  SOFT_DROP_SPEED,
  LOCK_DELAY,
  CLEAR_ANIM_DURATION,
  DROP_ANIM_DURATION,
} from '@/app/game/types'
import {
  createEmptyBoard,
  createRandomPair,
  moveDown,
  moveLeft,
  moveRight,
  rotatePair,
  placePair,
  applyGravity,
  getGhostPosition,
  hardDrop,
  overlayPairOnBoard,
} from '@/app/game/board'
import { markClearing, clearPuyos, hasClearable } from '@/app/game/logic'
import { calculateScore, calcLevel, loadHighScore, saveHighScore } from '@/app/game/scoring'

type Action =
  | { type: 'START_GAME' }
  | { type: 'TOGGLE_PAUSE' }
  | { type: 'TICK' }
  | { type: 'MOVE_LEFT' }
  | { type: 'MOVE_RIGHT' }
  | { type: 'ROTATE_LEFT' }
  | { type: 'ROTATE_RIGHT' }
  | { type: 'SOFT_DROP_START' }
  | { type: 'SOFT_DROP_END' }
  | { type: 'HARD_DROP' }
  | { type: 'LANDING_CONFIRMED' }
  | { type: 'CLEAR_ANIMATION_DONE' }
  | { type: 'GRAVITY_DONE' }

function makeInitialState(): GameState {
  return {
    board: createEmptyBoard(),
    currentPair: null,
    nextPairs: [createRandomPair(), createRandomPair()],
    phase: 'idle',
    score: 0,
    highScore: 0,
    chain: 0,
    level: 0,
    totalCleared: 0,
    isSoftDrop: false,
    isPaused: false,
  }
}

// ぷよを盤面に入場させる。moveDown で一歩進めて可視エリアに入れる。
// 一歩も進めなければゲームオーバー。
function spawnNextPair(state: GameState): GameState {
  const [next1, next2] = state.nextPairs
  const nextState = {
    ...state,
    nextPairs: [next2, createRandomPair()] as [typeof next2, ReturnType<typeof createRandomPair>],
    isSoftDrop: false,
  }

  // 一歩目: row0→row1 (必須。失敗 = ゲームオーバー)
  const step1 = moveDown(state.board, next1)
  if (!step1) {
    saveHighScore(state.score)
    return {
      ...nextState,
      currentPair: null,
      phase: 'gameover',
      highScore: Math.max(state.score, state.highScore),
    }
  }

  // 二歩目: row1→row2 (任意。両ぷよを可視エリアに入れる)
  const step2 = moveDown(state.board, step1)

  return {
    ...nextState,
    currentPair: step2 ?? step1,
    phase: 'falling',
  }
}

function handleLanding(state: GameState): GameState {
  if (!state.currentPair) return state

  const landed = placePair(state.board, state.currentPair)
  const hasClears = hasClearable(landed)

  if (hasClears) {
    return {
      ...state,
      board: markClearing(landed),
      currentPair: null,
      phase: 'clearing',
    }
  }

  const afterGravity = applyGravity(landed)
  return spawnNextPair({ ...state, board: afterGravity, currentPair: null })
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START_GAME': {
      const fresh = makeInitialState()
      return {
        ...spawnNextPair(fresh),
        highScore: loadHighScore(),
      }
    }

    case 'TOGGLE_PAUSE': {
      if (state.phase === 'idle' || state.phase === 'gameover') return state
      return { ...state, isPaused: !state.isPaused, isSoftDrop: false }
    }

    case 'TICK': {
      if (state.phase !== 'falling' || !state.currentPair) return state
      const moved = moveDown(state.board, state.currentPair)
      if (moved) return { ...state, currentPair: moved }
      return { ...state, phase: 'locking' }
    }

    case 'MOVE_LEFT': {
      if ((state.phase !== 'falling' && state.phase !== 'locking') || !state.currentPair) return state
      return { ...state, currentPair: moveLeft(state.board, state.currentPair), phase: 'falling' }
    }

    case 'MOVE_RIGHT': {
      if ((state.phase !== 'falling' && state.phase !== 'locking') || !state.currentPair) return state
      return { ...state, currentPair: moveRight(state.board, state.currentPair), phase: 'falling' }
    }

    case 'ROTATE_LEFT': {
      if ((state.phase !== 'falling' && state.phase !== 'locking') || !state.currentPair) return state
      return { ...state, currentPair: rotatePair(state.board, state.currentPair, 'left'), phase: 'falling' }
    }

    case 'ROTATE_RIGHT': {
      if ((state.phase !== 'falling' && state.phase !== 'locking') || !state.currentPair) return state
      return { ...state, currentPair: rotatePair(state.board, state.currentPair, 'right'), phase: 'falling' }
    }

    case 'SOFT_DROP_START':
      return { ...state, isSoftDrop: true }

    case 'SOFT_DROP_END':
      return { ...state, isSoftDrop: false }

    case 'HARD_DROP': {
      if ((state.phase !== 'falling' && state.phase !== 'locking') || !state.currentPair) return state
      const dropped = hardDrop(state.board, state.currentPair)
      const hasClears = hasClearable(dropped)

      if (hasClears) {
        return { ...state, board: markClearing(dropped), currentPair: null, phase: 'clearing' }
      }

      return spawnNextPair({ ...state, board: applyGravity(dropped), currentPair: null })
    }

    case 'LANDING_CONFIRMED': {
      if (state.phase !== 'locking') return state
      return handleLanding(state)
    }

    case 'CLEAR_ANIMATION_DONE': {
      if (state.phase !== 'clearing') return state
      const { board: cleared, result } = clearPuyos(state.board, state.chain + 1)
      if (!result) return spawnNextPair({ ...state, board: state.board, chain: 0 })

      const gained = calculateScore(result)
      const newTotal = state.totalCleared + result.totalCleared
      const newChain = state.chain + 1
      const newScore = state.score + gained
      const afterGravity = applyGravity(cleared)

      return {
        ...state,
        board: afterGravity,
        score: newScore,
        highScore: Math.max(newScore, state.highScore),
        chain: newChain,
        totalCleared: newTotal,
        level: calcLevel(newTotal),
        phase: 'dropping',
      }
    }

    case 'GRAVITY_DONE': {
      if (state.phase !== 'dropping') return state
      if (hasClearable(state.board)) {
        return { ...state, board: markClearing(state.board), phase: 'clearing' }
      }
      return spawnNextPair({ ...state, chain: 0 })
    }

    default:
      return state
  }
}

export type { Action }

export function useGameState() {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    ...makeInitialState(),
    highScore: typeof window !== 'undefined' ? loadHighScore() : 0,
  }))

  // locking フェーズのタイマー（currentPair が変わったらリセット）
  useEffect(() => {
    if (state.phase !== 'locking' || state.isPaused) return
    const timer = setTimeout(() => dispatch({ type: 'LANDING_CONFIRMED' }), LOCK_DELAY)
    return () => clearTimeout(timer)
  }, [state.phase, state.currentPair, state.isPaused])

  // clearing フェーズのタイマー
  useEffect(() => {
    if (state.phase !== 'clearing' || state.isPaused) return
    const timer = setTimeout(() => dispatch({ type: 'CLEAR_ANIMATION_DONE' }), CLEAR_ANIM_DURATION)
    return () => clearTimeout(timer)
  }, [state.phase, state.chain, state.isPaused])

  // dropping フェーズのタイマー
  useEffect(() => {
    if (state.phase !== 'dropping' || state.isPaused) return
    const timer = setTimeout(() => dispatch({ type: 'GRAVITY_DONE' }), DROP_ANIM_DURATION)
    return () => clearTimeout(timer)
  }, [state.phase, state.isPaused])

  const fallIntervalMs = state.isSoftDrop ? SOFT_DROP_SPEED : FALL_SPEEDS[state.level]

  const ghostPair =
    state.currentPair && state.phase === 'falling'
      ? getGhostPosition(state.board, state.currentPair)
      : null

  const displayBoard = overlayPairOnBoard(state.board, state.currentPair, ghostPair)

  const tick = useCallback(() => dispatch({ type: 'TICK' }), [])

  return { state, displayBoard, fallIntervalMs, dispatch, tick }
}
