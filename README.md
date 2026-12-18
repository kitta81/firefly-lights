# Firefly Lights

![coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkitta81%2Ffirefly-lights%2Fmetrics%2Fmetrics%2Fbadge.json)

画面をなぞるとホタルが生まれ、光と音が重なるインタラクティブ作品「光の森」。なぞった軌跡に沿ってホタルが舞い、ふわりと漂いながら明滅して、ゆっくり消えていく。バックエンドはなく、保存するのはサウンド設定のみ。

## 開発ルール

開発の進め方・規約は [AGENTS.md](AGENTS.md) にまとめています。作業前に必ず目を通してください。タスク別の手順書は [docs/skills/](docs/skills/) にあります。

## 開発

最初に依存関係をインストールしてください。

- `npm ci` — 依存関係のインストール（初回のみ）
- `npm run dev` — 開発サーバー
- `npm run typecheck` — 型チェック（tsc）
- `npm test` — テスト（Vitest + React Testing Library）
- `npm run test:coverage` — カバレッジ付きテスト
- `npm run build` — ビルド（`dist/` に出力）
- `npm run test:e2e` — E2Eテスト（Playwright、要ブラウザ）

## 機能

- マウス／タッチでなぞると、軌跡に沿ってホタルが生まれる（16px ごと、1 回のなぞりで最大 24 ヒキ）
- ホタルはふわりと漂いながら光って明滅し、ゆっくり消えていく。光の残像（トレイル）も描く
- なぞると Web Audio でペンタトニックの短いトーンが重なる。サウンドのオン・オフ切替あり
- 背景は森（グラデーション、木々のシルエット、ヴィネット）。明るさはヨル（暗い夜）とユウガタ（明るめの夕方）から選べる
- 設定（サウンド・ホタルの色／大きさ／数の上限・背景）は localStorage に保存。PWA（ホーム画面に追加可能）

## リリース

- バージョン管理と変更履歴（CHANGELOG）の生成には release-please を使用する
- コミットメッセージの先頭に `feat:`（新機能）、`fix:`（修正）などの種別を付けると、バージョン番号と変更履歴に反映される

## CI/CD

- PR 作成時：GitHub Actions（CI）が型チェック・Lint・カバレッジ付きテスト・ビルド・E2Eテストを実行し、カバレッジレポートをアーティファクトに保存
- README 上部のバッジで最新のカバレッジ（lines）を表示（metrics ブランチの `metrics/badge.json` から自動更新。色は 90%以上で緑、80%以上で黄、それ以下で赤）
- PR 作成時：プレビュー環境が自動で用意され、確認用URLがPRにコメントされる
- main へのマージ時：GitHub Pages（gh-pages ブランチ）へ自動デプロイ
