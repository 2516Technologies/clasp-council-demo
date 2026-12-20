import { useState } from 'react'
import { ShoppingBag, Trash2, CreditCard, Wallet, Banknote, Check } from 'lucide-react'
import { PRODUCTS } from '@/data/seed'
import { useStore } from '@/store'
import { Drawer, Modal, money } from '@/components/ui'

export function CartDrawer({ open, onClose, onCheckout }: { open: boolean; onClose: () => void; onCheckout: () => void }) {
  const { cart, setQty } = useStore()
  const lines = cart.map((l) => ({ line: l, product: PRODUCTS.find((p) => p.id === l.productId)! })).filter((x) => x.product)
  const total = lines.reduce((s, x) => s + x.product.price * x.line.qty, 0)

  return (
    <Drawer open={open} onClose={onClose} label="Shopping cart">
      <div className="flex items-center justify-between border-b border-softline px-6 py-4">
        <h2 className="font-serif text-xl text-charcoal flex items-center gap-2">
          <ShoppingBag size={17} strokeWidth={1.5} className="text-clay" />
          Your cart
        </h2>
        <button onClick={onClose} className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50 hover:text-charcoal transition-colors focus-ring rounded-sm">
          Close
        </button>
      </div>
      {lines.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
          <ShoppingBag size={30} strokeWidth={1} className="text-softline" />
          <p className="mt-4 text-sm text-charcoal/55 leading-relaxed">Your cart is empty. The collection is small — have a look through it.</p>
          <button onClick={onClose} className="mt-5 rounded-md border border-softline px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/70 transition-colors hover:border-clay hover:text-clay focus-ring">
            Browse pieces
          </button>
        </div>
      ) : (
        <>
          <ul className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {lines.map(({ line, product }) => (
              <li key={product.id} className="flex gap-4">
                <img src={product.image} alt="" className="h-20 w-16 rounded-md object-cover bg-softline" />
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-base text-charcoal truncate">{product.name}</p>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50 mt-0.5">{product.fabric.split(',')[0]}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex items-center border border-softline rounded-md">
                      <button onClick={() => setQty(product.id, line.qty - 1)} className="px-2.5 py-1 text-charcoal/60 hover:text-charcoal focus-ring" aria-label={`Decrease ${product.name}`}>−</button>
                      <span className="px-1 text-sm text-charcoal w-6 text-center">{line.qty}</span>
                      <button onClick={() => setQty(product.id, line.qty + 1)} className="px-2.5 py-1 text-charcoal/60 hover:text-charcoal focus-ring" aria-label={`Increase ${product.name}`}>+</button>
                    </div>
                    <button onClick={() => setQty(product.id, 0)} className="text-charcoal/40 hover:text-clay transition-colors focus-ring rounded-sm" aria-label={`Remove ${product.name}`}>
                      <Trash2 size={15} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
                <p className="font-serif text-base text-charcoal">{money(product.price * line.qty)}</p>
              </li>
            ))}
          </ul>
          <div className="border-t border-softline px-6 py-5">
            <div className="flex justify-between text-sm">
              <span className="text-charcoal/60">Subtotal</span>
              <span className="font-serif text-lg text-charcoal">{money(total)}</span>
            </div>
            <p className="mt-1 text-[11px] text-charcoal/45">Shipping calculated at checkout. Free over $250.</p>
            <button onClick={onCheckout} className="mt-4 w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite transition-colors hover:bg-clay focus-ring">
              Checkout
            </button>
          </div>
        </>
      )}
    </Drawer>
  )
}

export function CheckoutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cart, placeDemoOrder } = useStore()
  const [tab, setTab] = useState<'Card' | 'PayPal' | 'Venmo'>('Card')
  const [placed, setPlaced] = useState<{ total: number } | null>(null)
  const lines = cart.map((l) => ({ line: l, product: PRODUCTS.find((p) => p.id === l.productId)! })).filter((x) => x.product)
  const total = lines.reduce((s, x) => s + x.product.price * x.line.qty, 0)

  const close = () => {
    onClose()
    setPlaced(null)
  }

  return (
    <Modal open={open} onClose={close} label="Demo checkout">
      {placed ? (
        <div className="p-8 text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-moss/10 flex items-center justify-center">
            <Check size={22} strokeWidth={1.75} className="text-moss" />
          </div>
          <h2 className="font-serif text-2xl text-charcoal mt-4">Order confirmed</h2>
          <p className="mt-2 text-sm text-charcoal/65 leading-relaxed">Thank you. Your order of {money(placed.total)} is noted in the studio ledger — it now appears in the dashboard.</p>
          <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-clay">Demo checkout, no payment taken</p>
          <button onClick={close} className="mt-6 w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite transition-colors hover:bg-clay focus-ring">
            Continue browsing
          </button>
        </div>
      ) : (
        <div className="p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-charcoal">Checkout</h2>
          <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-clay">Demo checkout, no payment taken</p>

          <div className="mt-5 space-y-2">
            {lines.map(({ line, product }) => (
              <div key={product.id} className="flex justify-between text-sm text-charcoal/75">
                <span>
                  {product.name} <span className="text-charcoal/45">× {line.qty}</span>
                </span>
                <span>{money(product.price * line.qty)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-softline pt-3 mt-3 text-sm font-medium text-charcoal">
              <span>Total</span>
              <span className="font-serif text-lg">{money(total)}</span>
            </div>
          </div>

          <div className="mt-5 flex rounded-md border border-softline overflow-hidden">
            {[
              { id: 'Card' as const, icon: <CreditCard size={14} strokeWidth={1.5} /> },
              { id: 'PayPal' as const, icon: <Wallet size={14} strokeWidth={1.5} /> },
              { id: 'Venmo' as const, icon: <Banknote size={14} strokeWidth={1.5} /> },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] uppercase tracking-[0.12em] transition-colors focus-ring ${tab === t.id ? 'bg-charcoal text-warmwhite' : 'text-charcoal/55 hover:text-charcoal'}`}
              >
                {t.icon}
                {t.id}
              </button>
            ))}
          </div>

          <form
            className="mt-5 space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              const order = placeDemoOrder(String(data.get('name') || 'Guest'), String(data.get('email') || ''))
              setPlaced({ total: order.total })
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <input name="name" required defaultValue="June Okafor" placeholder="Name" className="rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal focus-ring" />
              <input name="email" required type="email" defaultValue="june@example.com" placeholder="Email" className="rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal focus-ring" />
            </div>
            {tab === 'Card' && <input inputMode="numeric" defaultValue="4242 4242 4242 4242" placeholder="Card number" className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal focus-ring" />}
            {tab === 'PayPal' && <p className="text-xs text-charcoal/55 bg-oat/70 rounded-md px-3.5 py-3">You will be redirected to PayPal to confirm — in this demo, nothing really happens.</p>}
            {tab === 'Venmo' && <p className="text-xs text-charcoal/55 bg-oat/70 rounded-md px-3.5 py-3">Venmo handle prefilled: @june-okafor — demo only.</p>}
            <div className="grid grid-cols-2 gap-3">
              <input defaultValue="12 / 28" placeholder="MM / YY" className="rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal focus-ring" />
              <input defaultValue="123" placeholder="CVC" className="rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal focus-ring" />
            </div>
            <input defaultValue="14 Rope Walk" placeholder="Address" className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal focus-ring" />
            <button type="submit" disabled={lines.length === 0} className="w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite transition-colors hover:bg-clay disabled:opacity-40 disabled:hover:bg-charcoal focus-ring">
              Place demo order — {money(total)}
            </button>
          </form>
        </div>
      )}
    </Modal>
  )
}
