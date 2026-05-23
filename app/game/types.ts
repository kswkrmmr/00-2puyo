export type PuyoColor = 'red' | 'green' | 'blue' | 'yellow' | null

export type Cell = {
  color: PuyoColor
  isGhost: boolean
  isClearing: boolean
}

export type Board = Cell[][]

export type PuyoPair = {
  axis: { row: number; col: number; color: PuyoColor }
  child: { row: number; col: number; color: PuyoColor }
  rotation: 0 | 1 | 2 | 3
}

export type GamePhase =
  | 'idle'
  | 'falling'
  | 'locking'
  | 'clearing'
  | 'dropping'
  | 'gameover'

export type GameState = {
  board: Board
  currentPair: PuyoPair | null
  nextPairs: [PuyoPair, PuyoPair]
  phase: GamePhase
  score: number
  highScore: number
  chain: number
  level: number
  totalCleared: number
  isSoftDrop: boolean
  isPaused: boolean
}

export type ClearResult = {
  clearedCells: Array<{ row: number; col: number; color: PuyoColor }>
  chainCount: number
  colorCount: number
  totalCleared: number
}

export const BOARD_ROWS = 13
export const BOARD_COLS = 6
export const SPAWN_COL = 2

export const FALL_SPEEDS = [800, 700, 600, 500, 400, 300, 200, 150, 100, 80]
export const SOFT_DROP_SPEED = 50
export const LOCK_DELAY = 300
export const CLEAR_ANIM_DURATION = 400
export const DROP_ANIM_DURATION = 150

export const PUYO_COLORS: Exclude<PuyoColor, null>[] = ['red', 'green', 'blue', 'yellow']
