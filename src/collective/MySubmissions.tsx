import { Mail, Send, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useStore } from '@/store'
import type { AcSubmission } from '@/data/context'

export function MySubmissions() {
  const { acSubmissions, markSubmissionSent, addCouncilSubmission } = useStore()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<'Press feature' | 'Event idea' | 'Magazine pitch'>('Press feature')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !description.trim()) return
    addCouncilSubmission({ from: 'Wren & Hollis', type, title: title.trim(), description: description.trim() })
    setTitle('')
    setDescription('')
    setOpen(false)
  }

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Accessories Council Community</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 className="font-serif text-3xl text-charcoal mt-1">Submit to the Council</h1><p className="mt-1 text-sm text-charcoal/55">Share a press feature, event idea or magazine pitch with the Council team.</p></div>
        <button onClick={() => setOpen((v) => !v)} className="inline-flex items-center justify-center gap-1.5 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-white hover:bg-clay transition-colors focus-ring"><Plus size={13} /> New submission</button>
      </div>
      {open && <form onSubmit={submit} className="mt-6 max-w-2xl rounded-xl border border-softline bg-warmwhite p-5"><div className="grid gap-3 sm:grid-cols-2"><label><span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50">Type</span><select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring"><option>Press feature</option><option>Event idea</option><option>Magazine pitch</option></select></label><label><span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50">Title</span><input value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" /></label></div><label className="mt-3 block"><span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50">Description</span><textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={3} className="mt-1.5 w-full resize-none rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" /></label><button type="submit" className="mt-4 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-white hover:bg-clay transition-colors focus-ring">Send to Council review</button></form>}
      <p className="mt-8 text-sm text-charcoal/55">Your previous email submissions, newest first. These show what this app can know: drafted or opened in your email.</p>

      <div className="mt-8 rounded-xl bg-warmwhite border border-softline">
        <div className="hidden sm:grid grid-cols-[1fr_150px_90px_130px] gap-3 px-5 py-3 border-b border-softline text-[11px] uppercase tracking-[0.12em] text-charcoal/50">
          <span>Title</span>
          <span>Type</span>
          <span>Date</span>
          <span>Status</span>
        </div>
        {acSubmissions.length === 0 ? (
          <p className="text-sm text-charcoal/50 py-12 text-center px-6">Nothing submitted yet. Look for the Submit to the Council button on events, pop-ups, collabs, requests, group orders, talent, your directory profile and the weekly digest.</p>
        ) : (
          <ul>
            {acSubmissions.map((s) => (
              <li key={s.id} className="flex flex-col sm:grid sm:grid-cols-[1fr_150px_90px_130px] gap-1 sm:gap-3 px-5 py-3.5 border-b border-hairline last:border-b-0 items-start sm:items-center">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-charcoal truncate">{s.headline}</p>
                  <p className="text-xs text-charcoal/55 sm:hidden">{s.type} · {s.date}</p>
                </div>
                <span className="text-xs text-charcoal/65">{s.type}</span>
                <span className="text-xs text-charcoal/65">{s.date}</span>
                <span className="flex items-center gap-2">
                  <StatusPill s={s} />
                  {s.status === 'Draft' && (
                    <span className="flex gap-1.5">
                      <a href={draftMailto(s)} className="inline-flex items-center gap-1 rounded-md border border-softline px-2 py-1.5 text-[10px] uppercase tracking-[0.1em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
                        <Mail size={11} /> Email
                      </a>
                      <button onClick={() => markSubmissionSent(s.id)} className="rounded-md bg-charcoal px-2 py-1.5 text-[10px] uppercase tracking-[0.1em] text-warmwhite hover:bg-clay transition-colors focus-ring">
                        Mark sent
                      </button>
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="mt-4 text-xs text-charcoal/50 leading-relaxed max-w-xl">Submissions go out by email, so Clasp cannot see whether the Council received or approved them. Status here stops at "Opened in email".</p>
    </div>
  )
}

function StatusPill({ s }: { s: AcSubmission }) {
  const cls = s.status === 'Sent' ? 'bg-moss/10 text-moss' : 'bg-charcoal/8 text-charcoal/55'
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em] ${cls}`}>
      {s.status === 'Sent' ? <><Send size={9} /> Opened in email</> : 'Draft'}
    </span>
  )
}

function draftMailto(s: AcSubmission): string {
  const subject = `Council submission — ${s.type}: ${s.headline}`
  const body = [`Type: ${s.type}`, `Headline: ${s.headline}`, '', s.description, '', s.link ? `Link: ${s.link}` : '', `Date: ${s.date}`, '', '— Wren & Hollis via Clasp'].filter(Boolean).join('\n')
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
