import { useEffect, useRef, useState } from 'react'

type Req = { secret?: boolean; title: string; text?: string; input?: string; placeholder?: string; ok?: string; danger?: boolean; resolve: (v: string | null) => void }
let open: ((r: Req) => void) | null = null

/** Styled replacement for prompt(): resolves to the text, or null if cancelled. */
export function askText(title: string, opts: { placeholder?: string; ok?: string; value?: string; secret?: boolean } = {}) {
  return new Promise<string | null>((resolve) => open?.({ secret: opts.secret, title, input: opts.value ?? '', placeholder: opts.placeholder, ok: opts.ok ?? 'Crear', resolve }))
}
/** Styled replacement for confirm(). */
export function askConfirm(title: string, opts: { text?: string; ok?: string; danger?: boolean } = {}) {
  return new Promise<boolean>((resolve) => open?.({ title, text: opts.text, ok: opts.ok ?? 'Aceptar', danger: opts.danger ?? true, resolve: (v) => resolve(v !== null) }))
}

/** Mount once. */
export function AskHost() {
  const [req, setReq] = useState<Req | null>(null)
  const [val, setVal] = useState('')
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => { open = (r) => { setReq(r); setVal(r.input ?? '') }; return () => { open = null } }, [])
  useEffect(() => { if (req && !dlg.current?.open) dlg.current?.showModal() }, [req])

  function done(v: string | null) {
    req?.resolve(v); setReq(null); dlg.current?.close()
  }
  const isInput = req?.input !== undefined
  return (
    <dialog ref={dlg} className="ask" aria-labelledby="ask-t" onCancel={(e) => { e.preventDefault(); done(null) }}
      onClick={(e) => { if (e.target === dlg.current) done(null) }}>
      {req && (
        <form method="dialog" onSubmit={(e) => { e.preventDefault(); if (isInput && !val.trim()) return; done(isInput ? val.trim() : 'ok') }}>
          <h2 id="ask-t">{req.title}</h2>
          {req.text && <p>{req.text}</p>}
          {isInput && <input autoFocus type={req.secret ? 'password' : 'text'} className="ask-in" value={val} placeholder={req.placeholder} onChange={(e) => setVal(e.target.value)} aria-labelledby="ask-t" />}
          <div className="ask-btns">
            <button type="button" className="ask-cancel" onClick={() => done(null)}>Cancelar</button>
            <button type="submit" className={`ask-ok${req.danger ? ' danger' : ''}`} disabled={isInput && !val.trim()} autoFocus={!isInput}>{req.ok}</button>
          </div>
        </form>
      )}
    </dialog>
  )
}
