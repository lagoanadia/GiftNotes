export type TabColor = 'rosa' | 'amarillo' | 'verde' | 'azul'

export type Product = {
  id: string
  name: string
  reason: string
  price: number
  image: string
  imageAlt: string
  url: string
  priority?: boolean
}

export type Category = {
  id: string
  name: string
  color: TabColor
  description: string
  products: Product[]
}

export type Wishlist = { subtitle: string; title: string; intro: string; categories: Category[] }

/** Public view: productId -> true. Admin view: productId -> giver name. */
export type Gifts = Record<string, true | string>
