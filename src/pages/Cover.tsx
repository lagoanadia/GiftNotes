import { useEffect } from 'react'
import type { Wishlist } from '../types'
import Desk from '../components/Desk'
import Link from '../components/Link'
import Photo from '../components/Photo'

type Props = { data: Wishlist }

export default function Cover({ data }: Props) {
  useEffect(() => { document.title = data.title }, [data.title])
  return (
    <Desk categories={data.categories}>
      <header className="cover-head">
        {data.subtitle && <p className="eyebrow">{data.subtitle}</p>}
        <h1 className="title">{data.title}</h1>
        <span className="washi w-rosa" aria-hidden="true" />
      </header>
      {data.intro && <p className="intro">{data.intro}</p>}
      <h2 className="sr-only">Secciones</h2>
      <ul className="polaroids">
        {data.categories.map((c, i) => {
          const first = c.products.find((p) => p.image)
          return (
            <li key={c.id}>
              <Link to={`/c/${c.id}`} className="polaroid">
                {i === 0 && <span className="clip" aria-hidden="true" />}
                <Photo src={first?.image ?? ''} alt="" />
                <span className="pol-cap">{c.name}</span>
                <span className="sr-only">, {c.products.length} {c.products.length === 1 ? 'idea' : 'ideas'}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </Desk>
  )
}
