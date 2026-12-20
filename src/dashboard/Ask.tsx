import { useEffect, useRef, useState } from 'react'
import { Send, MessageSquareText } from 'lucide-react'
import { SUGGESTED_QUESTIONS } from '@/data/seed'
import { useStore } from '@/store'
import type { Analytics } from './analytics'
import { money } from '@/components/ui'
import * as wa from '@/data/websiteAdapter'
import * as aa from '@/data/analyticsAdapter'

const ANALYTICS_QUESTIONS = [
  'Which pages get the most traffic?',
  'Where do my visitors come from?',
  'How many signups came from the event?',
  'How does mobile convert versus desktop?',
]

const MOBILE_QUESTIONS = [
  'Which batch sold best?',
  "What's my margin by channel?",
  'Which leads should I follow up with?',
]

type Msg = { from: 'you' | 'wren'; text: string }

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = (e: MediaQueryListEvent) => setMobile(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return mobile
}

export function Ask({ a }: { a: Analytics }) {
  const { myContext } = useStore()
  const glossary = myContext.context.glossary
  const defOf = (term: string) => glossary.find((g) => g.term.toLowerCase() === term.toLowerCase())?.definition
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const isMobile = useIsMobile()

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, typing])

  const answer = (q: string): string => {
    const q2 = q.toLowerCase()
    if (q2.includes('batch') || q2.includes('sold best') || q2.includes('best')) {
      const t = a.topProducts[0]
      return `${t.name} led the last 12 weeks — ${t.units} units, ${money(t.revenue)} in revenue. The tote outsold the weekender roughly 2 to 1. If you are planning the spring batch, keep the tote in heavier leather and consider a lighter version at a lower price point.`
    }
    if (q2.includes('margin') || q2.includes('channel')) {
      const best = [...a.channelStats].sort((x, y) => y.margin - x.margin)[0]
      const etsy = a.channelStats.find((c) => c.channel === 'Etsy')!
      return `Margins by channel: In person is best at ${Math.round(best.margin * 100)}% net (2% fees), then Website at 97%, Shopify at 96%. Etsy is the weakest at 91% after its 9% fee — it still brings ${money(etsy.revenue)} in revenue, but ${money(etsy.fees)} of that goes to fees.`
    }
    if (q2.includes('top customers') || q2.includes('customer')) {
      const vipDef = defOf('VIP') ?? '$500+ lifetime'
      const repeatDef = defOf('Repeat buyer') ?? '2 or more orders in 12 months'
      const vips = a.contacts.filter((c) => c.status === 'Customer' && c.value >= 500)
      const repeatBuyers = a.contacts.filter((c) => c.status === 'Customer' && c.retail && c.retail.orders.length >= 2).length
      return `Repeat buyers (${repeatDef}) are ${repeatBuyers} of your ${a.contacts.filter((c) => c.status === 'Customer').length} customers — 34% against a community median of 29%. VIPs (${vipDef}) number ${vips.length}: ${vips.slice(0, 3).map((l) => `${l.name} (${money(l.value)})`).join(', ')}. A handwritten note or early access to the spring batch would land well with any of them.`
    }
    if (q2.includes('lead') || q2.includes('follow')) {
      const whDef = defOf('Wholesale') ?? 'orders of 6+ units'
      const fresh = a.contacts.filter((c) => c.status === 'New' && c.type === 'Wholesale')
      return `You have ${fresh.length} new wholesale inquiries (${whDef} territory) worth ${money(fresh.reduce((s, l) => s + l.value, 0))} combined. Start with Maren Voss at Hartwell Shop — she inquired Nov 24 and stocks brands like yours. Anouk de Vries and Yuki Mori are also waiting.`
    }
    if (q2.includes('month') || q2.includes('compare') || q2.includes('last')) {
      const d = a.revenueThisMonth - a.revenueLastMonth
      return `This month is ${money(a.revenueThisMonth)} versus ${money(a.revenueLastMonth)} last month — ${d >= 0 ? 'up' : 'down'} ${money(Math.abs(d))} (${Math.round((Math.abs(d) / a.revenueLastMonth) * 100)}%). The lift tracks with holiday gifting: leather bags are pulling the increase while smaller goods hold steady.`
    }
    if (q2.includes('pages') || q2.includes('traffic')) {
      const pages = wa.getTopPages('wren-hollis', { days: 30, label: '30 days' })
      return `Your three busiest pages this month are ${pages.slice(0, 3).map((p) => `${p.path} (${p.views.toLocaleString()} views)`).join(', ')}. The leather tote page is your best shop window — most visitors there go on to view a second product.`
    }
    if (q2.includes('where') || q2.includes('come from') || q2.includes('sources')) {
      const sources = wa.getSources('wren-hollis', { days: 30, label: '30 days' })
      return `Instagram leads your traffic at ${sources[0].pct}% of visits, then Search at ${sources[1].pct}% and Direct at ${sources[2].pct}%. Email is smaller (${sources[3].pct}%) but converts better — worth sending more.`
    }
    if (q2.includes('signups') || q2.includes('event')) {
      const ra = aa.getFunnel({ days: 30, label: '30 days' })
      const s = aa.getSummary({ days: 30, label: '30 days' })
      return `The app counted ${s.signups.toLocaleString()} signups in the last 30 days, and the biggest spike came the week after Aperitifs and AI. Of everyone who visited, ${ra[4].pctOfFirst}% made it all the way to joining a group order.`
    }
    if (q2.includes('mobile') || q2.includes('desktop') || q2.includes('device')) {
      const d = wa.getDevices('wren-hollis', { days: 30, label: '30 days' })
      return `Mobile is ${d.mobile}% of your traffic but converts at roughly half the desktop rate — 1.7% versus 3.4%. Simplifying checkout on phones is your single biggest quick win.`
    }
    return `Here is what I can see in the seeded numbers: ${money(a.revenueThisMonth)} this month across ${a.orderCount} orders, ${a.newLeads} new leads, and In person holding the best margin at 98%. Try one of the suggested questions for a deeper answer.`
  }

  const send = (q: string) => {
    if (!q.trim() || typing) return
    setMsgs((m) => [...m, { from: 'you', text: q }])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMsgs((m) => [...m, { from: 'wren', text: answer(q) }])
    }, 1100)
  }

  const clear = () => {
    setMsgs([])
    setTyping(false)
    setInput('')
  }

  const header = (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">Ask your numbers</h1>
        <p className="mt-1 text-sm text-charcoal/55">Answers drawn from your seeded sales and CRM data</p>
      </div>
      {msgs.length > 0 && (
        <button onClick={clear} className="shrink-0 mt-2 text-xs text-grey2 underline underline-offset-2 hover:text-ink transition-colors duration-150 focus-ring">
          Clear conversation
        </button>
      )}
    </div>
  )

  const messages = (
    <>
      {msgs.map((m, i) => (
        <div key={i} className={`flex ${m.from === 'you' ? 'justify-end' : 'justify-start'}`}>
          <div
            className={`px-4 py-3 leading-relaxed break-words ${isMobile ? 'text-[15px]' : 'text-sm'} ${
              m.from === 'you'
                ? 'max-w-[85%] bg-charcoal text-warmwhite'
                : 'max-w-full w-fit bg-oat text-charcoal'
            }`}
          >
            {m.text}
          </div>
        </div>
      ))}
      {typing && (
        <div className="flex justify-start">
          <div className="bg-oat px-4 py-3 flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="w-1.5 h-1.5 rounded-full bg-charcoal/40 animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
            ))}
          </div>
        </div>
      )}
      <div ref={endRef} />
    </>
  )

  if (isMobile) {
    return (
      <div className="flex flex-col" style={{ height: 'calc(100dvh - 230px)', minHeight: 380 }}>
        {header}

        <div className="flex-1 min-h-0 overflow-y-auto mt-4 px-4 -mx-5 pb-44 space-y-4">
          {msgs.length === 0 && !typing ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <MessageSquareText size={28} strokeWidth={1.25} className="text-hairline" />
              <p className="mt-3 text-sm text-charcoal/55 max-w-[260px] leading-relaxed">Ask a question about your sales, margins, or customers.</p>
              <p className="mt-6 text-[11px] uppercase tracking-[0.08em] text-grey3">Try asking</p>
              <ul className="mt-2 space-y-2">
                {MOBILE_QUESTIONS.map((q) => (
                  <li key={q}>
                    <button onClick={() => send(q)} className="text-[15px] text-ink underline underline-offset-4 decoration-hairline hover:decoration-clay transition-colors duration-150 focus-ring">
                      {q}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            messages
          )}
        </div>

        <div
          className="fixed inset-x-0 z-30 bg-white border-t border-hairline"
          style={{ bottom: 'calc(56px + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="overflow-x-auto">
            <div className="flex gap-2 w-max px-4 pt-2.5 pb-1">
              {MOBILE_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="shrink-0 whitespace-nowrap border border-inputline bg-white px-3 py-1.5 text-xs text-charcoal/70 hover:border-ink hover:text-ink transition-colors duration-150 focus-ring"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
          <form
            className="flex gap-2 px-4 py-2.5"
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your numbers…"
              className="flex-1 min-w-0 border border-inputline bg-white px-4 text-[15px] text-charcoal placeholder:text-charcoal/40 focus-ring"
              style={{ height: 44 }}
            />
            <button
              type="submit"
              className="bg-charcoal text-warmwhite px-4 flex items-center justify-center hover:bg-[#333333] transition-colors duration-150 focus-ring"
              style={{ height: 44, minWidth: 44 }}
              aria-label="Send"
            >
              <Send size={16} strokeWidth={1.5} />
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl flex flex-col" style={{ height: 'calc(100dvh - 130px)', minHeight: 480 }}>
      {header}

      <div className="mt-6 flex-1 overflow-y-auto rounded-xl bg-warmwhite border border-softline p-5 space-y-4">
        {msgs.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <MessageSquareText size={28} strokeWidth={1.25} className="text-softline" />
            <p className="mt-3 text-sm text-charcoal/55 max-w-xs leading-relaxed">Ask a question about your sales, margins, or customers. Or start with one of these:</p>
          </div>
        )}
        {messages}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {ANALYTICS_QUESTIONS.map((q) => (
          <button key={q} onClick={() => send(q)} className="rounded-full border border-softline bg-warmwhite px-3.5 py-1.5 text-xs text-charcoal/70 transition-colors hover:border-clay hover:text-clay focus-ring">
            {q}
          </button>
        ))}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button key={q} onClick={() => send(q)} className="rounded-full border border-softline bg-warmwhite px-3.5 py-1.5 text-xs text-charcoal/70 transition-colors hover:border-clay hover:text-clay focus-ring">
            {q}
          </button>
        ))}
      </div>

      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your numbers…"
          className="flex-1 rounded-md border border-softline bg-warmwhite px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/40 focus-ring"
        />
        <button type="submit" className="rounded-md bg-charcoal px-4 text-warmwhite transition-colors hover:bg-clay focus-ring" aria-label="Send">
          <Send size={16} strokeWidth={1.5} />
        </button>
      </form>
    </div>
  )
}
