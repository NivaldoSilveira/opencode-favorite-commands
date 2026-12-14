import { describe, expect, test } from "bun:test"
import { Schema } from "effect"
import {
  catalogKey,
  commandSlash,
  composeFavoriteText,
  filterCommands,
  filterManagerCommands,
  isFavorite,
  missingFavorites,
  normalizeCommandName,
  parseFavoriteNames,
  sessionOfTabs,
  setFavorite,
  sortCommands,
  sourceOfSession,
  toggleFavorite,
  visibleFavorites,
  type CommandInfo,
} from "../src/logic"
import { FAVORITES_INITIAL, FavoritesSchema } from "../src/store"

describe("command names", () => {
  test("normalizes names with or without the leading slash", () => {
    expect(normalizeCommandName("review")).toBe("review")
    expect(normalizeCommandName("  /review  ")).toBe("review")
    expect(normalizeCommandName("//init")).toBe("init")
    expect(normalizeCommandName(" / ")).toBe("")
    expect(normalizeCommandName("")).toBe("")
    expect(normalizeCommandName(undefined)).toBe("")
    expect(normalizeCommandName(42)).toBe("")
  })

  test("slash form for display", () => {
    expect(commandSlash("review")).toBe("/review")
    expect(commandSlash("/review")).toBe("/review")
    expect(commandSlash("  ")).toBe("")
    expect(commandSlash(null)).toBe("")
  })
})

describe("favorites list", () => {
  test("cleans stored values, drops duplicates and keeps saved order", () => {
    expect(parseFavoriteNames(["/review", " init ", "review", "", 7, "deploy"])).toEqual([
      "review",
      "init",
      "deploy",
    ])
    expect(parseFavoriteNames("review")).toEqual([])
    expect(parseFavoriteNames(undefined)).toEqual([])
    expect(parseFavoriteNames(null)).toEqual([])
  })

  test("checks membership ignoring the leading slash", () => {
    expect(isFavorite(["review"], "review")).toBe(true)
    expect(isFavorite(["review"], "/review")).toBe(true)
    expect(isFavorite(["review"], "init")).toBe(false)
    expect(isFavorite(["review"], "")).toBe(false)
  })

  test("adds without duplicating and keeps the other favorites untouched", () => {
    const before = ["review", "init"]
    const added = setFavorite(before, "/deploy", true)
    expect(added).toEqual(["review", "init", "deploy"])
    expect(before).toEqual(["review", "init"])
    expect(setFavorite(added, "review", true)).toEqual(["review", "init", "deploy"])
    expect(setFavorite(added, "review", false)).toEqual(["init", "deploy"])
    expect(setFavorite(added, "missing", false)).toEqual(["review", "init", "deploy"])
    expect(setFavorite(added, "", true)).toEqual(["review", "init", "deploy"])
  })

  test("toggles on and off", () => {
    expect(toggleFavorite([], "review")).toEqual(["review"])
    expect(toggleFavorite(["/review"], "review")).toEqual([])
    expect(toggleFavorite(["init", "review"], "review")).toEqual(["init"])
  })

  test("decodes the global store and starts empty", () => {
    const decode = Schema.decodeUnknownSync(FavoritesSchema)
    expect(FAVORITES_INITIAL).toEqual({ commands: [] })
    expect(decode({ commands: ["review", "/init"] })).toEqual({ commands: ["review", "/init"] })
    expect(decode({ commands: [] })).toEqual({ commands: [] })
    expect(() => decode({ commands: "review" })).toThrow()
  })
})

describe("command catalog", () => {
  test("sorts alphabetically ignoring case and accents, dropping invalid and duplicates", () => {
    const sorted = sortCommands([
      { name: "Zebra", description: " last " },
      { name: "/árvore", description: "first" },
      { name: "banana" },
      { name: "Zebra", description: "duplicate" },
      { name: "" },
      null,
      { description: "no name" },
    ])
    expect(sorted).toEqual([
      { name: "árvore", description: "first" },
      { name: "banana" },
      { name: "Zebra", description: "last" },
    ])
  })

  test("visible favorites follow the saved order and only include commands of this folder", () => {
    const available = [
      { name: "init", description: "Start" },
      { name: "review", description: "Review changes" },
      { name: "deploy", description: "Deploy" },
    ]
    const saved = ["deploy", "from-other-folder", "init"]
    expect(visibleFavorites(saved, available)).toEqual([
      { name: "deploy", description: "Deploy" },
      { name: "init", description: "Start" },
    ])
    // A favorite missing from this folder is hidden from the menu but not deleted.
    expect(saved).toEqual(["deploy", "from-other-folder", "init"])
    expect(visibleFavorites(saved, [])).toEqual([])
    expect(visibleFavorites([], available)).toEqual([])
  })

  test("missing favorites complement the visible ones and stay sorted", () => {
    const available = [{ name: "init" }, { name: "review" }]
    expect(missingFavorites(["zeta", "review", "alpha", "init"], available)).toEqual([
      "alpha",
      "zeta",
    ])
    expect(missingFavorites(["init"], available)).toEqual([])
  })

  test("search matches name and description, ignoring case, accents and the leading slash", () => {
    const commands: CommandInfo[] = [
      { name: "review", description: "Revisão das alterações" },
      { name: "init", description: "Create project" },
      { name: "deploy", description: "Publish release" },
    ]
    expect(filterCommands(commands, "").map((c) => c.name)).toEqual(["review", "init", "deploy"])
    expect(filterCommands(commands, "/rev").map((c) => c.name)).toEqual(["review"])
    expect(filterCommands(commands, "REVISAO").map((c) => c.name)).toEqual(["review"])
    expect(filterCommands(commands, "alteracoes").map((c) => c.name)).toEqual(["review"])
    expect(filterCommands(commands, "project create").map((c) => c.name)).toEqual(["init"])
    expect(filterCommands(commands, "review deploy")).toEqual([])
    expect(filterCommands(commands, "nothing")).toEqual([])
    // Does not change the received list.
    const list = [...commands]
    filterCommands(commands, "review")
    expect(commands).toEqual(list)
  })

  test("favorites-only filter keeps just saved favorites and combines with search", () => {
    const commands: CommandInfo[] = [
      { name: "review", description: "Revisão das alterações" },
      { name: "init", description: "Create project" },
      { name: "deploy", description: "Publish release" },
    ]
    const saved = ["/review", "deploy", "removed-command"]
    // Off: same as plain search.
    expect(filterManagerCommands(commands, saved, "", false).map((c) => c.name)).toEqual([
      "review",
      "init",
      "deploy",
    ])
    expect(filterManagerCommands(commands, saved, "project", false).map((c) => c.name)).toEqual([
      "init",
    ])
    // On: only checked commands, including ones absent from this folder's list
    // are left to missingFavorites; here only command-list entries are filtered.
    expect(filterManagerCommands(commands, saved, "", true).map((c) => c.name)).toEqual([
      "review",
      "deploy",
    ])
    // Search still applies on top of the filter.
    expect(filterManagerCommands(commands, saved, "release", true).map((c) => c.name)).toEqual([
      "deploy",
    ])
    expect(filterManagerCommands(commands, saved, "project", true)).toEqual([])
    // No favorites saved: empty result, with or without search.
    expect(filterManagerCommands(commands, [], "", true)).toEqual([])
    expect(filterManagerCommands(commands, [], "review", true)).toEqual([])
    // Unchecking removes the item from the next result without touching others.
    const afterUncheck = setFavorite(saved, "review", false)
    expect(filterManagerCommands(commands, afterUncheck, "", true).map((c) => c.name)).toEqual([
      "deploy",
    ])
    expect(filterManagerCommands(commands, setFavorite(afterUncheck, "deploy", false), "", true)).toEqual(
      [],
    )
    // Does not mutate inputs.
    const list = [...commands]
    const savedCopy = [...saved]
    filterManagerCommands(commands, saved, "review", true)
    expect(commands).toEqual(list)
    expect(saved).toEqual(savedCopy)
  })

  test("changing between search and favorites filter is stable", () => {
    const commands: CommandInfo[] = [
      { name: "alpha", description: "First" },
      { name: "beta", description: "Second" },
      { name: "gamma", description: "Third" },
    ]
    const saved = ["gamma", "alpha"]
    expect(filterManagerCommands(commands, saved, "a", true).map((c) => c.name)).toEqual([
      "alpha",
      "gamma",
    ])
    expect(filterManagerCommands(commands, saved, "a", false).map((c) => c.name)).toEqual([
      "alpha",
      "beta",
      "gamma",
    ])
    expect(filterManagerCommands(commands, saved, "", false)).toHaveLength(3)
  })

  test("cache key separates servers and folders", () => {
    expect(catalogKey("sidecar", "C:/dev/a")).toBe("sidecar\nC:/dev/a")
    expect(catalogKey("sidecar", undefined)).toBe("sidecar\n")
    expect(catalogKey("sidecar", "C:/dev/a")).not.toBe(catalogKey("other", "C:/dev/a"))
    expect(catalogKey("sidecar", "C:/dev/a")).not.toBe(catalogKey("sidecar", "C:/dev/b"))
  })

  test("source of a mounted session and of a tab session", () => {
    const client = { command: { list: () => Promise.resolve({ data: [] }) } }
    expect(
      sourceOfSession({ server: { id: "sidecar", client }, directory: "C:/dev/a" }),
    ).toEqual({ client, serverId: "sidecar", directory: "C:/dev/a" })
    expect(
      sourceOfSession({
        server: { id: "sidecar", client },
        location: { directory: "C:/dev/b" },
      }),
    ).toEqual({ client, serverId: "sidecar", directory: "C:/dev/b" })
    expect(sourceOfSession(undefined)).toEqual({
      client: undefined,
      serverId: "server",
      directory: undefined,
    })
  })

  test("fallback tab session skips an active draft tab", () => {
    const client = { command: { list: () => Promise.resolve({ data: [] }) } }
    const first = { server: { id: "sidecar", client }, location: { directory: "C:/dev/a" } }
    const second = { server: { id: "sidecar", client }, location: { directory: "C:/dev/b" } }
    expect(sessionOfTabs([{ active: true }, { active: false, session: first }])).toBe(first)
    expect(sessionOfTabs([{ active: true, session: first }, { active: false, session: second }])).toBe(
      first,
    )
    expect(sessionOfTabs([{ active: false, session: first }, { active: false, session: second }])).toBe(
      first,
    )
    expect(sessionOfTabs([{ active: true }])).toBeUndefined()
    expect(sessionOfTabs(undefined)).toBeUndefined()
  })
})

describe("composer text", () => {
  test("empty composer gets the command ready for arguments", () => {
    expect(composeFavoriteText("", "review")).toBe("/review ")
    expect(composeFavoriteText("", "/review")).toBe("/review ")
    expect(composeFavoriteText("   \n ", "review")).toBe("/review ")
  })

  test("typed text is preserved as the command argument", () => {
    expect(composeFavoriteText("fix the login bug", "review")).toBe("/review fix the login bug")
    expect(composeFavoriteText("  fix the bug  ", "review")).toBe("/review fix the bug")
    expect(composeFavoriteText("linha 1\nlinha 2", "review")).toBe("/review linha 1\nlinha 2")
    expect(composeFavoriteText("revisar sem acentos", "/revisar")).toBe("/revisar revisar sem acentos")
  })

  test("text starting with another command is still preserved as the argument", () => {
    expect(composeFavoriteText("/init my project", "review")).toBe("/review /init my project")
  })

  test("the same command is not duplicated", () => {
    expect(composeFavoriteText("/review fix bug", "review")).toBe("/review fix bug")
    expect(composeFavoriteText("/review  fix bug", "review")).toBe("/review  fix bug")
    expect(composeFavoriteText("/review", "review")).toBe("/review ")
    // A different command whose name starts with the same letters is not "the same command".
    expect(composeFavoriteText("/reviews all", "review")).toBe("/review /reviews all")
  })

  test("an empty favorite name leaves the text unchanged", () => {
    expect(composeFavoriteText("typed", "")).toBe("typed")
    expect(composeFavoriteText("", "/")).toBe("")
  })
})
