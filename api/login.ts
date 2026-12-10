import { authUser, checkPassword, cleanUser, makeToken } from './_lib.js'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (!body) { // old admin check by header
    return new Response(null, { status: (await authUser(request)) ? 204 : 401 })
  }
  const u = cleanUser(body.username)
  if (!u || !(await checkPassword(u, String(body.password ?? '')))) {
    return new Response('Usuario o contraseña incorrectos', { status: 401 })
  }
  return Response.json({ username: u, token: makeToken(u) })
}
