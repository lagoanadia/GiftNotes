export type TabColor = 'rosa' | 'amarillo' | 'verde' | 'azul'

/** Una opción dentro de un regalo (p. ej. un sticker book concreto dentro de "Sticker books"). */
export type SubItem = {
  id: string
  name: string
  price: number
  url: string
}

export type Product = {
  id: string
  name: string
  reason: string
  price: number
  image: string
  imageAlt: string
  url: string
  priority?: boolean
  items?: SubItem[]
  /** Etiqueta opcional para agrupar regalos dentro de su categoría (p. ej. "Escritorio" dentro de "Casa"). */
  section?: string
}

export type Category = {
  id: string
  name: string
  color: TabColor
  description: string
  products: Product[]
}

export type AvatarConfig = {
  hair: 'straight-short' | 'straight-medium' | 'straight-long' | 'straight-sleek' | 'curly-short' | 'curly-medium' | 'curly-long' | 'bun'
  face: 'happy' | 'calm' | 'wink'
  outfit: 'tee' | 'hoodie' | 'collar'
  accessory: 'none' | 'glasses' | 'earrings' | 'headband'
  /** Ids de la paleta (ver src/avatar.ts), no colores sueltos. */
  bg: string
  skin: string
  hairColor: string
  outfitColor: string
  accent: string
}

export type Wishlist = { subtitle: string; title: string; intro: string; categories: Category[]; avatar?: AvatarConfig }

/** Public view: productId -> true. Admin view: productId -> giver name. */
export type Gifts = Record<string, true | string>
