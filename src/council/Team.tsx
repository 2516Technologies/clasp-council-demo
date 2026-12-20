import { useEffect, useState } from 'react'
import { Check, Minus, Plus, X } from 'lucide-react'
import { PageHeading, StaffAvatar, Toast } from '@/council/parts'
import { STAFF } from '@/council/staff'
import { useStore } from '@/store'

const ACCESS_CHIPS = ['Directory', 'Network', 'Events', 'Billing', 'Messages']

const ROLE_GUIDE: Array<{ role: string; can: string[]; cannot: string[] }> = [
  { role: 'Admin', can: ['Directory', 'Network', 'Events', 'Billing', 'Messages'], cannot: [] },
  { role: 'Manager', can: ['Directory', 'Network', 'Events', 'Messages'], cannot: ['Billing'] },
  { role: 'Viewer', can: ['Directory', 'Network'], cannot: ['Events', 'Billing', 'Messages'] },
]

const STAFF_ACCESS: Record<string, string[]> = {
  s1: ['Directory', 'Network', 'Events', 'Billing', 'Messages'],
  s2: ['Directory', 'Network', 'Events', 'Messages'],
  s3: ['Directory', 'Network', 'Events', 'Messages'],
  s4: ['Directory', 'Network', 'Billing', 'Messages'],
  s5: ['Directory', 'Network', 'Messages'],
  s6: ['Directory', 'Network', 'Messages'],
}

const TAGGED_THREADS: Record<string, number> = { s2: 1, s3: 2, s4: 2, s5: 1, s6: 0 }
const OPEN_TASKS: Record<string, number> = { s1: 3, s2: 5, s3: 4, s4: 6, s5: 2, s6: 3 }

export function CouncilTeam() {
  const { councilThreads } = useStore()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])
  const taggedIn = (staffId: string) => councilThreads.filter((t) => t.taggedWith.includes(staffId)).length || TAGGED_THREADS[staffId] || 0
  return (
    <div>
      <PageHeading eyebrow="Team" title="Council staff" description="Who does what, who can see what, and who is on the hook for what." badge="included" />
      <section className="mt-8 rounded-xl border border-softline bg-warmwhite p-5">
        <h2 className="font-serif text-xl text-charcoal">Role guide</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-softline text-left text-[11px] uppercase tracking-[0.12em] text-charcoal/50">
                <th className="py-2 pr-4">Role</th>
                {ACCESS_CHIPS.map((c) => <th key={c} className="py-2 pr-4 font-medium">{c}</th>)}
                <th className="py-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              {ROLE_GUIDE.map((r) => (
                <tr key={r.role} className="border-b border-hairline/60 last:border-0">
                  <td className="py-2.5 pr-4 font-medium text-charcoal">{r.role}</td>
                  {ACCESS_CHIPS.map((c) => (
                    <td key={c} className="py-2.5 pr-4">
                      {r.can.includes(c) ? <Check size={15} className="text-moss" /> : <Minus size={15} className="text-charcoal/25" />}
                    </td>
                  ))}
                  <td className="py-2.5 text-charcoal/55">{r.cannot.length ? `No access: ${r.cannot.join(', ')}` : 'Full access'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <div className="mt-6 flex justify-end">
        <button onClick={() => setInviteOpen(true)} className="inline-flex items-center gap-1.5 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
          <Plus size={13} /> Invite teammate
        </button>
      </div>
      <section className="mt-4 space-y-3">
        {STAFF.map((s) => (
          <article key={s.id} className="rounded-xl border border-softline bg-warmwhite p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <StaffAvatar name={s.name} size={44} />
                <div>
                  <p className="font-serif text-lg text-charcoal leading-tight">{s.name}</p>
                  <p className="text-xs text-charcoal/55">{s.role}</p>
                  <p className="mt-0.5 text-xs text-charcoal/45">{s.email}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-xs text-charcoal/55">Tagged in <b className="text-charcoal">{taggedIn(s.id)}</b> thread{taggedIn(s.id) === 1 ? '' : 's'}</span>
                <span className="text-xs text-charcoal/55"><b className="text-charcoal">{OPEN_TASKS[s.id]}</b> open tasks</span>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {ACCESS_CHIPS.map((c) => (
                <span key={c} className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] whitespace-nowrap ${STAFF_ACCESS[s.id].includes(c) ? 'bg-moss/10 text-moss' : 'bg-greyf text-charcoal/40'}`}>
                  {c}
                </span>
              ))}
            </div>
          </article>
        ))}
      </section>
      {inviteOpen && (
        <InviteTeammateForm
          onClose={() => setInviteOpen(false)}
          onInvite={(name, email) => { setInviteOpen(false); setToast(`Invite queued for ${name} at ${email}. Demo only, nothing was sent.`) }}
        />
      )}
      {toast && <Toast msg={toast} />}
    </div>
  )
}

function InviteTeammateForm({ onClose, onInvite }: { onClose: () => void; onInvite: (name: string, email: string) => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Viewer')
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-charcoal/30" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl bg-warmwhite p-6 shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 text-charcoal/40 hover:text-charcoal focus-ring" aria-label="Close">
          <X size={16} />
        </button>
        <h2 className="font-serif text-2xl text-charcoal">Invite teammate</h2>
        <label className="mt-4 block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Blake" className="mt-1 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
        </label>
        <label className="mt-3 block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Email at accessoriescouncil.org</span>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jordan@accessoriescouncil.org" className="mt-1 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
        </label>
        <label className="mt-3 block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Role</span>
          <select value={role} onChange={(e) => setRole(e.target.value)} className="mt-1 w-full rounded-md border border-softline bg-warmwhite px-3 py-2.5 text-sm text-charcoal focus-ring">
            {ROLE_GUIDE.map((r) => <option key={r.role}>{r.role}</option>)}
          </select>
        </label>
        <button
          onClick={() => onInvite(name || 'New teammate', email || 'new@accessoriescouncil.org')}
          className="mt-5 w-full rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring"
        >
          Send invite
        </button>
        <p className="mt-3 text-[11px] text-charcoal/40">Demo only. Nothing is sent.</p>
      </div>
    </div>
  )
}
