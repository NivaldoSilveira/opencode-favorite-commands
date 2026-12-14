# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
this project adheres to [Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-12-14

### Added

- Favorites pill (`ComposerPill`) above the session composer, with a menu that
  lists only the favorite commands available in the current folder.
- Clicking a favorite fills the composer with `/name ` and moves focus to it,
  without sending. Text already typed is preserved as the command's argument.
- **Manage favorites** dialog with search and checkboxes, listing the commands
  from `client.command.list` for the current session's folder.
- **Favorites only (N)** filter in the Manage favorites dialog, combining with
  the search and keeping favorites saved outside the folder visible in their own
  section.
- Global plugin store for favorites; favorites missing from the current folder
  stay saved, are hidden from the menu and are listed separately in the dialog.
- Empty state in the pill menu showing **Manage favorites**.
- `/favorites` slash command and command palette entry that open the management
  dialog.
- English and Brazilian Portuguese UI, with English as the fallback.
- Tests for logic, composer filling, i18n parity and the installed host API
  contract (`@opencode/plugin` 2.4.5).

### Documentation

- State clearly that npm installation goes in the **global** `opencode.jsonc`:
  a project-level `opencode.json` loads only the server part, without the GUI.
- Document npm as the recommended install, the local folder alternative with a
  junction/symlink, and the `opencode plugin -g` CLI alternative.
- Reserve `docs/favorites-pill.png` and `docs/manage-favorites.png` for the
  screenshots shown in the package README.
