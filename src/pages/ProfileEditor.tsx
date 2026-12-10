import { useState } from 'react'
import type { AvatarConfig } from '../types'
import Avatar from '../components/Avatar'
import Icon from '../components/Icon'
import { ACCENTS, ACCESSORIES, BACKGROUNDS, FACES, HAIR_COLORS, HAIR_STYLES, OUTFITS, OUTFIT_COLORS, SKINS, normalizeAvatar } from '../avatar'

type Props = { avatar?: AvatarConfig; onChange: (a: AvatarConfig) => void }
type Tab = 'hair' | 'face' | 'outfit' | 'accessories' | 'colors'
const TABS: { id: Tab; label: string }[] = [
  { id: 'hair', label: 'Hair' }, { id: 'face', label: 'Face' }, { id: 'outfit', label: 'Outfit' }, { id: 'accessories', label: 'Accessories' }, { id: 'colors', label: 'Colors' },
]

type Choice = { id: string; label: string }
function Options({ label, list, value, onPick }: { label: string; list: Choice[]; value: string; onPick: (id: string) => void }) {
  return (
    <div role="group" aria-label={label} className="opts">
      {list.map((o) => <button key={o.id} type="button" className="opt" aria-pressed={value === o.id} onClick={() => onPick(o.id)}>{o.label}</button>)}
    </div>
  )
}

/** Pantalla "Profile": tarjeta con el avatar en vivo + editor por pestañas. Se guarda junto al resto del admin (Ctrl+S). */
export default function ProfileEditor({ avatar, onChange }: Props) {
  const a = normalizeAvatar(avatar)
  const [tab, setTab] = useState<Tab>('hair')
  const set = (patch: Partial<AvatarConfig>) => onChange({ ...a, ...patch })
  const swatch = (label: string, list: { id: string; label: string; c?: string; base?: string }[], key: 'bg' | 'skin' | 'hairColor' | 'outfitColor' | 'accent') => (
    <div className="av-row">
      <h3 className="lb">{label}</h3>
      <div role="group" aria-label={label} className="av-swatches">
        {list.map((o) => (
          <button key={o.id} type="button" className="av-sw" style={{ background: o.c ?? o.base }} aria-pressed={a[key] === o.id} aria-label={o.label} title={o.label}
            onClick={() => set({ [key]: o.id } as Partial<AvatarConfig>)} />
        ))}
      </div>
    </div>
  )

  return (
    <section className="block" aria-labelledby="h-profile">
      <h1 id="h-profile" className="title"><Icon name="user" size={28} /> Profile</h1>
      <p className="status">Your avatar. It is saved with the rest of the changes (Ctrl+S).</p>
      <div className="profile">
        <div className="avatar-card"><Avatar config={a} /></div>
        <div className="avatar-editor">
          <div className="ed-tabs" role="tablist" aria-label="Avatar categories">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls="av-panel" onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>
          <div role="tabpanel" id="av-panel" aria-labelledby={`tab-${tab}`} className="ed-panel">
            {tab === 'hair' && <Options label="Hair style" list={HAIR_STYLES} value={a.hair} onPick={(id) => set({ hair: id as AvatarConfig['hair'] })} />}
            {tab === 'face' && <Options label="Expression" list={FACES} value={a.face} onPick={(id) => set({ face: id as AvatarConfig['face'] })} />}
            {tab === 'outfit' && <Options label="Outfit" list={OUTFITS} value={a.outfit} onPick={(id) => set({ outfit: id as AvatarConfig['outfit'] })} />}
            {tab === 'accessories' && <Options label="Accessory" list={ACCESSORIES} value={a.accessory} onPick={(id) => set({ accessory: id as AvatarConfig['accessory'] })} />}
            {tab === 'colors' && <>
              {swatch('Background', BACKGROUNDS, 'bg')}
              {swatch('Skin', SKINS, 'skin')}
              {swatch('Hair', HAIR_COLORS, 'hairColor')}
              {swatch('Outfit', OUTFIT_COLORS, 'outfitColor')}
              {swatch('Accent (lips, blush, accessories)', ACCENTS, 'accent')}
            </>}
          </div>
        </div>
      </div>
    </section>
  )
}
