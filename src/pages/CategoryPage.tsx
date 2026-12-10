import { Fragment, useEffect, useRef } from 'react'
import type { Gifts, Wishlist } from '../types'
import Desk from '../components/Desk'
import Link from '../components/Link'
import Photo from '../components/Photo'
import { navigate } from '../router'
import { price } from '../format'
import { groupBySection } from '../sections'

type Props = { data: Wishlist; index: number; gifts: Gifts }

export default function CategoryPage({ data, index, gifts }: Props) {
  const cat = data.categories[index]
  const prev = data.categories[index - 1]
  const next = data.categories[index + 1]
  const start = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => { document.title = `${cat.name} · ${data.title}` }, [cat.name, data.title])

  return (
    <Desk categories={data.categories} activeId={cat.id}>
      <div
        className="swipe"
        onTouchStart={(e) => { start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
        onTouchEnd={(e) => {
          if (!start.current) return
          const dx = e.changedTouches[0].clientX - start.current.x
          const dy = e.changedTouches[0].clientY - start.current.y
          start.current = null
          if (Math.abs(dx) < 70 || Math.abs(dy) > 50) return
          if (dx < 0 && next) navigate(`/c/${next.id}`)
          if (dx > 0) navigate(prev ? `/c/${prev.id}` : '/')
        }}>
        <Link to="/" className="back">‹ Inicio</Link>
        <h1 className={`title sec-title t-${cat.color}`}>{cat.name}</h1>
        {cat.description && <p className="sticky">{cat.description}</p>}

        {cat.products.length === 0
          ? <p className="empty">Todavía no hay nada aquí ★</p>
          : (
            <>
              {groupBySection(cat.products).map((g) => (
                <Fragment key={g.name}>
                  {g.name && <h2 className="sec-label">{g.name}</h2>}
                  <ul className="items">
              {g.items.map((p) => {
                const gifted = !!gifts[p.id]
                return (
                  <li key={p.id}>
                    <Link to={`/c/${cat.id}/${p.id}`} className={`item${gifted ? ' gifted' : ''}`}>
                      <Photo className="thumb" src={p.image} alt={p.imageAlt || p.name} />
                      <span className="item-text">
                        <span className="item-name">{p.name}</span>
                        {gifted
                          ? <span className="item-reason">🎁 Ya lo regala alguien</span>
                          : <>
                              <span className="item-reason">{p.reason}</span>
                              <span className="item-price">{price(p.price)}</span>
                            </>}
                      </span>
                      <span className="chev" aria-hidden="true">›</span>
                    </Link>
                  </li>
                )
              })}
                  </ul>
                </Fragment>
              ))}
            </>
          )}

        <nav className="pager" aria-label="Pasar página">
          {prev ? <Link to={`/c/${prev.id}`} className="pager-btn">‹ {prev.name}</Link> : <Link to="/" className="pager-btn">‹ Inicio</Link>}
          <span className="pager-num">{index + 1} / {data.categories.length}</span>
          {next ? <Link to={`/c/${next.id}`} className="pager-btn">{next.name} ›</Link> : <span className="pager-btn ghost" aria-hidden="true" />}
        </nav>
      </div>
    </Desk>
  )
}
