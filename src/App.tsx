import { usePath } from './router'
import { useWishlist } from './useWishlist'
import Cover from './pages/Cover'
import CategoryPage from './pages/CategoryPage'
import ProductPage from './pages/ProductPage'
import AdminPage from './pages/AdminPage'
import NotFound from './pages/NotFound'
import DesktopView from './pages/DesktopView'

export default function App() {
  const path = usePath()
  const { data, gifts, setGifts, reload } = useWishlist()
  const desktop = true

  if (path.startsWith('/admin')) return <AdminPage onSaved={reload} />
  if (!data) return <div className="loading" role="status">Abriendo la agenda…</div>

  const gifted = (id: string) => setGifts({ ...gifts, [id]: true })
  const m = path.match(/^\/c\/([^/]+)(?:\/([^/]+))?\/?$/)
  if (m) {
    const index = data.categories.findIndex((c) => c.id === decodeURIComponent(m[1]))
    if (index === -1) return <NotFound data={data} />
    if (desktop) {
      const cat = data.categories[index]
      const pid = m[2] ? decodeURIComponent(m[2]) : undefined
      if (pid && !cat.products.some((p) => p.id === pid)) return <NotFound data={data} />
      return <DesktopView data={data} gifts={gifts} catId={cat.id} productId={pid} onGifted={gifted} />
    }
    const category = data.categories[index]
    if (!m[2]) return <CategoryPage data={data} index={index} gifts={gifts} />
    const product = category.products.find((p) => p.id === decodeURIComponent(m[2]))
    if (!product) return <NotFound data={data} />
    return <ProductPage data={data} category={category} product={product} gifts={gifts}
      onGifted={gifted} />
  }
  if (path === '/') return desktop ? <DesktopView data={data} gifts={gifts} onGifted={gifted} /> : <Cover data={data} />
  return <NotFound data={data} />
}
