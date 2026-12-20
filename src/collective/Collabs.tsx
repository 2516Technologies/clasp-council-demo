import { useState } from 'react'
import { Handshake, Plus, Check } from 'lucide-react'
import { useStore } from '@/store'
import { MEMBERS } from '@/collective/data'
import { Modal } from '@/components/ui'
import { SubmitToAcButton } from './AcSubmission'

const STATUS_STYLES: Record<string, string> = {
  Proposed: 'bg-oat text-charcoal/60',
  Accepted: 'bg-moss/10 text-moss',
  Live: 'bg-clay/10 text-clay',
}

export function Collabs() {
  const { collabs, respondCollab } = useStore()
  const [proposeOpen, setProposeOpen] = useState(false)

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Collabs</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">Better together, sometimes</h1>
          <p className="mt-1 text-sm text-charcoal/55">Bundles and joint proposals between member brands</p>
        </div>
        <div className="flex flex-wrap gap-2 self-start">
          <SubmitToAcButton prefill={{ type: 'Collaboration', headline: '', description: 'Share a collab with Ac for the features round-up.', link: '' }} />
          <button onClick={() => setProposeOpen(true)} className="inline-flex items-center gap-2 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
            <Plus size={14} /> Propose a collab
          </button>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {collabs.map((c) => (
          <div key={c.id} className="rounded-xl bg-warmwhite border border-softline p-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Handshake size={15} strokeWidth={1.5} className="text-clay" />
                  {c.brands.map((b) => (
                    <span key={b} className="rounded-full bg-oat border border-softline px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em] text-charcoal/60">{b}</span>
                  ))}
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em] ${STATUS_STYLES[c.status]}`}>{c.status}</span>
                </div>
                <h3 className="font-serif text-xl text-charcoal mt-3 leading-snug">{c.title}</h3>
                <p className="mt-1.5 text-sm text-charcoal/65 leading-relaxed">{c.note}</p>
                <p className="mt-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/45">Split: {c.split}</p>
              </div>
              <div className="shrink-0 sm:w-40">
                {c.brands.includes('Wren & Hollis') && c.status === 'Proposed' ? (
                  <div className="flex sm:flex-col gap-2">
                    <button onClick={() => respondCollab(c.id, true)} className="flex-1 rounded-md bg-moss px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:opacity-90 transition-opacity focus-ring">
                      Accept
                    </button>
                    <button onClick={() => respondCollab(c.id, false)} className="flex-1 rounded-md border border-softline px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/60 hover:border-clay hover:text-clay transition-colors focus-ring">
                      Pass for now
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <button onClick={() => respondCollab(c.id, !c.status || c.status === 'Proposed')} className="w-full rounded-md border border-softline px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/60 hover:border-clay hover:text-clay transition-colors focus-ring">
                      {c.status === 'Live' ? 'View live collab' : 'Respond'}
                    </button>
                    <SubmitToAcButton prefill={{ type: 'Collaboration', headline: c.title, description: `${c.title} — ${c.note} Brands: ${c.brands.join(', ')}. Split: ${c.split}.`, link: '' }} />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {proposeOpen && <ProposeModal onClose={() => setProposeOpen(false)} />}
    </div>
  )
}

function ProposeModal({ onClose }: { onClose: () => void }) {
  const { addCollab } = useStore()
  const [done, setDone] = useState(false)
  const [f, setF] = useState({ title: '', split: '', note: '', partners: ['Lantern Knit'] })

  const toggle = (b: string) => {
    setF((prev) => ({ ...prev, partners: prev.partners.includes(b) ? prev.partners.filter((x) => x !== b) : [...prev.partners, b] }))
  }

  return (
    <Modal open onClose={onClose} label="Propose a collab" wide>
      <div className="p-6 sm:p-8">
        {done ? (
          <div className="text-center py-8">
            <Check size={26} strokeWidth={1.5} className="mx-auto text-moss" />
            <h2 className="font-serif text-2xl text-charcoal mt-4">Proposal sent</h2>
            <p className="mt-2 text-sm text-charcoal/65">The brands you picked will see it in their collab list. If accepted, a "Collab" card appears on your website's featured section.</p>
            <button onClick={onClose} className="mt-6 w-full max-w-xs rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">Done</button>
          </div>
        ) : (
          <>
            <h2 className="font-serif text-2xl text-charcoal">Propose a collab</h2>
            <form
              className="mt-5 space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                addCollab({ title: f.title, brands: ['Wren & Hollis', ...f.partners], split: f.split, note: f.note })
                setDone(true)
              }}
            >
              <input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="What's the idea? (e.g. gift bundle: tote + card wallet)" className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              <div>
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Invite brands</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {MEMBERS.filter((m) => !m.you).map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => toggle(m.brand)}
                      className={`rounded-full border px-3 py-1.5 text-xs transition-colors focus-ring ${f.partners.includes(m.brand) ? 'border-clay bg-clay/10 text-clay' : 'border-softline text-charcoal/60 hover:border-clay hover:text-clay'}`}
                    >
                      {m.brand}
                    </button>
                  ))}
                </div>
              </div>
              <input required value={f.split} onChange={(e) => setF({ ...f, split: e.target.value })} placeholder="Proposed split (e.g. shared costs, 20% bundle discount)" className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              <textarea required rows={3} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="One line about why this suits both brands" className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm resize-none focus-ring" />
              <button type="submit" className="w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
                Send proposal
              </button>
            </form>
          </>
        )}
      </div>
    </Modal>
  )
}
