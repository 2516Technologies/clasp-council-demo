// Replace these functions with real API calls later. The UI should not need to change.
// Source of this data today: the platform's built-in Replit hosting analytics (seeded).
import type { DateRange } from './websiteAdapter'

export type PlatformSummary = {
  visitors: number
  signups: number
  activeMembers: number
  apiRequests: number
  errorRate: number
  avgResponseMs: number
  trend: { visitors: number; signups: number; activeMembers: number; apiRequests: number; errorRate: number; avgResponseMs: number }
}

export type DailyPoint = { date: string; visitors: number; sessions: number; signups?: number; orders?: number }

export type PageRow = { path: string; views: number; avgTimeSec: number; exitRate: number }

export type FunnelStep = { label: string; count: number; pctOfFirst: number }

export type FeatureUsage = { feature: string; uses: number }

export type ReliabilityEvent = { time: string; endpoint: string; status: number; count: number }

export type Deployment = { version: string; date: string; note: string }

export type Reliability = {
  uptimePct: number
  errors: ReliabilityEvent[]
  deployments: Deployment[]
}

export type ResourceUsage = {
  items: { label: string; used: number; limit: number; unit: string }[]
}

export type PlatformData = {
  summary: PlatformSummary
  traffic: DailyPoint[]
  topPages: PageRow[]
  funnel: FunnelStep[]
  featureUsage: FeatureUsage[]
  reliability: Reliability
  resources: ResourceUsage
}

// Deterministic seeded generator so numbers stay consistent across renders
function seededDaily(days: number, base: number, variance: number, extra?: (i: number) => number): DailyPoint[] {
  const out: DailyPoint[] = []
  const end = new Date('2026-11-26T00:00:00Z')
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end)
    d.setUTCDate(d.getUTCDate() - i)
    const idx = days - 1 - i
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6
    const visitors = Math.round(base * (weekend ? 0.72 : 1) + Math.sin(idx * 1.7) * variance + ((idx * 37) % 19))
    out.push({
      date: d.toISOString().slice(0, 10),
      visitors,
      sessions: Math.round(visitors * 1.42),
      signups: extra ? extra(idx) : undefined,
    })
  }
  return out
}

function sliceRange<T extends { date: string }>(rows: T[], days: number): T[] {
  return rows.slice(-days)
}

function prevSlice<T extends { date: string }>(rows: T[], days: number): T[] {
  return rows.slice(Math.max(0, rows.length - days * 2), rows.length - days)
}

const ALL_TRAFFIC = seededDaily(90, 138, 26, (i) => Math.round(6 + Math.sin(i / 4) * 2 + ((i * 13) % 5)))
const SIGNUP_BOOST_DAY = 90 - 12 // "Aperitifs and AI" event lift

export function getSummary(range: DateRange): PlatformSummary {
  const rows = sliceRange(ALL_TRAFFIC, range.days)
  const prev = prevSlice(ALL_TRAFFIC, range.days)
  const sum = (rs: DailyPoint[], k: keyof DailyPoint) => rs.reduce((s, r) => s + (r[k] as number), 0)
  const visitors = sum(rows, 'visitors')
  const signups = sum(rows, 'signups')
  const pVisitors = sum(prev, 'visitors')
  const pSignups = sum(prev, 'signups')
  return {
    visitors,
    signups,
    activeMembers: 214,
    apiRequests: Math.round(visitors * 37.4),
    errorRate: 0.4,
    avgResponseMs: 212,
    trend: {
      visitors: pct(visitors, pVisitors),
      signups: pct(signups, pSignups),
      activeMembers: 9,
      apiRequests: pct(Math.round(visitors * 37.4), Math.round(pVisitors * 36.8)),
      errorRate: -0.1,
      avgResponseMs: -6,
    },
  }
}

function pct(cur: number, prev: number) {
  if (!prev) return 0
  return Math.round(((cur - prev) / prev) * 100)
}

export function getTraffic(range: DateRange): DailyPoint[] {
  return sliceRange(ALL_TRAFFIC, range.days).map((r) => ({ ...r, signups: r.signups! + (r.date >= '2026-11-15' && r.date <= '2026-11-18' ? 14 : 0) }))
}

export function getTopPages(range: DateRange): PageRow[] {
  const scale = range.days / 30
  return [
    { path: '/', views: Math.round(4820 * scale), avgTimeSec: 84, exitRate: 32 },
    { path: '/collective', views: Math.round(3610 * scale), avgTimeSec: 146, exitRate: 21 },
    { path: '/directory', views: Math.round(2470 * scale), avgTimeSec: 118, exitRate: 27 },
    { path: '/group-orders', views: Math.round(1580 * scale), avgTimeSec: 96, exitRate: 35 },
    { path: '/ask', views: Math.round(1120 * scale), avgTimeSec: 132, exitRate: 29 },
    { path: '/network', views: Math.round(890 * scale), avgTimeSec: 108, exitRate: 31 },
  ]
}

export function getFunnel(range: DateRange): FunnelStep[] {
  const s = getSummary(range)
  const visited = s.visitors
  const started = Math.round(visited * 0.22)
  return [
    { label: 'Visited', count: visited, pctOfFirst: 100 },
    { label: 'Started signup', count: started, pctOfFirst: 22 },
    { label: 'Verified email', count: Math.round(started * 0.71), pctOfFirst: 16 },
    { label: 'Completed profile', count: Math.round(started * 0.52), pctOfFirst: 12 },
    { label: 'Joined a group order', count: Math.round(started * 0.18), pctOfFirst: 4 },
  ]
}

export function getFeatureUsage(range: DateRange): FeatureUsage[] {
  const scale = range.days / 30
  return [
    { feature: 'Directory', uses: Math.round(2940 * scale) },
    { feature: 'Ask the Council', uses: Math.round(1810 * scale) },
    { feature: 'Group orders', uses: Math.round(1265 * scale) },
    { feature: 'Collabs', uses: Math.round(742 * scale) },
    { feature: 'Network', uses: Math.round(688 * scale) },
    { feature: 'Brand context', uses: Math.round(511 * scale) },
    { feature: 'Messages', uses: Math.round(438 * scale) },
  ]
}

export function getReliability(_range: DateRange): Reliability {
  void _range
  return {
    uptimePct: 99.96,
    errors: [
      { time: 'Nov 24, 09:12', endpoint: '/api/group-orders', status: 502, count: 6 },
      { time: 'Nov 21, 16:48', endpoint: '/api/auth/verify', status: 429, count: 14 },
      { time: 'Nov 18, 03:31', endpoint: '/api/directory/search', status: 500, count: 3 },
    ],
    deployments: [
      { version: 'v1.8.2', date: 'Nov 24', note: 'Faster directory search' },
      { version: 'v1.8.0', date: 'Nov 17', note: 'Network map on mobile' },
      { version: 'v1.7.4', date: 'Nov 9', note: 'Group order commitments' },
      { version: 'v1.7.1', date: 'Oct 31', note: 'Digest email fixes' },
    ],
  }
}

export function getResourceUsage(_range: DateRange): ResourceUsage {
  void _range
  return {
    items: [
      { label: 'Database', used: 0.42, limit: 1, unit: 'GB of 1 GB' },
      { label: 'Storage', used: 1.8, limit: 5, unit: 'GB of 5 GB' },
      { label: 'Monthly compute', used: 610, limit: 1000, unit: '610 of 1,000 hrs' },
    ],
  }
}

export function getInsights(range: DateRange): string[] {
  const s = getSummary(range)
  return [
    `Signups rose after the Aperitifs and AI event — ${s.signups} in the last ${range.days} days, up ${Math.max(0, s.trend.signups)}% on the period before.`,
    'Most signups complete their profile but fewer than one in five join a group order — a nudge after signup could help.',
    `Your error rate is ${s.errorRate}%. The only repeat offender is /api/group-orders during morning peaks.`,
  ]
}
