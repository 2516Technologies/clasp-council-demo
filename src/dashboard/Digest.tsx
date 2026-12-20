import { Sparkles, Check, Users2 } from 'lucide-react'
import { useState } from 'react'
import type { Analytics } from './analytics'
import { useStore } from '@/store'
import { money } from '@/components/ui'
import { getSummary as webSummary } from '@/data/websiteAdapter'
import { getSummary as replitSummary } from '@/data/analyticsAdapter'
import { getSources } from '@/data/websiteAdapter'
import { SubmitToAcButton } from '@/collective/AcSubmission'

export function Digest({ a }: { a: Analytics }) {
  const [done, setDone] = useState<string[]>([])
  const { digestLines, myContext } = useStore()
  const f = a.crmFacts
  const goalLine =
    myContext.context.goal.value === 'Grow wholesale' || myContext.context.priorities.value.includes('wholesale')
      ? `You said growing wholesale is a priority. ${f.wholesaleDue} wholesale buyers are due to reorder — ${money(f.wholesaleDueValue)} in reopenable orders.`
      : null
  const lines = [
    'Your leather tote outsold canvas bags 2 to 1.',
    'Etsy had the highest fees this week.',
    `Visitors are up ${Math.max(0, webSummary('wren-hollis', { days: 7, label: '7 days' }).trend.visitors)}% this week.`,
    `${getSources('wren-hollis', { days: 7, label: '7 days' })[0].source} sent the most traffic.`,
    `Your error rate is ${replitSummary({ days: 7, label: '7 days' }).errorRate}%.`,
    `You have ${a.newLeads} new wholesale inquiries. Follow up with Maren at Hartwell Shop.`,
    goalLine ?? `${f.wholesaleDue} wholesale buyers are due to reorder — ${money(f.wholesaleDueValue)} in reopenable orders.`,
    f.evConverted > 0 && f.igConverted / Math.max(f.evConverted, 1) >= 2
      ? `Instagram leads are converting at twice the rate of event leads (${f.igConverted} of ${f.instagramLeads} vs ${f.evConverted} of ${f.eventLeads}).`
      : `Instagram and event leads are converting at a similar rate — worth testing a studio-tour reel.`,
  ]
  const actions = [
    'Draft follow-up to Maren at Hartwell Shop',
    'Review Etsy fee settings before the spring batch',
    'Send reorder reminders to wholesale accounts',
  ]

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl text-charcoal">Week of Nov 23</h1>
      <p className="mt-1 text-sm text-charcoal/55">Your studio, summarized</p>
      <div className="mt-8 rounded-xl bg-warmwhite border border-softline p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-clay">
            <Sparkles size={16} strokeWidth={1.5} />
            <p className="text-[11px] uppercase tracking-[0.16em]">This week at Wren &amp; Hollis</p>
          </div>
          <SubmitToAcButton prefill={{ type: 'Press release', headline: 'Wren & Hollis — week of Nov 23', description: `Highlights from this week's digest for the Ac round-up: ${lines[0]}`, link: '' }} />
        </div>
        <div className="mt-5 space-y-3">
          {lines.map((l, i) => (
            <p key={i} className="font-serif text-lg leading-relaxed text-charcoal">
              {l}
            </p>
          ))}
        </div>
        {digestLines.length > 0 && (
          <div className="mt-6 rounded-lg bg-oat/70 border border-softline p-4">
            <p className="text-[11px] uppercase tracking-[0.14em] text-clay inline-flex items-center gap-1.5">
              <Users2 size={12} /> From the Council
            </p>
            <ul className="mt-2 space-y-1.5">
              {digestLines.map((d) => (
                <li key={d.id} className="text-sm text-charcoal/75 leading-relaxed">
                  · {d.text}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-7 grid sm:grid-cols-3 gap-3">
          {actions.map((act, i) => (
            <button
              key={act}
              onClick={() => setDone((d) => (d.includes(act) ? d.filter((x) => x !== act) : [...d, act]))}
              className={`rounded-lg border px-4 py-3 text-left text-xs leading-snug transition-colors focus-ring ${
                done.includes(act) ? 'border-moss bg-moss/10 text-moss' : 'border-softline text-charcoal/70 hover:border-clay hover:text-clay'
              }`}
            >
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] mb-1 opacity-70">
                {done.includes(act) && <Check size={10} />}
                Action {i + 1}
              </span>
              {done.includes(act) ? 'Done — nice work' : act}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
