import { Modal } from '@/components/ui'
import type { Product } from '@/data/types'

export function ProductModal({ product, onClose, onAdd }: { product: Product | null; onClose: () => void; onAdd: (id: string) => void }) {
  if (!product) return null
  return (
    <Modal open={!!product} onClose={onClose} label={`${product.name} details`} wide>
      <div className="grid sm:grid-cols-2">
        <div className="bg-softline" style={{ aspectRatio: '4 / 5' }}>
          <img src={product.image} alt={product.name} className="h-full w-full object-cover sm:rounded-l-xl" />
        </div>
        <div className="p-6 sm:p-8 flex flex-col">
          <p className="text-[11px] uppercase tracking-[0.18em] text-clay">Wren &amp; Hollis</p>
          <h2 className="font-serif text-3xl mt-2 text-charcoal">{product.name}</h2>
          <p className="font-serif text-xl mt-1 text-charcoal/80">${product.price}</p>
          <p className="mt-4 text-sm leading-relaxed text-charcoal/70">{product.tagline}</p>
          <dl className="mt-6 space-y-3 text-sm">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Material</dt>
              <dd className="mt-0.5 text-charcoal/85">{product.fabric}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Size</dt>
              <dd className="mt-0.5 text-charcoal/85">{product.fit}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Care</dt>
              <dd className="mt-0.5 text-charcoal/85">{product.care}</dd>
            </div>
          </dl>
          <div className="mt-auto pt-6">
            <button
              onClick={() => {
                onAdd(product.id)
                onClose()
              }}
              className="w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite transition-colors hover:bg-clay focus-ring"
            >
              Add to cart — ${product.price}
            </button>
            <p className="mt-3 text-center text-[11px] text-charcoal/45">Ships in 2–3 days, wrapped in paper, never plastic.</p>
          </div>
        </div>
      </div>
    </Modal>
  )
}
