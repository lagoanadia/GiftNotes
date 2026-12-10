import { del, list, put } from '@vercel/blob'

// Every save writes a NEW file (random suffix), so the CDN can never serve a stale copy.
// The newest file under data/wishlist- wins; older ones are cleaned up.
const DATA_PREFIX = 'data/wishlist-'
const GIFT_PREFIX = 'gifts/'
type GiftRecord = { by: string; hidden: boolean }

const isAdmin = (r: Request) =>
  !!process.env.ADMIN_PASSWORD && r.headers.get('x-admin-password') === process.env.ADMIN_PASSWORD

async function latestData() {
  const { blobs } = await list({ prefix: DATA_PREFIX })
  blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt))
  return blobs
}

export async function GET(request: Request) {
  try {
    const admin = isAdmin(request)
    const [data, giftList] = await Promise.all([latestData(), list({ prefix: GIFT_PREFIX })])
    const dataJson = data[0] ? await (await fetch(data[0].url)).json() : null
    const gifts: Record<string, true | string> = {}
    await Promise.all(giftList.blobs.map(async (b) => {
      const id = decodeURIComponent(b.pathname.slice(GIFT_PREFIX.length).split('/')[0])
      if (!admin) { gifts[id] = true; return }
      const g = (await (await fetch(b.url)).json()) as GiftRecord
      gifts[id] = g.hidden ? 'Secreto 🤫' : g.by
    }))
    return Response.json({ data: dataJson, gifts }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json({ data: null, gifts: {} })
  }
}

export async function PUT(request: Request) {
  if (!isAdmin(request)) return new Response('Contraseña incorrecta', { status: 401 })
  const data = await request.json()
  if (!data || !Array.isArray(data.categories)) return new Response('Datos no válidos', { status: 400 })
  const old = await latestData()
  await put(`${DATA_PREFIX}.json`, JSON.stringify(data), { access: 'public', addRandomSuffix: true, contentType: 'application/json' })
  const stale = old.slice(5).map((b) => b.url) // keep a few previous versions as backup
  if (stale.length) await del(stale)
  return Response.json({ ok: true })
}
