import { useState } from 'react'
import type { AvatarConfig } from '../types'
import Avatar from '../components/Avatar'
import Icon, { type IconName } from '../components/Icon'
import { ACCENTS, ACCESSORIES, BACKGROUNDS, FACES, HAIR_COLORS, HAIR_STYLES, OUTFITS, OUTFIT_COLORS, SKINS, normalizeAvatar } from '../avatar'

type Props = { avatar?: AvatarConfig; onChange: (a: AvatarConfig) => void }
type Tab = 'hair' | 'face' | 'outfit' | 'accessories'
type Choice = { id: string; label: string; c?: string; base?: string }

/** Cada pestaña: icono, opciones (se ven como miniaturas del avatar) y el color que le corresponde. */
const TABS: { id: Tab; label: string; icon: IconName; key: keyof AvatarConfig; list: Choice[]; view: string; color: keyof AvatarConfig; colors: Choice[] }[] = [
  { id: 'hair', label: 'Hair', icon: 'hair', key: 'hair', list: HAIR_STYLES, view: '10 0 180 190', color: 'hairColor', colors: HAIR_COLORS },
  { id: 'face', label: 'Face', icon: 'smile', key: 'face', list: FACES, view: '40 30 120 130', color: 'skin', colors: SKINS },
  { id: 'outfit', label: 'Outfit', icon: 'shirt', key: 'outfit', list: OUTFITS, view: '8 120 184 80', color: 'outfitColor', colors: OUTFIT_COLORS },
  { id: 'accessories', label: 'Accessories', icon: 'glasses', key: 'accessory', list: ACCESSORIES, view: '40 30 120 130', color: 'accent', colors: ACCENTS },
]

function Swatches({ label, list, value, onPick }: { label: string; list: Choice[]; value: string; onPick: (id: string) => void }) {
  return (
    <div role="group" aria-label={label} className="av-swatches">
      {list.map((o) => (
        <button key={o.id} type="button" className="av-sw" style={{ background: o.c ?? o.base }} aria-pressed={value === o.id} aria-label={o.label} title={o.label} onClick={() => onPick(o.id)} />
      ))}
    </div>
  )
}

/** Pantalla "Profile": avatar en vivo + editor visual (sin textos). Se guarda junto al resto del admin (Ctrl+S). */
export default function ProfileEditor({ avatar, onChange }: Props) {
  const a = normalizeAvatar(avatar)
  const [tab, setTab] = useState<Tab>('hair')
  const set = (patch: Partial<AvatarConfig>) => onChange({ ...a, ...patch })
  const t = TABS.find((x) => x.id === tab) ?? TABS[0]

  return (
    <section className="block" aria-labelledby="h-profile">
      <h1 id="h-profile" className="title"><Icon name="user" size={28} /> Profile</h1>
      <div className="profile">
        <div className="avatar-card">
          <Avatar config={a} />
          <div className="av-bgrow"><Icon name="image" size={16} /><Swatches label="Background" list={BACKGROUNDS} value={a.bg} onPick={(id) => set({ bg: id })} /></div>
        </div>
        <div className="avatar-editor">
          <div className="ed-tabs" role="tablist" aria-label="Avatar categories">
            {TABS.map((x) => (
              <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} aria-selected={tab === x.id} aria-controls="av-panel" aria-label={x.label} title={x.label} onClick={() => setTab(x.id)}>
                <Icon name={x.icon} size={22} />
              </button>
            ))}
          </div>
          <div role="tabpanel" id="av-panel" aria-labelledby={`tab-${t.id}`} className="ed-panel">
            <div role="group" aria-label={t.label} className="thumbs">
              {t.list.map((o) => (
                <button key={o.id} type="button" className="av-thumb" aria-pressed={a[t.key] === o.id} aria-label={o.label} title={o.label}
                  onClick={() => set({ [t.key]: o.id } as Partial<AvatarConfig>)}>
                  <Avatar thumb view={t.view} config={{ ...a, [t.key]: o.id } as AvatarConfig} />
                </button>
              ))}
            </div>
            <Swatches label={`${t.label} color`} list={t.colors} value={a[t.color] as string} onPick={(id) => set({ [t.color]: id } as Partial<AvatarConfig>)} />
          </div>
        </div>
      </div>
    </section>
  )
}
