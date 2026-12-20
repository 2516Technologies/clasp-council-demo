import { useMemo } from 'react'
import { Crown, Moon, Sun, RefreshCcw } from 'lucide-react'
import { useStore } from '@/store'
import { daysSince, money } from '@/components/ui'
import type { Contact } from '@/data/types'

export type SegmentId = 'vip' | 'lapsed' | 'spring' | 'reorder'

export const SEGMENTS: { id: SegmentId; name: string; description: string; match: (c: Contact[]) => Contact[] }[] = [
  {
    id: 'vip',
    name: 'VIP customers',
    description: 'Lifetime value of $400 or more',
    match: (cs) => cs.filter((c) => c.value >= 400 && (c.status === 'Customer' || c.status === 'Wholesale')),
  },
  {
    id: 'lapsed',
    name: 'Lapsed',
    description: 'No order in 90 days or more',
    match: (cs) => cs.filter((c) => c.type === 'Retail' && c.retail && c.retail.orders.length > 0 && daysSince(c.lastContact) >= 90),
  },
  {
    id: 'spring',
    name: 'Spring batch buyers',
    description: 'Pre-ordered or bought from the spring batch',
    match: (cs) => cs.filter((c) => c.retail?.orders.some((o) => /aug|jul|jun/i.test(o)) || (c.wholesale && c.wholesale.season.includes('SS'))),
  },
  {
    id: 'reorder',
    name: 'Wholesale due to reorder',
    description: 'Reorder date within 30 days',
    match: (cs) => cs.filter((c) => c.wholesale && c.wholesale.reorder !== '—'),
  },
]

const ICONS: Record<SegmentId, typeof Crown> = { vip: Crown, lapsed: Moon, spring: Sun, reorder: RefreshCcw }

export function Segments({ onPick }: { onPick: (id: SegmentId) => void }) {
  const { contacts } = useStore()
  const counts = useMemo(() => Object.fromEntries(SEGMENTS.map((s) => [s.id, s.match(contacts).length])), [contacts])
  const totalValue = useMemo(
    () => Object.fromEntries(SEGMENTS.map((s) => [s.id, s.match(contacts).reduce((sum, c) => sum + c.value, 0)])),
    [contacts]
  )

  return (
    <div className="mt-8">
      <p className="text-sm text-charcoal/55">Ready-made groups of your people. Click one to filter the People list.</p>
      <div className="mt-6 grid sm:grid-cols-2 gap-4">
        {SEGMENTS.map((s) => {
          const Icon = ICONS[s.id]
          return (
            <button
              key={s.id}
              onClick={() => onPick(s.id)}
              className="group rounded-xl bg-warmwhite border border-softline p-6 text-left transition-all hover:border-clay hover:shadow-sm focus-ring"
            >
              <div className="flex items-center justify-between">
                <Icon size={18} strokeWidth={1.5} className="text-clay" />
                <span className="font-serif text-3xl text-charcoal">{counts[s.id]}</span>
              </div>
              <h3 className="font-serif text-xl text-charcoal mt-4 group-hover:text-clay transition-colors">{s.name}</h3>
              <p className="mt-1 text-sm text-charcoal/55">{s.description}</p>
              <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-charcoal/45">
                {s.id === 'reorder' || s.id === 'spring' ? `${money(totalValue[s.id])} in pipeline value` : `${money(totalValue[s.id])} combined value`}
              </p>
            </button>
          )
        })}
      </div>
    </div>
  )
}
