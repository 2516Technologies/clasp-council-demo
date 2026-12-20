import { useState } from 'react'
import { Inbox as InboxIcon, Send, ChevronLeft, MailOpen, Mail } from 'lucide-react'
import { useStore } from '@/store'
import { MEMBERS } from '@/collective/data'
import type { Message } from '@/data/context'

const brand = (id: string) => MEMBERS.find((m) => m.id === id)?.brand ?? 'Wren & Hollis'

export function MessagesPage() {
  const { messages, sentMessages, replyMessage, markRead } = useStore()
  const [tab, setTab] = useState<'inbox' | 'sent'>('inbox')
  const [open, setOpen] = useState<Message | null>(null)

  const list = tab === 'inbox' ? messages : sentMessages
  const unread = messages.filter((m) => !m.read).length
  const current = open ? [...messages, ...sentMessages].find((m) => m.id === open.id) ?? open : null

  return (
    <div className="max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Messages</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">Between members</h1>
          <p className="mt-1 text-sm text-charcoal/55">{unread > 0 ? `${unread} unread` : 'All caught up'} · replies land in your CRM Today view too</p>
        </div>
        <div className="flex rounded-lg border border-softline bg-warmwhite p-1 self-start">
          {(['inbox', 'sent'] as const).map((t) => (
            <button key={t} onClick={() => { setTab(t); setOpen(null) }} className={`rounded-md px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors focus-ring ${tab === t ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}>
              {t === 'inbox' ? `Inbox (${messages.length})` : `Sent (${sentMessages.length})`}
            </button>
          ))}
        </div>
      </div>

      {current ? (
        <div className="mt-6 rounded-xl bg-warmwhite border border-softline p-6">
          <button onClick={() => setOpen(null)} className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-charcoal/50 hover:text-charcoal transition-colors focus-ring rounded-sm">
            <ChevronLeft size={13} /> {tab === 'inbox' ? 'Inbox' : 'Sent'}
          </button>
          <div className="mt-4">
            <span className="rounded-full bg-oat text-charcoal/60 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em]">{current.reason}</span>
            <h2 className="font-serif text-2xl text-charcoal mt-2">{current.subject}</h2>
            <p className="mt-1 text-sm text-charcoal/55">
              {tab === 'inbox' ? `From ${brand(current.from)}` : `To ${brand(current.to)}`} · {current.date}
              {current.metIRL && <span className="ml-2 rounded-full bg-clay/10 text-clay px-2 py-0.5 text-[10px] uppercase tracking-[0.1em]">Met IRL — {current.metIRL}</span>}
            </p>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-charcoal/80">{current.body}</p>
          {(current.thread ?? []).length > 0 && (
            <div className="mt-5 space-y-3 border-t border-softline pt-4">
              <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Thread</p>
              {(current.thread ?? []).map((t, i) => (
                <div key={i} className={`rounded-lg px-4 py-3 text-sm leading-relaxed ${t.from === 'm0' ? 'bg-oat text-charcoal ml-8' : 'bg-charcoal/5 text-charcoal/80 mr-8'}`}>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-charcoal/40 mb-1">{t.from === 'm0' ? 'You' : brand(t.from)} · {t.date}</p>
                  {t.text}
                </div>
              ))}
            </div>
          )}
          {tab === 'inbox' && (
            <form
              className="mt-5 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                const input = (e.currentTarget.elements.namedItem('reply') as HTMLInputElement)
                if (input.value.trim()) {
                  replyMessage(current.id, input.value.trim())
                  input.value = ''
                }
              }}
            >
              <input name="reply" placeholder="Reply…" className="flex-1 rounded-md border border-softline px-3 py-2 text-sm focus-ring" />
              <button type="submit" className="rounded-md bg-charcoal px-4 text-warmwhite hover:bg-clay transition-colors focus-ring" aria-label="Send reply">
                <Send size={15} strokeWidth={1.5} />
              </button>
            </form>
          )}
        </div>
      ) : (
        <div className="mt-6 rounded-xl bg-warmwhite border border-softline divide-y divide-softline overflow-hidden">
          {list.map((m) => (
            <button
              key={m.id}
              onClick={() => { setOpen(m); if (tab === 'inbox') markRead(m.id) }}
              className={`w-full text-left px-5 py-4 flex items-center gap-3 hover:bg-oat/50 transition-colors focus-ring ${!m.read && tab === 'inbox' ? 'bg-clay/5' : ''}`}
            >
              <span className="shrink-0 text-charcoal/35">{!m.read && tab === 'inbox' ? <Mail size={14} /> : <MailOpen size={14} />}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className={`text-sm truncate ${!m.read ? 'font-medium text-charcoal' : 'text-charcoal/85'}`}>{tab === 'inbox' ? brand(m.from) : brand(m.to)}</span>
                  {m.metIRL && <span className="shrink-0 rounded-full bg-clay/10 text-clay px-2 py-0.5 text-[9px] uppercase tracking-[0.1em]">Met IRL</span>}
                </span>
                <span className="block text-sm text-charcoal/60 truncate">{m.subject}</span>
              </span>
              <span className="shrink-0 text-[11px] text-charcoal/40">{m.date}</span>
            </button>
          ))}
          {list.length === 0 && (
            <div className="py-16 text-center">
              <InboxIcon size={26} strokeWidth={1.25} className="mx-auto text-charcoal/30" />
              <p className="mt-3 text-sm text-charcoal/50">Nothing here yet. Messages you send from member profiles land in Sent.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
