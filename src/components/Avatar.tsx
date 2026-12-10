import { useId } from 'react'
import type { AvatarConfig } from '../types'
import { avatarVars } from '../avatar'

/** Dibujo SVG del avatar. Todo son curvas Bézier y los colores salen de variables CSS (ver avatarVars). */
export default function Avatar({ config, className }: { config: AvatarConfig; className?: string }) {
  const clip = 'av-' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const { hair, face, outfit, accessory } = config
  return (
    <svg className={`avatar-svg${className ? ` ${className}` : ''}`} viewBox="0 0 200 200" role="img" aria-label="Your avatar"
      strokeLinecap="round" strokeLinejoin="round" style={avatarVars(config)}>
      <defs><clipPath id={clip}><circle cx="100" cy="100" r="100" /></clipPath></defs>
      <g clipPath={`url(#${clip})`}>
        <g id="layer-background">
          <circle cx="100" cy="100" r="100" className="av-bg" />
          <path className="av-bg-2" d="M-10 70 C 10 20 80 0 140 18 C 200 36 214 100 196 150 C 150 118 60 134 -10 70 Z" />
        </g>

        <g id="layer-back-hair">
          {hair === 'short' && <path className="av-hair" d="M56 100 C 46 54 72 26 100 26 C 128 26 154 54 144 100 C 120 110 80 110 56 100 Z" />}
          {hair === 'long' && <path className="av-hair" d="M52 98 C 38 50 68 22 100 22 C 132 22 162 50 148 98 C 154 130 156 158 148 178 C 130 190 70 190 52 178 C 44 158 46 130 52 98 Z" />}
          {hair === 'curly' && <path className="av-hair" d="M50 104 Q 32 92 42 74 Q 30 52 52 42 Q 56 20 82 26 Q 100 10 118 26 Q 144 20 148 42 Q 170 52 158 74 Q 168 92 150 104 Q 154 124 138 128 C 118 112 82 112 62 128 Q 46 124 50 104 Z" />}
          {hair === 'bun' && <>
            <path className="av-hair" d="M56 100 C 46 54 72 26 100 26 C 128 26 154 54 144 100 C 120 110 80 110 56 100 Z" />
            <path className="av-hair" d="M100 6 C 115 6 126 17 126 30 C 126 39 119 44 110 44 C 104 46 96 46 90 44 C 81 42 74 38 74 30 C 74 17 85 6 100 6 Z" />
            <path className="av-hair-hi" opacity=".6" d="M84 16 C 92 9 108 9 116 16 C 106 13 94 13 84 16 Z" />
          </>}
        </g>

        <g id="layer-shoulders-outfit">
          {outfit === 'hoodie' && <path className="av-outfit-dk" d="M62 172 C 58 146 76 138 100 138 C 124 138 142 146 138 172 Z" />}
          <path className="av-outfit" d="M8 200 C 12 176 38 168 80 164 C 90 168 110 168 120 164 C 162 168 188 176 192 200 Z" />
          <path className="av-shade" opacity=".16" d="M120 164 C 162 168 188 176 192 200 C 176 190 150 180 122 172 Z" />
          <path className="av-shade" opacity=".1" d="M80 164 C 38 168 12 176 8 200 C 24 188 50 180 78 172 Z" />
          {outfit === 'tee' && <path className="avs-outfit-dk" strokeWidth="5" d="M74 162 C 86 190 114 190 126 162" />}
          {outfit === 'hoodie' && <>
            <path className="avs-outfit-dk" strokeWidth="6" d="M72 162 C 86 192 114 192 128 162" />
            <path className="avs-accent" strokeWidth="2.6" d="M88 178 C 86 186 87 192 85 200" />
            <path className="avs-accent" strokeWidth="2.6" d="M112 178 C 114 186 113 192 115 200" />
          </>}
          {outfit === 'collar' && <>
            <path className="av-outfit-lt" d="M84 146 C 76 152 70 162 68 172 C 78 176 88 180 98 192 C 92 176 88 160 84 146 Z" />
            <path className="av-outfit-lt" d="M116 146 C 124 152 130 162 132 172 C 122 176 112 180 102 192 C 108 176 112 160 116 146 Z" />
          </>}
        </g>

        <g id="layer-neck-shadow">
          <path className="av-skin" d="M85 130 C 86 150 84 160 80 166 C 90 182 110 182 120 166 C 116 160 114 150 115 130 Z" />
          <path className="av-skin-sh" d="M86 130 C 88 168 112 168 114 130 C 110 150 90 150 86 130 Z" opacity=".85" />
        </g>

        <g id="layer-head-ears">
          <path className="av-skin" d="M61 92 C 49 90 47 108 61 113 C 62 105 62 98 61 92 Z" />
          <path className="av-skin" d="M139 92 C 151 90 153 108 139 113 C 138 105 138 98 139 92 Z" />
          <path className="av-skin-sh" d="M57 98 C 52 98 52 106 57 108 C 59 105 59 101 57 98 Z" />
          <path className="av-skin-sh" d="M143 98 C 148 98 148 106 143 108 C 141 105 141 101 143 98 Z" />
          <path className="av-skin" d="M100 38 C 70 38 58 62 59 88 C 60 112 72 138 100 144 C 128 138 140 112 141 88 C 142 62 130 38 100 38 Z" />
          <path className="av-skin-sh" opacity=".45" d="M141 88 C 140 112 128 138 100 144 C 122 134 131 112 129 88 C 134 80 138 82 141 88 Z" />
        </g>

        <g id="layer-face-features">
          <ellipse className="av-accent" opacity=".26" cx="72" cy="114" rx="8" ry="5" />
          <ellipse className="av-accent" opacity=".26" cx="128" cy="114" rx="8" ry="5" />
          <path className="avs-skin-sh" strokeWidth="2.4" d="M101 104 C 104 110 104 113 100 114 C 98.5 114.4 97.5 113.8 97 113" />
          <path className="avs-hair" strokeWidth="3.2" d={face === 'calm' ? 'M71 88 C 77 85 86 85 92 87' : 'M70 88 C 75 83 85 82 92 86'} />
          <path className="avs-hair" strokeWidth="3.2" d={face === 'wink' ? 'M108 83 C 115 79 125 80 130 85' : face === 'calm' ? 'M108 87 C 114 85 123 85 129 88' : 'M108 86 C 115 82 125 83 130 88'} />
          {face === 'happy' && <>
            <ellipse className="av-ink" cx="82" cy="98" rx="4" ry="5" /><ellipse className="av-ink" cx="118" cy="98" rx="4" ry="5" />
            <circle className="av-white" cx="83.6" cy="96.2" r="1.5" /><circle className="av-white" cx="119.6" cy="96.2" r="1.5" />
            <path className="av-ink" d="M87 124 C 93 137 107 137 113 124 C 107 128 93 128 87 124 Z" />
            <path className="av-accent" opacity=".75" d="M94 131 C 98 135 102 135 106 131 C 102 130 98 130 94 131 Z" />
          </>}
          {face === 'calm' && <>
            <path className="avs-ink" strokeWidth="3" d="M76 99 C 80 94 87 94 90 99" /><path className="avs-ink" strokeWidth="3" d="M110 99 C 114 94 121 94 125 99" />
            <path className="avs-ink" strokeWidth="3" d="M91 126 C 96 131 104 131 109 126" />
          </>}
          {face === 'wink' && <>
            <ellipse className="av-ink" cx="82" cy="98" rx="4" ry="5" /><circle className="av-white" cx="83.6" cy="96.2" r="1.5" />
            <path className="avs-ink" strokeWidth="3" d="M111 99 C 115 94 122 94 126 99" />
            <path className="avs-ink" strokeWidth="3" d="M90 126 C 98 133 108 132 112 123" />
          </>}
        </g>

        <g id="layer-front-hair">
          {hair === 'short' && <>
            <path className="av-hair" d="M60 90 C 56 52 76 32 100 32 C 126 32 146 52 140 90 C 138 74 130 64 118 60 C 104 70 80 70 66 78 C 63 82 61 86 60 90 Z" />
            <path className="av-hair-hi" opacity=".7" d="M74 50 C 84 39 104 35 122 41 C 104 41 88 45 74 50 Z" />
          </>}
          {hair === 'long' && <>
            <path className="av-hair" d="M100 33 C 72 33 52 54 52 100 C 52 114 54 122 52 132 C 66 118 64 86 80 66 C 88 58 96 54 100 52 Z" />
            <path className="av-hair" d="M100 33 C 128 33 148 54 148 100 C 148 114 146 122 148 132 C 134 118 136 86 120 66 C 112 58 104 54 100 52 Z" />
            <path className="av-hair-hi" opacity=".7" d="M68 56 C 76 44 90 38 100 38 C 88 42 78 50 68 56 Z" />
          </>}
          {hair === 'curly' && <>
            <path className="av-hair" d="M60 84 C 56 52 76 32 100 32 C 126 32 146 52 140 84 Q 134 70 126 72 Q 120 56 106 62 Q 96 52 84 62 Q 70 56 68 72 Q 62 70 60 84 Z" />
            <path className="av-hair-hi" opacity=".7" d="M76 46 C 86 38 104 36 120 42 C 104 42 90 44 76 46 Z" />
          </>}
          {hair === 'bun' && <>
            <path className="av-hair" d="M60 86 C 58 52 78 34 100 34 C 124 34 144 52 140 86 C 134 66 118 54 100 54 C 82 54 66 66 60 86 Z" />
            <path className="av-hair-hi" opacity=".7" d="M72 52 C 84 42 104 40 124 48 C 104 46 88 48 72 52 Z" />
          </>}
        </g>

        <g id="layer-accessories">
          {accessory === 'glasses' && <>
            <circle className="av-accent" opacity=".1" cx="82" cy="98" r="13" /><circle className="av-accent" opacity=".1" cx="118" cy="98" r="13" />
            <circle className="avs-accent" strokeWidth="3" cx="82" cy="98" r="13" /><circle className="avs-accent" strokeWidth="3" cx="118" cy="98" r="13" />
            <path className="avs-accent" strokeWidth="3" d="M95 96 C 98 93 102 93 105 96" />
            <path className="avs-accent" strokeWidth="3" d="M69 97 C 66 96 63 96 60 98" /><path className="avs-accent" strokeWidth="3" d="M131 97 C 134 96 137 96 140 98" />
          </>}
          {accessory === 'earrings' && <>
            <circle className="av-accent" cx="57" cy="117" r="3.6" /><circle className="av-accent" cx="143" cy="117" r="3.6" />
            <circle className="av-white" opacity=".6" cx="56" cy="116" r="1.1" /><circle className="av-white" opacity=".6" cx="142" cy="116" r="1.1" />
          </>}
          {accessory === 'headband' && <path className="avs-accent" strokeWidth="7" d="M58 78 C 72 50 128 50 142 78" />}
        </g>
      </g>
    </svg>
  )
}
