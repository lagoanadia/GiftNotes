import { useId } from 'react'
import type { AvatarConfig } from '../types'
import { avatarVars } from '../avatar'
import { HAIRS } from '../hairs'
import type { Shape } from '../hairs'

const BROW_PATHS: Record<AvatarConfig['brows'], [string, string]> = {
  arched: ['M67 85 C 72 78 84 77 90 83', 'M110 83 C 116 77 128 78 133 85'],
  flat: ['M68 83 C 74 82 84 82 90 83', 'M110 83 C 116 82 126 82 132 83'],
  raised: ['M67 80 C 72 73 84 72 90 78', 'M110 78 C 116 72 128 73 133 80'],
  angry: ['M66 81 C 74 83 84 87 90 91', 'M110 91 C 116 87 126 83 134 81'],
  worried: ['M66 90 C 74 88 84 84 90 80', 'M110 80 C 116 84 126 88 134 90'],
  'one-raised': ['M68 86 C 74 84 84 84 90 86', 'M110 78 C 116 72 128 73 133 80'],
}

const FACE = 'M56 78 C 56 62 76 56 100 56 C 124 56 144 62 144 78 C 144 87 144 97 144 106 C 144 130 124 142 100 142 C 76 142 56 130 56 106 C 56 97 56 87 56 78 Z'
const FACE_MAN = 'M56 78 C 56 62 76 56 100 56 C 124 56 144 62 144 78 C 144 87 144 98 144 108 C 144 132 126 144 100 144 C 74 144 56 132 56 108 C 56 98 56 87 56 78 Z'
const SHIRT = 'M26 200 C 30 174 60 162 82 160 C 90 176 110 176 118 160 C 140 162 170 174 174 200 Z'
const SHIRT_V = 'M26 200 C 30 174 60 162 80 160 C 88 172 94 182 100 192 C 106 182 112 172 120 160 C 140 162 170 174 174 200 Z'

/** Una forma del peinado (círculo, elipse o trazo Bézier). */
function shape(s: Shape, i: number) {
  if (s[0] === 'c') return <circle key={i} cx={s[1]} cy={s[2]} r={s[3]} />
  if (s[0] === 'e') return <ellipse key={i} cx={s[1]} cy={s[2]} rx={s[3]} ry={s[4]} transform={`rotate(${s[5]} ${s[1]} ${s[2]})`} />
  return <path key={i} d={s[1]} />
}

/** Todas las formas se pintan como una sola masa: primero el contorno grueso de todas y encima el relleno, así no hay líneas entre mechones. */
function Mass({ shapes, grad }: { shapes: Shape[]; grad: string }) {
  return (
    <>
      <g className="av-lnfill" strokeWidth="7" strokeLinejoin="round">{shapes.map(shape)}</g>
      <g fill={`url(#${grad})`}>{shapes.map(shape)}</g>
    </>
  )
}

type Props = { config: AvatarConfig; className?: string; /** miniatura de un selector: sin ids de capa y con otro encuadre */ thumb?: boolean; view?: string }

/** Dibujo SVG del avatar (estilo cartoon con contorno). Todo son curvas Bézier y los colores salen de variables CSS (ver avatarVars). */
export default function Avatar({ config, className, thumb, view = '0 0 200 200' }: Props) {
  const uid = 'av-' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const clip = uid + 'c', grad = uid + 'g', face = uid + 'f', mclip = uid + 'm', sclip = uid + 's'
  const { gender, hair, eyes, brows, mouth, outfit, accessories } = config
  const has = (id: string) => (accessories as string[]).includes(id)
  const man = gender === 'man'
  const lid = (n: string) => (thumb ? undefined : `layer-${n}`)
  const R = thumb ? 150 : 100
  const def = HAIRS[hair] ?? HAIRS['straight-short']
  const [browL, browR] = BROW_PATHS[brows]
  const browW = man ? 5 : 4
  const nx = man ? 3 : 0 // el cuello del hombre es más ancho

  return (
    <svg className={`avatar-svg${className ? ` ${className}` : ''}`} viewBox={view} preserveAspectRatio={thumb ? 'xMidYMid slice' : undefined}
      role={thumb ? 'presentation' : 'img'} aria-label={thumb ? undefined : 'Your avatar'} aria-hidden={thumb ? true : undefined}
      strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" style={avatarVars(config)}>
      <defs>
        <clipPath id={clip}><circle cx="100" cy="100" r={R} /></clipPath>
        <clipPath id={mclip}><path d="M87 119 C 89 134 111 134 113 119 Z" /></clipPath>
        <clipPath id={sclip}><path d={SHIRT} /></clipPath>
        <clipPath id={face}><path d={man ? FACE_MAN : FACE} /></clipPath>
        <linearGradient id={grad} gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="110">
          <stop offset="0" className="av-g0" /><stop offset="1" className="av-g1" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <g id={lid('background')}>
          <circle cx="100" cy="100" r={R} className="av-bg" />
          <path className="av-bg-2" d="M100 18 C 112 40 150 82 182 100 C 150 118 112 160 100 182 C 88 160 50 118 18 100 C 50 82 88 40 100 18 Z" />
        </g>

        <g id={lid('back-hair')}>
          {def.back && <Mass shapes={[...def.back, ...(def.front ?? [])]} grad={grad} />}
        </g>

        <g id={lid('neck-shadow')}>
          <path className="av-skin av-ln" d={`M${83 - nx} 128 C ${83 - nx} 144 ${81 - nx} 154 ${79 - nx} 164 C 92 178 108 178 ${121 + nx} 164 C ${119 + nx} 154 ${117 + nx} 144 ${117 + nx} 128 Z`} />
          <path className="av-skin-sh" opacity=".55" d={`M${83 - nx} 128 C 92 146 108 146 ${117 + nx} 128 C 105 128 95 128 ${83 - nx} 128 Z`} />
          {outfit === 'vneck' && <path className="av-skin" d="M80 160 C 88 172 94 182 100 192 C 106 182 112 172 120 160 Z" />}
        </g>

        <g id={lid('shoulders-outfit')}>
          <path className="av-outfit av-ln" d={outfit === 'vneck' ? SHIRT_V : SHIRT} />
          {outfit === 'tee' && <path className="av-outfit-dk av-ln" strokeWidth="3" d="M82 160 C 90 176 110 176 118 160 C 120 160 121 160 122 161 C 112 183 88 183 78 161 C 79 160 80 160 82 160 Z" />}
          {outfit === 'vneck' && <path className="av-outfit-dk av-ln" strokeWidth="3" d="M80 160 C 88 172 94 182 100 192 C 106 182 112 172 120 160 C 122 160 123 161 124 162 C 114 180 106 192 100 199 C 94 192 86 180 76 162 C 77 161 78 160 80 160 Z" />}
          {outfit === 'striped' && <>
            <g clipPath={`url(#${sclip})`}>
              {[178, 188, 198].map((y) => <path key={y} className="av-outfit-lt" d={`M20 ${y} C 70 ${y - 7} 130 ${y - 7} 180 ${y} C 180 ${y + 2} 180 ${y + 4} 180 ${y + 5} C 130 ${y - 2} 70 ${y - 2} 20 ${y + 5} C 20 ${y + 4} 20 ${y + 2} 20 ${y} Z`} />)}
            </g>
            <path className="av-lnline" strokeWidth="3.5" d={SHIRT} />
            <path className="av-outfit-dk av-ln" strokeWidth="3" d="M82 160 C 90 176 110 176 118 160 C 120 160 121 160 122 161 C 112 183 88 183 78 161 C 79 160 80 160 82 160 Z" />
          </>}
          {outfit === 'overall' && <>
            <path className="av-outfit-dk av-ln" strokeWidth="3" d="M82 160 C 90 176 110 176 118 160 C 120 160 121 160 122 161 C 112 183 88 183 78 161 C 79 160 80 160 82 160 Z" />
            <path className="av-overall av-ln" strokeWidth="3" d="M66 164 C 70 161 76 161 80 162 C 82 170 84 178 86 188 C 82 189 78 189 74 188 C 71 180 68 172 66 164 Z" />
            <path className="av-overall av-ln" strokeWidth="3" d="M134 164 C 130 161 124 161 120 162 C 118 170 116 178 114 188 C 118 189 122 189 126 188 C 129 180 132 172 134 164 Z" />
            <path className="av-overall av-ln" strokeWidth="3" d="M74 186 C 88 184 112 184 126 186 C 128 190 129 195 130 200 C 110 200 90 200 70 200 C 71 195 72 190 74 186 Z" />
            <circle className="av-outfit-lt" cx="80" cy="190" r="2.4" /><circle className="av-outfit-lt" cx="120" cy="190" r="2.4" />
          </>}
          {outfit === 'hoodie' && <>
            <path className="av-outfit-dk av-ln" d="M56 170 C 52 146 74 134 100 134 C 126 134 148 146 144 170 C 130 182 70 182 56 170 Z" />
            <path className="av-skin av-ln" d="M83 142 C 83 156 81 164 79 170 C 92 182 108 182 121 170 C 119 164 117 156 117 142 Z" />
            <path className="av-outfit-dk av-ln" strokeWidth="3" d="M80 166 C 90 182 110 182 120 166 C 123 166 125 168 127 170 C 115 192 85 192 73 170 C 75 168 77 166 80 166 Z" />
            <path className="avs-outfit-lt" strokeWidth="3" d="M92 188 C 91 193 92 198 90 200" />
            <path className="avs-outfit-lt" strokeWidth="3" d="M108 188 C 109 193 108 198 110 200" />
          </>}
          {outfit === 'turtleneck' && <>
            <path className="av-outfit" d="M79 130 C 79 144 79 154 78 163 C 90 178 110 178 122 163 C 121 154 121 144 121 130 C 110 134 90 134 79 130 Z" />
            <path className="av-lnline" d="M78 164 C 79 154 79 144 79 130 C 90 134 110 134 121 130 C 121 144 121 154 122 164" />
            <path className="avs-outfit-dk" strokeWidth="3" opacity=".7" d="M80 146 C 90 152 110 152 120 146" />
          </>}
        </g>

        {def.mid && <g><Mass shapes={def.mid} grad={grad} /></g>}

        <g id={lid('head-ears')}>
          {!def.hideEars && <>
            <ellipse className="av-skin av-ln" cx="53" cy="104" rx="8" ry="11" /><ellipse className="av-skin av-ln" cx="147" cy="104" rx="8" ry="11" />
          </>}
          <path className="av-skin av-ln" d={man ? FACE_MAN : FACE} />
          <path className="av-skin-sh" opacity=".22" d="M144 90 C 144 124 126 142 100 142 C 126 134 136 118 136 96 Z" />
        </g>

        <g id={lid('face-features')}>
          <ellipse className="av-blush" opacity={man ? '.25' : '.55'} cx="68" cy="116" rx="8" ry="5" />
          <ellipse className="av-blush" opacity={man ? '.25' : '.55'} cx="132" cy="116" rx="8" ry="5" />
          <path className="avs-ink" strokeWidth={browW} d={browL} />
          <path className="avs-ink" strokeWidth={browW} d={browR} />
          {(eyes === 'dot' || eyes === 'wink' || eyes === 'wide') && [78, ...(eyes === 'wink' ? [] : [122])].map((x) => <g key={x}>
            <ellipse className="av-white av-ln" strokeWidth="2.5" cx={x} cy="100" rx={eyes === 'wide' ? 9 : 7} ry={eyes === 'wide' ? 10 : 8} />
            <circle className="av-ink" cx={x + 1} cy="101" r={eyes === 'wide' ? 3.8 : 4.2} />
            <circle className="av-white" cx={x + 2.4} cy="99" r="1.3" />
          </g>)}
          {eyes === 'wink' && <path className="avs-ink" strokeWidth="4" d="M114 99 Q 122 91 130 99" />}
          {eyes === 'happy' && <>
            <path className="avs-ink" strokeWidth="4" d="M70 101 Q 78 91 86 101" /><path className="avs-ink" strokeWidth="4" d="M114 101 Q 122 91 130 101" />
          </>}
          {eyes === 'closed' && <>
            <path className="avs-ink" strokeWidth="4" d="M70 98 Q 78 105 86 98" /><path className="avs-ink" strokeWidth="4" d="M114 98 Q 122 105 130 98" />
          </>}
          {eyes === 'star' && <>
            <path className="av-star av-ln" strokeWidth="2" transform="translate(-4 2)" d="M82 90 Q 84 95 90 96 Q 85 99 86 106 Q 82 102 78 106 Q 79 99 74 96 Q 80 95 82 90 Z" />
            <path className="av-star av-ln" strokeWidth="2" transform="translate(4 2)" d="M118 90 Q 120 95 126 96 Q 121 99 122 106 Q 118 102 114 106 Q 115 99 110 96 Q 116 95 118 90 Z" />
          </>}
          {eyes === 'cross' && <>
            <path className="avs-ink" strokeWidth="4" d="M72 93 C 76 97 80 101 84 105" /><path className="avs-ink" strokeWidth="4" d="M84 93 C 80 97 76 101 72 105" />
            <path className="avs-ink" strokeWidth="4" d="M116 93 C 120 97 124 101 128 105" /><path className="avs-ink" strokeWidth="4" d="M128 93 C 124 97 120 101 116 105" />
          </>}
          {mouth === 'smile' && <path className="avs-ink" strokeWidth="3.5" d="M90 121 Q 100 131 110 121" />}
          {mouth === 'open' && <>
            <path className="av-mouth av-ln" strokeWidth="3" d="M90 120 C 92 135 108 135 110 120 Z" />
            <path className="av-tongue" d="M94 130 C 97 134 103 134 106 130 C 103 128 97 128 94 130 Z" />
          </>}
          {mouth === 'grin' && <>
            <path className="av-mouth" d="M87 119 C 89 134 111 134 113 119 Z" />
            <g clipPath={`url(#${mclip})`}>
              <path className="av-white" d="M84 116 C 95 116 105 116 116 116 C 116 120 116 122 116 124.5 C 108 126 92 126 84 124.5 C 84 122 84 120 84 116 Z" />
              <path className="av-tongue" d="M92 136 C 96 128 104 128 108 136 Z" />
            </g>
            <path className="avs-ink" strokeWidth="3" d="M87 119 C 89 134 111 134 113 119 Z" />
          </>}
          {mouth === 'laugh' && <>
            <path className="av-mouth av-ln" strokeWidth="3" d="M84 117 C 86 142 114 142 116 117 Z" />
            <path className="av-tongue" d="M92 134 C 96 140 104 140 108 134 C 104 131 96 131 92 134 Z" />
          </>}
          {mouth === 'o' && <ellipse className="av-mouth av-ln" strokeWidth="3" cx="100" cy="129" rx="6" ry="8" />}
          {mouth === 'tongue' && <>
            <path className="av-tongue av-ln" strokeWidth="3" d="M96 125 C 96 137 104 137 104 125 Z" />
            <path className="avs-ink" strokeWidth="3.5" d="M90 121 Q 100 131 110 121" />
          </>}
          {mouth === 'flat' && <path className="avs-ink" strokeWidth="3.5" d="M92 127 C 97 127.6 103 127.6 108 127" />}
          {mouth === 'frown' && <path className="avs-ink" strokeWidth="3.5" d="M90 131 Q 100 121 110 131" />}
          {mouth === 'smirk' && <path className="avs-ink" strokeWidth="3.5" d="M90 125 C 98 131 106 130 111 122" />}
        </g>

        <g id={lid('front-hair')}>
          {def.front && <>
            <g clipPath={`url(#${face})`} className="av-lnline" strokeWidth="7" strokeLinejoin="round">{def.front.map(shape)}</g>
            <g fill={`url(#${grad})`}>{def.front.map(shape)}</g>
          </>}
          {def.over && <Mass shapes={def.over} grad={grad} />}
          {(def.shade ?? []).map((d) => <path key={d} className="av-hair-sh" opacity=".35" d={d} />)}
        </g>

        <g id={lid('accessories')}>
          {has('headband') && <path className="avs-accent" strokeWidth="7" d="M56 74 C 68 44 132 44 144 74" />}
          {has('beard') && <path className="av-hair av-ln" fillRule="evenodd" d="M56 100 C 56 130 74 146 100 148 C 126 146 144 130 144 100 C 140 114 132 118 124 118 C 114 114 86 114 76 118 C 68 118 60 114 56 100 Z M80 126 C 86 118 114 118 120 126 C 118 142 82 142 80 126 Z" />}
          {has('moustache') && <path className="av-hair av-ln" strokeWidth="3" d="M80 116 C 88 108 96 110 100 114 C 104 110 112 108 120 116 C 112 122 106 118 100 120 C 94 118 88 122 80 116 Z" />}
          {has('glasses') && <>
            <circle className="av-accent" opacity=".12" cx="78" cy="99" r="14" /><circle className="av-accent" opacity=".12" cx="122" cy="99" r="14" />
            <circle className="avs-accent" strokeWidth="3.5" cx="78" cy="99" r="14" /><circle className="avs-accent" strokeWidth="3.5" cx="122" cy="99" r="14" />
            <path className="avs-accent" strokeWidth="3.5" d="M92 99 C 96 95 104 95 108 99" />
            <path className="avs-accent" strokeWidth="3.5" d="M64 97 C 61 97 58 98 56 100" /><path className="avs-accent" strokeWidth="3.5" d="M136 97 C 139 97 142 98 144 100" />
          </>}
          {has('sunglasses') && <>
            <path className="av-ink" d="M64 92 C 64 90 72 90 78 90 C 86 90 92 91 92 98 C 92 106 86 110 78 110 C 70 110 64 105 64 92 Z" />
            <path className="av-ink" d="M136 92 C 136 90 128 90 122 90 C 114 90 108 91 108 98 C 108 106 114 110 122 110 C 130 110 136 105 136 92 Z" />
            <path className="avs-ink" strokeWidth="3.5" d="M92 94 C 96 92 104 92 108 94" />
            <path className="avs-ink" strokeWidth="3.5" d="M64 93 C 61 93 58 94 56 96" /><path className="avs-ink" strokeWidth="3.5" d="M136 93 C 139 93 142 94 144 96" />
            <path className="av-white" opacity=".25" d="M68 95 C 70 93 74 92 78 92 C 74 94 71 96 68 95 Z" />
          </>}
          {has('earrings') && <>
            <circle className="avs-accent" strokeWidth="3.5" cx="52" cy="118" r="6" /><circle className="avs-accent" strokeWidth="3.5" cx="148" cy="118" r="6" />
          </>}
          {has('necklace') && <>
            <path className="avs-accent" strokeWidth="3" d="M88 168 C 94 182 106 182 112 168" />
            <circle className="av-accent av-ln" strokeWidth="2.5" cx="100" cy="181" r="4" />
          </>}
        </g>
      </g>
    </svg>
  )
}
