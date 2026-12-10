import { Fragment, useRef, useEffect, useState } from 'react'
import type { Category, Gifts, Product, TabColor, Wishlist } from '../types'
import Link from '../components/Link'
import { askConfirm, askText } from '../components/Ask'
import Photo from '../components/Photo'
import AutoTextarea from '../components/AutoTextarea'
import ItemsEditor from '../components/ItemsEditor'
import Icon from '../components/Icon'
import ProfileEditor from './ProfileEditor'
import { useTheme } from '../theme'
import SocialSidebar from '../components/SocialSidebar'
import { cached, fetchWishlist, setCached } from '../useWishlist'
import { authHeaders, getSession, setSession, useSession } from '../auth'
import { navigate } from '../router'
import { price } from '../format'
import { placeBySection, sectionKey } from '../sections'

type Props = { onSaved: () => void }

const COLORS: { id: TabColor; label: string }[] = [
  { id: 'rosa', label: 'Rosa' }, { id: 'amarillo', label: 'Amarillo' }, { id: 'verde', label: 'Verde' }, { id: 'azul', label: 'Azul' },
]
const uid = () => Math.random().toString(36).slice(2, 10)
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file)
  const scale = Math.min(1, 1200 / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale)
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('img'))), 'image/jpeg', 0.85))
}

function move<T>(arr: T[], i: number, d: number) {
  const j = i + d
  if (j < 0 || j >= arr.length) return arr
  const a = [...arr]; [a[i], a[j]] = [a[j], a[i]]; return a
}

export default function AdminPage({ onSaved }: Props) {
  const first = cached(getSession()?.username ?? '\0')
  const [authed, setAuthed] = useState(!!first)
  const [draft, setDraft] = useState<Wishlist | null>(first?.data ?? null)
  const [gifts, setGifts] = useState<Gifts>(first?.gifts ?? {})
  const [sel, setSel] = useState(0)
  const [openProd, setOpenProd] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState<{ ci: number; pid: string } | null>(null)
  const [peek, setPeek] = useState<{ ci: number; pid: string } | null>(null)
  const [over, setOver] = useState<{ ci: number; pi: number; sec?: string } | null>(null)
  const [view, setView] = useState<'edit' | 'all' | 'profile'>(() => (new URLSearchParams(window.location.search).get('view') === 'profile' ? 'profile' : 'edit'))
  const [tdrag, setTdrag] = useState<number | null>(null)
  const [tover, setTover] = useState<number | null>(null)

  const saveRef = useRef<() => void>(() => {})
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveRef.current() }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  useEffect(() => { document.title = 'Editar · Wishlist' }, [])
  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])
  const session = useSession()
  useEffect(() => {
    if (!session) { navigate('/entrar?next=/admin'); return }
    void (async () => {
      const r = await fetchWishlist(session.username)
      if (r.notFound) { setSession(null); return }
      if (!first) setDraft(r.data)
      setGifts(r.gifts); setAuthed(true); setStatus('')
    })()
  }, [session?.username]) // eslint-disable-line react-hooks/exhaustive-deps

  useTheme(draft?.theme)
  if (!authed || !draft || !session) return <div className="loading quiet" role="status"><span className="sr-only">Abriendo tu panel…</span></div>

  const d = draft
  const update = (next: Wishlist) => { setDraft(next); setDirty(true); setStatus('') }
  const cat = d.categories[sel] as Category | undefined
  const setCat = (patch: Partial<Category>) =>
    update({ ...d, categories: d.categories.map((c, i) => (i === sel ? { ...c, ...patch } : c)) })
  const setProd = (pi: number, patch: Partial<Product>) =>
    cat && setCat({ products: cat.products.map((p, i) => (i === pi ? { ...p, ...patch } : p)) })

  async function upload(pi: number, file: File) {
    setStatus('Subiendo foto…')
    try {
      const r = await fetch('/api/upload', { method: 'POST', headers: { ...authHeaders(), 'Content-Type': 'image/jpeg' }, body: await shrink(file) })
      if (!r.ok) throw new Error()
      setProd(pi, { image: (await r.json()).url })
      setStatus('Foto lista. No olvides guardar.')
    } catch { setStatus('No se pudo subir la foto.') }
  }

  async function removeGift(productId: string) {
    if (!(await askConfirm('¿Quitar la reserva?', { text: 'El regalo volverá a aparecer como libre.', ok: 'Quitar reserva' }))) return
    const r = await fetch(`/api/gift?productId=${encodeURIComponent(productId)}`, { method: 'DELETE', headers: authHeaders() })
    if (r.ok) { const g = { ...gifts }; delete g[productId]; setGifts(g); setStatus('Marca quitada.') }
  }

  saveRef.current = () => { if (dirty && !busy) save() }
  async function save() {
    const bad = d.categories.find((c) => !c.name.trim())
    if (bad) return setStatus('Hay una pestaña sin nombre.')
    setBusy(true); setStatus('Guardando…')
    const r = await fetch('/api/wishlist', { method: 'PUT', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).catch(() => null)
    setBusy(false)
    if (r?.ok) { setCached(session!.username, d); setDirty(false); setStatus('¡Guardado! ✓'); onSaved() } else setStatus('Error al guardar. Prueba otra vez.')
  }

  function dragMove(e: React.PointerEvent) {
    if (!drag) return
    const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest('[data-ci]') as HTMLElement | null
    if (!el) return
    const ci = Number(el.dataset.ci)
    let pi = el.dataset.pi !== undefined ? Number(el.dataset.pi) : d.categories[ci].products.length
    if (el.dataset.pi !== undefined && el.classList.contains('dnd-row')) {
      const r = el.getBoundingClientRect(); if (e.clientY > r.top + r.height / 2) pi += 1
    }
    const sec = el.dataset.sec ?? ''
    if (!over || over.ci !== ci || over.pi !== pi || over.sec !== sec) setOver({ ci, pi, sec })
  }
  function dragEnd() {
    if (drag && over) moveTo(drag.ci, drag.pid, over.ci, over.pi, over.sec)
    setDrag(null); setOver(null)
  }
  function moveTo(fromCi: number, pid: string, toCi: number, toIndex: number, sec?: string) {
    const from = d.categories[fromCi].products
    const oldIndex = from.findIndex((x) => x.id === pid)
    const p = from[oldIndex]
    if (!p) return
    let idx = Math.min(toIndex, d.categories[toCi].products.length)
    if (fromCi === toCi && oldIndex < idx) idx -= 1
    if (fromCi === toCi && oldIndex === idx && (sec === undefined || (p.section ?? '') === sec)) return
    const cats = d.categories.map((c) => ({ ...c, products: [...c.products] }))
    cats[fromCi].products.splice(oldIndex, 1)
    const list = cats[toCi].products
    list.splice(idx, 0, p)
    if (sec !== undefined) list[idx] = { ...p, section: sec.trim() ? sec : undefined }
    else {
      const prev = list[idx - 1], next = list[idx + 1]
      if (prev && next && sectionKey(prev) === sectionKey(next)) list[idx] = { ...p, section: prev.section }
      else if (sectionKey(p) && sectionKey(prev) !== sectionKey(p) && sectionKey(next) !== sectionKey(p)) list[idx] = { ...p, section: undefined }
    }
    update({ ...d, categories: cats })
  }

  function setSection(ci: number, pid: string, raw: string) {
    update({ ...d, categories: d.categories.map((c, i) => (i === ci ? { ...c, products: placeBySection(c.products, pid, raw) } : c)) })
  }
  const sectionsOf = (ci: number) => [...new Set(d.categories[ci]?.products.map(sectionKey).filter(Boolean))]

  function reorderTab(from: number, to: number) {
    if (from === to || to < 0 || to >= d.categories.length) return
    const selId = d.categories[sel]?.id
    const cats = [...d.categories]
    const [c] = cats.splice(from, 1)
    cats.splice(to, 0, c)
    update({ ...d, categories: cats })
    setSel(Math.max(0, cats.findIndex((x) => x.id === selId)))
  }
  function tabMove(e: React.PointerEvent) {
    if (tdrag === null) return
    const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest('[data-ti]') as HTMLElement | null
    if (el && Number(el.dataset.ti) !== tover) setTover(Number(el.dataset.ti))
  }
  function tabEnd() {
    if (tdrag !== null && tover !== null) reorderTab(tdrag, tover)
    setTdrag(null); setTover(null)
  }

  function moveProduct(fromCat: number, pid: string, toId: string) {
    const to = d.categories.findIndex((c) => c.id === toId)
    if (to === -1 || to === fromCat) return
    const p = d.categories[fromCat].products.find((x) => x.id === pid)
    if (!p) return
    update({ ...d, categories: d.categories.map((c, i) =>
      i === fromCat ? { ...c, products: c.products.filter((x) => x.id !== pid) }
      : i === to ? { ...c, products: [...c.products, p] } : c) })
  }

  async function changePw() {
    const old = await askText('Contraseña actual', { secret: true, ok: 'Siguiente' })
    if (!old) return
    let msg = 'Nueva contraseña'
    for (;;) {
      const pw = await askText(msg, { secret: true, ok: 'Cambiar', placeholder: 'Mínimo 4 caracteres' })
      if (!pw) return
      const r = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify({ action: 'password', old, password: pw }) })
      if (r.ok) { setStatus('Contraseña cambiada'); return }
      if (r.status === 401) { await askConfirm('La contraseña actual no es correcta', { ok: 'Vale', danger: false }); return }
      msg = await r.text() || 'No se pudo cambiar'
    }
  }

  async function renameMe() {
    if (dirty && !(await askConfirm('Tienes cambios sin guardar', { text: 'Guárdalos antes de cambiar el usuario.', ok: 'Seguir igualmente' }))) return
    let msg = ''
    for (;;) {
      const to = (await askText(msg || 'Nuevo nombre de usuario', { value: session!.username, placeholder: 'usuario', ok: 'Cambiar' }))?.trim().toLowerCase().replace(/^@/, '')
      if (!to || to === session!.username) return
      const r = await fetch('/api/users', { method: 'POST', headers: { ...authHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'rename', to }) }).catch(() => null)
      if (r?.ok) { setSession(await r.json()); setStatus(`Ahora eres @${to}`); return }
      msg = r ? await r.text() : 'Sin conexión'
    }
  }

  async function addSection() {
    const name = (await askText('Nueva categoría', { placeholder: 'Ej: Libros', ok: 'Crear' }))?.trim()
    if (!name) return
    let id = slug(name) || uid()
    while (d.categories.some((c) => c.id === id)) id = `${id}-${uid().slice(0, 3)}`
    const color = COLORS[d.categories.length % 4].id
    update({ ...d, categories: [...d.categories, { id, name, color, description: '', products: [] }] })
    setSel(d.categories.length); setOpenProd(null)
  }

  return (
    <div className="social-layout admin-wrap">
    <SocialSidebar data={d} owner={session.username} base={`/u/${session.username}`} panel={{ view, setView }} />
    <div className="social-main">
    <div className="desk admin-desk">
      <main className="book admin" id="contenido">
        <header className="admin-head">
          <span />
          <span className="save-wrap">
            <button className={`save-ico${dirty ? ' dirty' : ''}`} onClick={save} disabled={busy || !dirty}
              aria-label={dirty ? 'Guardar cambios (Ctrl+S)' : 'Todo guardado'} title={dirty ? 'Guardar (Ctrl+S)' : 'Guardado'}>
              {busy ? '…' : dirty
                ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8V3"/><rect x="7" y="13" width="10" height="8"/></svg>
                : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2e9e5b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>}
            </button>
            <span className="save-txt sr-only" role="status">{status || (dirty ? 'Sin guardar' : 'Guardado')}</span>
          </span>
        </header>

        <nav className="view-tabs" aria-label="Vistas">
          <button aria-pressed={view === 'edit'} onClick={() => setView('edit')}><Icon name="home" /> Portada y categorías</button>
          <button aria-pressed={view === 'all'} onClick={() => setView('all')}><Icon name="gift" /> Regalos</button>
          <button aria-pressed={view === 'profile'} onClick={() => setView('profile')}><Icon name="user" /> Profile</button>
        </nav>

        {view === 'profile' ? (
          <ProfileEditor avatar={d.avatar} onChange={(avatar) => update({ ...d, avatar })} username={session.username} onRename={() => void renameMe()} theme={d.theme} onTheme={(theme) => update({ ...d, theme })} onPassword={() => void changePw()} />
        ) : view === 'all' ? (
          <section className="block" aria-labelledby="h-all">
            <h1 id="h-all" className="title"><Icon name="gift" size={28} /> Regalos</h1>
            <p className="status">Arrastra con <Icon name="grip" size={14} /> para cambiar el orden o de grupo.</p>
            <div className="dnd" onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={() => { setDrag(null); setOver(null) }}>
              {d.categories.map((c, ci) => (
                <section key={c.id} className={`dnd-box${over && over.ci === ci ? ' hot' : ''}`} data-ci={ci} aria-label={c.name}>
                  <h2 className="dnd-h"><i className={`sel-dot c-${c.color}`} aria-hidden="true" />{c.name}<span className="mac-count">{c.products.length}</span></h2>
                  <ul className="dnd-list">
                    {c.products.map((p, pi) => (
                      <Fragment key={p.id}>
                      {sectionKey(p) !== (pi > 0 ? sectionKey(c.products[pi - 1]) : '') && (
                        <li className={`dnd-sec${sectionKey(p) ? '' : ' empty'}`} data-ci={ci} data-pi={pi} data-sec={p.section ?? ''}>{sectionKey(p) && <>
                          <span>{p.section}</span>
                          <button type="button" className="sec-x" aria-label={`Borrar sección ${p.section}`} title="Borrar sección (los regalos quedan libres)"
                            onClick={() => { const k = sectionKey(p); update({ ...d, categories: d.categories.map((cc, i) => i !== ci ? cc : { ...cc, products: cc.products.map((x) => sectionKey(x) === k ? { ...x, section: undefined } : x) }) }) }}>✕</button>
                        </>}</li>
                      )}
                      <li data-ci={ci} data-pi={pi} data-sec={p.section ?? ''}
                        className={`dnd-row${drag?.pid === p.id ? ' dragging' : ''}${over && over.ci === ci && over.pi === pi ? ' before' : ''}`}>
                        <button type="button" className="grip" aria-label={`Mover ${p.name || 'regalo'}`}
                          onPointerDown={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId); setDrag({ ci, pid: p.id }) }}
                          onKeyDown={(e) => {
                            if (e.key === 'ArrowUp' && pi > 0) { e.preventDefault(); moveTo(ci, p.id, ci, pi - 1) }
                            if (e.key === 'ArrowDown' && pi < c.products.length - 1) { e.preventDefault(); moveTo(ci, p.id, ci, pi + 2) }
                            if (e.key === 'ArrowLeft' && ci > 0) { e.preventDefault(); moveTo(ci, p.id, ci - 1, 1e9) }
                            if (e.key === 'ArrowRight' && ci < d.categories.length - 1) { e.preventDefault(); moveTo(ci, p.id, ci + 1, 1e9) }
                          }}><svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden="true"><circle cx="2.5" cy="3" r="1.5"/><circle cx="7.5" cy="3" r="1.5"/><circle cx="2.5" cy="8" r="1.5"/><circle cx="7.5" cy="8" r="1.5"/><circle cx="2.5" cy="13" r="1.5"/><circle cx="7.5" cy="13" r="1.5"/></svg></button>
                        {p.image ? <img src={p.image} alt="" className="all-img" /> : <span className="all-img"><Icon name="star" size={16} /></span>}
                        <button type="button" className="dnd-name" onClick={() => { setSel(ci); setPeek({ ci, pid: p.id }) }}>{p.name || 'Sin nombre'}</button>
                        {gifts[p.id] && <span className="giver"><Icon name="gift" size={14} /></span>}
                        <span className="all-price">{p.price ? price(p.price) : '—'}</span>
                      </li>
                      </Fragment>
                    ))}
                    <li data-ci={ci} data-pi={c.products.length} className={`dnd-end${over && over.ci === ci && over.pi === c.products.length ? ' before' : ''}`}>
                      {c.products.length === 0 ? 'Suelta aquí' : ''}
                    </li>
                  </ul>
                </section>
              ))}
              {d.categories.length > 0 && (
                <button type="button" className="dnd-box dnd-add" aria-label="Añadir un regalo nuevo" onClick={() => {
                  const p: Product = { id: uid(), name: '', reason: '', price: 0, image: '', imageAlt: '', url: '' }
                  update({ ...d, categories: d.categories.map((c, i) => (i === 0 ? { ...c, products: [...c.products, p] } : c)) })
                  setSel(0); setPeek({ ci: 0, pid: p.id })
                }}><Icon name="plus" size={22} /></button>
              )}
            </div>
            {peek && (() => {
              const pc = d.categories[peek.ci]; const pi = pc?.products.findIndex((x) => x.id === peek.pid) ?? -1
              const p = pi >= 0 ? pc.products[pi] : undefined
              if (!p) return null
              const set = (patch: Partial<Product>) => update({ ...d, categories: d.categories.map((c, i) => i !== peek.ci ? c : { ...c, products: c.products.map((x) => x.id === p.id ? { ...x, ...patch } : x) }) })
              return (
                <aside className="peek" aria-label={`Editar ${p.name}`}>
                  <button type="button" className="peek-x" aria-label="Cerrar" onClick={() => setPeek(null)}><Icon name="close" size={16} /></button>
                  <label className="peek-img">
                    {p.image ? <img src={p.image} alt="" /> : <span><Icon name="star" size={16} /> Añadir foto</span>}
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setSel(peek.ci); void upload(pi, f) } }} />
                  </label>
                  <input className="peek-title" value={p.name} placeholder="Sin nombre" aria-label="Nombre" onChange={(e) => set({ name: e.target.value })} />
                  <div className="prop"><span>Categoría</span>
                    <select className="sel" value={pc.id} onChange={(e) => { const to = d.categories.findIndex((c) => c.id === e.target.value); moveTo(peek.ci, p.id, to, 1e9); setPeek({ ci: to, pid: p.id }) }}>
                      {d.categories.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </select></div>
                  <div className="prop"><span>Precio (€)</span><input type="number" min="0" step="0.01" value={Number.isFinite(p.price) ? p.price : ''} onChange={(e) => set({ price: e.target.valueAsNumber })} /></div>
                  <div className="prop"><span>Sección</span><input list={`sec-${pc.id}`} placeholder="Opcional" value={p.section ?? ''} onChange={(e) => setSection(peek.ci, p.id, e.target.value)} /></div>
                  <datalist id={`sec-${pc.id}`}>{sectionsOf(peek.ci).map((s) => <option key={s} value={s} />)}</datalist>
                  <div className="prop"><span>Enlace</span><input type="url" placeholder="https://" value={p.url} onChange={(e) => set({ url: e.target.value })} /></div>
                  <div className="prop"><span>Favorito</span><button type="button" className={`star-tg${p.priority ? ' on' : ''}`} aria-pressed={!!p.priority} aria-label="Me hace mucha ilusión" title="Me hace mucha ilusión" onClick={() => set({ priority: !p.priority })}>{p.priority ? '★' : '☆'}</button></div>
                  <div className="prop"><span>Reservado</span>{gifts[p.id] ? <button type="button" className="mini-btn" onClick={() => void removeGift(p.id)}><Icon name="gift" size={14} /> Sí · quitar reserva</button> : <em>Nadie todavía</em>}</div>
                  <ItemsEditor idPrefix={`pi-${p.id}`} items={p.items ?? []} onChange={(items) => set({ items })} />
                  <AutoTextarea className="peek-text" value={p.reason} placeholder="¿Por qué lo quieres?" onChange={(e) => set({ reason: e.target.value })} />
                  <button type="button" className="mini-btn danger" onClick={async () => { if (!(await askConfirm(`¿Borrar "${p.name || 'este regalo'}"?`, { ok: 'Borrar' }))) return; update({ ...d, categories: d.categories.map((c, i) => i !== peek.ci ? c : { ...c, products: c.products.filter((x) => x.id !== p.id) }) }); setPeek(null) }}>Borrar regalo</button>
                </aside>
              )
            })()}
            {d.categories.every((c) => c.products.length === 0) && <p className="status">Aún no hay regalos.</p>}
          </section>
        ) : (<>
        <section aria-labelledby="h-general" className="block">
          <h1 id="h-general" className="title">Portada</h1>
          <label className="lb" htmlFor="f-title">Título</label>
          <input id="f-title" className="line serif" value={d.title} onChange={(e) => update({ ...d, title: e.target.value })} />
          <label className="lb" htmlFor="f-intro">Presentación</label>
          <AutoTextarea id="f-intro" className="line" value={d.intro} onChange={(e) => update({ ...d, intro: e.target.value })} />
        </section>

        <section aria-labelledby="h-tabs" className="block">
          <h2 id="h-tabs" className="title sm">Pestañas</h2>
          <div className="chips" role="tablist" aria-label="Elegir pestaña" onPointerMove={tabMove} onPointerUp={tabEnd} onPointerCancel={() => { setTdrag(null); setTover(null) }}>
            {d.categories.map((c, i) => (
              <span key={c.id} role="presentation" data-ti={i} className={`chip-wrap${tdrag === i ? ' dragging' : ''}${tdrag !== null && tover === i && tdrag !== i ? ' over' : ''}`}>
                <button type="button" className="grip" aria-label={`Mover pestaña ${c.name || 'sin nombre'}`}
                  onPointerDown={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId); setTdrag(i); setTover(i) }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft') { e.preventDefault(); reorderTab(i, i - 1) }
                    if (e.key === 'ArrowRight') { e.preventDefault(); reorderTab(i, i + 1) }
                  }}><svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden="true"><circle cx="2.5" cy="3" r="1.5"/><circle cx="7.5" cy="3" r="1.5"/><circle cx="2.5" cy="8" r="1.5"/><circle cx="7.5" cy="8" r="1.5"/><circle cx="2.5" cy="13" r="1.5"/><circle cx="7.5" cy="13" r="1.5"/></svg></button>
                <button role="tab" aria-selected={i === sel} className={`chip c-${c.color}`} onClick={() => { setSel(i); setOpenProd(null) }}>
                  {c.name || 'Sin nombre'}
                </button>
              </span>
            ))}
            <button className="chip add-chip" onClick={addSection}><Icon name="plus" size={14} /> Nueva</button>
          </div>

          {cat && (
            <div role="tabpanel" aria-label={cat.name} className="panel">
              <fieldset className="swatches">
                <legend className="lb">Color</legend>
                {COLORS.map((col) => (
                  <label key={col.id} className={`swatch c-${col.id}`}>
                    <input type="radio" name="color" checked={cat.color === col.id} onChange={() => setCat({ color: col.id })} />
                    <span className="sr-only">{col.label}</span>
                  </label>
                ))}
              </fieldset>
              <label className="lb" htmlFor="f-name">Nombre</label>
              <div className="name-row">
                <input id="f-name" className="line serif" value={cat.name} onChange={(e) => setCat({ name: e.target.value })} />
                <button type="button" className="trash" aria-label={`Borrar la pestaña ${cat.name}`} title="Borrar pestaña" onClick={async () => {
                  if (!(await askConfirm(`¿Borrar "${cat.name}"?`, { text: 'Se borrarán también todos sus regalos.', ok: 'Borrar' }))) return
                  update({ ...d, categories: d.categories.filter((_, i) => i !== sel) }); setSel(Math.max(0, sel - 1))
                }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg></button>
              </div>
              <label className="lb" htmlFor="f-desc">¿De qué va?</label>
              <AutoTextarea id="f-desc" className="line" value={cat.description} onChange={(e) => setCat({ description: e.target.value })} />

              <h3 className="lb list-h">Regalos</h3>
              <ul className="mini-list">
                {cat.products.map((p, pi) => {
                  const open = openProd === p.id
                  const giver = gifts[p.id]
                  return (
                    <li key={p.id}>
                      <button className="mini" aria-expanded={open} onClick={() => setOpenProd(open ? null : p.id)}>
                        <Photo className="mini-img" src={p.image} alt="" />
                        <span className="mini-name">{p.name || 'Nuevo regalo'}</span>
                        {giver && <span className="giver"><Icon name="gift" size={14} /> {giver === true ? 'Regalado' : giver}</span>}
                        <span className="mini-price">{price(p.price)}</span>
                        <span className="chev" aria-hidden="true"><Icon name={open ? 'chevUp' : 'chevDown'} size={16} /></span>
                      </button>
                      {open && (
                        <div className="prod-edit">
                          <div className="photo-row">
                            <Photo className="edit-img" src={p.image} alt="" />
                            <label className="btn small">
                              {p.image ? 'Cambiar foto' : 'Añadir foto'}
                              <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(pi, f); e.target.value = '' }} />
                            </label>
                          </div>
                          <label className="lb" htmlFor={`n-${p.id}`}>Nombre</label>
                          <AutoTextarea id={`n-${p.id}`} className="line" value={p.name} onChange={(e) => setProd(pi, { name: e.target.value })} />
                          <label className="lb" htmlFor={`r-${p.id}`}>Por qué lo quiero</label>
                          <AutoTextarea id={`r-${p.id}`} className="line" value={p.reason} onChange={(e) => setProd(pi, { reason: e.target.value })} />
                          <div className="two">
                            <div>
                              <label className="lb" htmlFor={`p-${p.id}`}>Precio (€)</label>
                              <input id={`p-${p.id}`} className="line" type="number" min="0" step="0.01" inputMode="decimal" value={Number.isFinite(p.price) ? p.price : ''} onChange={(e) => setProd(pi, { price: e.target.valueAsNumber })} />
                            </div>
                          </div>
                          <label className="lb" htmlFor={`u-${p.id}`}>Enlace de la tienda</label>
                          <input id={`u-${p.id}`} className="line" type="url" inputMode="url" placeholder="https://" value={p.url} onChange={(e) => setProd(pi, { url: e.target.value })} />
                          <label className="lb" htmlFor={`s-${p.id}`}>Sección (opcional)</label>
                          <input id={`s-${p.id}`} className="line" list={`secl-${cat.id}`} placeholder="Ej: Escritorio" value={p.section ?? ''} onChange={(e) => setSection(sel, p.id, e.target.value)} />
                          <datalist id={`secl-${cat.id}`}>{sectionsOf(sel).map((s) => <option key={s} value={s} />)}</datalist>
                          <label className="check">
                            <input type="checkbox" checked={!!p.priority} onChange={(e) => setProd(pi, { priority: e.target.checked })} />
                            <span><Icon name="star" size={14} /> Me hace mucha ilusión</span>
                          </label>
                          <ItemsEditor idPrefix={`i-${p.id}`} items={p.items ?? []} onChange={(items) => setProd(pi, { items })} />
                          {giver && <button className="mini-btn" onClick={() => void removeGift(p.id)}>Quitar "regalado"</button>}
                          <div className="row-actions">
                            <button className="mini-btn" aria-label="Subir" disabled={pi === 0} onClick={() => setCat({ products: move(cat.products, pi, -1) })}><Icon name="up" size={16} /></button>
                            <button className="mini-btn" aria-label="Bajar" disabled={pi === cat.products.length - 1} onClick={() => setCat({ products: move(cat.products, pi, 1) })}><Icon name="down" size={16} /></button>
                            <button className="mini-btn danger" onClick={async () => { if (await askConfirm(`¿Borrar "${p.name || 'este regalo'}"?`, { ok: 'Borrar' })) { setCat({ products: cat.products.filter((_, i) => i !== pi) }); setOpenProd(null) } }}>Borrar</button>
                          </div>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
              <button className="dashed" onClick={() => {
                const p: Product = { id: uid(), name: '', reason: '', price: 0, image: '', imageAlt: '', url: '' }
                setCat({ products: [...cat.products, p] }); setOpenProd(p.id)
              }}><Icon name="plus" size={14} /> Añadir regalo</button>
            </div>
          )}
        </section>

        </>)}
      </main>
    </div>
    </div>
    </div>
  )
}
