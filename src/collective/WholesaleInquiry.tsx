import { useState } from 'react'
import { Check, Handshake } from 'lucide-react'
import { useStore } from '@/store'

export type WholesaleFormValues = {
  buyerName: string
  company: string
  email: string
  location: string
  storeType: 'Boutique' | 'Department store' | 'Online retailer' | 'Other'
  interest: string
  message: string
}

export const STORE_TYPES: WholesaleFormValues['storeType'][] = ['Boutique', 'Department store', 'Online retailer', 'Other']

/* Inline section variant for the website Contact page */
export function WholesaleInquirySection() {
  const { addWholesaleInquiry } = useStore()
  const [f, setF] = useState<WholesaleFormValues>({ buyerName: '', company: '', email: '', location: '', storeType: 'Boutique', interest: '', message: '' })
  const [sent, setSent] = useState(false)

  return (
    <section className="mx-auto max-w-[1200px] px-5 sm:px-8 pb-16 sm:pb-24">
      <div className="rounded-xl border border-softline bg-oat/40 p-6 sm:p-8 grid lg:grid-cols-[1fr_1.4fr] gap-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay inline-flex items-center gap-2"><Handshake size={13} /> Wholesale and trade</p>
          <h2 className="font-serif text-2xl sm:text-3xl text-charcoal mt-2 leading-snug">Stock Wren &amp; Hollis in your store</h2>
          <p className="mt-3 text-sm leading-relaxed text-charcoal/65">
            We sell through a small number of like-minded shops — usually within driving distance of a coast. Minimum opening order $1,500, lines ship in two weeks.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-charcoal/65">Send the form and we will reply with the current line sheet and terms.</p>
        </div>
        {sent ? (
          <div className="flex flex-col items-center justify-center text-center border border-softline rounded-xl bg-white p-8">
            <Check size={26} strokeWidth={1.25} className="text-moss" />
            <h3 className="font-serif text-xl text-charcoal mt-4">Thank you</h3>
            <p className="mt-2 text-sm text-charcoal/65 max-w-xs leading-relaxed">Your inquiry is in the wholesale inbox. The line sheet is on its way — usually the same day.</p>
            <button onClick={() => setSent(false)} className="mt-5 rounded-md border border-softline px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-charcoal/60 hover:border-clay hover:text-clay transition-colors focus-ring">Send another</button>
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              addWholesaleInquiry({ member: 'm0', ...f })
              setSent(true)
            }}
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Buyer name</span>
                <input required value={f.buyerName} onChange={(e) => setF({ ...f, buyerName: e.target.value })} className="mt-1.5 w-full rounded-md border border-softline bg-white px-3.5 py-2.5 text-sm focus-ring" />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Company or store</span>
                <input required value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} className="mt-1.5 w-full rounded-md border border-softline bg-white px-3.5 py-2.5 text-sm focus-ring" />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Email</span>
                <input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="mt-1.5 w-full rounded-md border border-softline bg-white px-3.5 py-2.5 text-sm focus-ring" />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Location</span>
                <input required value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} placeholder="City, state or country" className="mt-1.5 w-full rounded-md border border-softline bg-white px-3.5 py-2.5 text-sm focus-ring" />
              </label>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Store type</span>
                <select value={f.storeType} onChange={(e) => setF({ ...f, storeType: e.target.value as WholesaleFormValues['storeType'] })} className="mt-1.5 w-full rounded-md border border-softline bg-white px-3 py-2.5 text-sm focus-ring">
                  {STORE_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Interested in</span>
                <input required value={f.interest} onChange={(e) => setF({ ...f, interest: e.target.value })} placeholder="e.g. the saddle leather tote" className="mt-1.5 w-full rounded-md border border-softline bg-white px-3.5 py-2.5 text-sm focus-ring" />
              </label>
            </div>
            <label className="block">
              <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Message (optional)</span>
              <textarea rows={3} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} className="mt-1.5 w-full rounded-md border border-softline bg-white px-3.5 py-2.5 text-sm resize-none focus-ring" />
            </label>
            <button type="submit" className="w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite transition-colors hover:bg-clay focus-ring">
              Send wholesale inquiry
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
