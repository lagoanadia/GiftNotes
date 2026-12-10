import { put } from '@vercel/blob'

export async function POST(request: Request) {
  if (request.headers.get('x-admin-password') !== process.env.ADMIN_PASSWORD) {
    return new Response('Contraseña incorrecta', { status: 401 })
  }
  const blob = await put('images/foto.jpg', await request.arrayBuffer(), {
    access: 'public', addRandomSuffix: true, contentType: 'image/jpeg',
  })
  return Response.json({ url: blob.url })
}
