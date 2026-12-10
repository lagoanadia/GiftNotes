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

export type Gender = 'woman' | 'man'
export type HairId = 'straight-short' | 'straight-medium' | 'straight-long' | 'straight-sleek' | 'curly-short' | 'curly-medium' | 'curly-long' | 'curly-bulky' | 'bun'
  | 'side-swept-long' | 'bob-bangs' | 'twin-buns' | 'side-ponytail' | 'braids' | 'spiky-tufts' | 'wavy-messy'
  | 'man-buzz' | 'man-short' | 'man-quiff' | 'man-curly'
export type EyesId = 'dot' | 'happy' | 'wink' | 'closed' | 'wide' | 'star' | 'cross'
export type BrowsId = 'arched' | 'flat' | 'raised' | 'angry' | 'worried' | 'one-raised'
export type MouthId = 'smile' | 'open' | 'grin' | 'laugh' | 'o' | 'tongue' | 'flat' | 'frown' | 'smirk'
export type AccessoryId = 'glasses' | 'sunglasses' | 'earrings' | 'headband' | 'necklace' | 'beard' | 'moustache'

export type AvatarConfig = {
  gender: Gender
  hair: HairId
  eyes: EyesId
  brows: BrowsId
  mouth: MouthId
  outfit: 'tee' | 'hoodie' | 'collar' | 'turtleneck' | 'vneck' | 'jacket'
  /** Se pueden llevar varios a la vez. */
  accessories: AccessoryId[]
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
