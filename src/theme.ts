import { useEffect, useState } from 'react'

export type Theme = { id: string; label: string; emoji: string; swatch: string }
export const THEMES: Theme[] = [
  { id: 'amarillo', label: 'Amarillo', emoji: '⭐', swatch: '#f5d97a' },
  { id: 'verde', label: 'Verde', emoji: '🍀', swatch: '#8fd694' },
  { id: 'azul', label: 'Azul', emoji: '🦋', swatch: '#8ccbf0' },
  { id: 'rosa', label: 'Rosa', emoji: '🌸', swatch: '#f4a6cd' },
  { id: 'naranja', label: 'Naranja', emoji: '🍊', swatch: '#f8b26a' },
  { id: 'morado', label: 'Morado', emoji: '🔮', swatch: '#b9a2ec' },
]
export const themeOf = (id?: string) => THEMES.find((t) => t.id === id) ?? THEMES[0]

/** Paints the page with a wishlist's theme (the owner's choice, seen by everyone). */
export function useTheme(id?: string) {
  useEffect(() => { document.documentElement.dataset.theme = themeOf(id).id }, [id])
}

const DARK = 'gn-dark'
function applyDark(on: boolean) { document.documentElement.classList.toggle('dark', on) }
applyDark(localStorage.getItem(DARK) === '1')
/** Dark mode is a personal preference of whoever is looking, stored in this browser. */
export function useDark() {
  const [on, setOn] = useState(() => localStorage.getItem(DARK) === '1')
  return [on, (v: boolean) => { localStorage.setItem(DARK, v ? '1' : '0'); applyDark(v); setOn(v) }] as const
}
