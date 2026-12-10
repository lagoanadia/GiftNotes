import { useCallback, useEffect, useState } from 'react'
import { authHeaders, useSession } from './auth'

export type Friends = { friends: string[]; incoming: string[]; outgoing: string[] }
const EMPTY: Friends = { friends: [], incoming: [], outgoing: [] }
const EVT = 'gn-friends'
let last: { token: string; f: Friends } | null = null

/** Friends + requests of the logged-in user. Refreshes every 30 s so new requests show up. */
export function useFriends() {
  const session = useSession()
  const [f, setF] = useState<Friends>(() => (session && last?.token === session.token ? last.f : EMPTY))
  const load = useCallback(async () => {
    if (!session) { setF(EMPTY); return }
    const r = await fetch('/api/friends', { headers: authHeaders() }).catch(() => null)
    if (r?.ok) { const j = await r.json(); last = { token: session.token, f: j }; setF(j) }
  }, [session?.token]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    void load()
    const t = setInterval(load, 30000)
    window.addEventListener(EVT, load)
    return () => { clearInterval(t); window.removeEventListener(EVT, load) }
  }, [load])

  async function act(action: 'request' | 'accept' | 'decline' | 'cancel' | 'remove', user: string) {
    const r = await fetch('/api/friends', {
      method: 'POST', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ action, user }),
    }).catch(() => null)
    window.dispatchEvent(new Event(EVT))
    if (!r) return { ok: false, msg: 'Sin conexión' }
    if (!r.ok) return { ok: false, msg: await r.text() }
    return { ok: true, status: (await r.json()).status as string }
  }
  return { ...f, act, loggedIn: !!session }
}
