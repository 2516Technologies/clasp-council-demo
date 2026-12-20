import { useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { Reveal } from '@/components/ui'

const LOOKS = [
  { src: 'https://images.pexels.com/photos/4452639/pexels-photo-4452639.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop', caption: 'Weekend carry — tote, wallet and brass, packed for the coast.' },
  { src: 'https://images.pexels.com/photos/18252577/pexels-photo-18252577.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop', caption: 'Wren at the bench, working a hide for the December market.' },
  { src: 'https://images.pexels.com/photos/6661907/pexels-photo-6661907.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop', caption: 'Founder hands at work — screws, set and stitched to hold.' },
  { src: 'https://images.pexels.com/photos/4452508/pexels-photo-4452508.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop', caption: 'The maker’s bench — awl, knife and a hide mid-cut.' },
  { src: 'https://images.pexels.com/photos/9267588/pexels-photo-9267588.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop', caption: 'Three bags, one batch, no two hides alike.' },
  { src: 'https://images.pexels.com/photos/33428433/pexels-photo-33428433.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop', caption: 'Saddle stitched by hand, edges burnished and waxed.' },
  { src: 'https://images.pexels.com/photos/10474291/pexels-photo-10474291.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop', caption: 'Casting and finishing the brass at the bench.' },
  { src: 'https://images.pexels.com/photos/37076982/pexels-photo-37076982.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop', caption: 'The bench where every strap is cut, still running.' },
  { src: 'https://images.pexels.com/photos/4452393/pexels-photo-4452393.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop', caption: 'Card wallets and a camera, ready to ship.' },
]

export function Lookbook() {
  const [open, setOpen] = useState<number | null>(null)
  const close = () => setOpen(null)
  const step = (d: number) => setOpen((o) => (o === null ? o : (o + d + LOOKS.length) % LOOKS.length))

  return (
    <main className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 sm:py-16">
      <Reveal>
        <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Lookbook</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-charcoal mt-2">Brass and leather</h1>
        <p className="mt-3 text-charcoal/65 text-sm leading-relaxed max-w-xl">Bags, belts and jewelry photographed at the studio and along the coast, unretouched. Click any image to look closer.</p>
      </Reveal>
      <div className="mt-10 columns-1 sm:columns-2 lg:columns-3 gap-5 [column-fill:balance]">
        {LOOKS.map((l, i) => (
          <Reveal key={l.src} className="mb-5 break-inside-avoid" delay={(i % 3) * 60}>
            <button onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-lg focus-ring" aria-label={`Open ${l.caption}`}>
              <img src={l.src} alt={l.caption} loading="lazy" className="w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]" style={{ aspectRatio: '3 / 2' }} />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/70 to-transparent p-4 pt-8 text-left text-[12px] text-warmwhite opacity-0 transition-opacity duration-300 group-hover:opacity-100">{l.caption}</span>
            </button>
          </Reveal>
        ))}
      </div>

      {open !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-10" role="dialog" aria-modal="true" aria-label="Lookbook lightbox">
          <div className="absolute inset-0 bg-charcoal/85 backdrop-blur-sm animate-fade-in" onClick={close} />
          <button onClick={close} aria-label="Close" className="absolute top-4 right-4 z-10 p-2 rounded-full text-warmwhite/70 hover:text-warmwhite transition-colors focus-ring">
            <X size={22} strokeWidth={1.5} />
          </button>
          <button onClick={() => step(-1)} aria-label="Previous" className="absolute left-3 sm:left-8 z-10 p-2 rounded-full text-warmwhite/70 hover:text-warmwhite transition-colors focus-ring">
            <ChevronLeft size={28} strokeWidth={1.25} />
          </button>
          <button onClick={() => step(1)} aria-label="Next" className="absolute right-3 sm:right-8 z-10 p-2 rounded-full text-warmwhite/70 hover:text-warmwhite transition-colors focus-ring">
            <ChevronRight size={28} strokeWidth={1.25} />
          </button>
          <figure className="relative max-w-3xl w-full animate-rise" onClick={(e) => e.stopPropagation()}>
            <img src={LOOKS[open].src} alt={LOOKS[open].caption} className="w-full rounded-lg object-cover" style={{ aspectRatio: '3 / 2' }} />
            <figcaption className="mt-3 text-center text-sm text-warmwhite/80">{LOOKS[open].caption}</figcaption>
          </figure>
        </div>
      )}
    </main>
  )
}
