// src/logic.ts
function normalizeText(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}
function normalizeCommandName(value) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/^\/+/, "").trim();
}
function commandSlash(name) {
  const clean = normalizeCommandName(name);
  return clean ? `/${clean}` : "";
}
function parseFavoriteNames(values) {
  if (!Array.isArray(values)) return [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const value of values) {
    const name = normalizeCommandName(value);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    out.push(name);
  }
  return out;
}
function isFavorite(saved, name) {
  const clean = normalizeCommandName(name);
  return !!clean && parseFavoriteNames(saved).includes(clean);
}
function setFavorite(saved, name, enabled) {
  const clean = normalizeCommandName(name);
  const current = parseFavoriteNames(saved);
  if (!clean) return current;
  const exists = current.includes(clean);
  if (enabled) return exists ? current : [...current, clean];
  return exists ? current.filter((item) => item !== clean) : current;
}
function compareNames(a, b) {
  const byLocale = a.localeCompare(b, "pt-BR", { sensitivity: "base" });
  if (byLocale !== 0) return byLocale;
  return a < b ? -1 : a > b ? 1 : 0;
}
function sortCommands(commands) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const raw of commands) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw;
    const name = normalizeCommandName(item.name);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    const description = typeof item.description === "string" ? item.description.trim() : "";
    out.push(description ? { name, description } : { name });
  }
  return out.sort((a, b) => compareNames(a.name, b.name));
}
function visibleFavorites(saved, available) {
  const catalog = /* @__PURE__ */ new Map();
  for (const command of sortCommands(available)) catalog.set(command.name, command);
  const out = [];
  for (const name of parseFavoriteNames(saved)) {
    const command = catalog.get(name);
    if (command) out.push(command);
  }
  return out;
}
function missingFavorites(saved, available) {
  const present = new Set(sortCommands(available).map((command) => command.name));
  return parseFavoriteNames(saved).filter((name) => !present.has(name)).sort(compareNames);
}
function filterCommands(commands, query) {
  const tokens = normalizeText(query != null ? query : "").split(/\s+/).map((token) => token.replace(/^\/+/, "")).filter(Boolean);
  if (tokens.length === 0) return [...commands];
  return commands.filter((command) => {
    var _a;
    const haystack = normalizeText(`/${command.name} ${(_a = command.description) != null ? _a : ""}`);
    return tokens.every((token) => haystack.includes(token));
  });
}
function filterManagerCommands(commands, saved, query, onlyFavorites) {
  const searched = filterCommands(commands, query);
  if (!onlyFavorites) return searched;
  const favorites = new Set(parseFavoriteNames(saved));
  return searched.filter((command) => favorites.has(command.name));
}
function composeFavoriteText(text, name) {
  const clean = normalizeCommandName(name);
  if (!clean) return text;
  const base = `/${clean}`;
  const existing = (text != null ? text : "").trim();
  if (existing === "" || existing === base) return `${base} `;
  if (existing.startsWith(base) && /\s/.test(existing.charAt(base.length))) return existing;
  return `${base} ${existing}`;
}

// src/i18n.ts
var pt = {
  "favorites.pill.label": "Favoritos",
  "favorites.pill.title": "Comandos favoritos",
  "favorites.manage": "Gerenciar favoritos",
  "favorites.command.title": "Gerenciar favoritos",
  "favorites.command.description": "Escolhe os comandos que aparecem na p\xEDlula Favoritos",
  "favorites.command.keywords": "favoritos comandos atalhos gerenciar favorites commands",
  "favorites.noSession": "Abra uma sess\xE3o para gerenciar os favoritos.",
  "favorites.menu.heading": "Favoritos",
  "favorites.menu.empty": "Nenhum comando favorito nesta pasta.",
  "favorites.menu.loading": "Carregando comandos\u2026",
  "favorites.menu.error": "N\xE3o foi poss\xEDvel carregar os comandos desta pasta.",
  "favorites.menu.retry": "Tentar de novo",
  "favorites.menu.fill": "Preencher /{name} no campo de texto",
  "favorites.manager.title": "Gerenciar favoritos",
  "favorites.manager.description": "Marque os comandos que devem aparecer na p\xEDlula Favoritos nesta pasta. As altera\xE7\xF5es s\xE3o salvas automaticamente.",
  "favorites.manager.search.label": "Buscar comandos",
  "favorites.manager.search.placeholder": "Buscar comando\u2026",
  "favorites.manager.loading": "Carregando comandos\u2026",
  "favorites.manager.error": "N\xE3o foi poss\xEDvel carregar os comandos desta pasta.",
  "favorites.manager.retry": "Tentar de novo",
  "favorites.manager.empty": "Nenhum comando encontrado nesta pasta.",
  "favorites.manager.noResults": "Nenhum comando corresponde \xE0 busca.",
  "favorites.manager.noFavorites": "Nenhum comando favorito salvo.",
  "favorites.manager.filter": "S\xF3 favoritos ({count})",
  "favorites.manager.stale.title": "Salvos fora desta pasta",
  "favorites.manager.stale.description": "Continuam salvos, mas n\xE3o aparecem no menu desta pasta.",
  "favorites.manager.count": "{count} favorito(s) salvo(s)",
  "favorites.manager.close": "Fechar"
};
var en = {
  "favorites.pill.label": "Favorites",
  "favorites.pill.title": "Favorite commands",
  "favorites.manage": "Manage favorites",
  "favorites.command.title": "Manage favorites",
  "favorites.command.description": "Choose the commands shown in the Favorites pill",
  "favorites.command.keywords": "favorites favourite commands shortcuts manage",
  "favorites.noSession": "Open a session to manage favorites.",
  "favorites.menu.heading": "Favorites",
  "favorites.menu.empty": "No favorite commands in this folder.",
  "favorites.menu.loading": "Loading commands\u2026",
  "favorites.menu.error": "Could not load the commands for this folder.",
  "favorites.menu.retry": "Try again",
  "favorites.menu.fill": "Fill /{name} into the composer",
  "favorites.manager.title": "Manage favorites",
  "favorites.manager.description": "Check the commands that should appear in the Favorites pill in this folder. Changes are saved automatically.",
  "favorites.manager.search.label": "Search commands",
  "favorites.manager.search.placeholder": "Search command\u2026",
  "favorites.manager.loading": "Loading commands\u2026",
  "favorites.manager.error": "Could not load the commands for this folder.",
  "favorites.manager.retry": "Try again",
  "favorites.manager.empty": "No commands found in this folder.",
  "favorites.manager.noResults": "No command matches the search.",
  "favorites.manager.noFavorites": "No saved favorite commands.",
  "favorites.manager.filter": "Favorites only ({count})",
  "favorites.manager.stale.title": "Saved outside this folder",
  "favorites.manager.stale.description": "They stay saved but do not appear in this folder's menu.",
  "favorites.manager.count": "{count} saved favorite(s)",
  "favorites.manager.close": "Close"
};

// src/psy/helpers.ts
function commandsPath(directory, encode) {
  return directory ? `/api/command?location%5Bdirectory%5D=${encode(directory)}` : "/api/command";
}
function commandsOf(json) {
  const list = Array.isArray(json) ? json : Array.isArray(json == null ? void 0 : json.data) ? json.data : [];
  return sortCommands(list);
}

// src/psy/init.ts
var plugin = require("@opencode/plugin");
var ui = require("@opencode/ui");
var tables = { "pt-br": pt, pt, en };
module.exports = plugin.defineWindow((ctx) => {
  const Store = ctx.GetService("Store");
  const Server = ctx.GetService("Server");
  const Composer = ctx.GetService("Composer");
  const Dialog = ctx.GetService("Dialog");
  const Popover = ctx.GetService("Popover");
  const Toast = ctx.GetService("Toast");
  const I18n = ctx.GetService("I18n");
  const favorites = Store.Value("favorites", { commands: [] });
  const search = ctx.CreateEditor("");
  let onlyFavorites = false;
  const tick = ctx.CreateSignal();
  let refresh = 0;
  const t = (key, args) => {
    var _a, _b, _c, _d, _e;
    let tag = "en";
    try {
      tag = String(((_a = I18n.Locale()) == null ? void 0 : _a.tag) || "en").toLowerCase();
    } catch {
    }
    const table = (_c = (_b = tables[tag]) != null ? _b : tables[tag.split("-")[0]]) != null ? _c : en;
    let text = (_e = (_d = table[key]) != null ? _d : en[key]) != null ? _e : key;
    for (const name of Object.keys(args != null ? args : {})) text = text.split(`{${name}}`).join(String(args[name]));
    return text;
  };
  const saved = () => {
    var _a;
    return parseFavoriteNames((_a = favorites.Get()) == null ? void 0 : _a.commands);
  };
  const read = (directory) => {
    const path = commandsPath(directory, (text) => Server.EncodeUri(text));
    const resource = Server.Resource(path, refresh);
    return {
      status: resource.status,
      error: resource.error,
      generation: Number(resource.generation) || 0,
      commands: resource.status === "ready" ? commandsOf(resource.json) : []
    };
  };
  const retry = () => {
    refresh += 1;
    Server.Invalidate("/api/command");
  };
  const toggle = (name, enabled) => {
    favorites.Set({ commands: setFavorite(saved(), name, enabled) });
  };
  const fill = (name) => {
    const current = Composer.Text();
    if (current === "") Composer.InsertText(composeFavoriteText("", name));
    else Composer.SetText(composeFavoriteText(current, name));
    Composer.Focus();
  };
  const openManager = (directory) => {
    if (!directory) {
      Toast.Info(t("favorites.noSession"));
      return;
    }
    Dialog.Open("manage-favorites", { directory });
  };
  const note = (text) => ui.text(text, { color: "text-weak", size: 12 }, { key: `note:${text}` });
  const menuBody = (directory, view) => {
    const catalog = read(directory);
    const version = `${favorites.Version()}|${catalog.generation}|${catalog.status}|${refresh}`;
    return view.Memo(`menu:${directory != null ? directory : ""}`, version, () => {
      const rows = [ui.text(t("favorites.menu.heading"), { weight: 600, size: 12, color: "text-weak" }, { pad: 6 })];
      const visible = visibleFavorites(saved(), catalog.commands);
      for (const command of visible) {
        rows.push(
          ui.row({
            key: `fav:${command.name}`,
            gap: 8,
            align: "center",
            justify: "start",
            px: 8,
            py: 6,
            radius: 6,
            w: "full",
            onPress: () => {
              fill(command.name);
              Popover.Close();
              Composer.Focus();
            }
          }, [ui.icon("prompt", { size: 14 }), ui.text(commandSlash(command.name), { size: 13 })])
        );
      }
      if (catalog.status === "error") {
        rows.push(note(t("favorites.menu.error")));
        rows.push(ui.button({ key: "retry", text: t("favorites.menu.retry"), variant: "ghost", onPress: retry }));
      } else if (catalog.status !== "ready") {
        rows.push(note(t("favorites.menu.loading")));
      } else if (visible.length === 0) {
        rows.push(note(t("favorites.menu.empty")));
      }
      rows.push(ui.divider());
      rows.push(
        ui.row({
          key: "manage",
          gap: 8,
          align: "center",
          justify: "start",
          px: 8,
          py: 6,
          radius: 6,
          w: "full",
          onPress: () => {
            Popover.Close();
            openManager(directory);
          }
        }, [ui.icon("sliders", { size: 14 }), ui.text(t("favorites.manage"), { size: 13 })])
      );
      return ui.col({ gap: 2, pad: 4 }, rows);
    });
  };
  ctx.AddComposerPill({
    id: "favorites",
    order: 0,
    show: () => ({ label: t("favorites.pill.label"), title: t("favorites.pill.title"), icon: "pin" }),
    renderMenu: (view, props) => menuBody(props == null ? void 0 : props.directory, view)
  });
  const optionRow = (command, checked) => ui.row({ key: `opt:${command.name}`, gap: 10, align: "start", py: 6, w: "full" }, [
    ui.checkbox({ key: `chk:${command.name}`, checked, onChange: (event) => toggle(command.name, !!event.checked) }),
    ui.col({ gap: 2, grow: 1, minW: 0 }, [
      ui.rich([{ text: commandSlash(command.name), mono: true, bold: true }], { size: 12 }),
      command.description ? ui.text(command.description, { size: 11, color: "text-weak", truncate: true }) : null
    ].filter(Boolean))
  ]);
  ctx.AddDialog({
    id: "manage-favorites",
    title: t("favorites.manager.title"),
    size: "large",
    render: (view, props) => {
      var _a;
      const directory = (_a = props == null ? void 0 : props.data) == null ? void 0 : _a.directory;
      const catalog = read(directory);
      const version = [
        favorites.Version(),
        search.Version(),
        catalog.generation,
        catalog.status,
        refresh,
        onlyFavorites,
        tick.Version()
      ].join("|");
      return view.Memo(`manager:${directory != null ? directory : ""}`, version, () => {
        const query = search.Text();
        const list = saved();
        const children = [
          ui.text(t("favorites.manager.title"), { key: "mtitle", weight: 600, size: 15 }),
          ui.text(t("favorites.manager.description"), { color: "text-weak", size: 12, wrap: true }),
          ui.row({ gap: 12, align: "center" }, [
            ui.box({ grow: 1, minW: 0 }, [
              ui.field({ key: "search", editor: search, placeholder: t("favorites.manager.search.placeholder"), clearable: true })
            ]),
            ui.checkbox({
              key: "only",
              text: t("favorites.manager.filter", { count: list.length }),
              checked: onlyFavorites,
              onChange: (event) => {
                onlyFavorites = !!event.checked;
                tick.Fire();
              }
            })
          ])
        ];
        if (catalog.status === "error") {
          children.push(note(t("favorites.manager.error")));
          if (catalog.error) children.push(note(catalog.error));
          children.push(ui.button({ key: "retry", text: t("favorites.manager.retry"), onPress: retry }));
        } else if (catalog.status !== "ready") {
          children.push(note(t("favorites.manager.loading")));
        } else {
          const filtered = filterManagerCommands(catalog.commands, list, query, onlyFavorites);
          const stale = onlyFavorites && list.length === 0 ? [] : filterCommands(missingFavorites(list, catalog.commands).map((name) => ({ name })), query);
          if (catalog.commands.length === 0) children.push(note(t("favorites.manager.empty")));
          else if (filtered.length === 0 && stale.length === 0)
            children.push(note(onlyFavorites && list.length === 0 ? t("favorites.manager.noFavorites") : t("favorites.manager.noResults")));
          const rows = filtered.map((command) => optionRow(command, isFavorite(list, command.name)));
          if (stale.length > 0) {
            rows.push(ui.text(t("favorites.manager.stale.title"), { weight: 600, size: 12 }, { pad: 6 }));
            rows.push(note(t("favorites.manager.stale.description")));
            for (const command of stale) rows.push(optionRow(command, isFavorite(list, command.name)));
          }
          children.push(ui.col({ key: "list", gap: 2, scrollY: true, h: 420, w: "full" }, rows));
        }
        children.push(
          ui.row({ gap: 8, align: "center", justify: "between" }, [
            ui.text(t("favorites.manager.count", { count: list.length }), { color: "text-weak", size: 12 }),
            ui.button({ key: "close", text: t("favorites.manager.close"), variant: "contrast", onPress: () => Dialog.Close() })
          ])
        );
        return ui.col({ gap: 8, pad: 12 }, children);
      });
    }
  });
  ctx.AddCommand({
    id: "manage-favorites",
    title: t("favorites.command.title"),
    description: t("favorites.command.description"),
    keywords: t("favorites.command.keywords"),
    featured: true,
    slash: { name: "favorites" },
    run: () => openManager(Composer.Directory())
  });
});
