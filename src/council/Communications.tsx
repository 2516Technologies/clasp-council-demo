import { useMemo, useState } from 'react'
import { Eye, Send, CalendarClock, FlaskConical } from 'lucide-react'
import { PageHeading, Toast } from '@/council/parts'
import { MEMBERS } from '@/collective/data'
import { useStore } from '@/store'
import { CAMPAIGNS } from '@/council/staff'

type Audience = 'all' | 'city' | 'category' | 'retailers' | 'press'

export function CouncilCommunications() {
  const { consentLog } = useStore()
  const [audience, setAudience] = useState<Audience>('all')
  const [city, setCity] = useState('')
  const [category, setCategory] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const withdrawn = useMemo(() => new Set(consentLog.filter((c) => c.type === 'Email communications' && c.status === 'Withdrawn').map((c) => c.memberId)), [consentLog])
  const eligible = MEMBERS.filter((m) => !withdrawn.has(m.id))
  const matched = useMemo(() => {
    if (audience === 'all') return eligible
    if (audience === 'city') return eligible.filter((m) => m.city === city)
    if (audience === 'category') return eligible.filter((m) => m.category === category)
    if (audience === 'retailers') return eligible.filter((m) => m.seekingRetailers)
    return eligible.filter((m) => m.openToPress)
  }, [audience, city, category, eligible])
  const cities = Array.from(new Set(MEMBERS.map((m) => m.city))).sort()
  const cats = Array.from(new Set(MEMBERS.map((m) => m.category))).sort()
  const fire = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }
  return (
    <div>
      <PageHeading eyebrow="Communications" title="Reach the right members" description="Targeted email communications for the whole network or a slice of it." badge="addon" />
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr] items-start">
        <section className="rounded-xl border border-softline bg-warmwhite p-6 space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Audience</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {([
                ['all', 'All members'], ['city', 'By city'], ['category', 'By category'], ['retailers', 'Seeking retailers'], ['press', 'Open to press'],
              ] as Array<[Audience, string]>).map(([id, label]) => (
                <button key={id} onClick={() => setAudience(id)} className={`rounded-full border px-3.5 py-1.5 text-[11px] uppercase tracking-[0.12em] transition-colors focus-ring ${audience === id ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-softline bg-white text-charcoal/60 hover:text-charcoal'}`}>
                  {label}
                </button>
              ))}
            </div>
            {audience === 'city' && (
              <select value={city} onChange={(e) => setCity(e.target.value)} className="mt-3 w-full rounded-md border border-softline bg-white px-3 py-2.5 text-sm text-charcoal focus-ring">
                <option value="">Pick a city</option>
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
            )}
            {audience === 'category' && (
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-3 w-full rounded-md border border-softline bg-white px-3 py-2.5 text-sm text-charcoal focus-ring">
                <option value="">Pick a category</option>
                {cats.map((c) => <option key={c}>{c}</option>)}
              </select>
            )}
            <p className="mt-3 text-sm text-charcoal">
              <b className="tabular-nums">{matched.length}</b> member{matched.length === 1 ? '' : 's'} matched
            </p>
            <p className="mt-1 text-xs text-charcoal/50">Members who withdrew email consent are excluded.</p>
          </div>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Subject</span>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Spring market week dates" className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
          </label>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Body</span>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={6} placeholder="Write the note members will receive…" className="mt-1.5 w-full resize-none rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
          </label>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => fire('Test email queued to karen@accessoriescouncil.org. Demo only.')} className="inline-flex items-center gap-1.5 rounded-md border border-softline px-3.5 py-2.5 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
              <FlaskConical size={13} /> Send test to me
            </button>
            <button onClick={() => fire('Campaign scheduled. Demo only, nothing will send.')} className="inline-flex items-center gap-1.5 rounded-md border border-softline px-3.5 py-2.5 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
              <CalendarClock size={13} /> Schedule
            </button>
            <button
              onClick={() => fire(`${matched.length} email${matched.length === 1 ? '' : 's'} queued to ${matched.length} member${matched.length === 1 ? '' : 's'}. Demo only, nothing was sent.`)}
              disabled={!subject.trim() || !body.trim() || matched.length === 0}
              className="inline-flex items-center gap-1.5 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors disabled:cursor-not-allowed disabled:opacity-35 focus-ring"
            >
              <Send size={13} /> Send
            </button>
          </div>
        </section>
        <section className="rounded-xl border border-softline bg-white p-6">
          <div className="flex items-center gap-2">
            <Eye size={15} className="text-clay" />
            <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Live preview</p>
          </div>
          <div className="mt-4 rounded-lg border border-softline bg-warmwhite p-5">
            <p className="text-[11px] uppercase tracking-[0.12em] text-charcoal/45">From</p>
            <p className="text-sm text-charcoal/80">Accessories Council, communications@accessoriescouncil.org</p>
            <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-charcoal/45">Subject</p>
            <p className="text-sm font-medium text-charcoal">{subject || 'Your subject line appears here'}</p>
            <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-charcoal/45">Body</p>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-charcoal/75">{body || 'The email body appears here as members will read it.'}</p>
          </div>
        </section>
      </div>
      <section className="mt-8">
        <h2 className="font-serif text-2xl text-charcoal">Recent campaigns</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-softline bg-warmwhite">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-softline bg-oat text-left text-[11px] uppercase tracking-[0.12em] text-charcoal/55">
                <th className="px-4 py-2.5 font-medium">Campaign</th>
                <th className="px-4 py-2.5 font-medium">Sent</th>
                <th className="px-4 py-2.5 font-medium">Audience</th>
                <th className="px-4 py-2.5 font-medium">Open rate</th>
                <th className="px-4 py-2.5 font-medium">Click rate</th>
              </tr>
            </thead>
            <tbody>
              {CAMPAIGNS.map((c) => (
                <tr key={c.id} className="border-b border-hairline/60 last:border-0 hover:bg-oat/40">
                  <td className="px-4 py-3 font-medium text-charcoal">{c.title}</td>
                  <td className="px-4 py-3 text-charcoal/70">{c.sent}</td>
                  <td className="px-4 py-3 tabular-nums text-charcoal/70">{c.audience}</td>
                  <td className="px-4 py-3 tabular-nums text-charcoal/70">{c.open}</td>
                  <td className="px-4 py-3 tabular-nums text-charcoal/70">{c.click}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {toast && <Toast msg={toast} />}
    </div>
  )
}
