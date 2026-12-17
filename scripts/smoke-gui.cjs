const fs = require("fs")
const code = fs.readFileSync("gui/init.js", "utf8")
const log = []
const node = (type) => (...a) => ({ type, a })
const ui = new Proxy({}, { get: (_, k) => (...a) => ({ k, a }) })
const plugin = { defineWindow: (fn) => fn }
const req = (n) => (n === "@opencode/plugin" ? plugin : n === "@opencode/ui" ? ui : (() => { throw new Error(n) })())
const mod = { exports: {} }
new Function("require", "module", "exports", code)(req, mod, mod.exports)
let stored = { commands: ["review", "plan", "ghost"] }
let composer = ""
const resources = {}
const svc = {
  Store: { Value: (n, d) => ({ Get: () => stored, Set: (v) => (stored = v), Version: () => 1 }) },
  Server: {
    EncodeUri: encodeURIComponent,
    Invalidate() {},
    Resource: (path, v) => (log.push(path), { status: "ready", generation: 1, json: { data: [{ name: "review", description: "R" }, { name: "plan" }, { name: "zeta" }] } }),
  },
  Composer: { Text: () => composer, SetText: (t) => (composer = t), InsertText: (t) => (composer += t), Focus: () => log.push("focus"), Directory: () => "C:\\dev\\x" },
  Dialog: { Open: (id, d) => log.push(["dialog", id, d]), Close() {} },
  Popover: { Close: () => log.push("popclose") },
  Toast: { Info: (m) => log.push(["toast", m]) },
  I18n: { Locale: () => ({ tag: "pt-BR" }) },
}
const added = {}
const ctx = {
  GetService: (n) => svc[n],
  CreateEditor: () => ({ Text: () => "", Version: () => 0 }),
  AddComposerPill: (s) => (added.pill = s),
  AddDialog: (s) => (added.dialog = s),
  AddCommand: (s) => (added.cmd = s),
}
mod.exports(ctx)
const view = { Memo: (k, v, b) => b() }
console.log("show:", JSON.stringify(added.pill.show({ sessionId: "s", directory: "C:\\dev\\x" })))
const menu = added.pill.renderMenu(view, { sessionId: "s", directory: "C:\\dev\\x" })
const rows = menu.a[1]
console.log("menu rows:", rows.map((r) => ((r.a[0] && (r.a[0].text ?? r.a[0])) || r.k) ).join(" | "))
console.log("path:", log[0])
const fav = rows.find((r) => r.a[0] && r.a[0].key === "fav:review")
fav.a[0].onPress()
console.log("composer after click:", JSON.stringify(composer))
composer = "olá"; rows.find((r) => r.a[0] && r.a[0].key === "fav:plan").a[0].onPress()
console.log("composer with draft:", JSON.stringify(composer))
const dlg = added.dialog.render(view, { data: { directory: "C:\\dev\\x" } })
const dlgKids = dlg.a[1]
const list = dlgKids.find((c) => c.a[0] && c.a[0].key === "list")
console.log("dialog list:", list.a[1].map((r) => r.a[0].key || r.a[0]).join(", "))
list.a[1].find((r) => r.a[0].key === "opt:zeta").a[0].onChange({ checked: true })
console.log("stored after check:", JSON.stringify(stored))
added.cmd.run(); console.log("cmd slash:", added.cmd.slash.name, "log:", JSON.stringify(log.slice(-1)))
