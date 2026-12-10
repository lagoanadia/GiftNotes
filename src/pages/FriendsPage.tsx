import { useEffect, useState } from 'react'
import { useSession } from '../auth'
import Link from '../components/Link'
import { askConfirm } from '../components/Ask'
import { navigate } from '../router'
import { useFriends } from '../useFriends'
import { useWishlist } from '../useWishlist'
import { useTheme } from '../theme'
import SocialSidebar from '../components/SocialSidebar'

const USER_RE = /^[a-z0-9_.-]{3,20}$/

function Person({ name, children }: { name: string; children?: React.ReactNode }) {
  return (
    <li className="fr-row">
      <Link to={`/u/${name}`} className="fr-who" ariaLabel={`Ver la wishlist de @${name}`}>
        <span className="fr-av" aria-hidden="true">{name[0].toUpperCase()}</span>@{name}
      </Link>
      {children}
    </li>
  )
}

export default function FriendsPage() {
  const session = useSession()
  const { friends, incoming, outgoing, act } = useFriends()
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const { data } = useWishlist(session?.username ?? '')
  useTheme(data?.theme)
  const u = name.trim().toLowerCase().replace(/^@/, '')

  useEffect(() => { if (!session) navigate('/entrar?next=/amigos') }, [session])
  useEffect(() => { document.title = 'Amigos · GiftNotes' }, [])
  if (!session) return null

  async function add(e: React.FormEvent) {
    e.preventDefault()
    if (!USER_RE.test(u)) return setMsg('Escribe un usuario válido')
    if (u === session!.username) return setMsg('Esa eres tú 😄')
    setBusy(true)
    const r = await act('request', u)
    setBusy(false)
    setMsg(!r.ok ? r.msg ?? 'Error' : r.status === 'friends' ? `✓ Ya sois amigos con @${u}` : `✓ Solicitud enviada a @${u}`)
    if (r.ok) setName('')
  }

  return (
    <div className="social-layout">
    <SocialSidebar data={data ?? { title: `${session.username} wishlist`, subtitle: '', intro: '', categories: [] }} owner={session.username} base={`/u/${session.username}`} />
    <div className="social-main">
    <div className="fr-bg">
      <main className="fr" id="contenido">
        <h1>Amigos</h1>

        <form className="fr-add" onSubmit={add}>
          <label htmlFor="fr-user" className="sr-only">Usuario de tu amigo/a</label>
          <div className="auth-field"><span aria-hidden="true">@</span>
            <input id="fr-user" placeholder="usuario" value={name} autoCapitalize="none" spellCheck={false}
              onChange={(e) => { setName(e.target.value); setMsg('') }} />
          </div>
          <button className="auth-btn" type="submit" disabled={busy || !u}>Añadir</button>
        </form>
        <p className="fr-msg" role="status" aria-live="polite">{msg}</p>

        {incoming.length > 0 && (
          <section aria-labelledby="fr-in">
            <h2 id="fr-in">Solicitudes <span className="fr-badge">{incoming.length}</span></h2>
            <ul className="fr-list">
              {incoming.map((n) => (
                <Person key={n} name={n}>
                  <button className="fr-ok" onClick={() => void act('accept', n)}>Aceptar</button>
                  <button className="fr-no" onClick={() => void act('decline', n)} aria-label={`Rechazar a @${n}`}>✕</button>
                </Person>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="fr-list">
          <h2 id="fr-list">Tus amigos <span className="fr-count">{friends.length}</span></h2>
          {friends.length === 0 ? <p className="fr-empty">Aún no tienes amigos aquí. Añade a alguien por su usuario ↑</p> : (
            <ul className="fr-list">
              {friends.map((n) => (
                <Person key={n} name={n}>
                  <span className="fr-go" aria-hidden="true">Ver lista ›</span>
                  <button className="fr-no" title="Quitar amigo" aria-label={`Quitar a @${n}`}
                    onClick={async () => { if (await askConfirm(`¿Quitar a @${n} de tus amigos?`, { ok: 'Quitar' })) void act('remove', n) }}>✕</button>
                </Person>
              ))}
            </ul>
          )}
        </section>

        {outgoing.length > 0 && (
          <section aria-labelledby="fr-out">
            <h2 id="fr-out">Enviadas</h2>
            <ul className="fr-list">
              {outgoing.map((n) => (
                <Person key={n} name={n}>
                  <span className="fr-pending">Pendiente</span>
                  <button className="fr-no" onClick={() => void act('cancel', n)} aria-label={`Cancelar solicitud a @${n}`}>✕</button>
                </Person>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
    </div>
    </div>
  )
}
