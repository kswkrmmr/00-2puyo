import { Board, Cell, ClearResult, PuyoColor, BOARD_ROWS, BOARD_COLS } from './types'
import { cloneBoard } from './board'

const DIRS: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]]

export function findConnectedGroups(board: Board): Array<Array<{ row: number; col: number }>> {
  const visited = Array.from({ length: BOARD_ROWS }, () => new Array(BOARD_COLS).fill(false))
  const groups: Array<Array<{ row: number; col: number }>> = []

  // row=0 はスポーンゾーン: 消去判定に含めない
  for (let row = 1; row < BOARD_ROWS; row++) {
    for (let col = 0; col < BOARD_COLS; col++) {
      if (visited[row][col] || board[row][col].color === null) continue

      const color = board[row][col].color
      const group: Array<{ row: number; col: number }> = []
      const queue: [number, number][] = [[row, col]]
      visited[row][col] = true

      while (queue.length > 0) {
        const [r, c] = queue.shift()!
        group.push({ row: r, col: c })

        for (const [dr, dc] of DIRS) {
          const nr = r + dr
          const nc = c + dc
          if (
            nr >= 1 && nr < BOARD_ROWS &&
            nc >= 0 && nc < BOARD_COLS &&
            !visited[nr][nc] &&
            board[nr][nc].color === color
          ) {
            visited[nr][nc] = true
            queue.push([nr, nc])
          }
        }
      }

      groups.push(group)
    }
  }

  return groups
}

export function clearPuyos(
  board: Board,
  chain: number
): { board: Board; result: ClearResult | null } {
  const groups = findConnectedGroups(board)
  const toClear = groups.filter(g => g.length >= 4)

  if (toClear.length === 0) return { board, result: null }

  const clearedCells: ClearResult['clearedCells'] = []
  const colors = new Set<PuyoColor>()

  const next = cloneBoard(board)
  for (const group of toClear) {
    for (const { row, col } of group) {
      clearedCells.push({ row, col, color: next[row][col].color })
      colors.add(next[row][col].color)
      next[row][col] = { color: null, isGhost: false, isClearing: false }
    }
  }

  return {
    board: next,
    result: {
      clearedCells,
      chainCount: chain,
      colorCount: colors.size,
      totalCleared: clearedCells.length,
    },
  }
}

export function markClearing(board: Board): Board {
  const groups = findConnectedGroups(board)
  const toMark = groups.filter(g => g.length >= 4)
  if (toMark.length === 0) return board

  const next = cloneBoard(board)
  for (const group of toMark) {
    for (const { row, col } of group) {
      next[row][col] = { ...next[row][col], isClearing: true }
    }
  }
  return next
}

export function hasClearable(board: Board): boolean {
  const groups = findConnectedGroups(board)
  return groups.some(g => g.length >= 4)
}
