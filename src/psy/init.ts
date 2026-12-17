// Window half of the plugin for the plugin.toml GUI format (OpenCode Desktop 2.6+).
// Bundled by esbuild into gui/init.js (CommonJS, no imports at run time).
import {
  commandSlash,
  composeFavoriteText,
  filterCommands,
  filterManagerCommands,
  isFavorite,
  missingFavorites,
  parseFavoriteNames,
  setFavorite,
  sortCommands,
  visibleFavorites,
  type CommandInfo,
} from "../logic"
import { en, pt } from "../i18n"
import { commandsOf, commandsPath } from "./helpers"

declare const require: any
declare const module: any

const plugin = require("@opencode/plugin")
const ui = require("@opencode/ui")

const tables: Record<string, Record<string, string>> = { "pt-br": pt, pt, en }

module.exports = plugin.defineWindow((ctx: any) => {
  const Store = ctx.GetService("Store")
  const Server = ctx.GetService("Server")
  const Composer = ctx.GetService("Composer")
  const Dialog = ctx.GetService("Dialog")
  const Popover = ctx.GetService("Popover")
  const Toast = ctx.GetService("Toast")
  const I18n = ctx.GetService("I18n")

  // Global on purpose: favorites are shared by every session and folder. The
  // menu filters them against the current folder's command list.
  const favorites = Store.Value("favorites", { commands: [] as string[] })
  const search = ctx.CreateEditor("")
  let onlyFavorites = false
  const tick = ctx.CreateSignal()
  let refresh = 0

  const t = (key: string, args?: Record<string, string | number>): string => {
    let tag = "en"
    try {
      tag = String(I18n.Locale()?.tag || "en").toLowerCase()
    } catch {}
    const table = tables[tag] ?? tables[tag.split("-")[0]] ?? en
    let text = table[key] ?? en[key] ?? key
    for (const name of Object.keys(args ?? {})) text = text.split(`{${name}}`).join(String(args![name]))
    return text
  }

  const saved = (): string[] => parseFavoriteNames(favorites.Get()?.commands)

  /** Reads the folder's commands. The window redraws by itself when the answer lands. */
  const read = (directory: string | undefined) => {
    const path = commandsPath(directory, (text) => Server.EncodeUri(text))
    const resource = Server.Resource(path, refresh)
    return {
      status: resource.status as string,
      error: resource.error as string | undefined,
      generation: Number(resource.generation) || 0,
      commands: resource.status === "ready" ? commandsOf(resource.json) : ([] as CommandInfo[]),
    }
  }

  const retry = () => {
    refresh += 1
    Server.Invalidate("/api/command")
  }

  const toggle = (name: string, enabled: boolean) => {
    favorites.Set({ commands: setFavorite(saved(), name, enabled) })
  }

  /** Fills the composer with the favorite. Nothing is sent. */
  const fill = (name: string) => {
    const current = Composer.Text()
    if (current === "") Composer.InsertText(composeFavoriteText("", name))
    else Composer.SetText(composeFavoriteText(current, name))
    Composer.Focus()
  }

  const openManager = (directory: string | undefined) => {
    if (!directory) {
      Toast.Info(t("favorites.noSession"))
      return
    }
    Dialog.Open("manage-favorites", { directory })
  }

  const note = (text: string) => ui.text(text, { color: "text-weak", size: 12 }, { key: `note:${text}` })

  // ---- Pill menu --------------------------------------------------------
  const menuBody = (directory: string | undefined, view: any) => {
    const catalog = read(directory)
    const version = `${favorites.Version()}|${catalog.generation}|${catalog.status}|${refresh}`
    return view.Memo(`menu:${directory ?? ""}`, version, () => {
      const rows: any[] = [ui.text(t("favorites.menu.heading"), { weight: 600, size: 12, color: "text-weak" }, { pad: 6 })]
      const visible = visibleFavorites(saved(), catalog.commands)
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
              fill(command.name)
              Popover.Close()
              Composer.Focus()
            },
          }, [ui.icon("prompt", { size: 14 }), ui.text(commandSlash(command.name), { size: 13 })]),
        )
      }
      if (catalog.status === "error") {
        rows.push(note(t("favorites.menu.error")))
        rows.push(ui.button({ key: "retry", text: t("favorites.menu.retry"), variant: "ghost", onPress: retry }))
      } else if (catalog.status !== "ready") {
        rows.push(note(t("favorites.menu.loading")))
      } else if (visible.length === 0) {
        rows.push(note(t("favorites.menu.empty")))
      }
      rows.push(ui.divider())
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
            Popover.Close()
            openManager(directory)
          },
        }, [ui.icon("sliders", { size: 14 }), ui.text(t("favorites.manage"), { size: 13 })]),
      )
      return ui.col({ gap: 2, pad: 4 }, rows)
    })
  }

  ctx.AddComposerPill({
    id: "favorites",
    order: 0,
    show: () => ({ label: t("favorites.pill.label"), title: t("favorites.pill.title"), icon: "pin" }),
    renderMenu: (view: any, props: any) => menuBody(props?.directory, view),
  })

  // ---- Manager dialog ---------------------------------------------------
  const optionRow = (command: CommandInfo, checked: boolean) =>
    ui.row({ key: `opt:${command.name}`, gap: 10, align: "start", py: 6, w: "full" }, [
      ui.checkbox({ key: `chk:${command.name}`, checked, onChange: (event: any) => toggle(command.name, !!event.checked) }),
      ui.col({ gap: 2, grow: 1, minW: 0 }, [
        ui.rich([{ text: commandSlash(command.name), mono: true, bold: true }], { size: 12 }),
        command.description ? ui.text(command.description, { size: 11, color: "text-weak", truncate: true }) : null,
      ].filter(Boolean)),
    ])

  ctx.AddDialog({
    id: "manage-favorites",
    title: t("favorites.manager.title"),
    size: "large",
    render: (view: any, props: any) => {
      const directory: string | undefined = props?.data?.directory
      const catalog = read(directory)
      const version = [
        favorites.Version(),
        search.Version(),
        catalog.generation,
        catalog.status,
        refresh,
        onlyFavorites,
        tick.Version(),
      ].join("|")
      return view.Memo(`manager:${directory ?? ""}`, version, () => {
        const query = search.Text()
        const list = saved()
        const children: any[] = [
          ui.text(t("favorites.manager.title"), { key: "mtitle", weight: 600, size: 15 }),
          ui.text(t("favorites.manager.description"), { color: "text-weak", size: 12, wrap: true }),
          ui.row({ gap: 12, align: "center" }, [
            ui.box({ grow: 1, minW: 0 }, [
              ui.field({ key: "search", editor: search, placeholder: t("favorites.manager.search.placeholder"), clearable: true }),
            ]),
            ui.checkbox({
              key: "only",
              text: t("favorites.manager.filter", { count: list.length }),
              checked: onlyFavorites,
              onChange: (event: any) => {
                onlyFavorites = !!event.checked
                tick.Fire()
              },
            }),
          ]),
        ]
        if (catalog.status === "error") {
          children.push(note(t("favorites.manager.error")))
          if (catalog.error) children.push(note(catalog.error))
          children.push(ui.button({ key: "retry", text: t("favorites.manager.retry"), onPress: retry }))
        } else if (catalog.status !== "ready") {
          children.push(note(t("favorites.manager.loading")))
        } else {
          const filtered = filterManagerCommands(catalog.commands, list, query, onlyFavorites)
          const stale =
            onlyFavorites && list.length === 0
              ? []
              : filterCommands(missingFavorites(list, catalog.commands).map((name) => ({ name })), query)
          if (catalog.commands.length === 0) children.push(note(t("favorites.manager.empty")))
          else if (filtered.length === 0 && stale.length === 0)
            children.push(note(onlyFavorites && list.length === 0 ? t("favorites.manager.noFavorites") : t("favorites.manager.noResults")))
          const rows: any[] = filtered.map((command) => optionRow(command, isFavorite(list, command.name)))
          if (stale.length > 0) {
            rows.push(ui.text(t("favorites.manager.stale.title"), { weight: 600, size: 12 }, { pad: 6 }))
            rows.push(note(t("favorites.manager.stale.description")))
            for (const command of stale) rows.push(optionRow(command, isFavorite(list, command.name)))
          }
          children.push(ui.col({ key: "list", gap: 2, scrollY: true, h: 420, w: "full" }, rows))
        }
        children.push(
          ui.row({ gap: 8, align: "center", justify: "between" }, [
            ui.text(t("favorites.manager.count", { count: list.length }), { color: "text-weak", size: 12 }),
            ui.button({ key: "close", text: t("favorites.manager.close"), variant: "contrast", onPress: () => Dialog.Close() }),
          ]),
        )
        return ui.col({ gap: 8, pad: 12 }, children)
      })
    },
  })

  // ---- Command (palette and /favorites) ----------------------------------
  ctx.AddCommand({
    id: "manage-favorites",
    title: t("favorites.command.title"),
    description: t("favorites.command.description"),
    keywords: t("favorites.command.keywords"),
    featured: true,
    slash: { name: "favorites" },
    run: () => openManager(Composer.Directory()),
  })
})
