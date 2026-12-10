import type { CSSProperties } from 'react'
import type { AccessoryId, AvatarConfig, Gender, HairId } from './types'

type Opt<T extends string = string> = { id: T; label: string }
type HairOpt = Opt<HairId> & { for: Gender | 'both' }
type AccOpt = Opt<AccessoryId> & { for: Gender | 'both' }

export const GENDERS: Opt<Gender>[] = [{ id: 'woman', label: 'Woman' }, { id: 'man', label: 'Man' }]

export const HAIR_STYLES: HairOpt[] = [
  { id: 'straight-short', label: 'Straight, short', for: 'woman' }, { id: 'straight-medium', label: 'Straight, medium', for: 'woman' },
  { id: 'straight-long', label: 'Straight, long', for: 'woman' }, { id: 'straight-sleek', label: 'Straight, sleek', for: 'woman' },
  { id: 'curly-short', label: 'Curly, short', for: 'woman' }, { id: 'curly-medium', label: 'Curly, medium', for: 'woman' },
  { id: 'curly-long', label: 'Curly, long', for: 'woman' }, { id: 'bun', label: 'Bun', for: 'woman' },
  { id: 'curly-bulky', label: 'Curly, bulky', for: 'both' },
  { id: 'man-buzz', label: 'Buzz cut', for: 'man' }, { id: 'man-short', label: 'Side part', for: 'man' },
  { id: 'man-quiff', label: 'Quiff', for: 'man' }, { id: 'man-curly', label: 'Short curls', for: 'man' },
]
export const FACES: Opt<AvatarConfig['face']>[] = [
  { id: 'happy', label: 'Happy' }, { id: 'calm', label: 'Calm' }, { id: 'wink', label: 'Wink' },
  { id: 'laugh', label: 'Laugh' }, { id: 'surprised', label: 'Surprised' }, { id: 'cool', label: 'Cool' },
]
export const OUTFITS: Opt<AvatarConfig['outfit']>[] = [
  { id: 'tee', label: 'T-shirt' }, { id: 'hoodie', label: 'Hoodie' }, { id: 'collar', label: 'Collar' },
  { id: 'turtleneck', label: 'Turtleneck' }, { id: 'vneck', label: 'V-neck' }, { id: 'jacket', label: 'Jacket' },
]
export const ACCESSORIES: AccOpt[] = [
  { id: 'glasses', label: 'Glasses', for: 'both' }, { id: 'sunglasses', label: 'Sunglasses', for: 'both' },
  { id: 'earrings', label: 'Earrings', for: 'both' }, { id: 'headband', label: 'Headband', for: 'both' }, { id: 'necklace', label: 'Necklace', for: 'both' },
  { id: 'beard', label: 'Beard', for: 'man' }, { id: 'moustache', label: 'Moustache', for: 'man' },
]
/** Dentro de un grupo solo puede haber uno a la vez (dos gafas o dos barbas no tienen sentido). */
const EXCLUSIVE: AccessoryId[][] = [['glasses', 'sunglasses'], ['beard', 'moustache']]

export const hairFor = (g: Gender) => HAIR_STYLES.filter((h) => h.for === g || h.for === 'both')
export const accessoriesFor = (g: Gender) => ACCESSORIES.filter((o) => o.for === g || o.for === 'both')

export function toggleAccessory(list: AccessoryId[], id: AccessoryId): AccessoryId[] {
  if (list.includes(id)) return list.filter((x) => x !== id)
  const group = EXCLUSIVE.find((g) => g.includes(id)) ?? []
  return [...list.filter((x) => !group.includes(x)), id]
}

/** Cambia de género dejando solo lo que existe para ese género (pelo y accesorios). */
export function fitGender(a: AvatarConfig, gender: Gender): AvatarConfig {
  const hairOk = hairFor(gender).some((h) => h.id === a.hair)
  const accOk = new Set(accessoriesFor(gender).map((o) => o.id))
  return { ...a, gender, hair: hairOk ? a.hair : gender === 'man' ? 'man-short' : 'straight-short', accessories: a.accessories.filter((x) => accOk.has(x)) }
}

export const BACKGROUNDS = [
  { id: 'sun', label: 'Sun', c: '#fdf0c2' }, { id: 'rose', label: 'Rose', c: '#fbe4e8' }, { id: 'mint', label: 'Mint', c: '#dff1e6' },
  { id: 'sky', label: 'Sky', c: '#dbeafe' }, { id: 'lilac', label: 'Lilac', c: '#e9e2f7' }, { id: 'sand', label: 'Sand', c: '#efe6da' },
]
export const SKINS = [
  { id: 'porcelain', label: 'Porcelain', base: '#f8dcc4', shadow: '#e8b99a' }, { id: 'peach', label: 'Peach', base: '#f1c9a5', shadow: '#dca47e' },
  { id: 'tan', label: 'Tan', base: '#d9a679', shadow: '#bd8359' }, { id: 'brown', label: 'Brown', base: '#a97650', shadow: '#8a5a3a' },
  { id: 'deep', label: 'Deep', base: '#7a4f35', shadow: '#5e3a25' },
]
export const HAIR_COLORS = [
  { id: 'espresso', label: 'Espresso', base: '#2f2118', hi: '#5a3f2e' }, { id: 'chestnut', label: 'Chestnut', base: '#6b4129', hi: '#9a6a47' },
  { id: 'blonde', label: 'Blonde', base: '#d8aa52', hi: '#f0cf86' }, { id: 'copper', label: 'Copper', base: '#b4532f', hi: '#dd7f55' },
  { id: 'ink', label: 'Ink', base: '#1d1d22', hi: '#46464f' }, { id: 'lavender', label: 'Lavender', base: '#8a6fc4', hi: '#b9a3e6' },
]
export const OUTFIT_COLORS = [
  { id: 'charcoal', label: 'Charcoal', c: '#37352f' }, { id: 'sunflower', label: 'Sunflower', c: '#e3b23c' }, { id: 'coral', label: 'Coral', c: '#e86f68' },
  { id: 'sage', label: 'Sage', c: '#6fa384' }, { id: 'ocean', label: 'Ocean', c: '#4a7fc1' }, { id: 'cream', label: 'Cream', c: '#f3ead9' },
]
export const ACCENTS = [
  { id: 'rose', label: 'Rose', c: '#d9577a' }, { id: 'gold', label: 'Gold', c: '#c98a1a' }, { id: 'teal', label: 'Teal', c: '#2f9e91' },
  { id: 'violet', label: 'Violet', c: '#7a5cc8' }, { id: 'ink', label: 'Ink', c: '#2b2b30' },
]

export const DEFAULT_AVATAR: AvatarConfig = {
  gender: 'woman', hair: 'straight-short', face: 'happy', outfit: 'tee', accessories: [],
  bg: 'sun', skin: 'peach', hairColor: 'chestnut', outfitColor: 'charcoal', accent: 'rose',
}

const pick = <T extends { id: string }>(list: T[], id: string | undefined) => list.find((o) => o.id === id) ?? list[0]

/** Datos guardados antes de que existiera un campo (o con valores raros) vuelven a los de por defecto. */
export function normalizeAvatar(a?: Partial<AvatarConfig> & { accessory?: string } | null): AvatarConfig {
  const m = { ...DEFAULT_AVATAR, ...(a ?? {}) } as AvatarConfig & { accessory?: string }
  // ids antiguos: pelo sin largos y un solo accesorio
  const OLD: Record<string, HairId> = { short: 'straight-short', long: 'straight-long', curly: 'curly-medium' }
  const rawHair = OLD[m.hair as string] ?? m.hair
  const rawAcc = Array.isArray(a?.accessories) ? a!.accessories! : a?.accessory && a.accessory !== 'none' ? [a.accessory as AccessoryId] : []
  const gender = pick(GENDERS, m.gender).id
  const base: AvatarConfig = {
    gender, hair: pick(HAIR_STYLES, rawHair).id, face: pick(FACES, m.face).id, outfit: pick(OUTFITS, m.outfit).id,
    accessories: [...new Set(rawAcc.filter((x) => ACCESSORIES.some((o) => o.id === x)))],
    bg: pick(BACKGROUNDS, m.bg).id, skin: pick(SKINS, m.skin).id, hairColor: pick(HAIR_COLORS, m.hairColor).id,
    outfitColor: pick(OUTFIT_COLORS, m.outfitColor).id, accent: pick(ACCENTS, m.accent).id,
  }
  return fitGender(base, gender)
}

/** Las 7 variables CSS que pintan el avatar; cambiar una actualiza el dibujo al instante. */
export function avatarVars(a: AvatarConfig): CSSProperties {
  const skin = pick(SKINS, a.skin), hair = pick(HAIR_COLORS, a.hairColor)
  return {
    '--bg-color': pick(BACKGROUNDS, a.bg).c,
    '--skin-base': skin.base, '--skin-shadow': skin.shadow,
    '--hair-base': hair.base, '--hair-highlight': hair.hi,
    '--outfit-color': pick(OUTFIT_COLORS, a.outfitColor).c,
    '--accent-color': pick(ACCENTS, a.accent).c,
  } as CSSProperties
}
