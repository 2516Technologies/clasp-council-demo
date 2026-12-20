import { TrendingUp } from 'lucide-react'
import type { Analytics } from './analytics'
import { StatCards } from './StatCards'
import { money } from '@/components/ui'

export function Overview({ a }: { a: Analytics }) {
  const max = Math.max(...a.weekly, 1)
  const points = a.weekly.map((w, i) => `${(i / (a.weekly.length - 1)) * 100},${100 - (w / max) * 88}`).join(' ')

  return (
    <div>
      <h1 className="font-serif text-3xl text-charcoal">Good morning</h1>
      <p className="mt-1 text-sm text-charcoal/55">Here is the studio at a glance</p>

      <section className="mt-6 rounded-xl border border-softline bg-warmwhite p-6">
        <p className="text-[11px] uppercase tracking-[0.18em] text-clay">A la carte features</p>
        <p className="mt-2.5 text-sm leading-relaxed text-charcoal/80 max-w-2xl">
          A la carte features, offered to members at a discount: Website, Dashboard and sales analytics, CRM, Billing, and Analytics for your own site and socials. Ask us about pricing.
        </p>
      </section>

      <section className="mt-6 rounded-xl bg-charcoal text-warmwhite p-6 sm:p-7">
        <p className="text-[11px] uppercase tracking-[0.18em] text-clay">What Clasp is</p>
        <p className="mt-2.5 text-sm leading-relaxed text-warmwhite/90 max-w-2xl">
          Clasp is the back end for brand owners. Shoppers buy on your own website. Take the full suite, or keep your site and use only the dashboard, CRM, directory and network.
        </p>
      </section>

      <div className="mt-8 space-y-8">
        <StatCards a={a} />

        <section className="rounded-xl bg-warmwhite border border-softline p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-charcoal">Weekly sales</h2>
            <span className="flex items-center gap-1 text-xs text-moss">
              <TrendingUp size={13} /> last 12 weeks
            </span>
          </div>
          <div className="mt-6" style={{ height: 220 }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#B5654A" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#B5654A" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[25, 50, 75].map((y) => (
                <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="#E3DCCF" strokeWidth="0.3" />
              ))}
              <polygon points={`0,100 ${points} 100,100`} fill="url(#fill)" />
              <polyline points={points} fill="none" stroke="#B5654A" strokeWidth="1.2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              {a.weekly.map((w, i) => (
                <circle key={i} cx={(i / 11) * 100} cy={100 - (w / max) * 88} r="0.9" fill="#B5654A" />
              ))}
            </svg>
          </div>
          <div className="mt-3 flex justify-between text-[10px] uppercase tracking-[0.12em] text-charcoal/40">
            <span>W1 · Sep</span>
            <span>W6</span>
            <span>W12 · Nov</span>
          </div>
        </section>

        <section className="rounded-xl bg-warmwhite border border-softline p-6">
          <h2 className="font-serif text-xl text-charcoal">Top products</h2>
          <ul className="mt-5 divide-y divide-softline">
            {a.topProducts.map((p, i) => (
              <li key={p.id} className="flex items-center gap-4 py-3">
                <span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/40 w-5">{i + 1}</span>
                <img src={p.image} alt="" className="h-12 w-10 rounded-md object-cover bg-softline" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-charcoal truncate">{p.name}</p>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-charcoal/45">{p.units} units</p>
                </div>
                <p className="font-serif text-base text-charcoal">{money(p.revenue)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
