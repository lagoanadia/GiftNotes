const PATHS = {
  home: ['M3 11l9-8 9 8', 'M5 10v10h14V10', 'M10 20v-6h4v6'],
  gift: ['M3 8h18v4H3z', 'M12 8v13', 'M5 12v9h14v-9', 'M12 8C10 8 7.5 7 7.5 5.5S10 3 12 8z', 'M12 8c2 0 4.5-1 4.5-2.5S14 3 12 8z'],
  star: ['M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'],
  plus: ['M12 5v14M5 12h14'],
  close: ['M6 6l12 12M18 6L6 18'],
  up: ['M12 19V5M6 11l6-6 6 6'],
  down: ['M12 5v14M6 13l6 6 6-6'],
  chevUp: ['M6 15l6-6 6 6'],
  chevDown: ['M6 9l6 6 6-6'],
  external: ['M7 17L17 7M8 7h9v9'],
  user: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21c0-4 3.6-7 8-7s8 3 8 7'],
  grip: ['M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01'],
} as const

export type IconName = keyof typeof PATHS

/** Icono SVG que hereda el color del texto. Siempre decorativo: el botón o texto que lo rodea lleva el nombre accesible. */
export default function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg className="ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={name === 'grip' ? 3 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name].map((d) => <path key={d} d={d} />)}
    </svg>
  )
}
