import { useState } from 'react'
import type { AvatarConfig } from '../types'
import Avatar from '../components/Avatar'
import { THEMES, themeOf, useDark } from '../theme'
import Icon, { type IconName } from '../components/Icon'
import { ACCENTS, BACKGROUNDS, BROWS, EYES, GENDERS, HAIR_COLORS, MOUTHS, OUTFITS, OUTFIT_COLORS, SKINS, accessoriesFor, fitGender, hairFor, normalizeAvatar, toggleAccessory } from '../avatar'

type Props = { avatar?: AvatarConfig; onChange: (a: AvatarConfig) => void; username?: string; onRename?: () => void; theme?: string; onTheme?: (t: string) => void; onPassword?: () => void; onDelete?: () => void }
type Tab = 'body' | 'hair' | 'face' | 'outfit' | 'accessories'
type Choice = { id: string; label: string; c?: string; base?: string }

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'body', label: 'Gender and skin tone', icon: 'user' }, { id: 'hair', label: 'Hair', icon: 'hair' }, { id: 'face', label: 'Face', icon: 'smile' },
  { id: 'outfit', label: 'Outfit', icon: 'shirt' }, { id: 'accessories', label: 'Accessories', icon: 'glasses' },
]
const HEAD = '10 0 180 190', EYE_V = '62 62 76 76', BROW_V = '62 62 76 76', MOUTH_V = '62 86 76 76', FIT = '55 138 90 62', ACC = '40 40 120 120'

function Swatches({ label, list, value, onPick }: { label: string; list: Choice[]; value: string; onPick: (id: string) => void }) {
  return (
    <div role="group" aria-label={label} className="av-swatches">
      {list.map((o) => (
        <button key={o.id} type="button" className="av-sw" style={{ background: o.c ?? o.base }} aria-pressed={value === o.id} aria-label={o.label} title={o.label} onClick={() => onPick(o.id)} />
      ))}
    </div>
  )
}

/** Cuadrícula de miniaturas: cada una es el avatar con esa opción aplicada (sin textos). */
function Thumbs({ label, items, view, isOn, onPick }: { label: string; items: { id: string; label: string; config: AvatarConfig }[]; view: string; isOn: (id: string) => boolean; onPick: (id: string) => void }) {
  return (
    <div role="group" aria-label={label} className="thumbs">
      {items.map((o) => (
        <button key={o.id} type="button" className="av-thumb" aria-pressed={isOn(o.id)} aria-label={o.label} title={o.label} onClick={() => onPick(o.id)}>
          <Avatar thumb view={view} config={o.config} />
        </button>
      ))}
    </div>
  )
}

/** Pantalla "Profile": avatar en vivo + editor visual (sin textos). Se guarda junto al resto del admin (Ctrl+S). */
export default function ProfileEditor({ avatar, onChange, username, onRename, theme, onTheme, onPassword, onDelete }: Props) {
  const a = normalizeAvatar(avatar)
  const [tab, setTab] = useState<Tab>('body')
  const set = (patch: Partial<AvatarConfig>) => onChange({ ...a, ...patch })
  const [dark, setDark] = useDark()
  const cur = themeOf(theme)
  const t = TABS.find((x) => x.id === tab) ?? TABS[0]

  return (
    <section className="block" aria-labelledby="h-profile">
      <h1 id="h-profile" className="title"><Icon name="user" size={28} /> Profile</h1>
      <div className="profile">
        <div className="avatar-card">
          <Avatar config={a} />
          <div className="av-bgrow"><Icon name="image" size={16} /><Swatches label="Background" list={BACKGROUNDS} value={a.bg} onPick={(id) => set({ bg: id })} /></div>
          {username && <button type="button" className="av-user" onClick={onRename} title="Cambiar nombre de usuario" aria-label={`@${username}, cambiar nombre de usuario`}>@{username}<Icon name="pencil" size={14} /></button>}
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
            {tab === 'body' && <>
              <Thumbs label="Gender" view={HEAD} items={GENDERS.map((g) => ({ ...g, config: fitGender(a, g.id) }))} isOn={(id) => a.gender === id} onPick={(id) => onChange(fitGender(a, id as AvatarConfig['gender']))} />
              <Swatches label="Skin tone" list={SKINS} value={a.skin} onPick={(id) => set({ skin: id })} />
            </>}
            {tab === 'hair' && <>
              <Thumbs label="Hair style" view={HEAD} items={hairFor(a.gender).map((h) => ({ ...h, config: { ...a, hair: h.id } }))} isOn={(id) => a.hair === id} onPick={(id) => set({ hair: id as AvatarConfig['hair'] })} />
              <Swatches label="Hair color" list={HAIR_COLORS} value={a.hairColor} onPick={(id) => set({ hairColor: id })} />
            </>}
            {tab === 'face' && <>
              <Thumbs label="Eyes" view={EYE_V} items={EYES.map((f) => ({ ...f, config: { ...a, eyes: f.id } }))} isOn={(id) => a.eyes === id} onPick={(id) => set({ eyes: id as AvatarConfig['eyes'] })} />
              <Thumbs label="Eyebrows" view={BROW_V} items={BROWS.map((f) => ({ ...f, config: { ...a, brows: f.id } }))} isOn={(id) => a.brows === id} onPick={(id) => set({ brows: id as AvatarConfig['brows'] })} />
              <Thumbs label="Mouth" view={MOUTH_V} items={MOUTHS.map((f) => ({ ...f, config: { ...a, mouth: f.id } }))} isOn={(id) => a.mouth === id} onPick={(id) => set({ mouth: id as AvatarConfig['mouth'] })} />
            </>}
            {tab === 'outfit' && <>
              <Thumbs label="Outfit" view={FIT} items={OUTFITS.map((o) => ({ ...o, config: { ...a, outfit: o.id } }))} isOn={(id) => a.outfit === id} onPick={(id) => set({ outfit: id as AvatarConfig['outfit'] })} />
              <Swatches label="Outfit color" list={OUTFIT_COLORS} value={a.outfitColor} onPick={(id) => set({ outfitColor: id })} />
            </>}
            {tab === 'accessories' && <>
              <Thumbs label="Accessories (pick several)" view={ACC} items={accessoriesFor(a.gender).map((o) => ({ ...o, config: { ...a, accessories: [o.id] } }))}
                isOn={(id) => a.accessories.includes(id as AvatarConfig['accessories'][number])} onPick={(id) => set({ accessories: toggleAccessory(a.accessories, id as AvatarConfig['accessories'][number]) })} />
              <Swatches label="Accessory color" list={ACCENTS} value={a.accent} onPick={(id) => set({ accent: id })} />
            </>}
          </div>
        </div>
        {onTheme && <aside className="settings" aria-labelledby="h-set">
          <h2 id="h-set">Ajustes</h2>
          <div className="set-row">
            <span id="dk">Modo oscuro</span>
            <button type="button" role="switch" aria-checked={dark} aria-labelledby="dk" className="switch" onClick={() => setDark(!dark)}><i /></button>
          </div>
          {onPassword && <button type="button" className="set-row set-btn" onClick={onPassword}>Cambiar contraseña <Icon name="pencil" size={14} /></button>}
          {onDelete && <button type="button" className="set-row set-btn set-danger" onClick={onDelete}>Borrar cuenta</button>}
          <div className="set-theme">
            <span>Tema <em aria-hidden="true">{cur.emoji}</em></span>
            <div role="radiogroup" aria-label="Tema de color" className="theme-sw">
              {THEMES.map((x) => (
                <button key={x.id} type="button" role="radio" aria-checked={cur.id === x.id} aria-label={x.label} title={x.label} style={{ background: x.swatch }} onClick={() => onTheme(x.id)} />
              ))}
            </div>
          </div>
        </aside>}
      </div>
    </section>
  )
}
