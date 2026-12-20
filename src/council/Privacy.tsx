import { useMemo, useState } from 'react'
import { Download, Search, Shield } from 'lucide-react'
import * as XLSX from 'xlsx'
import { PageHeading, Toast } from '@/council/parts'
import { MEMBERS } from '@/collective/data'
import { useStore } from '@/store'
import type { ConsentType } from '@/council/staff'

const TYPES: ConsentType[] = ['Directory listing', 'Network visibility', 'Email communications', 'Analytics sharing']
const brandOf = (id: string) => MEMBERS.find((m) => m.id === id)?.brand ?? id

export function CouncilPrivacy() {
  const { consentLog, withdrawConsent } = useStore()
  const [type, setType] = useState<'all' | ConsentType>('all')
  const [status, setStatus] = useState<'all' | 'Active' | 'Withdrawn'>('all')
  const [q, setQ] = useState('')
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const fire = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }
  const rows = useMemo(
    () =>
      consentLog
        .filter((c) => (type === 'all' || c.type === type) && (status === 'all' || c.status === status))
        .filter((c) => !q || brandOf(c.memberId).toLowerCase().includes(q.toLowerCase())),
    [consentLog, type, status, q]
  )
  const exportLog = () => {
    const data = rows.map((c) => ({
      Member: brandOf(c.memberId),
      'Consent type': c.type,
      'Opted in': c.optedIn,
      Source: c.source,
      Status: c.status,
    }))
    try {
      const ws = XLSX.utils.json_to_sheet(data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Consent log')
      XLSX.writeFile(wb, 'consent-log.xlsx')
    } catch {
      const header = Object.keys(data[0] ?? { Member: '' })
      const csv = [header.join(','), ...data.map((d) => header.map((h) => `"${String((d as Record<string, unknown>)[h]).replace(/"/g, '""')}"`).join(','))].join('\n')
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'consent-log.csv'
      a.click()
      URL.revokeObjectURL(url)
    }
    fire('Consent log exported.')
  }
  const confirmRow = confirmId ? consentLog.find((c) => c.id === confirmId) : null
  return (
    <div>
      <div className="max-w-2xl">
        <PageHeading eyebrow="Privacy" title="A member-first partnership" description="The Council only sees what members choose to share." badge="included" />
        <div className="mt-8 space-y-4 text-sm leading-relaxed text-charcoal/70">
          <p>Members opt in before they join the network. They can update or remove their profile information at any time.</p>
          <div className="rounded-xl border border-softline bg-warmwhite p-5">
            <h2 className="font-serif text-xl text-charcoal">The Council can see</h2>
            <p className="mt-2">A member profile, shared tags, confirmed connections and aggregate traffic across opted-in member sites.</p>
          </div>
          <div className="rounded-xl border border-softline bg-warmwhite p-5">
            <h2 className="font-serif text-xl text-charcoal">Members keep private</h2>
            <p className="mt-2">Sales, revenue, customer data and any fields marked private remain with the member.</p>
          </div>
        </div>
      </div>
      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl text-charcoal">Consent log</h2>
          <button onClick={exportLog} className="inline-flex items-center gap-1.5 rounded-md border border-softline px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/65 hover:border-clay hover:text-clay transition-colors focus-ring">
            <Download size={13} /> Export log
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className="relative">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/35" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search members…" className="w-52 rounded-md border border-softline bg-warmwhite py-2 pl-8 pr-3 text-sm focus-ring" />
          </label>
          <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="rounded-md border border-softline bg-warmwhite px-3 py-2 text-sm text-charcoal focus-ring">
            <option value="all">All consent types</option>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="rounded-md border border-softline bg-warmwhite px-3 py-2 text-sm text-charcoal focus-ring">
            <option value="all">All statuses</option>
            <option>Active</option>
            <option>Withdrawn</option>
          </select>
          <span className="ml-auto text-xs text-charcoal/50">{rows.length} of {consentLog.length} entries</span>
        </div>
        <div className="mt-4 overflow-x-auto rounded-xl border border-softline bg-warmwhite">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b border-softline bg-oat text-left text-[11px] uppercase tracking-[0.12em] text-charcoal/55">
                <th className="px-4 py-2.5 font-medium">Member</th>
                <th className="px-4 py-2.5 font-medium">Consent type</th>
                <th className="px-4 py-2.5 font-medium">Opted in</th>
                <th className="px-4 py-2.5 font-medium">Source</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium" />
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-b border-hairline/60 last:border-0 hover:bg-oat/40">
                  <td className="px-4 py-3 font-medium text-charcoal">{brandOf(c.memberId)}</td>
                  <td className="px-4 py-3 text-charcoal/70">{c.type}</td>
                  <td className="px-4 py-3 text-charcoal/70">{c.optedIn}</td>
                  <td className="px-4 py-3 text-charcoal/70">{c.source}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] ${c.status === 'Active' ? 'bg-moss/10 text-moss' : 'bg-clay/10 text-clay'}`}>{c.status}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {c.status === 'Active' && (
                      <button onClick={() => setConfirmId(c.id)} className="inline-flex items-center gap-1.5 rounded-md border border-softline px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-charcoal/65 hover:border-clay hover:text-clay transition-colors focus-ring">
                        <Shield size={12} /> Mark withdrawn
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-charcoal/45">No consent entries match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
      {confirmRow && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-charcoal/30" onClick={() => setConfirmId(null)} />
          <div className="relative w-full max-w-sm rounded-xl bg-warmwhite p-6 shadow-2xl">
            <h2 className="font-serif text-xl text-charcoal">Withdraw consent?</h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal/65">
              {brandOf(confirmRow.memberId)}: {confirmRow.type.toLowerCase()} will be marked Withdrawn. The member will no longer appear in features that rely on this consent.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => { withdrawConsent(confirmRow.id); setConfirmId(null); fire(`Consent withdrawn for ${brandOf(confirmRow.memberId)}.`) }}
                className="rounded-md bg-clay px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-white hover:opacity-90 focus-ring"
              >
                Yes, withdraw
              </button>
              <button onClick={() => setConfirmId(null)} className="rounded-md border border-softline px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/65 hover:text-charcoal focus-ring">Cancel</button>
            </div>
          </div>
        </div>
      )}
      {toast && <Toast msg={toast} />}
    </div>
  )
}
