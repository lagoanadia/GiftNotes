import type { ReactNode } from 'react'
import { navigate } from '../router'

type Props = { to: string; className?: string; children: ReactNode; current?: boolean; ariaLabel?: string }

export default function Link({ to, className, children, current, ariaLabel }: Props) {
  return (
    <a href={to} className={className} aria-current={current ? 'page' : undefined} aria-label={ariaLabel}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        navigate(to)
      }}>
      {children}
    </a>
  )
}
