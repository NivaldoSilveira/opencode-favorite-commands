import { describe, expect, test } from "bun:test"
import { en, localeOf, pt, tr } from "../src/i18n"

const placeholders = (value: string) => [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()

describe("i18n", () => {
  test("English and Brazilian Portuguese have the same keys and no empty text", () => {
    expect(Object.keys(pt).sort()).toEqual(Object.keys(en).sort())
    for (const [key, value] of [...Object.entries(pt), ...Object.entries(en)]) {
      expect(value.trim().length, key).toBeGreaterThan(0)
    }
  })

  test("placeholders match between the two languages", () => {
    for (const key of Object.keys(en)) {
      expect(placeholders(pt[key as keyof typeof pt]), key).toEqual(placeholders(en[key]))
    }
  })

  test("resolves by locale, with English as fallback", () => {
    const ctx = (locale: string | undefined) => ({ locale: { locale: () => locale } })
    expect(tr(ctx("pt-BR"), "favorites.pill.label")).toBe("Favoritos")
    expect(tr(ctx("pt"), "favorites.pill.label")).toBe("Favoritos")
    expect(tr(ctx("en"), "favorites.pill.label")).toBe("Favorites")
    expect(tr(ctx("en-US"), "favorites.pill.label")).toBe("Favorites")
    expect(tr(ctx("en-US"), "favorites.manage")).toBe("Manage favorites")
    expect(tr(ctx("pt-BR"), "favorites.manage")).toBe("Gerenciar favoritos")
    expect(tr(ctx("pt-BR"), "favorites.manager.filter").replace("{count}", "3")).toBe(
      "Só favoritos (3)",
    )
    expect(tr(ctx("en"), "favorites.manager.filter").replace("{count}", "3")).toBe(
      "Favorites only (3)",
    )
    expect(tr(ctx("pt-BR"), "favorites.manager.noFavorites")).toBe(
      "Nenhum comando favorito salvo.",
    )
    expect(tr(ctx("en"), "favorites.manager.noFavorites")).toBe("No saved favorite commands.")
    expect(tr(ctx("fr"), "favorites.pill.label")).toBe("Favorites")
    expect(tr(ctx(undefined), "favorites.pill.label")).toBe("Favorites")
    expect(tr({}, "favorites.unknown.key")).toBe("favorites.unknown.key")
  })

  test("localeOf tolerates a missing host locale", () => {
    expect(localeOf(undefined)).toBe("en")
    expect(localeOf({})).toBe("en")
    expect(localeOf({ locale: { locale: () => "pt-BR" } })).toBe("pt-BR")
    expect(
      localeOf({
        locale: {
          locale: () => {
            throw new Error("not ready")
          },
        },
      }),
    ).toBe("en")
  })
})
