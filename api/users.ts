import { put } from '@vercel/blob'
import { USER_RE, accountExists, authUser, cleanUser, createAccount, dataPrefix, getOwner, makeToken, renameUser, checkPassword, setPassword, deleteUser } from './_lib.js'

/** GET ?check=name -> { exists, valid } */
export async function GET(request: Request) {
  const u = cleanUser(new URL(request.url).searchParams.get('check'))
  if (!USER_RE.test(u)) return Response.json({ valid: false, exists: false })
  return Response.json({ valid: true, exists: await accountExists(u) }, { headers: { 'Cache-Control': 'no-store' } })
}

/** POST { username, password } -> creates the account and an empty wishlist. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (body?.action === 'password') return changePassword(request, String(body?.old ?? ''), String(body?.password ?? ''))
  if (body?.action === 'delete') return removeMe(request, String(body?.password ?? ''))
  if (body?.action === 'rename') return rename(request, cleanUser(body?.to))
  const u = cleanUser(body?.username)
  const pw = String(body?.password ?? '')
  if (!USER_RE.test(u)) return new Response('Usuario: 3-20 letras, números, . _ -', { status: 400 })
  if (pw.length < 4) return new Response('La contraseña necesita al menos 4 caracteres', { status: 400 })
  if (await accountExists(u)) return new Response('Ese usuario ya existe', { status: 409 })
  await createAccount(u, pw)
  const empty = { subtitle: '', title: `Wishlist de ${u}`, intro: '', categories: [] }
  await put(`${dataPrefix(u, await getOwner())}.json`, JSON.stringify(empty), { access: 'public', addRandomSuffix: true, contentType: 'application/json' })
  return Response.json({ username: u, token: makeToken(u) })
}

/** Change my username: moves my data and friends to the new name and returns a new session. */
async function rename(request: Request, to: string) {
  const me = await authUser(request)
  if (!me) return new Response('Inicia sesión', { status: 401 })
  if (!USER_RE.test(to)) return new Response('Usuario: 3-20 letras, números, . _ -', { status: 400 })
  if (to === me) return Response.json({ username: me, token: makeToken(me) })
  if (await accountExists(to)) return new Response('Ese usuario ya existe', { status: 409 })
  await renameUser(me, to)
  return Response.json({ username: to, token: makeToken(to) })
}

async function changePassword(request: Request, old: string, pw: string) {
  const me = await authUser(request)
  if (!me) return new Response('Inicia sesión', { status: 401 })
  if (!(await checkPassword(me, old))) return new Response('Contraseña actual incorrecta', { status: 401 })
  if (pw.length < 4) return new Response('Mínimo 4 caracteres', { status: 400 })
  await setPassword(me, pw)
  return new Response(null, { status: 204 })
}

async function removeMe(request: Request, pw: string) {
  const me = await authUser(request)
  if (!me) return new Response('Inicia sesión', { status: 401 })
  if (me === await getOwner()) return new Response('La cuenta principal no se puede borrar', { status: 403 })
  if (!(await checkPassword(me, pw))) return new Response('Contraseña incorrecta', { status: 401 })
  await deleteUser(me)
  return new Response(null, { status: 204 })
}
