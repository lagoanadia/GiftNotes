import { list, put } from '@vercel/blob'
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

/** The original wishlist (served at "/") belongs to this user; its password is ADMIN_PASSWORD. */
export const OWNER = (process.env.OWNER_USER || 'nadia').toLowerCase()
export const USER_RE = /^[a-z0-9_.-]{3,20}$/
const SECRET = process.env.SESSION_SECRET || process.env.BLOB_READ_WRITE_TOKEN || 'dev'

export const cleanUser = (u: unknown) => String(u ?? '').trim().toLowerCase()

/** Blob prefixes: the owner keeps the original paths so nothing has to be migrated. */
export const dataPrefix = (u: string) => (u === OWNER ? 'data/wishlist-' : `users/${u}/data/wishlist-`)
export const giftPrefix = (u: string) => (u === OWNER ? 'gifts/' : `users/${u}/gifts/`)
// accounts/<user>/a-<random>.json: the random suffix keeps the URL (and the hash inside) unguessable.
const accountPrefix = (u: string) => `accounts/${u}/`

export async function accountExists(u: string) {
  if (u === OWNER) return true
  const { blobs } = await list({ prefix: accountPrefix(u) })
  return blobs.length > 0
}

export async function createAccount(u: string, password: string) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 32).toString('hex')
  await put(`${accountPrefix(u)}a.json`, JSON.stringify({ username: u, salt, hash, created: Date.now() }), {
    access: 'public', addRandomSuffix: true, contentType: 'application/json',
  })
}

export async function checkPassword(u: string, password: string) {
  if (u === OWNER) return !!process.env.ADMIN_PASSWORD && password === process.env.ADMIN_PASSWORD
  const { blobs } = await list({ prefix: accountPrefix(u) })
  blobs.sort((a, b) => +new Date(a.uploadedAt) - +new Date(b.uploadedAt)) // first account wins
  if (!blobs[0]) return false
  const acc = await (await fetch(blobs[0].url, { cache: 'no-store' })).json() as { salt: string; hash: string }
  const got = scryptSync(password, acc.salt, 32)
  const want = Buffer.from(acc.hash, 'hex')
  return got.length === want.length && timingSafeEqual(got, want)
}

export function makeToken(u: string) {
  const body = Buffer.from(JSON.stringify({ u, t: Date.now() })).toString('base64url')
  return `${body}.${createHmac('sha256', SECRET).update(body).digest('base64url')}`
}

/** Returns the logged-in username, or null. Also accepts the old x-admin-password header for the owner. */
export function authUser(r: Request): string | null {
  const legacy = r.headers.get('x-admin-password')
  if (legacy && process.env.ADMIN_PASSWORD && legacy === process.env.ADMIN_PASSWORD) return OWNER
  const tok = (r.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  const [body, sig] = tok.split('.')
  if (!body || !sig) return null
  const want = createHmac('sha256', SECRET).update(body).digest('base64url')
  if (sig.length !== want.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null
  try {
    const { u, t } = JSON.parse(Buffer.from(body, 'base64url').toString()) as { u: string; t: number }
    if (Date.now() - t > 1000 * 60 * 60 * 24 * 60) return null // 60 days
    return u
  } catch { return null }
}
