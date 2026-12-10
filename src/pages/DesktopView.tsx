import { Fragment, useEffect, useRef } from 'react'
import type { Category, Gifts, Wishlist } from '../types'
import Link from '../components/Link'
import Photo from '../components/Photo'
import ProductDetail from '../components/ProductDetail'
import { navigate } from '../router'
import { price } from '../format'
import { groupBySection } from '../sections'

type Props = { data: Wishlist; gifts: Gifts; catId?: string; productId?: string; onGifted: (id: string) => void; base?: string }

const DOT: Record<string, string> = { rosa: 'var(--rosa)', amarillo: 'var(--amarillo)', verde: 'var(--verde)', azul: 'var(--azul)' }

type CardsProps = { cat: Category; gifts: Gifts; from: string; base: string }

function Cards({ cat, gifts, from, base }: CardsProps) {
  if (cat.products.length === 0) return <p className="mac-empty">Todavía no hay nada aquí ★</p>
  return (
    <>
      {groupBySection(cat.products).map((g) => (
        <Fragment key={g.name}>
          {g.name && <h2 className="sec-label">{g.name}</h2>}
          <ul className="mac-cards">
      {g.items.map((p) => {
        const gifted = !!gifts[p.id]
        return (
          <li key={p.id}>
            <Link to={`${base}/c/${cat.id}/${p.id}?from=${encodeURIComponent(from)}`} className={`mac-card${gifted ? ' gifted' : ''}`}>
              <span className="mac-img"><Photo src={p.image} alt={p.imageAlt || p.name} />{gifted && <span className="mac-badge">🎁 Regalado</span>}</span>
              <span className="mac-card-t">
                <span className="mac-name">{p.name}</span>
                <span className="mac-price">{price(p.price)}</span>
              </span>
            </Link>
          </li>
        )
      })}
          </ul>
        </Fragment>
      ))}
    </>
  )
}

export default function DesktopView({ data, gifts, catId, productId, onGifted, base = '' }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const active = data.categories.find((c) => c.id === catId)
  const prodCat = productId ? active : undefined
  const product = prodCat?.products.find((p) => p.id === productId)
  const from = new URLSearchParams(window.location.search).get('from')
  const listPath = from && from.startsWith('/') ? from : (base || '/')
  const showOnly = productId ? (listPath.includes('/c/') ? active : undefined) : active

  useEffect(() => {
    document.title = product ? `${product.name} · ${data.title}` : active ? `${active.name} · ${data.title}` : data.title
  }, [product, active, data.title])

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (product && !d.open) d.showModal()
    if (!product && d.open) d.close()
  }, [product])

  const here = showOnly ? `${base}/c/${showOnly.id}` : (base || '/')

  return (
    <div className="mac-bg">
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <div className="mac-win">
        <header className="mac-bar">
          <nav aria-label="Secciones" className="mac-seg">
            <Link to={base || '/'} className={!showOnly ? 'on' : ''} current={!showOnly}>Todo</Link>
            {data.categories.map((c) => (
              <Link key={c.id} to={`${base}/c/${c.id}`} className={showOnly?.id === c.id ? 'on' : ''} current={showOnly?.id === c.id}>
                <i style={{ background: DOT[c.color] }} aria-hidden="true" />{c.name}
              </Link>
            ))}
          </nav>
        </header>

        <main id="contenido" className="mac-main">
          {!showOnly ? (
            <section className="mac-hero">
              <h1 className="mac-title">{data.title} <span aria-hidden="true">★</span></h1>
              {data.intro && <p className="mac-intro">{data.intro}</p>}
            </section>
          ) : (
            <section className="mac-hero">
              <h1 className="mac-title">{showOnly.name}</h1>
              {showOnly.description && <p className="mac-intro">{showOnly.description}</p>}
            </section>
          )}
          {showOnly ? (
            <section className="mac-col" aria-label={showOnly.name}>
              <Cards cat={showOnly} gifts={gifts} from={here} base={base} />
            </section>
          ) : (
            <div className="toggles">
              {data.categories.map((c) => (
                <details key={c.id} className="toggle">
                  <summary>
                    <span className="tg-arrow" aria-hidden="true">▸</span>
                    <i style={{ background: DOT[c.color] }} aria-hidden="true" />
                    <span className="tg-name">{c.name}</span>
                    <span className="mac-count">{c.products.length}</span>
                  </summary>
                  <div className="tg-body">
                    {c.description && <p className="tg-desc">{c.description}</p>}
                    <Cards cat={c} gifts={gifts} from={here} base={base} />
                  </div>
                </details>
              ))}
            </div>
          )}
        </main>
      </div>

      <dialog ref={dialog} className="mac-dialog" aria-label={product?.name}
        onClose={() => { if (product) navigate(listPath) }}
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close() }}>
        {product && prodCat && (
          <div className="mac-detail">
            <div className={`mac-detail-img${gifts[product.id] ? ' gifted' : ''}`}><Photo src={product.image} alt={product.imageAlt || product.name} /></div>
            <div className="mac-detail-t">
              <p className="eyebrow">{prodCat.name}</p>
              <ProductDetail product={product} gifted={!!gifts[product.id]} onGifted={onGifted} headingLevel={2} />
            </div>
            <button className="mac-close" aria-label="Cerrar" onClick={() => dialog.current?.close()}>✕</button>
          </div>
        )}
      </dialog>
    </div>
  )
}
