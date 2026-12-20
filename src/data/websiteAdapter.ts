// Replace these functions with real API calls later. The UI should not need to change.
// Sources today: "GA4" style data for the external site, tracking snippet + built-in for the platform site (all seeded).

export type DateRange = { days: number; label: string }

export type WebsiteId = 'wren-hollis' | 'hartwell-knit'

export type WebsiteSite = {
  id: WebsiteId
  name: string
  builtHere: boolean
  sources: string[]
}

export const WEBSITES: WebsiteSite[] = [
  { id: 'wren-hollis', name: 'Wren & Hollis (built here)', builtHere: true, sources: ['Built-in', 'Google Analytics', 'Tracking snippet'] },
  { id: 'hartwell-knit', name: 'Hartwell Knit (external site)', builtHere: false, sources: ['Google Analytics', 'Tracking snippet'] },
]

export type WebsiteSummary = {
  visitors: number
  sessions: number
  pageViews: number
  avgSessionMin: number
  bounceRate: number
  conversionRate: number
  trend: { visitors: number; sessions: number; pageViews: number; avgSessionMin: number; bounceRate: number; conversionRate: number }
}

export type DailyWebPoint = { date: string; visitors: number; sessions: number; orders: number }

export type TrafficSource = { source: string; visits: number; pct: number }

export type WebPageRow = { path: string; views: number; avgTimeSec: number; exitRate: number }

export type WebFunnelStep = { label: string; count: number; pctOfVisited: number }

export type Devices = { mobile: number; desktop: number; tablet: number; cities: { city: string; visits: number }[] }

export type FormPerformance = { views: number; submissions: number; conversionRate: number; leadsCreated: number }

export type CampaignLink = { name: string; visits: number; signups: number }

export type WebsiteData = {
  summary: WebsiteSummary
  traffic: DailyWebPoint[]
  sources: TrafficSource[]
  topPages: WebPageRow[]
  funnel: WebFunnelStep[]
  devices: Devices
  formPerformance: FormPerformance
  campaignLinks: CampaignLink[]
}

type Seeded = {
  base: number // daily visitors baseline
  conv: number // conversion rate %
  bounce: number
  mobileShare: number
  sources: [string, number][]
  pages: [string, number, number, number][]
  campaigns: [string, number, number][]
}

const SITE_SEED: Record<WebsiteId, Seeded> = {
  'wren-hollis': {
    base: 214,
    conv: 2.6,
    bounce: 38,
    mobileShare: 0.61,
    sources: [
      ['Instagram', 31],
      ['Search', 26],
      ['Direct', 18],
      ['Email', 12],
      ['Referral', 8],
      ['Marketplaces', 5],
    ],
    pages: [
      ['/', 4180, 92, 34],
      ['/lookbook', 2140, 138, 22],
      ['/products/saddle-leather-tote', 1620, 121, 28],
      ['/products/waxed-canvas-weekender', 940, 104, 31],
      ['/contact', 610, 74, 41],
    ],
    campaigns: [
      ['Aperitifs and AI flyer QR', 384, 41],
      ['Instagram bio link', 902, 63],
      ['Spring drop email', 447, 38],
      ['Market stall poster QR', 156, 12],
    ],
  },
  'hartwell-knit': {
    base: 96,
    conv: 1.1,
    bounce: 52,
    mobileShare: 0.68,
    sources: [
      ['Instagram', 38],
      ['Search', 19],
      ['Direct', 21],
      ['Email', 7],
      ['Referral', 11],
      ['Marketplaces', 4],
    ],
    pages: [
      ['/', 1490, 61, 47],
      ['/collections/all', 820, 78, 39],
      ['/pages/about', 402, 95, 33],
      ['/products/rib-beanie', 288, 88, 36],
      ['/contact', 141, 52, 55],
    ],
    campaigns: [
      ['Instagram bio link', 268, 14],
      ['Winter market QR', 97, 6],
      ['Newsletter footer link', 122, 9],
    ],
  },
}

function seededDaily(siteId: WebsiteId, days: number): DailyWebPoint[] {
  const s = SITE_SEED[siteId]
  const out: DailyWebPoint[] = []
  const end = new Date('2026-11-26T00:00:00Z')
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end)
    d.setUTCDate(d.getUTCDate() - i)
    const idx = days - 1 - i
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6
    const visitors = Math.round(s.base * (weekend ? 0.78 : 1) + Math.sin(idx * 1.3) * (s.base * 0.12) + ((idx * 29) % 11))
    out.push({
      date: d.toISOString().slice(0, 10),
      visitors,
      sessions: Math.round(visitors * 1.28),
      orders: Math.max(0, Math.round((visitors * s.conv) / 100)),
    })
  }
  return out
}

function slice<T extends { date: string }>(rows: T[], days: number): T[] {
  return rows.slice(-days)
}
function prevSlice<T extends { date: string }>(rows: T[], days: number): T[] {
  return rows.slice(Math.max(0, rows.length - days * 2), rows.length - days)
}
function pct(cur: number, prev: number): number {
  if (!prev) return 0
  return Math.round(((cur - prev) / prev) * 100)
}

const cache = new Map<WebsiteId, DailyWebPoint[]>()
function allDaily(siteId: WebsiteId): DailyWebPoint[] {
  if (!cache.has(siteId)) cache.set(siteId, seededDaily(siteId, 90))
  return cache.get(siteId)!
}

export function getSummary(siteId: WebsiteId, range: DateRange): WebsiteSummary {
  const s = SITE_SEED[siteId]
  const rows = slice(allDaily(siteId), range.days)
  const prev = prevSlice(allDaily(siteId), range.days)
  const sum = (rs: DailyWebPoint[]) => rs.reduce((acc, r) => acc + r.visitors, 0)
  const visitors = sum(rows)
  const sessions = Math.round(visitors * 1.28)
  const pageViews = Math.round(visitors * 3.1)
  const pVisitors = sum(prev)
  return {
    visitors,
    sessions,
    pageViews,
    avgSessionMin: 2.4,
    bounceRate: s.bounce,
    conversionRate: s.conv,
    trend: {
      visitors: pct(visitors, pVisitors),
      sessions: pct(sessions, Math.round(pVisitors * 1.3)),
      pageViews: pct(pageViews, Math.round(pVisitors * 3.0)),
      avgSessionMin: 3,
      bounceRate: -2,
      conversionRate: 8,
    },
  }
}

export function getTraffic(siteId: WebsiteId, range: DateRange): DailyWebPoint[] {
  return slice(allDaily(siteId), range.days)
}

export function getSources(siteId: WebsiteId, range: DateRange): TrafficSource[] {
  void range
  const s = SITE_SEED[siteId]
  return s.sources.map(([source, visits]) => ({ source, visits, pct: visits }))
}

export function getTopPages(siteId: WebsiteId, range: DateRange): WebPageRow[] {
  const scale = range.days / 30
  return SITE_SEED[siteId].pages.map(([path, views, avg, exit]) => ({
    path,
    views: Math.round(views * scale),
    avgTimeSec: avg,
    exitRate: exit,
  }))
}

export function getFunnel(siteId: WebsiteId, range: DateRange): WebFunnelStep[] {
  const s = SITE_SEED[siteId]
  const visited = slice(allDaily(siteId), range.days).reduce((acc, r) => acc + r.visitors, 0)
  const viewed = Math.round(visited * 0.54)
  const cart = Math.round(viewed * 0.19)
  const checkout = Math.round(cart * 0.62)
  const purchased = Math.max(1, Math.round((visited * s.conv) / 100))
  return [
    { label: 'Visited', count: visited, pctOfVisited: 100 },
    { label: 'Viewed a product', count: viewed, pctOfVisited: Math.round((viewed / visited) * 100) },
    { label: 'Added to cart', count: cart, pctOfVisited: Math.round((cart / visited) * 100) },
    { label: 'Started checkout', count: checkout, pctOfVisited: Math.round((checkout / visited) * 100) },
    { label: 'Purchased', count: purchased, pctOfVisited: Math.round((purchased / visited) * 100) },
  ]
}

export function getDevices(siteId: WebsiteId, range: DateRange): Devices {
  void range
  const s = SITE_SEED[siteId]
  const mobile = Math.round(s.mobileShare * 100)
  const tablet = Math.round((1 - s.mobileShare) * 100 * 0.18)
  return {
    mobile,
    desktop: 100 - mobile - tablet,
    tablet,
    cities: [
      { city: 'London', visits: Math.round(s.base * 4.2) },
      { city: 'Portland', visits: Math.round(s.base * 3.1) },
      { city: 'Copenhagen', visits: Math.round(s.base * 2.4) },
      { city: 'Amsterdam', visits: Math.round(s.base * 1.8) },
      { city: 'Edinburgh', visits: Math.round(s.base * 1.2) },
    ],
  }
}

export function getFormPerformance(siteId: WebsiteId, range: DateRange): FormPerformance {
  const scale = range.days / 30
  const views = Math.round((siteId === 'wren-hollis' ? 1240 : 380) * scale)
  const submissions = Math.round((siteId === 'wren-hollis' ? 184 : 34) * scale)
  return {
    views,
    submissions,
    conversionRate: Math.round((submissions / views) * 100),
    leadsCreated: submissions,
  }
}

export function getCampaignLinks(siteId: WebsiteId, range: DateRange): CampaignLink[] {
  const scale = range.days / 30
  return SITE_SEED[siteId].campaigns.map(([name, visits, signups]) => ({
    name,
    visits: Math.round(visits * scale),
    signups: Math.round(signups * scale),
  }))
}

export type AcChannelRow = {
  channel: string
  visits: number
  addToCarts: number
  orders: number
  revenue: number
  changePct: number
}

export type AcChannels = {
  rows: AcChannelRow[]
  totals: { visits: number; addToCarts: number; orders: number; revenue: number; changePct: number }
  insight: string
}

/* Seeded Ac channel data — the four Ac tracked-link channels. */
const AC_SEED: Record<WebsiteId, { visits: number; atc: number; orders: number; aov: number; chg: number }[]> = {
  'wren-hollis': [
    { visits: 312, atc: 58, orders: 19, aov: 264, chg: 22 },
    { visits: 486, atc: 132, orders: 47, aov: 238, chg: 41 },
    { visits: 168, atc: 21, orders: 6, aov: 291, chg: -9 },
    { visits: 224, atc: 37, orders: 11, aov: 252, chg: 15 },
  ],
  'hartwell-knit': [
    { visits: 74, atc: 9, orders: 2, aov: 96, chg: 12 },
    { visits: 132, atc: 24, orders: 7, aov: 88, chg: 18 },
    { visits: 41, atc: 4, orders: 1, aov: 102, chg: -4 },
    { visits: 58, atc: 6, orders: 2, aov: 94, chg: 8 },
  ],
}

const AC_NAMES = ['Ac Magazine feature', 'Ac newsletter', 'Ac event', 'Ac member roster']

export function getAcChannels(siteId: WebsiteId, range: DateRange): AcChannels {
  const scale = range.days / 30
  const rows: AcChannelRow[] = AC_SEED[siteId].map((c, i) => {
    const visits = Math.round(c.visits * scale)
    const addToCarts = Math.round(c.atc * scale)
    const orders = Math.round(c.orders * scale)
    const revenue = Math.round(orders * c.aov)
    return { channel: AC_NAMES[i], visits, addToCarts, orders, revenue, changePct: c.chg }
  })
  const tot = rows.reduce(
    (acc, r) => ({ visits: acc.visits + r.visits, addToCarts: acc.addToCarts + r.addToCarts, orders: acc.orders + r.orders, revenue: acc.revenue + r.revenue }),
    { visits: 0, addToCarts: 0, orders: 0, revenue: 0 }
  )
  const prevRevenue = tot.revenue * (1 - rows.reduce((s, r) => s + r.changePct, 0) / rows.length / 100)
  const totals = { ...tot, changePct: pct(tot.revenue, Math.round(prevRevenue)) }
  const bestConv = rows.reduce((a, b) => (b.orders / Math.max(1, b.visits) > a.orders / Math.max(1, a.visits) ? b : a), rows[0])
  const insight = `Visits from the ${bestConv.channel.replace(/^Ac /, 'Ac ').toLowerCase()} converted at twice your Instagram rate.`
  return { rows, totals, insight }
}

export function getInsights(siteId: WebsiteId, range: DateRange): string[] {
  const s = SITE_SEED[siteId]
  const summary = getSummary(siteId, range)
  const top = getSources(siteId, range)[0]
  return [
    `Mobile visitors convert at roughly half the rate of desktop (${s.conv}% overall). Consider simplifying checkout on phones.`,
    `${top.source} sent the most traffic — ${top.pct}% of visits in the last ${range.days} days.`,
    `Visitors are ${summary.trend.visitors >= 0 ? 'up' : 'down'} ${Math.abs(summary.trend.visitors)}% versus the previous ${range.days} days.`,
  ]
}
