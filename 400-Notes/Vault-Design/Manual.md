---
title: このVaultの使い方（マニュアル）
created: 2026-12-04
---

手で使うためのVault。プロジェクト・予定・タスク・ノート・デイリーを、手間をかけずに管理する。
自作プラグイン `vault-home` と Bases で動く。Tasks / Dataview / Templater は使わない。

## 1. 毎日の使い方

1. **HOME を開く**（`000-HOME/HOME.md`）。
2. 「今日のデイリーを作る/開く」ボタンで、今日のデイリーを開く。日々のメモは `## メモ` に書く。
3. 予定・タスク・ノートは、コマンドパレット（`Ctrl+P`）かボタンから登録する。
4. タスクが終わったらチェックを入れる。あとは自動で片づく。

- カレンダーの日付をクリックすると、その日の予定とタスクが出る。過去・今日・未来で同じ。**デイリーは作られない。**
- デイリーを作るのは、HOMEのボタン／コマンドで「今日」を開いたときだけ。

## 2. 登録する（コマンド）

コマンドパレット（`Ctrl+P`）で次を実行する。質問は3つ以内。最初の質問は「プロジェクト」で、先頭の「なし」を選ぶとプロジェクトなしになる。

| コマンド | 聞かれること | 作られるもの |
|---|---|---|
| 予定を追加 | プロジェクト、件名、日付、開始・終了時刻（任意） | `Schedule/yyyy/mm/` の予定ファイル |
| タスクを追加 | プロジェクト、件名、期限（任意） | `Tasks/` のタスクファイル |
| ノートを追加 | プロジェクト、タイトル | プロジェクトの `Notes/`、なければ `400-Notes/_Inbox` |
| プロジェクトを追加 | プロジェクト名、概要 | `200-Projects/<名前>/` と `HOME.md` |
| 今日のデイリーを開く（なければ作る） | なし | `100-Daily/yyyy/mm/yyyy-mm-dd.md` |

プロジェクトのHOMEにも「＋ 予定」「＋ タスク」「＋ ノート」ボタンがあり、そのプロジェクトが選ばれた状態で登録できる。

## 3. フォルダとファイル名

```
000-HOME/             HOME.md（入口）
100-Daily/yyyy/mm/    yyyy-mm-dd.md
200-Projects/<名前>/  HOME.md、Notes/
200-Projects/_Archives/<終了年>/<名前>/   完了したプロジェクト
300-Schedule and Tasks/
  Schedule/yyyy/mm/   予定
  Tasks/              未完了のタスク
  Tasks/_Archives/<完了年>/   完了したタスク
400-Notes/_Inbox/     プロジェクトなしのノート
400-Notes/Vault-Design/   このVaultの設計メモ
999-System/Bases/     一覧用の .base
999-System/Templates/ 参考用の控え
999-System/Attachments/   画像など（HOMEのヘッダー画像）
```

| 種類 | ファイル名 |
|---|---|
| 予定（時刻あり） | `yyyy-mm-dd_HHMM_件名.md`（例: `2026-12-03_1000_定例.md`） |
| 予定（終日） | `yyyy-mm-dd_件名.md` |
| タスク | `件名_addyymmdd.md`（`add` は登録日。例: `資料の修正_add261203.md`） |
| ノート | 日付つき（`yyyy-mm-dd 件名.md`） |

- 同じ名前がすでにあれば、拡張子の前に `_2`、`_3` … がつく。
- ファイル名に使えない文字は、自動で置き換えられる。
- ファイル名の日付と、中の `date` / `due` は別物。**日付の正は中身（プロパティ）。** 手でファイル名だけ直さない。

## 4. 自動でやってくれること

- **タスク完了**: チェックを入れると `doneDate`（完了日）が入り、`Tasks/_Archives/<完了年>/` へ移る。チェックを外すと `Tasks/` に戻る。HOME・日別一覧・Bases・ファイル内のどこで押しても同じ。
- **プロジェクト完了**: プロジェクトのHOMEの「プロジェクトを完了にする」で、`status: done` と `end`（終了日）が入り、フォルダごと `200-Projects/_Archives/<終了年>/<名前>/` へ移る。「プロジェクトを再開する」で元に戻り、`end` は消える。
- 手でプロパティ（`done`、`status`）を書き換えても、同じように移る。
- 起動時にも全体を点検して、場所がずれているものを直す。
- フォルダを動かしても、リンクは壊れない。

## 5. 予定・タスク・ノートの中身（プロパティ）

| 種類 | プロパティ |
|---|---|
| 予定 | `kind: schedule`、`title`、`project`、`date`、`start`、`end` |
| タスク | `kind: task`、`title`、`project`、`due`、`done`、`doneDate` |
| プロジェクトのHOME | `name`、`status`（`active` / `done`）、`start`、`end`（完了時のみ）、`summary` |
| ノート | `project`、`created` |
| デイリー | `date` |

- `project` が空なら「プロジェクトなし」。
- 日付は `YYYY-MM-DD`、時刻は `HH:MM`。
- `date` が壊れた予定は、一覧に出ないだけで、HOME全体は壊れない。

## 6. HOME の表示を変える（`vault-home` ブロック）

`000-HOME/HOME.md` の `vault-home` ブロックの中身で、右側の表を切り替える。

````
```vault-home
tasks: tasks-home#期限超過, tasks-home#今日, tasks-home#これから, tasks-home#期限なし
projects: projects-active#進行中のプロジェクト
```
````

### 書き方

- `tasks:` … 出すタスクの表。`Base名#ビュー名` をカンマ区切りで並べる。**書いた順に**出る。
- `projects:` … 出すプロジェクトの表。同じ書き方。
- `off` … その部分を丸ごと出さない（`tasks: off`、`projects: off`）。
- 何も書かない … 既定（下の表）で出る。
- `.base` は付けても省いてもよい。`tasks-home.base#今日` でも同じ。
- 見出しは、ビュー名がそのまま使われる。

### 使えるビュー（既定）

| Base | ビュー名 | 中身 |
|---|---|---|
| `tasks-home` | 期限超過 | 未完了で、期限が今日より前 |
| `tasks-home` | 今日 | 未完了で、期限が今日 |
| `tasks-home` | これから | 未完了で、期限が明日以降 |
| `tasks-home` | 期限なし | 未完了で、期限がない |
| `tasks-all` | 全て | 完了済みも含む全タスク（期限の昇順） |
| `tasks-all` | 未完了 | 未完了を1つの表に（期限の昇順） |
| `projects-active` | 進行中のプロジェクト | `status` が `active` のプロジェクト |

### 英語の別名

`Base名#` を省いて書ける短い名前。`tasks:` で使える。

| 別名 | 同じ意味 |
|---|---|
| `overdue` | `tasks-home#期限超過` |
| `today` | `tasks-home#今日` |
| `upcoming` | `tasks-home#これから` |
| `none` | `tasks-home#期限なし` |
| `all` | `tasks-all#全て` |
| `all-incomplete` | `tasks-all#未完了` |

`projects:` では `on`（既定の表を出す）も使える。

### 例

```
tasks: all-incomplete
projects: off
```
未完了を1つの表にして、プロジェクトは出さない。

```
tasks: overdue, today
```
期限超過と今日だけ。プロジェクトは既定で出る。

```
tasks: off
```
タスクの表を出さない。

### うまく出ないとき

- 赤字で「Base『○○』が見つかりません」→ Base名の綴りを確かめる。
- 赤字で「『○○』にビュー『△△』がありません」→ 一緒に出るビュー名の一覧から選ぶ。
- 赤字で「『○○』は『Base名#ビュー名』の形で書いてください」→ `#` が抜けている。英語の別名以外は `#` が必要。
- 書き換えたあと反映されない → HOMEを開き直す。

### 自分で表を足す

1. `999-System/Bases/` に `.base` を作る（または既存の `.base` にビューを足す）。
2. ブロックに `Base名#ビュー名` を書く。コードの変更は要らない。

## 7. HOME以外のブロック

ノートに書くと動く、プラグインのコードブロック。

| ブロック | 用途 |
|---|---|
| `vault-home` | HOME全体（左にカレンダーと日別一覧、右にタスクとプロジェクト） |
| `vault-calendar` | カレンダーと日別一覧だけ |
| `vault-day` | デイリー用。ファイル名の日付の予定と、その日までのタスク |
| `vault-add` | プロジェクトのHOME用。登録ボタンと、完了／再開ボタン |

### カレンダーの見方

- 日付の下のドット: **青は予定、赤はタスク（期限あり）**。同じ日に両方あれば2つ並ぶ。
- 日別一覧では、予定の行頭に青いドット、タスクにはチェックボックスが付く。チェックを入れると完了。
- 上の `≪` `≫` で月を移る。表示は `yyyy年mm月`。

## 8. 見た目

- 外観は `.obsidian/snippets/paper.css`（紙のような配色）。設定の「外観」→「CSSスニペット」で `paper` をオンにする。
- 色（赤のアクセント、予定の青）は、`paper.css` の `--vh-accent` と `.vh-marker-schedule` で変える。
- HOMEのヘッダー画像は `999-System/Attachments/HOME_Heading.png`。差し替えるときは同じ名前で上書きする。

## 9. プラグインを直す・入れ直す

プラグインの本体は、Obsidianには見えない隠しフォルダ `.dev/vault-home/` にある。

```powershell
cd D:\Documents\vault-design\.dev\vault-home
npm test                                          # テスト
npm run build                                     # ビルド
npm run deploy -- "D:/Documents/vault-design"     # Vaultに配置
```

配置したあと、Obsidianで `Ctrl+R`（再読み込み）をする。有効化は、設定の「コミュニティプラグイン」で `vault-home` をオンにする。

## 10. 困ったとき

| 症状 | 見るところ |
|---|---|
| 一覧に予定・タスクが出ない | `kind`、`date` / `due` の書式が `YYYY-MM-DD` か |
| 完了してもフォルダが動かない | プラグインが有効か。`Ctrl+R` をしたか |
| 完了にしたプロジェクトが動かない | 移動先に同じ名前のフォルダがないか（あると通知が出て止まる） |
| ボタンが出ない・古い | `Ctrl+R` で再読み込み |
| 表が空になる | `.base` のフィルターと、`tasks:` / `projects:` の書き方 |

## 関連

- [[2026-12-03-new-vault-design]] … 設計
- [[2026-12-03-new-vault-plan]] … 実装計画
