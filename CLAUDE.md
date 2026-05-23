# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

モダンで先進的なUI/UXのぷよぷよ（落ちものパズル）ゲームアプリ。Next.js 16 + TypeScript + Tailwind CSS v4 で構築。

## Commands

```bash
npm run dev      # 開発サーバー起動 (http://localhost:3100)
npm run build    # プロダクションビルド
npm run lint     # ESLint 実行
```

TypeScript の型チェック:
```bash
npx tsc --noEmit
```

## Important: Next.js 16 Breaking Changes

**このプロジェクトは Next.js 16.2.6 を使用している。** トレーニングデータ上の Next.js の知識とは異なるAPIや規約が存在する可能性がある。コードを書く前に `node_modules/next/dist/docs/` 内の該当ガイドを確認し、deprecation 警告に従うこと。

## Architecture

- **App Router** (`app/`) — Next.js App Router ベース。`layout.tsx` がルートレイアウト、`page.tsx` がエントリーポイント。
- **スタイリング** — Tailwind CSS v4 (`@tailwindcss/postcss`)。v3 とは設定方法が異なり、`tailwind.config.js` は不要で `app/globals.css` に直接記述する。
- **パスエイリアス** — `@/*` がルートディレクトリに対応 (`tsconfig.json` の `paths` 設定)。
- **フォント** — Geist / Geist Mono を `next/font/google` 経由で使用、CSS 変数として注入済み。

## Game Architecture（実装指針）

ぷよぷよのゲームロジックはUIから分離して管理する:

- `app/game/` — ゲームロジック (純粋関数 + 型定義): 盤面状態、落下ロジック、連鎖判定、スコア計算
- `app/components/` — Reactコンポーネント: ゲームボード描画、次のぷよ表示、スコアUI
- `app/hooks/` — カスタムフック: ゲームループ、キーボード入力、アニメーション制御

ゲーム状態はグローバルに持たず、`useGameState` フック内の `useReducer` で一元管理する。

### 重要な実装上の注意

**Turbopack と動的 CSS クラス名**
`puyo-${color}` のようなテンプレートリテラルで生成されるクラス名は Turbopack でバンドルされないため、ぷよ色のスタイルは必ず JS オブジェクトによる `inline style` で適用すること（`GameBoard.tsx`・`NextPuyoPreview.tsx` の `PUYO_BG` オブジェクト参照）。`globals.css` に定義した固定クラス名（`animate-clear-flash` 等）は問題なく動作する。

**SSR と `Math.random()` のハイドレーション問題**
ランダムなぷよ色は SSR とクライアントで値が異なりハイドレーションエラーになる。`app/page.tsx` で `next/dynamic` + `ssr: false` を使い、ゲーム全体をクライアント専用コンポーネントとして読み込むことで回避している。`page.tsx` 自身も `'use client'` が必要（Server Component では `ssr: false` が使えないため）。

**スポーン処理**
`spawnNextPair` でペアを生成した直後に `moveDown` を2回呼び出す。1回目は必須（失敗 = ゲームオーバー）、2回目は任意で両ぷよを可視領域（row 1・2）に入れる。`placePair` は `row < 0` の座標を無視するバウンド処理を含む。

---

## 要件定義

### ゲーム概要

2つのぷよが対になって上から落下し、同色のぷよを4つ以上隣接させて消すパズルゲーム。連鎖によるスコア倍率がゲームの核心。

### 盤面仕様

- グリッドサイズ: 6列 × 13行（上部1行は出現ゾーン、実プレイは12行）
- ぷよの色: 赤・緑・青・黄の4色
- 消去条件: 同色4つ以上が上下左右に隣接

### 操作仕様

| 操作 | キー |
|---|---|
| 左移動 | `←` / `A` |
| 右移動 | `→` / `D` |
| 左回転 | `Z` |
| 右回転 | `X` / `↑` |
| 高速落下（ソフトドロップ） | `↓` / `S` |
| 即時落下（ハードドロップ） | `Space` |
| 一時停止 / 再開 | `P` / `Escape` |
| リスタート | `R`（ゲーム中いつでも） |

### ゲームフロー

1. 2つ組のぷよ（操作ぷよ）が盤面上部中央に出現
2. 一定間隔で自動落下（レベルに応じて加速）
3. 着地後、重力処理（浮いているぷよが落下）
4. 4つ以上の同色隣接を検出して消去
5. 消去後に再び重力処理 → 連鎖判定を繰り返す
6. 連鎖終了後、次の操作ぷよが出現
7. 出現位置が埋まっていたらゲームオーバー

### スコア計算

```
消去スコア = 消去数 × (連鎖ボーナス + 色数ボーナス + 連結ボーナス)
連鎖ボーナス: 1連鎖=0, 2連鎖=8, 3連鎖=16, 4連鎖=32 ...
```

### UI/UX 要件

- ゲームボード中央配置、左に次のぷよ・右にスコアパネル
- 落下予測位置のゴーストぷよ表示
- 消去時のアニメーション（フラッシュ → 消滅）
- 連鎖数のポップアップ表示
- レベルアップ演出
- ダークモード対応
- モバイル対応（スワイプ・タップ操作）

### 画面構成

- `/` — ゲームメイン画面（タイトル + すぐ開始できる）
- ゲーム中断・再開・リスタート機能
- ハイスコアのローカル保存（`localStorage`）

### 非機能要件

- 60fps のアニメーション（`requestAnimationFrame` ベース）
- ゲームロジックはピュアな TypeScript 関数（React 非依存）でテスト可能に保つ
- 対戦・オンライン機能はスコープ外
