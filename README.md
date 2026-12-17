# opencode-favorite-commands

> **Requires OpenCode Desktop 2.6.x or newer.** Version 0.2.x uses the new
> `plugin.toml` GUI format. It does **not** work on OpenCode 2.5 and earlier.
> On 2.5, stay on the `0.1.x` line: `opencode-favorite-commands@0.1.x`.

An OpenCode Desktop GUI plugin that keeps your most used slash commands one
click away: a **Favorites** pill above the composer fills the prompt with the
chosen command, without sending it and without losing what you already typed.

## Features

- **Favorites pill** above the session composer. Its menu lists the favorite
  commands that exist in the current session folder.
- **Click a favorite to fill the composer**, not to send:
  - empty composer: the result is `/name `;
  - text already typed is kept and becomes the argument:
    `fix the login bug` becomes `/name fix the login bug`;
  - if the composer already starts with that command, it is not duplicated.
- **Manage favorites** dialog with search, a **Favorites only (N)** filter and one
  row per command (checkbox, name and description). Changes save immediately.
- **Global store**: favorites are shared by every session and folder. A favorite
  that does not exist in the current folder is hidden from the menu but stays
  saved, and is listed under **Saved outside this folder**.
- **Slash command `/favorites`** (and a command palette entry) opens the dialog.
- Interface in English and Brazilian Portuguese.

## Installation

Add the plugin to the `plugins` list of your **global** `opencode.jsonc`
(`~/.config/opencode/opencode.jsonc`; on Windows
`%USERPROFILE%\.config\opencode\opencode.jsonc`).

### From a local folder (verified on OpenCode 2.6.1)

```sh
git clone https://github.com/NivaldoSilveira/opencode-favorite-commands.git
```

```jsonc
{
  "plugins": ["C:/path/to/opencode-favorite-commands"]
}
```

### From npm

```jsonc
{
  "plugins": ["opencode-favorite-commands"]
}
```

> The 2.6 runtime documents loading the GUI part of an npm package as pending, so
> if the pill does not show up from npm, use the local folder above.

The pill is part of the GUI, so the plugin must be in the **global** config. A
project-level `opencode.json` loads only the server part. After editing the file,
close and reopen OpenCode Desktop (once, sometimes twice).

## Usage

1. Open a session and click the **Favorites** pill, then **Manage favorites** (or
   type `/favorites`).
2. Search and check the commands you want. Use **Favorites only (N)** to see just
   the saved ones. Close the dialog; everything is already saved.
3. Click the pill again and choose a command. Nothing is sent; press Enter when
   ready.

## How the data is stored

Favorites live in the plugin's global store `favorites`, as a list of command
names without the leading slash. Nothing goes to the server or to session
metadata, so favorites are local to your OpenCode installation. The command list
is read from the current session's server and folder.

## Limitations

- The GUI plugin API is experimental and may change between OpenCode releases.
  This version targets OpenCode Desktop 2.6.x (plugin contract 1.14).
- A favorite only shows in the menu where the command exists.
- The pill appears only where the host shows composer pills (not in subagent
  sessions). The plugin never sends a command, message or prompt.

## Development

```sh
npm install
npm run build:gui   # bundles src/psy/init.ts into gui/init.js (esbuild)
```

- `gui/plugin.toml`: manifest. `gui/init.js`: bundled GUI code (committed).
- `dist/index.js`: minimal server half that registers the plugin.

## License

[MIT](./LICENSE)
