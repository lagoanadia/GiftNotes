import { useCallback, useEffect, useState } from 'react'
import fallback from './wishlist.json'
import type { Category, Gifts, TabColor, Wishlist } from './types'

const COLORS: TabColor[] = ['rosa', 'amarillo', 'verde', 'azul']

/** Fills in fields that older saved data may lack. */
export function normalize(raw: Partial<Wishlist> | null): Wishlist {
  const d = (raw && Array.isArray(raw.categories) ? raw : fallback) as Partial<Wishlist>
  return {
    subtitle: d.subtitle ?? '',
    title: d.title ?? 'Mi wishlist',
    intro: d.intro ?? '',
    avatar: d.avatar,
    categories: (d.categories ?? []).map((c: Partial<Category>, i: number) => ({
      id: c.id ?? `s${i}`,
      name: c.name ?? '',
      color: COLORS.includes(c.color as TabColor) ? (c.color as TabColor) : COLORS[i % 4],
      description: c.description ?? '',
      products: c.products ?? [],
    })),
  }
}

export async function fetchWishlist(password?: string) {
  try {
    const r = await fetch('/api/wishlist', { headers: password ? { 'x-admin-password': password } : {} })
    if (!r.ok) throw new Error()
    const j = await r.json()
    return { data: normalize(j.data), gifts: (j.gifts ?? {}) as Gifts }
  } catch {
    return { data: normalize(null), gifts: {} as Gifts }
  }
}

export function useWishlist() {
  const [data, setData] = useState<Wishlist | null>(null)
  const [gifts, setGifts] = useState<Gifts>({})
  const reload = useCallback(async () => {
    const r = await fetchWishlist()
    setData(r.data); setGifts(r.gifts)
  }, [])
  useEffect(() => { void reload() }, [reload])
  return { data, gifts, setGifts, reload }
}
