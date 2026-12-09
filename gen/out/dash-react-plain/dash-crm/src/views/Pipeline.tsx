import { useState } from 'react'
import { STAGES, repById, type Deal, type Stage } from '../data'
import { daysFromToday, moneyShort, shortDate } from '../format'
import { Avatar } from './ui'

export function Pipeline({
  deals,
  onMove,
  onOpenDeal,
}: {
  deals: Deal[]
  onMove: (id: string, stage: Stage) => void
  onOpenDeal: (id: string) => void
}) {
  const [dragId, setDragId] = useState<string | null>(null)
  const [overStage, setOverStage] = useState<Stage | null>(null)

  return (
    <div>
      <p className="mb-4 text-sm text-stone-500">Drag a card to another column to change its stage.</p>
      <div className="flex gap-3 overflow-x-auto pb-4">
        {STAGES.map((stage) => {
          const cards = deals.filter((d) => d.stage === stage).sort((a, b) => b.value - a.value)
          const total = cards.reduce((s, d) => s + d.value, 0)
          const isOver = overStage === stage && dragId !== null
          return (
            <section
              key={stage}
              onDragOver={(e) => {
                e.preventDefault()
                setOverStage(stage)
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverStage(null)
              }}
              onDrop={(e) => {
                e.preventDefault()
                const id = e.dataTransfer.getData('text/plain')
                if (id) onMove(id, stage)
                setDragId(null)
                setOverStage(null)
              }}
              className={`flex w-64 shrink-0 flex-col rounded-lg border p-2 transition-colors ${
                isOver ? 'border-emerald-500 bg-emerald-50' : 'border-stone-200 bg-stone-50'
              }`}
            >
              <header className="flex items-baseline justify-between px-1 pt-1 pb-2">
                <h2 className="text-sm font-medium">
                  {stage} <span className="font-normal text-stone-400">{cards.length}</span>
                </h2>
                <span className="text-xs tabular-nums text-stone-500">{moneyShort(total)}</span>
              </header>
              <ul className="flex min-h-24 flex-1 flex-col gap-2">
                {cards.map((d) => {
                  const due = daysFromToday(d.closeDate)
                  const closed = stage === 'Won' || stage === 'Lost'
                  return (
                    <li
                      key={d.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', d.id)
                        e.dataTransfer.effectAllowed = 'move'
                        setDragId(d.id)
                      }}
                      onDragEnd={() => {
                        setDragId(null)
                        setOverStage(null)
                      }}
                      onClick={() => onOpenDeal(d.id)}
                      className={`cursor-grab rounded-md border border-stone-200 bg-white p-3 text-sm shadow-xs hover:border-stone-300 active:cursor-grabbing ${
                        dragId === d.id ? 'opacity-40' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-medium leading-snug">{d.company}</span>
                        <Avatar rep={repById(d.ownerId)} small />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs">
                        <span className="font-medium tabular-nums text-stone-800">{moneyShort(d.value)}</span>
                        <span className={!closed && due < 0 ? 'text-rose-700' : !closed && due <= 7 ? 'text-amber-700' : 'text-stone-500'}>
                          {closed ? 'Closed ' : ''}
                          {shortDate(d.closeDate)}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
