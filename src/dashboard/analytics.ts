import { useMemo } from 'react'
import { CHANNEL_FEES, PRODUCTS } from '@/data/seed'
import type { Channel, Order } from '@/data/types'
import { useStore } from '@/store'

export type ChannelStat = { channel: Channel; orders: number; revenue: number; fees: number; net: number; margin: number }

export function useAnalytics() {
  const { orders, demoOrders, contacts } = useStore()

  return useMemo(() => {
    const revenueOf = (os: Order[]) => os.reduce((s, o) => s + o.qty * PRODUCTS.find((p) => p.id === o.productId)!.price, 0)

    const revenueThisMonth = revenueOf(orders.filter((o) => o.week >= 9))
    const revenueLastMonth = revenueOf(orders.filter((o) => o.week >= 5 && o.week <= 8))

    const channelStats: ChannelStat[] = (Object.keys(CHANNEL_FEES) as Channel[]).map((channel) => {
      const os = orders.filter((o) => o.channelId === channel)
      const revenue = revenueOf(os)
      const fees = revenue * CHANNEL_FEES[channel]
      return { channel, orders: os.length, revenue, fees, net: revenue - fees, margin: revenue ? (revenue - fees) / revenue : 0 }
    })

    const weekly = Array.from({ length: 12 }, (_, i) => revenueOf(orders.filter((o) => o.week === i + 1)))

    const unitCounts = new Map<string, number>()
    for (const o of orders) unitCounts.set(o.productId, (unitCounts.get(o.productId) ?? 0) + o.qty)
    const topProducts = [...unitCounts.entries()]
      .map(([id, units]) => {
        const p = PRODUCTS.find((x) => x.id === id)!
        return { id, name: p.name, image: p.image, units, revenue: units * p.price }
      })
      .sort((a, b) => b.units - a.units)
      .slice(0, 5)

    const demoRevenue = demoOrders.reduce((s, o) => s + o.total, 0)
    const newLeads = contacts.filter((c) => c.status === 'New').length
    const repeatBuyers = contacts.filter((c) => c.status === 'Customer' && (c.retail?.orders.length ?? 0) > 1).length

    // CRM digest facts
    const wholesaleDue = contacts.filter((c) => c.wholesale && c.wholesale.reorder !== '—').length
    const wholesaleDueValue = contacts.filter((c) => c.wholesale && c.wholesale.reorder !== '—').reduce((s, c) => s + c.value, 0)
    const instagramLeads = contacts.filter((c) => c.retail?.source === 'Instagram')
    const eventLeads = contacts.filter((c) => c.retail?.source === 'Event')
    const igConverted = instagramLeads.filter((c) => c.status === 'Customer').length
    const evConverted = eventLeads.filter((c) => c.status === 'Customer').length

    return {
      revenue12: revenueOf(orders) + demoRevenue,
      revenueThisMonth: revenueThisMonth + demoRevenue,
      revenueLastMonth,
      orderCount: orders.length + demoOrders.length,
      newLeads,
      repeatBuyers,
      channelStats,
      weekly: weekly.map((w, i) => (i === 11 ? w + demoRevenue : w)),
      topProducts,
      contacts,
      crmFacts: { wholesaleDue, wholesaleDueValue, igConverted, evConverted, instagramLeads: instagramLeads.length, eventLeads: eventLeads.length },
    }
  }, [orders, demoOrders, contacts])
}

export type Analytics = ReturnType<typeof useAnalytics>
