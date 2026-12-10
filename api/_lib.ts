import { del, list, put } from '@vercel/blob'
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

/** The original wishlist (served at "/") belongs to this user; its password is ADMIN_PASSWORD. */
const DEFAULT_OWNER = (process.env.OWNER_USER || 'nadia').toLowerCase()
/** The owner's current username (can be renamed; stored in config/owner-*.json, newest wins). */
export async function getOwner() {
  const { blobs } = await list({ prefix: 'config/owner-' })
  if (!blobs.length) return DEFAULT_OWNER
  blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt))
  const j = await (await fetch(blobs[0].url, { cache: 'no-store' })).json().catch(() => null) as { username?: string } | null
  return j?.username || DEFAULT_OWNER
}
export const USER_RE = /^[a-z0-9_.-]{3,20}$/
const SECRET = process.env.SESSION_SECRET || process.env.BLOB_READ_WRITE_TOKEN || 'dev'

export const cleanUser = (u: unknown) => String(u ?? '').trim().toLowerCase()

/** Blob prefixes: the owner keeps the original paths so nothing has to be migrated. */
export const dataPrefix = (u: string, owner: string) => (u === owner ? 'data/wishlist-' : `users/${u}/data/wishlist-`)
export const giftPrefix = (u: string, owner: string) => (u === owner ? 'gifts/' : `users/${u}/gifts/`)
// accounts/<user>/a-<random>.json: the random suffix keeps the URL (and the hash inside) unguessable.
const accountPrefix = (u: string) => `accounts/${u}/`

export async function accountExists(u: string, owner?: string, countRetired = true) {
  if (u === (owner ?? await getOwner())) return true
  // Old names of renamed users stay taken, so nobody can pick them up with an old session.
  const [a, r] = await Promise.all([list({ prefix: accountPrefix(u) }), list({ prefix: `retired/${u}/` })])
  return a.blobs.length > 0 || (countRetired && r.blobs.length > 0)
}

export async function createAccount(u: string, password: string) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 32).toString('hex')
  await put(`${accountPrefix(u)}a.json`, JSON.stringify({ username: u, salt, hash, created: Date.now() }), {
    access: 'public', addRandomSuffix: true, contentType: 'application/json',
  })
}

const OWNER_PW = 'config/ownerpw-'

function hashOk(acc: { salt: string; hash: string }, password: string) {
  const got = scryptSync(password, acc.salt, 32)
  const want = Buffer.from(acc.hash, 'hex')
  return got.length === want.length && timingSafeEqual(got, want)
}

export async function checkPassword(u: string, password: string) {
  if (u === await getOwner()) {
    const { blobs } = await list({ prefix: OWNER_PW })
    blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)) // newest wins
    if (blobs[0]) return hashOk(await (await fetch(blobs[0].url, { cache: 'no-store' })).json(), password)
    return !!process.env.ADMIN_PASSWORD && password === process.env.ADMIN_PASSWORD
  }
  const { blobs } = await list({ prefix: accountPrefix(u) })
  blobs.sort((a, b) => +new Date(a.uploadedAt) - +new Date(b.uploadedAt)) // first account wins
  if (!blobs[0]) return false
  return hashOk(await (await fetch(blobs[0].url, { cache: 'no-store' })).json(), password)
}

/** Replaces the password: the new record is written first, then the old ones are removed. */
export async function setPassword(u: string, password: string) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 32).toString('hex')
  const prefix = u === await getOwner() ? OWNER_PW : accountPrefix(u)
  const { blobs: old } = await list({ prefix })
  await put(`${prefix}a.json`, JSON.stringify({ username: u, salt, hash, created: Date.now() }), { access: 'public', addRandomSuffix: true, contentType: 'application/json' })
  if (old.length) await del(old.map((b) => b.url))
}

export function makeToken(u: string) {
  const body = Buffer.from(JSON.stringify({ u, t: Date.now() })).toString('base64url')
  return `${body}.${createHmac('sha256', SECRET).update(body).digest('base64url')}`
}

/** Returns the logged-in username, or null. Also accepts the old x-admin-password header for the owner. */
export async function authUser(r: Request): Promise<string | null> {
  const legacy = r.headers.get('x-admin-password')
  if (legacy && process.env.ADMIN_PASSWORD && legacy === process.env.ADMIN_PASSWORD) return getOwner()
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

/** Copies every blob under `from` to the same relative path under `to`, then deletes the originals. */
export async function movePrefix(from: string, to: string) {
  const { blobs } = await list({ prefix: from })
  for (const b of blobs) {
    const rel = b.pathname.slice(from.length).replace(/-[A-Za-z0-9]{20,}(\.[a-z]+)$/, '$1') // drop old random suffix
    const res = await fetch(b.url, { cache: 'no-store' })
    await put(`${to}${rel}`, await res.arrayBuffer(), { access: 'public', addRandomSuffix: true, contentType: res.headers.get('content-type') ?? 'application/json' })
  }
  if (blobs.length) await del(blobs.map((b) => b.url))
}

/** Renames a user everywhere: account, wishlist, reservations and friends. */
export async function renameUser(oldU: string, newU: string) {
  const owner = await getOwner()
  await put(`retired/${oldU}/r.json`, JSON.stringify({ now: newU }), { access: 'public', addRandomSuffix: true, contentType: 'application/json' })
  if (oldU === owner) {
    await put('config/owner-.json', JSON.stringify({ username: newU }), { access: 'public', addRandomSuffix: true, contentType: 'application/json' })
  } else {
    await movePrefix(`accounts/${oldU}/`, `accounts/${newU}/`)
    await movePrefix(`users/${oldU}/`, `users/${newU}/`)
  }
  // Friends and requests are stored both ways: move my folders, and rename me inside the other person's folders.
  for (const kind of ['friends', 'req', 'out']) {
    const mine = `social/${kind}/${oldU}/`
    const { blobs } = await list({ prefix: mine })
    const others = [...new Set(blobs.map((b) => b.pathname.slice(mine.length).split('/')[0]))]
    await movePrefix(mine, `social/${kind}/${newU}/`)
    const mirror = kind === 'friends' ? 'friends' : kind === 'req' ? 'out' : 'req'
    for (const o of others) await movePrefix(`social/${mirror}/${o}/${oldU}/`, `social/${mirror}/${o}/${newU}/`)
  }
}

async function delPrefix(prefix: string) {
  for (;;) {
    const { blobs } = await list({ prefix, limit: 1000 })
    if (!blobs.length) return
    await del(blobs.map((b) => b.url))
  }
}

/** Removes an account with its wishlist, gifts, photos and friendships (both sides). */
export async function deleteUser(u: string) {
  for (const kind of ['friends', 'req', 'out']) {
    const mine = `social/${kind}/${u}/`
    const { blobs } = await list({ prefix: mine })
    const others = [...new Set(blobs.map((b) => b.pathname.slice(mine.length).split('/')[0]))]
    const mirror = kind === 'friends' ? 'friends' : kind === 'req' ? 'out' : 'req'
    for (const o of others) await delPrefix(`social/${mirror}/${o}/${u}/`)
    await delPrefix(mine)
  }
  await delPrefix(`users/${u}/`)
  await delPrefix(`images/${u}/`)
  await delPrefix(`accounts/${u}/`)
}
