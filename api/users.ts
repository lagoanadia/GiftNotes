import { put } from '@vercel/blob'
import { USER_RE, accountExists, cleanUser, createAccount, dataPrefix, makeToken } from './_lib.js'

/** GET ?check=name -> { exists, valid } */
export async function GET(request: Request) {
  const u = cleanUser(new URL(request.url).searchParams.get('check'))
  if (!USER_RE.test(u)) return Response.json({ valid: false, exists: false })
  return Response.json({ valid: true, exists: await accountExists(u) }, { headers: { 'Cache-Control': 'no-store' } })
}

/** POST { username, password } -> creates the account and an empty wishlist. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const u = cleanUser(body?.username)
  const pw = String(body?.password ?? '')
  if (!USER_RE.test(u)) return new Response('Usuario: 3-20 letras, números, . _ -', { status: 400 })
  if (pw.length < 4) return new Response('La contraseña necesita al menos 4 caracteres', { status: 400 })
  if (await accountExists(u)) return new Response('Ese usuario ya existe', { status: 409 })
  await createAccount(u, pw)
  const empty = { subtitle: '', title: `Wishlist de ${u}`, intro: '', categories: [] }
  await put(`${dataPrefix(u)}.json`, JSON.stringify(empty), { access: 'public', addRandomSuffix: true, contentType: 'application/json' })
  return Response.json({ username: u, token: makeToken(u) })
}
