import { useCallback, useEffect, useState } from 'react'
import fallback from './wishlist.json'
import { authHeaders } from './auth'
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
    theme: typeof d.theme === 'string' ? d.theme : undefined,
    categories: (d.categories ?? []).map((c: Partial<Category>, i: number) => ({
      id: c.id ?? `s${i}`,
      name: c.name ?? '',
      color: COLORS.includes(c.color as TabColor) ? (c.color as TabColor) : COLORS[i % 4],
      description: c.description ?? '',
      products: c.products ?? [],
    })),
  }
}

type Got = { user: string; data: Wishlist; gifts: Gifts }
const CACHE = new Map<string, Got>()
/** Last loaded copy, so switching pages paints at once while it refreshes. */
export const cached = (user = '') => CACHE.get(user)
export function setCached(user: string, data: Wishlist) {
  for (const [k, v] of CACHE) if (k === user || v.user === user) CACHE.set(k, { ...v, data })
  if (!CACHE.has(user)) CACHE.set(user, { user, data, gifts: {} })
}

/** user '' = the original wishlist at "/". notFound = that user doesn't exist. */
export async function fetchWishlist(user = '') {
  try {
    const r = await fetch(`/api/wishlist${user ? `?u=${encodeURIComponent(user)}` : ''}`, { headers: authHeaders() })
    if (r.status === 404) return { user, data: null, gifts: {} as Gifts, notFound: true }
    if (!r.ok) throw new Error()
    const j = await r.json()
    const got = { user: String(j.user ?? user), data: normalize(j.data), gifts: (j.gifts ?? {}) as Gifts }
    CACHE.set(user, got); CACHE.set(got.user, got)
    return { user: String(j.user ?? user), data: normalize(j.data), gifts: (j.gifts ?? {}) as Gifts, notFound: false }
  } catch {
    return { user, data: normalize(null), gifts: {} as Gifts, notFound: false }
  }
}

export function useWishlist(user = '') {
  const c = cached(user)
  const [data, setData] = useState<Wishlist | null>(c?.data ?? null)
  const [gifts, setGifts] = useState<Gifts>(c?.gifts ?? {})
  const [owner, setOwner] = useState(c?.user ?? '')
  const [notFound, setNotFound] = useState(false)
  const reload = useCallback(async () => {
    const r = await fetchWishlist(user)
    setData(r.data); setGifts(r.gifts); setOwner(r.user); setNotFound(r.notFound)
  }, [user])
  useEffect(() => {
    const k = cached(user)
    if (k) { setData(k.data); setGifts(k.gifts); setOwner(k.user) } else setData(null)
    void reload()
  }, [reload]) // eslint-disable-line react-hooks/exhaustive-deps
  return { data, gifts, setGifts, reload, owner, notFound }
}
