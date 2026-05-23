import { ClearResult } from './types'

const CHAIN_BONUS = [0, 8, 16, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448, 480, 512]
const COLOR_BONUS = [0, 0, 3, 6, 12]

const HIGH_SCORE_KEY = 'puyo-high-score'

export function calculateScore(result: ClearResult): number {
  const chainBonus = CHAIN_BONUS[Math.min(result.chainCount, CHAIN_BONUS.length - 1)]
  const colorBonus = COLOR_BONUS[Math.min(result.colorCount, COLOR_BONUS.length - 1)]
  const multiplier = Math.max(1, chainBonus + colorBonus)
  return 10 * result.totalCleared * multiplier
}

export function calcLevel(totalCleared: number): number {
  return Math.min(Math.floor(totalCleared / 30), 9)
}

export function loadHighScore(): number {
  if (typeof window === 'undefined') return 0
  return parseInt(localStorage.getItem(HIGH_SCORE_KEY) ?? '0', 10)
}

export function saveHighScore(score: number): void {
  if (typeof window === 'undefined') return
  const current = loadHighScore()
  if (score > current) {
    localStorage.setItem(HIGH_SCORE_KEY, score.toString())
  }
}
