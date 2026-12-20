import { useEffect, useRef, useState } from 'react'
import { Mic, Send, Sparkles, Type, Volume2 } from 'lucide-react'
import { MEMBERS, RELATIONSHIPS } from '@/collective/data'
import { PageHeading } from '@/council/parts'

const CHIPS = [
  'Which members are seeking retailers in New York?',
  'Who are our most connected members?',
  'Which members are open to press?',
  'How many member site visits did we get last month?',
]

type AnswerKind = 'nyRetailers' | 'connected' | 'press' | 'visits'
const CHIP_KINDS: Record<string, AnswerKind> = {
  [CHIPS[0]]: 'nyRetailers',
  [CHIPS[1]]: 'connected',
  [CHIPS[2]]: 'press',
  [CHIPS[3]]: 'visits',
}

export function CouncilAskData() {
  const [mode, setMode] = useState<'text' | 'voice'>('text')
  const [input, setInput] = useState('')
  const [listening, setListening] = useState(false)
  const [thinking, setThinking] = useState(false)
  const [answer, setAnswer] = useState<{ q: string; kind: AnswerKind | 'preview' } | null>(null)
  const timer = useRef<number | null>(null)

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])

  const ask = (q: string) => {
    const question = q.trim()
    if (!question || thinking) return
    setListening(false)
    setThinking(true)
    setAnswer(null)
    timer.current = window.setTimeout(() => {
      setThinking(false)
      setAnswer({ q: question, kind: CHIP_KINDS[question] ?? 'preview' })
    }, 1200)
  }

  const useMic = () => {
    if (listening) { setListening(false); if (timer.current) window.clearTimeout(timer.current); return }
    setListening(true)
    setInput('')
    timer.current = window.setTimeout(() => {
      setListening(false)
      setInput(CHIPS[Math.floor(Math.random() * CHIPS.length)])
    }, 2200)
  }

  return (
    <div>
      <PageHeading eyebrow="Ask my Data" title="Answers, not spreadsheets" description="A playful way to explore the network." badge="addon" />

      <section className="mt-8 overflow-hidden rounded-2xl border border-plum/40 bg-gradient-to-br from-plum-tint via-warmwhite to-warmwhite p-7 sm:p-10">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-plum/15 text-plum"><Sparkles size={22} strokeWidth={1.5} /></span>
        <h2 className="mt-4 font-serif text-3xl text-charcoal">Ask my Data</h2>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-charcoal/70">Ask questions about your members, events and traffic in plain English. Works with Claude by text or voice.</p>
        <p className="mt-3 text-sm text-plum">Think of it as a data analyst who never sleeps.</p>
      </section>

      <section className="mt-6 rounded-2xl border border-softline bg-warmwhite p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-lg border border-softline bg-white p-1" role="tablist" aria-label="Input mode">
            <button onClick={() => setMode('text')} role="tab" aria-selected={mode === 'text'} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] transition-colors focus-ring ${mode === 'text' ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}><Type size={12} /> Text</button>
            <button onClick={() => setMode('voice')} role="tab" aria-selected={mode === 'voice'} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] transition-colors focus-ring ${mode === 'voice' ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}><Volume2 size={12} /> Voice</button>
          </div>
          <p className="text-xs text-charcoal/45">{mode === 'voice' ? 'Voice mode: tap the mic and speak. Demo only.' : 'Text mode: type a question or pick a suggestion.'}</p>
        </div>

        {listening ? (
          <div className="mt-4 flex items-center gap-4 rounded-xl border border-plum/50 bg-plum-tint px-5 py-6">
            <div className="flex h-10 items-end gap-1" aria-hidden>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <span key={i} className="w-1.5 rounded-full bg-plum animate-pulse" style={{ height: `${8 + ((i * 7) % 26)}px`, animationDelay: `${i * 110}ms`, animationDuration: '700ms' }} />
              ))}
            </div>
            <p className="text-sm font-medium text-charcoal">Listening…</p>
          </div>
        ) : (
          <div className="mt-4 flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input) } }}
              rows={2}
              placeholder={mode === 'voice' ? 'Tap the mic, or type your question' : 'Ask about members, events or traffic…'}
              className={`min-h-[64px] flex-1 resize-none rounded-xl border px-4 py-3 text-[15px] leading-relaxed text-charcoal placeholder:text-charcoal/40 focus-ring ${mode === 'voice' ? 'border-plum/50 bg-plum-tint' : 'border-softline bg-white'}`}
            />
            <button onClick={useMic} aria-label="Voice input (demo)" className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-colors focus-ring ${listening ? 'border-plum bg-plum-sel text-plum' : 'border-softline bg-white text-charcoal/60 hover:border-plum/60 hover:text-plum'}`}>
              <Mic size={18} strokeWidth={1.5} />
            </button>
            <button onClick={() => ask(input)} disabled={!input.trim() || thinking} className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-charcoal px-4 text-[11px] uppercase tracking-[0.14em] text-warmwhite transition-colors hover:bg-clay disabled:cursor-not-allowed disabled:opacity-35 focus-ring">
              <Send size={13} /> Send
            </button>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {CHIPS.map((c) => (
            <button key={c} onClick={() => { setInput(c); ask(c) }} className="rounded-full border border-softline bg-white px-3.5 py-2 text-[13px] text-charcoal/70 transition-colors hover:border-plum/60 hover:text-charcoal focus-ring">
              {c}
            </button>
          ))}
        </div>

        {thinking && (
          <div className="mt-6 flex items-center gap-2 text-sm text-charcoal/55" aria-live="polite">
            <Sparkles size={14} className="animate-pulse text-plum" /> Thinking…
          </div>
        )}

        {answer && !thinking && (
          <article className="mt-6 rounded-xl border border-softline bg-white p-5 sm:p-6" aria-live="polite">
            <p className="text-[11px] uppercase tracking-[0.12em] text-charcoal/45">You asked</p>
            <p className="mt-1 text-sm font-medium text-charcoal">{answer.q}</p>
            <AnswerCard kind={answer.kind} />
            <p className="mt-4 text-[11px] text-charcoal/40">Demo answer from sample data. Nothing here is live.</p>
          </article>
        )}
      </section>
    </div>
  )
}

function AnswerCard({ kind }: { kind: AnswerKind | 'preview' }) {
  if (kind === 'preview') {
    return <p className="mt-4 rounded-lg bg-oat/60 px-4 py-3 text-sm leading-relaxed text-charcoal/75">Good question. This preview answers the suggested questions below with sample data. The full add-on opens up any question about members, events and traffic.</p>
  }
  if (kind === 'nyRetailers') {
    const ny = MEMBERS.filter((m) => m.seekingRetailers && m.city.includes('NY'))
    return (
      <div className="mt-4">
        <p className="text-sm leading-relaxed text-charcoal/75">{ny.length} member{ny.length === 1 ? '' : 's'} are seeking retailers in New York right now.</p>
        <ul className="mt-3 divide-y divide-softline rounded-lg border border-softline">
          {ny.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
              <span className="font-medium text-charcoal">{m.brand}</span>
              <span className="text-xs text-charcoal/50">{m.category} · {m.city}</span>
            </li>
          ))}
        </ul>
      </div>
    )
  }
  if (kind === 'connected') {
    const degree = new Map<string, number>()
    RELATIONSHIPS.forEach((r) => {
      degree.set(r.a, (degree.get(r.a) ?? 0) + 1)
      degree.set(r.b, (degree.get(r.b) ?? 0) + 1)
    })
    const top = MEMBERS.map((m) => ({ m, n: degree.get(m.id) ?? 0 })).sort((x, y) => y.n - x.n).slice(0, 5)
    const max = top[0]?.n || 1
    return (
      <div className="mt-4">
        <p className="text-sm leading-relaxed text-charcoal/75">Our five most connected members, by confirmed and pending relationships:</p>
        <div className="mt-3 space-y-2">
          {top.map(({ m, n }) => (
            <div key={m.id} className="flex items-center gap-3">
              <span className="w-40 shrink-0 truncate text-sm text-charcoal">{m.brand}</span>
              <span className="h-3 flex-1 overflow-hidden rounded-full bg-oat"><span className="block h-full rounded-full bg-clay/70" style={{ width: `${(n / max) * 100}%` }} /></span>
              <span className="w-8 text-right text-xs tabular-nums text-charcoal/55">{n}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }
  if (kind === 'press') {
    const press = MEMBERS.filter((m) => m.openToPress)
    return (
      <div className="mt-4">
        <p className="text-sm leading-relaxed text-charcoal/75">{press.length} member{press.length === 1 ? '' : 's'} are open to press coverage. A few standouts:</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {press.slice(0, 8).map((m) => <span key={m.id} className="rounded-full bg-moss/10 px-3 py-1 text-[11px] uppercase tracking-[0.08em] text-moss">{m.brand}</span>)}
          {press.length > 8 && <span className="rounded-full border border-softline px-3 py-1 text-[11px] text-charcoal/55">+{press.length - 8} more</span>}
        </div>
      </div>
    )
  }
  return (
    <div className="mt-4">
      <p className="text-sm leading-relaxed text-charcoal/75">Member sites had <b>12,480 visits</b> last month, up from 10,900 the month before. That is <b>1,860 platform actions</b> and about 415 visits per business day.</p>
      <div className="mt-3 flex h-20 items-end gap-2">
        {[38, 44, 41, 52, 49, 61, 58, 66].map((h, i) => <span key={i} className="flex-1 rounded-t bg-clay/70" style={{ height: `${h}%` }} />)}
      </div>
      <p className="mt-1 text-[11px] text-charcoal/45">Weekly visits, last two months</p>
    </div>
  )
}
