import { useEffect } from 'react'
import type { Category, Gifts, Product, Wishlist } from '../types'
import Desk from '../components/Desk'
import Link from '../components/Link'
import Photo from '../components/Photo'
import ProductDetail from '../components/ProductDetail'

type Props = { data: Wishlist; category: Category; product: Product; gifts: Gifts; onGifted: (id: string) => void }

export default function ProductPage({ data, category, product, gifts, onGifted }: Props) {
  const gifted = !!gifts[product.id]
  useEffect(() => { document.title = `${product.name} · ${data.title}` }, [product.name, data.title])
  return (
    <Desk categories={data.categories} activeId={category.id}>
      <Link to={`/c/${category.id}`} className="back">‹ {category.name}</Link>
      <figure className={`polaroid big${gifted ? ' is-gifted' : ''}`}>
        <span className="clip" aria-hidden="true" />
        <Photo src={product.image} alt={product.imageAlt || product.name} />
        {gifted && <span className="stamp" aria-hidden="true">Regalado</span>}
      </figure>
      <ProductDetail product={product} gifted={gifted} onGifted={onGifted} />
    </Desk>
  )
}
