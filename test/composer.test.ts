import { describe, expect, test } from "bun:test"
import { fillFavorite } from "../src/composer"

function fakeComposer(initial: string) {
  let text = initial
  const calls = { insert: [] as string[], setText: [] as string[], focus: 0, send: 0 }
  return {
    calls,
    current: () => text,
    text: () => text,
    insert(value: string) {
      calls.insert.push(value)
      text += value
    },
    setText(value: string) {
      calls.setText.push(value)
      text = value
    },
    focus() {
      calls.focus += 1
    },
    // Not part of ComposerLike; if the plugin ever tried to send, this would count.
    send() {
      calls.send += 1
    },
  }
}

describe("fillFavorite", () => {
  test("empty composer: inserts '/name ' and focuses, without sending", () => {
    const composer = fakeComposer("")
    expect(fillFavorite(composer as any, "review")).toBe(true)
    expect(composer.current()).toBe("/review ")
    expect(composer.calls.insert).toEqual(["/review "])
    expect(composer.calls.setText).toEqual([])
    expect(composer.calls.focus).toBe(1)
    expect(composer.calls.send).toBe(0)
  })

  test("typed text: becomes the argument, is not erased, and is never sent", () => {
    const composer = fakeComposer("fix the login bug")
    expect(fillFavorite(composer as any, "/review")).toBe(true)
    expect(composer.current()).toBe("/review fix the login bug")
    expect(composer.calls.setText).toEqual(["/review fix the login bug"])
    expect(composer.calls.insert).toEqual([])
    expect(composer.calls.focus).toBe(1)
    expect(composer.calls.send).toBe(0)
  })

  test("whitespace-only composer gets just the command with the trailing space", () => {
    const composer = fakeComposer("   ")
    expect(fillFavorite(composer as any, "init")).toBe(true)
    expect(composer.current()).toBe("/init ")
    expect(composer.calls.focus).toBe(1)
    expect(composer.calls.send).toBe(0)
  })

  test("an invalid name changes nothing", () => {
    const composer = fakeComposer("keep me")
    expect(fillFavorite(composer as any, "  ")).toBe(false)
    expect(composer.current()).toBe("keep me")
    expect(composer.calls.insert).toEqual([])
    expect(composer.calls.setText).toEqual([])
    expect(composer.calls.focus).toBe(0)
  })
})
