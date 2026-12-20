import { useMemo, useState } from 'react'
import { Checkbox } from './ui-crm'
import { NudgeModal } from './NudgeModal'
import { useStore } from '@/store'
import { TypePill, money, daysSince, daysUntil } from '@/components/ui'
import { Users2, X } from 'lucide-react'
import type { Contact } from '@/data/types'

export function Today({ onOpenContact }: { onOpenContact: (c: Contact) => void }) {
  const { contacts, completeNextStep, todayItems, clearToday } = useStore()
  const [nudge, setNudge] = useState<Contact | null>(null)

  const followups = useMemo(
    () => contacts.filter((c) => c.nextStep && !c.nextStep.done).map((c) => ({ c, due: c.nextStep!.due, overdue: c.nextStep!.due !== 'Nov 26' && daysUntil(c.nextStep!.due) < 0 })).sort((a, b) => daysUntil(a.due) - daysUntil(b.due)),
    [contacts]
  )
  const newInquiries = useMemo(() => contacts.filter((c) => c.status === 'New'), [contacts])
  const reorders = useMemo(
    () => contacts.filter((c) => c.wholesale && c.wholesale.reorder !== '—' && daysUntil(c.wholesale.reorder) >= 0 && daysUntil(c.wholesale.reorder) <= 30),
    [contacts]
  )
  const quiet = useMemo(() => contacts.filter((c) => daysSince(c.lastContact) >= 30 && (c.status === 'Contacted' || (c.press && c.press.pressStatus.toLowerCase().includes('pitch')))), [contacts])

  return (
    <div className="mt-8 grid lg:grid-cols-2 gap-5">
      {/* From the Collective */}
      {todayItems.length > 0 && (
        <section className="rounded-xl bg-warmwhite border border-softline p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-charcoal inline-flex items-center gap-2">
              <Users2 size={16} strokeWidth={1.5} className="text-clay" /> From the Council
            </h2>
            <button onClick={clearToday} className="text-[11px] uppercase tracking-[0.12em] text-charcoal/40 hover:text-charcoal transition-colors focus-ring rounded-sm" aria-label="Dismiss all">
              <X size={14} />
            </button>
          </div>
          <ul className="mt-4 grid sm:grid-cols-2 gap-2.5">
            {todayItems.map((t, i) => (
              <li key={`${t}-${i}`} className="rounded-lg border border-softline px-4 py-3 text-sm text-charcoal/75">{t}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Follow-ups */}
      <section className="rounded-xl bg-warmwhite border border-softline p-6">
        <h2 className="font-serif text-xl text-charcoal">Follow-ups due</h2>
        <p className="mt-1 text-xs text-charcoal/50">Overdue items first</p>
        <ul className="mt-4 space-y-2.5">
          {followups.map(({ c, due, overdue }) => (
            <li key={c.id} className={`flex items-center gap-3 rounded-lg border px-4 py-3 transition-colors ${overdue ? 'border-clay/40 bg-clay/5' : 'border-softline'}`}>
              <Checkbox onToggle={() => completeNextStep(c.id)} />
              <button onClick={() => onOpenContact(c)} className="flex-1 min-w-0 text-left focus-ring rounded-sm">
                <p className="text-sm text-charcoal truncate">{c.nextStep!.text}</p>
                <p className="text-[11px] uppercase tracking-[0.1em] text-charcoal/45 mt-0.5">
                  {c.name} · due {due} {overdue && <span className="text-clay">· overdue</span>}
                </p>
              </button>
              <TypePill type={c.type} />
            </li>
          ))}
          {followups.length === 0 && <li className="py-8 text-center text-sm text-charcoal/45">All caught up. A quiet list is a good list.</li>}
        </ul>
      </section>

      <div className="space-y-5">
        {/* New inquiries */}
        <section className="rounded-xl bg-warmwhite border border-softline p-6">
          <h2 className="font-serif text-xl text-charcoal">New inquiries</h2>
          <ul className="mt-4 space-y-2.5">
            {newInquiries.map((c) => (
              <li key={c.id}>
                <button onClick={() => onOpenContact(c)} className="w-full flex items-center justify-between gap-3 rounded-lg border border-softline px-4 py-3 text-left transition-colors hover:border-clay focus-ring">
                  <div className="min-w-0">
                    <p className="text-sm text-charcoal truncate">
                      {c.name} {c.company !== '—' && <span className="text-charcoal/50">· {c.company}</span>}
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.1em] text-charcoal/45 mt-0.5">{c.lastContact}</p>
                  </div>
                  <TypePill type={c.type} />
                </button>
              </li>
            ))}
            {newInquiries.length === 0 && <li className="py-6 text-center text-sm text-charcoal/45">No new inquiries. Submit the site contact form to see one appear here.</li>}
          </ul>
        </section>

        {/* Reorders */}
        <section className="rounded-xl bg-warmwhite border border-softline p-6">
          <h2 className="font-serif text-xl text-charcoal">Reorders coming up</h2>
          <p className="mt-1 text-xs text-charcoal/50">Next 30 days</p>
          <ul className="mt-4 space-y-2.5">
            {reorders.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 rounded-lg border border-softline px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm text-charcoal truncate">{c.company}</p>
                  <p className="text-[11px] uppercase tracking-[0.1em] text-charcoal/45 mt-0.5">{c.name} · reorder {c.wholesale!.reorder}</p>
                </div>
                <span className="font-serif text-base text-charcoal">{money(c.value)}</span>
              </li>
            ))}
            {reorders.length === 0 && <li className="py-6 text-center text-sm text-charcoal/45">No reorders in the next 30 days.</li>}
          </ul>
        </section>
      </div>

      {/* Gone quiet */}
      <section className="rounded-xl bg-warmwhite border border-softline p-6 lg:col-span-2">
        <h2 className="font-serif text-xl text-charcoal">Gone quiet</h2>
        <p className="mt-1 text-xs text-charcoal/50">No reply in 30 days or more after a pitch or outreach</p>
        <ul className="mt-4 grid sm:grid-cols-2 gap-2.5">
          {quiet.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 rounded-lg border border-softline px-4 py-3">
              <button onClick={() => onOpenContact(c)} className="min-w-0 text-left focus-ring rounded-sm">
                <p className="text-sm text-charcoal truncate">{c.name}</p>
                <p className="text-[11px] uppercase tracking-[0.1em] text-charcoal/45 mt-0.5">{c.press?.outlet ?? c.company} · {daysSince(c.lastContact)} days quiet</p>
              </button>
              <button onClick={() => setNudge(c)} className="shrink-0 rounded-md border border-clay/50 text-clay px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] hover:bg-clay hover:text-warmwhite transition-colors focus-ring">
                Draft nudge
              </button>
            </li>
          ))}
          {quiet.length === 0 && <li className="py-6 text-center text-sm text-charcoal/45 sm:col-span-2">No one has gone quiet. Well kept.</li>}
        </ul>
      </section>

      {nudge && <NudgeModal contact={nudge} onClose={() => setNudge(null)} />}
    </div>
  )
}
