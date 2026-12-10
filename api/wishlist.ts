import { del, list, put } from '@vercel/blob'
import { OWNER, accountExists, authUser, cleanUser, dataPrefix, giftPrefix } from './_lib.js'

// Every save writes a NEW file (random suffix), so the CDN can never serve a stale copy.
type GiftRecord = { by: string; hidden: boolean }

async function latestData(u: string) {
  const { blobs } = await list({ prefix: dataPrefix(u) })
  blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt))
  return blobs
}

/** GET ?u=name (default: the owner). The wishlist's own user also sees who gives what. */
export async function GET(request: Request) {
  const u = cleanUser(new URL(request.url).searchParams.get('u')) || OWNER
  try {
    if (u !== OWNER && !(await accountExists(u))) return new Response('No existe', { status: 404 })
    const mine = authUser(request) === u
    const gp = giftPrefix(u)
    const [data, giftList] = await Promise.all([latestData(u), list({ prefix: gp })])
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
  const u = authUser(request)
  if (!u) return new Response('Inicia sesión', { status: 401 })
  const data = await request.json()
  if (!data || !Array.isArray(data.categories)) return new Response('Datos no válidos', { status: 400 })
  const old = await latestData(u)
  await put(`${dataPrefix(u)}.json`, JSON.stringify(data), { access: 'public', addRandomSuffix: true, contentType: 'application/json' })
  const stale = old.slice(5).map((b) => b.url) // keep a few previous versions as backup
  if (stale.length) await del(stale)
  return Response.json({ ok: true })
}
