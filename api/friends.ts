import { del, list, put } from '@vercel/blob'
import { USER_RE, accountExists, authUser, cleanUser } from './_lib.js'

// One small file per relation, under folders named after the users:
//   social/req/<to>/<from>/…      pending request (incoming for <to>)
//   social/out/<from>/<to>/…      same request, outgoing for <from>
//   social/friends/<a>/<b>/…      a and b are friends (written both ways)
const REQ = (to: string, from = '') => `social/req/${to}/${from ? `${from}/` : ''}`
const OUT = (from: string, to = '') => `social/out/${from}/${to ? `${to}/` : ''}`
const FR = (a: string, b = '') => `social/friends/${a}/${b ? `${b}/` : ''}`
const opts = { access: 'public' as const, addRandomSuffix: true, contentType: 'application/json' }

async function names(prefix: string) {
  const { blobs } = await list({ prefix })
  return [...new Set(blobs.map((b) => b.pathname.slice(prefix.length).split('/')[0]))].sort()
}
async function wipe(prefix: string) {
  const { blobs } = await list({ prefix })
  if (blobs.length) await del(blobs.map((b) => b.url))
}
async function befriend(a: string, b: string) {
  await Promise.all([
    put(`${FR(a, b)}f.json`, '{}', opts), put(`${FR(b, a)}f.json`, '{}', opts),
    wipe(REQ(a, b)), wipe(REQ(b, a)), wipe(OUT(a, b)), wipe(OUT(b, a)),
  ])
}

export async function GET(request: Request) {
  const me = await authUser(request)
  if (!me) return new Response('Inicia sesión', { status: 401 })
  const [friends, incoming, outgoing] = await Promise.all([names(FR(me)), names(REQ(me)), names(OUT(me))])
  return Response.json({ friends, incoming, outgoing }, { headers: { 'Cache-Control': 'no-store' } })
}

/** { action: 'request' | 'accept' | 'decline' | 'cancel' | 'remove', user } */
export async function POST(request: Request) {
  const me = await authUser(request)
  if (!me) return new Response('Inicia sesión', { status: 401 })
  const body = await request.json().catch(() => null)
  const other = cleanUser(body?.user)
  const action = String(body?.action ?? '')
  if (!USER_RE.test(other) || other === me) return new Response('Usuario no válido', { status: 400 })

  if (action === 'request') {
    if (!(await accountExists(other))) return new Response(`No existe @${other}`, { status: 404 })
    if ((await list({ prefix: FR(me, other) })).blobs.length) return Response.json({ status: 'friends' })
    // They already asked me: accept straight away.
    if ((await list({ prefix: REQ(me, other) })).blobs.length) { await befriend(me, other); return Response.json({ status: 'friends' }) }
    if ((await list({ prefix: REQ(other, me) })).blobs.length) return Response.json({ status: 'pending' })
    await Promise.all([put(`${REQ(other, me)}r.json`, '{}', opts), put(`${OUT(me, other)}o.json`, '{}', opts)])
    return Response.json({ status: 'pending' })
  }
  if (action === 'accept') {
    if (!(await list({ prefix: REQ(me, other) })).blobs.length) return new Response('No hay solicitud', { status: 404 })
    await befriend(me, other)
    return Response.json({ status: 'friends' })
  }
  if (action === 'decline') { await Promise.all([wipe(REQ(me, other)), wipe(OUT(other, me))]); return Response.json({ status: 'none' }) }
  if (action === 'cancel') { await Promise.all([wipe(REQ(other, me)), wipe(OUT(me, other))]); return Response.json({ status: 'none' }) }
  if (action === 'remove') { await Promise.all([wipe(FR(me, other)), wipe(FR(other, me))]); return Response.json({ status: 'none' }) }
  return new Response('Acción no válida', { status: 400 })
}
