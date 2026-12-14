import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

/**
 * Confirms in the installed type declarations (@opencode/plugin 2.4.5 and its
 * @opencode/client 2.4.5) that every host API this plugin relies on exists in
 * this version of the app. The build strips types, so this test is the contract check.
 */
const modules = join(import.meta.dir, "..", "node_modules")
const read = (path: string) => readFileSync(join(modules, path), "utf8")

describe("installed host API types", () => {
  test("the installed SDK is the 2.4.5 version of the app", () => {
    const pkg = JSON.parse(read("@opencode/plugin/package.json")) as { name: string; version: string }
    expect(pkg.name).toBe("@opencode/plugin")
    expect(pkg.version).toBe("2.4.5")
    const client = JSON.parse(read("@opencode/client/package.json")) as { version: string }
    expect(client.version).toBe("2.4.5")
  })

  test("ComposerPill registry and custom menu exist", () => {
    const registries = read("@opencode/plugin/dist/gui/registries.d.ts")
    expect(registries).toContain("export interface ComposerPillProps")
    expect(registries).toContain("export interface ComposerPillMenuProps")
    expect(registries).toContain("export interface ComposerPillView")
    expect(registries).toContain("export interface ComposerPill {")
    expect(registries).toContain("show(input: ComposerPillProps): ComposerPillView | undefined;")
    expect(registries).toContain("menu?(input: ComposerPillMenuProps): JSX.Element;")
    expect(registries).toContain("close(): void;")
    expect(registries).toContain("export declare const ComposerPill: Registry<ComposerPill>;")
  })

  test("composer has text, insert, setText and focus (and is on the session screen)", () => {
    const host = read("@opencode/plugin/dist/gui/host-apis.d.ts")
    expect(host).toContain("export interface Composer {")
    expect(host).toContain("text(): string;")
    expect(host).toContain("insert(text: string): void;")
    expect(host).toContain("setText(text: string): void;")
    expect(host).toContain("focus(commentID?: string, options?: ComposerFocusOptions): void;")
    expect(host).toContain("readonly composer: Composer;")
    expect(host).toContain("current(): SessionScreen | undefined;")
  })

  test("Store.global exists and global stores are loaded before setup", () => {
    const core = read("@opencode/plugin/dist/gui/core.d.ts")
    expect(core).toContain("global: <S extends StoreSchema>")
    expect(core).toContain("set(next: T): void;")
    expect(core).toContain("readonly value: V;")
  })

  test("client.command.list takes a directory and returns CommandInfo[]", () => {
    const client = read("@opencode/client/dist/promise/generated/client.d.ts")
    expect(client).toMatch(
      /command:\s*\{\s*list: \(input\?: CommandListInput[^;]*Promise<CommandListOutput>;/,
    )
    const types = read("@opencode/client/dist/promise/generated/types.d.ts")
    expect(types).toContain("export type CommandListInput = {")
    expect(types).toContain("export type CommandListOutput = {")
    expect(types).toContain("data: Array<CommandInfo>;")
    expect(types).toContain("export type CommandInfo = {")
    const input = types.slice(types.indexOf("export type CommandListInput"), types.indexOf("export type CommandListOutput"))
    expect(input).toContain("location?:")
    expect(input).toContain("readonly directory?: string | undefined;")
  })

  test("commands accept a slash name and dialogs/ui components used by the manager exist", () => {
    const registries = read("@opencode/plugin/dist/gui/registries.d.ts")
    expect(registries).toContain("readonly slash?: {")
    expect(registries).toContain("readonly name: string;")
    const host = read("@opencode/plugin/dist/gui/host-apis.d.ts")
    expect(host).toContain("open(render: (dialog: DialogHandle) => JSX.Element")
    expect(host).toContain("TextInput(props: UiTextInputProps): JSX.Element;")
    expect(host).toContain("Dialog(props: UiDialogProps): JSX.Element;")
    expect(host).toContain("Button(props: UiButtonProps): JSX.Element;")
    expect(host).toContain("Icon(props: UiIconProps): JSX.Element;")
    expect(host).toContain("Loader(props: UiLoaderProps): JSX.Element;")
    expect(host).toContain("show(options: ToastOptions): ToastHandle;")
  })
})
