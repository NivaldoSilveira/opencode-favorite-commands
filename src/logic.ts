export interface CommandInfo {
  name: string
  description?: string
}

/** What is needed to read the command list of one folder on one server. */
export interface CommandSource {
  client: any
  serverId: string
  directory: string | undefined
}

/**
 * Reads the source from a mounted session or a tab's session: the session's own
 * server client and its folder (the mounted session carries `directory`; a tab's
 * session carries `location.directory`).
 */
export function sourceOfSession(session: any): CommandSource {
  return {
    client: session?.server?.client,
    serverId: String(session?.server?.id ?? session?.key ?? "server"),
    directory: session?.directory ?? session?.location?.directory,
  }
}

/**
 * Picks the session used as a fallback when no session is mounted: the active
 * tab's session, or the first tab that has a session (an active draft tab has
 * none and is skipped).
 */
export function sessionOfTabs(tabs: readonly any[] | undefined): any | undefined {
  const withSession = (Array.isArray(tabs) ? tabs : []).filter((tab) => tab?.session)
  return (withSession.find((tab) => tab.active) ?? withSession[0])?.session
}

/** Lowercase, accent-free text used for search and command identity. */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
}

/**
 * Command name without the leading slash or surrounding spaces. The slash is
 * the menu prefix, not part of the name: `/review` and `review` are the same
 * favorite. Anything that is not a non-empty string becomes "".
 */
export function normalizeCommandName(value: unknown): string {
  if (typeof value !== "string") return ""
  return value.trim().replace(/^\/+/, "").trim()
}

/** Slash form shown to the user and typed into the composer. */
export function commandSlash(name: unknown): string {
  const clean = normalizeCommandName(name)
  return clean ? `/${clean}` : ""
}

/** Clean favorites read from the store: non-empty names, no duplicates, saved order. */
export function parseFavoriteNames(values: unknown): string[] {
  if (!Array.isArray(values)) return []
  const out: string[] = []
  const seen = new Set<string>()
  for (const value of values) {
    const name = normalizeCommandName(value)
    if (!name || seen.has(name)) continue
    seen.add(name)
    out.push(name)
  }
  return out
}

export function isFavorite(saved: readonly string[], name: unknown): boolean {
  const clean = normalizeCommandName(name)
  return !!clean && parseFavoriteNames(saved).includes(clean)
}

/** Adds or removes one favorite, keeping every other saved name untouched. */
export function setFavorite(saved: readonly string[], name: unknown, enabled: boolean): string[] {
  const clean = normalizeCommandName(name)
  const current = parseFavoriteNames(saved)
  if (!clean) return current
  const exists = current.includes(clean)
  if (enabled) return exists ? current : [...current, clean]
  return exists ? current.filter((item) => item !== clean) : current
}

export function toggleFavorite(saved: readonly string[], name: unknown): string[] {
  return setFavorite(saved, name, !isFavorite(saved, name))
}

function compareNames(a: string, b: string): number {
  const byLocale = a.localeCompare(b, "pt-BR", { sensitivity: "base" })
  if (byLocale !== 0) return byLocale
  return a < b ? -1 : a > b ? 1 : 0
}

/**
 * Commands returned by `client.command.list`, cleaned and sorted alphabetically
 * (pt-BR, ignoring case and accents). Invalid entries and duplicates are dropped.
 */
export function sortCommands(commands: readonly unknown[]): CommandInfo[] {
  const seen = new Set<string>()
  const out: CommandInfo[] = []
  for (const raw of commands) {
    if (!raw || typeof raw !== "object") continue
    const item = raw as { name?: unknown; description?: unknown }
    const name = normalizeCommandName(item.name)
    if (!name || seen.has(name)) continue
    seen.add(name)
    const description = typeof item.description === "string" ? item.description.trim() : ""
    out.push(description ? { name, description } : { name })
  }
  return out.sort((a, b) => compareNames(a.name, b.name))
}

/**
 * Favorites that exist in the current folder's command list, in the order they
 * were saved. Commands carry the name and description the server returned.
 */
export function visibleFavorites(
  saved: readonly string[],
  available: readonly unknown[],
): CommandInfo[] {
  const catalog = new Map<string, CommandInfo>()
  for (const command of sortCommands(available)) catalog.set(command.name, command)
  const out: CommandInfo[] = []
  for (const name of parseFavoriteNames(saved)) {
    const command = catalog.get(name)
    if (command) out.push(command)
  }
  return out
}

/**
 * Saved favorites that do not exist in the current folder's command list. They
 * stay in the store; the menu hides them and the manager lists them separately.
 */
export function missingFavorites(
  saved: readonly string[],
  available: readonly unknown[],
): string[] {
  const present = new Set(sortCommands(available).map((command) => command.name))
  return parseFavoriteNames(saved)
    .filter((name) => !present.has(name))
    .sort(compareNames)
}

/**
 * Search by name (with or without the leading slash) and description, ignoring
 * case and accents. Every term must match (AND); a leading slash is optional.
 */
export function filterCommands(commands: readonly CommandInfo[], query: string): CommandInfo[] {
  const tokens = normalizeText(query ?? "")
    .split(/\s+/)
    .map((token) => token.replace(/^\/+/, ""))
    .filter(Boolean)
  if (tokens.length === 0) return [...commands]
  return commands.filter((command) => {
    const haystack = normalizeText(`/${command.name} ${command.description ?? ""}`)
    return tokens.every((token) => haystack.includes(token))
  })
}

/**
 * Commands shown in the manager list: applies the search and, when the
 * "favorites only" filter is on, keeps only saved favorites. Favorites saved
 * outside this folder are handled separately by `missingFavorites`.
 */
export function filterManagerCommands(
  commands: readonly CommandInfo[],
  saved: readonly string[],
  query: string,
  onlyFavorites: boolean,
): CommandInfo[] {
  const searched = filterCommands(commands, query)
  if (!onlyFavorites) return searched
  const favorites = new Set(parseFavoriteNames(saved))
  return searched.filter((command) => favorites.has(command.name))
}

/**
 * Text placed in the composer when a favorite is clicked.
 * - Empty composer → `/name ` (ready for arguments).
 * - Text already typed → `/name ` followed by that text, which becomes the
 *   command's argument; nothing is erased.
 * - The same command already at the start → kept as it is (only a bare
 *   `/name` gets the separating space).
 * Never sends anything: the caller only writes the draft and focuses it.
 */
export function composeFavoriteText(text: string, name: unknown): string {
  const clean = normalizeCommandName(name)
  if (!clean) return text
  const base = `/${clean}`
  const existing = (text ?? "").trim()
  if (existing === "" || existing === base) return `${base} `
  if (existing.startsWith(base) && /\s/.test(existing.charAt(base.length))) return existing
  return `${base} ${existing}`
}

/** Key that groups the command list cache by server and folder. */
export function catalogKey(serverId: string, directory: string | undefined): string {
  return `${serverId}\n${directory ?? ""}`
}
