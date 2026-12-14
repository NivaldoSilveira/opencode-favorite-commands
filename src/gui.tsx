import { Command, ComposerPill, Plugin, Store, Style } from "@opencode/plugin/gui"
import { createCatalog } from "./catalog"
import { en, pt, tr } from "./i18n"
import { sourceOfSession } from "./logic"
import { FavoritesMenu, openFavoritesManager, type FavoritesStore } from "./manager"
import { FAVORITES_INITIAL, FavoritesSchema } from "./store"
import { css } from "./styles"

export default Plugin.define({
  i18n: {
    "pt-BR": pt,
    "pt-br": pt,
    pt,
    en,
  },
  stores: {
    // Global on purpose: favorites are shared by every session and folder. The
    // menu filters them against the current folder's command list.
    favorites: Store.global(FavoritesSchema, FAVORITES_INITIAL),
  },
  setup(ctx) {
    const catalog = createCatalog()
    const store = ctx.stores.favorites as unknown as FavoritesStore
    ctx.add(Style, css)

    // Palette command and slash command `/favorites`: opens the manager dialog
    // for the current session's folder.
    ctx.add(Command, () => ({
      id: "manage-favorites",
      title: tr(ctx, "favorites.command.title"),
      description: tr(ctx, "favorites.command.description"),
      keywords: tr(ctx, "favorites.command.keywords"),
      featured: true as const,
      slash: { name: "favorites" },
      run: () => openFavoritesManager(ctx),
    }))

    // Pill above the session composer with the favorite commands that exist in
    // the current folder. `show` warms the folder's command list; the custom
    // `menu` renders the favorites and the "Manage favorites" row.
    ctx.add(ComposerPill, {
      id: "favorites",
      order: 0,
      show(input) {
        void catalog.ensure(sourceOfSession(input.session))
        return {
          label: tr(ctx, "favorites.pill.label"),
          title: tr(ctx, "favorites.pill.title"),
          icon: "pin",
        }
      },
      menu(input) {
        return <FavoritesMenu ctx={ctx} input={input} store={store} catalog={catalog} />
      },
    })
  },
})
