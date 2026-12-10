import { useEffect, useState } from 'react'

export type Session = { username: string; token: string }
const KEY = 'gn-session'
const EVT = 'gn-session'

export function getSession(): Session | null {
  try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null } catch { return null }
}
export function setSession(s: Session | null) {
  if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY)
  window.dispatchEvent(new Event(EVT))
}
export function authHeaders(): Record<string, string> {
  const s = getSession()
  return s ? { Authorization: `Bearer ${s.token}` } : {}
}
export function useSession() {
  const [s, set] = useState(getSession)
  useEffect(() => {
    const on = () => set(getSession())
    window.addEventListener(EVT, on); window.addEventListener('storage', on)
    return () => { window.removeEventListener(EVT, on); window.removeEventListener('storage', on) }
  }, [])
  return s
}

/** Whose wishlist is on screen (used when someone reserves a gift). */
let viewing = ''
export const setViewing = (u: string) => { viewing = u }
export const getViewing = () => viewing
