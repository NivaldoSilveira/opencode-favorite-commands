import { Schema } from "effect"

/**
 * Global favorites store, shared by every folder and session. `commands` holds
 * the command names without the leading slash, in the order they were saved.
 * A favorite that does not exist in a folder's command list stays stored; the
 * menu only filters what it shows.
 */
export const FavoritesSchema = Schema.Struct({
  commands: Schema.Array(Schema.String),
})

export interface FavoritesState {
  commands: string[]
}

export const FAVORITES_INITIAL: FavoritesState = {
  commands: [],
}
