import { useState } from 'react'
import { Plus, Users, Check } from 'lucide-react'
import { useStore } from '@/store'
import { Modal } from '@/components/ui'
import { SubmitToAcButton } from './AcSubmission'

export function GroupOrders() {
  const { groupOrders, joinGroupOrder } = useStore()
  const [joinId, setJoinId] = useState<string | null>(null)
  const [startOpen, setStartOpen] = useState(false)

  const joining = groupOrders.find((o) => o.id === joinId)

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Group orders</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">Buy like a big brand</h1>
          <p className="mt-1 text-sm text-charcoal/55">Pool quantities with other members to reach prices none of us could get alone</p>
        </div>
        <button onClick={() => setStartOpen(true)} className="inline-flex items-center gap-2 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring self-start">
          <Plus size={14} /> Start a group order
        </button>
      </div>
      <div className="sm:flex sm:justify-end -mt-2 sm:mt-0">
        <SubmitToAcButton prefill={{ type: 'Group order', headline: '', description: 'Share a group order with Ac for the supplier round-up.', link: '' }} />
      </div>

      <div className="mt-8 grid lg:grid-cols-2 gap-5">
        {groupOrders.map((o) => {
          const pct = Math.round((o.committed / o.goal) * 100)
          const remaining = Math.max(0, o.goal - o.committed)
          return (
            <div key={o.id} className="rounded-xl bg-warmwhite border border-softline p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl text-charcoal">{o.item}</h3>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-charcoal/45">{o.supplier}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-charcoal/50">
                  <Users size={13} /> {o.committed} of {o.goal} {o.unit}s
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-serif text-2xl text-clay">${o.pooledPrice.toFixed(2)}</span>
                <span className="text-sm text-charcoal/50 line-through">${o.singlePrice.toFixed(2)} alone</span>
                <span className="text-[11px] uppercase tracking-[0.1em] text-charcoal/45">per {o.unit}</span>
              </div>
              <div className="mt-4 h-2 rounded-full bg-softline overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-500 ${pct >= 100 ? 'bg-moss' : 'bg-clay'}`} style={{ width: `${pct}%` }} />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-charcoal/55">
                <span>{pct}% committed</span>
                <span>Deadline {o.deadline}</span>
              </div>
              {o.joined ? (
                <p className="mt-4 inline-flex items-center gap-2 rounded-md bg-moss/10 text-moss px-4 py-2.5 text-[11px] uppercase tracking-[0.14em]">
                  <Check size={13} /> You joined this order
                </p>
              ) : (
                <div className="mt-4 flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => setJoinId(o.id)}
                    disabled={remaining === 0}
                    className="flex-1 rounded-md border border-clay/50 text-clay px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] hover:bg-clay hover:text-warmwhite transition-colors disabled:opacity-40 focus-ring"
                  >
                    Join this order
                  </button>
                  <SubmitToAcButton prefill={{ type: 'Group order', headline: o.item, description: `Group order: ${o.item} from ${o.supplier}. ${o.pooledPrice.toFixed(2)} per ${o.unit} pooled (vs ${o.singlePrice.toFixed(2)} alone). ${o.committed} of ${o.goal} committed, deadline ${o.deadline}.`, link: '' }} />
                </div>
              )}
            </div>
          )
        })}
      </div>

      {joining && (
        <JoinModal
          order={joining}
          onClose={() => setJoinId(null)}
          onJoin={(qty) => {
            joinGroupOrder(joining.id, qty)
            setJoinId(null)
          }}
        />
      )}
      {startOpen && <StartOrderModal onClose={() => setStartOpen(false)} />}
    </div>
  )
}

function JoinModal({ order, onClose, onJoin }: { order: { item: string; unit: string; pooledPrice: number; goal: number; committed: number }; onClose: () => void; onJoin: (qty: number) => void }) {
  const remaining = Math.max(1, order.goal - order.committed)
  const [qty, setQty] = useState(1)
  return (
    <Modal open onClose={onClose} label={`Join ${order.item}`}>
      <div className="p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-charcoal">Join the {order.item.toLowerCase()} order</h2>
        <p className="mt-2 text-sm text-charcoal/60">
          ${order.pooledPrice.toFixed(2)} per {order.unit} at the pooled quantity · {remaining} still needed
        </p>
        <label className="block mt-5">
          <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">How many {order.unit}s?</span>
          <input
            type="number"
            min={1}
            max={remaining}
            value={qty}
            onChange={(e) => setQty(Math.min(remaining, Math.max(1, Number(e.target.value) || 1)))}
            className="mt-1.5 w-full rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring"
          />
        </label>
        <p className="mt-3 text-sm text-charcoal/70">
          Your commitment: <span className="font-serif text-lg text-charcoal">${(qty * order.pooledPrice).toFixed(2)}</span>
        </p>
        <button onClick={() => onJoin(qty)} className="mt-5 w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
          Commit {qty} {order.unit}{qty > 1 ? 's' : ''} — demo, nothing is charged
        </button>
      </div>
    </Modal>
  )
}

function StartOrderModal({ onClose }: { onClose: () => void }) {
  const [done, setDone] = useState(false)
  return (
    <Modal open onClose={onClose} label="Start a group order" wide>
      <div className="p-6 sm:p-8">
        {done ? (
          <div className="text-center py-8">
            <Check size={26} strokeWidth={1.5} className="mx-auto text-moss" />
            <h2 className="font-serif text-2xl text-charcoal mt-4">Order started</h2>
            <p className="mt-2 text-sm text-charcoal/65">It will appear on the board once two members confirm interest — a demo formality, of course.</p>
            <button onClick={onClose} className="mt-6 w-full max-w-xs rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">Done</button>
          </div>
        ) : (
          <>
            <h2 className="font-serif text-2xl text-charcoal">Start a group order</h2>
            <form
              className="mt-5 grid sm:grid-cols-2 gap-4"
              onSubmit={(e) => {
                e.preventDefault()
                setDone(true)
              }}
            >
              <input required placeholder="Item (e.g. woven labels)" className="sm:col-span-2 rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              <input required placeholder="Supplier" className="rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              <input required placeholder="Unit (e.g. box of 50)" className="rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              <input required type="number" min={1} placeholder="Goal quantity" className="rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              <input required placeholder="Deadline (e.g. Jan 10)" className="rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              <button type="submit" className="sm:col-span-2 rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
                Post group order
              </button>
            </form>
          </>
        )}
      </div>
    </Modal>
  )
}
