import { useState } from 'react'
import type { Wishlist } from '../types'
import { normalizeAvatar } from '../avatar'
import { setSession, useSession } from '../auth'
import { navigate } from '../router'
import Avatar from './Avatar'
import Link from './Link'

type Props = { data: Wishlist; owner: string; base: string }

/** Left menu of the public view: whose wishlist this is, and your own account. */
export default function SocialSidebar({ data, owner, base }: Props) {
  const session = useSession()
  const [copied, setCopied] = useState(false)
  const mine = session?.username === owner

  async function share() {
    const url = `${window.location.origin}${base || '/'}`
    try {
      if (navigator.share) await navigator.share({ title: data.title, url })
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) }
    } catch { /* cancelled */ }
  }

  return (
    <aside className="social" aria-label="Perfil y cuenta">
      <div className="social-profile">
        <div className="social-av">{data.avatar ? <Avatar config={normalizeAvatar(data.avatar)} /> : <span>{(owner[0] ?? '★').toUpperCase()}</span>}</div>
        <div className="social-who">
          <strong>{data.title}</strong>
          {owner && <span>@{owner}</span>}
        </div>
        <button type="button" className="social-share" onClick={share}>{copied ? '✓ Enlace copiado' : 'Compartir'}</button>
      </div>

      <nav className="social-nav" aria-label="Tu cuenta">
        {session ? (
          <>
            <p className="social-h">Tu cuenta · @{session.username}</p>
            <Link to={`/u/${session.username}`} current={mine}>⭐ Mi wishlist</Link>
            <Link to="/admin">✏️ Mi panel</Link>
            <button type="button" onClick={() => { setSession(null); navigate(base || '/') }}>↩ Salir</button>
          </>
        ) : (
          <>
            <p className="social-h">Estás como invitada/o</p>
            <p className="social-txt">Crea tu cuenta para tener tu propia wishlist.</p>
            <Link to="/registro" className="social-cta">Crear cuenta</Link>
            <Link to="/entrar">Entrar</Link>
          </>
        )}
      </nav>
    </aside>
  )
}
