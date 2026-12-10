export async function POST(request: Request) {
  const ok = request.headers.get('x-admin-password') === process.env.ADMIN_PASSWORD
  return new Response(null, { status: ok ? 204 : 401 })
}
