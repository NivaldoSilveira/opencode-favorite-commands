# opencode-favorite-commands

An OpenCode Desktop V2 GUI plugin that keeps your most used slash commands one
click away: a **Favorites** pill above the composer fills the prompt with the
chosen command — without sending it and without losing what you have already
typed.

## Features

- **Favorites pill** (`ComposerPill`) above the session composer. Its menu lists
  only the favorite commands that exist in the current session folder's command
  list.
- **Click a favorite to fill the composer**, not to send. The composer receives
  `/name ` and focus moves to it:
  - with an empty composer, the result is `/name `;
  - with text already typed, the text is kept and becomes the argument:
    `fix the login bug` → `/name fix the login bug`;
  - if the composer already starts with that same command, it is not
    duplicated.
- **Manage favorites** row, always at the end of the menu. In an empty state
  (no favorites saved, or none of the saved favorites exist in the current
  folder) the menu shows **Manage favorites**.
- **Manage favorites dialog** with a search field and checkboxes, listing the
  commands returned by `client.command.list` for the current session's folder.
  Checking or unchecking saves immediately.
- **Favorites-only filter**: the **Favorites only (N)** checkbox next to the
  search field narrows the command list to saved favorites, where `N` is the
  number of saved favorites. It combines with the search, and favorites saved
  outside this folder stay listed under **Saved outside this folder** so they can
  still be unchecked. With no favorites saved, the list shows **No saved favorite
  commands.**
- **Global store**: favorites are shared by every session and folder. A favorite
  that does not exist in the current folder's command list is hidden from the
  menu but **stays saved**. The dialog lists those under **Saved outside this
  folder** so they can still be unchecked from there.
- **Slash command `/favorites`** in the `/` menu (also a command palette entry)
  opens the management dialog for the current session.
- Interface in English and Brazilian Portuguese, with English as the fallback.

## Installation

### Recommended: from npm

Add `"opencode-favorite-commands"` to the `plugins` array of your **global**
`opencode.jsonc` (`~/.config/opencode/opencode.jsonc`; on Windows,
`%USERPROFILE%\.config\opencode\opencode.jsonc`):

```jsonc
{
  "plugins": ["opencode-favorite-commands"]
}
```

> **It must be the global config.** The pill and the slash command are part of
> the GUI, and OpenCode Desktop only loads a plugin's GUI from the global
> `~/.config/opencode/opencode.jsonc`. Declaring the plugin in a project's
> `opencode.json` loads only the server part, so no pill appears. After editing
> the file, close and reopen OpenCode Desktop (once, sometimes twice).

As an alternative, the CLI can register the package for you (the exact syntax may
vary between OpenCode versions — in newer builds there is no `add` subcommand):

```sh
opencode plugin -g opencode-favorite-commands
```

### Local folder (development / testing)

Clone the repository, install the dependencies and build:

```sh
git clone https://github.com/NivaldoSilveira/opencode-favorite-commands.git
cd opencode-favorite-commands
bun install
bun run build
```

Then point a folder inside `~/.config/opencode/plugins/` at the clone. On
Windows, a junction:

```powershell
New-Item -ItemType Junction -Path "$HOME\.config\opencode\plugins\opencode-favorite-commands" -Target "<path to the clone>"
```

On Linux and macOS, a symbolic link:

```sh
ln -s "<path to the clone>" ~/.config/opencode/plugins/opencode-favorite-commands
```

`dist/` is committed on purpose: the GUI bundle ships with the repository, so the
clone already works before `bun run build` — rebuilding only refreshes the
bundle.

> Installing from a git spec (`github:...` or `git+https://...`) did not work on
> OpenCode Desktop 1.19.6 (Windows); use npm or a local folder instead.

## Usage

1. Open a session in OpenCode Desktop.
2. Click the **Favorites** pill above the composer and choose **Manage
   favorites** (or type `/favorites` in the composer and pick it from the `/`
   menu).
3. Search the command list of the current folder and check the commands you
   want. To see only the commands already favorited, tick **Favorites only
   (N)** next to the search field (the search still combines with the filter).
   Close the dialog — changes are already saved.
4. Click **Favorites** again and pick a command:
   - empty composer → `/name ` with focus, ready for arguments;
   - typed text → `/name ` followed by your text as the argument;
   - nothing is sent; press Enter yourself when ready.

## How the data is stored

- Favorites live in the plugin's **global store** `favorites` (stored by the
  host as `plugin.opencode-favorite-commands.favorites`), as a list of command
  names without the leading slash.
- Nothing is written to session metadata or to the server, so favorites are
  local to your app installation and are shared across all folders, sessions and
  windows.
- The command list is read with `client.command.list({ location: { directory } })`
  from the current session's server. It is cached per server and folder and
  refreshed when the menu opens (and after 30 seconds).

## Shortcuts and commands

| Command | Where | What it does |
| --- | --- | --- |
| Manage favorites | `/favorites` and command palette | Opens the management dialog for the current session's folder. |
| Favorites | Composer pill above the prompt | Opens the menu with the available favorite commands. |

The plugin registers no default keyboard shortcut.

## Screenshots

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-favorite-commands/main/docs/favorites-pill.png" width="720" alt="Favorites pill menu above the composer with favorite slash commands">

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-favorite-commands/main/docs/manage-favorites.png" width="720" alt="Manage favorites dialog with search, Favorites only filter and command checkboxes">

## Limitations

- The GUI plugin API is **experimental** and subject to change between OpenCode
  releases. This plugin targets and is tested against `@opencode/plugin` 2.4.5.
- The command list comes from the session's server for the session's folder, so
  a favorite only appears where the command exists. Favorites from other folders
  remain saved.
- The pill is only shown where the host shows composer pills (not in subagent
  sessions). The management command needs an open session; without one it shows
  a short message.
- The `Favorites` pill always appears above the composer; its menu is where
  favorites and the management row live.
- Filling the composer is a draft edit only. The plugin never sends a command,
  message or prompt.

## Development

```sh
bun install
bun test          # logic, composer filling, i18n and installed API contract tests
bun run build     # builds dist/gui-experimental.cjs and dist/index.js
bun run watch     # continuous rebuild of the GUI bundle
```

Files:

- `src/logic.ts` — pure rules (command names, favorites list, command catalog
  sorting and filtering, visible/missing favorites, composer text composition,
  cache key, source lookup). Tested in `test/logic.test.ts`.
- `src/composer.ts` — `fillFavorite`: writes the draft via `composer.insert` /
  `composer.setText` and calls `composer.focus`; never sends. Tested in
  `test/composer.test.ts`.
- `src/catalog.ts` — reactive `client.command.list` cache per server and folder.
- `src/manager.tsx` — the pill menu (`FavoritesMenu`), the management dialog
  (`ManageFavoritesDialog`) and the opener shared by the menu and the command.
- `src/store.ts` — global store schema (`commands: string[]`).
- `src/gui.tsx` — plugin definition, i18n, store, the `/favorites` command and
  the `ComposerPill` registration.
- `src/i18n.ts` — English and Brazilian Portuguese strings.
- `src/styles.ts` — injected CSS (theme tokens, no hard-coded palette).
- `src/index.ts` — minimal server half, only registers the plugin.

## License

[MIT](./LICENSE)
