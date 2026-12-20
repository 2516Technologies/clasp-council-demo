import { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { Skeleton } from '@/components/ui'
import type { DateRange } from '@/data/websiteAdapter'
import * as aa from '@/data/analyticsAdapter'

const RANGES: DateRange[] = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
]

export function ReplitAnalytics() {
  const [range, setRange] = useState<DateRange>(RANGES[1])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const t = setTimeout(() => setLoading(false), 500)
    return () => clearTimeout(t)
  }, [range])

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Replit analytics</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">Your app, on Replit</h1>
          <p className="mt-1 text-sm text-charcoal/55">Traffic, signups and health for the platform app itself.</p>
        </div>
        <span className="rounded-full bg-clay/10 text-clay px-3 py-1 text-[10px] uppercase tracking-[0.14em]">Demo data</span>
      </div>

      <div className="mt-6 flex rounded-lg border border-softline bg-warmwhite p-1 w-fit">
        {RANGES.map((r) => (
          <button key={r.days} onClick={() => setRange(r)} className={`rounded-md px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] transition-colors focus-ring ${range.days === r.days ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}>
            {r.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-8 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : (
        <Report range={range} />
      )}
    </div>
  )
}

function Report({ range }: { range: DateRange }) {
  const s = aa.getSummary(range)
  const traffic = aa.getTraffic(range)
  const pages = aa.getTopPages(range)
  const funnel = aa.getFunnel(range)
  const features = aa.getFeatureUsage(range)
  const reliability = aa.getReliability(range)
  const resources = aa.getResourceUsage(range)
  const insights = aa.getInsights(range)
  const maxFeat = Math.max(...features.map((f) => f.uses), 1)

  const cards = [
    { label: 'Visitors', value: s.visitors.toLocaleString(), trend: s.trend.visitors },
    { label: 'Signups', value: s.signups.toLocaleString(), trend: s.trend.signups },
    { label: 'Active members', value: s.activeMembers.toLocaleString(), trend: s.trend.activeMembers },
    { label: 'API requests', value: s.apiRequests.toLocaleString(), trend: s.trend.apiRequests },
    { label: 'Error rate', value: `${s.errorRate}%`, trend: s.trend.errorRate },
    { label: 'Avg response', value: `${s.avgResponseMs}ms`, trend: s.trend.avgResponseMs },
  ]

  return (
    <div className="mt-8 space-y-6">
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl bg-warmwhite border border-softline p-4">
            <p className="text-[10px] uppercase tracking-[0.12em] text-charcoal/50">{c.label}</p>
            <p className="mt-1.5 font-serif text-2xl text-charcoal">{c.value}</p>
            <span className={`mt-1 inline-flex items-center gap-1 text-[11px] ${c.trend >= 0 ? 'text-moss' : 'text-clay'}`}>
              {c.trend >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {Math.abs(c.trend)}% vs prev
            </span>
          </div>
        ))}
      </section>

      <section className="rounded-xl bg-warmwhite border border-softline p-6">
        <h2 className="text-sm font-medium text-charcoal">Daily visitors and signups</h2>
        <div className="mt-5 flex items-end gap-[3px] h-44">
          {traffic.map((r) => (
            <div key={r.date} className="flex-1 flex flex-col justify-end gap-px group" title={`${r.date}: ${r.visitors} visitors · ${r.signups ?? 0} signups`}>
              <div className="w-full rounded-t-sm bg-charcoal group-hover:bg-charcoal/80 transition-colors" style={{ height: `${((r.signups ?? 0) / 40) * 30}%` }} />
              <div className="w-full rounded-t-sm bg-moss/60 group-hover:bg-moss transition-colors" style={{ height: `${(r.visitors / 260) * 70}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-4 text-[10px] uppercase tracking-[0.1em] text-charcoal/50">
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-moss/60" /> Visitors</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-charcoal" /> Signups</span>
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-warmwhite border border-softline p-6 overflow-x-auto">
          <h2 className="text-sm font-medium text-charcoal mb-4">Top pages</h2>
          <table className="w-full min-w-[420px] text-sm">
            <thead>
              <tr className="border-b border-softline text-left text-[10px] uppercase tracking-[0.12em] text-charcoal/45">
                <th className="py-2 font-normal">Path</th><th className="py-2 font-normal">Views</th><th className="py-2 font-normal">Avg time</th><th className="py-2 font-normal">Bounce</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-softline">
              {pages.map((p) => (
                <tr key={p.path} className="hover:bg-oat/50 transition-colors">
                  <td className="py-2.5 text-charcoal font-mono text-xs">{p.path}</td>
                  <td className="py-2.5 text-charcoal/70">{p.views.toLocaleString()}</td>
                  <td className="py-2.5 text-charcoal/70">{Math.floor(p.avgTimeSec / 60)}:{String(p.avgTimeSec % 60).padStart(2, '0')}</td>
                  <td className="py-2.5 text-charcoal/70">{p.exitRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl bg-warmwhite border border-softline p-6">
          <h2 className="text-sm font-medium text-charcoal mb-4">Signups funnel</h2>
          <div className="space-y-2.5">
            {funnel.map((f) => (
              <div key={f.label} className="flex items-center gap-3">
                <span className="w-32 shrink-0 text-xs text-charcoal/70">{f.label}</span>
                <div className="flex-1 h-6 rounded-md bg-oat overflow-hidden">
                  <div className="h-full rounded-md bg-clay/70 hover:bg-clay transition-colors" style={{ width: `${f.pctOfFirst}%` }} />
                </div>
                <span className="w-24 shrink-0 text-right text-xs text-charcoal/60">{f.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-warmwhite border border-softline p-6">
        <h2 className="text-sm font-medium text-charcoal mb-4">Feature usage</h2>
        <div className="space-y-2.5">
          {features.map((f) => (
            <div key={f.feature} className="group">
              <div className="flex justify-between text-xs text-charcoal/70 mb-1">
                <span>{f.feature}</span><span>{f.uses.toLocaleString()}</span>
              </div>
              <div className="h-2 rounded-full bg-oat overflow-hidden">
                <div className="h-full rounded-full bg-charcoal/60 group-hover:bg-charcoal transition-colors" style={{ width: `${(f.uses / maxFeat) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-warmwhite border border-softline p-6">
          <h2 className="text-sm font-medium text-charcoal">Reliability</h2>
          <p className="mt-3 font-serif text-3xl text-charcoal">{reliability.uptimePct}% <span className="text-sm text-charcoal/50 font-sans">uptime</span></p>
          <p className="mt-4 text-[11px] uppercase tracking-[0.12em] text-charcoal/50">Recent errors</p>
          <ul className="mt-2 space-y-1.5">
            {reliability.errors.map((e) => (
              <li key={`${e.time}-${e.endpoint}`} className="flex justify-between text-xs text-charcoal/70">
                <span>{e.time} · <span className="font-mono">{e.endpoint}</span></span>
                <span>{e.status} × {e.count}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[11px] uppercase tracking-[0.12em] text-charcoal/50">Deployments</p>
          <ul className="mt-2 space-y-1.5 border-l border-softline pl-4">
            {reliability.deployments.map((d) => (
              <li key={d.version} className="relative text-xs text-charcoal/70">
                <span className="absolute -left-[21px] top-1 w-2 h-2 rounded-full bg-clay" />
                <span className="font-medium text-charcoal">{d.version}</span> — {d.date} · {d.note}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-warmwhite border border-softline p-6">
          <h2 className="text-sm font-medium text-charcoal mb-4">Resource usage</h2>
          <div className="space-y-4">
            {resources.items.map((r) => {
              const pctUsed = Math.round((r.used / r.limit) * 100)
              return (
                <div key={r.label}>
                  <div className="flex justify-between text-xs text-charcoal/70 mb-1.5">
                    <span>{r.label}</span><span>{r.unit} · {pctUsed}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-oat overflow-hidden">
                    <div className={`h-full rounded-full ${pctUsed > 85 ? 'bg-clay' : 'bg-moss/70'}`} style={{ width: `${pctUsed}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-clay/30 bg-clay/5 p-6">
        <h2 className="font-serif text-xl text-charcoal">Insights</h2>
        <ul className="mt-3 space-y-2">
          {insights.map((i) => (
            <li key={i} className="text-sm leading-relaxed text-charcoal/75">· {i}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
