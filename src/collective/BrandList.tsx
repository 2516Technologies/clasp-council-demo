import { useRef, useState } from 'react'
import { Download, Mail, X } from 'lucide-react'
import * as XLSX from 'xlsx'
import { MEMBERS, type Member } from './data'

function brandSlug(brand: string): string {
  return brand.toLowerCase().replace(/&/g, 'and').replace(/[^a-z]+/g, '-')
}

export function BrandList({ members, limited, onShowAll, focus, onFocus, onHover, degreeOf }: {
  members: Member[]
  limited: boolean
  onShowAll: () => void
  focus: string | null
  onFocus: (id: string) => void
  onHover: (id: string | null) => void
  degreeOf: (id: string) => number
}) {
  const [dlOpen, setDlOpen] = useState(false)
  const [emailOpen, setEmailOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const dlRef = useRef<HTMLDivElement>(null)
  const [dlHold, setDlHold] = useState(false)

  const exportScope = (scope: 'view' | 'all') => {
    setDlOpen(false)
    const src = scope === 'all' ? MEMBERS : members
    const data = src.map((m) => ({
      Brand: m.brand,
      Category: m.category,
      City: m.city,
      Connections: degreeOf(m.id),
      Tags: [m.openTo.join(', '), m.seekingRetailers ? 'Seeking retailers' : '', m.openToPress ? 'Open to press' : ''].filter(Boolean).join(', '),
    }))
    const name = 'accessories-council-network'
    try {
      const ws = XLSX.utils.json_to_sheet(data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Brands')
      XLSX.writeFile(wb, `${name}.xlsx`)
    } catch {
      const header = Object.keys(data[0] ?? { Brand: '' })
      const csv = [header.join(','), ...data.map((d) => header.map((h) => `"${String((d as Record<string, unknown>)[h]).replace(/"/g, '""')}"`).join(','))].join('\n')
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `${name}.csv`
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  const closeDl = () => {
    setDlOpen(false)
    setDlHold(false)
  }

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-serif text-xl text-charcoal">Brands</h2>
        <div className="ml-auto flex items-center gap-2">
          <div className="relative" ref={dlRef} onMouseLeave={() => dlHold && closeDl()}>
            <button onClick={() => setDlOpen((o) => !o)} aria-expanded={dlOpen} className="inline-flex items-center gap-1.5 rounded-md border border-softline bg-warmwhite px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:text-charcoal transition-colors focus-ring">
              <Download size={12} strokeWidth={1.75} /> Download to Excel
            </button>
            {dlOpen && (
              <div className="absolute right-0 top-full z-30 mt-1.5 w-52 rounded-lg border border-hairline bg-white py-1.5 shadow-lg">
                <button onMouseEnter={() => setDlHold(true)} onClick={() => exportScope('view')} className="block w-full px-4 py-2 text-left text-sm text-charcoal hover:bg-oat/50 transition-colors focus-ring">Current list ({members.length})</button>
                <button onMouseEnter={() => setDlHold(true)} onClick={() => exportScope('all')} className="block w-full px-4 py-2 text-left text-sm text-charcoal hover:bg-oat/50 transition-colors focus-ring">All members ({MEMBERS.length})</button>
              </div>
            )}
          </div>
          <button onClick={() => setEmailOpen(true)} className="inline-flex items-center gap-1.5 rounded-md border border-softline bg-warmwhite px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:text-charcoal transition-colors focus-ring">
            <Mail size={12} strokeWidth={1.75} /> Email me this list
          </button>
        </div>
      </div>

      <p className="mt-3 text-xs text-charcoal/50">
        Showing {members.length} of {MEMBERS.length}
        {limited && (
          <>
            {' '}
            <button onClick={onShowAll} className="text-clay underline underline-offset-2 hover:text-charcoal focus-ring rounded-sm">Show all</button>
          </>
        )}
      </p>

      <div className="mt-3 overflow-x-auto rounded-xl border border-softline bg-warmwhite">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-softline bg-oat text-left text-[11px] uppercase tracking-[0.12em] text-charcoal/55">
              <th className="px-4 py-2.5 font-medium">Brand</th>
              <th className="px-4 py-2.5 font-medium">Category</th>
              <th className="px-4 py-2.5 font-medium">City</th>
              <th className="px-4 py-2.5 font-medium">Connections</th>
              <th className="px-4 py-2.5 font-medium">Tags</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr
                key={m.id}
                onMouseEnter={() => onHover(m.id)}
                onMouseLeave={() => onHover(null)}
                onClick={() => onFocus(m.id)}
                className={`cursor-pointer border-b border-hairline/60 last:border-0 transition-colors ${focus === m.id ? 'bg-leaf-sel/50' : 'hover:bg-oat/60'}`}
              >
                <td className="px-4 py-3 font-medium text-charcoal">{m.brand}</td>
                <td className="px-4 py-3 text-charcoal/70">{m.category}</td>
                <td className="px-4 py-3 text-charcoal/70">{m.city}</td>
                <td className="px-4 py-3 tabular-nums text-charcoal/70">{degreeOf(m.id)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {m.seekingRetailers && <span className="rounded-full border border-inputline text-charcoal/60 px-2 py-0.5 text-[10px] uppercase tracking-[0.08em]">Seeking retailers</span>}
                    {m.openToPress && <span className="rounded-full border border-inputline text-charcoal/60 px-2 py-0.5 text-[10px] uppercase tracking-[0.08em]">Open to press</span>}
                    {!m.seekingRetailers && !m.openToPress && <span className="text-xs text-charcoal/35">None</span>}
                  </div>
                </td>
              </tr>
            ))}
            {members.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-charcoal/45">No members match the current selection.</td></tr>}
          </tbody>
        </table>
      </div>

      {emailOpen && <EmailListModal count={members.length} onClose={() => setEmailOpen(false)} onSent={(scope) => { setEmailOpen(false); setToast(scope === 'all' ? `List of all ${MEMBERS.length} members sent to karen@accessoriescouncil.org` : 'List sent to karen@accessoriescouncil.org') }} />}
      {toast && <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-charcoal px-5 py-2.5 text-sm text-warmwhite shadow-lg" role="status">{toast}</div>}
    </section>
  )
}

function EmailListModal({ count, onClose, onSent }: { count: number; onClose: () => void; onSent: (scope: 'view' | 'all') => void }) {
  const [scope, setScope] = useState<'view' | 'all'>('view')
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-charcoal/30" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl bg-warmwhite p-6 shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 text-charcoal/40 hover:text-charcoal focus-ring" aria-label="Close">
          <X size={16} />
        </button>
        <h2 className="font-serif text-2xl text-charcoal">Email me this list</h2>
        <p className="mt-2 text-sm text-charcoal/60">We will send a spreadsheet of the brand list to your inbox.</p>
        <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Send to</p>
        <input readOnly value="karen@accessoriescouncil.org" className="mt-1.5 w-full rounded-md border border-softline bg-oat/50 px-3 py-2.5 text-sm text-charcoal/70" />
        <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Which members?</p>
        <div className="mt-1.5 space-y-1.5">
          <label className="flex items-center gap-2 text-sm text-charcoal/80">
            <input type="radio" name="nl-scope" checked={scope === 'view'} onChange={() => setScope('view')} className="w-3.5 h-3.5 accent-clay" />
            Current list ({count} member{count === 1 ? '' : 's'})
          </label>
          <label className="flex items-center gap-2 text-sm text-charcoal/80">
            <input type="radio" name="nl-scope" checked={scope === 'all'} onChange={() => setScope('all')} className="w-3.5 h-3.5 accent-clay" />
            All members ({MEMBERS.length})
          </label>
        </div>
        <button onClick={() => onSent(scope)} className="mt-5 w-full rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
          Send
        </button>
        <p className="mt-3 text-[11px] text-charcoal/40">Demo only. Nothing is sent.</p>
      </div>
    </div>
  )
}
