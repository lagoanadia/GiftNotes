import { useId } from 'react'
import type { AvatarConfig } from '../types'
import { avatarVars } from '../avatar'

// Pelo detrás de la cabeza (vacío = no hay).
const BACK: Record<string, string> = {
  'straight-short': 'M56 100 C 46 54 72 26 100 26 C 128 26 154 54 144 100 C 120 110 80 110 56 100 Z',
  'straight-medium': 'M54 98 C 42 52 70 24 100 24 C 130 24 158 52 146 98 C 150 116 150 134 144 146 C 128 154 72 154 56 146 C 50 134 50 116 54 98 Z',
  'straight-long': 'M52 98 C 38 50 68 22 100 22 C 132 22 162 50 148 98 C 154 130 156 158 148 178 C 130 190 70 190 52 178 C 44 158 46 130 52 98 Z',
  'straight-sleek': 'M57 96 C 54 56 74 34 100 34 C 126 34 146 56 143 96 C 144 120 144 140 140 158 C 126 162 74 162 60 158 C 56 140 56 120 57 96 Z',
  'curly-short': 'M54 98 Q 40 86 48 70 Q 40 52 58 44 Q 62 24 84 28 Q 100 14 116 28 Q 138 24 142 44 Q 160 52 152 70 Q 160 86 146 98 C 120 106 80 106 54 98 Z',
  'curly-medium': 'M50 104 Q 32 92 42 74 Q 30 52 52 42 Q 56 20 82 26 Q 100 10 118 26 Q 144 20 148 42 Q 170 52 158 74 Q 168 92 150 104 Q 154 124 138 128 C 118 112 82 112 62 128 Q 46 124 50 104 Z',
  'curly-long': 'M50 104 Q 32 92 42 74 Q 30 52 52 42 Q 56 20 82 26 Q 100 10 118 26 Q 144 20 148 42 Q 170 52 158 74 Q 168 92 150 104 Q 170 120 158 138 Q 168 156 150 168 Q 130 180 100 178 Q 70 180 50 168 Q 32 156 42 138 Q 30 120 50 104 Z',
  'curly-bulky': 'M44 108 Q 20 96 30 70 Q 14 46 40 34 Q 40 8 72 14 Q 100 -4 128 14 Q 160 8 160 34 Q 186 46 170 70 Q 180 96 156 108 Q 160 130 142 134 C 122 120 78 120 58 134 Q 40 130 44 108 Z',
  bun: 'M56 100 C 46 54 72 26 100 26 C 128 26 154 54 144 100 C 120 110 80 110 56 100 Z',
  'side-swept-long': 'M52 98 C 38 50 68 22 100 22 C 132 22 162 50 148 98 C 154 130 156 158 148 178 C 130 190 70 190 52 178 C 44 158 46 130 52 98 Z',
  'bob-bangs': 'M54 98 C 42 52 70 24 100 24 C 130 24 158 52 146 98 C 150 112 150 128 142 138 C 126 146 74 146 58 138 C 50 128 50 112 54 98 Z',
  'twin-buns': 'M56 100 C 46 54 72 26 100 26 C 128 26 154 54 144 100 C 120 110 80 110 56 100 Z',
  'side-ponytail': 'M56 100 C 46 54 72 26 100 26 C 128 26 154 54 144 100 C 120 110 80 110 56 100 Z',
  braids: 'M56 100 C 46 54 72 26 100 26 C 128 26 154 54 144 100 C 120 110 80 110 56 100 Z',
  'spiky-tufts': 'M56 100 C 48 56 72 28 100 28 C 128 28 152 56 144 100 C 120 108 80 108 56 100 Z',
  'wavy-messy': 'M54 100 C 44 54 70 26 100 26 C 130 26 156 54 146 100 C 120 110 80 110 54 100 Z',
  'man-buzz': '',
  'man-short': 'M56 100 C 48 56 72 30 100 30 C 128 30 152 56 144 100 C 120 108 80 108 56 100 Z',
  'man-quiff': 'M56 100 C 48 56 72 30 100 30 C 128 30 152 56 144 100 C 120 108 80 108 56 100 Z',
  'man-curly': 'M56 100 C 48 56 72 30 100 30 C 128 30 152 56 144 100 C 120 108 80 108 56 100 Z',
}

// Pelo por delante de la cabeza: forma del flequillo + brillo.
type Front = { paths: string[]; hi: string }
const FRONT: Record<string, Front> = {
  fringe: { paths: ['M57 92 C 53 52 76 31 100 31 C 128 31 149 52 143 92 C 138 74 130 64 118 60 C 104 70 80 70 66 78 C 62 82 59 86 57 92 Z'], hi: 'M74 50 C 84 39 104 35 122 41 C 104 41 88 45 74 50 Z' },
  curtain: { paths: ['M100 33 C 72 33 52 54 52 100 C 52 114 54 122 52 132 C 66 118 64 86 80 66 C 88 58 96 54 100 52 Z', 'M100 33 C 128 33 148 54 148 100 C 148 114 146 122 148 132 C 134 118 136 86 120 66 C 112 58 104 54 100 52 Z'], hi: 'M68 56 C 76 44 90 38 100 38 C 88 42 78 50 68 56 Z' },
  sleek: { paths: ['M100 33 C 74 33 56 52 57 90 C 58 98 60 102 62 104 C 64 90 70 72 82 62 C 90 56 96 54 100 52 Z', 'M100 33 C 126 33 144 52 143 90 C 142 98 140 102 138 104 C 136 90 130 72 118 62 C 110 56 104 54 100 52 Z'], hi: 'M72 48 C 82 40 94 37 100 38 C 90 41 80 46 72 48 Z' },
  curly: { paths: ['M57 86 C 53 52 76 31 100 31 C 126 31 147 52 143 86 Q 134 70 126 72 Q 120 56 106 62 Q 96 52 84 62 Q 70 56 68 72 Q 62 70 57 86 Z'], hi: 'M76 46 C 86 38 104 36 120 42 C 104 42 90 44 76 46 Z' },
  curlyBulky: { paths: ['M54 88 C 46 48 72 22 100 22 C 130 22 154 48 146 88 Q 136 66 126 68 Q 120 48 104 54 Q 96 40 82 52 Q 66 46 66 68 Q 56 64 54 88 Z'], hi: 'M72 40 C 84 28 106 26 126 34 C 106 34 90 36 72 40 Z' },
  bun: { paths: ['M57 88 C 55 52 78 32 100 32 C 124 32 145 52 143 88 C 134 66 118 54 100 54 C 82 54 66 66 57 88 Z'], hi: 'M72 52 C 84 42 104 40 124 48 C 104 46 88 48 72 52 Z' },
  buzz: { paths: ['M58 90 C 55 54 76 36 100 36 C 124 36 145 54 142 90 C 138 72 126 62 100 60 C 74 62 62 72 58 90 Z'], hi: 'M78 46 C 88 40 108 40 120 46 C 106 44 90 44 78 46 Z' },
  swept: { paths: ['M57 100 C 50 54 72 28 100 28 C 130 28 150 54 143 104 C 142 114 142 124 146 134 C 136 124 134 106 128 90 C 122 72 108 62 90 64 C 76 66 64 82 62 100 C 60 100 58 102 57 100 Z'], hi: 'M70 46 C 82 36 104 33 124 40 C 104 40 86 44 70 46 Z' },
  bangs: { paths: ['M57 92 C 53 52 76 31 100 31 C 128 31 149 52 143 92 C 142 82 140 76 136 72 C 120 80 80 80 64 72 C 60 76 58 82 57 92 Z'], hi: 'M72 46 C 84 38 104 35 122 41 C 104 41 88 44 72 46 Z' },
  messy: { paths: ['M57 90 C 52 54 70 30 100 30 C 130 30 148 54 143 90 C 140 76 134 68 126 66 C 124 76 114 70 108 62 C 102 72 92 68 86 62 C 80 70 70 74 66 68 C 60 72 58 80 57 90 Z'], hi: 'M76 44 C 86 36 106 34 122 40 C 106 40 90 42 76 44 Z' },
  manShort: { paths: ['M57 92 C 51 50 74 28 102 28 C 130 28 149 50 143 92 C 140 72 132 60 118 56 C 100 62 84 58 70 64 C 62 72 59 84 57 92 Z'], hi: 'M72 46 C 84 34 106 30 124 38 C 104 36 88 40 72 46 Z' },
  manQuiff: { paths: ['M57 92 C 48 52 62 24 94 18 C 124 14 150 38 143 92 C 140 72 132 60 118 54 C 100 46 82 50 70 62 C 62 72 59 84 57 92 Z'], hi: 'M70 40 C 80 26 100 20 122 26 C 102 26 84 32 70 40 Z' },
  manCurly: { paths: ['M57 90 C 52 56 62 34 82 30 Q 90 18 106 24 Q 124 18 130 34 C 148 42 148 70 143 90 Q 134 70 126 70 Q 118 58 100 60 Q 82 58 74 70 Q 64 72 57 90 Z'], hi: 'M78 38 C 88 30 106 28 122 34 C 106 34 90 36 78 38 Z' },
}
const FRONT_OF: Record<string, string> = {
  'straight-short': 'fringe', 'straight-medium': 'fringe', 'straight-long': 'curtain', 'straight-sleek': 'sleek',
  'curly-short': 'curly', 'curly-medium': 'curly', 'curly-long': 'curly', 'curly-bulky': 'curlyBulky', bun: 'bun',
  'side-swept-long': 'swept', 'bob-bangs': 'bangs', 'twin-buns': 'bun', 'side-ponytail': 'fringe', braids: 'sleek', 'spiky-tufts': 'fringe', 'wavy-messy': 'messy',
  'man-buzz': 'buzz', 'man-short': 'manShort', 'man-quiff': 'manQuiff', 'man-curly': 'manCurly',
}

// Piezas extra detrás de la cabeza (moños, coleta, mechones).
const EXTRA: Record<string, string[]> = {
  'twin-buns': ['M66 20 C 76 20 82 28 82 35 C 82 43 75 48 66 48 C 57 48 50 43 50 35 C 50 28 56 20 66 20 Z', 'M134 20 C 124 20 118 28 118 35 C 118 43 125 48 134 48 C 143 48 150 43 150 35 C 150 28 144 20 134 20 Z'],
  'side-ponytail': ['M138 54 C 162 48 180 70 177 102 C 175 126 169 142 160 158 C 158 144 156 124 150 108 C 146 92 142 74 136 66 Z'],
  'spiky-tufts': ['M62 64 C 48 56 36 44 30 26 C 46 28 62 38 74 52 Z', 'M138 64 C 152 56 164 44 170 26 C 154 28 138 38 126 52 Z'],
}
const BRAID_Y = [[126, 9, 10], [142, 8.5, 10], [158, 8, 10], [173, 6, 8]]

const BROW_PATHS: Record<AvatarConfig['brows'], [string, string]> = {
  arched: ['M70 88 C 75 83 85 82 92 86', 'M108 86 C 115 82 125 83 130 88'],
  flat: ['M71 87 C 77 85 86 85 92 87', 'M108 87 C 114 85 123 85 129 87'],
  raised: ['M70 82 C 75 77 85 76 92 80', 'M108 80 C 115 76 125 77 130 82'],
  angry: ['M70 82 C 76 84 85 87 92 90', 'M108 90 C 115 87 124 84 130 82'],
  worried: ['M70 90 C 76 88 85 84 92 80', 'M108 80 C 115 84 124 88 130 90'],
  'one-raised': ['M70 88 C 76 86 86 86 92 88', 'M108 82 C 115 77 125 78 130 83'],
}

type Props = { config: AvatarConfig; className?: string; /** miniatura de un selector: sin ids de capa y con otro encuadre */ thumb?: boolean; view?: string }

/** Dibujo SVG del avatar. Todo son curvas Bézier y los colores salen de variables CSS (ver avatarVars). */
export default function Avatar({ config, className, thumb, view = '0 0 200 200' }: Props) {
  const clip = 'av-' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const { gender, hair, eyes, brows, mouth, outfit, accessories } = config
  const has = (id: string) => (accessories as string[]).includes(id)
  const man = gender === 'man'
  const lid = (n: string) => (thumb ? undefined : `layer-${n}`)
  const R = thumb ? 150 : 100
  const front = FRONT[FRONT_OF[hair] ?? 'fringe']
  const [browL, browR] = BROW_PATHS[brows]
  const browW = man ? 4.4 : 3.2
  const back = BACK[hair] ?? ''

  return (
    <svg className={`avatar-svg${className ? ` ${className}` : ''}`} viewBox={view} preserveAspectRatio={thumb ? 'xMidYMid slice' : undefined}
      role={thumb ? 'presentation' : 'img'} aria-label={thumb ? undefined : 'Your avatar'} aria-hidden={thumb ? true : undefined}
      strokeLinecap="round" strokeLinejoin="round" style={avatarVars(config)}>
      <defs><clipPath id={clip}><circle cx="100" cy="100" r={R} /></clipPath></defs>
      <g clipPath={`url(#${clip})`}>
        <g id={lid('background')}>
          <circle cx="100" cy="100" r={R} className="av-bg" />
          <path className="av-bg-2" d="M-10 70 C 10 20 80 0 140 18 C 200 36 214 100 196 150 C 150 118 60 134 -10 70 Z" />
        </g>

        <g id={lid('back-hair')}>
          {(EXTRA[hair] ?? []).map((d) => <path key={d} className="av-hair" d={d} />)}
          {hair === 'braids' && [1, -1].map((sg) => BRAID_Y.map(([cy, rx, ry]) => <ellipse key={`${sg}${cy}`} className="av-hair" cx={sg === 1 ? 60 : 140} cy={cy} rx={rx} ry={ry} />))}
          {back && <path className="av-hair" d={back} />}
          {hair === 'bun' && <>
            <path className="av-hair" d="M100 6 C 115 6 126 17 126 30 C 126 39 119 44 110 44 C 104 46 96 46 90 44 C 81 42 74 38 74 30 C 74 17 85 6 100 6 Z" />
            <path className="av-hair-hi" opacity=".6" d="M84 16 C 92 9 108 9 116 16 C 106 13 94 13 84 16 Z" />
          </>}
        </g>

        <g id={lid('shoulders-outfit')}>
          {outfit === 'hoodie' && <path className="av-outfit-dk" d="M62 174 C 60 160 72 151 86 150 C 94 155 106 155 114 150 C 128 151 140 160 138 174 Z" />}
          <path className="av-outfit" d="M8 200 C 12 176 38 168 80 164 C 90 168 110 168 120 164 C 162 168 188 176 192 200 Z" />
          <path className="av-shade" opacity=".16" d="M120 164 C 162 168 188 176 192 200 C 176 190 150 180 122 172 Z" />
          <path className="av-shade" opacity=".1" d="M80 164 C 38 168 12 176 8 200 C 24 188 50 180 78 172 Z" />
          {outfit === 'tee' && <path className="avs-outfit-dk" strokeWidth="5" d="M80 167 C 90 188 110 188 120 167" />}
          {outfit === 'hoodie' && <>
            <path className="avs-outfit-dk" strokeWidth="6" d="M79 168 C 90 192 110 192 121 168" />
            <path className="avs-outfit-lt" strokeWidth="2.6" d="M88 178 C 86 186 87 192 85 200" />
            <path className="avs-outfit-lt" strokeWidth="2.6" d="M112 178 C 114 186 113 192 115 200" />
          </>}
          {outfit === 'collar' && <>
            <path className="av-outfit-lt" d="M84 146 C 76 152 70 162 68 172 C 78 176 88 180 98 192 C 92 176 88 160 84 146 Z" />
            <path className="av-outfit-lt" d="M116 146 C 124 152 130 162 132 172 C 122 176 112 180 102 192 C 108 176 112 160 116 146 Z" />
          </>}
          {outfit === 'jacket' && <>
            <path className="av-outfit-lt" d="M82 164 C 90 176 96 188 100 200 C 104 188 110 176 118 164 C 108 170 92 170 82 164 Z" />
            <path className="av-outfit-dk" d="M80 162 C 70 176 66 188 64 200 C 80 196 92 192 100 200 C 96 186 90 172 80 162 Z" />
            <path className="av-outfit-dk" d="M120 162 C 130 176 134 188 136 200 C 120 196 108 192 100 200 C 104 186 110 172 120 162 Z" />
          </>}
        </g>

        <g id={lid('neck-shadow')}>
          <path className="av-skin" d={man ? 'M82 130 C 83 150 81 160 77 166 C 88 184 112 184 123 166 C 119 160 117 150 118 130 Z' : 'M85 130 C 86 150 84 160 80 166 C 90 182 110 182 120 166 C 116 160 114 150 115 130 Z'} />
          <path className="av-skin-sh" opacity=".85" d={man ? 'M83 130 C 85 168 115 168 117 130 C 112 150 88 150 83 130 Z' : 'M86 130 C 88 168 112 168 114 130 C 110 150 90 150 86 130 Z'} />
          {outfit === 'vneck' && <>
            <path className="av-skin" d="M79 166 C 90 176 96 184 100 194 C 104 184 110 176 121 166 C 110 182 90 182 79 166 Z" />
            <path className="avs-outfit-dk" strokeWidth="4" d="M78 166 C 90 176 96 184 100 194 C 104 184 110 176 122 166" />
          </>}
          {outfit === 'turtleneck' && <>
            <path className="av-outfit" d="M83 146 C 92 153 108 153 117 146 C 120 156 121 166 124 173 C 110 182 90 182 76 173 C 79 166 80 156 83 146 Z" />
            <path className="avs-outfit-dk" strokeWidth="3" d="M84 148 C 92 156 108 156 116 148" />
            <path className="avs-outfit-dk" strokeWidth="2" opacity=".6" d="M80 160 C 90 166 110 166 120 160" />
          </>}
        </g>

        <g id={lid('head-ears')}>
          <path className="av-skin" d="M62 90 C 50 87 46 106 55 114 C 58 117 61 115 63 112 C 63 104 63 96 62 90 Z" />
          <path className="av-skin" d="M138 90 C 150 87 154 106 145 114 C 142 117 139 115 137 112 C 137 104 137 96 138 90 Z" />
          <path className="av-skin-sh" d="M57 98 C 52 98 52 106 57 108 C 59 105 59 101 57 98 Z" />
          <path className="av-skin-sh" d="M143 98 C 148 98 148 106 143 108 C 141 105 141 101 143 98 Z" />
          <path className="av-skin" d={man ? 'M100 38 C 70 38 58 62 59 88 C 60 114 70 136 88 142 C 94 145 106 145 112 142 C 130 136 140 114 141 88 C 142 62 130 38 100 38 Z' : 'M100 38 C 70 38 58 62 59 88 C 60 112 72 138 100 144 C 128 138 140 112 141 88 C 142 62 130 38 100 38 Z'} />
          <path className="av-skin-sh" opacity=".32" d="M141 86 C 141 112 128 138 100 144 C 124 132 133 112 133 92 C 133 88 137 86 141 86 Z" />
        </g>

        <g id={lid('face-features')}>
          <ellipse className="av-blush" opacity={man ? '.14' : '.32'} cx="72" cy="114" rx="8" ry="5" />
          <ellipse className="av-blush" opacity={man ? '.14' : '.32'} cx="128" cy="114" rx="8" ry="5" />
          <path className="avs-skin-sh" strokeWidth="2.4" d="M101 104 C 104 110 104 113 100 114 C 98.5 114.4 97.5 113.8 97 113" />
          <path className="avs-hair" strokeWidth={browW} d={browL} />
          <path className="avs-hair" strokeWidth={browW} d={browR} />
          {eyes === 'dot' && <>
            <ellipse className="av-ink" cx="82" cy="98" rx="4" ry="5" /><ellipse className="av-ink" cx="118" cy="98" rx="4" ry="5" />
            <circle className="av-white" cx="83.6" cy="96.2" r="1.5" /><circle className="av-white" cx="119.6" cy="96.2" r="1.5" />
          </>}
          {eyes === 'happy' && <>
            <path className="avs-ink" strokeWidth="3" d="M75 100 C 79 93 87 93 91 100" /><path className="avs-ink" strokeWidth="3" d="M109 100 C 113 93 121 93 125 100" />
          </>}
          {eyes === 'wink' && <>
            <ellipse className="av-ink" cx="82" cy="98" rx="4" ry="5" /><circle className="av-white" cx="83.6" cy="96.2" r="1.5" />
            <path className="avs-ink" strokeWidth="3" d="M111 99 C 115 94 122 94 126 99" />
          </>}
          {eyes === 'closed' && <>
            <path className="avs-ink" strokeWidth="3" d="M76 98 C 80 102 87 102 90 98" /><path className="avs-ink" strokeWidth="3" d="M110 98 C 114 102 121 102 124 98" />
          </>}
          {eyes === 'wide' && <>
            <circle className="av-eyewide" cx="82" cy="98" r="7.5" /><circle className="av-eyewide" cx="118" cy="98" r="7.5" />
            <circle className="av-ink" cx="82" cy="98.5" r="3.6" /><circle className="av-ink" cx="118" cy="98.5" r="3.6" />
            <circle className="av-white" cx="83.4" cy="97" r="1.2" /><circle className="av-white" cx="119.4" cy="97" r="1.2" />
          </>}
          {eyes === 'star' && <>
            <path className="av-accent" d="M82 90 Q 84 95 90 96 Q 85 99 86 106 Q 82 102 78 106 Q 79 99 74 96 Q 80 95 82 90 Z" />
            <path className="av-accent" d="M118 90 Q 120 95 126 96 Q 121 99 122 106 Q 118 102 114 106 Q 115 99 110 96 Q 116 95 118 90 Z" />
          </>}
          {eyes === 'cross' && <>
            <path className="avs-ink" strokeWidth="3" d="M77 93 C 80 96 84 100 87 103" /><path className="avs-ink" strokeWidth="3" d="M87 93 C 84 96 80 100 77 103" />
            <path className="avs-ink" strokeWidth="3" d="M113 93 C 116 96 120 100 123 103" /><path className="avs-ink" strokeWidth="3" d="M123 93 C 120 96 116 100 113 103" />
          </>}
          {mouth === 'smile' && <path className="avs-ink" strokeWidth="3" d="M91 126 C 96 131 104 131 109 126" />}
          {mouth === 'open' && <>
            <path className="av-ink" d="M87 124 C 93 137 107 137 113 124 C 107 128 93 128 87 124 Z" />
            <path className="av-blush" opacity=".9" d="M94 131 C 98 135 102 135 106 131 C 102 130 98 130 94 131 Z" />
          </>}
          {mouth === 'grin' && <>
            <path className="av-ink" d="M86 123 C 92 137 108 137 114 123 C 108 126 92 126 86 123 Z" />
            <path className="av-white" d="M89 124.5 C 95 127 105 127 111 124.5 C 110 128 107 130 104 130.5 C 100 131.2 100 131.2 96 130.5 C 93 130 90 128 89 124.5 Z" />
          </>}
          {mouth === 'laugh' && <>
            <path className="av-ink" d="M82 121 C 88 144 112 144 118 121 C 110 126 90 126 82 121 Z" />
            <path className="av-blush" opacity=".9" d="M91 136 C 96 142 104 142 109 136 C 104 133 96 133 91 136 Z" />
          </>}
          {mouth === 'o' && <>
            <ellipse className="av-ink" cx="100" cy="130" rx="5.5" ry="7" />
            <ellipse className="av-blush" opacity=".8" cx="100" cy="133" rx="3" ry="2.6" />
          </>}
          {mouth === 'tongue' && <>
            <path className="av-blush" opacity=".95" d="M95 128 C 95 141 105 141 105 128 Z" />
            <path className="avs-ink" strokeWidth="3" d="M89 125 C 95 131 105 131 111 125" />
          </>}
          {mouth === 'flat' && <path className="avs-ink" strokeWidth="3" d="M92 128 C 97 128.6 103 128.6 108 128" />}
          {mouth === 'frown' && <path className="avs-ink" strokeWidth="3" d="M91 131 C 96 125 104 125 109 131" />}
          {mouth === 'smirk' && <path className="avs-ink" strokeWidth="3" d="M91 127 C 98 130 106 129 111 124" />}
        </g>

        <g id={lid('front-hair')}>
          {front.paths.map((d) => <path key={d} className="av-hair" d={d} />)}
          <path className="av-hair-hi" opacity=".7" d={front.hi} />
        </g>

        <g id={lid('accessories')}>
          {has('beard') && <path className="av-hair" fillRule="evenodd" d="M60 100 C 60 130 76 150 100 152 C 124 150 140 130 140 100 C 136 114 130 118 122 118 C 114 114 86 114 78 118 C 70 118 64 114 60 100 Z M82 126 C 86 118 114 118 118 126 C 116 142 84 142 82 126 Z" />}
          {has('moustache') && <path className="av-hair" d="M82 118 C 88 111 96 113 100 117 C 104 113 112 111 118 118 C 112 123 106 120 100 122 C 94 120 88 123 82 118 Z" />}
          {has('headband') && <path className="avs-accent" strokeWidth="7" d="M58 78 C 72 50 128 50 142 78" />}
          {has('glasses') && <>
            <circle className="av-accent" opacity=".1" cx="82" cy="98" r="13" /><circle className="av-accent" opacity=".1" cx="118" cy="98" r="13" />
            <circle className="avs-accent" strokeWidth="3" cx="82" cy="98" r="13" /><circle className="avs-accent" strokeWidth="3" cx="118" cy="98" r="13" />
            <path className="avs-accent" strokeWidth="3" d="M95 96 C 98 93 102 93 105 96" />
            <path className="avs-accent" strokeWidth="3" d="M69 97 C 66 96 63 96 60 98" /><path className="avs-accent" strokeWidth="3" d="M131 97 C 134 96 137 96 140 98" />
          </>}
          {has('sunglasses') && <>
            <path className="av-ink" d="M68 93 C 68 90 76 90 82 90 C 90 90 96 91 96 97 C 96 105 90 109 82 109 C 74 109 68 104 68 93 Z" />
            <path className="av-ink" d="M132 93 C 132 90 124 90 118 90 C 110 90 104 91 104 97 C 104 105 110 109 118 109 C 126 109 132 104 132 93 Z" />
            <path className="avs-ink" strokeWidth="3" d="M96 93 C 98 91 102 91 104 93" />
            <path className="avs-ink" strokeWidth="3" d="M68 93 C 65 93 63 94 60 96" /><path className="avs-ink" strokeWidth="3" d="M132 93 C 135 93 137 94 140 96" />
            <path className="av-white" opacity=".25" d="M72 95 C 74 93 78 92 82 92 C 78 94 75 96 72 95 Z" />
          </>}
          {has('earrings') && <>
            <circle className="av-accent" cx="57" cy="117" r="3.6" /><circle className="av-accent" cx="143" cy="117" r="3.6" />
            <circle className="av-white" opacity=".6" cx="56" cy="116" r="1.1" /><circle className="av-white" opacity=".6" cx="142" cy="116" r="1.1" />
          </>}
          {has('necklace') && <>
            <path className="avs-accent" strokeWidth="2.4" d="M84 158 C 90 174 110 174 116 158" />
            <circle className="av-accent" cx="100" cy="172" r="3.4" />
          </>}
        </g>
      </g>
    </svg>
  )
}
