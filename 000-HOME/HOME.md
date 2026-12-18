

![[HOME_Heading.png]]

---
```vault-home
# ── 表示の設定（# で始まる行はコメント。消さなくてよい）─────────────────────────
# tasks: …  タスクの表。書いた順に出る。コンマで区切る。
#   overdue（期限超過）/ today（今日）/ upcoming（これから）/ none（期限なし）
#   all（全て）/ all-incomplete（未完了）/ note-tasks（ノート内のタスク）
#   off と書くと、タスクの表を出さない。
# projects: …  プロジェクトの欄。
#   on（進行中のプロジェクトの表）/ subprojects（サブプロジェクトの進捗）
#   例: projects: on, subprojects
#   ※ none は「期限なしのタスク」の意味。出さないときは off。
# 他のBaseを出すときは Base名#ビュー名（例: tasks-all#未完了）。Base名だけなら、最初のビュー。
#
# row: …  行・列を自由に並べる（1行が画面の1段、| で列を区切る）。
#   書くと、上の tasks: / projects: は使われない。
#   例: row: calendar+schedule+tasks | tasks-all#未完了, note-tasks | projects, subprojects
#   calendar … カレンダーだけ。下に出すものを + でつなぐ: +schedule（予定）+tasks（タスク）+daily（デイリー）+notes（ノート）
#   部品は上の一覧と同じ。projects は進行中のプロジェクトの表。
# ────────────────────────────────────────────────────────────────────────

row: calendar+schedule+task+daily+notes
row: tasks-all#未完了 | note-tasks
row: projects | subprojects
```
---

## Projects
![[projects-active.base#カード]]

---
