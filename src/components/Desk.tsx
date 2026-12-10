import type { ReactNode } from 'react'
import type { Category } from '../types'
import Link from './Link'

type Props = { categories: Category[]; activeId?: string; children: ReactNode }

/** Polka-dot desk + notebook page + side tabs. Shared by every public screen. */
export default function Desk({ categories, activeId, children }: Props) {
  return (
    <div className="desk">
      <a className="skip" href="#contenido">Saltar al contenido</a>
      <nav className="tabs" aria-label="Secciones">
        <Link to="/" className={`tab tab-home${activeId === undefined ? ' on' : ''}`} current={activeId === undefined}>
          <span aria-hidden="true">★ </span>Inicio
        </Link>
        {categories.map((c) => (
          <Link key={c.id} to={`/c/${c.id}`} className={`tab c-${c.color}${activeId === c.id ? ' on' : ''}`} current={activeId === c.id}>
            {c.name}
          </Link>
        ))}
      </nav>
      <main id="contenido" className="book">{children}</main>
    </div>
  )
}
