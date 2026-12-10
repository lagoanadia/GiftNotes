import { useEffect, useRef, useState } from 'react'
import type { Product } from '../types'
import { getViewing } from '../auth'
import { price } from '../format'
import Icon from './Icon'

type Props = { product: Product; gifted: boolean; onGifted: (id: string) => void; headingLevel?: 1 | 2 }

/** Name, reason, price and the two actions (buy / "Lo regalo yo"). Shared by mobile page and desktop dialog. */
export default function ProductDetail({ product, gifted, onGifted, headingLevel = 1 }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState('')
  const [hidden, setHidden] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [toast, setToast] = useState('')
  const H = headingLevel === 1 ? 'h1' : 'h2'

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 5000)
    return () => clearTimeout(t)
  }, [toast])

  async function confirm(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return setError('Escribe tu nombre, porfa')
    setSending(true); setError('')
    const r = await fetch('/api/gift', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: getViewing(), productId: product.id, name, hidden }),
    }).catch(() => null)
    setSending(false)
    if (r?.ok || r?.status === 409) {
      dialog.current?.close()
      onGifted(product.id)
      setToast(r.ok ? `¡Apuntado, ${name.trim()}! Nadie más lo verá como libre.` : 'Vaya, alguien se te ha adelantado con este regalo.')
    } else setError('No se ha podido guardar. Inténtalo otra vez.')
  }

  return (
    <>
      <H className="title prod-title">{product.name}</H>
      {product.reason && <p className="prod-reason">{product.reason}</p>}
      <div className="prod-meta">
        {(product.price > 0 || !product.items?.length) && <span className="prod-price">{price(product.price)}</span>}
        {product.priority && <span className="note-tag"><Icon name="star" size={14} /> Me hace mucha ilusión</span>}
      </div>
      {!!product.items?.length && (
        <ul className="sub-list" aria-label="Productos de este regalo">
          {product.items.map((it) => (
            <li key={it.id} className="sub-item">
              <span className="sub-name">{it.name}</span>
              <span className="sub-price">{it.price > 0 ? price(it.price) : ''}</span>
              {!gifted && it.url && (
                <a className="btn small" href={it.url} target="_blank" rel="noopener noreferrer">
                  Ver <Icon name="external" size={14} /><span className="sr-only"> {it.name} (se abre en otra pestaña)</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      {gifted ? (
        <p className="gifted-msg" role="status"><Icon name="gift" size={16} /> Este regalo ya lo tiene alguien. ¡Gracias!</p>
      ) : (
        <div className="actions">
          {product.url && (
            <a className="btn primary" href={product.url} target="_blank" rel="noopener noreferrer">
              Ver dónde comprarlo <Icon name="external" size={14} /><span className="sr-only"> (se abre en otra pestaña)</span>
            </a>
          )}
          <button className="btn" type="button" onClick={() => { setError(''); dialog.current?.showModal() }}>
            <Icon name="gift" size={16} /> Lo regalo yo
          </button>
        </div>
      )}

      <dialog ref={dialog} className="sheet" aria-labelledby={`gift-h-${product.id}`} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close() }}>
        <form onSubmit={confirm} className="sheet-inner">
          <h2 id={`gift-h-${product.id}`} className="sheet-title">¿Quién lo regala?</h2>
          <p className="sheet-text">Solo para que nadie compre lo mismo dos veces. No hace falta registrarse.</p>
          <label className="lb" htmlFor={`gift-name-${product.id}`}>Tu nombre</label>
          <input id={`gift-name-${product.id}`} className="input" value={name} onChange={(e) => { setName(e.target.value); setError('') }} autoComplete="given-name" maxLength={60} />
          <label className="check">
            <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
            <span>Que no se entere quién es (ocultar mi nombre)</span>
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="sheet-actions">
            <button type="button" className="btn" onClick={() => dialog.current?.close()}>Cancelar</button>
            <button type="submit" className="btn dark" disabled={sending}>{sending ? 'Guardando…' : 'Confirmar'}</button>
          </div>
        </form>
      </dialog>
      <p className="toast" role="status" aria-live="polite" data-show={!!toast}>{toast}</p>
    </>
  )
}
