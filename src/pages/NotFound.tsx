import type { Wishlist } from '../types'
import Desk from '../components/Desk'
import Link from '../components/Link'

type Props = { data: Wishlist }

export default function NotFound({ data }: Props) {
  return (
    <Desk categories={data.categories} activeId="">
      <Link to="/" className="back">‹ Inicio</Link>
      <h1 className="title">Esta página no existe</h1>
      <p className="intro">Puede que el enlace esté mal escrito o que esa idea ya no esté en la lista.</p>
    </Desk>
  )
}
