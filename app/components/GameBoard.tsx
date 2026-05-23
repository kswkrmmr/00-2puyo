'use client'

import { Board, Cell, PuyoColor, BOARD_COLS, BOARD_ROWS } from '@/app/game/types'

const PUYO_BG: Record<Exclude<PuyoColor, null>, string> = {
  red:    'radial-gradient(circle at 35% 30%, #fca5a5, #ef4444, #b91c1c)',
  green:  'radial-gradient(circle at 35% 30%, #86efac, #22c55e, #15803d)',
  blue:   'radial-gradient(circle at 35% 30%, #93c5fd, #3b82f6, #1d4ed8)',
  yellow: 'radial-gradient(circle at 35% 30%, #fde047, #eab308, #a16207)',
}

const PUYO_SHADOW: Record<Exclude<PuyoColor, null>, string> = {
  red:    'inset -2px -3px 5px rgba(0,0,0,.35), 0 0 10px rgba(239,68,68,.4)',
  green:  'inset -2px -3px 5px rgba(0,0,0,.35), 0 0 10px rgba(34,197,94,.4)',
  blue:   'inset -2px -3px 5px rgba(0,0,0,.35), 0 0 10px rgba(59,130,246,.4)',
  yellow: 'inset -2px -3px 5px rgba(0,0,0,.35), 0 0 10px rgba(234,179,8,.4)',
}

const GHOST_COLOR: Record<Exclude<PuyoColor, null>, string> = {
  red: '#ef4444', green: '#22c55e', blue: '#3b82f6', yellow: '#eab308',
}

type PuyoCellProps = {
  cell: Cell
  row: number
  col: number
  board: Board
}

function isSameColor(board: Board, row: number, col: number, color: PuyoColor): boolean {
  if (row < 1 || row >= BOARD_ROWS || col < 0 || col >= BOARD_COLS) return false
  return board[row][col].color === color && !board[row][col].isGhost
}

function getBorderRadius(board: Board, row: number, col: number, color: PuyoColor): string {
  const top    = isSameColor(board, row - 1, col, color)
  const bottom = isSameColor(board, row + 1, col, color)
  const left   = isSameColor(board, row, col - 1, color)
  const right  = isSameColor(board, row, col + 1, color)
  const tl = top || left    ? '20%' : '50%'
  const tr = top || right   ? '20%' : '50%'
  const br = bottom || right ? '20%' : '50%'
  const bl = bottom || left  ? '20%' : '50%'
  return `${tl} ${tr} ${br} ${bl}`
}

function PuyoCell({ cell, row, col, board }: PuyoCellProps) {
  if (cell.color === null) {
    return (
      <div
        className="w-full aspect-square rounded-sm"
        style={{ background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(51,65,85,0.4)' }}
      />
    )
  }

  const c = cell.color as Exclude<PuyoColor, null>

  if (cell.isGhost) {
    return (
      <div
        className="w-full aspect-square rounded-full"
        style={{
          border: `2px dashed ${GHOST_COLOR[c]}`,
          opacity: 0.35,
        }}
      />
    )
  }

  const borderRadius = getBorderRadius(board, row, col, cell.color)

  return (
    <div
      className={`w-full aspect-square${cell.isClearing ? ' animate-clear-flash' : ''}`}
      style={{
        borderRadius,
        background: PUYO_BG[c],
        boxShadow: PUYO_SHADOW[c],
      }}
    />
  )
}

type GameBoardProps = {
  board: Board
}

export default function GameBoard({ board }: GameBoardProps) {
  const visibleBoard = board.slice(1)

  return (
    <div
      className="relative border border-slate-700/50 rounded-lg overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #0f172a 0%, #0a0f1e 100%)',
        boxShadow: '0 0 40px rgba(59,130,246,0.1), inset 0 0 30px rgba(0,0,0,0.5)',
      }}
    >
      <div
        className="grid gap-[2px] p-[2px]"
        style={{ gridTemplateColumns: `repeat(${BOARD_COLS}, 1fr)` }}
      >
        {visibleBoard.map((row, rowIdx) =>
          row.map((cell, colIdx) => (
            <PuyoCell
              key={`${rowIdx}-${colIdx}`}
              cell={cell}
              row={rowIdx + 1}
              col={colIdx}
              board={board}
            />
          ))
        )}
      </div>
    </div>
  )
}
