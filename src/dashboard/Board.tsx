import { PIPELINE_LABELS, PIPELINE_STAGES } from '@/data/types'
import type { Contact, Pipeline } from '@/data/types'
import { TypePill, money } from '@/components/ui'
import { useState } from 'react'

export function Board({ pipeline, cards, dragId, setDragId, onDropCard, onOpen }: {
  pipeline: Pipeline
  cards: Contact[]
  dragId: string | null
  setDragId: (id: string | null) => void
  onDropCard: (stageIndex: number) => void
  onOpen: (c: Contact) => void
}) {
  const [overIdx, setOverIdx] = useState<number | null>(null)
  const stages = PIPELINE_STAGES[pipeline]

  return (
    <div className="mt-4 overflow-x-auto pb-4 -mx-1 px-1 snap-x snap-mandatory sm:snap-none">
      <div className="flex gap-4 min-w-min">
        {stages.map((stage, si) => {
          const col = cards.filter((c) => c.pipeline?.stageIndex === si)
          return (
            <div
              key={stage}
              onDragOver={(e) => {
                e.preventDefault()
                setOverIdx(si)
              }}
              onDragLeave={() => setOverIdx((o) => (o === si ? null : o))}
              onDrop={() => {
                onDropCard(si)
                setOverIdx(null)
              }}
              className={`w-60 shrink-0 snap-start rounded-xl p-3 transition-colors duration-200 ${overIdx === si ? 'bg-clay/10 ring-1 ring-clay/40' : 'bg-oat/60'}`}
            >
              <div className="flex items-center justify-between px-1 pb-2">
                <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/60">{stage}</p>
                <span className="text-[11px] text-charcoal/40">{col.length}</span>
              </div>
              <div className="space-y-2.5 min-h-[120px]">
                {col.map((c) => (
                  <div
                    key={c.id}
                    draggable
                    onDragStart={() => setDragId(c.id)}
                    onDragEnd={() => setDragId(null)}
                    onClick={() => onOpen(c)}
                    className={`cursor-grab active:cursor-grabbing rounded-lg bg-warmwhite border border-softline p-3.5 shadow-sm transition-all hover:shadow hover:border-clay/50 ${dragId === c.id ? 'opacity-40' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-charcoal leading-snug">{c.name}</p>
                      <TypePill type={c.type} />
                    </div>
                    <p className="text-[11px] text-charcoal/50 mt-0.5">{c.company}</p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="font-serif text-base text-charcoal">{c.value ? money(c.value) : '—'}</span>
                      <span className="text-[10px] uppercase tracking-[0.1em] text-charcoal/45">{daysIn(c.pipeline!.entered)}d in stage</span>
                    </div>
                  </div>
                ))}
                {col.length === 0 && <p className="text-[11px] text-charcoal/35 text-center pt-6">Drop a card here</p>}
              </div>
            </div>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-charcoal/45">{PIPELINE_LABELS[pipeline]} — {cards.length} cards</p>
    </div>
  )
}

function daysIn(entered: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(entered).getTime()) / 86400000))
}
