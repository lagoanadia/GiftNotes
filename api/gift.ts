import { del, list, put } from '@vercel/blob'

// One file per gift: gifts/<productId>/<random>.json. Never overwritten, so no stale reads.
const GIFT_PREFIX = 'gifts/'
const prefixFor = (id: string) => `${GIFT_PREFIX}${encodeURIComponent(id)}/`

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const productId = String(body?.productId ?? '').slice(0, 80)
  const by = String(body?.name ?? '').trim().slice(0, 60)
  if (!productId || !by) return new Response('Falta el nombre', { status: 400 })
  const { blobs } = await list({ prefix: prefixFor(productId) })
  if (blobs.length) return new Response('Ya lo regala alguien', { status: 409 })
  await put(`${prefixFor(productId)}g.json`, JSON.stringify({ by, hidden: !!body?.hidden }), {
    access: 'public', addRandomSuffix: true, contentType: 'application/json',
  })
  return Response.json({ ok: true })
}

export async function DELETE(request: Request) {
  if (!process.env.ADMIN_PASSWORD || request.headers.get('x-admin-password') !== process.env.ADMIN_PASSWORD) {
    return new Response('Contraseña incorrecta', { status: 401 })
  }
  const productId = new URL(request.url).searchParams.get('productId') ?? ''
  const { blobs } = await list({ prefix: prefixFor(productId) })
  if (blobs.length) await del(blobs.map((b) => b.url))
  return Response.json({ ok: true })
}
