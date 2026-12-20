import { useState } from 'react'
import { Check } from 'lucide-react'
import { useStore } from '@/store'

export const SITE_CATEGORIES = ['Optical', 'Jewelry', 'Footwear', 'Handbags', 'Hats and hair', 'Belts and small leather goods', 'Materials', 'Other accessories']
const STUCK_OPTIONS = ['Getting online', 'Updating my site', 'Design', 'Other']
const TIMELINE_OPTIONS = ['As soon as possible', 'In the next couple of months', 'This year', 'Just exploring']

export function RequestSiteModal({ onClose }: { onClose: () => void }) {
  const { addSiteRequest } = useStore()
  const [sent, setSent] = useState(false)
  const [f, setF] = useState({
    brand: '',
    category: SITE_CATEGORIES[0],
    url: '',
    stuck: STUCK_OPTIONS[0],
    timeline: TIMELINE_OPTIONS[1],
  })

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label="Request a site like this">
      <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-[2px] animate-fade-in" onClick={onClose} />
      <div className="relative bg-warmwhite w-full sm:max-w-md h-[100dvh] sm:h-auto sm:max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-xl shadow-2xl animate-rise">
        <div className="sticky top-0 z-20 flex sm:hidden items-center justify-between px-5 h-14 bg-warmwhite/95 backdrop-blur border-b border-softline">
          <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/60 truncate pr-3">Request a site like this</span>
          <button onClick={onClose} aria-label="Close" className="p-2 -mr-2 shrink-0 text-charcoal/60 hover:text-charcoal transition-colors focus-ring">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>
        <button onClick={onClose} aria-label="Close" className="hidden sm:flex absolute top-4 right-4 z-10 p-2 rounded-full text-charcoal/60 hover:text-charcoal hover:bg-oat transition-colors focus-ring">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
        <div className="p-6 sm:p-8">
          {sent ? (
            <div className="text-center py-6">
              <Check size={26} strokeWidth={1.25} className="mx-auto text-moss" />
              <h2 className="font-serif text-2xl text-charcoal mt-4">Request received</h2>
              <p className="mt-2 text-sm text-charcoal/65 leading-relaxed">Thank you. Your note is on the Clasp team's list — we will reply with next steps and a quote for a site like this one.</p>
              <button onClick={onClose} className="mt-6 w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">Close</button>
            </div>
          ) : (
            <>
              <h2 className="font-serif text-2xl text-charcoal">Request a site like this</h2>
              <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-clay">Clasp builds sites like this one for small brands</p>
              <form
                className="mt-5 space-y-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  addSiteRequest(f)
                  setSent(true)
                }}
              >
                <input required value={f.brand} onChange={(e) => setF({ ...f, brand: e.target.value })} placeholder="Brand name" className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal bg-warmwhite focus-ring" />
                <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className="w-full rounded-md border border-softline px-3 py-2.5 text-sm text-charcoal bg-warmwhite focus-ring">
                  {SITE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <input value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="Current site URL (optional)" className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm text-charcoal bg-warmwhite focus-ring" />
                <select value={f.stuck} onChange={(e) => setF({ ...f, stuck: e.target.value })} className="w-full rounded-md border border-softline px-3 py-2.5 text-sm text-charcoal bg-warmwhite focus-ring">
                  {STUCK_OPTIONS.map((s) => <option key={s}>{s}</option>)}
                </select>
                <select value={f.timeline} onChange={(e) => setF({ ...f, timeline: e.target.value })} className="w-full rounded-md border border-softline px-3 py-2.5 text-sm text-charcoal bg-warmwhite focus-ring">
                  {TIMELINE_OPTIONS.map((t) => <option key={t}>{t}</option>)}
                </select>
                <button type="submit" className="w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
                  Send request
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
