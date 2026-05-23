# Puyo Puyo

Next.js 16 + TypeScript + Tailwind CSS v4 で作ったぷよぷよゲーム。

## 起動

```bash
npm install
npm run dev
```

`http://localhost:3100` をブラウザで開く。

## 操作

| 操作 | キー |
|---|---|
| 左移動 | `←` / `A` |
| 右移動 | `→` / `D` |
| 左回転 | `Z` |
| 右回転 | `X` / `↑` |
| 高速落下 | `↓` / `S` |
| 即時落下 | `Space` |
| 一時停止 / 再開 | `P` / `Escape` |
| リスタート | `R` |

## 技術スタック

- **Next.js 16** (App Router, Turbopack)
- **TypeScript** (strict mode)
- **Tailwind CSS v4**

## ディレクトリ構成

```
app/
├── game/           # ゲームロジック（純粋関数）
│   ├── types.ts    # 型定義・定数
│   ├── board.ts    # 盤面操作（移動・回転・落下・ゴースト）
│   ├── logic.ts    # BFS 連鎖判定・消去処理
│   └── scoring.ts  # スコア計算・ハイスコア保存
├── hooks/
│   ├── useGameState.ts  # useReducer によるゲーム状態管理
│   ├── useGameLoop.ts   # RAF + accumulator による落下ループ
│   └── useKeyboard.ts   # キーボード入力（DAS 対応）
└── components/
    ├── PuyoGame.tsx         # ゲームルートコンポーネント
    ├── GameBoard.tsx        # 盤面描画
    ├── NextPuyoPreview.tsx  # NEXT / NEXT2 表示
    └── ScorePanel.tsx       # スコア・操作ボタン
```
