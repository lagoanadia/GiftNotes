import type { SubItem } from '../types'
import Icon from './Icon'

type Props = { items: SubItem[]; onChange: (items: SubItem[]) => void; idPrefix: string }

const uid = () => Math.random().toString(36).slice(2, 10)

/** Lista editable de productos dentro de un regalo. Usada en las dos vistas del admin. */
export default function ItemsEditor({ items, onChange, idPrefix }: Props) {
  const set = (i: number, patch: Partial<SubItem>) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)))
  return (
    <div className="sub-edit">
      <h4 className="lb">Varios productos dentro de este regalo</h4>
      {items.map((it, i) => (
        <div key={it.id} className="sub-row">
          <input className="line" aria-label={`Nombre del producto ${i + 1}`} placeholder="Nombre" value={it.name}
            onChange={(e) => set(i, { name: e.target.value })} />
          <input className="line" type="number" min="0" step="0.01" inputMode="decimal" aria-label={`Precio del producto ${i + 1} (€)`} placeholder="€"
            value={Number.isFinite(it.price) ? it.price : ''} onChange={(e) => set(i, { price: e.target.valueAsNumber })} />
          <input id={`${idPrefix}-${it.id}`} className="line" type="url" inputMode="url" aria-label={`Enlace del producto ${i + 1}`} placeholder="https://"
            value={it.url} onChange={(e) => set(i, { url: e.target.value })} />
          <button type="button" className="mini-btn danger" aria-label={`Quitar ${it.name || `producto ${i + 1}`}`}
            onClick={() => onChange(items.filter((_, j) => j !== i))}><Icon name="close" size={14} /></button>
        </div>
      ))}
      <button type="button" className="dashed" onClick={() => onChange([...items, { id: uid(), name: '', price: 0, url: '' }])}>
        <Icon name="plus" size={14} /> Añadir otro producto
      </button>
    </div>
  )
}
