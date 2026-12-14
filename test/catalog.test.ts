import { describe, expect, test } from "bun:test"
import { createCatalog } from "../src/catalog"

function source(client: any, directory: string | undefined = "C:/dev/a") {
  return { client, serverId: "sidecar", directory }
}

describe("command catalog", () => {
  test("reads, sorts and caches the command list per folder", async () => {
    const calls: unknown[] = []
    const client = {
      command: {
        list: async (input: unknown) => {
          calls.push(input)
          return { data: [{ name: "zebra" }, { name: "/alpha", description: " first " }] }
        },
      },
    }
    const catalog = createCatalog(60_000)
    const src = source(client)
    await catalog.ensure(src)
    expect(calls).toEqual([{ location: { directory: "C:/dev/a" } }])
    expect(catalog.entry("sidecar", "C:/dev/a")).toMatchObject({
      commands: [
        { name: "alpha", description: "first" },
        { name: "zebra" },
      ],
    })
    expect(catalog.entry("sidecar", "C:/dev/a")!.error).toBeUndefined()
    expect(catalog.entry("sidecar", "C:/dev/a")!.at).toBeGreaterThan(0)

    await catalog.ensure(src)
    expect(calls).toHaveLength(1)
    expect(catalog.entry("sidecar", "C:/dev/b")).toBeUndefined()

    await catalog.ensure(source(client, "C:/dev/b"))
    expect(calls).toEqual([
      { location: { directory: "C:/dev/a" } },
      { location: { directory: "C:/dev/b" } },
    ])
  })

  test("a cached empty list is a success and is not shown as an error", async () => {
    const client = { command: { list: async () => ({ data: [] }) } }
    const catalog = createCatalog(60_000)
    await catalog.ensure(source(client))
    expect(catalog.entry("sidecar", "C:/dev/a")).toEqual({
      commands: [],
      at: expect.any(Number),
    })
    expect(catalog.entry("sidecar", "C:/dev/a")!.at).toBeGreaterThan(0)
  })

  test("a failure records the error, keeps the previous list and retries only when forced", async () => {
    const calls: unknown[] = []
    let fail = false
    const client = {
      command: {
        list: async (input: unknown) => {
          calls.push(input)
          if (fail) throw new Error("server offline")
          return { data: [{ name: "review", description: "Review" }] }
        },
      },
    }
    const catalog = createCatalog(60_000)
    const src = source(client)
    await catalog.ensure(src)

    fail = true
    const before = catalog.entry("sidecar", "C:/dev/a")!
    await catalog.ensure(src, { force: true })
    const failed = catalog.entry("sidecar", "C:/dev/a")!
    expect(failed.error).toBe("server offline")
    expect(failed.commands).toEqual(before.commands)
    expect(failed.at).toBe(before.at)

    // Automatic reads do not retry a recorded error in a loop.
    await catalog.ensure(src)
    expect(calls).toHaveLength(2)

    fail = false
    await catalog.ensure(src, { force: true })
    const recovered = catalog.entry("sidecar", "C:/dev/a")!
    expect(recovered.error).toBeUndefined()
    expect(recovered.commands).toEqual([{ name: "review", description: "Review" }])
    expect(calls).toHaveLength(3)
  })

  test("a missing client or command.list becomes a recorded error, not a rejection", async () => {
    const catalog = createCatalog()
    await catalog.ensure(source(undefined))
    expect(catalog.entry("sidecar", "C:/dev/a")).toMatchObject({
      commands: [],
      at: 0,
      error: "command.list unavailable",
    })
    await catalog.ensure(source({ command: {} }, "C:/dev/b"))
    expect(catalog.entry("sidecar", "C:/dev/b")).toMatchObject({
      commands: [],
      at: 0,
      error: "command.list unavailable",
    })
  })
})
