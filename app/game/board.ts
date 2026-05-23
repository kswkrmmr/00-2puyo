import {
  Board,
  Cell,
  PuyoPair,
  PuyoColor,
  BOARD_ROWS,
  BOARD_COLS,
  SPAWN_COL,
  PUYO_COLORS,
} from './types'

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array.from({ length: BOARD_COLS }, (): Cell => ({
      color: null,
      isGhost: false,
      isClearing: false,
    }))
  )
}

export function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => ({ ...cell })))
}

export function isCellEmpty(board: Board, row: number, col: number): boolean {
  if (row < 0 || row >= BOARD_ROWS || col < 0 || col >= BOARD_COLS) return false
  return board[row][col].color === null
}

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS
}

export function canPlace(board: Board, pair: PuyoPair): boolean {
  const { axis, child } = pair
  if (!isInBounds(axis.row, axis.col) || !isInBounds(child.row, child.col)) return false
  const axisEmpty = board[axis.row][axis.col].color === null
  const childEmpty = board[child.row][child.col].color === null
  return axisEmpty && childEmpty
}

// rotation: 0=child上, 1=child右, 2=child下, 3=child左
function childOffset(rotation: 0 | 1 | 2 | 3): [number, number] {
  const offsets: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]]
  return offsets[rotation]
}

export function createPair(
  axisRow: number,
  axisCol: number,
  axisColor: PuyoColor,
  childColor: PuyoColor,
  rotation: 0 | 1 | 2 | 3 = 0
): PuyoPair {
  const [dr, dc] = childOffset(rotation)
  return {
    axis: { row: axisRow, col: axisCol, color: axisColor },
    child: { row: axisRow + dr, col: axisCol + dc, color: childColor },
    rotation,
  }
}

export function createRandomPair(): PuyoPair {
  const randColor = (): Exclude<PuyoColor, null> =>
    PUYO_COLORS[Math.floor(Math.random() * PUYO_COLORS.length)]
  return createPair(0, SPAWN_COL, randColor(), randColor(), 0)
}

export function moveDown(board: Board, pair: PuyoPair): PuyoPair | null {
  const next: PuyoPair = {
    axis: { ...pair.axis, row: pair.axis.row + 1 },
    child: { ...pair.child, row: pair.child.row + 1 },
    rotation: pair.rotation,
  }
  return canPlace(board, next) ? next : null
}

export function moveLeft(board: Board, pair: PuyoPair): PuyoPair {
  const next: PuyoPair = {
    axis: { ...pair.axis, col: pair.axis.col - 1 },
    child: { ...pair.child, col: pair.child.col - 1 },
    rotation: pair.rotation,
  }
  return canPlace(board, next) ? next : pair
}

export function moveRight(board: Board, pair: PuyoPair): PuyoPair {
  const next: PuyoPair = {
    axis: { ...pair.axis, col: pair.axis.col + 1 },
    child: { ...pair.child, col: pair.child.col + 1 },
    rotation: pair.rotation,
  }
  return canPlace(board, next) ? next : pair
}

export function rotatePair(
  board: Board,
  pair: PuyoPair,
  dir: 'left' | 'right'
): PuyoPair {
  const newRotation = ((pair.rotation + (dir === 'right' ? 1 : 3)) % 4) as 0 | 1 | 2 | 3
  const [dr, dc] = childOffset(newRotation)
  const base: PuyoPair = {
    axis: { ...pair.axis },
    child: {
      row: pair.axis.row + dr,
      col: pair.axis.col + dc,
      color: pair.child.color,
    },
    rotation: newRotation,
  }

  if (canPlace(board, base)) return base

  // 壁蹴り: 軸を左右にずらして再試行
  for (const offset of [-1, 1]) {
    const kicked: PuyoPair = {
      axis: { ...base.axis, col: base.axis.col + offset },
      child: { ...base.child, col: base.child.col + offset },
      rotation: newRotation,
    }
    if (canPlace(board, kicked)) return kicked
  }

  return pair
}

export function placePair(board: Board, pair: PuyoPair): Board {
  const next = cloneBoard(board)
  const place = (row: number, col: number, color: PuyoColor) => {
    if (row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS) {
      next[row][col] = { color, isGhost: false, isClearing: false }
    }
  }
  place(pair.axis.row, pair.axis.col, pair.axis.color)
  place(pair.child.row, pair.child.col, pair.child.color)
  return next
}

export function applyGravity(board: Board): Board {
  const next = cloneBoard(board)
  for (let col = 0; col < BOARD_COLS; col++) {
    const stack: PuyoColor[] = []
    for (let row = BOARD_ROWS - 1; row >= 0; row--) {
      if (next[row][col].color !== null) {
        stack.push(next[row][col].color)
        next[row][col] = { color: null, isGhost: false, isClearing: false }
      }
    }
    let writeRow = BOARD_ROWS - 1
    for (const color of stack) {
      next[writeRow][col] = { color, isGhost: false, isClearing: false }
      writeRow--
    }
  }
  return next
}

export function getGhostPosition(board: Board, pair: PuyoPair): PuyoPair {
  let current = pair
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const next = moveDown(board, current)
    if (next === null) break
    current = next
  }
  return current
}

export function hardDrop(board: Board, pair: PuyoPair): Board {
  const ghost = getGhostPosition(board, pair)
  return placePair(board, ghost)
}

export function isGameOver(board: Board): boolean {
  // スポーン位置（row=0, col=SPAWN_COL と col=SPAWN_COL+1）が埋まっていたらゲームオーバー
  return board[0][SPAWN_COL].color !== null || board[0][SPAWN_COL + 1].color !== null
}

export function overlayPairOnBoard(
  board: Board,
  pair: PuyoPair | null,
  ghostPair: PuyoPair | null
): Board {
  const display = cloneBoard(board)

  if (ghostPair) {
    const setGhost = (row: number, col: number, color: PuyoColor) => {
      if (isInBounds(row, col) && display[row][col].color === null) {
        display[row][col] = { color, isGhost: true, isClearing: false }
      }
    }
    setGhost(ghostPair.axis.row, ghostPair.axis.col, ghostPair.axis.color)
    setGhost(ghostPair.child.row, ghostPair.child.col, ghostPair.child.color)
  }

  if (pair) {
    const set = (row: number, col: number, color: PuyoColor) => {
      if (isInBounds(row, col)) {
        display[row][col] = { color, isGhost: false, isClearing: false }
      }
    }
    set(pair.axis.row, pair.axis.col, pair.axis.color)
    set(pair.child.row, pair.child.col, pair.child.color)
  }

  return display
}
