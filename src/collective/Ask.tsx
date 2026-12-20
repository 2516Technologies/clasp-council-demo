import { useMemo, useState } from 'react'
import { X, Plus, ThumbsUp, CheckCircle2, Flag, BadgeCheck, Globe } from 'lucide-react'
import { REQ_CATEGORIES, TALENT } from '@/collective/data'
import type { CollectiveRequest, ReqCategory, ReqStatus, ReqType, Talent } from '@/collective/data'
import { useStore } from '@/store'
import { Modal } from '@/components/ui'
import { ConnectModal } from './ConnectModal'
import { SubmitToAcButton } from './AcSubmission'
import { UserPlus } from 'lucide-react'

export function Ask() {
  const [tab, setTab] = useState<'requests' | 'talent'>('requests')
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Ask the Community</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">Borrow forty years of experience</h1>
        </div>
        <div className="flex rounded-lg border border-softline bg-warmwhite p-1 self-start">
          {(['requests', 'talent'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-md px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors focus-ring ${tab === t ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}>
              {t === 'requests' ? 'Requests' : 'Talent'}
            </button>
          ))}
        </div>
      </div>
      {tab === 'requests' ? <Requests /> : <TalentTab />}
    </div>
  )
}

/* ---------------- Requests ---------------- */

function Requests() {
  const { requests, markFilled, markHelpful } = useStore()
  const [q, setQ] = useState('')
  const [type, setType] = useState<'All' | ReqType>('All')
  const [cat, setCat] = useState<'All' | ReqCategory>('All')
  const [status, setStatus] = useState<'All' | ReqStatus>('All')
  const [openReq, setOpenReq] = useState<CollectiveRequest | null>(null)
  const [formOpen, setFormOpen] = useState<ReqType | null>(null)

  const rows = useMemo(
    () =>
      requests.filter((r) => {
        if (type !== 'All' && r.type !== type) return false
        if (cat !== 'All' && r.category !== cat) return false
        if (status !== 'All' && r.status !== status) return false
        if (q && !`${r.title} ${r.description} ${r.brand}`.toLowerCase().includes(q.toLowerCase())) return false
        return true
      }),
    [requests, type, cat, status, q]
  )
  const current = openReq ? requests.find((r) => r.id === openReq.id) ?? openReq : null

  return (
    <div className="mt-6">
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
        <label className="relative lg:w-64">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search requests…" className="w-full rounded-md border border-softline bg-warmwhite pl-3 pr-3 py-2.5 text-sm text-charcoal placeholder:text-charcoal/40 focus-ring" />
        </label>
        <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="rounded-md border border-softline bg-warmwhite px-3 py-2.5 text-sm text-charcoal focus-ring">
          <option>All types</option>
          <option>Recommendation</option>
          <option>Talent</option>
        </select>
        <select value={cat} onChange={(e) => setCat(e.target.value as typeof cat)} className="rounded-md border border-softline bg-warmwhite px-3 py-2.5 text-sm text-charcoal focus-ring">
          <option>All categories</option>
          {REQ_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="rounded-md border border-softline bg-warmwhite px-3 py-2.5 text-sm text-charcoal focus-ring">
          <option>All statuses</option>
          {['Open', 'In conversation', 'Filled'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button onClick={() => setFormOpen('Talent')} className="lg:ml-auto inline-flex items-center gap-2 rounded-md border border-softline px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
          <UserPlus size={14} /> Request talent
        </button>
        <button onClick={() => setFormOpen('Recommendation')} className="inline-flex items-center gap-2 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
          <Plus size={14} /> New request
        </button>
        <SubmitToAcButton prefill={{ type: 'Request', headline: '', description: 'Share a request from the community feed with the Council.', link: '' }} />
      </div>

      <div className="mt-6 grid lg:grid-cols-2 gap-4">
        {rows.map((r) => (
          <button key={r.id} onClick={() => setOpenReq(r)} className="group text-left rounded-xl bg-warmwhite border border-softline p-5 transition-all hover:border-clay/50 hover:shadow-sm focus-ring">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em] ${r.type === 'Talent' ? 'bg-clay/10 text-clay' : 'bg-moss/10 text-moss'}`}>{r.type}</span>
              <span className="rounded-full bg-charcoal/10 text-charcoal px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em]">{r.category}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em] ml-auto ${r.status === 'Open' ? 'bg-moss/10 text-moss' : r.status === 'Filled' ? 'bg-charcoal/10 text-charcoal/60' : 'bg-oat text-charcoal/60'}`}>{r.status}</span>
            </div>
            <h3 className="font-serif text-lg text-charcoal mt-3 group-hover:text-clay transition-colors leading-snug">{r.title}</h3>
            <p className="mt-1.5 text-sm text-charcoal/65 leading-relaxed line-clamp-2">{r.description}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] uppercase tracking-[0.1em] text-charcoal/45">
              {r.budget && <span>{r.budget}</span>}
              <span>{r.timeline}</span>
              <span>{r.location}</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-charcoal/50">
              <span>Posted by {r.brand} · {r.date}</span>
              <span className="flex items-center gap-3">
                <span>{r.replies.length} {r.replies.length === 1 ? 'reply' : 'replies'}</span>
                <span onClick={(e) => e.stopPropagation()}>
                  <SubmitToAcButton prefill={{ type: 'Request', headline: r.title, description: `${r.title} — ${r.description} Posted by ${r.brand}, ${r.date}. ${r.budget ? `${r.budget}. ` : ''}${r.timeline}, ${r.location}.`, link: '' }} />
                </span>
              </span>
            </div>
          </button>
        ))}
        {rows.length === 0 && (
          <div className="lg:col-span-2 rounded-xl border border-dashed border-softline bg-warmwhite/60 py-16 text-center">
            <p className="text-sm text-charcoal/50">No requests match those filters. Be the first — post one.</p>
          </div>
        )}
      </div>

      {current && <RequestPanel req={current} onClose={() => setOpenReq(null)} onHelpful={markHelpful} onFilled={(id) => { markFilled(id); setOpenReq(null) }} />}
      {formOpen && <NewRequestForm initialType={formOpen} onClose={() => setFormOpen(null)} />}
    </div>
  )
}

function RequestPanel({ req, onClose, onHelpful, onFilled }: { req: CollectiveRequest; onClose: () => void; onHelpful: (reqId: string, replyId: string, kind: 'helpful' | 'used') => void; onFilled: (id: string) => void }) {
  const { addReply, addRecommendation } = useStore()
  const [text, setText] = useState('')
  const [recMode, setRecMode] = useState(false)
  const [rec, setRec] = useState({ name: '', what: '', contact: '', why: '' })
  const mine = req.brand === 'Wren & Hollis'

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label="Request details">
      <div className="absolute inset-0 bg-charcoal/30" onClick={onClose} />
      <aside className="absolute right-0 top-0 h-full w-full max-w-lg bg-warmwhite shadow-2xl flex flex-col animate-rise">
        <div className="flex items-start justify-between border-b border-softline px-6 py-5">
          <div className="pr-8">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em] ${req.type === 'Talent' ? 'bg-clay/10 text-clay' : 'bg-moss/10 text-moss'}`}>{req.type}</span>
              <span className="rounded-full bg-charcoal/10 text-charcoal px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em]">{req.category}</span>
            </div>
            <h2 className="font-serif text-xl text-charcoal mt-2 leading-snug">{req.title}</h2>
            <p className="mt-1 text-xs text-charcoal/50">Posted by {req.brand} · {req.date} · {req.timeline} · {req.location}{req.budget ? ` · ${req.budget}` : ''}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-charcoal/50 hover:text-charcoal hover:bg-oat transition-colors focus-ring" aria-label="Close">
            <X size={17} strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <p className="text-sm leading-relaxed text-charcoal/80">{req.description}</p>

          <div className="space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Replies ({req.replies.length})</h3>
            {req.replies.map((p) => (
              <div key={p.id} className="rounded-lg border border-softline p-4 bg-oat/40">
                <div className="flex items-center justify-between text-xs text-charcoal/50">
                  <span>{p.from} · {p.date}</span>
                  <button className="inline-flex items-center gap-1 hover:text-clay transition-colors focus-ring rounded-sm" aria-label="Report">
                    <Flag size={11} /> Report
                  </button>
                </div>
                {p.text && <p className="mt-2 text-sm leading-relaxed text-charcoal/80">{p.text}</p>}
                {p.rec && (
                  <div className="mt-2 rounded-md bg-warmwhite border border-softline p-3">
                    <p className="font-serif text-base text-charcoal">{p.rec.name}</p>
                    <p className="text-xs text-charcoal/55 mt-0.5">{p.rec.what}</p>
                    <p className="text-xs text-clay mt-1 inline-flex items-center gap-1">
                      <Globe size={11} /> {p.rec.contact}
                    </p>
                    <p className="text-sm text-charcoal/70 mt-2 leading-relaxed">{p.rec.why}</p>
                  </div>
                )}
                {p.rec && (
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => onHelpful(req.id, p.id, 'helpful')} className="inline-flex items-center gap-1.5 rounded-md border border-softline px-3 py-1.5 text-[11px] text-charcoal/70 hover:border-moss hover:text-moss transition-colors focus-ring">
                      <ThumbsUp size={12} /> Helpful ({p.helpful})
                    </button>
                    <button onClick={() => onHelpful(req.id, p.id, 'used')} className="inline-flex items-center gap-1.5 rounded-md border border-softline px-3 py-1.5 text-[11px] text-charcoal/70 hover:border-moss hover:text-moss transition-colors focus-ring">
                      <CheckCircle2 size={12} /> I used them too ({p.used})
                    </button>
                  </div>
                )}
              </div>
            ))}
            {req.replies.length === 0 && (
              <p className="text-sm text-charcoal/45 py-4 text-center rounded-lg border border-dashed border-softline">No replies yet. If you know someone, share them below — that is how this works.</p>
            )}
          </div>
        </div>

        <div className="border-t border-softline px-6 py-4 space-y-3">
          {mine && req.status !== 'Filled' && (
            <button onClick={() => onFilled(req.id)} className="w-full rounded-md border border-moss/50 text-moss px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] hover:bg-moss hover:text-warmwhite transition-colors focus-ring">
              Mark as filled
            </button>
          )}
          {mine && req.status === 'Filled' && <p className="text-center text-sm text-moss">This request is filled. Thank you, council.</p>}
          {!mine && (
            recMode ? (
              <div className="space-y-2">
                <input value={rec.name} onChange={(e) => setRec({ ...rec, name: e.target.value })} placeholder="Who do you recommend?" className="w-full rounded-md border border-softline px-3 py-2 text-sm focus-ring" />
                <input value={rec.what} onChange={(e) => setRec({ ...rec, what: e.target.value })} placeholder="What do they do?" className="w-full rounded-md border border-softline px-3 py-2 text-sm focus-ring" />
                <input value={rec.contact} onChange={(e) => setRec({ ...rec, contact: e.target.value })} placeholder="Link or contact" className="w-full rounded-md border border-softline px-3 py-2 text-sm focus-ring" />
                <textarea value={rec.why} onChange={(e) => setRec({ ...rec, why: e.target.value })} rows={2} placeholder="Why I recommend them…" className="w-full rounded-md border border-softline px-3 py-2 text-sm resize-none focus-ring" />
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (rec.name && rec.what && rec.why) {
                        addRecommendation(req.id, rec)
                        setRec({ name: '', what: '', contact: '', why: '' })
                        setRecMode(false)
                      }
                    }}
                    className="flex-1 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring"
                  >
                    Share recommendation
                  </button>
                  <button onClick={() => setRecMode(false)} className="rounded-md border border-softline px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/60 hover:text-charcoal transition-colors focus-ring">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Add a reply…"
                  className="flex-1 rounded-md border border-softline px-3 py-2 text-sm focus-ring"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && text.trim()) {
                      addReply(req.id, text.trim())
                      setText('')
                    }
                  }}
                />
                <button
                  onClick={() => {
                    if (text.trim()) {
                      addReply(req.id, text.trim())
                      setText('')
                    }
                  }}
                  className="rounded-md bg-charcoal text-warmwhite px-4 hover:bg-clay transition-colors focus-ring"
                >
                  Reply
                </button>
                <button onClick={() => setRecMode(true)} className="rounded-md border border-softline px-3 text-[11px] uppercase tracking-[0.12em] text-charcoal/60 hover:border-clay hover:text-clay transition-colors focus-ring">
                  Recommend someone
                </button>
              </div>
            )
          )}
        </div>
      </aside>
    </div>
  )
}

function NewRequestForm({ onClose, initialType }: { onClose: () => void; initialType: ReqType }) {
  const { addRequest } = useStore()
  const [done, setDone] = useState(false)
  const [f, setF] = useState({
    type: initialType,
    category: 'Photography' as ReqCategory,
    title: '',
    description: '',
    budget: '',
    timeline: '',
    location: 'Remote',
    anonymous: false,
  })

  return (
    <Modal open onClose={onClose} label="New request" wide>
      <div className="p-6 sm:p-8">
        {done ? (
          <div className="text-center py-8">
            <CheckCircle2 size={28} strokeWidth={1.25} className="mx-auto text-moss" />
            <h2 className="font-serif text-2xl text-charcoal mt-4">Request posted</h2>
            <p className="mt-2 text-sm text-charcoal/65 max-w-sm mx-auto leading-relaxed">It is at the top of the feed. Members typically reply within two days, and it will show up in your weekly digest as replies come in.</p>
            <button onClick={onClose} className="mt-6 w-full max-w-xs rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">Back to requests</button>
          </div>
        ) : (
          <>
            <h2 className="font-serif text-2xl text-charcoal">New request</h2>
            <form
              className="mt-5 grid sm:grid-cols-2 gap-4"
              onSubmit={(e) => {
                e.preventDefault()
                addRequest(f)
                setDone(true)
              }}
            >
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Type</span>
                <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as ReqType })} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring">
                  <option>Recommendation</option>
                  <option>Talent</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Category</span>
                <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as ReqCategory })} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring">
                  {REQ_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Title</span>
                <input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="What do you need?" className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Description</span>
                <textarea required rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm resize-none focus-ring" />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Budget range (optional)</span>
                <input value={f.budget} onChange={(e) => setF({ ...f, budget: e.target.value })} placeholder="$500–800" className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Timeline</span>
                <input required value={f.timeline} onChange={(e) => setF({ ...f, timeline: e.target.value })} placeholder="December" className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Location or remote</span>
                <input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} placeholder="Remote" className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
              </label>
              <label className="flex items-end gap-3 pb-2.5 sm:col-span-2">
                <input type="checkbox" checked={f.anonymous} onChange={(e) => setF({ ...f, anonymous: e.target.checked })} className="w-4 h-4 accent-clay" />
                <span className="text-sm text-charcoal/70">Post anonymously to members</span>
              </label>
              <button type="submit" className="sm:col-span-2 rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
                Post request
              </button>
            </form>
          </>
        )}
      </div>
    </Modal>
  )
}

/* ---------------- Talent ---------------- */

function TalentTab() {
  const [selected, setSelected] = useState<Talent | null>(null)
  const [intro, setIntro] = useState<Talent | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [added, setAdded] = useState<Talent[]>([])
  const [connectOpen, setConnectOpen] = useState(false)

  const all = [...added, ...TALENT]

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-charcoal/55">{all.length} freelancers and vendors, recommended by members</p>
        <button onClick={() => setAddOpen(true)} className="inline-flex items-center gap-2 rounded-md border border-softline px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
          <Plus size={14} /> Add a talent
        </button>
      </div>
      <div className="mt-5 grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {all.map((t) => (
          <button key={t.id} onClick={() => setSelected(t)} className="group text-left rounded-xl bg-warmwhite border border-softline p-5 transition-all hover:border-clay/50 hover:shadow-sm focus-ring">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-serif text-lg text-charcoal group-hover:text-clay transition-colors">{t.name}</h3>
                <p className="text-[11px] uppercase tracking-[0.12em] text-charcoal/45 mt-0.5">{t.specialty}</p>
              </div>
              {t.recs >= 2 && (
                <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-moss/10 text-moss px-2 py-0.5 text-[9px] uppercase tracking-[0.1em]">
                  <BadgeCheck size={10} /> Verified
                </span>
              )}
            </div>
            <div className="mt-3 flex gap-1.5">
              {t.portfolio.map((p) => (
                <img key={p} src={p} alt="" className="w-14 h-14 rounded-md object-cover bg-softline" />
              ))}
              {t.portfolio.length === 0 && <div className="w-14 h-14 rounded-md bg-softline" />}
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-[0.1em] text-charcoal/50">
              <span>{t.location}</span>
              <span>{t.rate}</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className={`text-[11px] uppercase tracking-[0.1em] ${t.availability === 'Available now' ? 'text-moss' : 'text-charcoal/45'}`}>{t.availability}</span>
              <span className="text-[11px] text-charcoal/45">Recommended by {t.recs} members</span>
            </div>
            <div className="mt-3" onClick={(e) => e.stopPropagation()}>
              <SubmitToAcButton prefill={{ type: 'Talent request', headline: `Need: ${t.specialty}`, description: `Looking to book ${t.name} (${t.specialty}, ${t.location}, ${t.rate}). Availability: ${t.availability}.`, link: '' }} />
            </div>
          </button>
        ))}
      </div>
      <p className="mt-8 text-xs text-charcoal/50 border-t border-softline pt-5">The Council team makes introductions only. Members agree terms and contracts directly with talent.</p>

      {selected && (
        <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label={`${selected.name} profile`}>
          <div className="absolute inset-0 bg-charcoal/30" onClick={() => setSelected(null)} />
          <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-warmwhite shadow-2xl flex flex-col animate-rise">
            <div className="flex items-start justify-between border-b border-softline px-6 py-5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-2xl text-charcoal">{selected.name}</h2>
                  {selected.recs >= 2 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-moss/10 text-moss px-2 py-0.5 text-[9px] uppercase tracking-[0.1em]">
                      <BadgeCheck size={10} /> Verified by the Council team
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-charcoal/55">{selected.specialty} · {selected.location}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-full text-charcoal/50 hover:text-charcoal hover:bg-oat transition-colors focus-ring" aria-label="Close panel">
                <X size={17} strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-sm">
              <p className="leading-relaxed text-charcoal/80">{selected.bio}</p>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Rate &amp; availability</p>
                <p className="mt-1 text-charcoal/80">{selected.rate} · {selected.availability}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Recent collaborations</p>
                <ul className="mt-2 space-y-1.5">
                  {selected.recent.map((r) => (
                    <li key={r} className="text-charcoal/75">· {r}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Member recommendations</p>
                <p className="mt-1 text-charcoal/80">Recommended by {selected.recs} members{selected.recs >= 2 ? ' — verified' : ''}.</p>
              </div>
              <button className="inline-flex items-center gap-1 text-xs text-charcoal/40 hover:text-clay transition-colors focus-ring rounded-sm" aria-label="Report">
                <Flag size={11} /> Report
              </button>
            </div>
            <div className="border-t border-softline px-6 py-4 flex gap-2">
              <button onClick={() => setConnectOpen(true)} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-softline px-4 py-3 text-[12px] uppercase tracking-[0.16em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
                <UserPlus size={13} /> Connect
              </button>
              <button onClick={() => { setIntro(selected); setSelected(null) }} className="flex-1 rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
                Request an intro
              </button>
            </div>
          </aside>
        </div>
      )}

      {intro && <HelloModal name={intro.name} onClose={() => setIntro(null)} />}
      {connectOpen && selected && <ConnectModal member={{ id: 'talent', brand: selected.name }} onClose={() => setConnectOpen(false)} />}
      {addOpen && <AddTalent onClose={() => setAddOpen(false)} onAdd={(t) => { setAdded((a) => [t, ...a]); setAddOpen(false) }} />}
    </div>
  )
}

function HelloModal({ name, onClose }: { name: string; onClose: () => void }) {
  const [sent, setSent] = useState(false)
  return (
    <Modal open onClose={onClose} label={`Request intro to ${name}`}>
      <div className="p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-charcoal">Request an intro to {name}</h2>
        {sent ? (
          <p className="mt-5 text-sm text-charcoal/70 leading-relaxed">The Council team will pass your note along today. Introductions usually land within a day.</p>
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
              defaultValue={`Hi — Wren & Hollis here. We're a small leather goods and jewelry studio in Portland and would love an introduction to ${name} for an upcoming project.`}
              className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal resize-none focus-ring"
            />
            <p className="text-[11px] text-charcoal/45">Mock message. The Council team makes introductions only. You agree terms directly with talent.</p>
            <button type="submit" className="w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
              Send intro request
            </button>
          </form>
        )}
        {sent && (
          <button onClick={onClose} className="mt-4 w-full rounded-md border border-softline px-5 py-2.5 text-[12px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
            Done
          </button>
        )}
      </div>
    </Modal>
  )
}

function AddTalent({ onClose, onAdd }: { onClose: () => void; onAdd: (t: Talent) => void }) {
  const [f, setF] = useState({ name: '', specialty: 'Photographer', location: 'Remote', rate: '', availability: 'Available now' as Talent['availability'] })
  return (
    <Modal open onClose={onClose} label="Add a talent">
      <div className="p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-charcoal">Add a talent</h2>
        <p className="mt-1 text-sm text-charcoal/55">Share someone wonderful. The Council team will verify with members who have worked with them.</p>
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            onAdd({
              id: `t-${Date.now()}`,
              name: f.name,
              specialty: f.specialty,
              location: f.location,
              rate: f.rate || 'By quote',
              availability: f.availability,
              portfolio: [],
              recs: 1,
              bio: 'Added by a member. Recommendations pending verification.',
              recent: [],
            })
          }}
        >
          <input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Name or studio" className="w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
          <select value={f.specialty} onChange={(e) => setF({ ...f, specialty: e.target.value })} className="w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring">
            {['Photographer', 'Stylist', 'Pattern maker', 'Sample sewer', 'Fit model', 'Social media', 'Fulfillment', 'Bookkeeping'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} className="w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
          <input value={f.rate} onChange={(e) => setF({ ...f, rate: e.target.value })} placeholder="Rate range" className="w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
          <select value={f.availability} onChange={(e) => setF({ ...f, availability: e.target.value as Talent['availability'] })} className="w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring">
            <option>Available now</option>
            <option>Booked until June</option>
            <option>By request</option>
          </select>
          <button type="submit" className="w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
            Add to talent
          </button>
        </form>
      </div>
    </Modal>
  )
}
