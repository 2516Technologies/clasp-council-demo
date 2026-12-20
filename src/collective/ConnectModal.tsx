import { useState } from 'react'
import { Handshake, Users, Briefcase, Package2, Repeat, GraduationCap, Eye, Sparkles, MapPin } from 'lucide-react'
import { useStore } from '@/store'
import type { RelTag } from '@/collective/data'
import { relMeta } from '@/collective/data'
import { Modal } from '@/components/ui'

export const TAG_ICONS: Record<RelTag, typeof Handshake> = {
  'Met IRL': MapPin,
  'Worked together': Briefcase,
  Collaborated: Handshake,
  'Shared supplier': Package2,
  Referral: Repeat,
  Mentorship: GraduationCap,
  'Want to meet': Eye,
}

export function TagChip({ tag, className = '' }: { tag: RelTag; className?: string }) {
  const meta = relMeta(tag)
  const Icon = TAG_ICONS[tag]
  return (
    <span className={`inline-flex items-center gap-1.5 border border-hairline px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] text-grey2 ${className}`} style={{ borderRadius: 2 }}>
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: meta.dot }} />
      {tag}
    </span>
  )
}

export function ConnectModal({ member, onClose }: { member: { id: string; brand: string }; onClose: () => void }) {
  const { connect, relationships } = useStore()
  const existing = relationships.find((r) => (r.a === 'm0' && r.b === member.id) || (r.b === 'm0' && r.a === member.id))
  const [tags, setTags] = useState<RelTag[]>([])
  const [where, setWhere] = useState('')
  const [note, setNote] = useState('')
  const [done, setDone] = useState(false)

  const toggle = (t: RelTag) => setTags((ts) => (ts.includes(t) ? ts.filter((x) => x !== t) : [...ts, t]))

  return (
    <Modal open onClose={onClose} label={`Connect with ${member.brand}`}>
      <div className="p-6 sm:p-8">
        {done ? (
          <div className="text-center py-6">
            <Sparkles size={26} strokeWidth={1.25} className="mx-auto text-moss" />
            <h2 className="font-serif text-2xl text-charcoal mt-4">Request sent</h2>
            <p className="mt-2 text-sm text-charcoal/65 leading-relaxed">
              {existing?.status === 'Confirmed'
                ? `Your updated relationship with ${member.brand} is confirmed — it now shows on the network map.`
                : `Your connection request to ${member.brand} is pending. It appears on the network map once they confirm.`}
            </p>
            <button onClick={onClose} className="mt-6 w-full max-w-xs rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
              Done
            </button>
          </div>
        ) : (
          <>
            <h2 className="font-serif text-2xl text-charcoal">Connect with {member.brand}</h2>
            <p className="mt-1 text-sm text-charcoal/55">
              {existing?.status === 'Confirmed' ? 'You are already connected — add more tags or update details.' : 'Pick what describes your relationship. They confirm before anything shows publicly.'}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {(Object.keys(TAG_ICONS) as RelTag[]).map((t) => {
                const on = tags.includes(t)
                return (
                  <button
                    key={t}
                    onClick={() => toggle(t)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors focus-ring ${on ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-softline text-charcoal/65 hover:border-clay hover:text-clay'}`}
                  >
                    <TagIcon tag={t} on={on} />
                    {t}
                  </button>
                )
              })}
            </div>
            {tags.includes('Met IRL') && (
              <label className="mt-4 block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Where we met (optional)</span>
                <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder="Aperitifs and AI, NYC" className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
              </label>
            )}
            <label className="mt-4 block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Private note (only you see this)</span>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="How you met, what to follow up on…" className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm resize-none focus-ring" />
            </label>
            <button
              onClick={() => {
                if (tags.length > 0) {
                  connect(member.id, tags, where, note)
                  setDone(true)
                }
              }}
              disabled={tags.length === 0}
              className={`mt-6 w-full rounded-md px-5 py-3 text-[12px] uppercase tracking-[0.16em] transition-colors focus-ring ${tags.length === 0 ? 'bg-charcoal/20 text-warmwhite cursor-not-allowed' : 'bg-charcoal text-warmwhite hover:bg-clay'}`}
            >
              {existing?.status === 'Confirmed' ? 'Update connection' : 'Send connection request'}
            </button>
          </>
        )}
      </div>
    </Modal>
  )
}

function TagIcon({ tag, on }: { tag: RelTag; on: boolean }) {
  const Icon = TAG_ICONS[tag]
  return <Icon size={12} strokeWidth={1.75} className={on ? '' : relMeta(tag).color} />
}

export function IntroModal({ member, via, onClose }: { member: string; via: string; onClose: () => void }) {
  const [sent, setSent] = useState(false)
  return (
    <Modal open onClose={onClose} label={`Ask ${via} for an intro to ${member}`}>
      <div className="p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-charcoal">Ask {via} for an intro to {member}</h2>
        {sent ? (
          <div className="mt-6 text-center py-4">
            <Users size={24} strokeWidth={1.25} className="mx-auto text-moss" />
            <p className="mt-3 text-sm text-charcoal/70 leading-relaxed">Your note is on its way to {via}. Introductions between members usually land within a day.</p>
            <button onClick={onClose} className="mt-5 w-full max-w-xs rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
              Done
            </button>
          </div>
        ) : (
          <form
            className="mt-5 space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              setSent(true)
            }}
          >
            <textarea
              required
              rows={4}
              defaultValue={`Hi ${via} — Wren & Hollis here. We saw you are connected with ${member} and would love a warm introduction. Could you pass our note along?`}
              className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal resize-none focus-ring"
            />
            <p className="text-[11px] text-charcoal/45">Mock message — nothing is really sent in this demo.</p>
            <button type="submit" className="w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
              Send intro request
            </button>
          </form>
        )}
      </div>
    </Modal>
  )
}
