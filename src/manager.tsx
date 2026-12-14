import { For, Show, createEffect, createMemo, createSignal, onMount, untrack } from "solid-js"
import type { ComposerPillMenuProps } from "@opencode/plugin/gui"
import { fetchCommands, type CommandCatalog, type CatalogEntry } from "./catalog"
import { fillFavorite } from "./composer"
import { tr } from "./i18n"
import {
  catalogKey,
  commandSlash,
  filterCommands,
  filterManagerCommands,
  isFavorite,
  missingFavorites,
  parseFavoriteNames,
  sessionOfTabs,
  setFavorite,
  sourceOfSession,
  visibleFavorites,
  type CommandInfo,
  type CommandSource,
} from "./logic"
import type { FavoritesState } from "./store"

export type FavoritesStore = {
  value: FavoritesState
  set(next: FavoritesState): void
}

interface MenuProps {
  ctx: any
  input: ComposerPillMenuProps
  store: FavoritesStore
  catalog: CommandCatalog
}

/**
 * Content of the Favorites pill popover: only the favorites that exist in the
 * current folder's command list, then "Manage favorites". Clicking a favorite
 * fills the composer and focuses it; nothing is sent. The host owns the pill,
 * the popover frame, placement and dismissal; `input.close()` closes it.
 */
export function FavoritesMenu(props: MenuProps) {
  const ui = props.ctx.ui
  const t = (key: string) => tr(props.ctx, key)

  const source = () => sourceOfSession(props.input.session)
  const entry = (): CatalogEntry | undefined => {
    const current = source()
    return props.catalog.entry(current.serverId, current.directory)
  }
  const saved = () => parseFavoriteNames(props.store.value.commands)
  const visible = createMemo(() => visibleFavorites(saved(), entry()?.commands ?? []))

  const refresh = (force: boolean) => {
    void props.catalog.ensure(source(), { force })
  }

  // Each time the popover opens, commands are refreshed in the background; the
  // list already cached for this folder shows at once and updates when it arrives.
  // If another session or folder is routed while the popover stays open, load
  // that folder too instead of leaving it on the loading note.
  let loadedKey = ""
  createEffect(() => {
    const current = source()
    const key = catalogKey(current.serverId, current.directory)
    if (key === loadedKey) return
    loadedKey = key
    untrack(() => {
      void props.catalog.ensure(current, { force: true })
    })
  })

  const pick = (name: string) => {
    const composer = props.input.screen.composer
    fillFavorite(composer, name)
    props.input.close()
    // The host may return focus to the pill when the popover closes.
    composer.focus()
  }

  const manage = () => {
    const current = source()
    props.input.close()
    openFavoritesManager(props.ctx, current)
  }

  return (
    <div class="ofc-menu">
      <div class="ofc-menu-heading">{t("favorites.menu.heading")}</div>
      <Show when={visible().length > 0}>
        <For each={visible()}>
          {(command) => (
            <button
              type="button"
              class="ofc-menu-item"
              title={t("favorites.menu.fill").replace("{name}", command.name)}
              onClick={() => pick(command.name)}
            >
              <span class="ofc-menu-icon">
                <ui.Icon name="prompt" size="small" />
              </span>
              <span class="ofc-menu-text">
                <span class="ofc-menu-name ofc-mono">{commandSlash(command.name)}</span>
                <Show when={command.description}>
                  <span class="ofc-menu-desc">{command.description}</span>
                </Show>
              </span>
            </button>
          )}
        </For>
      </Show>
      <Show when={entry()?.error}>
        <div class="ofc-menu-note ofc-menu-error">
          <span>{t("favorites.menu.error")}</span>
          <button type="button" class="ofc-link-button" onClick={() => refresh(true)}>
            {t("favorites.menu.retry")}
          </button>
        </div>
      </Show>
      <Show when={visible().length === 0 && !entry()?.error}>
        <Show when={!entry()}>
          <div class="ofc-menu-note">
            <ui.Loader size="small" /> {t("favorites.menu.loading")}
          </div>
        </Show>
        <Show when={entry()}>
          <div class="ofc-menu-note">{t("favorites.menu.empty")}</div>
        </Show>
      </Show>
      <div class="ofc-menu-sep" role="separator" />
      <button type="button" class="ofc-menu-item" onClick={manage}>
        <span class="ofc-menu-icon">
          <ui.Icon name="sliders" size="small" />
        </span>
        <span class="ofc-menu-text">
          <span class="ofc-menu-name">{t("favorites.manage")}</span>
        </span>
      </button>
    </div>
  )
}

interface ManagerProps {
  ctx: any
  source: CommandSource
  store: FavoritesStore
  onClose: () => void
}

/**
 * "Manage favorites" dialog: search plus a checkbox per command returned by
 * `client.command.list` for the current session's folder. Checking or unchecking
 * writes to the global store immediately. Saved favorites that do not exist in
 * this folder stay saved and are listed in a separate section so they can still
 * be removed from here.
 */
export function ManageFavoritesDialog(props: ManagerProps) {
  const ui = props.ctx.ui
  const t = (key: string) => tr(props.ctx, key)

  const [commands, setCommands] = createSignal<CommandInfo[]>([])
  const [loading, setLoading] = createSignal(true)
  const [error, setError] = createSignal<string>()
  const [query, setQuery] = createSignal("")
  const [onlyFavorites, setOnlyFavorites] = createSignal(false)
  let loadToken = 0

  const load = async () => {
    const token = ++loadToken
    setLoading(true)
    setError(undefined)
    try {
      const list = await fetchCommands(props.source)
      if (token !== loadToken) return
      setCommands(list)
    } catch (cause) {
      if (token !== loadToken) return
      setError(cause instanceof Error ? cause.message : String(cause))
    } finally {
      if (token === loadToken) setLoading(false)
    }
  }

  onMount(() => {
    void load()
  })

  const saved = () => parseFavoriteNames(props.store.value.commands)
  const savedCount = () => saved().length
  const filtered = createMemo(() =>
    filterManagerCommands(commands(), saved(), query(), onlyFavorites()),
  )
  const stale = createMemo(() => {
    if (loading() || error()) return []
    if (onlyFavorites() && savedCount() === 0) return []
    return filterCommands(
      missingFavorites(saved(), commands()).map((name) => ({ name })),
      query(),
    )
  })

  const toggle = (name: string, enabled: boolean) => {
    const before = props.store.value
    props.store.set({
      ...before,
      commands: setFavorite(parseFavoriteNames(before.commands), name, enabled),
    })
  }

  return (
    <ui.Dialog
      title={t("favorites.manager.title")}
      description={t("favorites.manager.description")}
      size="large"
      footer={
        <div class="ofc-footer">
          <span class="ofc-count">
            {t("favorites.manager.count").replace("{count}", String(savedCount()))}
          </span>
          <ui.Button variant="contrast" onClick={props.onClose}>
            {t("favorites.manager.close")}
          </ui.Button>
        </div>
      }
    >
      <div class="ofc-manager">
        <div class="ofc-toolbar">
          <ui.TextInput
            class="ofc-search"
            label={t("favorites.manager.search.label")}
            placeholder={t("favorites.manager.search.placeholder")}
            type="search"
            value={query()}
            onInput={setQuery}
            autofocus
          />
          <label class="ofc-filter">
            <input
              type="checkbox"
              class="ofc-check"
              checked={onlyFavorites()}
              onChange={(event) => setOnlyFavorites(event.currentTarget.checked)}
            />
            <span>
              {t("favorites.manager.filter").replace("{count}", String(savedCount()))}
            </span>
          </label>
        </div>
        <Show when={loading()}>
          <div class="ofc-note">
            <ui.Loader size="small" /> {t("favorites.manager.loading")}
          </div>
        </Show>
        <Show when={!loading() && error()}>
          <div class="ofc-note">
            <span>{t("favorites.manager.error")}</span>
            <button type="button" class="ofc-link-button" onClick={() => void load()}>
              {t("favorites.manager.retry")}
            </button>
            <div class="ofc-note-detail">{error()}</div>
          </div>
        </Show>
        <Show when={!loading() && !error()}>
          <Show
            when={filtered().length > 0 || stale().length > 0}
            fallback={
              <div class="ofc-note">
                {onlyFavorites() && savedCount() === 0
                  ? t("favorites.manager.noFavorites")
                  : commands().length === 0
                    ? t("favorites.manager.empty")
                    : t("favorites.manager.noResults")}
              </div>
            }
          >
            <div class="ofc-list">
              <Show when={commands().length === 0}>
                <div class="ofc-note">{t("favorites.manager.empty")}</div>
              </Show>
              <For each={filtered()}>
                {(command) => (
                  <label class="ofc-option">
                    <input
                      type="checkbox"
                      class="ofc-check"
                      checked={isFavorite(saved(), command.name)}
                      onChange={(event) => toggle(command.name, event.currentTarget.checked)}
                    />
                    <span class="ofc-option-body">
                      <span class="ofc-option-name ofc-mono">{commandSlash(command.name)}</span>
                      <Show when={command.description}>
                        <span class="ofc-option-desc">{command.description}</span>
                      </Show>
                    </span>
                  </label>
                )}
              </For>
              <Show when={stale().length > 0}>
                <div class="ofc-section-title">{t("favorites.manager.stale.title")}</div>
                <div class="ofc-section-desc">{t("favorites.manager.stale.description")}</div>
                <For each={stale()}>
                  {(command) => (
                    <label class="ofc-option">
                      <input
                        type="checkbox"
                        class="ofc-check"
                        checked={isFavorite(saved(), command.name)}
                        onChange={(event) => toggle(command.name, event.currentTarget.checked)}
                      />
                      <span class="ofc-option-body">
                        <span class="ofc-option-name ofc-mono">{commandSlash(command.name)}</span>
                      </span>
                    </label>
                  )}
                </For>
              </Show>
            </div>
          </Show>
        </Show>
      </div>
    </ui.Dialog>
  )
}

/** Source of the current session, falling back to the active or first open tab. */
export function currentCommandSource(ctx: any): CommandSource | undefined {
  const current = ctx.sessions.current()
  if (current) return sourceOfSession(current)
  const session = sessionOfTabs(ctx.tabs.list())
  return session ? sourceOfSession(session) : undefined
}

/** Opens the "Manage favorites" dialog for an explicit source or the current session. */
export function openFavoritesManager(ctx: any, explicit?: CommandSource) {
  const source = explicit ?? currentCommandSource(ctx)
  if (!source || !source.client) {
    ctx.toast.show({ title: tr(ctx, "favorites.noSession") })
    return
  }
  const store = (ctx.stores as any).favorites as FavoritesStore | undefined
  if (!store) return
  ctx.dialogs.open((dialog: any) => (
    <ManageFavoritesDialog ctx={ctx} source={source} store={store} onClose={dialog.close} />
  ))
}
