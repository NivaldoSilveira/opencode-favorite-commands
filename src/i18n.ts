export const pt = {
  "favorites.pill.label": "Favoritos",
  "favorites.pill.title": "Comandos favoritos",
  "favorites.manage": "Gerenciar favoritos",
  "favorites.command.title": "Gerenciar favoritos",
  "favorites.command.description": "Escolhe os comandos que aparecem na pílula Favoritos",
  "favorites.command.keywords": "favoritos comandos atalhos gerenciar favorites commands",
  "favorites.noSession": "Abra uma sessão para gerenciar os favoritos.",
  "favorites.menu.heading": "Favoritos",
  "favorites.menu.empty": "Nenhum comando favorito nesta pasta.",
  "favorites.menu.loading": "Carregando comandos…",
  "favorites.menu.error": "Não foi possível carregar os comandos desta pasta.",
  "favorites.menu.retry": "Tentar de novo",
  "favorites.menu.fill": "Preencher /{name} no campo de texto",
  "favorites.manager.title": "Gerenciar favoritos",
  "favorites.manager.description":
    "Marque os comandos que devem aparecer na pílula Favoritos nesta pasta. As alterações são salvas automaticamente.",
  "favorites.manager.search.label": "Buscar comandos",
  "favorites.manager.search.placeholder": "Buscar comando…",
  "favorites.manager.loading": "Carregando comandos…",
  "favorites.manager.error": "Não foi possível carregar os comandos desta pasta.",
  "favorites.manager.retry": "Tentar de novo",
  "favorites.manager.empty": "Nenhum comando encontrado nesta pasta.",
  "favorites.manager.noResults": "Nenhum comando corresponde à busca.",
  "favorites.manager.noFavorites": "Nenhum comando favorito salvo.",
  "favorites.manager.filter": "Só favoritos ({count})",
  "favorites.manager.stale.title": "Salvos fora desta pasta",
  "favorites.manager.stale.description":
    "Continuam salvos, mas não aparecem no menu desta pasta.",
  "favorites.manager.count": "{count} favorito(s) salvo(s)",
  "favorites.manager.close": "Fechar",
}

export const en: Record<string, string> = {
  "favorites.pill.label": "Favorites",
  "favorites.pill.title": "Favorite commands",
  "favorites.manage": "Manage favorites",
  "favorites.command.title": "Manage favorites",
  "favorites.command.description": "Choose the commands shown in the Favorites pill",
  "favorites.command.keywords": "favorites favourite commands shortcuts manage",
  "favorites.noSession": "Open a session to manage favorites.",
  "favorites.menu.heading": "Favorites",
  "favorites.menu.empty": "No favorite commands in this folder.",
  "favorites.menu.loading": "Loading commands…",
  "favorites.menu.error": "Could not load the commands for this folder.",
  "favorites.menu.retry": "Try again",
  "favorites.menu.fill": "Fill /{name} into the composer",
  "favorites.manager.title": "Manage favorites",
  "favorites.manager.description":
    "Check the commands that should appear in the Favorites pill in this folder. Changes are saved automatically.",
  "favorites.manager.search.label": "Search commands",
  "favorites.manager.search.placeholder": "Search command…",
  "favorites.manager.loading": "Loading commands…",
  "favorites.manager.error": "Could not load the commands for this folder.",
  "favorites.manager.retry": "Try again",
  "favorites.manager.empty": "No commands found in this folder.",
  "favorites.manager.noResults": "No command matches the search.",
  "favorites.manager.noFavorites": "No saved favorite commands.",
  "favorites.manager.filter": "Favorites only ({count})",
  "favorites.manager.stale.title": "Saved outside this folder",
  "favorites.manager.stale.description":
    "They stay saved but do not appear in this folder's menu.",
  "favorites.manager.count": "{count} saved favorite(s)",
  "favorites.manager.close": "Close",
}

const tables: Record<string, Record<string, string>> = {
  "pt-br": pt,
  "pt": pt,
  "en": en,
}

/** Current app locale, with English as the fallback when the host does not answer. */
export function localeOf(ctx: any): string {
  try {
    const value = ctx?.locale?.locale?.()
    return value === undefined || value === null || value === "" ? "en" : String(value)
  } catch {
    return "en"
  }
}

/**
 * Resolves text by the app locale. The host `ctx.t` falls back to English in this
 * build, so the translation is done here, with the same table declared in `i18n`.
 */
export function tr(ctx: any, key: string): string {
  const locale = localeOf(ctx).toLowerCase()
  const base = locale.split("-")[0]
  const table = tables[locale] ?? tables[base]
  return table?.[key] ?? en[key] ?? key
}
