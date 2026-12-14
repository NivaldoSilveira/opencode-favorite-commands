import { createSignal } from "solid-js"
import { catalogKey, sortCommands, type CommandInfo, type CommandSource } from "./logic"

/** Commands of one server + folder. `error` is set only when the last read failed. */
export interface CatalogEntry {
  commands: CommandInfo[]
  error?: string
  /** Time of the last successful read; 0 when it never succeeded. */
  at: number
}

export interface EnsureOptions {
  /** Ignores the TTL and reads again (an in-flight read is still reused). */
  force?: boolean
}

/** How long a successful read is considered fresh by the pill. */
export const CATALOG_TTL_MS = 30_000

function errorText(cause: unknown): string {
  return cause instanceof Error ? cause.message : String(cause)
}

/** Always reads the command list from the session's server for one folder. */
export async function fetchCommands(source: CommandSource): Promise<CommandInfo[]> {
  const client = source.client
  if (!client?.command?.list) throw new Error("command.list unavailable")
  const response = await client.command.list(
    source.directory ? { location: { directory: source.directory } } : undefined,
  )
  return sortCommands(response?.data ?? [])
}

/**
 * Reactive cache of `client.command.list` per server and folder. The pill's
 * `show`/`menu` read `entries()`, so the menu updates as soon as a read arrives.
 * `ensure` deduplicates concurrent reads and respects a short TTL; failures keep
 * the previous list and record the error for the menu to show.
 */
export function createCatalog(ttlMs = CATALOG_TTL_MS) {
  const [entries, setEntries] = createSignal<Record<string, CatalogEntry>>({})
  const inflight = new Map<string, Promise<void>>()

  const ensure = (source: CommandSource, options: EnsureOptions = {}): Promise<void> => {
    const key = catalogKey(source.serverId, source.directory)
    const current = entries()[key]
    // A recorded error counts as "fresh" for automatic reads: the reactive
    // `show` must not retry in a loop. Opening the menu or the retry button
    // passes `force` and reads again.
    const fresh = !!current && (!!current.error || (current.at > 0 && Date.now() - current.at < ttlMs))
    if (!options.force && fresh) return Promise.resolve()
    const running = inflight.get(key)
    if (running) return running
    const task = (async () => {
      try {
        const commands = await fetchCommands(source)
        setEntries((previous) => ({
          ...previous,
          [key]: { commands, at: Date.now() },
        }))
      } catch (cause) {
        setEntries((previous) => {
          const old = previous[key]
          return {
            ...previous,
            [key]: {
              commands: old?.commands ?? [],
              at: old?.at ?? 0,
              error: errorText(cause),
            },
          }
        })
      } finally {
        inflight.delete(key)
      }
    })()
    inflight.set(key, task)
    return task
  }

  const entry = (serverId: string, directory: string | undefined): CatalogEntry | undefined =>
    entries()[catalogKey(serverId, directory)]

  return { entries, entry, ensure }
}

export type CommandCatalog = ReturnType<typeof createCatalog>
