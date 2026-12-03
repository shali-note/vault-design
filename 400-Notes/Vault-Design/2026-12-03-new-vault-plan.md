# 手動用 Obsidian Vault 実装計画

> **注記（2026-12-04）**: これは着手時の実装計画で、記録として残している。実装後に変わった点・足した機能は、設計書 `2026-12-03-new-vault-design.md` の §11 を参照。

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 手動用の新しい Obsidian Vault（HOME・デイリー・プロジェクト・予定・タスク・ノート）と、それを動かす自作プラグイン `vault-home` を作る。

**Architecture:** 予定・タスク・ノート・プロジェクトは、すべてプロパティ付きの1件1ファイル。日付の計算とファイル名の決定は、Obsidian に依存しない純粋な関数に切り出してテストする（`src/domain`）。Obsidian との接続（ファイルの読み書き・コマンド・コードブロック描画）は薄い層（`src/vault`、`src/ui`）に置く。一覧は、カレンダーと日別一覧を自作プラグイン、タスク一覧とプロジェクト内一覧を Bases で作る。

**Tech Stack:** TypeScript、esbuild、vitest、Obsidian プラグイン API（`obsidian` パッケージ）、Obsidian Bases（`.base`）、CSS スニペット。Node v24 / npm 11 / git 導入済み（確認済み）。

**Spec:** `D:\Documents\vault-design\400-Notes\Vault-Design\2026-12-03-new-vault-design.md`

## 改訂（2026-12-03、実装中に本人が決定）

- 保存先: 予定 `300-Schedule and Tasks/Schedule/yyyy/mm/YYYY-MM-DD_HHMM_件名.md（終日は HHMM なし）`、タスク `300-Schedule and Tasks/Tasks/件名_addyymmdd.md`、完了タスクは `Tasks/_Archives/yyyy/`（`done` の変更で自動移動）。
- Task 4（命名）と Task 5（Repository）に影響し、`archive` 判定を `src/domain/archive.ts`、フォルダ定数を `src/domain/paths.ts` に置く。以下の Global Constraints のファイル名は、この改訂が優先。

## Global Constraints

- 使うのは Obsidian 標準機能（Bases・デイリーノート）と自作プラグインのみ。Tasks・Dataview・Templater は使わない。
- 既存の Vault（`D:\Documents\Obsidian`、`MyObsidian`、`ClaudeVault`、`LLM-Wiki`）は読み書きしない。`MyObsidian` の JS・CSS は、本人が指示したときだけ参照する。
- フォルダ構成（固定）: `000-HOME/HOME.md`、`100-Daily/yyyy/mm/yyyy-mm-dd.md`、`200-Projects/<名>/HOME.md` と `Notes/`、`300-Schedule and Tasks/`、`400-Notes/_Inbox/`、`999-System/Templates`・`Bases`・`Attachments`。
- プロパティ: 予定 `kind: schedule`／`title`／`project`／`date`／`start`／`end`。タスク `kind: task`／`title`／`project`／`due`／`done`／`doneDate`。プロジェクト `status: active|done`／`start`／`end`。ノート `project`／`created`。`project` が空なら「プロジェクトなし」。
- ファイル名: 予定 `YYYY-MM-DD_HHMM_件名.md`、タスク `件名.md`（同名は `_2`）、ノート `YYYY-MM-DD 件名.md`。
- カレンダーは月曜始まり。1か月分を表示し、`≪ yyyy年mm月 ≫` でめくる。日付クリックで予定とタスクの一覧を出す（過去・今日・未来とも。デイリーは作らない）。
- デイリーは HOME のボタンからのみ作る。先の日付のデイリーは作らない。
- 登録の質問は最大3つ。最初は「どのプロジェクトか」（先頭は「なし」）。`status: done` のプロジェクトは選択肢に出さない。
- 色の基準: 生成り `#faf8f3`、墨 `#2a2a28`、朱 `#b5482f`。見出しだけ明朝。ライト/ダーク切り替えは作らない。
- 日付は `YYYY-MM-DD` の文字列をローカル日付として扱う。UTC に変換しない。

## Review Focus

1. 件名に `/ \ : * ? " < > | # ^ [ ]` が入る → ファイル名で安全な文字に置き換わり、空なら `無題` になる（Task 4）。
2. 同名のタスク・ノートを続けて登録 → 上書きせず `_2`、`_3` と増える（Task 4）。
3. 手で編集して `date` や `due` が不正・欠落したファイル → 一覧から外れるだけで、HOME 全体は壊れない（Task 3）。
4. 月末・月初・うるう年・日本時間の0時台 → カレンダーの日付がずれない（Task 2）。
5. 予定・タスクがない月、1日に20件ある日 → 空の状態を表示し、一覧は崩れずに全件出る（Task 7）。

---

## ファイル構成

プラグイン本体は `D:\Documents\vault-design\.dev\vault-home\`（Vault 全体が git 管理。隠しフォルダなので Obsidian には読まれない）。ビルド結果を新しい Vault の `.obsidian/plugins/vault-home/` に配置する。

- `src/domain/types.ts` — `Item` の型。
- `src/domain/dates.ts` — 日付とカレンダーの計算。
- `src/domain/query.ts` — タスクの分類、日付ごとの絞り込み、印の付く日。
- `src/domain/naming.ts` — ファイル名の決定。
- `src/vault/repository.ts` — Obsidian からの読み取りと新規作成。
- `src/ui/modals.ts` — 登録の質問画面。
- `src/ui/calendar-block.ts` — `vault-calendar` ブロック。
- `src/ui/day-block.ts` — `vault-day` ブロック。
- `src/ui/add-block.ts` — `vault-add` ブロック。
- `src/main.ts` — プラグイン本体（コマンドとブロックの登録）。
- `styles.css` — プラグイン自身の最小限の CSS。見た目は `999-System` の CSS スニペット（Task 9）。

---

### Task 1: プラグインの土台

**Files:**
- Create: `.dev/vault-home/package.json`、`tsconfig.json`、`esbuild.config.mjs`、`manifest.json`、`vitest.config.ts`、`.gitignore`、`src/main.ts`、`scripts/deploy.mjs`

**Interfaces:**
- Produces: `npm test`（vitest）、`npm run build`（`main.js` を生成）、`npm run deploy -- <VaultのパスD:\...>`（`main.js`・`manifest.json`・`styles.css` を `<Vault>/.obsidian/plugins/vault-home/` にコピー）。

- [ ] **Step 1:** `git init` し、依存（`obsidian`、`typescript`、`esbuild`、`vitest`、`@types/node`）を入れる。`manifest.json` は `id: "vault-home"`、`name: "Vault Home"`、`minAppVersion` は Task 8 で確認した値に後で合わせる（仮 `1.9.0`）。`isDesktopOnly: true`。
- [ ] **Step 2:** `src/main.ts` に、起動時に `console.log("vault-home loaded")` だけ出す最小の `Plugin` を書く。
- [ ] **Step 3:** `npm run build` が通り、`main.js` ができることを確認する。`npm test` は「テストなし」で通る設定にする（`passWithNoTests`）。
- [ ] **Step 4:** Commit: `chore: scaffold vault-home plugin`

### Task 2: 日付とカレンダーの計算

**Files:**
- Create: `src/domain/dates.ts`
- Test: `src/domain/dates.test.ts`

**Interfaces:**
- Produces（`export`）:
  - `type YMD = string` — `'YYYY-MM-DD'`。
  - `toYMD(d: Date): YMD` — ローカル日付。
  - `parseYMD(s: string): Date | null` — 厳密。`2026-02-30` や `2026-1-5` は `null`。
  - `addMonths(year: number, month: number, delta: number): { year: number; month: number }` — `month` は1〜12。
  - `monthGrid(year: number, month: number): { date: YMD; inMonth: boolean }[][]` — 月曜始まり、週ごとの配列（4〜6週）。
  - `formatMonthLabel(year: number, month: number): string` — `2026年12月`。

- [ ] **Step 1: テストを書く** — `monthGrid(2026, 12)` の最初のセルは `2026-11-30`（月曜、`inMonth:false`）、`2026-12-01` は2番目、最後の週の最終セルは `2027-01-03`。`monthGrid(2024, 2)` に `2024-02-29` が `inMonth:true` で含まれる。`addMonths(2026, 12, 1)` は `{2027, 1}`、`addMonths(2026, 1, -1)` は `{2025, 12}`。`parseYMD('2026-02-30')` は `null`。`toYMD(new Date(2026, 11, 31, 23, 59))` は `'2026-12-31'`。
- [ ] **Step 2:** `npx vitest run src/domain/dates.test.ts` で失敗を確認する。
- [ ] **Step 3:** 上の署名どおり実装する。日付は `new Date(y, m-1, d)` で作り、UTC 変換を使わない。
- [ ] **Step 4:** 同じコマンドで成功を確認する。
- [ ] **Step 5:** Commit: `feat: date and calendar grid helpers`

### Task 3: 項目モデルと絞り込み

**Files:**
- Create: `src/domain/types.ts`、`src/domain/query.ts`
- Test: `src/domain/query.test.ts`

**Interfaces:**
- Consumes: Task 2 の `YMD`、`parseYMD`。
- Produces:
  - `types.ts`: `ScheduleItem { kind:'schedule'; path:string; title:string; project:string; date:YMD; start?:string; end?:string }`、`TaskItem { kind:'task'; path:string; title:string; project:string; due?:YMD; done:boolean; doneDate?:YMD }`、`type Item = ScheduleItem | TaskItem`。
  - `parseItem(path: string, fm: Record<string, unknown>): Item | null` — `kind` が不正、または予定の `date` が不正なら `null`。タスクの `due` が不正なら `due` なし扱い。
  - `groupTasks(tasks: TaskItem[], today: YMD): { overdue: TaskItem[]; today: TaskItem[]; upcoming: TaskItem[]; noDue: TaskItem[] }` — `done` を除く。各グループは `due`、次に `title` の順。
  - `itemsOnDate(items: Item[], date: YMD): { schedules: ScheduleItem[]; tasks: TaskItem[] }` — 予定は終日が先、次に `start` 順。タスクは `due === date`（完了済みも含める）。
  - `tasksUpTo(tasks: TaskItem[], date: YMD): TaskItem[]` — 未完了で `due <= date`。デイリー用。
  - `markerDates(items: Item[], year: number, month: number): Set<YMD>` — その月に予定または期限タスクのある日。

- [ ] **Step 1: テストを書く** — `groupTasks` は、今日 `2026-12-03` に対して `due` が `12-01` のものが `overdue`、`12-03` が `today`、`12-09` が `upcoming`、`due` なしが `noDue` に入り、`done:true` は全グループから外れる。`itemsOnDate` は、終日の予定が時刻つきより先に並ぶ。`parseItem('x.md', { kind: 'schedule', date: '不正' })` は `null`、`{ kind: 'task', title: 'a', due: '不正' }` は `due` が `undefined` の `TaskItem`。`project` が未設定なら `''`。
- [ ] **Step 2:** `npx vitest run src/domain/query.test.ts` で失敗を確認する。
- [ ] **Step 3:** 実装する。`title` がなければ、パスのファイル名（拡張子なし）を使う。
- [ ] **Step 4:** 成功を確認する。
- [ ] **Step 5:** Commit: `feat: item model and queries`

### Task 4: ファイル名の決定

**Files:**
- Create: `src/domain/naming.ts`
- Test: `src/domain/naming.test.ts`

**Interfaces:**
- Consumes: Task 2 の `YMD`。
- Produces:
  - `sanitizeFileName(s: string): string` — `/ \ : * ? " < > | # ^ [ ]` を `-` に置き換え、前後の空白と末尾の `.` を除く。空なら `無題`。
  - `scheduleFileName(date: YMD, start: string | undefined, title: string): string` — `2026-12-03_1000_定例.md`。`start` なし（終日）は `2026-12-03_定例.md`。`start` は `HH:MM`、ファイル名では `HHMM`。
  - `taskFileName(title: string): string`、`noteFileName(created: YMD, title: string): string`（`2026-12-03 件名.md`）。
  - `uniqueName(fileName: string, exists: (name: string) => boolean): string` — 重複するなら拡張子の前に `_2`、`_3` を付ける。

- [ ] **Step 1: テストを書く** — `sanitizeFileName('a/b:c?')` は `'a-b-c-'`（前後処理後の期待値をテストに明記）。`sanitizeFileName('  ')` は `'無題'`。`scheduleFileName('2026-12-03','10:00','定例')` は `'2026-12-03_1000_定例.md'`。`uniqueName('メモ.md', n => n === 'メモ.md' || n === 'メモ_2.md')` は `'メモ_3.md'`。
- [ ] **Step 2:** `npx vitest run src/domain/naming.test.ts` で失敗を確認する。
- [ ] **Step 3:** 実装する。
- [ ] **Step 4:** 成功を確認する。
- [ ] **Step 5:** Commit: `feat: file naming rules`

### Task 5: Vault の読み取りと新規作成

**Files:**
- Create: `src/vault/repository.ts`

**Interfaces:**
- Consumes: Task 3 の `parseItem`・`Item`、Task 4 の命名関数、Task 2 の `toYMD`。
- Produces（`Repository` クラス、コンストラクタは `app: App`）:
  - `loadItems(): Item[]` — `300-Schedule and Tasks/` 配下のファイルを `metadataCache` の frontmatter から読む。
  - `listProjects(): { name: string; path: string }[]` — `200-Projects/*/HOME.md` のうち `status` が `done` でないもの。
  - `createSchedule(i: { project: string; title: string; date: YMD; start?: string; end?: string }): Promise<TFile>`
  - `createTask(i: { project: string; title: string; due?: YMD }): Promise<TFile>`
  - `createNote(i: { project: string; title: string }): Promise<TFile>` — プロジェクトありは `200-Projects/<名>/Notes/`、なしは `400-Notes/_Inbox/`。
  - `createProject(i: { name: string; summary: string }): Promise<TFile>` — `HOME.md`（`status: active`、`start` は今日、本文は Task 8 のテンプレートと同じコードブロック）と `Notes/` を作る。
  - `openOrCreateDaily(date: YMD): Promise<TFile>` — `100-Daily/yyyy/mm/yyyy-mm-dd.md`。なければ作る（本文は `vault-day` ブロックと「メモ」見出し）。
  - 保存先フォルダがなければ作る。`uniqueName` で上書きを防ぐ。

- [ ] **Step 1:** 上の署名どおり実装する。`createSchedule` などは frontmatter を `app.fileManager.processFrontMatter` で書く。
- [ ] **Step 2:** `npm run build` が通ることを確認する（型チェック）。
- [ ] **Step 3:** Commit: `feat: vault repository`

（Obsidian への接続部分は単体テストを書かず、Task 10 の受け入れ確認で検証する。）

### Task 6: 登録のコマンドと質問画面

**Files:**
- Create: `src/ui/modals.ts`、`src/ui/add-block.ts`
- Modify: `src/main.ts`

**Interfaces:**
- Consumes: Task 5 の `Repository`。
- Produces:
  - `modals.ts`: `openAddScheduleModal(app, repo, presetProject?: string): void`、`openAddTaskModal(...)`、`openAddNoteModal(...)`、`openAddProjectModal(app, repo)`。質問は最大3つ（プロジェクト／件名／日付・時刻）。プロジェクトの先頭は「なし」。`presetProject` があれば最初の質問を飛ばす。日付は「今日」「明日」「日付を指定」。タスクは「期限なし」も選べる。
  - `add-block.ts`: コードブロック `vault-add` を描画する。`vault-add` は、そのファイルの所属プロジェクト名（親フォルダ名）を使って「予定を追加」「タスクを追加」「ノートを追加」のボタンを出す。
  - `main.ts` にコマンド `add-schedule`、`add-task`、`add-note`、`add-project`、`open-today-daily` を登録する（ホットキーは設定しない）。

- [ ] **Step 1:** 質問画面を実装する。入力が空のまま確定したら、作らずに画面内にメッセージを出す。
- [ ] **Step 2:** `main.ts` にコマンドと `vault-add` ブロックを登録する。
- [ ] **Step 3:** `npm run build` が通ることを確認する。
- [ ] **Step 4:** Commit: `feat: add commands and modals`

### Task 7: カレンダーと日付別の一覧

**Files:**
- Create: `src/ui/calendar-block.ts`、`src/ui/day-block.ts`
- Modify: `src/main.ts`、`styles.css`

**Interfaces:**
- Consumes: Task 2〜3 の関数、Task 5 の `Repository`。
- Produces:
  - コードブロック `vault-calendar`（HOME 用）: 上部に日付と「今日のデイリーを作る」ボタン（`openOrCreateDaily(今日)`。すでにあれば開く）、`≪ yyyy年mm月 ≫` のめくり、月曜始まりの1か月グリッド、今日の強調、`markerDates` による点、日付クリックで下に `itemsOnDate` の一覧（予定は時刻つき、タスクは期限とチェック表示、プロジェクト名つき）。最初の選択日は今日。その日のデイリーがあれば「デイリーを開く」リンクを出す。予定とタスクがなければ「予定・タスクはありません」と出す。
  - コードブロック `vault-day`（デイリー用）: ファイル名の日付を `date` として、その日の予定と `tasksUpTo` のタスクを出す。
  - 項目の行をクリックすると、そのファイルを開く。メタデータの変更（`metadataCache` の `changed`）で、0.3秒のデバウンス後に再描画する。

- [ ] **Step 1:** `vault-calendar` を実装する。描画は DOM を直接組み立てる（フレームワークなし）。
- [ ] **Step 2:** `vault-day` を実装する。
- [ ] **Step 3:** `styles.css` に、レイアウトに必要な最小限のクラス（`.vh-calendar`、`.vh-day`、`.vh-cell`、`.vh-marker` など）を書く。色と書体は Task 9 のスニペットで決める。
- [ ] **Step 4:** `npm run build` が通ることを確認する。
- [ ] **Step 5:** 1日に20件の予定・タスクがある日と、何もない月を作り、Task 10 の確認項目に入れる。
- [ ] **Step 6:** Commit: `feat: calendar and day list blocks`

### Task 8: Bases・テンプレート・HOME ノート

**Files（新しい Vault 側）:**
- Create: `999-System/Bases/tasks-home.base`、`project-tasks.base`、`project-schedule.base`、`project-notes.base`、`projects-active.base`
- Create: `000-HOME/HOME.md`、`999-System/Templates/Project-HOME.md`、`Daily.md`

**Interfaces:**
- Consumes: Task 5 が作る frontmatter と、Task 6・7 のコードブロック名。
- Produces: HOME は `vault-calendar`、`tasks-home.base`（期限超過／今日／これから／期限なしの4表示）、`projects-active.base`（`status: active`）を並べる。プロジェクト HOME は `vault-add` と3つの `.base`（`project` の値がそのプロジェクト名のもの）を並べる。Daily テンプレートは `vault-day` と「メモ」見出しを持つ。

- [ ] **Step 1:** `obsidian:obsidian-bases` スキルで、`.base` の書式を確認し、実在の書式でファイルを書く。
- [ ] **Step 2:** Obsidian のバージョンを確認し、Bases が使えることと、`manifest.json` の `minAppVersion` を合わせる。
- [ ] **Step 3:** Bases の表で `done` のチェックボックスをその場で押せるか確かめる。押せなければ、`vault-tasks` ブロックを Task 7 に追加して代わりに使う（HOME のタスク欄はこちらに置き換える）。
- [ ] **Step 4:** テンプレートと HOME を書き、サンプルの予定・タスク・プロジェクトで HOME が表示されることを確認する（サンプルは確認後に削除する）。
- [ ] **Step 5:** Commit（Vault 側が git 管理でなければ、プラグインの `docs/` に書き方のメモを残す）: `docs: bases and template notes`

### Task 9: ペーパー調の CSS スニペット

**Files（新しい Vault 側）:**
- Create: `.obsidian/snippets/paper.css`

**Interfaces:**
- Consumes: Task 7 のクラス名、Bases の標準クラス。
- Produces: Global Constraints の色と書体。HOME・デイリー・プロジェクト HOME・Bases の見た目をそろえる。

- [ ] **Step 1:** 設計のモックアップ（サンプル A）に合わせて、背景・文字・朱の強調・罫線・見出しの明朝・余白を CSS 変数で定義する。
- [ ] **Step 2:** スニペットを有効にし、HOME で、カレンダー・日別一覧・Bases の表の見た目がそろっているか確認する。ずれがあれば調整する。
- [ ] **Step 3:** 明るい/暗いのテーマ切り替えは作らない（ライトのテーマ前提）。

### Task 10: Vault の作成・配置・受け入れ確認

**Files:**
- Create: 新しい Vault のフォルダ一式（名前と置き場所は、本人が決める。決まるまで `D:\Documents\vault-design\trial-vault` で作る）

- [ ] **Step 1:** 設計書の構成どおりにフォルダを作り、`npm run deploy -- <Vaultのパス>` でプラグインを配置する。
- [ ] **Step 2:** Obsidian で Vault を開き、コミュニティプラグインを有効にして `vault-home` をオンにする。
- [ ] **Step 3:** 次を順に確認する。1つでも通らなければ、原因のタスクに戻る。
  - HOME にカレンダーが出て、`≪ ≫` で月をめくれる。
  - 5つのコマンドが動く（予定・タスク・ノート・プロジェクトの登録、今日のデイリー）。
  - プロジェクトなしの予定・タスクが、HOME と日付の一覧に出る。プロジェクトありのものが、そのプロジェクトの HOME にも出る。
  - プロジェクトなしのノートが `400-Notes/_Inbox/` に入る。
  - 日付クリックで、過去・今日・未来とも予定とタスクの一覧が出る。デイリーは作られない。
  - 「今日のデイリーを作る」でデイリーができ、上に当日の予定と今日までのタスクが出る。
  - 件名に `/` や `:` を入れても登録できる。同名のタスクを2回登録しても上書きされない。
  - 手で `date` を壊した予定ファイルがあっても、HOME が表示される。
- [ ] **Step 4:** サンプルを消し、本人に Vault の名前と置き場所を確認して、本番として配置する。
