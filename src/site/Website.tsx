 import { useState } from 'react'
import { ArrowRight, Mail, Instagram, Menu, X, ShoppingBag } from 'lucide-react'
import { PRODUCTS } from '@/data/seed'
import type { Product } from '@/data/types'
import { useStore } from '@/store'
import { Reveal } from '@/components/ui'
import { ProductCard, featuredProducts, CollabCard } from './ProductCard'
import { ProductModal } from './ProductModal'
import { Lookbook } from './Lookbook'
import { CartDrawer, CheckoutModal } from './CartCheckout'
import { RequestSiteModal } from './SiteRequest'
import { WholesaleInquirySection } from '@/collective/WholesaleInquiry'

export type SitePage = 'home' | 'products' | 'lookbook' | 'wholesale' | 'contact'

const NAV: { id: SitePage; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'products', label: 'Products' },
  { id: 'lookbook', label: 'Lookbook' },
  { id: 'wholesale', label: 'Wholesale' },
  { id: 'contact', label: 'Contact' },
]

export function Website({ page, setPage, onDemoClasp }: { page: SitePage; setPage: (p: SitePage) => void; onDemoClasp: () => void }) {
  const { addToCart, cart } = useStore()
  const [selected, setSelected] = useState<Product | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [siteReqOpen, setSiteReqOpen] = useState(false)
  const cartCount = cart.reduce((s, l) => s + l.qty, 0)

  const open = (p: Product) => setSelected(p)

  return (
    <div className="bg-warmwhite min-h-screen">
      <header className="sticky top-0 z-30 bg-warmwhite/95 backdrop-blur border-b border-softline">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 h-12 flex items-center justify-between">
          <nav className="hidden sm:flex items-center gap-7">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => setPage(n.id)}
                className={`text-[11px] uppercase tracking-[0.16em] transition-colors focus-ring rounded-sm ${page === n.id ? 'text-clay' : 'text-charcoal/60 hover:text-charcoal'}`}
              >
                {n.label}
              </button>
            ))}
          </nav>
          <button className="sm:hidden p-1 -ml-1 focus-ring rounded-sm" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            {menuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
          </button>
          <p className="hidden sm:block text-[11px] uppercase tracking-[0.16em] text-charcoal/45">Small batch · Leather &amp; brass</p>
          <div className="flex items-center gap-3">
            <button
              onClick={onDemoClasp}
              className="hidden sm:inline-flex rounded-md border border-charcoal/25 px-3 py-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-charcoal hover:text-charcoal transition-colors focus-ring whitespace-nowrap"
            >
              Log in to Clasp
            </button>
            <button
              onClick={() => setSiteReqOpen(true)}
              className="rounded-md bg-charcoal px-3 py-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring whitespace-nowrap"
            >
              <span className="hidden sm:inline">Request a site like this</span>
              <span className="sm:hidden">Request a site</span>
            </button>
            <button onClick={() => setCartOpen(true)} className="relative p-1.5 text-charcoal/70 hover:text-clay transition-colors focus-ring rounded-full" aria-label={`Cart, ${cartCount} items`}>
              <ShoppingBag size={17} strokeWidth={1.5} />
              {cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-clay text-warmwhite text-[10px] leading-4 text-center">{cartCount}</span>}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="sm:hidden border-t border-softline bg-warmwhite px-5 py-3 flex flex-col gap-1">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => {
                  setPage(n.id)
                  setMenuOpen(false)
                }}
                className={`text-left py-2 text-[12px] uppercase tracking-[0.16em] ${page === n.id ? 'text-clay' : 'text-charcoal/70'}`}
              >
                {n.label}
              </button>
            ))}
            <button
              onClick={() => {
                setMenuOpen(false)
                onDemoClasp()
              }}
              className="text-left py-2 text-[12px] uppercase tracking-[0.16em] text-charcoal/70"
            >
              Log in to Clasp
            </button>
          </nav>
        )}
      </header>

      {page === 'home' && <Home onOpen={open} onNav={setPage} />}
      {page === 'products' && <ProductsPage onOpen={open} />}
      {page === 'lookbook' && <Lookbook />}
      {page === 'wholesale' && <WholesalePage />}
      {page === 'contact' && <Contact />}

      <ProductModal product={selected} onClose={() => setSelected(null)} onAdd={addToCart} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onCheckout={() => { setCartOpen(false); setCheckoutOpen(true) }} />
      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
      {siteReqOpen && <RequestSiteModal onClose={() => setSiteReqOpen(false)} />}
      <Footer onNav={setPage} onRequestSite={() => setSiteReqOpen(true)} onDemoClasp={onDemoClasp} />
    </div>
  )
}

function Home({ onOpen, onNav }: { onOpen: (p: Product) => void; onNav: (p: SitePage) => void }) {
  const { addToCart, collabs } = useStore()
  const acceptedCollabs = collabs.filter(
    (c) => (c.status === 'Accepted' || c.status === 'Live') && c.brands.includes('Wren & Hollis')
  )
  return (
    <main>
      <section className="relative h-[420px] sm:h-[68vh] min-h-0 sm:min-h-[420px] max-h-[640px] overflow-hidden">
        <img src="https://images.pexels.com/photos/18252577/pexels-photo-18252577.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop" alt="Wren Ashby, founder of Wren & Hollis, at her leather workbench" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-charcoal/20 to-charcoal/10" />
        <div className="relative h-full mx-auto max-w-[1200px] px-5 sm:px-8 flex flex-col justify-end pb-14 sm:pb-20">
          <p className="text-[11px] uppercase tracking-[0.22em] text-warmwhite/80">Woman-founded · Leather bags, belts and brass, made in small runs</p>
          <h1 className="font-serif text-warmwhite text-4xl sm:text-7xl leading-[1.05] mt-3 max-w-2xl">
            Made slowly,
            <br />
            by hand. Worn for years.
          </h1>
          <div className="mt-7">
            <button onClick={() => onNav('products')} className="group inline-flex items-center gap-2 rounded-md bg-warmwhite px-6 py-3 text-[12px] uppercase tracking-[0.16em] text-charcoal transition-colors hover:bg-clay hover:text-warmwhite focus-ring">
              Shop the collection
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 sm:py-24">
        <Reveal>
          <p className="font-serif text-2xl sm:text-3xl leading-snug text-charcoal max-w-2xl mx-auto text-center">
            Wren &amp; Hollis is a woman-founded, two-person studio making leather bags, belts and brass jewelry by hand. We work in small batches, in runs of sixty, and nothing sits in a warehouse.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 sm:px-8 pb-16 sm:pb-24">
        <Reveal>
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-serif text-3xl sm:text-4xl text-charcoal">Featured pieces</h2>
            <button onClick={() => onNav('products')} className="text-[11px] uppercase tracking-[0.16em] text-clay hover:text-charcoal transition-colors focus-ring rounded-sm">
              View all 12
            </button>
          </div>
        </Reveal>
        <div className="grid grid-products lg:grid-cols-3 gap-x-5 gap-y-10">
          {acceptedCollabs.map((c) => (
            <Reveal key={c.id}>
              <CollabCard collab={c} />
            </Reveal>
          ))}
          {featuredProducts().map((p, i) => (
            <Reveal key={p.id} delay={i * 60}>
              <ProductCard product={p} onOpen={onOpen} onAdd={addToCart} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative h-[320px] sm:h-[380px] overflow-hidden">
        <img src="https://images.pexels.com/photos/6661907/pexels-photo-6661907.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop" alt="Hands of the founder crafting a leather bag in the studio" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-charcoal/35" />
        <Reveal className="relative h-full flex flex-col items-center justify-center text-center px-5">
          <p className="text-[11px] uppercase tracking-[0.22em] text-warmwhite/85">Arriving March</p>
          <h2 className="font-serif text-warmwhite text-4xl sm:text-5xl mt-3">The Spring batch</h2>
          <p className="mt-3 text-warmwhite/85 text-sm max-w-md leading-relaxed">Twelve pieces in vegetable-tanned leather and solid brass. Sixty of each, then they are gone.</p>
          <button onClick={() => onNav('contact')} className="mt-6 rounded-md border border-warmwhite/70 px-6 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite transition-colors hover:bg-warmwhite hover:text-charcoal focus-ring">
            Join the list
          </button>
        </Reveal>
      </section>

      <EmailSignup />
    </main>
  )
}

function ProductsPage({ onOpen }: { onOpen: (p: Product) => void }) {
  const { addToCart } = useStore()
  return (
    <main className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 sm:py-16">
      <Reveal>
        <p className="text-[11px] uppercase tracking-[0.2em] text-clay">The collection</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-charcoal mt-2">Twelve pieces, twice a year</h1>
        <p className="mt-3 text-charcoal/65 text-sm leading-relaxed max-w-xl">Every piece is made by hand in our studio from material we can name the origin of. When a run sells through, it is retired.</p>
      </Reveal>
      <div className="mt-10 grid grid-products gap-x-5 gap-y-10">
        {PRODUCTS.map((p, i) => (
          <Reveal key={p.id} delay={(i % 4) * 50}>
            <ProductCard product={p} onOpen={onOpen} onAdd={addToCart} />
          </Reveal>
        ))}
      </div>
    </main>
  )
}

function EmailSignup() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  return (
    <section className="border-t border-softline bg-oat">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14 sm:py-20 text-center">
        <Reveal>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Letters from the studio</p>
          <h2 className="font-serif text-3xl sm:text-4xl text-charcoal mt-2">Two letters a season. Nothing more.</h2>
          {done ? (
            <p className="mt-6 text-sm text-moss">Thank you — you are on the list. Watch for a note from the studio soon.</p>
          ) : (
            <form
              className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
              onSubmit={(e) => {
                e.preventDefault()
                if (email.includes('@')) setDone(true)
              }}
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 rounded-md border border-softline bg-warmwhite px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/40 focus-ring"
              />
              <button type="submit" className="rounded-md bg-charcoal px-6 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite transition-colors hover:bg-clay focus-ring">
                Subscribe
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  )
}

function WholesalePage() {
  return (
    <main className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 sm:py-16">
      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        <Reveal>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Wholesale and trade</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-charcoal mt-2">Stock Wren &amp; Hollis</h1>
          <div className="mt-8 space-y-6 text-sm leading-relaxed text-charcoal/70 max-w-md">
            <p>We sell through a small number of stockists who care about provenance as much as we do. Terms are plain, reorders are quick, and every account talks to us directly.</p>
            <div className="space-y-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Line sheet</p>
                <p className="text-charcoal/85">Request the current line sheet and we will send it the same week.</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Minimum order</p>
                <p className="text-charcoal/85">$1,500 opening order · $800 reorder, 6+ units per style.</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Lead time</p>
                <p className="text-charcoal/85">4–6 weeks made to order; drop pieces ship within 2 weeks.</p>
              </div>
            </div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/45">Wholesale terms are 50% deposit, balance on shipment. Net-30 for accounts after the first season.</p>
          </div>
        </Reveal>
        <ContactForm defaultType="Wholesale" />
      </div>
      <div className="mt-16">
        <WholesaleInquirySection />
      </div>
    </main>
  )
}

function Contact() {
  return (
    <main className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 sm:py-16">
      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        <Reveal>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Contact</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-charcoal mt-2">Come say hello</h1>
          <div className="mt-8 space-y-6 text-sm leading-relaxed text-charcoal/70 max-w-md">
            <p>The studio is open Tuesday through Friday, 9am to 4pm, for studio visits and fitting appointments. Knock twice — the founder's bench is loud.</p>
            <div className="space-y-1">
              <p className="text-charcoal/85">14 Rope Walk, Studio 2</p>
              <p className="text-charcoal/85">hello@wrenandhollis.example</p>
            </div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/45">Wholesale inquiries welcome — line sheet on request.</p>
          </div>
        </Reveal>
        <ContactForm />
      </div>
      <div className="mt-16">
        <WholesaleInquirySection />
      </div>
    </main>
  )
}

function ContactForm({ defaultType }: { defaultType?: 'Retail' | 'Wholesale' | 'Press' | 'Custom order' }) {
  const { addContactFromForm } = useStore()
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', inquiryType: (defaultType ?? 'Retail') as 'Retail' | 'Wholesale' | 'Press' | 'Custom order', message: '' })

  return (
    <Reveal delay={100}>
          {sent ? (
            <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center border border-softline rounded-xl bg-oat/50 p-8">
              <Mail size={28} strokeWidth={1.25} className="text-moss" />
              <h2 className="font-serif text-2xl text-charcoal mt-4">Thank you</h2>
              <p className="mt-2 text-sm text-charcoal/65 max-w-xs leading-relaxed">Your note is in the studio inbox. We reply within two working days, usually sooner.</p>
            </div>
          ) : (
            <form
              className="space-y-4 border border-softline rounded-xl p-6 sm:p-8 bg-warmwhite"
              onSubmit={(e) => {
                e.preventDefault()
                addContactFromForm(form)
                setSent(true)
              }}
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Name</span>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5 w-full rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal bg-warmwhite focus-ring" />
                </label>
                <label className="block">
                  <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Email</span>
                  <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5 w-full rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal bg-warmwhite focus-ring" />
                </label>
              </div>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Inquiry type</span>
                <select value={form.inquiryType} onChange={(e) => setForm({ ...form, inquiryType: e.target.value as typeof form.inquiryType })} className="mt-1.5 w-full rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal bg-warmwhite focus-ring">
                  {['Retail', 'Wholesale', 'Press', 'Custom order'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Message</span>
                <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1.5 w-full rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal bg-warmwhite resize-none focus-ring" />
              </label>
              <button type="submit" className="w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite transition-colors hover:bg-clay focus-ring">
                Send message
              </button>
            </form>
          )}
    </Reveal>
  )
}

export function Footer({ onNav, onRequestSite, onDemoClasp }: { onNav: (p: SitePage) => void; onRequestSite: () => void; onDemoClasp: () => void }) {
  return (
    <footer className="bg-charcoal text-warmwhite/75">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12">
        <div className="flex flex-col sm:flex-row justify-between gap-8">
          <div>
            <p className="font-serif text-2xl text-warmwhite">Wren &amp; Hollis</p>
            <p className="mt-2 text-sm max-w-xs leading-relaxed">Small-batch leather bags, belts and brass jewelry, made by hand in a studio by the harbour.</p>
            <div className="mt-4 flex gap-3">
              <Instagram size={16} strokeWidth={1.5} className="hover:text-warmwhite cursor-pointer transition-colors" aria-label="Instagram" />
              <Mail size={16} strokeWidth={1.5} className="hover:text-warmwhite cursor-pointer transition-colors" aria-label="Email" />
            </div>
          </div>
          <nav className="flex flex-col gap-2 text-sm">
            <span className="text-[11px] uppercase tracking-[0.16em] text-warmwhite/50 mb-1">Visit</span>
            {NAV.map((n) => (
              <button key={n.id} onClick={() => onNav(n.id)} className="text-left hover:text-warmwhite transition-colors focus-ring rounded-sm w-fit">
                {n.label}
              </button>
            ))}
            <span className="text-[11px] uppercase tracking-[0.16em] text-warmwhite/50 mt-3 mb-1">Built on Clasp</span>
            <button onClick={onRequestSite} className="text-left text-clay hover:text-warmwhite transition-colors focus-ring rounded-sm w-fit">
              Request a site like this
            </button>
          </nav>
        </div>
        <div className="mt-10 pt-6 border-t border-warmwhite/10 flex flex-col sm:flex-row justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-warmwhite/40">
          <p>© 2026 Wren &amp; Hollis</p>
          <button onClick={onDemoClasp} className="hover:text-warmwhite transition-colors focus-ring rounded-sm w-fit">Log in to Clasp</button>
        </div>
        <p className="mt-6 text-center text-[11px] uppercase tracking-[0.14em] text-warmwhite/40">
          Site by{' '}
          <a
            href="https://2516technologies.com"
            target="_blank"
            rel="noreferrer"
            className="hover:text-warmwhite transition-colors focus-ring rounded-sm"
          >
            2516 Technologies
          </a>
        </p>
      </div>
    </footer>
  )
}