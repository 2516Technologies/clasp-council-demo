import { useState } from 'react'
import { X, Send, Lock, Globe, Check, Sparkles, Info, Megaphone, CalendarDays, ExternalLink } from 'lucide-react'
import { useStore } from '@/store'
import { Modal } from '@/components/ui'
import { ConnectModal } from './ConnectModal'
import type { MemberContext, Message } from '@/data/context'
import type { Member } from '@/collective/data'
import { MEMBERS } from '@/collective/data'

export { ConnectModal } from './ConnectModal'

export function AboutPanel({ member }: { member: Member }) {
  const { memberContexts, myContext } = useStore()
  const ctx: MemberContext | undefined = member.you ? myContext : memberContexts.find((c) => c.context.member === member.id)
  if (!ctx) return null
  const c = ctx.context
  const visOk = (f: { vis: string; value: string }) => f.vis !== 'Private' && !!f.value
  const incomplete = !member.you && (!c.story.value || !c.offers.value)

  return (
    <div className="space-y-5 text-sm">
      {incomplete && (
        <p className="rounded-lg bg-clay/10 border border-clay/20 px-4 py-3 text-xs text-charcoal/70">This member has not completed their profile yet — a nudge was sent with their welcome note.</p>
      )}
      {member.you && (!c.website.value || !c.toneWords.value) && (
        <p className="rounded-lg bg-oat border border-softline px-4 py-3 text-xs text-charcoal/70 inline-flex items-center gap-2">
          <Info size={12} className="text-clay" /> Complete your profile — add your website and tone words in Brand context.
        </p>
      )}

      {visOk(c.story) && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Story</p>
          <p className="mt-1.5 leading-relaxed text-charcoal/80">{c.story.value}</p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        {visOk(c.founded) && <Fact label="Founded" value={c.founded.value} />}
        {visOk(c.city) && <Fact label="City" value={c.city.value} />}
        {visOk(c.categories) && <Fact label="Categories" value={c.categories.value} />}
        {c.production.vis !== 'Private' && <Fact label="Production" value={c.production.value} />}
        {visOk(c.contactMethod as never) && <Fact label="Preferred contact" value={c.contactMethod.value} />}
        <Fact label="Response time" value={c.responseTime} />
      </div>

      <div>
        <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">What I need help with</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {c.needs.value ? c.needs.value.split(',').map((t) => <NeedTag key={t} label={t.trim()} />) : <p className="text-charcoal/50">Not shared yet.</p>}
        </div>
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">What I can offer others</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {c.offers.value ? c.offers.value.split(',').map((t) => <OfferTag key={t} label={t.trim()} />) : <p className="text-charcoal/50">Not shared yet.</p>}
        </div>
      </div>

      {visOk(c.tools) && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Tools used</p>
          <p className="mt-1 text-charcoal/80">{c.tools.value}</p>
        </div>
      )}
      {visOk(c.currentCollection) && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Current collection</p>
          <p className="mt-1 text-charcoal/80">{c.currentCollection.value}</p>
        </div>
      )}

      <div>
        <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Who to contact for what</p>
        <ul className="mt-2 space-y-1">
          {c.contactRows.filter((r) => r.name || r.email).map((r) => (
            <li key={r.id} className="text-charcoal/75">{r.role} — {r.name || c.contactName.value || member.brand}{showEmailFor(ctx) && r.email ? ` · ${r.email}` : ''}</li>
          ))}
        </ul>
      </div>
      {c.goal.vis !== 'Private' && c.goal.value && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Goals this year</p>
          <p className="mt-1 text-charcoal/80">{c.goal.value}</p>
        </div>
      )}

      {c.whatsNew.filter((e) => e.vis !== 'Private').length > 0 && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50 inline-flex items-center gap-1.5"><Megaphone size={11} /> What's new</p>
          <ul className="mt-2 space-y-2.5">
            {c.whatsNew.filter((e) => e.vis !== 'Private').map((e) => (
              <li key={e.id} className="border-l-2 border-hairline pl-3">
                <p className="text-charcoal/85">
                  {e.title}
                  <span className="ml-2 rounded-full bg-charcoal/8 text-charcoal/55 px-2 py-0.5 text-[9px] uppercase tracking-[0.1em]">{e.type}</span>
                </p>
                <p className="text-xs text-charcoal/60 leading-relaxed mt-0.5">{e.description}</p>
                <p className="text-[10px] uppercase tracking-[0.1em] text-charcoal/40 mt-0.5">{e.date}{e.link ? ' · ' : ''}{e.link && <span className="inline-flex items-center gap-0.5 text-clay normal-case tracking-normal">{e.link} <ExternalLink size={9} /></span>}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {c.marketEntries.filter((e) => e.vis !== 'Private').length > 0 && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50 inline-flex items-center gap-1.5"><CalendarDays size={11} /> Market week and trunk shows</p>
          <ul className="mt-2 space-y-2.5">
            {c.marketEntries.filter((e) => e.vis !== 'Private').map((e) => (
              <li key={e.id} className="border-l-2 border-hairline pl-3">
                <p className="text-charcoal/85">
                  {e.event}
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-[9px] uppercase tracking-[0.1em] ${e.appointmentsOpen ? 'bg-moss/10 text-moss' : 'bg-charcoal/8 text-charcoal/55'}`}>{e.appointmentsOpen ? 'Appointments open' : 'Appointments closed'}</span>
                </p>
                <p className="text-xs text-charcoal/60 leading-relaxed mt-0.5">{e.dates} · {e.city} · {e.location}</p>
                {e.bookingLink && <p className="text-[10px] text-clay mt-0.5">Book: {e.bookingLink}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function showEmailFor(ctx: MemberContext) {
  return ctx.rules.showEmail
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">{label}</p>
      <p className="mt-0.5 text-charcoal/80">{value}</p>
    </div>
  )
}

function NeedTag({ label }: { label: string }) {
  return <span className="rounded-full bg-clay/10 text-clay px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em]">{label}</span>
}

function OfferTag({ label }: { label: string }) {
  return <span className="rounded-full bg-moss/10 text-moss px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em]">{label}</span>
}

export function ContactModal({ member, rules, onClose }: { member: Member; rules: { confirmedOnly: boolean; showEmail: boolean; email?: string }; onClose: () => void }) {
  const { sendMessage, relationships, myContext } = useStore()
  const [reason, setReason] = useState<Message['reason']>('Collab')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [metIRL, setMetIRL] = useState(false)
  const [where, setWhere] = useState('')
  const [sent, setSent] = useState(false)

  const connected = relationships.some((r) => r.status === 'Confirmed' && ((r.a === 'm0' && r.b === member.id) || (r.b === 'm0' && r.a === member.id)))
  const blocked = rules.confirmedOnly && !connected
  const email = rules.showEmail ? rules.email ?? MEMBERS.find((m) => m.id === member.id && false)?.brand : undefined

  if (blocked && !sent) {
    return (
      <Modal open onClose={onClose} label={`Contact ${member.brand}`}>
        <div className="p-6 sm:p-8 text-center">
          <Lock size={26} strokeWidth={1.25} className="mx-auto text-charcoal/40" />
          <h2 className="font-serif text-2xl text-charcoal mt-4">A quiet door</h2>
          <p className="mt-2 text-sm text-charcoal/65 leading-relaxed">{member.brand} only accepts messages from confirmed connections. Send a Connect request first — they usually confirm within a day or two.</p>
          <ConnectFirst brand={member} />
          <button onClick={onClose} className="mt-3 w-full rounded-md border border-softline px-5 py-2.5 text-[12px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">Not now</button>
        </div>
      </Modal>
    )
  }

  return (
    <Modal open onClose={onClose} label={`Contact ${member.brand}`}>
      <div className="p-6 sm:p-8">
        {sent ? (
          <div className="text-center py-6">
            <Check size={26} strokeWidth={1.25} className="mx-auto text-moss" />
            <h2 className="font-serif text-2xl text-charcoal mt-4">Message sent</h2>
            <p className="mt-2 text-sm text-charcoal/65 leading-relaxed">Your note to {member.brand} is in your Sent folder{metIRL ? ' and tagged as Met IRL — it will show in your CRM timeline.' : ''}.</p>
            <button onClick={onClose} className="mt-5 w-full max-w-xs rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">Done</button>
          </div>
        ) : (
          <>
            <h2 className="font-serif text-2xl text-charcoal">Contact {member.brand}</h2>
            {email && <p className="mt-1 text-xs text-charcoal/55">They share their email: <span className="text-clay">{email}</span></p>}
            <form
              className="mt-5 space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                sendMessage({ from: 'm0', to: member.id, reason, subject, body, metIRL: metIRL ? where || 'in person' : undefined })
                setSent(true)
              }}
            >
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Reason</span>
                <select value={reason} onChange={(e) => setReason(e.target.value as Message['reason'])} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring">
                  {['Collab', 'Wholesale', 'Referral or intro', 'Question', 'Other'].map((r) => <option key={r}>{r}</option>)}
                </select>
              </label>
              <input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
              <textarea required rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder={`Hi ${member.brand.split(' ')[0]} —`} className="w-full rounded-md border border-softline px-3 py-2.5 text-sm resize-none focus-ring" />
              <div className="rounded-lg border border-softline bg-oat/40 p-3.5">
                <label className="flex items-center gap-2.5">
                  <input type="checkbox" checked={metIRL} onChange={(e) => setMetIRL(e.target.checked)} className="w-4 h-4 accent-clay" />
                  <span className="text-sm text-charcoal/75">Tag as Met IRL</span>
                </label>
                {metIRL && <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder="Where we met — e.g. Aperitifs and AI" className="mt-2.5 w-full rounded-md border border-softline px-3 py-2 text-sm focus-ring" />}
                {metIRL && <p className="mt-2 text-[11px] text-charcoal/50">Creates or updates a contact in your CRM with source "Met IRL".</p>}
              </div>
              <button type="submit" className="w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">Send message</button>
              <p className="text-[11px] text-charcoal/45">Mock message — nothing is really sent. Your rules: preferred method {myContext.context.contactMethod.value}.</p>
            </form>
          </>
        )}
      </div>
    </Modal>
  )
}

function ConnectFirst({ brand }: { brand: Member }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)} className="mt-5 w-full max-w-xs rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
        Send a Connect request
      </button>
      {open && <ConnectModal member={brand} onClose={() => setOpen(false)} />}
    </>
  )
}
