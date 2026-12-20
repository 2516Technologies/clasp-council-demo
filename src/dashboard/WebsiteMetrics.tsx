import { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown, Globe, ExternalLink, Link2, Copy, Check, Mail } from 'lucide-react'
import { Skeleton, money } from '@/components/ui'
import { WEBSITES } from '@/data/websiteAdapter'
import type { WebsiteId, DateRange } from '@/data/websiteAdapter'
import * as wa from '@/data/websiteAdapter'
import { useStore } from '@/store'

const RANGES: DateRange[] = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
]

export function WebsiteMetrics() {
  const [site, setSite] = useState<WebsiteId>('wren-hollis')
  const [range, setRange] = useState<DateRange>(RANGES[1])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const t = setTimeout(() => setLoading(false), 500)
    return () => clearTimeout(t)
  }, [site, range])

  const active = WEBSITES.find((w) => w.id === site)!
  const sourceBadge = (which: 'ga' | 'snippet' | 'builtin') => {
    const label = which === 'ga' ? 'Google Analytics' : which === 'snippet' ? 'Tracking snippet' : 'Built-in'
    return <span className="rounded-full bg-oat text-charcoal/60 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em]">{label}</span>
  }
  const externalNote = !active.builtHere

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Website metrics</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">How the site performs</h1>
        </div>
        <span className="rounded-full bg-clay/10 text-clay px-3 py-1 text-[10px] uppercase tracking-[0.14em]">Demo data</span>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 rounded-lg border border-softline bg-warmwhite px-3 py-2">
          {active.builtHere ? <Globe size={13} className="text-charcoal/50" /> : <ExternalLink size={13} className="text-charcoal/50" />}
          <select value={site} onChange={(e) => setSite(e.target.value as WebsiteId)} className="bg-transparent text-sm text-charcoal focus-ring">
            {WEBSITES.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        </label>
        <div className="flex rounded-lg border border-softline bg-warmwhite p-1">
          {RANGES.map((r) => (
            <button key={r.days} onClick={() => setRange(r)} className={`rounded-md px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] transition-colors focus-ring ${range.days === r.days ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-8 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      ) : (
        <SiteReport site={site} range={range} sourceBadge={sourceBadge} externalNote={externalNote} />
      )}
    </div>
  )
}

function SiteReport({ site, range, sourceBadge, externalNote }: {
  site: WebsiteId
  range: DateRange
  sourceBadge: (w: 'ga' | 'snippet' | 'builtin') => React.ReactNode
  externalNote: boolean
}) {
  const s = wa.getSummary(site, range)
  const traffic = wa.getTraffic(site, range)
  const sources = wa.getSources(site, range)
  const pages = wa.getTopPages(site, range)
  const funnel = wa.getFunnel(site, range)
  const devices = wa.getDevices(site, range)
  const form = wa.getFormPerformance(site, range)
  const campaigns = wa.getCampaignLinks(site, range)
  const insights = wa.getInsights(site, range)
  const maxSource = Math.max(...sources.map((x) => x.visits), 1)
  const showOrders = site === 'wren-hollis'
  const [overlayOrders, setOverlayOrders] = useState(true)

  const cards = [
    { label: 'Visitors', value: s.visitors.toLocaleString(), trend: s.trend.visitors },
    { label: 'Sessions', value: s.sessions.toLocaleString(), trend: s.trend.sessions },
    { label: 'Page views', value: s.pageViews.toLocaleString(), trend: s.trend.pageViews },
    { label: 'Avg session', value: `${s.avgSessionMin}m`, trend: s.trend.avgSessionMin },
    { label: 'Bounce rate', value: `${s.bounceRate}%`, trend: s.trend.bounceRate },
    { label: 'Conversion', value: `${s.conversionRate}%`, trend: s.trend.conversionRate },
  ]

  return (
    <div className="mt-8 space-y-6">
      {/* Ac channels */}
      <AcChannelsCard site={site} range={range} />

      {/* Summary */}
      <section>
        <div className="flex items-center gap-2 mb-3">{sourceBadge('ga')}</div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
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
        </div>
      </section>

      {/* Traffic chart */}
      <section className="rounded-xl bg-warmwhite border border-softline p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">{sourceBadge('ga')}<h2 className="text-sm font-medium text-charcoal">Daily traffic</h2></div>
          {showOrders && (
            <button onClick={() => setOverlayOrders(!overlayOrders)} className={`rounded-md border px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] transition-colors focus-ring ${overlayOrders ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-softline text-charcoal/60 hover:border-clay hover:text-clay'}`}>
              Overlay orders
            </button>
          )}
        </div>
        <TrafficChart rows={traffic} overlay={showOrders && overlayOrders} />
      </section>

      {/* Sources */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-warmwhite border border-softline p-6">
          <div className="flex items-center gap-3 mb-4">{sourceBadge('ga')}<h2 className="text-sm font-medium text-charcoal">Traffic sources</h2></div>
          <div className="space-y-2.5">
            {sources.map((src) => (
              <div key={src.source} className="group">
                <div className="flex justify-between text-xs text-charcoal/70 mb-1">
                  <span>{src.source}</span>
                  <span>{src.pct}% · {src.visits.toLocaleString()} visits</span>
                </div>
                <div className="h-2 rounded-full bg-oat overflow-hidden">
                  <div className="h-full rounded-full bg-clay/80 group-hover:bg-clay transition-colors" style={{ width: `${(src.visits / maxSource) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-warmwhite border border-softline p-6 overflow-x-auto">
          <div className="flex items-center gap-3 mb-4">{sourceBadge('ga')}<h2 className="text-sm font-medium text-charcoal">Top pages</h2></div>
          <table className="w-full min-w-[420px] text-sm">
            <thead>
              <tr className="border-b border-softline text-left text-[10px] uppercase tracking-[0.12em] text-charcoal/45">
                <th className="py-2 font-normal">Path</th><th className="py-2 font-normal">Views</th><th className="py-2 font-normal">Avg time</th><th className="py-2 font-normal">Exit</th>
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
      </section>

      {/* Funnel */}
      <section className="rounded-xl bg-warmwhite border border-softline p-6">
        <div className="flex items-center gap-3 mb-4">{sourceBadge(showOrders ? 'builtin' : 'ga')}<h2 className="text-sm font-medium text-charcoal">Conversion funnel</h2></div>
        <div className="space-y-2.5">
          {funnel.map((f, i) => (
            <div key={f.label} className="flex items-center gap-4">
              <span className="w-36 shrink-0 text-xs text-charcoal/70">{f.label}</span>
              <div className="flex-1 h-7 rounded-md bg-oat overflow-hidden">
                <div className="h-full rounded-md bg-moss/70 transition-all duration-500 group-hover:bg-moss" style={{ width: `${f.pctOfVisited}%` }} />
              </div>
              <span className="w-28 shrink-0 text-right text-xs text-charcoal/60">{f.count.toLocaleString()} · {f.pctOfVisited}%</span>
              {externalNote && i === funnel.length - 1 && null}
            </div>
          ))}
        </div>
        {externalNote && (
          <p className="mt-4 rounded-lg bg-oat border border-softline px-4 py-3 text-xs text-charcoal/60">
            Orders and CRM links need a Shopify or Stripe connection.
          </p>
        )}
      </section>

      {/* Devices + locations */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-warmwhite border border-softline p-6">
          <div className="flex items-center gap-3 mb-4">{sourceBadge('ga')}<h2 className="text-sm font-medium text-charcoal">Devices</h2></div>
          <div className="h-3 rounded-full overflow-hidden flex">
            <div className="bg-clay" style={{ width: `${devices.mobile}%` }} title="Mobile" />
            <div className="bg-charcoal/70" style={{ width: `${devices.desktop}%` }} title="Desktop" />
            <div className="bg-moss/60" style={{ width: `${devices.tablet}%` }} title="Tablet" />
          </div>
          <div className="mt-3 flex gap-4 text-xs text-charcoal/70">
            <span>Mobile {devices.mobile}%</span><span>Desktop {devices.desktop}%</span><span>Tablet {devices.tablet}%</span>
          </div>
        </div>
        <div className="rounded-xl bg-warmwhite border border-softline p-6">
          <div className="flex items-center gap-3 mb-4">{sourceBadge('ga')}<h2 className="text-sm font-medium text-charcoal">Top cities</h2></div>
          <ul className="space-y-1.5">
            {devices.cities.map((c) => (
              <li key={c.city} className="flex justify-between text-sm text-charcoal/70">
                <span>{c.city}</span><span>{c.visits.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Contact form */}
      <section className="rounded-xl bg-warmwhite border border-softline p-6">
        <div className="flex items-center gap-3 mb-4">{sourceBadge('builtin')}<h2 className="text-sm font-medium text-charcoal">Contact form performance</h2></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { l: 'Form views', v: form.views.toLocaleString() },
            { l: 'Submissions', v: form.submissions.toLocaleString() },
            { l: 'Conversion rate', v: `${form.conversionRate}%` },
            { l: 'Leads in CRM', v: form.leadsCreated.toLocaleString() },
          ].map((c) => (
            <div key={c.l} className="rounded-lg bg-oat/60 p-4">
              <p className="text-[10px] uppercase tracking-[0.12em] text-charcoal/50">{c.l}</p>
              <p className="mt-1 font-serif text-xl text-charcoal">{c.v}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Campaigns */}
      <section className="rounded-xl bg-warmwhite border border-softline p-6 overflow-x-auto">
        <div className="flex items-center gap-3 mb-4">{sourceBadge('snippet')}<h2 className="text-sm font-medium text-charcoal">Campaign and link tracking</h2></div>
        <AcLinkBuilder site={site} />
        <table className="w-full min-w-[420px] text-sm mt-5">
          <thead>
            <tr className="border-b border-softline text-left text-[10px] uppercase tracking-[0.12em] text-charcoal/45">
              <th className="py-2 font-normal">Campaign</th><th className="py-2 font-normal">Visits</th><th className="py-2 font-normal">Signups</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-softline">
            {campaigns.map((c) => (
              <tr key={c.name} className="hover:bg-oat/50 transition-colors">
                <td className="py-2.5 text-charcoal">{c.name}</td>
                <td className="py-2.5 text-charcoal/70">{c.visits.toLocaleString()}</td>
                <td className="py-2.5 text-charcoal/70">{c.signups.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Insights */}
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

/* ---------------- Ac channel tracking ---------------- */

const AC_PRESETS = ['Ac Magazine feature', 'Ac newsletter', 'Ac member roster', 'Ac event']

function AcChannelsCard({ site, range }: { site: WebsiteId; range: DateRange }) {
  const c = wa.getAcChannels(site, range)
  return (
    <section className="rounded-xl bg-warmwhite border border-softline p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="text-sm font-medium text-charcoal inline-flex items-center gap-2"><Link2 size={14} className="text-clay" /> Ac channels</h2>
          <p className="text-xs text-charcoal/50 mt-0.5">Visits and orders from Ac listings that used your tracked links, last {range.days} days</p>
        </div>
        <span className="rounded-full bg-clay/10 text-clay px-3 py-1 text-[10px] uppercase tracking-[0.14em]">Tracked links</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { l: 'Visits', v: c.totals.visits.toLocaleString() },
          { l: 'Add-to-carts', v: c.totals.addToCarts.toLocaleString() },
          { l: 'Orders', v: c.totals.orders.toLocaleString() },
          { l: 'Revenue', v: money(c.totals.revenue) },
        ].map((k) => (
          <div key={k.l} className="rounded-lg bg-oat/60 p-4">
            <p className="text-[10px] uppercase tracking-[0.12em] text-charcoal/50">{k.l}</p>
            <p className="mt-1 font-serif text-xl text-charcoal">{k.v}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-softline text-left text-[10px] uppercase tracking-[0.12em] text-charcoal/45">
              <th className="py-2 font-normal">Channel</th><th className="py-2 font-normal">Visits</th><th className="py-2 font-normal">Add-to-carts</th><th className="py-2 font-normal">Orders</th><th className="py-2 font-normal">Revenue</th><th className="py-2 font-normal">vs prev</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-softline">
            {c.rows.map((r) => (
              <tr key={r.channel} className="hover:bg-oat/50 transition-colors">
                <td className="py-2.5 text-charcoal">{r.channel}</td>
                <td className="py-2.5 text-charcoal/70">{r.visits.toLocaleString()}</td>
                <td className="py-2.5 text-charcoal/70">{r.addToCarts.toLocaleString()}</td>
                <td className="py-2.5 text-charcoal/70">{r.orders.toLocaleString()}</td>
                <td className="py-2.5 text-charcoal/70">{money(r.revenue)}</td>
                <td className={`py-2.5 inline-flex items-center gap-1 ${r.changePct >= 0 ? 'text-moss' : 'text-clay'}`}>
                  {r.changePct >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />} {Math.abs(r.changePct)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={`mt-4 inline-flex items-center gap-1 text-xs ${c.totals.changePct >= 0 ? 'text-moss' : 'text-clay'}`}>
        {c.totals.changePct >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />} All Ac channels: {Math.abs(c.totals.changePct)}% revenue versus the previous {range.days} days.
      </p>
      <p className="mt-2 rounded-lg bg-clay/5 border border-clay/20 px-4 py-3 text-xs leading-relaxed text-charcoal/70">Insight — {c.insight}</p>
    </section>
  )
}

function AcLinkBuilder({ site }: { site: WebsiteId }) {
  const { trackedLinks, addTrackedLink } = useStore()
  const [open, setOpen] = useState(false)
  const [packOpen, setPackOpen] = useState(false)
  const [packDest, setPackDest] = useState('')
  const [preset, setPreset] = useState(AC_PRESETS[0])
  const [dest, setDest] = useState('')
  const [copied, setCopied] = useState<string | null>(null)

  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const siteBase = site === 'wren-hollis' ? 'https://wrenandhollis.example' : 'https://hartwell-knit.example'
  const buildLink = (p: string, d: string) => {
    const page = d ? `/${d.replace(/^\/+|\/+$/g, '')}` : '/'
    const source = slug(p).includes('newsletter') ? 'newsletter' : slug(p).includes('magazine') ? 'magazine' : slug(p).includes('roster') ? 'roster' : 'event'
    return `${siteBase}${page}?utm_source=ac&utm_medium=${source}&utm_campaign=${slug(p)}`
  }

  const create = () => {
    addTrackedLink({ preset, destination: dest || '/', url: buildLink(preset, dest) })
    setOpen(false)
    setDest('')
  }

  const copy = (url: string) => {
    navigator.clipboard?.writeText(url).catch(() => {})
    setCopied(url)
    setTimeout(() => setCopied(null), 1500)
  }

  /* Link pack: one UTM link per preset from a single base URL */
  const packLinks = AC_PRESETS.map((p) => ({ preset: p, url: buildLink(p, packDest) }))
  const packMailto = () => {
    const subject = 'Tracked links for my Ac listings'
    const body = [
      ...packLinks.map((l) => `${l.preset}: ${l.url}`),
      '',
      'Please use these links for my listings so I can see traffic.',
    ].join('\n')
    return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {AC_PRESETS.map((p) => (
          <span key={p} className="inline-flex items-center gap-1.5 rounded-full border border-softline bg-warmwhite px-3 py-1.5 text-xs text-charcoal/70">
            <Link2 size={11} className="text-clay" /> {p}
          </span>
        ))}
        <button onClick={() => setOpen(!open)} className="ml-auto rounded-md border border-softline px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
          Create tracked link
        </button>
        <button onClick={() => setPackOpen(!packOpen)} className="rounded-md bg-charcoal px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
          Share with Ac
        </button>
      </div>

      {packOpen && (
        <div className="mt-3 rounded-lg border border-softline bg-oat/40 p-4 space-y-3 animate-fade-in">
          <div className="grid sm:grid-cols-[1fr_auto] gap-2 items-end">
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Your site URL</span>
              <input value={packDest} onChange={(e) => setPackDest(e.target.value)} placeholder="e.g. products/saddle-leather-tote (optional)" className="mt-1 w-full rounded-md border border-softline px-3 py-2 text-sm bg-white focus-ring" />
            </label>
            <a href={packMailto()} className="inline-flex items-center justify-center gap-2 rounded-md bg-charcoal px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
              <Mail size={13} /> Email to Ac
            </a>
          </div>
          <div className="space-y-2">
            {packLinks.map((l) => (
              <div key={l.preset} className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-md border border-softline bg-white px-3 py-2.5">
                <p className="text-xs text-charcoal font-medium w-full sm:w-44 shrink-0">{l.preset}</p>
                <p className="text-xs text-charcoal/60 font-mono truncate flex-1 min-w-0">{l.url}</p>
                <button onClick={() => copy(l.url)} className="shrink-0 inline-flex items-center gap-1.5 rounded-md border border-softline px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
                  {copied === l.url ? <Check size={12} className="text-moss" /> : <Copy size={12} />} {copied === l.url ? 'Copied' : 'Copy'}
                </button>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-charcoal/45">The Ac editors use these links in your listings; visits show up in the Ac channels card above.</p>
        </div>
      )}

      {open && (
        <div className="mt-3 rounded-lg border border-softline bg-oat/40 p-4 space-y-3 animate-fade-in">
          <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-2">
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Preset</span>
              <select value={preset} onChange={(e) => setPreset(e.target.value)} className="mt-1 w-full rounded-md border border-softline px-3 py-2 text-sm bg-white focus-ring">
                {AC_PRESETS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Destination page</span>
              <input value={dest} onChange={(e) => setDest(e.target.value)} placeholder="e.g. products/saddle-leather-tote" className="mt-1 w-full rounded-md border border-softline px-3 py-2 text-sm bg-white focus-ring" />
            </label>
            <button onClick={create} className="self-end rounded-md bg-charcoal px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">Generate</button>
          </div>
        </div>
      )}

      {trackedLinks.length > 0 && (
        <div className="mt-4 space-y-3">
          {trackedLinks.map((l) => (
            <div key={l.id} className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-lg border border-softline px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-charcoal font-medium">{l.preset} <span className="text-charcoal/45 font-normal">→ /{l.destination.replace(/^\/+|\/+$/g, '')}</span></p>
                <p className="text-xs text-charcoal/60 font-mono truncate mt-0.5">{l.url}</p>
              </div>
              <MockQrCode url={l.url} />
              <button onClick={() => copy(l.url)} className="shrink-0 inline-flex items-center gap-1.5 rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
                {copied === l.url ? <Check size={12} className="text-moss" /> : <Copy size={12} />} {copied === l.url ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      )}
      {trackedLinks.length === 0 && !open && (
        <p className="mt-3 text-xs text-charcoal/45">No tracked links yet — create one, or use “Share with Ac” to send a full set for your listings.</p>
      )}
      <p className="mt-2 text-[11px] text-charcoal/40">Links are generated for {site === 'wren-hollis' ? 'wrenandhollis.example' : 'hartwell-knit.example'} with UTM parameters (mock). Traffic from Ac listings shows here once the editors use your links.</p>
    </div>
  )
}

function MockQrCode({ url }: { url: string }) {
  void url
  const cells: boolean[] = []
  let seed = url.length * 17 + 7
  for (let i = 0; i < 49; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648
    cells.push(seed % 3 !== 0)
  }
  return (
    <div className="shrink-0 rounded-[2px] border border-hairline p-1.5 bg-white" title="QR code (mock)" aria-hidden>
      <div className="grid grid-cols-7 gap-px w-8">
        {cells.map((on, i) => (
          <span key={i} className={`w-1 h-1 ${on ? 'bg-charcoal' : 'bg-white'}`} />
        ))}
      </div>
    </div>
  )
}

function TrafficChart({ rows, overlay }: { rows: wa.DailyWebPoint[]; overlay: boolean }) {
  const maxV = Math.max(...rows.map((r) => r.visitors), 1)
  const maxO = Math.max(...rows.map((r) => r.orders), 1)
  return (
    <div>
      <div className="mt-5 flex items-end gap-[3px] h-44">
        {rows.map((r) => (
          <div key={r.date} className="flex-1 flex flex-col justify-end gap-px group relative" title={`${r.date}: ${r.visitors} visitors${overlay ? `, ${r.orders} orders` : ''}`}>
            {overlay && <div className="w-full rounded-t-sm bg-charcoal" style={{ height: `${(r.orders / maxO) * 30}%` }} />}
            <div className="w-full rounded-t-sm bg-clay/70 group-hover:bg-clay transition-colors" style={{ height: `${(r.visitors / maxV) * 70}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-4 text-[10px] uppercase tracking-[0.1em] text-charcoal/50">
        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-clay/70" /> Visitors</span>
        {overlay && <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-charcoal" /> Orders</span>}
      </div>
    </div>
  )
}
