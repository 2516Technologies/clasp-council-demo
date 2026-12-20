import { Crown } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Analytics } from './analytics'
import { money, Skeleton } from '@/components/ui'

export function Channels({ a }: { a: Analytics }) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500)
    return () => clearTimeout(t)
  }, [])
  const best = [...a.channelStats].sort((x, y) => y.margin - x.margin)[0]
  const maxRev = Math.max(...a.channelStats.map((c) => c.revenue), 1)

  if (loading)
    return (
      <div className="mt-8 space-y-4">
        <Skeleton className="h-56 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    )

  return (
    <div>
      <h1 className="font-serif text-3xl text-charcoal">Sales by channel</h1>
      <p className="mt-1 text-sm text-charcoal/55">Where revenue comes from, after platform fees</p>

      <section className="mt-8 rounded-xl bg-warmwhite border border-softline p-6">
        <div className="flex items-end gap-6 sm:gap-10 h-56 px-2">
          {a.channelStats.map((c) => (
            <div key={c.channel} className="flex-1 flex flex-col items-center gap-3 h-full justify-end group">
              <span className="text-xs text-charcoal/60 opacity-0 group-hover:opacity-100 transition-opacity">{money(c.revenue)}</span>
              <div
                className={`w-full max-w-[64px] rounded-t-md transition-all duration-300 ${c.channel === best.channel ? 'bg-clay' : 'bg-moss/70 group-hover:bg-moss'}`}
                style={{ height: `${(c.revenue / maxRev) * 100}%` }}
              />
              <span className="text-[10px] uppercase tracking-[0.12em] text-charcoal/50">{c.channel}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 overflow-x-auto rounded-xl bg-warmwhite border border-softline">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-softline text-left">
              {['Channel', 'Orders', 'Revenue', 'Platform fees', 'Net', 'Net margin'].map((h) => (
                <th key={h} className="px-5 py-3.5 text-[11px] uppercase tracking-[0.14em] font-medium text-charcoal/50">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-softline">
            {a.channelStats.map((c) => (
              <tr key={c.channel} className={c.channel === best.channel ? 'bg-clay/5' : ''}>
                <td className="px-5 py-4 text-charcoal">
                  <span className="inline-flex items-center gap-2">
                    {c.channel}
                    {c.channel === best.channel && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-clay/10 text-clay px-2 py-0.5 text-[10px] uppercase tracking-[0.1em]">
                        <Crown size={10} /> Best margin
                      </span>
                    )}
                  </span>
                </td>
                <td className="px-5 py-4 text-charcoal/70">{c.orders}</td>
                <td className="px-5 py-4 text-charcoal/70">{money(c.revenue)}</td>
                <td className="px-5 py-4 text-clay">−{money(c.fees)}</td>
                <td className="px-5 py-4 text-charcoal font-medium">{money(c.net)}</td>
                <td className="px-5 py-4 text-charcoal/80">{(c.margin * 100).toFixed(0)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="mt-4 text-xs text-charcoal/50">Fees: Website 3% · Shopify 4% · Etsy 9% · Meta 5% · In person 2%. Selling direct keeps the most of every sale. Website sales include the cart on your own site.</p>
    </div>
  )
}
