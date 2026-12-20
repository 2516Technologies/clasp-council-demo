# Analytics data layer

All analytics the dashboard shows comes from adapter modules. Today every function
returns seeded, deterministic demo data. The UI never fetches directly — it calls
these functions only.

- `src/data/websiteAdapter.ts` — website metrics (per site, per date range)
- `src/data/analyticsAdapter.ts` — Replit / platform app metrics (per date range)

Both files carry the same header note: replace the function bodies with real API
calls later; the UI should not need to change.

## Date range

```ts
type DateRange = { days: number; label: string } // 7 | 30 | 90
type WebsiteId = 'wren-hollis' | 'hartwell-knit'
```

## websiteAdapter.ts (per siteId + range)

| Function | Returns | Future source |
|---|---|---|
| `getSummary` | `{ visitors, sessions, pageViews, avgSessionMin, bounceRate, conversionRate, trend: {…} }` — trend fields are % change vs previous period | Google Analytics + tracking snippet |
| `getTraffic` | `[{ date, visitors, sessions, orders }]` — one row per day | GA4 daily report (orders only when Shopify/Stripe connected) |
| `getSources` | `[{ source, visits, pct }]` — Instagram, Search, Direct, Email, Referral, Marketplaces | GA4 acquisition report |
| `getTopPages` | `[{ path, views, avgTimeSec, exitRate }]` | GA4 pages report |
| `getFunnel` | `[{ label, count, pctOfVisited }]` — Visited → Viewed a product → Added to cart → Started checkout → Purchased | GA4 + built-in storefront events |
| `getDevices` | `{ mobile, desktop, tablet, cities: [{ city, visits }] }` | GA4 device + geo reports |
| `getFormPerformance` | `{ views, submissions, conversionRate, leadsCreated }` | Built-in contact form + CRM |
| `getCampaignLinks` | `[{ name, visits, signups }]` — QR codes and tracked links | Tracking snippet UTM/QR events |

Notes: `getSummary`, `getFunnel` and `getFormPerformance` return `0`/empty when no
source is connected. Orders data requires a Shopify or Stripe connection.

## analyticsAdapter.ts (per range)

| Function | Returns | Future source |
|---|---|---|
| `getSummary` | `{ visitors, signups, activeMembers, apiRequests, errorRate, avgResponseMs, trend }` | Replit app metrics |
| `getTraffic` | `[{ date, visitors, sessions, signups }]` | Replit daily analytics |
| `getTopPages` | `[{ path, views, avgTimeSec, exitRate }]` | Replit page report |
| `getFunnel` | `[{ label, count, pctOfFirst }]` — Visited → Started signup → Verified email → Completed profile → Joined a group order | Platform auth + profile events |
| `getFeatureUsage` | `[{ feature, uses }]` — Directory, Ask the Collective, Group orders, Collabs, Network, Brand context, Messages | Platform event log |
| `getReliability` | `{ uptimePct, errors: [{ time, endpoint, status, count }], deployments: [{ version, date, note }] }` | Replit status + deploy history |
| `getResourceUsage` | `{ items: [{ label, used, limit, unit }] }` | Replit plan usage |
| `getInsights` | `string[]` — plain-English observations | Any (computed client-side for now) |

Invariants the UI relies on: funnel counts decrease step to step; signups never
exceed visitors; every trend is an integer percent.
