import type { ReactNode } from 'react'
import { STAGE_STYLE, type Rep, type Stage } from '../data'

export function Card({
  title,
  note,
  className = '',
  flush = false,
  children,
}: {
  title: string
  note?: string
  className?: string
  flush?: boolean
  children: ReactNode
}) {
  return (
    <section className={`rounded-lg border border-stone-200 bg-white ${className}`}>
      <header className="flex items-baseline justify-between gap-2 border-b border-stone-100 px-5 py-3">
        <h2 className="font-medium">{title}</h2>
        {note && <span className="text-xs text-stone-500">{note}</span>}
      </header>
      <div className={flush ? '' : 'p-5'}>{children}</div>
    </section>
  )
}

export function StageBadge({ stage }: { stage: Stage }) {
  return <span className={`inline-block rounded px-1.5 py-0.5 text-xs font-medium ${STAGE_STYLE[stage]}`}>{stage}</span>
}

export function Avatar({ rep, small = false }: { rep: Rep; small?: boolean }) {
  return (
    <span
      title={rep.name}
      className={`grid shrink-0 place-items-center rounded-full bg-stone-200 font-medium text-stone-700 ${
        small ? 'size-6 text-[10px]' : 'size-8 text-xs'
      }`}
    >
      {rep.initials}
    </span>
  )
}
