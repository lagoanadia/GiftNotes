import { useState } from 'react'
import type { Wishlist } from '../types'
import { normalizeAvatar } from '../avatar'
import { setSession, useSession } from '../auth'
import { navigate } from '../router'
import Avatar from './Avatar'
import Link from './Link'
import Icon from './Icon'
import { useFriends } from '../useFriends'

type PanelView = 'edit' | 'all' | 'profile'
type Props = { data: Wishlist; owner: string; base: string; panel?: { view: PanelView; setView: (v: PanelView) => void } }

/** Left menu of the public view: whose wishlist this is, and your own account. */
export default function SocialSidebar({ data, owner, base, panel }: Props) {
  const session = useSession()
  const [copied, setCopied] = useState(false)
  const mine = session?.username === owner
  const { friends, incoming } = useFriends()

  const face = data.avatar ? <Avatar config={normalizeAvatar(data.avatar)} /> : <span>{(owner[0] ?? '★').toUpperCase()}</span>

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
        {mine && panel
          ? <button type="button" className="social-av editable" aria-label="Editar mi avatar" onClick={() => panel.setView('profile')}>{face}<span className="av-edit" aria-hidden="true"><Icon name="pencil" size={10} /></span></button>
          : mine
          ? <Link to="/admin?view=profile" className="social-av editable" ariaLabel="Editar mi avatar">{face}<span className="av-edit" aria-hidden="true"><Icon name="pencil" size={10} /></span></Link>
          : <div className="social-av">{face}</div>}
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
            <Link to={`/u/${session.username}`} current={mine && !panel}><Icon name="star" /> Mi wishlist</Link>
            <Link to="/admin" current={!!panel}><Icon name="pencil" /> Mi panel</Link>
            {panel && <div className="social-sub" role="group" aria-label="Secciones del panel">
              <button type="button" aria-pressed={panel.view === 'edit'} onClick={() => panel.setView('edit')}><Icon name="home" /> Portada y categorías</button>
              <button type="button" aria-pressed={panel.view === 'all'} onClick={() => panel.setView('all')}><Icon name="gift" /> Regalos</button>
              <button type="button" aria-pressed={panel.view === 'profile'} onClick={() => panel.setView('profile')}><Icon name="user" /> Profile</button>
            </div>}
            <Link to="/amigos"><Icon name="users" /> Amigos{incoming.length > 0 && <span className="fr-badge" aria-label={`${incoming.length} solicitudes nuevas`}>{incoming.length}</span>}</Link>
            <button type="button" onClick={() => { setSession(null); navigate(base || '/') }}><Icon name="logout" /> Salir</button>
            {friends.length > 0 && <>
              <p className="social-h">Amigos</p>
              {friends.slice(0, 12).map((n) => (
                <Link key={n} to={`/u/${n}`} current={owner === n} className="social-friend">
                  <span className="fr-av" aria-hidden="true">{n[0].toUpperCase()}</span>@{n}
                </Link>
              ))}
            </>}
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
