import type { CSSProperties } from 'react'
import type { AvatarConfig } from './types'

type Opt<T extends string = string> = { id: T; label: string }

export const HAIR_STYLES: Opt<AvatarConfig['hair']>[] = [
  { id: 'straight-short', label: 'Straight, short' }, { id: 'straight-medium', label: 'Straight, medium' }, { id: 'straight-long', label: 'Straight, long' }, { id: 'straight-sleek', label: 'Straight, sleek' },
  { id: 'curly-short', label: 'Curly, short' }, { id: 'curly-medium', label: 'Curly, medium' }, { id: 'curly-long', label: 'Curly, long' },
  { id: 'bun', label: 'Bun' },
]
export const FACES: Opt<AvatarConfig['face']>[] = [
  { id: 'happy', label: 'Happy' }, { id: 'calm', label: 'Calm' }, { id: 'wink', label: 'Wink' },
]
export const OUTFITS: Opt<AvatarConfig['outfit']>[] = [
  { id: 'tee', label: 'T-shirt' }, { id: 'hoodie', label: 'Hoodie' }, { id: 'collar', label: 'Collar' },
]
export const ACCESSORIES: Opt<AvatarConfig['accessory']>[] = [
  { id: 'none', label: 'None' }, { id: 'glasses', label: 'Glasses' }, { id: 'earrings', label: 'Earrings' }, { id: 'headband', label: 'Headband' },
]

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
  hair: 'straight-short', face: 'happy', outfit: 'tee', accessory: 'none',
  bg: 'sun', skin: 'peach', hairColor: 'chestnut', outfitColor: 'charcoal', accent: 'rose',
}

const pick = <T extends { id: string }>(list: T[], id: string | undefined) => list.find((o) => o.id === id) ?? list[0]

/** Datos guardados antes de que existiera un campo (o con valores raros) vuelven a los de por defecto. */
export function normalizeAvatar(a?: Partial<AvatarConfig> | null): AvatarConfig {
  const m = { ...DEFAULT_AVATAR, ...(a ?? {}) }
  // ids antiguos (antes de que hubiera 3 largos)
  const OLD: Record<string, AvatarConfig['hair']> = { short: 'straight-short', long: 'straight-long', curly: 'curly-medium' }
  m.hair = OLD[m.hair as string] ?? m.hair
  return {
    hair: pick(HAIR_STYLES, m.hair).id, face: pick(FACES, m.face).id, outfit: pick(OUTFITS, m.outfit).id, accessory: pick(ACCESSORIES, m.accessory).id,
    bg: pick(BACKGROUNDS, m.bg).id, skin: pick(SKINS, m.skin).id, hairColor: pick(HAIR_COLORS, m.hairColor).id,
    outfitColor: pick(OUTFIT_COLORS, m.outfitColor).id, accent: pick(ACCENTS, m.accent).id,
  }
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
