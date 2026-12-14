import { composeFavoriteText, normalizeCommandName } from "./logic"

/** The part of the host composer this plugin touches. There is no send here. */
export interface ComposerLike {
  text(): string
  insert(text: string): void
  setText(text: string): void
  focus(): void
}

/**
 * Fills the composer with a favorite command and moves focus to it. Nothing is
 * sent. With an empty composer the text is inserted (typing-like, so a draft
 * still loading is never replaced); with any text already typed, the draft is
 * rewritten as `/name ` followed by that text, which becomes the argument.
 */
export function fillFavorite(composer: ComposerLike, name: unknown): boolean {
  const clean = normalizeCommandName(name)
  if (!clean) return false
  const current = composer.text()
  if (current === "") {
    composer.insert(`${composeFavoriteText("", clean)}`)
  } else {
    composer.setText(composeFavoriteText(current, clean))
  }
  composer.focus()
  return true
}
