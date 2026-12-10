import { put } from '@vercel/blob'
import { authUser } from './_lib.js'

export async function POST(request: Request) {
  const u = await authUser(request)
  if (!u) return new Response('Inicia sesión', { status: 401 })
  const blob = await put(`images/${u}/foto.jpg`, await request.arrayBuffer(), {
    access: 'public', addRandomSuffix: true, contentType: 'image/jpeg',
  })
  return Response.json({ url: blob.url })
}
