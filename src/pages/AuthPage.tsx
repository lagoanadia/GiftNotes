import { useEffect, useState } from 'react'
import { setSession } from '../auth'
import Link from '../components/Link'
import { navigate } from '../router'

type Props = { mode: 'login' | 'register' }
const USER_RE = /^[a-z0-9_.-]{3,20}$/

export default function AuthPage({ mode }: Props) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [check, setCheck] = useState<'idle' | 'checking' | 'free' | 'taken' | 'invalid'>('idle')
  const reg = mode === 'register'
  const u = username.trim().toLowerCase()
  const next = new URLSearchParams(window.location.search).get('next') || '/admin'

  useEffect(() => { document.title = reg ? 'Crear cuenta · GiftNotes' : 'Entrar · GiftNotes' }, [reg])

  // Quick "is this username free?" check while typing.
  useEffect(() => {
    if (!reg || !u) { setCheck('idle'); return }
    if (!USER_RE.test(u)) { setCheck('invalid'); return }
    setCheck('checking')
    const t = setTimeout(async () => {
      const r = await fetch(`/api/users?check=${encodeURIComponent(u)}`).then((x) => x.json()).catch(() => null)
      setCheck(r?.exists ? 'taken' : 'free')
    }, 350)
    return () => clearTimeout(t)
  }, [u, reg])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (reg && check !== 'free') return setError(check === 'taken' ? 'Ese usuario ya existe' : 'Elige otro nombre de usuario')
    setBusy(true); setError('')
    const r = await fetch(reg ? '/api/users' : '/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: u, password }),
    }).catch(() => null)
    setBusy(false)
    if (!r?.ok) return setError(r ? await r.text() : 'Sin conexión. Prueba otra vez.')
    setSession(await r.json())
    navigate(next)
  }

  const hint = { idle: '', checking: 'Comprobando…', free: '✓ Disponible', taken: '✕ Ya existe', invalid: '3-20 letras minúsculas, números, . _ -' }[check]

  return (
    <div className="auth-bg">
      <main className="auth" id="contenido">
        <p className="auth-logo" aria-hidden="true">⭐</p>
        <h1>{reg ? 'Crea tu wishlist' : 'Entra en tu cuenta'}</h1>
        <form onSubmit={submit} noValidate>
          <label htmlFor="au-user">Usuario</label>
          <div className="auth-field">
            <span aria-hidden="true">@</span>
            <input id="au-user" value={username} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={20}
              aria-describedby="au-hint" onChange={(e) => { setUsername(e.target.value); setError('') }} />
          </div>
          {reg && <p id="au-hint" className={`auth-hint ${check}`} aria-live="polite">{hint}</p>}
          <label htmlFor="au-pw">Contraseña</label>
          <input id="au-pw" className="auth-input" type="password" value={password} autoComplete={reg ? 'new-password' : 'current-password'}
            onChange={(e) => { setPassword(e.target.value); setError('') }} />
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-btn" type="submit" disabled={busy || !u || !password}>{busy ? '…' : reg ? 'Crear cuenta' : 'Entrar'}</button>
        </form>
        <p className="auth-alt">
          {reg ? <>¿Ya tienes cuenta? <Link to={`/entrar?next=${encodeURIComponent(next)}`}>Entra</Link></>
            : <>¿Nueva por aquí? <Link to={`/registro?next=${encodeURIComponent(next)}`}>Crea tu cuenta</Link></>}
        </p>
        <p className="auth-alt"><Link to="/">Seguir como invitado</Link></p>
      </main>
    </div>
  )
}
