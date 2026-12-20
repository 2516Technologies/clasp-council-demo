import { PRODUCTS } from '@/data/seed'
import type { Product } from '@/data/types'
import { Handshake } from 'lucide-react'
import type { Collab } from '@/collective/data'

export const FEATURED_IDS = ['p2', 'p1', 'p3', 'p9', 'p6', 'p10']

export function ProductCard({ product, onOpen, onAdd }: { product: Product; onOpen: (p: Product) => void; onAdd: (id: string) => void }) {
  return (
    <article className="group">
      <button onClick={() => onOpen(product)} className="block w-full text-left focus-ring rounded-lg overflow-hidden" aria-label={`View ${product.name}`}>
        <div className="overflow-hidden rounded-lg bg-softline" style={{ aspectRatio: '4 / 5' }}>
          <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]" />
        </div>
      </button>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <button onClick={() => onOpen(product)} className="font-serif text-lg leading-snug text-charcoal hover:text-clay transition-colors focus-ring rounded-sm">
            {product.name}
          </button>
          <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50 mt-0.5">{product.fabric.split(',')[0]}</p>
        </div>
        <p className="font-serif text-lg text-charcoal">${product.price}</p>
      </div>
      <button onClick={() => onAdd(product.id)} className="mt-2 w-full rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-charcoal/70 transition-colors hover:border-clay hover:text-clay focus-ring">
        Add to cart
      </button>
    </article>
  )
}

export function featuredProducts() {
  return FEATURED_IDS.map((id) => PRODUCTS.find((p) => p.id === id)!).filter(Boolean)
}

export function CollabCard({ collab }: { collab: Collab }) {
  return (
    <article className="group rounded-xl bg-oat border border-clay/30 p-5 flex flex-col">
      <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-clay text-warmwhite px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em]">
        <Handshake size={10} /> Collab
      </span>
      <h3 className="font-serif text-lg leading-snug text-charcoal mt-3">{collab.title}</h3>
      <p className="mt-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/50">{collab.brands.join(' × ')}</p>
      <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{collab.note}</p>
      <p className="mt-auto pt-3 text-[11px] uppercase tracking-[0.12em] text-moss">{collab.split}</p>
    </article>
  )
}
