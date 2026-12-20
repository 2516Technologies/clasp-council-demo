import { useState } from 'react'
import { CalendarDays, MapPin, Check, Plus } from 'lucide-react'
import { EVENTS } from '@/collective/data'
import { SubmitToAcButton } from './AcSubmission'

type PopUp = {
  id: string
  title: string
  date: string
  place: string
  categories: string[]
  totalCost: number
  slotsOpen: number
  joined?: boolean
}

const POPUPS: PopUp[] = [
  { id: 'pp1', title: 'Winter gift market table', date: 'Dec 19–21', place: 'The Gable Arcade, Portland, ME', categories: ['Jewelry', 'Footwear', 'Belts'], totalCost: 1800, slotsOpen: 3 },
  { id: 'pp2', title: 'Harbour side pop-up weekend', date: 'Jan 16–18', place: 'Old Port, Portland, ME', categories: ['Handbags', 'Jewelry', 'Optical'], totalCost: 2400, slotsOpen: 2 },
  { id: 'pp3', title: 'Valentine maker week', date: 'Feb 8–14', place: 'Remote, coordinated online', categories: ['Jewelry', 'Belts and small leather goods', 'Hats'], totalCost: 900, slotsOpen: 5 },
]

export function Events() {
  const [rsvp, setRsvp] = useState<Record<string, boolean>>({})
  const [joined, setJoined] = useState<Record<string, boolean>>({})
  const [proposeOpen, setProposeOpen] = useState(false)
  const upcoming = EVENTS.filter((e) => !e.past)
  const past = EVENTS.filter((e) => e.past)

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Events</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">In the same room, at last</h1>
          <p className="mt-1 text-sm text-charcoal/55">Small gatherings for member brands — dinners, shared booths, working sessions</p>
        </div>
        <div className="flex gap-2 self-start">
          <button onClick={() => setProposeOpen(true)} className="inline-flex items-center gap-2 rounded-md border border-softline px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
            <Plus size={13} /> Propose a pop-up
          </button>
          <SubmitToAcButton prefill={{ type: 'Event', headline: '', description: 'Share an event with the Council for the calendar and newsletter.', link: '' }} />
        </div>
      </div>

      {/* Co-hosted pop-ups across categories */}
      <h2 className="font-serif text-xl text-charcoal mt-10">Co-hosted pop-ups</h2>
      <p className="mt-1 text-sm text-charcoal/55">Shared tables across categories — open brand slots, split the cost</p>
      <div className="mt-5 space-y-4">
        {POPUPS.map((p) => {
          const costPer = Math.ceil(p.totalCost / (p.slotsOpen + 1))
          return (
            <div key={p.id} className="rounded-xl bg-warmwhite border border-softline p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {p.categories.map((c) => (
                      <span key={c} className="rounded-full bg-oat border border-softline px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em] text-charcoal/60">{c}</span>
                    ))}
                  </div>
                  <h3 className="font-serif text-xl text-charcoal mt-3">{p.title}</h3>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-charcoal/45 inline-flex items-center gap-1">
                    <MapPin size={11} /> {p.place} · {p.date}
                  </p>
                </div>
                <div className="shrink-0 sm:text-right">
                  <p className="text-sm text-charcoal/80">Total ${p.totalCost.toLocaleString()}</p>
                  <p className="text-xs text-charcoal/55">≈ ${costPer.toLocaleString()} per brand at {p.slotsOpen + 1} brands</p>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-clay mt-1">{p.slotsOpen} brand slots open</p>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                {joined[p.id] ? (
                  <p className="inline-flex items-center gap-2 rounded-md bg-moss/10 text-moss px-4 py-2.5 text-[11px] uppercase tracking-[0.14em]">
                    <Check size={13} /> You joined this pop-up
                  </p>
                ) : (
                  <button onClick={() => setJoined((j) => ({ ...j, [p.id]: true }))} className="rounded-md border border-clay/50 text-clay px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] hover:bg-clay hover:text-warmwhite transition-colors focus-ring">
                    Join
                  </button>
                )}
                <SubmitToAcButton prefill={{ type: 'Co-hosted pop-up', headline: p.title, description: `${p.title} — ${p.place}, ${p.date}. Categories: ${p.categories.join(', ')}. Total cost $${p.totalCost.toLocaleString()}, about $${costPer.toLocaleString()} per brand. ${p.slotsOpen} brand slots open.`, link: '' }} />
              </div>
            </div>
          )
        })}
      </div>

      <h2 className="font-serif text-xl text-charcoal mt-12">Upcoming events</h2>
      <div className="mt-5 space-y-4">
        {upcoming.map((e) => (
          <div key={e.id} className="rounded-xl bg-warmwhite border border-softline p-6 flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-16 h-16 rounded-lg bg-oat border border-softline flex flex-col items-center justify-center shrink-0">
              <CalendarDays size={16} strokeWidth={1.5} className="text-clay" />
              <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-charcoal/60 text-center leading-tight">{e.date}</p>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-xl text-charcoal">{e.title}</h3>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-charcoal/45 inline-flex items-center gap-1">
                <MapPin size={11} /> {e.place} · {e.spots}
              </p>
              <p className="mt-2 text-sm text-charcoal/65 leading-relaxed">{e.blurb}</p>
            </div>
            <div className="shrink-0 sm:w-44 flex flex-col gap-2">
              {rsvp[e.id] ? (
                <p className="inline-flex items-center gap-2 rounded-md bg-moss/10 text-moss px-4 py-2.5 text-[11px] uppercase tracking-[0.14em]">
                  <Check size={13} /> You're going
                </p>
              ) : (
                <button onClick={() => setRsvp((r) => ({ ...r, [e.id]: true }))} className="w-full rounded-md border border-clay/50 text-clay px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] hover:bg-clay hover:text-warmwhite transition-colors focus-ring">
                  RSVP
                </button>
              )}
              <SubmitToAcButton prefill={{ type: 'Event', headline: e.title, description: `${e.title} — ${e.place}, ${e.date}. ${e.blurb} (${e.spots}.)`, link: '' }} />
            </div>
          </div>
        ))}
      </div>

      <h2 className="font-serif text-xl text-charcoal mt-12">Past events</h2>
      <ul className="mt-4 space-y-3">
        {past.map((e) => (
          <li key={e.id} className="rounded-xl bg-warmwhite/70 border border-softline/70 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-sm text-charcoal/70">{e.title}</p>
              <p className="text-[11px] uppercase tracking-[0.1em] text-charcoal/40 mt-0.5">{e.date} · {e.place}</p>
            </div>
            <span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/35">{e.blurb}</span>
          </li>
        ))}
      </ul>

      {proposeOpen && <ProposePopUpModal onClose={() => setProposeOpen(false)} />}
    </div>
  )
}

function ProposePopUpModal({ onClose }: { onClose: () => void }) {
  const [done, setDone] = useState(false)
  const [f, setF] = useState({ title: '', place: '', date: '', totalCost: '', slots: '4' })
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Propose a pop-up">
      <div className="absolute inset-0 bg-charcoal/40" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl bg-warmwhite p-6 sm:p-8 shadow-2xl max-h-[90dvh] overflow-y-auto">
        {done ? (
          <div className="text-center py-6">
            <Check size={26} strokeWidth={1.5} className="mx-auto text-moss" />
            <h2 className="font-serif text-2xl text-charcoal mt-4">Proposal shared</h2>
            <p className="mt-2 text-sm text-charcoal/65">It will appear on this page with open brand slots once two members show interest.</p>
            <button onClick={onClose} className="mt-6 w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">Done</button>
          </div>
        ) : (
          <>
            <h2 className="font-serif text-2xl text-charcoal">Propose a pop-up</h2>
            <p className="mt-1 text-sm text-charcoal/55">Co-host across categories. Members join and split the cost.</p>
            <form
              className="mt-5 space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                setDone(true)
              }}
            >
              <input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Pop-up name" className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              <input required value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} placeholder="Place" className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              <input required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} placeholder="Dates (e.g. Feb 8–14)" className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              <div className="grid grid-cols-2 gap-3">
                <input required type="number" min={0} value={f.totalCost} onChange={(e) => setF({ ...f, totalCost: e.target.value })} placeholder="Total cost $" className="rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
                <input required type="number" min={2} value={f.slots} onChange={(e) => setF({ ...f, slots: e.target.value })} placeholder="Brand slots" className="rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              </div>
              <button type="submit" className="w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
                Share proposal
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
