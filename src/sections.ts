import type { Product } from './types'

export const sectionKey = (p?: Product) => (p?.section ?? '').trim()

/** Agrupa por sección (en orden de aparición). Los regalos sin sección van al final como "Otros", o sin título si no hay ninguna sección. */
export function groupBySection(products: Product[]) {
  const names: string[] = []
  const map = new Map<string, Product[]>()
  const none: Product[] = []
  for (const p of products) {
    const k = sectionKey(p)
    if (!k) { none.push(p); continue }
    if (!map.has(k)) { map.set(k, []); names.push(k) }
    map.get(k)!.push(p)
  }
  const groups = names.map((name) => ({ name, items: map.get(name)! }))
  if (none.length) groups.push({ name: names.length ? 'Otros' : '', items: none })
  return groups
}

/** Cambia la sección de un regalo y lo coloca junto a los de su misma sección (o al final si es nueva / vacía). */
export function placeBySection(products: Product[], pid: string, raw: string) {
  const p = products.find((x) => x.id === pid)
  if (!p) return products
  const k = raw.trim()
  const np: Product = { ...p, section: k ? raw : undefined }
  if (sectionKey(p) === k) return products.map((x) => (x.id === pid ? np : x))
  const rest = products.filter((x) => x.id !== pid)
  const last = k ? rest.map(sectionKey).lastIndexOf(k) : -1
  const idx = last === -1 ? rest.length : last + 1
  return [...rest.slice(0, idx), np, ...rest.slice(idx)]
}
