import { useTheme } from './theme'
import { usePath } from './router'
import { useWishlist } from './useWishlist'
import { setViewing } from './auth'
import AdminPage from './pages/AdminPage'
import AuthPage from './pages/AuthPage'
import FriendsPage from './pages/FriendsPage'
import NotFound from './pages/NotFound'
import DesktopView from './pages/DesktopView'
import SocialSidebar from './components/SocialSidebar'

/** Public routes: "/" and "/c/..." = the original wishlist; "/u/<user>" and "/u/<user>/c/..." = anyone's. */
function parse(path: string) {
  const u = path.match(/^\/u\/([^/]+)(\/.*)?$/)
  const user = u ? decodeURIComponent(u[1]).toLowerCase() : ''
  const rest = u ? (u[2] ?? '/') : path
  const base = u ? `/u/${encodeURIComponent(user)}` : ''
  return { user, rest, base }
}

export default function App() {
  const path = usePath()
  if (path.startsWith('/admin')) return <AdminPage onSaved={() => {}} />
  if (path.startsWith('/entrar')) return <AuthPage mode="login" />
  if (path.startsWith('/amigos')) return <FriendsPage />
  if (path.startsWith('/registro')) return <AuthPage mode="register" />
  return <PublicWishlist path={path} />
}

function PublicWishlist({ path }: { path: string }) {
  const { user, rest, base } = parse(path)
  const { data, gifts, setGifts, owner, notFound } = useWishlist(user)
  setViewing(owner || user)
  useTheme(data?.theme)

  if (notFound) return <div className="auth-bg"><main className="auth"><p className="auth-logo">🔍</p><h1>No existe @{user}</h1><p className="auth-alt"><a href="/">Volver</a></p></main></div>
  if (!data) return <div className="loading quiet" role="status"><span className="sr-only">Abriendo la wishlist…</span></div>

  const gifted = (id: string) => setGifts({ ...gifts, [id]: true })
  const shell = (view: JSX.Element) => (
    <div className="social-layout">
      <SocialSidebar data={data} owner={owner || user} base={base} />
      <div className="social-main">{view}</div>
    </div>
  )

  const m = rest.match(/^\/c\/([^/]+)(?:\/([^/]+))?\/?$/)
  if (m) {
    const cat = data.categories.find((c) => c.id === decodeURIComponent(m[1]))
    if (!cat) return <NotFound data={data} />
    const pid = m[2] ? decodeURIComponent(m[2]) : undefined
    if (pid && !cat.products.some((p) => p.id === pid)) return <NotFound data={data} />
    return shell(<DesktopView data={data} gifts={gifts} catId={cat.id} productId={pid} onGifted={gifted} base={base} />)
  }
  if (rest === '/' || rest === '') return shell(<DesktopView data={data} gifts={gifts} onGifted={gifted} base={base} />)
  return <NotFound data={data} />
}
