const PATHS = {
  pencil: ['M4 20h4L19 9l-4-4L4 16v4z', 'M14 6l4 4'],
  users: ['M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6', 'M16 4.3a3.5 3.5 0 0 1 0 6.4', 'M18 14.3c2.1.7 3.5 2.8 3.5 5.7'],
  logout: ['M15 4h4v16h-4', 'M10 8l-4 4 4 4', 'M6 12h10'],
  share: ['M12 3v12', 'M7 8l5-5 5 5', 'M5 13v7h14v-7'],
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
  hair: ['M5 14c0-6 3-10 7-10s7 4 7 10', 'M5 14c1.2 2.4 1.2 4.6 0 6.5', 'M19 14c-1.2 2.4-1.2 4.6 0 6.5', 'M9 9c1.5 1 4.5 1 6 0'],
  smile: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M8.5 14c1 1.6 2.2 2.2 3.5 2.2s2.5-.6 3.5-2.2', 'M9 9.5h.01M15 9.5h.01'],
  shirt: ['M8 4C7 6 4 6.5 3 7.5l2 4 3-1V20h8v-9.5l3 1 2-4C20 6.5 17 6 16 4c-.6 1.6-2 2.5-4 2.5S8.6 5.6 8 4z'],
  glasses: ['M7 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M17 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M10.5 12.8c1-.8 2-.8 3 0', 'M3.5 12 2 10.5M20.5 12 22 10.5'],
  palette: ['M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.9 1.4-2-.4-1.1.2-2 1.4-2H17a4 4 0 0 0 4-4c0-5-4-10-9-10z', 'M7.5 11h.01M10 7.5h.01M14.5 7.5h.01'],
  image: ['M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M3 16l5-5 4 4 3-3 6 6', 'M9 9h.01'],
  heart: ['M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z'],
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
