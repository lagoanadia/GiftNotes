import { del, list, put } from '@vercel/blob'
import { getOwner, accountExists, authUser, cleanUser, giftPrefix } from './_lib.js'

// One file per gift: <giftPrefix>/<productId>/<random>.json. Never overwritten, so no stale reads.
const prefixFor = (u: string, owner: string, id: string) => `${giftPrefix(u, owner)}${encodeURIComponent(id)}/`

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const owner = await getOwner()
  const u = cleanUser(body?.user) || owner
  const productId = String(body?.productId ?? '').slice(0, 80)
  const by = String(body?.name ?? '').trim().slice(0, 60)
  if (!productId || !by) return new Response('Falta el nombre', { status: 400 })
  if (!(await accountExists(u, owner, false))) return new Response('No existe', { status: 404 })
  const { blobs } = await list({ prefix: prefixFor(u, owner, productId) })
  if (blobs.length) return new Response('Ya lo regala alguien', { status: 409 })
  await put(`${prefixFor(u, owner, productId)}g.json`, JSON.stringify({ by, hidden: !!body?.hidden }), {
    access: 'public', addRandomSuffix: true, contentType: 'application/json',
  })
  return Response.json({ ok: true })
}

/** Only the wishlist's own user can free a gift. */
export async function DELETE(request: Request) {
  const u = await authUser(request)
  if (!u) return new Response('Inicia sesión', { status: 401 })
  const owner = await getOwner()
  const productId = new URL(request.url).searchParams.get('productId') ?? ''
  const { blobs } = await list({ prefix: prefixFor(u, owner, productId) })
  if (blobs.length) await del(blobs.map((b) => b.url))
  return Response.json({ ok: true })
}
