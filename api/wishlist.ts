import { del, list, put } from '@vercel/blob'
import { getOwner, accountExists, authUser, cleanUser, dataPrefix, giftPrefix } from './_lib.js'

// Every save writes a NEW file (random suffix), so the CDN can never serve a stale copy.
type GiftRecord = { by: string; hidden: boolean }

async function latestData(u: string, owner: string) {
  const { blobs } = await list({ prefix: dataPrefix(u, owner) })
  blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt))
  return blobs
}

/** GET ?u=name (default: the owner). The wishlist's own user also sees who gives what. */
export async function GET(request: Request) {
  const owner = await getOwner()
  const u = cleanUser(new URL(request.url).searchParams.get('u')) || owner
  try {
    if (!(await accountExists(u, owner, false))) return new Response('No existe', { status: 404 })
    const mine = (await authUser(request)) === u
    const gp = giftPrefix(u, owner)
    const [data, giftList] = await Promise.all([latestData(u, owner), list({ prefix: gp })])
    const dataJson = data[0] ? await (await fetch(data[0].url)).json() : null
    const gifts: Record<string, true | string> = {}
    await Promise.all(giftList.blobs.map(async (b) => {
      const id = decodeURIComponent(b.pathname.slice(gp.length).split('/')[0])
      if (!mine) { gifts[id] = true; return }
      const g = (await (await fetch(b.url)).json()) as GiftRecord
      gifts[id] = g.hidden ? 'Secreto 🤫' : g.by
    }))
    return Response.json({ user: u, data: dataJson, gifts }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json({ user: u, data: null, gifts: {} })
  }
}

/** PUT saves the logged-in user's own wishlist. */
export async function PUT(request: Request) {
  const u = await authUser(request)
  if (!u) return new Response('Inicia sesión', { status: 401 })
  const owner = await getOwner()
  const data = await request.json()
  if (!data || !Array.isArray(data.categories)) return new Response('Datos no válidos', { status: 400 })
  const old = await latestData(u, owner)
  await put(`${dataPrefix(u, owner)}.json`, JSON.stringify(data), { access: 'public', addRandomSuffix: true, contentType: 'application/json' })
  const stale = old.slice(5).map((b) => b.url) // keep a few previous versions as backup
  if (stale.length) await del(stale)
  return Response.json({ ok: true })
}
