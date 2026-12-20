import { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, Users, Repeat } from 'lucide-react'
import type { Analytics } from './analytics'
import { money, Skeleton } from '@/components/ui'

export function StatCards({ a }: { a: Analytics }) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(t)
  }, [])
  if (loading)
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[110px] rounded-xl" />
        ))}
      </div>
    )
  const pct = (oldV: number, newV: number) => (oldV ? Math.round(((newV - oldV) / oldV) * 100) : 0)
  const cards = [
    { label: 'Revenue this month', value: money(a.revenueThisMonth), delta: pct(a.revenueLastMonth, a.revenueThisMonth), icon: DollarSign },
    { label: 'Orders', value: String(a.orderCount), delta: 12, icon: ShoppingBag },
    { label: 'New leads', value: String(a.newLeads), delta: 25, icon: Users },
    { label: 'Repeat buyers', value: String(a.repeatBuyers), delta: 8, icon: Repeat },
  ]
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="rounded-xl bg-warmwhite border border-softline p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">{c.label}</p>
            <c.icon size={15} strokeWidth={1.5} className="text-clay" />
          </div>
          <p className="font-serif text-3xl text-charcoal mt-3">{c.value}</p>
          <p className={`mt-1.5 flex items-center gap-1 text-xs ${c.delta >= 0 ? 'text-moss' : 'text-clay'}`}>
            {c.delta >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {c.delta >= 0 ? '+' : ''}
            {c.delta}% vs last month
          </p>
        </div>
      ))}
    </div>
  )
}
