# Firefly Lights 設計書

この文書は、Firefly Lights の設計・構成の「正」である。機能の振る舞いについては [spec.md](spec.md)、開発のルールと手順については [AGENTS.md](../AGENTS.md) と [docs/skills/](skills/) を参照。

## 1. 全体構成

- シングルページアプリケーション（SPA）。ビルド成果物は静的ファイルのみで、GitHub Pages（`/firefly-lights/`）から配信される。バックエンドはない
- 技術構成: React 19 + Vite 6 + TypeScript（strict）。UI ライブラリは Mantine v9 で、独自 CSS は持たない方針。描画は Canvas 2D で行う（WebGL は使わない）
- 保存するのは設定（サウンドのオン・オフとホタルの色と大きさと数の上限と背景の明るさと点滅速度と軌跡表示と月の表示と星の数と点滅ランダムと移動速度と星の瞬きと月の大きさと星の色と星の明るさと月の色）のみで、localStorage に置く。外部サービスとの通信は行わない

## 2. 主要モジュールと責務

| ファイル                           | 主な要素                                                                                                          | 責務                                                                                                                                                                                                                                                                 |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/domain/types.ts`              | `Firefly` / `TrailPoint` / `FireflySettings`                                                                      | ホタル・軌跡・設定のデータの形の定義                                                                                                                                                                                                                                 |
| `src/domain/colors.ts`             | `FIREFLY_COLORS` / `FIREFLY_COLOR_IDS` / `isFireflyColorId`                                                       | ホタルの色のプリセット（4色）と ID の検証                                                                                                                                                                                                                            |
| `src/domain/sizes.ts`              | `FIREFLY_SIZES` / `FIREFLY_SIZE_IDS` / `isFireflySizeId`                                                          | ホタルの大きさのプリセット（3段階、半径への倍率）と ID の検証                                                                                                                                                                                                        |
| `src/domain/counts.ts`             | `FIREFLY_MAX_COUNTS` / `FIREFLY_MAX_COUNT_IDS` / `isFireflyMaxCountId`                                            | ホタルの数の上限のプリセット（3段階、60/150/300ヒキ）と ID の検証                                                                                                                                                                                                    |
| `src/domain/moveSpeeds.ts`         | `FIREFLY_MOVE_SPEEDS` / `FIREFLY_MOVE_SPEED_IDS` / `isFireflyMoveSpeedId`                                         | ホタルの移動速度のプリセット（3段階、初速度への倍率）と ID の検証                                                                                                                                                                                                    |
| `src/domain/blinkSpeeds.ts`        | `FIREFLY_BLINK_SPEEDS` / `FIREFLY_BLINK_SPEED_IDS` / `isFireflyBlinkSpeedId`                                      | ホタルの点滅速度のプリセット（3段階、明滅速度への倍率）と ID の検証、明滅周期ラベル（2π / 明滅速度 秒。ランダム時は範囲、オフ時は単一値）の算出                                                                                                                      |
| `src/domain/backgrounds.ts`        | `BACKGROUNDS` / `BACKGROUND_IDS` / `isBackgroundId`                                                               | 背景の明るさのプリセット（ヨル／ユウガタ、空・木々・ヴィネット・外側背景色）と ID の検証                                                                                                                                                                             |
| `src/domain/stars.ts`              | `STAR_COUNTS` / `STAR_COUNT_IDS` / `isStarCountId`                                                                | 背景の星の数のプリセット（4段階、0/30/80/160個）と ID の検証                                                                                                                                                                                                         |
| `src/domain/moonSizes.ts`          | `MOON_SIZES` / `MOON_SIZE_IDS` / `isMoonSizeId`                                                                   | 月の大きさのプリセット（3段階、半径への倍率）と ID の検証                                                                                                                                                                                                            |
| `src/domain/starColors.ts`         | `STAR_COLORS` / `STAR_COLOR_IDS` / `isStarColorId`                                                                | 背景の星の色のプリセット（4色、RGB）と ID の検証                                                                                                                                                                                                                     |
| `src/domain/starBrightnesses.ts`   | `STAR_BRIGHTNESSES` / `STAR_BRIGHTNESS_IDS` / `isStarBrightnessId`                                                | 背景の星の明るさのプリセット（3段階、不透明度の倍率）と ID の検証                                                                                                                                                                                                    |
| `src/domain/moonColors.ts`         | `MOON_COLORS` / `MOON_COLOR_IDS` / `isMoonColorId`                                                                | 背景の月の色のプリセット（4色、RGB）と ID の検証                                                                                                                                                                                                                     |
| `src/domain/logic.ts`              | `noteFrequencyForX` / `spawnCountForDistance` / `spawnFirefliesAlongTrail` / `stepFirefly` / `isAlive` / `glowAt` | 音階の決定、軌跡からの生成、移動、寿命判定、明るさの計算。すべて純粋関数で、乱数は引数で渡す                                                                                                                                                                         |
| `src/domain/render.ts`             | `drawBackground` / `drawFirefly` / `drawScene`                                                                    | 背景（ヨル／ユウガタの森と月と星）とホタルの描画。Canvas の描画命令だけを担う                                                                                                                                                                                        |
| `src/domain/storage.ts`            | `loadSettings` / `saveSettings` / `DEFAULT_SETTINGS`                                                              | 設定の localStorage との読み書き、スキーマの検証                                                                                                                                                                                                                     |
| `src/lib/audio.ts`                 | `createTonePlayer`                                                                                                | Web Audio でのトーン再生。AudioContext の遅延生成とミュートを担う                                                                                                                                                                                                    |
| `src/lib/download.ts`              | `downloadCanvasPng` / `canvasPngFilename`                                                                         | キャンバスの PNG 化と日時入りファイル名でのダウンロード。失敗しても例外を外へ出さない                                                                                                                                                                                |
| `src/components/FireflyCanvas.tsx` | `FireflyCanvas`                                                                                                   | 全画面キャンバス。ポインター操作からの生成、requestAnimationFrame による移動と描画のループ、クリア信号の受け取り、画像保存用の canvas ref の公開                                                                                                                     |
| `src/App.tsx`                      | `App` コンポーネント                                                                                              | 組み立て専用。サウンド設定・ホタルの色と大きさと数の上限と背景と点滅速度と軌跡表示と月の表示と星の数と点滅ランダムと移動速度と星の瞬きと月の大きさと星の色と星の明るさと月の色・ホタル数・クリア信号の状態と、タイトル・ボタン（画像保存・設定リセット含む）の UI だけを持つ |

- `src/main.tsx`: エントリポイント。Mantine のスタイルを読み込み、`App` を `React.StrictMode` で描画する
- テスト: `src/App.test.tsx`（画面を通した統合テスト）と、対象モジュールの隣に同居させた単体テスト（`src/domain/*.test.ts`、`src/lib/*.test.ts`、`src/components/*.test.tsx`）
- `e2e/`: E2E テスト（Playwright）

モジュールを追加・分割する場合は、この責務の境界に沿って分けること（配置ルールは [AGENTS.md](../AGENTS.md) の「ファイル配置」参照）。

## 3. 状態管理と描画

- ホタルの一覧は React の state ではなく `useRef` で持つ。毎フレーム変わるデータを state に入れると再レンダリングが走り続けるため
- React の state に置くのは、サウンドのオン・オフ、ホタルの色と大きさと数の上限と背景と点滅速度と軌跡表示と月の表示と星の数と点滅ランダムと移動速度と星の瞬きと月の大きさと星の色と星の明るさと月の色、ホタルの数（表示用）、クリア信号だけとする
- ホタルの色は `colorId`、大きさは `sizeId`、数の上限は `maxCountId`、背景は `backgroundId`、点滅速度は `blinkSpeedId` として設定に持ち、`FireflyCanvas` へ props で渡す（上限は数値 `maxCount` に変換して渡す）。背景と軌跡表示と月の表示と星の数と星の瞬きと月の大きさと星の色と星の明るさと月の色の切替は `useRef` 経由でアニメーションループを止めずに次のフレームへ反映し、外側背景色も `BACKGROUNDS[backgroundId].pageBackground` に追従させる。点滅ランダムは `blinkRandomOn` として設定に持ち、`FireflyCanvas` 経由で生成時に渡す（オンは明滅の速さ 2〜5 rad/s のランダム、オフは一律 3.5 rad/s、どちらも点滅速度倍率を掛ける）。移動速度は `moveSpeedId` として設定に持ち、`FireflyCanvas` 経由で生成時に渡し、初速度に倍率を掛ける。色や大きさや点滅速度や点滅ランダムや移動速度を変えても、すでに画面にいるホタルの色・大きさ・明滅の速さ・移動速度は変わらない。上限を超えた分は `limitFireflies` で古い順に落とし、上限を下げたときも同じ処理で超過分を消す
- アニメーションは `requestAnimationFrame` のループで回す。1フレームで、ホタルを進めて寿命切れを除き、背景とホタルを描き直す。フレーム間隔は最大 100ms に丸める（タブ復帰時の大きな飛びを防ぐ）
- キャンバスのサイズは CSS ピクセルで扱い、`devicePixelRatio`（上限 2）で `setTransform` して描く。リサイズ時にサイズを更新する
- ポインター操作は `pointerdown` / `pointermove` / `pointerup` / `pointerleave` / `pointercancel` で扱う。タッチでのスクロールを防ぐため `touch-action: none` を指定する
- 音は、ホタルが生まれたときに、その位置の x 座標から決めた周波数で 1 回鳴らす。AudioContext はユーザー操作のタイミングで作る
- 保存処理は失敗しても例外を外へ出さない（容量超過などでもアプリを止めない）。画像保存（PNG ダウンロード）も同様に、Blob が得られなければ何もせず終える

### スキーマ移行の方式

- 保存データにはバージョン番号を持たせ、現行は v17（`SETTINGS_SCHEMA_VERSION = 17`）。保存するのはサウンド設定とホタルの色と大きさと数の上限と背景の明るさと点滅速度と軌跡表示と月の表示と星の数と点滅ランダムと移動速度と星の瞬きと月の大きさと星の色と星の明るさと月の色
- v1（サウンド設定のみ）のデータはサウンドを引き継いで色・大きさ・上限・背景を既定にし、v2（サウンドと色）のデータは両方を引き継いで大きさと上限と背景を既定（フツウ・150・ヨル）にし、v3（サウンドと色と大きさ）のデータは全て引き継いで上限と背景を既定（150・ヨル）にし、v4（サウンドと色と大きさと上限）のデータは全て引き継いで背景を既定（ヨル）にし、v5（サウンドと色と大きさと上限と背景）のデータは全て引き継いで点滅速度を既定（フツウ）にし、v6（全設定。色は4色のみ）のデータは全て引き継ぐ移行を行う（v7 で色に「オート」が加わった）。v7（軌跡表示なし）のデータは全て引き継いで軌跡表示を既定（オン）にし、v8 で `trailOn` が加わった。v8（月の表示なし）のデータは全て引き継いで月の表示を既定（オン）にし、v9 で `moonOn` が加わった。v9（星の数なし）のデータは全て引き継いで星の数を既定（フツウ）にし、v10 で `starCountId` が加わった。v10（点滅ランダムなし）のデータは全て引き継いで点滅ランダムを既定（オン）にし、v11 で `blinkRandomOn` が加わった。v11（移動速度なし）のデータは全て引き継いで移動速度を既定（フツウ）にし、v12 で `moveSpeedId` が加わった。v12（星の瞬きなし）のデータは全て引き継いで星の瞬きを既定（オン）にし、v13 で `starTwinkleOn` が加わった。v13（月の大きさなし）のデータは全て引き継いで月の大きさを既定（フツウ）にし、v14 で `moonSizeId` が加わった。v14（星の色なし）のデータは全て引き継いで星の色を既定（シロ）にし、v15 で `starColorId` が加わった。v15（星の明るさなし）のデータは全て引き継いで星の明るさを既定（フツウ）にし、v16 で `starBrightnessId` が加わった。v16（月の色なし）のデータは全て引き継いで月の色を既定（キイロ）にし、v17 で `moonColorId` が加わった。バージョンが違う・壊れているデータは既定に戻す
- 形式を変えるときの作法（バージョン引き上げ・移行テスト）は [AGENTS.md](../AGENTS.md) の「スキーマ変更の作法」に従う

## 4. テスト構成

- 単体テスト: Vitest + React Testing Library（jsdom 環境）。画面を通した統合テストは `src/App.test.tsx`、純粋関数と描画と音の単体テストは対象モジュールの隣（`src/domain/*.test.ts`、`src/lib/*.test.ts`、`src/components/*.test.tsx`）に置く
  - Canvas の `getContext` と `requestAnimationFrame` は jsdom にないため、テストではスタブで置き換える（`HTMLCanvasElement.prototype.getContext` と `window.requestAnimationFrame` を差し替える）
  - 描画のテストは、描画命令を記録するモックのコンテキストを使い、呼ばれた命令で検証する
  - 書き方の規約は [AGENTS.md](../AGENTS.md) の「テスト要件」と TDD の進め方に従う
- カバレッジ: v8 プロバイダで計測し、全項目（statements / branches / functions / lines）90% の閾値をゲートとする。対象は `src/` 配下で、エントリポイント・テスト補助・型定義ファイルは除外する
- E2E テスト: Playwright（Chromium）。ビルド＋プレビューサーバーに対して実行し、CI で回す

## 5. CI/CD とリリース

| ワークフロー                           | トリガー                   | 内容                                                                                                                              |
| -------------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| CI（`ci.yml`）                         | PR                         | npm audit（high 以上で失敗）、型チェック、Lint、カバレッジ付き単体テスト、ビルド、E2E。カバレッジレポートをアーティファクトに保存 |
| CodeQL（`codeql.yml`）                 | PR 等                      | 静的解析                                                                                                                          |
| PR プレビュー（`preview.yml`）         | PR                         | プレビューを gh-pages の `pr-preview` 配下へデプロイし、URL を PR にコメントする。PR クローズ時に削除                             |
| Deploy（`deploy.yml`）                 | main への push             | ビルドし、gh-pages ブランチへ配信する（`pr-preview` は保持）                                                                      |
| Release Please（`release-please.yml`） | main への push             | リリース PR の作成・更新                                                                                                          |
| Metrics（`metrics.yml`）               | main への push             | テスト数とカバレッジを計測し、metrics ブランチの履歴へ追記する（下記「テスト・カバレッジ履歴」参照）                              |
| Uptime（`uptime.yml`）                 | 30分間隔（schedule）・手動 | 公開サイト1つの死活監視。ダウン検知で Issue を自動作成し、復旧で自動クローズする（下記「死活監視」参照）                          |

- CI の Node バージョンは `.node-version` で固定し、各ワークフローは `node-version-file` でそれを参照する（正は `.node-version` の 22）
- 依存パッケージの更新は Dependabot が自動で PR を作る

### TypeScript のサイドバイサイド構成

TypeScript 7.0 にはコンパイラ API が無く（API は 7.1 で新設予定）、typescript-eslint が TS 7 系に未対応のため、通常の `typescript@^7` への更新では Lint が動かなくなる。そこで Microsoft 公式の回避策であるサイドバイサイド構成を採る。

- パッケージ名 `typescript` には互換パッケージ `@typescript/typescript6` を npm alias で入れる（`"typescript": "npm:@typescript/typescript6@^6.0.0"`）。typescript-eslint などコンパイラ API を使うツールは TS 6 の API を受け取る
- TypeScript 7 本体は `"@typescript/native": "npm:typescript@^7.0.2"` の alias で入れ、そちらが `tsc` バイナリを提供する（互換パッケージのバイナリは `tsc6` で競合しない）。`npm run typecheck` は TS 7 で動く
- Lint の構成（ESLint + typescript-eslint）は一切変えていない。暫定策は package.json の2行に閉じており、typescript-eslint が TS 7.1 以降の API に対応した時点で、alias を外して通常の `typescript@^7` に戻す（判定条件は typescript-eslint/typescript-eslint#10940 のクローズ＝対応リリースの公開）
- エディタ（VS Code）の TypeScript は TS 6 の言語サービスのままにする。これは意図した役割分担で、`.vscode/settings.json` の `typescript.tsdk` は `node_modules/@typescript/old/lib` を指している。互換パッケージ `@typescript/typescript6` は薄いラッパーで、`node_modules/typescript/lib` には API の再エクスポート（shim）はあるものの、VS Code が tsdk として必要とする `tsserver.js` が無い。言語サービスの実体は互換パッケージの依存である `@typescript/old`（実体は typescript@^6）配下にインストールされるため、tsdk はそちらを指定する。TS 7.0 にはエディタ向けの言語サービス（tsdk として使える `lib/typescript.js`）が無く、`@typescript/native` 側を tsdk に指定するとエディタの TS サポート自体が動かなくなるため、tsdk は切り替えない。型エラーの正は `npm run typecheck`（TS 7）とし、CI でも同じコマンドで検証する。TS 7 の言語サーバーは公式の Native Preview 拡張が別途提供しているが、必須ではないため導入していない
- Dependabot の扱い: ロックファイルには実パッケージ名（`typescript` の実体は `@typescript/typescript6`、`@typescript/native` の実体は `typescript` 7.0.2）で記録されるため対象として認識できる形式にはなっているが、実際に更新 PR が作られるかは次回の週次実行での確認待ち。作られない場合は手動でバージョンを追う

### テスト・カバレッジ履歴（metrics）

開発ダッシュボード（kitta81/todo-dev-dashboard）がテスト数とカバレッジの時系列グラフを描けるよう、計測結果を履歴として蓄積する仕組み。

- 保存先は専用ブランチ `metrics` の `metrics/history.json`（エントリの配列）。main のツリーにはシード用の初期ファイルだけを置き、以後の追記は metrics ブランチ側で行う
- エントリの形式は `{ date（ISO）, sha, tests（件数）, coverage: { statements, branches, functions, lines } | null, source }`。`source` は自動記録が `"ci"`、リリース時点の既知の値を手で入れたシードが `"release"`。カバレッジが不明な過去分は `coverage: null`
- Metrics ワークフローが main への push のたびに `scripts/metrics/record.mjs` を実行し、カバレッジ付きテストの結果からエントリを生成して追記する。追記ロジック（既存履歴の読み込み・重複 sha のスキップ・追記）は `scripts/metrics/history.mjs` の純粋関数に切り出し、単体テストで検証する
- バッジ表示用に `metrics/badge.json`（shields エンドポイント形式 `{ schemaVersion: 1, label: 'coverage', message: '<lines>%', color }`）も同じ場所に置く。`record.mjs` が history.json の書き込み時に一緒に生成し、README のバッジがこのファイルを指す。色は lines 90%以上で brightgreen、80%以上で yellow、それ以下で red、カバレッジ不明時は unknown / lightgrey
- metrics ブランチへの push は `GITHUB_TOKEN`（ワークフローに `contents: write` を明示）で行う。main のブランチ保護には触れない。トリガーは main への push のみに限定し、metrics ブランチへの push では発火しないため再帰しない
- テストが失敗したコミットは履歴に残さず、ワークフローを失敗として終了する（main の異常に気づけるようにするため）

### 死活監視（uptime）

公開サイトが落ちたことに気づけるよう、GitHub Actions の定期実行で死活監視する。当初は UptimeRobot を想定していたが、サインアップ時の人間確認（Cloudflare Turnstile）が自動化環境・ユーザー引き継ぎのいずれでも通らなかったため、GitHub Actions 方式に切り替えた（経緯は Issue #64 のコメントに記録）。

- 監視対象は公開サイト1つ: Firefly Lights（https://kitta81.github.io/firefly-lights/）
- Uptime ワークフローが30分間隔（`*/30 * * * *`）と手動実行（workflow_dispatch）で `scripts/uptime/run.mjs` を実行し、各サイトを curl で確認する。HTTP 200 のみを正常とし、200 以外または15秒のタイムアウトをダウンと判定する
- ダウン時: そのサイト用の open な Issue（ラベル `uptime`、タイトルにサイトの URL を含む形式で照合）が無ければ新規作成する。既にあれば何もしない（重複を作らない）
- 復旧時: そのサイト用の open な Issue があれば、復旧コメントを付けてクローズする
- 判定と Issue の要否決定は `scripts/uptime/check.mjs` の純粋関数に切り出し、単体テストで検証する。Issue の読み書きは `GITHUB_TOKEN`（ワークフローに `issues: write` を明示）で行う
- 制約: GitHub の schedule は混雑時に数分遅れたり、まれにスキップされることがある。通知は Issue 経由のメールになる

### リリース

- バージョンと CHANGELOG は release-please がコミットの種別プレフィックスから生成する。手動でバージョンを上げたりタグを打ったりしない
- release-please は既定の `GITHUB_TOKEN` で動作する（専用 GitHub App の秘密鍵（pem）や `APP_ID` / `APP_PRIVATE_KEY` シークレットの登録は不要）。前提として、リポジトリ設定「Allow GitHub Actions to create and approve pull requests」が有効である必要がある。`GITHUB_TOKEN` で作られたリリース PR では CI が自動起動しないため、リリース自動マージ側が `GITHUB_TOKEN` ではない認証情報（kitta81-muse の PAT）で空コミットを push して CI を起動する（`GITHUB_TOKEN` による push では CI は起動しない）
- リリース PR のマージはユーザーの承認後に行う。マージされると GitHub Release とタグが作られ、Deploy によって本番へ反映される

## 6. AI レビュー（Gemini Code Assist）の位置づけ

- PR には Gemini Code Assist による自動レビューが付く。レビューの観点は `.gemini/styleguide.md` に定義し、仕様・設計との不整合も指摘対象に含める
- AI レビューの指摘は鵜呑みにせず、証拠（CI 結果・ローカル実行・公式情報）で正しさを判断してから対応する。対応手順は [docs/skills/review-response.md](skills/review-response.md) 参照
- 開発ハーネス（AGENTS.md と docs/skills/ の手順書群）が、人間とエージェント共通の作業ルールである。各タスクの完了時には振り返りを行い、学びをハーネスへ還元する（[docs/skills/retrospective.md](skills/retrospective.md)）
- AGENTS.md はテンプレート利用に備え、各節を汎用／固有に分類している（AGENTS.md の「テンプレートとしての構成」）。新しいアプリでは固有部分だけを差し替える
- 他の AI ツール向けの入口として `CLAUDE.md` と `.cursor/rules/agents.mdc` を置くが、内容は AGENTS.md と docs/skills/ への案内のみとし、ルールの二重管理を避ける
- Issue と PR の型は `.github/ISSUE_TEMPLATE/` と `.github/pull_request_template.md` に置く。Issue には受け入れ条件の欄を必須として含め、PR には変更概要・テスト結果・振り返りの欄を用意して、記録の形式を揃える

## 7. バックエンドとエラー監視を使わないこと

- このアプリはバックエンド（Supabase）もエラー監視（Sentry）も使わない。テンプレートから引き継いだ同期層・認証基盤・Sentry のコードと依存パッケージは、初期実装（Issue #3）で削除した
- 将来バックエンドが必要になった場合は、テンプレート元（kitta81/todo-app）の design.md §7・§8 の設計を参照して、新しいアプリのデータ形式で再実装する。同期層はドメイン依存で流用できない（template.md の注意書き参照）

## 8. テンプレートとしての利用

- このリポジトリは、todo-app をテンプレートとして生成したアプリである。生成時に初期化スクリプト（`scripts/init/run.mjs`）でアプリ名・表示名・パスを置換した
- このリポジトリ自体はテンプレートではない。`scripts/init/` と `docs/template.md` は生成時のものが残っているが、このアプリのテンプレートとしての利用は想定していない。新しいアプリを作るときは、テンプレート元（kitta81/todo-app）から生成すること
