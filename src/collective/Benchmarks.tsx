import { Lock, TrendingUp } from 'lucide-react'
import { BENCHMARKS } from '@/collective/data'
import { useStore } from '@/store'
import { Toggle } from './Privacy'

export function Benchmarks({ onGoPrivacy }: { onGoPrivacy: () => void }) {
  const { settings } = useStore()
  const on = settings.benchmarks

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Benchmarks</p>
      <h1 className="font-serif text-3xl text-charcoal mt-1">How you compare, gently</h1>
      <p className="mt-1 text-sm text-charcoal/55 max-w-xl">
        Anonymous, aggregated, and only useful — never competitive. Shown only when 5 or more members contribute. Never shows prices, costs, margins, inventory or customer lists.
      </p>

      {!on ? (
        <div className="mt-8 rounded-xl border border-dashed border-softline bg-warmwhite/60 p-10 text-center">
          <Lock size={26} strokeWidth={1.25} className="mx-auto text-charcoal/30" />
          <h2 className="font-serif text-2xl text-charcoal mt-4">Benchmarks are switched off</h2>
          <p className="mt-2 text-sm text-charcoal/55 max-w-sm mx-auto leading-relaxed">You are not contributing your anonymous numbers, so the comparison is hidden for you and every other member. Turn it on whenever you like — it takes one toggle.</p>
          <button onClick={onGoPrivacy} className="mt-6 rounded-md bg-charcoal px-6 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
            Open privacy settings
          </button>
        </div>
      ) : (
        <div className="mt-8 grid sm:grid-cols-2 gap-5">
          {BENCHMARKS.map((b) => {
            const you = b.unit === '$' ? `$${b.you}` : `${b.you}${b.unit}`
            const med = b.unit === '$' ? `$${b.median}` : `${b.median}${b.unit}`
            const better = b.you >= b.median
            return (
              <div key={b.label} className="rounded-xl bg-warmwhite border border-softline p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">{b.label}</h3>
                  <TrendingUp size={15} strokeWidth={1.5} className={better ? 'text-moss' : 'text-clay'} />
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <p className="font-serif text-4xl text-charcoal">{you}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-clay">You</p>
                  </div>
                  <div className="text-right">
                    <p className="font-serif text-2xl text-charcoal/45">{med}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-charcoal/40">Community median</p>
                  </div>
                </div>
                <div className="mt-5 h-2 rounded-full bg-softline overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 ${better ? 'bg-moss' : 'bg-clay'}`} style={{ width: `${Math.min(100, (b.you / Math.max(b.you, b.median)) * 100)}%` }} />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-charcoal/55">
                  {better ? 'You are ahead of' : 'You are a little behind'} the community median. {b.label === 'Repeat-buyer rate' && 'Your handwritten notes are likely doing their work.'}
                  {b.label === 'Average order value' && 'Bundles and the complete-the-look collab tend to lift this.'}
                  {b.label === 'Share of sales — own website' && 'Selling direct keeps the most of every sale.'}
                  {b.label === 'Wholesale reorder rate' && 'Your reorder cadence with stockists is healthier than most.'}
                </p>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-6 rounded-lg bg-oat/70 border border-softline px-5 py-4">
        <Toggle id="benchmarks-inline" label="Share anonymous benchmarks" description="Turn this off any time. Aggregates only — never your raw numbers." />
      </div>
    </div>
  )
}
