import { useState } from 'react'
import { X, Plus, Send } from 'lucide-react'
import { PIPELINE_STAGES } from '@/data/types'
import { useStore } from '@/store'
import { TypePill, StatusPill, money, daysSince } from '@/components/ui'
import type { Contact } from '@/data/types'

export function ContactPanel({ contact, onClose, onAddNote, onNextStep, onComplete }: {
  contact: Contact
  onClose: () => void
  onAddNote: (text: string) => void
  onNextStep: (text: string, due: string) => void
  onComplete: () => void
}) {
  const [note, setNote] = useState('')
  const [stepText, setStepText] = useState(contact.nextStep?.text ?? '')
  const [stepDue, setStepDue] = useState(contact.nextStep?.due ?? '')

  const submitNote = () => {
    if (!note.trim()) return
    onAddNote(note.trim())
    setNote('')
  }

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label={`${contact.name} details`}>
      <div className="absolute inset-0 bg-charcoal/30 transition-opacity" onClick={onClose} />
      <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-warmwhite shadow-2xl flex flex-col animate-rise">
        <div className="flex items-start justify-between border-b border-softline px-6 py-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-2xl text-charcoal">{contact.name}</h2>
              <TypePill type={contact.type} />
            </div>
            <p className="mt-1 text-sm text-charcoal/55">
              {contact.company} · <StatusPill status={contact.status} />
            </p>
            {contact.retail && <p className="mt-1 text-xs text-charcoal/50">Source: {contact.retail.source}</p>}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-charcoal/50 hover:text-charcoal hover:bg-oat transition-colors focus-ring" aria-label="Close panel">
            <X size={17} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-7">
          {/* LTV */}
          <div className="flex justify-between rounded-lg bg-oat/70 border border-softline px-4 py-3">
            <span className="text-sm text-charcoal/60">Lifetime value</span>
            <span className="font-serif text-lg text-charcoal">{contact.value ? money(contact.value) : '—'}</span>
          </div>

          {/* Type details */}
          {contact.retail && (
            <section className="space-y-2 text-sm">
              <h3 className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Retail details</h3>
              <Detail label="Order history" value={contact.retail.orders.length ? contact.retail.orders.join(' · ') : 'No orders yet'} />
              <Detail label="Favorite category" value={contact.retail.favorite} />
              <Detail label="Preferences" value={contact.retail.fit} />
              <Detail label="Birthday" value={contact.retail.birthday} />
              <Detail label="Source" value={contact.retail.source} />
            </section>
          )}
          {contact.wholesale && (
            <section className="space-y-2 text-sm">
              <h3 className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Wholesale details</h3>
              <Detail label="Shop" value={contact.company !== '—' ? contact.company : '—'} />
              <Detail label="City" value={contact.wholesale.city} />
              <Detail label="Order minimum" value={contact.wholesale.minimum ? money(contact.wholesale.minimum) : '—'} />
              <Detail label="Payment terms" value={contact.wholesale.terms} />
              <Detail label="Buys for" value={contact.wholesale.season} />
              <Detail label="Next reorder" value={contact.wholesale.reorder} />
            </section>
          )}
          {contact.press && (
            <section className="space-y-2 text-sm">
              <h3 className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Press &amp; collab details</h3>
              <Detail label="Outlet" value={contact.press.outlet} />
              <Detail label="Last pitch" value={contact.press.lastPitch} />
              <Detail label="Usage rights" value={contact.press.rights} />
              <Detail label="Status" value={contact.press.pressStatus} />
            </section>
          )}

          {/* Next step */}
          <section>
            <h3 className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Next step</h3>
            {contact.nextStep && !contact.nextStep.done ? (
              <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-softline bg-warmwhite px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm text-charcoal truncate">{contact.nextStep.text}</p>
                  <p className="text-[11px] uppercase tracking-[0.1em] text-clay mt-0.5">Due {contact.nextStep.due}</p>
                </div>
                <button onClick={onComplete} className="shrink-0 rounded-md border border-moss/40 text-moss px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] hover:bg-moss hover:text-warmwhite transition-colors focus-ring">
                  Done
                </button>
              </div>
            ) : contact.nextStep?.done ? (
              <p className="mt-2 text-sm text-moss">Completed — pick a new step below.</p>
            ) : (
              <p className="mt-2 text-sm text-charcoal/45">Nothing planned.</p>
            )}
            <div className="mt-2 flex gap-2">
              <input
                value={stepText}
                onChange={(e) => setStepText(e.target.value)}
                placeholder="Next step…"
                className="flex-1 rounded-md border border-softline px-3 py-2 text-sm text-charcoal placeholder:text-charcoal/40 focus-ring"
              />
              <input
                value={stepDue}
                onChange={(e) => setStepDue(e.target.value)}
                placeholder="Due (Nov 30)"
                className="w-28 rounded-md border border-softline px-3 py-2 text-sm text-charcoal placeholder:text-charcoal/40 focus-ring"
              />
              <button
                onClick={() => {
                  if (stepText.trim() && stepDue.trim()) {
                    onNextStep(stepText.trim(), stepDue.trim())
                    setStepText('')
                    setStepDue('')
                  }
                }}
                className="rounded-md bg-charcoal text-warmwhite px-3 hover:bg-clay transition-colors focus-ring"
                aria-label="Save next step"
              >
                <Plus size={15} />
              </button>
            </div>
          </section>

          {/* Timeline */}
          <section>
            <h3 className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Timeline</h3>
            <ol className="mt-4 space-y-4 border-l border-softline pl-5">
              {contact.timeline.map((t, i) => (
                <li key={i} className="relative">
                  <span className={`absolute -left-[26px] top-1 w-2.5 h-2.5 rounded-full ${t.kind === 'order' ? 'bg-moss' : t.kind === 'stage' ? 'bg-clay' : t.kind === 'email' ? 'bg-charcoal/40' : 'bg-softline'}`} />
                  <p className="text-[11px] uppercase tracking-[0.12em] text-charcoal/45">
                    {t.date} · {t.kind}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-charcoal/80">{t.text}</p>
                </li>
              ))}
              {contact.timeline.length === 0 && <li className="text-sm text-charcoal/45">No history yet.</li>}
            </ol>
          </section>

          {/* Add note */}
          <section>
            <h3 className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Add note</h3>
            <div className="mt-2 flex gap-2">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submitNote()}
                placeholder="What happened?"
                className="flex-1 rounded-md border border-softline px-3 py-2 text-sm text-charcoal placeholder:text-charcoal/40 focus-ring"
              />
              <button onClick={submitNote} className="rounded-md bg-charcoal text-warmwhite px-3 hover:bg-clay transition-colors focus-ring" aria-label="Add note">
                <Send size={14} />
              </button>
            </div>
          </section>
        </div>
      </aside>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-softline/70 pb-1.5">
      <span className="text-charcoal/50 shrink-0">{label}</span>
      <span className="text-charcoal/85 text-right">{value}</span>
    </div>
  )
}

export function daysInStage(entered: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(entered).getTime()) / 86400000))
}

export function quietFor(c: Contact): number {
  return daysSince(c.lastContact)
}
