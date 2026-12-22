"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all2) => {
  for (var name in all2)
    __defProp(target, name, { get: all2[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => VaultHomePlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian13 = require("obsidian");

// src/domain/dates.ts
var pad = (n) => String(n).padStart(2, "0");
function toYMD(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function parseYMD(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}
function addMonths(year, month, delta) {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12 + 12) % 12 + 1 };
}
function monthGrid(year, month) {
  const first = new Date(year, month - 1, 1);
  const offset = first.getDay();
  const start = new Date(year, month - 1, 1 - offset);
  const weeks = [];
  for (let w = 0; ; w++) {
    const week = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + i);
      week.push({ date: toYMD(d), inMonth: d.getMonth() === month - 1 && d.getFullYear() === year });
    }
    weeks.push(week);
    const lastDay = new Date(year, month, 0);
    if (week.some((c) => c.date === toYMD(lastDay))) break;
  }
  return weeks;
}
function formatMonthLabel(year, month) {
  return `${year}\u5E74${pad(month)}\u6708`;
}

// src/domain/paths.ts
var ITEMS = "300-Schedule and Tasks";
var FOLDERS = {
  daily: "100-Daily",
  projects: "200-Projects",
  projectArchives: "200-Projects/_Archives",
  items: ITEMS,
  schedule: `${ITEMS}/Schedule`,
  tasks: `${ITEMS}/Tasks`,
  archives: `${ITEMS}/Tasks/_Archives`,
  notes: "400-Notes",
  inbox: "400-Notes/_Inbox",
  templates: "999-System/Templates"
};
var TEMPLATE_FILES = {
  daily: "Daily.md",
  project: "Project-HOME.md",
  task: "Task.md",
  schedule: "Schedule.md",
  note: "Note.md"
};
function scheduleFolder(date) {
  const [y, m] = date.split("-");
  return `${FOLDERS.schedule}/${y}/${m}`;
}
function projectOf(path) {
  const parts = path.split("/");
  if (parts[0] !== "200-Projects" || !parts[parts.length - 1].endsWith(".md")) return null;
  const name = parts[parts.length - 1].slice(0, -3);
  if (!name) return null;
  if (parts[1] === "_Archives") return parts.length === 4 && parts[2] ? { name, archived: true } : null;
  return parts.length === 2 ? { name, archived: false } : null;
}
function isProjectHome(path) {
  return projectOf(path) !== null;
}
function projectNotesFolder(homePath) {
  const project = projectOf(homePath);
  if (!project) return null;
  if (!project.archived) return `${FOLDERS.notes}/${project.name}`;
  return `${FOLDERS.notes}/_Archives/${homePath.split("/")[2]}/${project.name}`;
}

// src/ui/add-block.ts
var import_obsidian4 = require("obsidian");

// src/ui/live.ts
var import_obsidian = require("obsidian");
function attachLive(app, el, ctx, render) {
  const child = new import_obsidian.MarkdownRenderChild(el);
  const redraw = (0, import_obsidian.debounce)(render, 300, true);
  child.registerEvent(app.metadataCache.on("changed", redraw));
  child.registerEvent(app.vault.on("delete", redraw));
  child.registerEvent(app.vault.on("rename", redraw));
  ctx.addChild(child);
  render();
}

// src/ui/sub-progress-block.ts
var import_obsidian2 = require("obsidian");

// src/domain/home-options.ts
var NOTE_TASKS_BASE = "@notes";
var NOTE_TASKS = { base: NOTE_TASKS_BASE, view: "\u30CE\u30FC\u30C8\u5185\u306E\u30BF\u30B9\u30AF" };
var SUB_PROGRESS_BASE = "@subprojects";
var SUB_PROGRESS = { base: SUB_PROGRESS_BASE, view: "\u30B5\u30D6\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u9032\u6357" };
var DEFAULT_TASKS = [
  { base: "tasks-home", view: "\u671F\u9650\u8D85\u904E" },
  { base: "tasks-home", view: "\u4ECA\u65E5" },
  { base: "tasks-home", view: "\u3053\u308C\u304B\u3089" },
  { base: "tasks-home", view: "\u671F\u9650\u306A\u3057" },
  NOTE_TASKS
];
var DEFAULT_PROJECTS = [
  { base: "projects-active", view: "\u9032\u884C\u4E2D\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8" }
];
var ALIASES = {
  overdue: DEFAULT_TASKS[0],
  today: DEFAULT_TASKS[1],
  upcoming: DEFAULT_TASKS[2],
  none: DEFAULT_TASKS[3],
  "note-tasks": NOTE_TASKS,
  subprojects: SUB_PROGRESS,
  "sub-progress": SUB_PROGRESS,
  all: { base: "tasks-all", view: "\u5168\u3066" },
  "all-incomplete": { base: "tasks-all", view: "\u672A\u5B8C\u4E86" },
  "all-incomplate": { base: "tasks-all", view: "\u672A\u5B8C\u4E86" }
  // 綴りの揺れを許す
};
var ALL_CALENDAR_PARTS = { daily: true, notes: true, schedule: true, tasks: true };
function entryToRef(entry) {
  const hash = entry.indexOf("#");
  if (hash >= 0) {
    return { base: entry.slice(0, hash).trim().replace(/\.base$/i, ""), view: entry.slice(hash + 1).trim() };
  }
  return ALIASES[entry.toLowerCase()] ?? { base: entry.replace(/\.base$/i, ""), view: "" };
}
var sameRef = (a, b) => a.base === b.base && a.view === b.view;
function parseRefs(value, fallback, allowOn) {
  const out = [];
  let any = false;
  for (const raw of value.split(/[,、]/)) {
    const entry = raw.trim();
    if (!entry) continue;
    any = true;
    const key = entry.toLowerCase();
    if (key === "off") return [];
    if (allowOn && key === "on") {
      for (const r of fallback) if (!out.some((o) => sameRef(o, r))) out.push(r);
      continue;
    }
    const ref = entryToRef(entry);
    if (!out.some((o) => sameRef(o, ref))) out.push(ref);
  }
  return any ? out : [...fallback];
}
var PART_NAMES = {
  daily: "daily",
  note: "notes",
  notes: "notes",
  schedule: "schedule",
  tasks: "tasks",
  task: "tasks"
};
function parseItem(entry) {
  const key = entry.toLowerCase();
  if (key === "calendar" || key.startsWith("calendar+")) {
    const parts = { daily: false, notes: false, schedule: false, tasks: false };
    for (const raw of key.split("+").slice(1)) {
      const name = PART_NAMES[raw.trim()];
      if (!name) {
        return [{ kind: "error", text: `\u300C${entry}\u300D\u306E\u300C${raw.trim()}\u300D\u306F\u66F8\u3051\u307E\u305B\u3093\uFF08schedule / tasks / daily / notes\uFF09` }];
      }
      parts[name] = true;
    }
    return [{ kind: "calendar", parts }];
  }
  if (key === "projects" || key === "on") return DEFAULT_PROJECTS.map((ref) => ({ kind: "view", ref }));
  return [{ kind: "view", ref: entryToRef(entry) }];
}
function parseRow(value) {
  return value.split("|").map(
    (col) => col.split(/[,、]/).map((e) => e.trim()).filter(Boolean).flatMap(parseItem)
  ).filter((items) => items.length > 0);
}
function parseHomeOptions(source) {
  let tasks = [...DEFAULT_TASKS];
  let projects = [...DEFAULT_PROJECTS];
  const rows = [];
  let hasRow = false;
  for (const line of source.split(/\r?\n/)) {
    const m = /^\s*(tasks|projects|row)\s*[:：]\s*(.*)$/i.exec(line);
    if (!m) continue;
    const name = m[1].toLowerCase();
    if (name === "tasks") tasks = parseRefs(m[2], DEFAULT_TASKS, false);
    else if (name === "projects") projects = parseRefs(m[2], DEFAULT_PROJECTS, true);
    else {
      hasRow = true;
      const cols = parseRow(m[2]);
      if (cols.length > 0) rows.push(cols);
    }
  }
  return { tasks, projects, rows: hasRow && rows.length > 0 ? rows : null };
}
function homeLayout(options) {
  if (options.rows) return options.rows;
  const views = [...options.tasks, ...options.projects].map((ref) => ({ kind: "view", ref }));
  return [[[{ kind: "calendar", parts: ALL_CALENDAR_PARTS }], views]];
}

// src/ui/sub-progress-block.ts
var noBreak = (ymd) => ymd.replace(/-/g, "\u2011");
function progressCell(td, done, total) {
  if (total === 0) {
    td.setText("\u2014");
    return;
  }
  const bar = td.createSpan({ cls: "vh-bar" });
  bar.createSpan({ cls: "vh-bar-fill" }).style.width = `${Math.round(done / total * 100)}%`;
  td.createSpan({ cls: "vh-bar-text", text: `${done}/${total}` });
}
function renderSubProgressTable(app, el, rows, sourcePath, showParent, totals = /* @__PURE__ */ new Map(), current = "") {
  const today = toYMD(/* @__PURE__ */ new Date());
  const link = (box, name) => {
    const a = box.createEl("a", { text: name, cls: "internal-link", attr: { href: name, "data-href": name } });
    a.addEventListener("click", (e) => {
      e.preventDefault();
      void app.workspace.openLinkText(name, sourcePath);
    });
  };
  const table = el.createEl("table", { cls: "vh-ntable vh-subtable" });
  const head = table.createTHead().createEl("tr");
  [showParent ? "\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8" : "\u30B5\u30D6\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8", "\u9032\u6357\uFF08\u5B8C\u4E86/\u5168\u4F53\uFF09", "\u6B21\u306E\u671F\u9650"].forEach(
    (h, i) => head.createEl("th", { text: h, cls: i >= 1 ? "vh-ntable-due" : "" })
  );
  const tbody = table.createTBody();
  const parents = [...new Set(rows.map((r) => r.parent))];
  for (const parent of parents) {
    const mine = rows.filter((r) => r.parent === parent);
    if (showParent) {
      const tr = tbody.createEl("tr", { cls: "vh-sub-parent" });
      link(tr.createEl("td"), parent);
      const sum = totals.get(parent);
      const total = sum?.total ?? mine.reduce((n, r) => n + r.total, 0);
      const open2 = sum?.open ?? mine.reduce((n, r) => n + r.open, 0);
      progressCell(tr.createEl("td", { cls: "vh-ntable-due" }), total - open2, total);
      const due = sum ? sum.nextDue : mine.flatMap((r) => r.nextDue ? [r.nextDue] : []).sort()[0];
      tr.createEl("td", { text: noBreak(due ?? ""), cls: "vh-ntable-due" });
    }
    for (const r of mine) {
      const tr = tbody.createEl("tr", { cls: [r.done ? "vh-sub-done" : "", r.name === current ? "vh-sub-current" : ""].filter(Boolean) });
      const nameCell = tr.createEl("td", { cls: showParent ? "vh-sub-child" : "" });
      link(nameCell, r.name);
      if (r.done) nameCell.createSpan({ text: "\uFF08\u5B8C\u4E86\uFF09" });
      progressCell(tr.createEl("td", { cls: "vh-ntable-due" }), r.total - r.open, r.total);
      const due = tr.createEl("td", { cls: "vh-ntable-due" });
      if (r.nextDue) {
        due.setText(noBreak(r.nextDue));
        if (r.nextDue < today) due.addClass("vh-overdue");
      }
      if (r.overdue > 0) due.createSpan({ cls: "vh-overdue vh-sub-over", text: `\u8D85\u904E${r.overdue}\u4EF6` });
    }
  }
}
function renderSubProgress(app, repo, el, ctx, parent) {
  const heading = el.createDiv();
  void import_obsidian2.MarkdownRenderer.render(app, `## ${SUB_PROGRESS.view}`, heading, ctx.sourcePath, parent);
  const body = el.createDiv({ cls: "vh-ntasks" });
  attachLive(app, body, ctx, () => {
    body.empty();
    const rows = repo.subProgressRows();
    if (rows.length === 0) {
      body.createDiv({ cls: "vh-sub-line", text: "\u9032\u884C\u4E2D\u306E\u89AA\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306B\u3001\u30B5\u30D6\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306F\u3042\u308A\u307E\u305B\u3093" });
      return;
    }
    renderSubProgressTable(app, body, rows, ctx.sourcePath, true, repo.familyTotals());
  });
}

// src/ui/modals.ts
var import_obsidian3 = require("obsidian");

// src/domain/naming.ts
function sanitizeFileName(s) {
  const cleaned = s.replace(/[\\/:*?"<>|#^[\]]/g, "-").trim().replace(/\.+$/, "").trim();
  return cleaned || "\u7121\u984C";
}
function scheduleFileName(date, start, title) {
  const time = start ? `_${start.replace(":", "")}` : "";
  return `${date}${time}_${sanitizeFileName(title)}.md`;
}
function taskFileName(title, added) {
  const [y, m, d] = added.split("-");
  return `${sanitizeFileName(title)}_add${y.slice(2)}${m}${d}.md`;
}
function noteFileName(title) {
  return `${sanitizeFileName(title)}.md`;
}
function uniqueName(fileName, exists) {
  if (!exists(fileName)) return fileName;
  const dot = fileName.lastIndexOf(".");
  const stem = dot > 0 ? fileName.slice(0, dot) : fileName;
  const ext = dot > 0 ? fileName.slice(dot) : "";
  for (let n = 2; ; n++) {
    const candidate = `${stem}_${n}${ext}`;
    if (!exists(candidate)) return candidate;
  }
}

// src/domain/project.ts
function projectLink(name) {
  return name ? `[[${name}]]` : "";
}
function projectValue(selected, typed, projects, labels) {
  if (selected) return projectLink(selected);
  const label = typed.replace(/[[\]]/g, "").trim();
  const same = (name) => name.toLowerCase() === label.toLowerCase();
  const project = projects.find(same);
  return project ? projectLink(project) : labels.find(same) ?? label;
}
function usedLabels(values) {
  const seen = /* @__PURE__ */ new Map();
  for (const v of values) {
    if (typeof v !== "string" || v.trim().startsWith("[[")) continue;
    const label = v.trim();
    if (label && !seen.has(label.toLowerCase())) seen.set(label.toLowerCase(), label);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, "ja"));
}
function linkedProject(value) {
  if (typeof value !== "string") return "";
  const v = value.trim();
  return /^\[\[[^\]]+\]\]$/.test(v) ? v : "";
}
function projectName(value) {
  if (typeof value !== "string") return "";
  const m = /^\[\[([^\]|]*)(?:\|[^\]]*)?\]\]$/.exec(value.trim());
  if (!m) return value;
  return m[1].split("/").pop().replace(/\.md$/, "");
}
function newProjectNameError(raw, existingBasenames) {
  if (!raw.trim()) return "\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u540D\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044";
  const name = sanitizeFileName(raw);
  if (existingBasenames.some((n) => n.toLowerCase() === name.toLowerCase())) {
    return `\u300C${name}\u300D\u3068\u540C\u3058\u540D\u524D\u306E\u30CE\u30FC\u30C8\u304C\u3059\u3067\u306B\u3042\u308A\u307E\u3059`;
  }
  return null;
}

// src/domain/subprojects.ts
function subCounts(projects) {
  const names = new Set(projects.map((p) => p.name));
  const counts = /* @__PURE__ */ new Map();
  for (const p of projects) {
    if (!p.parent || p.parent === p.name || !names.has(p.parent)) continue;
    const c = counts.get(p.parent) ?? { active: 0, total: 0 };
    c.total += 1;
    if (!p.done) c.active += 1;
    counts.set(p.parent, c);
  }
  return counts;
}
function parentChoices(projects) {
  return projects.filter((p) => !p.done && !p.parent).map((p) => p.name).sort((a, b) => a.localeCompare(b, "ja"));
}
function activeChildren(projects, parent) {
  return projects.filter((p) => p.parent === parent && p.name !== parent && !p.done).map((p) => p.name);
}
function childProjectName(parent, title) {
  const child = sanitizeFileName(title);
  return parent ? sanitizeFileName(`${parent} - ${child}`) : child;
}
function choiceLabel(name, parent) {
  if (!parent || name.startsWith(`${parent} - `)) return name;
  return `${parent}/${name}`;
}
function subProgress(projects, tasks, today) {
  const activeParents = new Set(projects.filter((p) => !p.done && !p.parent).map((p) => p.name));
  const rows = [];
  for (const c of projects) {
    if (!c.parent || c.parent === c.name || !activeParents.has(c.parent)) continue;
    const mine = tasks.filter((t) => t.project === c.name);
    const open2 = mine.filter((t) => !t.done);
    const dues = open2.flatMap((t) => t.due ? [t.due] : []).sort();
    rows.push({
      parent: c.parent,
      name: c.name,
      done: c.done,
      open: open2.length,
      total: mine.length,
      nextDue: dues[0],
      overdue: dues.filter((d) => d < today).length
    });
  }
  return rows.sort(
    (a, b) => a.parent.localeCompare(b.parent, "ja") || Number(a.done) - Number(b.done) || a.name.localeCompare(b.name, "ja")
  );
}
function familyTotals(projects, tasks) {
  const result = /* @__PURE__ */ new Map();
  for (const parent of projects.filter((x) => !x.done && !x.parent)) {
    const kids = projects.filter((c) => c.parent === parent.name && c.name !== parent.name);
    if (kids.length === 0) continue;
    const names = /* @__PURE__ */ new Set([parent.name, ...kids.map((c) => c.name)]);
    const mine = tasks.filter((t) => names.has(t.project));
    const open2 = mine.filter((t) => !t.done);
    const dues = open2.flatMap((t) => t.due ? [t.due] : []).sort();
    result.set(parent.name, { open: open2.length, total: mine.length, nextDue: dues[0] });
  }
  return result;
}

// src/ui/modals.ts
var NEW_PROJECT = "\0new-project";
function resolveDate(mode, custom) {
  const d = /* @__PURE__ */ new Date();
  if (mode === "none") return void 0;
  if (mode === "tomorrow") d.setDate(d.getDate() + 1);
  if (mode === "custom") return custom || void 0;
  return toYMD(d);
}
var FormModal = class extends import_obsidian3.Modal {
  constructor(app, repo, spec, onSubmit) {
    super(app);
    this.repo = repo;
    this.spec = spec;
    this.onSubmit = onSubmit;
    this.result = { parent: "", project: "", newProject: "", label: "", title: "", summary: "" };
    this.mode = "today";
    this.customDate = toYMD(/* @__PURE__ */ new Date());
    this.creating = false;
    if (spec.presetProject) this.result.project = spec.presetProject;
    if (spec.presetParent) this.result.parent = spec.presetParent;
  }
  onOpen() {
    const { contentEl, spec } = this;
    contentEl.createEl("h3", { text: spec.heading });
    if (spec.askProject && !spec.presetProject) {
      let select;
      let label;
      let newRow;
      const showNewRow = (on) => newRow.settingEl.toggle(on);
      new import_obsidian3.Setting(contentEl).setName("\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8").addDropdown((dd) => {
        select = dd;
        dd.addOption("", "\u306A\u3057");
        dd.addOption(NEW_PROJECT, "\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u65B0\u898F\u4F5C\u6210");
        for (const p of this.repo.listProjects()) dd.addOption(p.name, choiceLabel(p.name, p.parent));
        dd.onChange((v) => {
          const creating = v === NEW_PROJECT;
          this.creating = creating;
          this.result.project = creating ? "" : v;
          this.result.newProject = creating ? this.result.newProject : "";
          showNewRow(creating);
          if (v && label) label.value = this.result.label = "";
        });
      });
      newRow = new import_obsidian3.Setting(contentEl).setName("\u65B0\u3057\u3044\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u540D").addText((t) => {
        t.setPlaceholder("\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u540D");
        t.onChange((v) => this.result.newProject = v);
      });
      showNewRow(false);
      if (spec.askLabel) {
        const list = contentEl.createEl("datalist", { attr: { id: "vh-labels" } });
        for (const l of this.repo.listLabels()) list.createEl("option", { value: l });
        new import_obsidian3.Setting(contentEl).setName("\u30E9\u30D9\u30EB\uFF08\u76F4\u63A5\u5165\u529B\uFF09").addText((t) => {
          label = t.inputEl;
          label.setAttribute("list", list.id);
          t.setPlaceholder("\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3092\u4F5C\u3089\u306A\u3044\u5206\u985E");
          t.onChange((v) => {
            this.result.label = v;
            if (!v) return;
            this.result.project = "";
            this.result.newProject = "";
            this.creating = false;
            select.setValue("");
            showNewRow(false);
          });
        });
      }
    }
    if (spec.askParent && !spec.presetParent) {
      new import_obsidian3.Setting(contentEl).setName("\u89AA\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\uFF08\u4EFB\u610F\uFF09").setDesc("\u9078\u3076\u3068\u3001\u30D5\u30A1\u30A4\u30EB\u540D\u306F\u300C\u89AA - \u5B50\u300D\u306B\u306A\u308B").addDropdown((dd) => {
        dd.addOption("", "\u306A\u3057");
        for (const name of this.repo.listParentChoices()) dd.addOption(name, name);
        dd.onChange((v) => this.result.parent = v);
      });
    }
    new import_obsidian3.Setting(contentEl).setName(spec.titleLabel).addText((t) => {
      t.onChange((v) => this.result.title = v);
      t.inputEl.focus();
      t.inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.isComposing) {
          e.preventDefault();
          void this.submit();
        }
      });
    });
    if (spec.date) {
      let custom;
      new import_obsidian3.Setting(contentEl).setName(spec.date.label).addDropdown((dd) => {
        dd.addOption("today", "\u4ECA\u65E5");
        dd.addOption("tomorrow", "\u660E\u65E5");
        dd.addOption("custom", "\u65E5\u4ED8\u3092\u6307\u5B9A");
        if (spec.date.allowNone) dd.addOption("none", "\u671F\u9650\u306A\u3057");
        dd.setValue(this.mode);
        dd.onChange((v) => {
          this.mode = v;
          custom.toggle(this.mode === "custom");
        });
      }).addText((t) => {
        custom = t.inputEl;
        t.inputEl.type = "date";
        t.setValue(this.customDate);
        t.onChange((v) => this.customDate = v);
        t.inputEl.hide();
      });
    }
    if (spec.time) {
      new import_obsidian3.Setting(contentEl).setName("\u958B\u59CB\u30FB\u7D42\u4E86\uFF08\u7A7A\u306A\u3089\u7D42\u65E5\uFF09").addText((t) => {
        t.inputEl.type = "time";
        t.onChange((v) => this.result.start = v || void 0);
      }).addText((t) => {
        t.inputEl.type = "time";
        t.onChange((v) => this.result.end = v || void 0);
      });
    }
    if (spec.summary) {
      new import_obsidian3.Setting(contentEl).setName("\u6982\u8981\uFF08\u4E00\u884C\uFF09").addText(
        (t) => t.onChange((v) => this.result.summary = v)
      );
    }
    this.error = contentEl.createDiv({ cls: "vh-error" });
    new import_obsidian3.Setting(contentEl).addButton(
      (b) => b.setButtonText("\u4F5C\u6210").setCta().onClick(() => void this.submit())
    );
  }
  creatingProject() {
    return this.creating;
  }
  async submit() {
    if (!this.result.title.trim()) {
      this.error.setText("\u4EF6\u540D\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044");
      return;
    }
    if (this.creatingProject()) {
      const err = newProjectNameError(this.result.newProject, this.repo.projectBasenames());
      if (err) {
        this.error.setText(err);
        return;
      }
    }
    if (this.spec.warnDuplicateNote && !this.creating && this.repo.noteExists(this.result.project, this.result.title.trim())) {
      const where = this.result.project ? this.repo.findProjectNotesFolder(this.result.project) : "400-Notes/_Inbox";
      this.error.setText(`\u540C\u3058\u540D\u524D\u306E\u30CE\u30FC\u30C8\u304C\u3059\u3067\u306B\u3042\u308A\u307E\u3059: ${where}/${this.result.title.trim()}.md`);
      return;
    }
    if (this.spec.date && this.mode === "custom" && !this.customDate) {
      this.error.setText("\u65E5\u4ED8\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044");
      return;
    }
    if (this.spec.date) {
      this.result.date = resolveDate(this.mode, this.customDate);
    }
    this.close();
    await this.onSubmit({
      ...this.result,
      newProject: this.creating ? this.result.newProject.trim() : "",
      title: this.result.title.trim()
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
async function ensureProject(repo, r) {
  if (!r.newProject) return r.project;
  const file = await repo.createProject({ name: r.newProject, summary: "" });
  return file ? file.basename : null;
}
function openAddScheduleModal(app, repo, presetProject) {
  new FormModal(
    app,
    repo,
    {
      heading: "\u4E88\u5B9A\u3092\u8FFD\u52A0",
      titleLabel: "\u4EF6\u540D",
      askProject: true,
      askLabel: true,
      presetProject,
      date: { label: "\u65E5\u4ED8", allowNone: false },
      time: true
    },
    async (r) => {
      const project = await ensureProject(repo, r);
      if (project === null) return;
      const file = await repo.createSchedule({
        project,
        label: r.label,
        title: r.title,
        date: r.date,
        start: r.start,
        end: r.end
      });
      new import_obsidian3.Notice(`\u4E88\u5B9A\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F: ${r.title}`);
      await app.workspace.getLeaf(false).openFile(file);
    }
  ).open();
}
function openAddTaskModal(app, repo, presetProject) {
  new FormModal(
    app,
    repo,
    {
      heading: "\u30BF\u30B9\u30AF\u3092\u8FFD\u52A0",
      titleLabel: "\u4EF6\u540D",
      askProject: true,
      askLabel: true,
      presetProject,
      date: { label: "\u671F\u9650", allowNone: true }
    },
    async (r) => {
      const project = await ensureProject(repo, r);
      if (project === null) return;
      const file = await repo.createTask({ project, label: r.label, title: r.title, due: r.date });
      new import_obsidian3.Notice(`\u30BF\u30B9\u30AF\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F: ${r.title}`);
      await app.workspace.getLeaf(false).openFile(file);
    }
  ).open();
}
function openAddNoteModal(app, repo, presetProject) {
  new FormModal(
    app,
    repo,
    { heading: "\u30CE\u30FC\u30C8\u3092\u8FFD\u52A0", titleLabel: "\u30BF\u30A4\u30C8\u30EB", askProject: true, presetProject, warnDuplicateNote: true },
    async (r) => {
      const project = await ensureProject(repo, r);
      if (project === null) return;
      const file = await repo.createNote({ project, title: r.title });
      await app.workspace.getLeaf(false).openFile(file);
    }
  ).open();
}
function openAddProjectModal(app, repo, presetParent) {
  new FormModal(
    app,
    repo,
    {
      heading: presetParent ? `\u30B5\u30D6\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3092\u8FFD\u52A0\uFF08\u89AA: ${presetParent}\u3002\u30D5\u30A1\u30A4\u30EB\u540D\u306F\u300C${presetParent} - \u540D\u524D\u300D\uFF09` : "\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3092\u8FFD\u52A0",
      titleLabel: "\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u540D",
      askProject: false,
      summary: true,
      askParent: true,
      presetParent
    },
    async (r) => {
      const file = await repo.createProject({ name: r.title, summary: r.summary, parent: r.parent });
      if (!file) return;
      await app.workspace.getLeaf(false).openFile(file);
    }
  ).open();
}
function confirmModal(app, message, okText) {
  return new Promise((resolve) => {
    class ConfirmModal extends import_obsidian3.Modal {
      constructor() {
        super(...arguments);
        this.answered = false;
      }
      onOpen() {
        this.contentEl.createEl("p", { text: message });
        new import_obsidian3.Setting(this.contentEl).addButton((b) => b.setButtonText("\u30AD\u30E3\u30F3\u30BB\u30EB").onClick(() => this.close())).addButton(
          (b) => b.setButtonText(okText).setWarning().onClick(() => {
            this.answered = true;
            this.close();
          })
        );
      }
      onClose() {
        this.contentEl.empty();
        resolve(this.answered);
      }
    }
    new ConfirmModal(app).open();
  });
}

// src/ui/add-block.ts
function renderAddBlock(app, repo, el, ctx) {
  const file = app.vault.getAbstractFileByPath(ctx.sourcePath);
  const currentPath = () => file instanceof import_obsidian4.TFile ? file.path : ctx.sourcePath;
  attachLive(app, el, ctx, () => {
    el.empty();
    const path = currentPath();
    const project = projectOf(path)?.name;
    const bar = el.createDiv({ cls: "vh-add-bar" });
    const add = (label, run, cls = "vh-btn") => bar.createEl("button", { text: label, cls }).addEventListener("click", run);
    add("\uFF0B \u4E88\u5B9A", () => openAddScheduleModal(app, repo, project));
    add("\uFF0B \u30BF\u30B9\u30AF", () => openAddTaskModal(app, repo, project));
    add("\uFF0B \u30CE\u30FC\u30C8", () => openAddNoteModal(app, repo, project));
    const status = repo.getProjectStatus(path);
    const parent = repo.getParent(path);
    if (status === "active" && project && !parent) {
      add("\uFF0B \u30B5\u30D6\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8", () => openAddProjectModal(app, repo, project));
    }
    if (status === "active") {
      add(
        "\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3092\u5B8C\u4E86\u306B\u3059\u308B",
        () => void completeProject(currentPath(), project),
        "vh-btn vh-btn-close"
      );
    } else if (status === "done") {
      add(
        "\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3092\u518D\u958B\u3059\u308B",
        () => void repo.setProjectStatus(currentPath(), "active"),
        "vh-btn vh-btn-close"
      );
    }
    const link = (box, name, suffix = "") => {
      const a = box.createEl("a", { text: name, cls: "internal-link", attr: { href: name, "data-href": name } });
      a.addEventListener("click", (e) => {
        e.preventDefault();
        void app.workspace.openLinkText(name, path);
      });
      if (suffix) box.createSpan({ text: suffix });
    };
    const family = parent ? repo.subProgressRows().filter((r) => r.parent === parent) : [];
    if (parent && family.length > 0) {
      renderSubProgressTable(app, el, family, path, true, repo.familyTotals(), project);
    } else if (parent) {
      const line = el.createDiv({ cls: "vh-sub-line" });
      line.createSpan({ text: "\u89AA\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8: " });
      link(line, parent);
    }
    const rows = project ? repo.subProgressRows().filter((r) => r.parent === project) : [];
    if (rows.length > 0) {
      el.createDiv({ cls: "vh-sub-line", text: "\u30B5\u30D6\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8" });
      renderSubProgressTable(app, el, rows, path, false, repo.familyTotals());
    } else if (project) {
      const subs = repo.subprojects(project);
      if (subs.length > 0) {
        const line = el.createDiv({ cls: "vh-sub-line" });
        line.createSpan({ text: "\u30B5\u30D6\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8: " });
        subs.forEach((s, i) => {
          if (i > 0) line.createSpan({ text: "\u3001" });
          link(line, s.name, s.done ? "\uFF08\u5B8C\u4E86\uFF09" : "");
        });
      }
    }
  });
  async function completeProject(homePath, name) {
    const open2 = name ? repo.activeSubprojects(name) : [];
    if (open2.length > 0) {
      const ok = await confirmModal(
        app,
        `\u9032\u884C\u4E2D\u306E\u30B5\u30D6\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u304C ${open2.length} \u4EF6\u3042\u308A\u307E\u3059\uFF08${open2.join("\u3001")}\uFF09\u3002\u305D\u308C\u3067\u3082\u300C${name}\u300D\u3092\u5B8C\u4E86\u306B\u3057\u307E\u3059\u304B\uFF1F`,
        "\u305D\u308C\u3067\u3082\u5B8C\u4E86\u306B\u3059\u308B"
      );
      if (!ok) return;
    }
    await repo.setProjectStatus(homePath, "done");
  }
}

// src/ui/calendar-block.ts
var import_obsidian6 = require("obsidian");

// src/domain/query.ts
var str = (v) => typeof v === "string" ? v : "";
function validYMD(v) {
  const s = str(v);
  return s && parseYMD(s) ? s : void 0;
}
function parseItem2(path, fm) {
  const base = path.split("/").pop().replace(/\.md$/, "");
  const title = str(fm.title) || base;
  const project = projectName(fm.project);
  if (fm.kind === "schedule") {
    const date = validYMD(fm.date);
    if (!date) return null;
    return {
      kind: "schedule",
      path,
      title,
      project,
      date,
      start: str(fm.start) || void 0,
      end: str(fm.end) || void 0
    };
  }
  if (fm.kind === "task") {
    return {
      kind: "task",
      path,
      title,
      project,
      due: validYMD(fm.due),
      done: fm.done === true,
      doneDate: validYMD(fm.doneDate)
    };
  }
  return null;
}
function itemsOnDate(items, date) {
  const schedules = items.filter((i) => i.kind === "schedule" && i.date === date).sort((a, b) => (a.start ?? "").localeCompare(b.start ?? "") || a.title.localeCompare(b.title));
  const tasks = items.filter((i) => i.kind === "task" && i.due === date).sort((a, b) => a.title.localeCompare(b.title));
  return { schedules, tasks };
}
function markerDates(items, year, month) {
  const prefix = toYMD(new Date(year, month - 1, 1)).slice(0, 7);
  const out = /* @__PURE__ */ new Map();
  for (const i of items) {
    const d = i.kind === "schedule" ? i.date : i.due;
    if (!d || !d.startsWith(prefix)) continue;
    const m = out.get(d) ?? { schedule: false, task: false };
    if (i.kind === "schedule") m.schedule = true;
    else m.task = true;
    out.set(d, m);
  }
  return out;
}

// src/domain/daymarks.ts
var ROOTS = ["200-Projects/", "400-Notes/"];
var SKIPS = ["400-Notes/Vault-Design/"];
function parseNote(path, fm) {
  if (!fm || fm.kind !== void 0) return null;
  if (!ROOTS.some((r) => path.startsWith(r)) || SKIPS.some((s) => path.startsWith(s))) return null;
  if (isProjectHome(path)) return null;
  const created = fm.created;
  if (typeof created !== "string" || !parseYMD(created)) return null;
  const base = path.split("/").pop().replace(/\.md$/, "");
  const title = base.replace(/^\d{4}-\d{2}-\d{2}\s+/, "") || base;
  return { path, title, project: projectName(fm.project), created };
}
function dayMarks(items, dailies, notes, year, month) {
  const prefix = toYMD(new Date(year, month - 1, 1)).slice(0, 7);
  const out = /* @__PURE__ */ new Map();
  const at = (d) => {
    const m = out.get(d) ?? { daily: false, note: false, schedule: false, task: false };
    out.set(d, m);
    return m;
  };
  for (const [d, m] of markerDates(items, year, month)) {
    const x = at(d);
    x.schedule = m.schedule;
    x.task = m.task;
  }
  for (const d of dailies) if (d.startsWith(prefix)) at(d).daily = true;
  for (const n of notes) if (n.created.startsWith(prefix)) at(n.created).note = true;
  return out;
}
function notesOnDate(notes, date) {
  return notes.filter((n) => n.created === date).sort((a, b) => a.title.localeCompare(b.title, "ja"));
}

// src/ui/day-block.ts
var import_obsidian5 = require("obsidian");
function fileAt(app, path) {
  const f = app.vault.getAbstractFileByPath(path);
  return f instanceof import_obsidian5.TFile ? f : null;
}
function open(app, file) {
  if (file) void app.workspace.getLeaf(false).openFile(file);
}
function renderRows(app, repo, el, schedules, tasks, emptyText) {
  if (schedules.length === 0 && tasks.length === 0) {
    if (emptyText) el.createDiv({ cls: "vh-empty", text: emptyText });
    return;
  }
  if (schedules.length > 0) {
    el.createDiv({ cls: "vh-label vh-label-schedule", text: "\u4E88\u5B9A" });
    for (const s of schedules) {
      const row = el.createDiv({ cls: "vh-row" });
      row.createSpan({ cls: "vh-dotslot" }).createSpan({ cls: "vh-marker vh-marker-schedule" });
      row.createSpan({ cls: "vh-time", text: s.start ? s.start : "\u7D42\u65E5" });
      const sFile = fileAt(app, s.path);
      const title = row.createSpan({ cls: "vh-title", text: s.title });
      title.addEventListener("click", () => open(app, sFile));
      if (s.project) row.createSpan({ cls: "vh-project", text: s.project });
    }
  }
  if (tasks.length > 0) {
    el.createDiv({ cls: "vh-label vh-label-task", text: "\u30BF\u30B9\u30AF" });
    for (const t of tasks) {
      const row = el.createDiv({ cls: "vh-row" });
      const tFile = fileAt(app, t.path);
      const box = row.createEl("input", { type: "checkbox", cls: "vh-check" });
      box.checked = t.done;
      box.addEventListener("change", () => {
        if (tFile) void repo.setTaskDone(tFile, box.checked);
      });
      const title = row.createSpan({ cls: "vh-title", text: t.title });
      if (t.done) title.addClass("vh-done");
      title.addEventListener("click", () => open(app, tFile));
      if (t.project) row.createSpan({ cls: "vh-project", text: t.project });
      if (t.due) row.createSpan({ cls: "vh-due", text: t.due.slice(5).replace("-", "/") });
    }
  }
}
function renderDayBlock(app, _repo, el, ctx) {
  const date = ctx.sourcePath.split("/").pop().replace(/\.md$/, "");
  if (!parseYMD(date)) {
    el.createDiv({ cls: "vh-empty", text: "\u30D5\u30A1\u30A4\u30EB\u540D\u304C\u65E5\u4ED8\uFF08YYYY-MM-DD\uFF09\u306E\u30CE\u30FC\u30C8\u3067\u4F7F\u3048\u307E\u3059" });
    return;
  }
  el.addClass("vh-embed");
  const child = new import_obsidian5.MarkdownRenderChild(el);
  ctx.addChild(child);
  const md = [
    "## \u4E88\u5B9A",
    "![[daily-schedule.base#\u4E88\u5B9A]]",
    "",
    "## \u30BF\u30B9\u30AF",
    "![[daily-tasks.base#\u30BF\u30B9\u30AF]]",
    ""
  ].join("\n");
  void import_obsidian5.MarkdownRenderer.render(app, md, el, ctx.sourcePath, child);
}

// src/ui/calendar-block.ts
var WEEKDAYS = ["\u65E5", "\u6708", "\u706B", "\u6C34", "\u6728", "\u91D1", "\u571F"];
function dayLabel(date) {
  const d = parseYMD(date);
  const wd = WEEKDAYS[d.getDay()];
  return `${d.getMonth() + 1}\u6708${d.getDate()}\u65E5\uFF08${wd}\uFF09`;
}
function renderCalendarBlock(app, repo, el, ctx, parts = ALL_CALENDAR_PARTS) {
  const now = /* @__PURE__ */ new Date();
  let year = now.getFullYear();
  let month = now.getMonth() + 1;
  let selected = toYMD(now);
  const render = () => {
    const today = toYMD(/* @__PURE__ */ new Date());
    const items = repo.loadItems();
    const notes = repo.loadNotes();
    const dailies = repo.loadDailyDates();
    el.empty();
    const root = el.createDiv({ cls: "vh-calendar" });
    const head = root.createDiv({ cls: "vh-head" });
    head.createSpan({ cls: "vh-today", text: dayLabel(today) });
    const daily = head.createEl("button", { cls: "vh-btn vh-btn-main" });
    daily.setText(repo.findDaily(today) ? "\u4ECA\u65E5\u306E\u30C7\u30A4\u30EA\u30FC\u3092\u958B\u304F" : "\u4ECA\u65E5\u306E\u30C7\u30A4\u30EA\u30FC\u3092\u4F5C\u308B");
    daily.addEventListener("click", async () => {
      const f = await repo.openOrCreateDaily(today);
      await app.workspace.getLeaf(false).openFile(f);
    });
    const nav = root.createDiv({ cls: "vh-nav" });
    const go = (delta) => {
      ({ year, month } = addMonths(year, month, delta));
      render();
    };
    nav.createEl("button", { cls: "vh-btn", text: "\u226A" }).addEventListener("click", () => go(-1));
    nav.createSpan({ cls: "vh-month", text: formatMonthLabel(year, month) });
    nav.createEl("button", { cls: "vh-btn", text: "\u226B" }).addEventListener("click", () => go(1));
    const grid = root.createDiv({ cls: "vh-grid" });
    for (const w of WEEKDAYS) grid.createDiv({ cls: "vh-wd", text: w });
    const markers = dayMarks(items, dailies, notes, year, month);
    for (const week of monthGrid(year, month)) {
      for (const cell of week) {
        const c = grid.createEl("button", { cls: "vh-cell" });
        c.setText(String(Number(cell.date.slice(8))));
        if (!cell.inMonth) c.addClass("vh-out");
        if (cell.date === today) c.addClass("vh-is-today");
        if (cell.date === selected) c.addClass("vh-selected");
        const mk = cell.inMonth ? markers.get(cell.date) : void 0;
        if (mk) {
          const dots = c.createSpan({ cls: "vh-markers" });
          if (mk.daily) dots.createSpan({ cls: "vh-marker vh-marker-daily" });
          if (mk.note) dots.createSpan({ cls: "vh-marker vh-marker-note" });
          if (mk.schedule) dots.createSpan({ cls: "vh-marker vh-marker-schedule" });
          if (mk.task) dots.createSpan({ cls: "vh-marker vh-marker-task" });
        }
        c.addEventListener("click", () => {
          selected = cell.date;
          render();
        });
      }
    }
    if (!parts.daily && !parts.notes && !parts.schedule && !parts.tasks) return;
    const list = root.createDiv({ cls: "vh-daylist" });
    const heading = list.createDiv({ cls: "vh-dayhead" });
    heading.createSpan({ text: dayLabel(selected) });
    const dailyFile = repo.findDaily(selected);
    if (parts.daily && dailyFile instanceof import_obsidian6.TFile) {
      const link = heading.createEl("a", { cls: "vh-link", text: "\u30C7\u30A4\u30EA\u30FC\u3092\u958B\u304F" });
      link.addEventListener("click", () => void app.workspace.getLeaf(false).openFile(dailyFile));
    }
    const day = itemsOnDate(items, selected);
    const schedules = parts.schedule ? day.schedules : [];
    const tasks = parts.tasks ? day.tasks : [];
    const dayNotes = parts.notes ? notesOnDate(notes, selected) : [];
    if (parts.daily && dailyFile instanceof import_obsidian6.TFile) {
      list.createDiv({ cls: "vh-label vh-label-daily", text: "\u30C7\u30A4\u30EA\u30FC" });
      const row = list.createDiv({ cls: "vh-row" });
      row.createSpan({ cls: "vh-dotslot" }).createSpan({ cls: "vh-marker vh-marker-daily" });
      const title = row.createSpan({ cls: "vh-title", text: dailyFile.basename });
      title.addEventListener("click", () => void app.workspace.getLeaf(false).openFile(dailyFile));
    }
    if (dayNotes.length > 0) {
      list.createDiv({ cls: "vh-label vh-label-note", text: "\u30CE\u30FC\u30C8" });
      for (const n of dayNotes) {
        const row = list.createDiv({ cls: "vh-row" });
        row.createSpan({ cls: "vh-dotslot" }).createSpan({ cls: "vh-marker vh-marker-note" });
        const file = app.vault.getAbstractFileByPath(n.path);
        const title = row.createSpan({ cls: "vh-title", text: n.title });
        title.addEventListener("click", () => {
          if (file instanceof import_obsidian6.TFile) void app.workspace.getLeaf(false).openFile(file);
        });
        if (n.project) row.createSpan({ cls: "vh-project", text: n.project });
      }
    }
    renderRows(app, repo, list, schedules, tasks, "");
    if (!(parts.daily && dailyFile) && dayNotes.length === 0 && schedules.length === 0 && tasks.length === 0) {
      list.createDiv({ cls: "vh-empty", text: "\u4E88\u5B9A\u30FB\u30BF\u30B9\u30AF\u306F\u3042\u308A\u307E\u305B\u3093" });
    }
  };
  attachLive(app, el, ctx, render);
}

// src/ui/checkbox-cycle.ts
var import_view = require("@codemirror/view");
var import_obsidian7 = require("obsidian");

// src/domain/notetasks.ts
var TASK_LINE = /^\s*(?:[-*+]|\d+[.)])\s+\[(.)\]\s+(.*)$/;
var DUE = /📅\s*(\d{4}-\d{2}-\d{2})/;
var NO_TASK_TAG = /(?:^|\s)#notask(?=\s|$)/i;
function parseTaskLine(line) {
  const m = TASK_LINE.exec(line);
  if (!m) return null;
  const mark = m[1];
  if (mark !== " " && mark !== "x" && mark !== "X" && mark !== "-") return null;
  let text = m[2];
  if (NO_TASK_TAG.test(text)) return null;
  let due;
  const d = DUE.exec(text);
  if (d && parseYMD(d[1])) {
    due = d[1];
    text = text.replace(DUE, " ");
  }
  const title = text.replace(/\s+/g, " ").trim();
  if (!title) return null;
  return { done: mark !== " ", title, due };
}
function setLineDone(line, done) {
  return line.replace(/^(\s*(?:[-*+]|\d+[.)])\s+\[)(.)(\])/, `$1${done ? "x" : " "}$3`);
}
function cancelLine(line) {
  const next = line.replace(/^(\s*(?:>\s*)*(?:[-*+]|\d+[.)])\s+\[)[xX](\])/, "$1-$2");
  return next === line ? null : next;
}
function cancelInSlice(data, slice, line) {
  const eol = data.includes("\r\n") ? "\r\n" : "\n";
  const lines = data.split(/\r?\n/);
  const part = slice.replace(/(\r?\n)+$/, "").split(/\r?\n/);
  const starts = lines.map((_, i) => i).filter((i) => part.every((p, k) => lines[i + k] === p));
  if (starts.length !== 1) return data;
  const next = cancelLine(part[line] ?? "");
  if (next === null) return data;
  lines[starts[0] + line] = next;
  return lines.join(eol);
}
function tasksEnabled(frontmatter) {
  const v = frontmatter?.tasks;
  if (v === false) return false;
  return !(typeof v === "string" && ["off", "false"].includes(v.trim().toLowerCase()));
}
function sortNoteTasks(rows) {
  return rows.filter((r) => !r.done).sort((a, b) => {
    if (a.due !== b.due) {
      if (a.due === void 0) return 1;
      if (b.due === void 0) return -1;
      return a.due < b.due ? -1 : 1;
    }
    return a.filePath === b.filePath ? a.line - b.line : a.filePath < b.filePath ? -1 : 1;
  });
}

// src/ui/checkbox-cycle.ts
var BOX = ".task-list-item-checkbox";
function registerCheckboxCycle(plugin) {
  const { app } = plugin;
  const rendered = /* @__PURE__ */ new WeakMap();
  plugin.registerMarkdownPostProcessor((el, ctx) => {
    el.querySelectorAll(BOX).forEach((box) => rendered.set(box, { el, ctx }));
  });
  const take = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const offset = (box) => Number(box.getAttribute("data-line") ?? 0);
  const inEditor = (e, box) => {
    const root = box.closest(".cm-editor");
    const view = root && import_view.EditorView.findFromDOM(root);
    if (!view) return;
    const doc = view.state.doc;
    const line = doc.line(doc.lineAt(view.posAtDOM(box)).number + offset(box));
    const next = cancelLine(line.text);
    if (next === null) return;
    take(e);
    const at = line.from + next.indexOf("[-]") + 1;
    view.dispatch({ changes: { from: at, to: at + 1, insert: "-" } });
  };
  const inRendered = (e, box) => {
    const info = rendered.get(box);
    if (!info) return;
    const mark = box.getAttribute("data-task") ?? box.closest("li")?.getAttribute("data-task");
    if (mark !== "x" && mark !== "X") return;
    const section = info.ctx.getSectionInfo(info.el);
    const file = app.vault.getAbstractFileByPath(info.ctx.sourcePath);
    if (!section || !(file instanceof import_obsidian7.TFile)) return;
    const at = section.lineStart + offset(box);
    const expected = section.text.split(/\r?\n/)[at];
    if (expected === void 0 || cancelLine(expected) === null) return;
    take(e);
    void app.vault.process(file, (data) => cancelInSlice(data, section.text, at));
  };
  const onClick = (e) => {
    const box = e.target;
    if (!box?.matches?.(BOX)) return;
    if (box.closest(".cm-editor") && !box.closest(".markdown-embed")) inEditor(e, box);
    else inRendered(e, box);
  };
  const listen = (doc) => plugin.registerDomEvent(doc, "click", onClick, { capture: true });
  listen(document);
  plugin.registerEvent(app.workspace.on("window-open", (_, win) => listen(win.document)));
}

// src/ui/home-block.ts
var import_obsidian9 = require("obsidian");

// src/ui/note-tasks-block.ts
var import_obsidian8 = require("obsidian");

// src/domain/column-widths.ts
var DEFAULT_WIDTHS = [55, 30, 15];
var DEFAULT_WIDTHS_2 = [75, 25];
var MIN_WIDTH = 8;
function resizeColumns(widths, i, delta) {
  const out = [...widths];
  const total = out[i] + out[i + 1];
  const left = Math.min(Math.max(out[i] + delta, MIN_WIDTH), total - MIN_WIDTH);
  out[i] = left;
  out[i + 1] = total - left;
  return out;
}
function normalizeWidths(saved, count) {
  if (!Array.isArray(saved) || saved.length !== count || !saved.every((n) => typeof n === "number" && Number.isFinite(n) && n > 0)) {
    return count === 2 ? [...DEFAULT_WIDTHS_2] : [...DEFAULT_WIDTHS];
  }
  const sum = saved.reduce((a, b) => a + b, 0);
  return sum === 100 ? [...saved] : saved.map((n) => n / sum * 100);
}

// src/ui/column-resize.ts
function resizableColumns(table, colgroup, headers, store) {
  let widths = normalizeWidths(store?.get(), headers.length);
  const cols = headers.map(() => colgroup.createEl("col"));
  const apply = () => cols.forEach((c, i) => c.style.width = `${widths[i]}%`);
  apply();
  headers.forEach((th, i) => {
    if (i === headers.length - 1) return;
    const grip = th.createSpan({ cls: "vh-grip" });
    grip.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      grip.setPointerCapture(e.pointerId);
      const startX = e.clientX;
      const startWidths = widths;
      const tableWidth = table.getBoundingClientRect().width;
      const move = (ev) => {
        widths = resizeColumns(startWidths, i, (ev.clientX - startX) / tableWidth * 100);
        apply();
      };
      const up = () => {
        grip.removeEventListener("pointermove", move);
        grip.removeEventListener("pointerup", up);
        store?.set(widths);
      };
      grip.addEventListener("pointermove", move);
      grip.addEventListener("pointerup", up);
    });
  });
}

// src/ui/note-tasks-block.ts
function renderNoteTasks(app, repo, el, ctx, parent, widths) {
  const heading = el.createDiv();
  void import_obsidian8.MarkdownRenderer.render(app, `## ${NOTE_TASKS.view}`, heading, ctx.sourcePath, parent);
  const body = el.createDiv({ cls: "vh-ntasks" });
  const render = async () => {
    const rows = await repo.loadNoteTasks();
    const today = toYMD(/* @__PURE__ */ new Date());
    body.empty();
    const table = body.createEl("table", { cls: "vh-ntable" });
    const head = table.createTHead().createEl("tr");
    const nameHead = head.createEl("th", { text: "\u30BF\u30B9\u30AF\u540D" });
    head.createEl("th", { cls: "vh-ntable-due", text: "\u671F\u9650" });
    if (!import_obsidian8.Platform.isMobile) {
      table.addClass("vh-resizable");
      const colgroup = table.createEl("colgroup");
      resizableColumns(table, colgroup, [nameHead, head.children[1]], widths);
    }
    const tbody = table.createTBody();
    for (const r of rows) {
      const tr = tbody.createEl("tr");
      const file = app.vault.getAbstractFileByPath(r.filePath);
      const fileName = file instanceof import_obsidian8.TFile ? file.basename : r.filePath;
      const project = file instanceof import_obsidian8.TFile ? projectName(app.metadataCache.getFileCache(file)?.frontmatter?.project) : "";
      const nameCell = tr.createEl("td", { cls: "vh-ntable-title" });
      const box = nameCell.createEl("input", { type: "checkbox", cls: "vh-check" });
      box.addEventListener("change", () => void repo.setNoteTaskDone(r, box.checked));
      const link = nameCell.createEl("a", { cls: "vh-link", text: r.title || "\uFF08\u672C\u6587\u306A\u3057\uFF09" });
      link.addEventListener("click", () => {
        if (file instanceof import_obsidian8.TFile) void app.workspace.getLeaf(false).openFile(file, { eState: { line: r.line } });
      });
      nameCell.createDiv({ cls: "vh-ntable-sub", text: project ? `${fileName} ${project}` : fileName });
      const dueCell = tr.createEl("td", { cls: "vh-ntable-due" });
      if (r.due) {
        dueCell.setText(r.due);
        if (r.due < today) dueCell.addClass("vh-overdue");
      }
    }
  };
  attachLive(app, body, ctx, () => void render());
}

// src/ui/home-block.ts
async function resolveRef(app, ref, sourcePath) {
  const file = app.metadataCache.getFirstLinkpathDest(`${ref.base}.base`, sourcePath);
  if (!file) return { problem: `Base\u300C${ref.base}\u300D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093` };
  try {
    const yaml = (0, import_obsidian9.parseYaml)(await app.vault.cachedRead(file));
    const names = (yaml?.views ?? []).map((v) => v.name);
    if (!ref.view) {
      const first = names.find((n) => !!n);
      return first ? { ref: { base: ref.base, view: first } } : { problem: `Base\u300C${ref.base}\u300D\u306B\u30D3\u30E5\u30FC\u304C\u3042\u308A\u307E\u305B\u3093` };
    }
    if (!names.includes(ref.view)) {
      return { problem: `\u300C${ref.base}\u300D\u306B\u30D3\u30E5\u30FC\u300C${ref.view}\u300D\u304C\u3042\u308A\u307E\u305B\u3093\uFF08\u3042\u308B\u30D3\u30E5\u30FC: ${names.join("\u3001") || "\u306A\u3057"}\uFF09` };
    }
  } catch {
    return { problem: `Base\u300C${ref.base}\u300D\u3092\u8AAD\u3081\u307E\u305B\u3093\u3067\u3057\u305F` };
  }
  return { ref };
}
function renderHomeBlock(app, repo, el, ctx, source = "", widths) {
  const options = parseHomeOptions(source);
  const bar = el.createDiv({ cls: "vh-add-bar" });
  const add = (label, run) => bar.createEl("button", { text: label, cls: "vh-btn" }).addEventListener("click", run);
  add("\uFF0B \u4E88\u5B9A", () => openAddScheduleModal(app, repo));
  add("\uFF0B \u30BF\u30B9\u30AF", () => openAddTaskModal(app, repo));
  add("\uFF0B \u30CE\u30FC\u30C8", () => openAddNoteModal(app, repo));
  add("\uFF0B \u30D7\u30ED\u30B8\u30A7\u30AF\u30C8", () => openAddProjectModal(app, repo));
  const root = el.createDiv({ cls: "vh-root" });
  const child = new import_obsidian9.MarkdownRenderChild(root);
  ctx.addChild(child);
  for (const row of homeLayout(options)) {
    const cols = root.createDiv({ cls: "vh-cols" });
    cols.style.setProperty("--vh-n", String(row.length));
    row.forEach((items, i) => {
      const col = cols.createDiv({ cls: `vh-col ${i === 0 ? "vh-col-left" : "vh-col-right"}` });
      for (const item of items) renderItem(app, repo, col, ctx, child, item, widths);
    });
  }
}
function renderItem(app, repo, col, ctx, child, item, widths) {
  if (item.kind === "calendar") {
    renderCalendarBlock(app, repo, col.createDiv({ cls: "vh-embed" }), ctx, item.parts);
    return;
  }
  const slot = col.createDiv({ cls: "vh-embed" });
  if (item.kind === "error") {
    slot.createDiv({ cls: "vh-error", text: item.text });
    return;
  }
  const ref = item.ref;
  if (ref.base === NOTE_TASKS_BASE) {
    renderNoteTasks(app, repo, slot, ctx, child, widths);
    return;
  }
  if (ref.base === SUB_PROGRESS_BASE) {
    renderSubProgress(app, repo, slot, ctx, child);
    return;
  }
  void (async () => {
    const r = await resolveRef(app, ref, ctx.sourcePath);
    if ("problem" in r) {
      slot.createDiv({ cls: "vh-error", text: r.problem });
      return;
    }
    const md = `## ${r.ref.view}
![[${r.ref.base}.base#${r.ref.view}]]
`;
    await import_obsidian9.MarkdownRenderer.render(app, md, slot, ctx.sourcePath, child);
  })();
}

// src/ui/memo-block.ts
var import_obsidian10 = require("obsidian");

// src/domain/memo.ts
var MEMO = /(^|\s)#memo(?:\/([^\s#]+))?(?=\s|$)/i;
var DONE = /(^|\s)#done(?=\s|$)/i;
var BLOCK_ID = /\s+\^[A-Za-z0-9-]+\s*$/;
var PREFIX = /^\s*(?:>\s*)*(?:(?:[-*+]|\d+[.)])\s+(?:\[.\]\s+)?|#{1,6}\s+)?/;
var all = (re) => new RegExp(re.source, "gi");
function parseMemoLine(line) {
  const memo = MEMO.exec(line);
  if (!memo) return null;
  const text = line.replace(BLOCK_ID, "").replace(PREFIX, "").replace(all(MEMO), "$1").replace(all(DONE), "$1").replace(/\s+/g, " ").trim();
  return { text, category: memo[2] ?? "", done: DONE.test(line) };
}
function setDoneTag(line, done) {
  const id = BLOCK_ID.exec(line)?.[0] ?? "";
  const body = line.slice(0, line.length - id.length).trimEnd();
  if (done) return DONE.test(body) ? line : `${body} #done${id}`;
  return `${body.replace(all(DONE), "").trimEnd()}${id}`;
}
function filterMemos(rows, filter) {
  const want = filter.category?.toLowerCase();
  const query = filter.query?.trim().toLowerCase();
  return rows.filter((r) => {
    if (r.done && !filter.showDone) return false;
    if (query && !r.text.toLowerCase().includes(query)) return false;
    if (want === void 0) return true;
    const has = r.category.toLowerCase();
    return has === want || has.startsWith(`${want}/`);
  });
}
function memoCategories(rows) {
  const seen = /* @__PURE__ */ new Map();
  for (const r of rows) {
    const key = r.category.toLowerCase();
    if (key && !seen.has(key)) seen.set(key, r.category);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, "ja"));
}
function groupMemos(rows) {
  const groups = /* @__PURE__ */ new Map();
  for (const r of rows) {
    const key = r.category.toLowerCase();
    const group = groups.get(key) ?? { category: r.category, rows: [] };
    group.rows.push(r);
    groups.set(key, group);
  }
  return [...groups.values()].sort(
    (a, b) => !a.category || !b.category ? Number(!a.category) - Number(!b.category) : a.category.localeCompare(b.category, "ja")
  );
}
function sortMemos(rows) {
  return [...rows].sort(
    (a, b) => b.date.localeCompare(a.date) || a.filePath.localeCompare(b.filePath) || a.line - b.line
  );
}
function parseMemoOptions(source) {
  const filter = { category: null, showDone: false };
  for (const line of source.split(/\r?\n/)) {
    const m = /^\s*(category|done)\s*:\s*(.*?)\s*$/i.exec(line);
    if (!m) continue;
    if (m[1].toLowerCase() === "done") filter.showDone = m[2].toLowerCase() === "show";
    else filter.category = m[2].replace(/^#?(memo\/)?/i, "") || null;
  }
  return filter;
}

// src/ui/memo-block.ts
var UNSORTED = "\u672A\u5206\u985E";
function renderMemoBlock(app, repo, el, ctx, source, widths) {
  const filter = parseMemoOptions(source);
  const collapsed = /* @__PURE__ */ new Set();
  let rows = [];
  const root = el.createDiv({ cls: "vh-memo" });
  const chips = root.createDiv({ cls: "vh-memo-bar" });
  const tools = root.createDiv({ cls: "vh-memo-tools" });
  const search = tools.createEl("input", { type: "search", cls: "vh-memo-search", placeholder: "\u672C\u6587\u3092\u691C\u7D22" });
  const toggle = tools.createEl("label", { cls: "vh-memo-toggle" });
  const showDone = toggle.createEl("input", { type: "checkbox" });
  showDone.checked = filter.showDone;
  toggle.appendText("\u5B8C\u4E86\u3082\u8868\u793A");
  const list = root.createDiv();
  const drawChips = () => {
    chips.empty();
    const open2 = filter.showDone ? rows : rows.filter((r) => !r.done);
    const categories = memoCategories(open2);
    if (open2.some((r) => !r.category)) categories.push("");
    const selected = filter.category?.toLowerCase();
    if (filter.category !== null && !categories.some((c) => c.toLowerCase() === selected)) {
      categories.push(filter.category);
    }
    for (const category of [null, ...categories]) {
      const count = filterMemos(rows, { ...filter, category }).length;
      const label = category === null ? "\u3059\u3079\u3066" : category || UNSORTED;
      const chip = chips.createEl("button", { cls: "vh-chip", text: `${label} ${count}` });
      if (category?.toLowerCase() === selected && category === null === (filter.category === null)) {
        chip.addClass("vh-on");
      }
      chip.addEventListener("click", () => {
        filter.category = category;
        draw();
      });
    }
  };
  const drawTable = (parent, items) => {
    const phone = import_obsidian10.Platform.isPhone;
    const table = parent.createEl("table", { cls: "vh-mtable" });
    const colgroup = table.createEl("colgroup");
    colgroup.createEl("col", { cls: "vh-mcheck" });
    const head = table.createTHead().createEl("tr");
    head.createEl("th", { cls: "vh-mcheck", text: "\u2713" });
    const names = phone ? ["\u30E1\u30E2"] : ["\u30E1\u30E2", "\u30D5\u30A1\u30A4\u30EB", "\u65E5\u4ED8"];
    const cells = names.map((name) => head.createEl("th", { text: name }));
    if (!phone) resizableColumns(table, colgroup, cells, widths);
    const body = table.createTBody();
    for (const r of items) {
      const tr = body.createEl("tr");
      const box = tr.createEl("td", { cls: "vh-mcheck" }).createEl("input", { type: "checkbox", cls: "vh-check" });
      box.checked = r.done;
      box.addEventListener("change", () => void repo.setMemoDone(r, box.checked));
      const file = app.vault.getAbstractFileByPath(r.filePath);
      const open2 = () => {
        if (file instanceof import_obsidian10.TFile) void app.workspace.getLeaf(false).openFile(file, { eState: { line: r.line } });
      };
      const link = tr.createEl("td").createEl("a", { cls: "vh-link", text: r.text || "\uFF08\u672C\u6587\u306A\u3057\uFF09" });
      if (r.done) link.addClass("vh-done");
      link.addEventListener("click", open2);
      if (phone) continue;
      tr.createEl("td", { text: file instanceof import_obsidian10.TFile ? file.basename : r.filePath });
      tr.createEl("td", { cls: "vh-mdate", text: r.date.slice(5).replace("-", "/") });
    }
  };
  const drawList = () => {
    list.empty();
    const shown = filterMemos(rows, filter);
    if (shown.length === 0) {
      list.createDiv({ cls: "vh-empty", text: "\u30E1\u30E2\u306F\u3042\u308A\u307E\u305B\u3093" });
      return;
    }
    for (const group of groupMemos(shown)) {
      const key = group.category.toLowerCase();
      const section = list.createDiv();
      const title = section.createDiv({ cls: "vh-memo-group" });
      const content = section.createDiv();
      const paint = () => {
        const closed = collapsed.has(key);
        title.setText(`${closed ? "\u25B6" : "\u25BC"} ${group.category || UNSORTED} (${group.rows.length})`);
        content.empty();
        if (!closed) drawTable(content, group.rows);
      };
      title.addEventListener("click", () => {
        if (!collapsed.delete(key)) collapsed.add(key);
        paint();
      });
      paint();
    }
  };
  const draw = () => {
    drawChips();
    drawList();
  };
  search.addEventListener("input", () => {
    filter.query = search.value;
    draw();
  });
  showDone.addEventListener("change", () => {
    filter.showDone = showDone.checked;
    draw();
  });
  attachLive(app, root, ctx, () => {
    void repo.loadMemos().then((loaded) => {
      rows = loaded;
      draw();
    });
  });
}

// src/ui/related-block.ts
var import_obsidian11 = require("obsidian");

// src/domain/related.ts
var DEFAULT_VIEW = "\u540C\u3058\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8";
function defaultBody(view) {
  return [
    "## \u30BF\u30B9\u30AF",
    `![[project-tasks.base#${view}]]`,
    "",
    "## \u4E88\u5B9A",
    `![[project-schedule.base#${view}]]`,
    "",
    "## \u30CE\u30FC\u30C8",
    `![[project-notes.base#${view}]]`
  ].join("\n");
}
function relatedBody(source) {
  const text = source.trim();
  if (!text) return defaultBody(DEFAULT_VIEW);
  const view = /^#([^#\s].*)$/.exec(text);
  return view ? defaultBody(view[1].trim()) : text;
}

// src/ui/related-block.ts
function renderRelatedBlock(app, el, ctx, source) {
  const body = relatedBody(source);
  const file = app.vault.getFileByPath(ctx.sourcePath);
  if (!file) return;
  const child = new import_obsidian11.MarkdownRenderChild(el);
  let shown = "";
  let inner = null;
  const update = () => {
    const project = linkedProject(app.metadataCache.getFileCache(file)?.frontmatter?.project);
    if (project === shown) return;
    shown = project;
    if (inner) child.removeChild(inner);
    inner = null;
    el.empty();
    if (!project) return;
    inner = child.addChild(new import_obsidian11.MarkdownRenderChild(el.createDiv()));
    void import_obsidian11.MarkdownRenderer.render(app, body, inner.containerEl, file.path, inner);
  };
  child.registerEvent(
    app.metadataCache.on("changed", (changed) => {
      if (changed === file) update();
    })
  );
  ctx.addChild(child);
  update();
}

// src/vault/repository.ts
var import_obsidian12 = require("obsidian");

// src/domain/archive.ts
var inFolder = (path, folder) => path.startsWith(`${folder}/`);
function archiveTarget(path, done, doneDate, today) {
  if (!inFolder(path, FOLDERS.tasks)) return null;
  const archived = inFolder(path, FOLDERS.archives);
  if (done && !archived) {
    const year = (doneDate ?? today).slice(0, 4);
    return `${FOLDERS.archives}/${year}`;
  }
  if (!done && archived) return FOLDERS.tasks;
  return null;
}
function projectArchiveTarget(homePath, status, end, today) {
  const project = projectOf(homePath);
  const notesFrom = projectNotesFolder(homePath);
  if (!project || !notesFrom) return null;
  if (status === "done" && !project.archived) {
    const year = (end ?? today).slice(0, 4);
    return {
      home: `${FOLDERS.projectArchives}/${year}/${project.name}.md`,
      notesFrom,
      notesTo: `${FOLDERS.notes}/_Archives/${year}/${project.name}`
    };
  }
  if (status === "active" && project.archived) {
    return {
      home: `${FOLDERS.projects}/${project.name}.md`,
      notesFrom,
      notesTo: `${FOLDERS.notes}/${project.name}`
    };
  }
  return null;
}

// src/domain/rename.ts
function notesFolderMove(oldHomePath, newHomePath) {
  const o = projectOf(oldHomePath);
  const n = projectOf(newHomePath);
  if (!o || !n || o.name === n.name || o.archived !== n.archived) return null;
  const from = projectNotesFolder(oldHomePath);
  const to = projectNotesFolder(newHomePath);
  return from && to ? { from, to } : null;
}
function childRenames(oldName, newName, projectNames) {
  const prefix = `${oldName} - `;
  return projectNames.filter((n) => n.startsWith(prefix) && n.length > prefix.length).map((n) => ({ from: n, to: `${newName} - ${n.slice(prefix.length)}` }));
}
function shortChildName(parent, name) {
  const prefix = `${parent} - `;
  return name.startsWith(prefix) && name.length > prefix.length ? name.slice(prefix.length) : name;
}
function childNotesFolder(parentFolder, parent, name) {
  return `${parentFolder}/${shortChildName(parent, name)}`;
}
function childFolderMove(parentFolder, parent, oldName, newName) {
  const from = childNotesFolder(parentFolder, parent, oldName);
  const to = childNotesFolder(parentFolder, parent, newName);
  return from === to ? null : { from, to };
}

// src/domain/template.ts
function renderTemplate(src, vars) {
  return src.replace(
    /\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g,
    (whole, key) => Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : whole
  );
}

// src/vault/repository.ts
var PROJECT_HOME_BODY = [
  "```vault-add",
  "```",
  "",
  "## \u4E88\u5B9A",
  "![[project-schedule.base]]",
  "",
  "## \u30BF\u30B9\u30AF",
  "![[project-tasks.base]]",
  "",
  "## \u30CE\u30FC\u30C8",
  "![[project-notes.base]]",
  ""
].join("\n");
var DAILY_BODY = ["```vault-day", "```", "", "## \u30E1\u30E2", "", ""].join("\n");
var DEFAULT_BODY = {
  daily: DAILY_BODY,
  project: PROJECT_HOME_BODY,
  task: "",
  schedule: "",
  note: ""
};
var DEFAULT_PROJECT_IMG = "999-System/Attachments/PJ_Logo/none.png";
var Repository = class {
  constructor(app) {
    this.app = app;
    /** プラグインが自分で改名した子のHOME(その改名では、追従の処理をしない)。 */
    this.skipRename = /* @__PURE__ */ new Set();
    this.syncing = /* @__PURE__ */ new Set();
  }
  loadItems() {
    const prefix = `${FOLDERS.items}/`;
    const items = [];
    for (const f of this.app.vault.getMarkdownFiles()) {
      if (!f.path.startsWith(prefix)) continue;
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
      if (!fm) continue;
      const item = parseItem2(f.path, fm);
      if (item) items.push(item);
    }
    return items;
  }
  /** `created` を持つノート(カレンダーのドットと一覧に使う)。 */
  loadNotes() {
    const out = [];
    for (const f of this.app.vault.getMarkdownFiles()) {
      const note = parseNote(f.path, this.app.metadataCache.getFileCache(f)?.frontmatter);
      if (note) out.push(note);
    }
    return out;
  }
  /** デイリーがある日(ファイル名が日付のもの)。 */
  loadDailyDates() {
    const prefix = `${FOLDERS.daily}/`;
    return this.app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(prefix) && parseYMD(f.basename)).map((f) => f.basename);
  }
  /** status が done でないプロジェクト(進行中のフォルダにあるもの)。子は親の後ろに並ぶ。 */
  listProjects() {
    const out = [];
    for (const f of this.app.vault.getMarkdownFiles()) {
      if (!isProjectHome(f.path) || projectOf(f.path)?.archived) continue;
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
      if (fm?.status === "done") continue;
      out.push({ name: f.basename, path: f.path, parent: projectName(fm?.parent) });
    }
    return out.sort(
      (a, b) => choiceLabel(a.name, a.parent).localeCompare(choiceLabel(b.name, b.parent), "ja")
    );
  }
  /** 進行中もアーカイブ済みも含めた、すべてのプロジェクトの親子の情報。 */
  projectInfos() {
    const out = [];
    for (const f of this.app.vault.getMarkdownFiles()) {
      if (!isProjectHome(f.path)) continue;
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
      out.push({
        info: { name: f.basename, parent: projectName(fm?.parent), done: fm?.status === "done" },
        file: f
      });
    }
    return out;
  }
  /** 親に選べるプロジェクトの名前(進行中で、まだ子になっていないもの)。 */
  listParentChoices() {
    return parentChoices(this.projectInfos().map((x) => x.info));
  }
  /** プロジェクトの HOME の親プロジェクトの名前。なければ空。 */
  getParent(path) {
    const f = this.app.vault.getAbstractFileByPath(path);
    if (!(f instanceof import_obsidian12.TFile) || !isProjectHome(path)) return "";
    return projectName(this.app.metadataCache.getFileCache(f)?.frontmatter?.parent);
  }
  /** 進行中のサブプロジェクトの名前。 */
  activeSubprojects(parent) {
    return activeChildren(this.projectInfos().map((x) => x.info), parent);
  }
  /** サブプロジェクト(進行中・完了)の名前。 */
  subprojects(parent) {
    return this.projectInfos().filter((x) => x.info.parent === parent && x.info.name !== parent).map((x) => ({ name: x.info.name, path: x.file.path, done: x.info.done })).sort((a, b) => Number(a.done) - Number(b.done) || a.name.localeCompare(b.name, "ja"));
  }
  progressTasks() {
    return this.loadItems().flatMap(
      (i) => i.kind === "task" ? [{ project: i.project, done: i.done, due: i.due }] : []
    );
  }
  /** 進行中の親ごとの、親と子を合わせた進捗。 */
  familyTotals() {
    return familyTotals(
      this.projectInfos().map((x) => x.info),
      this.progressTasks()
    );
  }
  /** 進行中の親ごとの、子の進捗(未完了・総数・次の期限)。 */
  subProgressRows() {
    const tasks = this.progressTasks();
    return subProgress(
      this.projectInfos().map((x) => x.info),
      tasks,
      toYMD(/* @__PURE__ */ new Date())
    );
  }
  /**
   * 親のHOMEに、進行中の子の数(sub_active)と総数(sub_total)を書く。Baseで列に出すため。
   * 子がいない親からは消す。値が同じなら書かない(書き込みが再び呼び出しを起こすのを止める)。
   */
  async syncSubCounts() {
    const all2 = this.projectInfos();
    const counts = subCounts(all2.map((x) => x.info));
    for (const { info, file } of all2) {
      const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
      const want = counts.get(info.name);
      if (want ? fm?.sub_active === want.active && fm?.sub_total === want.total : fm?.sub_active === void 0 && fm?.sub_total === void 0) {
        continue;
      }
      await this.app.fileManager.processFrontMatter(file, (f) => {
        if (want) {
          f.sub_active = want.active;
          f.sub_total = want.total;
        } else {
          delete f.sub_active;
          delete f.sub_total;
        }
      });
    }
  }
  /** 予定・タスクで直接入力したことのあるラベル。 */
  listLabels() {
    const prefix = `${FOLDERS.items}/`;
    return usedLabels(
      this.app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(prefix)).map((f) => this.app.metadataCache.getFileCache(f)?.frontmatter?.project)
    );
  }
  projectProp(project, label = "") {
    return projectValue(project, label, this.listProjects().map((p) => p.name), this.listLabels());
  }
  async createSchedule(i) {
    const content = await this.templateContent("schedule", {
      title: i.title,
      project: i.project,
      date: i.date,
      start: i.start ?? "",
      end: i.end ?? ""
    });
    const file = await this.createUnique(
      scheduleFolder(i.date),
      scheduleFileName(i.date, i.start, i.title),
      content
    );
    await this.setRequiredProps("schedule", file, (fm) => {
      fm.kind = "schedule";
      fm.title = i.title;
      fm.project = this.projectProp(i.project, i.label);
      fm.date = i.date;
      if (i.start) fm.start = i.start;
      if (i.end) fm.end = i.end;
    });
    return file;
  }
  async createTask(i) {
    const content = await this.templateContent("task", {
      title: i.title,
      project: i.project,
      due: i.due ?? ""
    });
    const file = await this.createUnique(
      FOLDERS.tasks,
      taskFileName(i.title, toYMD(/* @__PURE__ */ new Date())),
      content
    );
    await this.setRequiredProps("task", file, (fm) => {
      fm.kind = "task";
      fm.title = i.title;
      fm.project = this.projectProp(i.project, i.label);
      if (i.due) fm.due = i.due;
      fm.done = false;
    });
    return file;
  }
  /** ノートを置くフォルダ。プロジェクトがあればそのノートのフォルダ、なければ _Inbox。 */
  noteFolder(project) {
    return project ? this.findProjectNotesFolder(project) : FOLDERS.inbox;
  }
  /** 同じ場所に同じ名前のノートがすでにあるか(ノート追加画面の警告に使う)。 */
  noteExists(project, title) {
    const path = (0, import_obsidian12.normalizePath)(`${this.noteFolder(project)}/${noteFileName(title)}`);
    return this.app.vault.getAbstractFileByPath(path) !== null;
  }
  async createNote(i) {
    const created = toYMD(/* @__PURE__ */ new Date());
    const folder = this.noteFolder(i.project);
    const content = await this.templateContent("note", {
      title: i.title,
      project: i.project,
      date: created
    });
    const file = await this.createUnique(folder, noteFileName(i.title), content);
    await this.setRequiredProps("note", file, (fm) => {
      if (i.project) fm.project = projectLink(i.project);
      fm.created = created;
      fm.tasks = true;
    });
    return file;
  }
  /**
   * プロジェクトを作る。HOME は `200-Projects/<名前>.md`、ノートは `400-Notes/<名前>/` に置く。
   * 子(parent あり)の名前は「親 - 子」。
   * `[[名前]]` が別のノートを指さないよう、同じ名前のファイルがあれば作らない(null)。
   */
  async createProject(i) {
    const name = i.parent ? childProjectName(i.parent, i.name) : sanitizeFileName(i.name);
    if (this.app.vault.getMarkdownFiles().some((f) => f.basename === name)) {
      new import_obsidian12.Notice(`\u300C${name}\u300D\u3068\u540C\u3058\u540D\u524D\u306E\u30CE\u30FC\u30C8\u304C\u3059\u3067\u306B\u3042\u308A\u307E\u3059\u3002\u5225\u306E\u540D\u524D\u306B\u3057\u3066\u304F\u3060\u3055\u3044`);
      return null;
    }
    await this.ensureFolder(i.parent ? childNotesFolder(this.findProjectNotesFolder(i.parent), i.parent, name) : `${FOLDERS.notes}/${name}`);
    const content = await this.templateContent("project", {
      title: name,
      name,
      summary: i.summary
    });
    const file = await this.createUnique(FOLDERS.projects, `${name}.md`, content);
    await this.setRequiredProps("project", file, (fm) => {
      fm.name = name;
      fm.status = "active";
      fm.start = toYMD(/* @__PURE__ */ new Date());
      fm.summary = i.summary;
      if (i.parent) fm.parent = projectLink(i.parent);
      if (fm.img === void 0) fm.img = DEFAULT_PROJECT_IMG;
    });
    return file;
  }
  /**
   * プロジェクトのHOMEの名前が変わったら、ノートのフォルダも合わせる。
   * - 単独・親: フォルダを同じ名前に(子のフォルダは中に入っているので一緒に動く)。親なら「旧 - 子」の子のHOMEも「新 - 子」に。
   * - 子: 親のフォルダの中の、短い名前のフォルダを改名する。
   * 行き先に同じ名前があれば、通知して、そこだけ動かさない。
   */
  async followRename(file, oldPath) {
    if (this.skipRename.delete(file.path)) return;
    const o = projectOf(oldPath);
    const n = projectOf(file.path);
    if (!o || !n || o.name === n.name || o.archived !== n.archived) return;
    const parent = this.parentOf(file);
    if (parent) {
      const parentHome = this.findHome(parent);
      const parentFolder = (parentHome && projectNotesFolder(parentHome.path)) ?? `${FOLDERS.notes}/${parent}`;
      const move2 = childFolderMove(parentFolder, parent, o.name, n.name);
      if (move2) await this.moveFolder(move2.from, move2.to);
      return;
    }
    const move = notesFolderMove(oldPath, file.path);
    if (move) await this.moveFolder(move.from, move.to);
    const homes = this.projectInfos().map((x) => x.file);
    for (const c of childRenames(o.name, n.name, homes.map((h) => h.basename))) {
      const child = homes.find((h) => h.basename === c.from);
      if (!child) continue;
      const dir = child.path.slice(0, child.path.lastIndexOf("/"));
      const to = (0, import_obsidian12.normalizePath)(`${dir}/${c.to}.md`);
      if (this.app.vault.getAbstractFileByPath(to) || homes.some((h) => h.basename === c.to)) {
        new import_obsidian12.Notice(`\u30B5\u30D6\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u300C${c.from}\u300D\u3092\u6539\u540D\u3067\u304D\u307E\u305B\u3093\uFF08\u300C${c.to}\u300D\u304C\u3059\u3067\u306B\u3042\u308A\u307E\u3059\uFF09`);
        continue;
      }
      this.skipRename.add(to);
      await this.app.fileManager.renameFile(child, to);
    }
  }
  /** プロジェクトの HOME の status。プロジェクトの HOME でなければ undefined。 */
  getProjectStatus(path) {
    if (!isProjectHome(path)) return void 0;
    const f = this.app.vault.getAbstractFileByPath(path);
    if (!(f instanceof import_obsidian12.TFile)) return void 0;
    const status = this.app.metadataCache.getFileCache(f)?.frontmatter?.status;
    return status === "done" ? "done" : "active";
  }
  /** 完了: status=done と end=今日。再開: status=active と end を消す。 */
  async setProjectStatus(path, status) {
    const f = this.app.vault.getAbstractFileByPath(path);
    if (!(f instanceof import_obsidian12.TFile)) return;
    await this.app.fileManager.processFrontMatter(f, (fm) => {
      fm.status = status;
      if (status === "done") fm.end = toYMD(/* @__PURE__ */ new Date());
      else delete fm.end;
    });
  }
  async openOrCreateDaily(date) {
    const [y, m] = date.split("-");
    const folder = `${FOLDERS.daily}/${y}/${m}`;
    const path = (0, import_obsidian12.normalizePath)(`${folder}/${date}.md`);
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof import_obsidian12.TFile) return existing;
    await this.ensureFolder(folder);
    const content = await this.templateContent("daily", { title: date, date });
    const file = await this.app.vault.create(path, content);
    await this.setRequiredProps("daily", file, (fm) => {
      fm.date = date;
    });
    return file;
  }
  async setTaskDone(file, done) {
    await this.app.fileManager.processFrontMatter(file, (fm) => {
      fm.done = done;
      if (done) fm.doneDate = toYMD(/* @__PURE__ */ new Date());
      else delete fm.doneDate;
    });
  }
  /**
   * タスクの done に合わせて、Tasks と Tasks/_Archives/<年> の間で移す。
   * Bases 側でチェックされた場合にも効くよう、doneDate がなければ補う。
   */
  async syncArchive(file) {
    if (this.syncing.has(file.path)) return;
    const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
    if (!fm || fm.kind !== "task") return;
    this.syncing.add(file.path);
    try {
      const done = fm.done === true;
      const today = toYMD(/* @__PURE__ */ new Date());
      let doneDate = typeof fm.doneDate === "string" && parseYMD(fm.doneDate) ? fm.doneDate : void 0;
      if (done && !doneDate) {
        await this.app.fileManager.processFrontMatter(file, (f) => {
          f.doneDate = today;
        });
        doneDate = today;
      }
      const target = archiveTarget(file.path, done, doneDate, today);
      if (!target) return;
      await this.ensureFolder(target);
      const name = uniqueName(
        file.name,
        (n) => this.app.vault.getAbstractFileByPath((0, import_obsidian12.normalizePath)(`${target}/${n}`)) !== null
      );
      await this.app.fileManager.renameFile(file, (0, import_obsidian12.normalizePath)(`${target}/${name}`));
    } finally {
      this.syncing.delete(file.path);
    }
  }
  /** vault にあるすべてのノートの名前(プロジェクト名の重複を調べるのに使う)。 */
  projectBasenames() {
    return this.app.vault.getMarkdownFiles().map((f) => f.basename);
  }
  /** プロジェクトのノートを置くフォルダ(進行中でもアーカイブ済みでも)。なければ進行中の場所。 */
  findProjectNotesFolder(name) {
    const safe = sanitizeFileName(name);
    const home = this.findHome(safe);
    return (home && this.notesFolderFor(home)) ?? `${FOLDERS.notes}/${safe}`;
  }
  /** 名前のプロジェクトのHOME(進行中・アーカイブ済みとも)。なければ null。 */
  findHome(name) {
    return this.app.vault.getMarkdownFiles().find((f) => isProjectHome(f.path) && f.basename === name) ?? null;
  }
  /** プロジェクトのHOMEの `parent`(自分自身は親にしない)。なければ空。 */
  parentOf(file) {
    const parent = projectName(this.app.metadataCache.getFileCache(file)?.frontmatter?.parent);
    return parent && parent !== file.basename ? parent : "";
  }
  /**
   * ノートのフォルダ。単独のプロジェクトと親は 400-Notes/<名前>(完了後は 400-Notes/_Archives/<年>/<名前>)。
   * 子は、親のノートのフォルダの中の、短い名前のフォルダ(完了しても、親と一緒に動く)。
   */
  notesFolderFor(home) {
    const own = projectNotesFolder(home.path);
    const parent = this.parentOf(home);
    if (!own || !parent) return own;
    const parentHome = this.findHome(parent);
    const parentFolder = (parentHome && projectNotesFolder(parentHome.path)) ?? `${FOLDERS.notes}/${parent}`;
    return childNotesFolder(parentFolder, parent, home.basename);
  }
  /** フォルダを動かす。行き先に同じ名前があれば通知して動かさない。 */
  async moveFolder(from, to) {
    const folder = this.app.vault.getAbstractFileByPath(from);
    if (!(folder instanceof import_obsidian12.TFolder)) return;
    if (this.app.vault.getAbstractFileByPath(to)) {
      new import_obsidian12.Notice(`\u30CE\u30FC\u30C8\u306E\u30D5\u30A9\u30EB\u30C0\u3092\u52D5\u304B\u305B\u307E\u305B\u3093\uFF08\u300C${to}\u300D\u304C\u3059\u3067\u306B\u3042\u308A\u307E\u3059\uFF09`);
      return;
    }
    await this.ensureFolder(to.split("/").slice(0, -1).join("/"));
    await this.app.fileManager.renameFile(folder, (0, import_obsidian12.normalizePath)(to));
  }
  /**
   * プロジェクトの status に合わせて、HOME を 200-Projects と 200-Projects/_Archives/<終了年> の間で、
   * ノートのフォルダを 400-Notes と 400-Notes/_Archives/<終了年> の間で移す。手で status を変えた場合にも効く。
   */
  async syncProjectArchive(file) {
    if (!isProjectHome(file.path)) return;
    if (this.syncing.has(file.path)) return;
    const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
    if (!fm || fm.status !== "active" && fm.status !== "done") return;
    this.syncing.add(file.path);
    try {
      const status = fm.status;
      const today = toYMD(/* @__PURE__ */ new Date());
      let end = typeof fm.end === "string" && parseYMD(fm.end) ? fm.end : void 0;
      if (status === "done" && !end) {
        await this.app.fileManager.processFrontMatter(file, (f) => {
          f.end = today;
        });
        end = today;
      }
      const target = projectArchiveTarget(file.path, status, end, today);
      if (!target) return;
      const exists = (path) => this.app.vault.getAbstractFileByPath((0, import_obsidian12.normalizePath)(path)) !== null;
      const notes = this.parentOf(file) ? null : this.app.vault.getAbstractFileByPath((0, import_obsidian12.normalizePath)(target.notesFrom));
      if (exists(target.home) || notes && exists(target.notesTo)) {
        new import_obsidian12.Notice(`\u79FB\u52D5\u5148\u306B\u540C\u3058\u540D\u524D\u304C\u3042\u308A\u307E\u3059: ${exists(target.home) ? target.home : target.notesTo}`);
        return;
      }
      await this.ensureFolder(target.home.split("/").slice(0, -1).join("/"));
      await this.app.fileManager.renameFile(file, (0, import_obsidian12.normalizePath)(target.home));
      if (notes) {
        await this.ensureFolder(target.notesTo.split("/").slice(0, -1).join("/"));
        await this.app.fileManager.renameFile(notes, (0, import_obsidian12.normalizePath)(target.notesTo));
      }
    } finally {
      this.syncing.delete(file.path);
    }
  }
  /** 起動時に、すべてのタスクとプロジェクトを整える。 */
  async syncAllArchives() {
    for (const f of this.app.vault.getMarkdownFiles()) {
      if (f.path.startsWith(`${FOLDERS.tasks}/`)) await this.syncArchive(f);
      else await this.syncProjectArchive(f);
    }
  }
  /**
   * ノート(デイリー・プロジェクト・ノート・予定とタスクのファイル)の中の未完了チェックボックスを集める。
   * 設計メモ(400-Notes/Vault-Design)と、完了したタスクの置き場(Tasks/_Archives)は対象外。
   */
  async loadNoteTasks() {
    const roots = [FOLDERS.daily, FOLDERS.projects, FOLDERS.items, "400-Notes"].map((r) => `${r}/`);
    const skips = ["400-Notes/Vault-Design/", `${FOLDERS.archives}/`];
    const rows = [];
    for (const f of this.app.vault.getMarkdownFiles()) {
      if (!roots.some((r) => f.path.startsWith(r)) || skips.some((k) => f.path.startsWith(k))) continue;
      const cache = this.app.metadataCache.getFileCache(f);
      if (!tasksEnabled(cache?.frontmatter)) continue;
      const items = (cache?.listItems ?? []).filter((li) => li.task !== void 0);
      if (items.length === 0) continue;
      const lines = (await this.app.vault.cachedRead(f)).split(/\r?\n/);
      for (const li of items) {
        const line = li.position.start.line;
        const parsed = parseTaskLine(lines[line] ?? "");
        if (parsed) rows.push({ ...parsed, filePath: f.path, line });
      }
    }
    return sortNoteTasks(rows);
  }
  /**
   * `#memo` の行を集める。対象フォルダはノート内のタスクと同じものと、000-HOME。
   * タグはメタデータから拾うので、コードブロックの中は含まれない。
   */
  async loadMemos() {
    const roots = ["000-HOME", FOLDERS.daily, FOLDERS.projects, FOLDERS.items, "400-Notes"].map((r) => `${r}/`);
    const rows = [];
    for (const f of this.app.vault.getMarkdownFiles()) {
      if (!roots.some((r) => f.path.startsWith(r)) || f.path.startsWith("400-Notes/Vault-Design/")) continue;
      const tagged = (this.app.metadataCache.getFileCache(f)?.tags ?? []).filter(
        (t) => /^#memo(\/|$)/i.test(t.tag)
      );
      if (tagged.length === 0) continue;
      const lines = (await this.app.vault.cachedRead(f)).split(/\r?\n/);
      const date = parseYMD(f.basename) ? f.basename : toYMD(new Date(f.stat.ctime));
      for (const line of new Set(tagged.map((t) => t.position.start.line))) {
        const raw = lines[line] ?? "";
        const memo = parseMemoLine(raw);
        if (memo) rows.push({ ...memo, raw, filePath: f.path, line, date });
      }
    }
    return sortMemos(rows);
  }
  /** メモの行末の `#done` を付け外しする。行がずれていたら、同じ内容の行を探す。 */
  async setMemoDone(row, done) {
    const f = this.app.vault.getAbstractFileByPath(row.filePath);
    if (!(f instanceof import_obsidian12.TFile)) return;
    let ok = false;
    await this.app.vault.process(f, (data) => {
      const eol = data.includes("\r\n") ? "\r\n" : "\n";
      const lines = data.split(/\r?\n/);
      const at = lines[row.line] === row.raw ? row.line : lines.indexOf(row.raw);
      if (at < 0) return data;
      lines[at] = setDoneTag(lines[at], done);
      ok = true;
      return lines.join(eol);
    });
    if (!ok) new import_obsidian12.Notice("\u30E1\u30E2\u306E\u884C\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u30CE\u30FC\u30C8\u3092\u958B\u3044\u3066\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  /** ノートの該当行のチェックを書き換える。行がずれていたら、題で探し直す。 */
  async setNoteTaskDone(row, done) {
    const f = this.app.vault.getAbstractFileByPath(row.filePath);
    if (!(f instanceof import_obsidian12.TFile)) return;
    let ok = false;
    await this.app.vault.process(f, (data) => {
      const eol = data.includes("\r\n") ? "\r\n" : "\n";
      const lines = data.split(/\r?\n/);
      const matches = (i) => {
        const p = parseTaskLine(lines[i] ?? "");
        return !!p && !p.done && p.title === row.title && p.due === row.due;
      };
      let at = matches(row.line) ? row.line : lines.findIndex((_, i) => matches(i));
      if (at < 0) return data;
      lines[at] = setLineDone(lines[at], done);
      ok = true;
      return lines.join(eol);
    });
    if (!ok) new import_obsidian12.Notice("\u30CE\u30FC\u30C8\u306E\u884C\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002\u30CE\u30FC\u30C8\u304C\u66F8\u304D\u63DB\u308F\u3063\u305F\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059");
  }
  /**
   * テンプレート(999-System/Templates)を読み、`{{key}}` を置き換えた本文を返す。
   * ファイルがなければ既定の本文。
   */
  async templateContent(kind, vars) {
    const path = (0, import_obsidian12.normalizePath)(`${FOLDERS.templates}/${TEMPLATE_FILES[kind]}`);
    const f = this.app.vault.getAbstractFileByPath(path);
    const src = f instanceof import_obsidian12.TFile ? await this.app.vault.cachedRead(f) : DEFAULT_BODY[kind];
    return renderTemplate(src, { today: toYMD(/* @__PURE__ */ new Date()), ...vars });
  }
  /**
   * 検索に必要なプロパティを必ず付ける。テンプレートのプロパティが壊れていて
   * 読めなければ、既定の本文に戻して付け直す。
   */
  async setRequiredProps(kind, file, apply) {
    try {
      await this.app.fileManager.processFrontMatter(file, apply);
    } catch {
      new import_obsidian12.Notice(`\u30C6\u30F3\u30D7\u30EC\u30FC\u30C8 ${TEMPLATE_FILES[kind]} \u306E\u30D7\u30ED\u30D1\u30C6\u30A3\u3092\u8AAD\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u65E2\u5B9A\u306E\u672C\u6587\u3067\u4F5C\u308A\u307E\u3059`);
      await this.app.vault.modify(file, DEFAULT_BODY[kind]);
      await this.app.fileManager.processFrontMatter(file, apply);
    }
  }
  /** 足りないテンプレートを、既定の内容で書き出す(あるものは触らない)。 */
  async ensureTemplates() {
    await this.ensureFolder(FOLDERS.templates);
    for (const kind of Object.keys(TEMPLATE_FILES)) {
      const path = (0, import_obsidian12.normalizePath)(`${FOLDERS.templates}/${TEMPLATE_FILES[kind]}`);
      if (!this.app.vault.getAbstractFileByPath(path)) {
        await this.app.vault.create(path, DEFAULT_BODY[kind]);
      }
    }
  }
  /** そのデイリーがすでにあれば返す(作らない)。 */
  findDaily(date) {
    const [y, m] = date.split("-");
    const f = this.app.vault.getAbstractFileByPath(
      (0, import_obsidian12.normalizePath)(`${FOLDERS.daily}/${y}/${m}/${date}.md`)
    );
    return f instanceof import_obsidian12.TFile ? f : null;
  }
  async createUnique(folder, fileName, body) {
    await this.ensureFolder(folder);
    const name = uniqueName(
      fileName,
      (n) => this.app.vault.getAbstractFileByPath((0, import_obsidian12.normalizePath)(`${folder}/${n}`)) !== null
    );
    return this.app.vault.create((0, import_obsidian12.normalizePath)(`${folder}/${name}`), body);
  }
  async ensureFolder(path) {
    const parts = (0, import_obsidian12.normalizePath)(path).split("/");
    let current = "";
    for (const p of parts) {
      current = current ? `${current}/${p}` : p;
      if (!this.app.vault.getAbstractFileByPath(current)) {
        await this.app.vault.createFolder(current);
      }
    }
  }
};

// src/main.ts
var VaultHomePlugin = class extends import_obsidian13.Plugin {
  constructor() {
    super(...arguments);
    this.settings = {};
  }
  async onload() {
    this.settings = await this.loadData() ?? {};
    this.repo = new Repository(this.app);
    const memoWidths = {
      get: () => this.settings.memoWidths,
      set: (w) => {
        this.settings.memoWidths = w;
        void this.saveData(this.settings);
      }
    };
    registerCheckboxCycle(this);
    const noteTaskWidths = {
      get: () => this.settings.noteTaskWidths,
      set: (w) => {
        this.settings.noteTaskWidths = w;
        void this.saveData(this.settings);
      }
    };
    this.addCommand({
      id: "add-schedule",
      name: "\u4E88\u5B9A\u3092\u8FFD\u52A0",
      callback: () => openAddScheduleModal(this.app, this.repo)
    });
    this.addCommand({
      id: "add-task",
      name: "\u30BF\u30B9\u30AF\u3092\u8FFD\u52A0",
      callback: () => openAddTaskModal(this.app, this.repo)
    });
    this.addCommand({
      id: "add-note",
      name: "\u30CE\u30FC\u30C8\u3092\u8FFD\u52A0",
      callback: () => openAddNoteModal(this.app, this.repo)
    });
    this.addCommand({
      id: "add-project",
      name: "\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3092\u8FFD\u52A0",
      callback: () => openAddProjectModal(this.app, this.repo)
    });
    this.addCommand({
      id: "open-today-daily",
      name: "\u4ECA\u65E5\u306E\u30C7\u30A4\u30EA\u30FC\u3092\u958B\u304F\uFF08\u306A\u3051\u308C\u3070\u4F5C\u308B\uFF09",
      callback: async () => {
        const file = await this.repo.openOrCreateDaily(toYMD(/* @__PURE__ */ new Date()));
        await this.app.workspace.getLeaf(false).openFile(file);
      }
    });
    let subTimer;
    const scheduleSubCounts = () => {
      window.clearTimeout(subTimer);
      subTimer = window.setTimeout(() => void this.repo.syncSubCounts(), 600);
    };
    this.register(() => window.clearTimeout(subTimer));
    const inProjects = (path) => path.startsWith(`${FOLDERS.projects}/`);
    this.registerEvent(
      this.app.metadataCache.on("changed", (file) => {
        void this.repo.syncArchive(file);
        void this.repo.syncProjectArchive(file);
        if (isProjectHome(file.path)) scheduleSubCounts();
      })
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        if (inProjects(file.path) || inProjects(oldPath)) scheduleSubCounts();
        if (file instanceof import_obsidian13.TFile) void this.repo.followRename(file, oldPath);
      })
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        if (inProjects(file.path)) scheduleSubCounts();
      })
    );
    this.app.workspace.onLayoutReady(() => {
      void this.repo.ensureTemplates();
      void this.repo.syncAllArchives().then(scheduleSubCounts);
    });
    this.registerMarkdownCodeBlockProcessor(
      "vault-add",
      (_src, el, ctx) => renderAddBlock(this.app, this.repo, el, ctx)
    );
    this.registerMarkdownCodeBlockProcessor(
      "vault-home",
      (src, el, ctx) => renderHomeBlock(this.app, this.repo, el, ctx, src, noteTaskWidths)
    );
    this.registerMarkdownCodeBlockProcessor(
      "vault-calendar",
      (_src, el, ctx) => renderCalendarBlock(this.app, this.repo, el, ctx)
    );
    this.registerMarkdownCodeBlockProcessor(
      "vault-memo",
      (src, el, ctx) => renderMemoBlock(this.app, this.repo, el, ctx, src, memoWidths)
    );
    this.registerMarkdownCodeBlockProcessor(
      "vault-day",
      (_src, el, ctx) => renderDayBlock(this.app, this.repo, el, ctx)
    );
    this.registerMarkdownCodeBlockProcessor(
      "vault-related",
      (src, el, ctx) => renderRelatedBlock(this.app, el, ctx, src)
    );
  }
};
