import { useMemo, useState } from 'react'
import { Check, FileText, Paperclip, Receipt, Send, X } from 'lucide-react'
import * as XLSX from 'xlsx'
import { PageHeading, Toast } from '@/council/parts'
import { MEMBERS } from '@/collective/data'
import { MEMBER_DETAILS } from '@/council/memberDetails'
import { STAFF } from '@/council/staff'

type DuesStatus = 'Paid' | 'Due' | 'Overdue' | 'Free'
type Dues = { id: string; member: string; level: string; status: DuesStatus; amount: number; lastPayment: string; dueDate: string }

// One dataset feeds Renewals, Members and Invoices so the numbers stay consistent.
const DUES: Dues[] = MEMBERS.map((m, i) => {
  const det = MEMBER_DETAILS[m.id as keyof typeof MEMBER_DETAILS]
  const level = det?.level ?? 'Brand'
  const statuses: DuesStatus[] = ['Paid', 'Paid', 'Due', 'Paid', 'Free', 'Paid', 'Paid', 'Overdue', 'Paid', 'Due', 'Paid', 'Free', 'Paid', 'Overdue', 'Paid', 'Paid', 'Due', 'Paid', 'Paid', 'Free', 'Paid', 'Paid', 'Due', 'Paid', 'Paid', 'Overdue', 'Paid', 'Paid', 'Due', 'Paid', 'Free']
  const status = statuses[i % statuses.length]
  const base = { Brand: 420, Retailer: 350, Supplier: 380 }[level] ?? 420
  const amount = status === 'Free' ? 0 : base
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const paidIdx = (i * 3 + 2) % 12
  const lastPayment = status === 'Paid' ? `${months[paidIdx]} 3, 2025` : status === 'Free' ? 'N/a' : 'Not yet'
  const dueIdx = (i * 5 + 9) % 60
  const dueDate = status === 'Free' ? 'N/a' : `${months[dueIdx % 12]} ${10 + (dueIdx % 18)}`
  return { id: m.id, member: m.brand, level, status, amount, lastPayment, dueDate }
})

type Invoice = { id: string; member: string; number: string; amount: number; issued: string; due: string; status: 'Sent' | 'Paid' | 'Void' }

const SEED_INVOICES: Invoice[] = [
  { id: 'inv1', member: 'Fern & Fable', number: 'AC-2025-1041', amount: 420, issued: 'Dec 1', due: 'Jan 1', status: 'Sent' },
  { id: 'inv2', member: 'Coastal Tannery', number: 'AC-2025-1042', amount: 380, issued: 'Nov 28', due: 'Dec 28', status: 'Paid' },
  { id: 'inv3', member: 'Hearth & Hollow', number: 'AC-2025-1043', amount: 420, issued: 'Nov 20', due: 'Dec 20', status: 'Sent' },
  { id: 'inv4', member: 'Molde', number: 'AC-2025-1044', amount: 350, issued: 'Nov 12', due: 'Dec 12', status: 'Void' },
]

type Expense = { id: string; date: string; category: 'Events' | 'Travel' | 'Software' | 'Marketing' | 'Office'; amount: number; by: string; status: 'Pending' | 'Approved' | 'Reimbursed' }

const SEED_EXPENSES: Expense[] = [
  { id: 'ex1', date: 'Dec 14', category: 'Events', amount: 640, by: 'Marcus Lowell', status: 'Pending' },
  { id: 'ex2', date: 'Dec 11', category: 'Travel', amount: 285, by: 'Karen Giberson', status: 'Approved' },
  { id: 'ex3', date: 'Dec 8', category: 'Software', amount: 89, by: 'Dana Okafor', status: 'Reimbursed' },
  { id: 'ex4', date: 'Dec 4', category: 'Marketing', amount: 410, by: 'Elena Brooks', status: 'Pending' },
  { id: 'ex5', date: 'Nov 30', category: 'Office', amount: 64, by: 'Tom Reyes', status: 'Reimbursed' },
  { id: 'ex6', date: 'Nov 22', category: 'Events', amount: 1120, by: 'Marcus Lowell', status: 'Reimbursed' },
]

const MONTHLY_SPEND: Array<{ month: string; total: number }> = [
  { month: 'Jul', total: 1180 }, { month: 'Aug', total: 940 }, { month: 'Sep', total: 1620 },
  { month: 'Oct', total: 1310 }, { month: 'Nov', total: 2040 }, { month: 'Dec', total: 2420 },
]

const fmt = (n: number) => `$${n.toLocaleString('en-US')}`

type Tab = 'renewals' | 'members' | 'invoices' | 'reminders' | 'expenses'

export function CouncilBilling() {
  const [tab, setTab] = useState<Tab>('renewals')
  const [toast, setToast] = useState<string | null>(null)
  const fire = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }
  const tabs: Array<[Tab, string]> = [['renewals', 'Renewals'], ['members', 'Members'], ['invoices', 'Invoices'], ['reminders', 'Reminders'], ['expenses', 'Team expenses']]
  return (
    <div>
      <PageHeading eyebrow="Billing" title="Dues, invoices and expenses" description="Everything the Council collects and spends, in one place." badge="addon" />
      <div className="mt-6 flex flex-wrap gap-1 rounded-lg border border-softline bg-warmwhite p-1">
        {tabs.map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className={`rounded-md px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] transition-colors focus-ring ${tab === id ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'renewals' && <Renewals onFire={fire} />}
      {tab === 'members' && <MembersTab />}
      {tab === 'invoices' && <Invoices onFire={fire} />}
      {tab === 'reminders' && <Reminders onFire={fire} />}
      {tab === 'expenses' && <Expenses onFire={fire} />}
      {toast && <Toast msg={toast} />}
    </div>
  )
}

function Renewals({ onFire }: { onFire: (m: string) => void }) {
  const [reminded, setReminded] = useState<string[]>([])
  const rows = DUES.filter((d) => d.status === 'Due' || d.status === 'Overdue')
  const total = rows.reduce((s, r) => s + r.amount, 0)
  return (
    <section className="mt-6">
      <p className="text-sm text-charcoal/70">
        <b>{rows.length}</b> renewals due in the next 60 days, totalling <b className="tabular-nums">{fmt(total)}</b>.
      </p>
      <div className="mt-4 overflow-x-auto rounded-xl border border-softline bg-warmwhite">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr className="border-b border-softline bg-oat text-left text-[11px] uppercase tracking-[0.12em] text-charcoal/55">
              <th className="px-4 py-2.5 font-medium">Member</th>
              <th className="px-4 py-2.5 font-medium">Level</th>
              <th className="px-4 py-2.5 font-medium">Due date</th>
              <th className="px-4 py-2.5 font-medium">Amount</th>
              <th className="px-4 py-2.5 font-medium" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-hairline/60 last:border-0 hover:bg-oat/40">
                <td className="px-4 py-3 font-medium text-charcoal">{r.member}</td>
                <td className="px-4 py-3 text-charcoal/70">{r.level}</td>
                <td className="px-4 py-3 text-charcoal/70">{r.dueDate}</td>
                <td className="px-4 py-3 tabular-nums text-charcoal/70">{fmt(r.amount)}</td>
                <td className="px-4 py-3 text-right">
                  {reminded.includes(r.id) ? <span className="text-xs text-moss">Reminder sent</span> : (
                    <button onClick={() => { setReminded((p) => [...p, r.id]); onFire(`Renewal reminder queued for ${r.member}. Demo only, nothing was sent.`) }} className="inline-flex items-center gap-1.5 rounded-md border border-softline px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-charcoal/65 hover:border-clay hover:text-clay transition-colors focus-ring">
                      <Send size={12} /> Send reminder
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-charcoal/45">Nothing due in the next 60 days.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function MembersTab() {
  const [status, setStatus] = useState<'all' | DuesStatus>('all')
  const [q, setQ] = useState('')
  const rows = DUES.filter((d) => (status === 'all' || d.status === status) && (!q || d.member.toLowerCase().includes(q.toLowerCase())))
  const chip = (s: DuesStatus) => s === 'Paid' || s === 'Free' ? 'bg-moss/10 text-moss' : s === 'Due' ? 'bg-oat text-charcoal/65' : 'bg-clay/10 text-clay'
  return (
    <section className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'Paid', 'Due', 'Overdue', 'Free'] as const).map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={`rounded-full border px-3.5 py-1.5 text-[11px] uppercase tracking-[0.12em] transition-colors focus-ring ${status === s ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-softline bg-warmwhite text-charcoal/60 hover:text-charcoal'}`}>
            {s === 'all' ? 'All' : s}
          </button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search members…" className="ml-auto w-52 rounded-md border border-softline bg-warmwhite px-3 py-2 text-sm focus-ring" />
      </div>
      <div className="overflow-x-auto rounded-xl border border-softline bg-warmwhite">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-softline bg-oat text-left text-[11px] uppercase tracking-[0.12em] text-charcoal/55">
              <th className="px-4 py-2.5 font-medium">Member</th>
              <th className="px-4 py-2.5 font-medium">Level</th>
              <th className="px-4 py-2.5 font-medium">Dues status</th>
              <th className="px-4 py-2.5 font-medium">Amount</th>
              <th className="px-4 py-2.5 font-medium">Last payment</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-hairline/60 last:border-0 hover:bg-oat/40">
                <td className="px-4 py-3 font-medium text-charcoal">{r.member}</td>
                <td className="px-4 py-3 text-charcoal/70">{r.level}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] ${chip(r.status)}`}>{r.status}</span></td>
                <td className="px-4 py-3 tabular-nums text-charcoal/70">{r.amount ? fmt(r.amount) : 'Free'}</td>
                <td className="px-4 py-3 text-charcoal/70">{r.lastPayment}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Invoices({ onFire }: { onFire: (m: string) => void }) {
  const [invoices, setInvoices] = useState<Invoice[]>(SEED_INVOICES)
  const [open, setOpen] = useState(false)
  const [paid, setPaid] = useState<string[]>([])
  const rows = invoices
  return (
    <section className="mt-6 space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
          <Receipt size={13} /> New invoice
        </button>
      </div>
      <div className="overflow-x-auto rounded-xl border border-softline bg-warmwhite">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-softline bg-oat text-left text-[11px] uppercase tracking-[0.12em] text-charcoal/55">
              <th className="px-4 py-2.5 font-medium">Invoice</th>
              <th className="px-4 py-2.5 font-medium">Member</th>
              <th className="px-4 py-2.5 font-medium">Amount</th>
              <th className="px-4 py-2.5 font-medium">Issued</th>
              <th className="px-4 py-2.5 font-medium">Due</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const voided = r.status === 'Void'
              const isPaid = r.status === 'Paid' || paid.includes(r.id)
              return (
                <tr key={r.id} className={`border-b border-hairline/60 last:border-0 ${voided ? 'opacity-45' : 'hover:bg-oat/40'}`}>
                  <td className="px-4 py-3 font-mono text-xs text-charcoal/80">{r.number}</td>
                  <td className="px-4 py-3 font-medium text-charcoal">{r.member}</td>
                  <td className="px-4 py-3 tabular-nums text-charcoal/70">{fmt(r.amount)}</td>
                  <td className="px-4 py-3 text-charcoal/70">{r.issued}</td>
                  <td className="px-4 py-3 text-charcoal/70">{r.due}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] ${voided ? 'bg-greyf text-charcoal/40' : isPaid ? 'bg-moss/10 text-moss' : 'bg-oat text-charcoal/65'}`}>{voided ? 'Void' : isPaid ? 'Paid' : 'Sent'}</span>
                  </td>
                  <td className="px-4 py-3">
                    {!voided && !isPaid && (
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button onClick={() => onFire(`Payment link for ${r.number} copied. Demo only.`)} className="rounded-md border border-softline px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-charcoal/65 hover:border-clay hover:text-clay transition-colors focus-ring">Copy pay link</button>
                        <button onClick={() => { setPaid((p) => [...p, r.id]); onFire(`${r.number} marked paid.`) }} className="rounded-md border border-softline px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-charcoal/65 hover:border-moss hover:text-moss transition-colors focus-ring">Mark paid</button>
                        <button onClick={() => { setInvoices((inv) => inv.map((x) => (x.id === r.id ? { ...x, status: 'Void' } : x))); onFire(`${r.number} voided.`) }} className="rounded-md border border-softline px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-charcoal/65 hover:border-clay hover:text-clay transition-colors focus-ring">Void</button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {open && <NewInvoiceModal onClose={() => setOpen(false)} onSend={(inv) => { setInvoices((p) => [inv, ...p]); setOpen(false); onFire(`Invoice ${inv.number} sent to ${inv.member}. Demo only, nothing was sent.`) }} />}
    </section>
  )
}

function NewInvoiceModal({ onClose, onSend }: { onClose: () => void; onSend: (inv: Invoice) => void }) {
  const seedCount = SEED_INVOICES.length
  const [member, setMember] = useState(MEMBERS[0].brand)
  const [lines, setLines] = useState<Array<{ label: string; amount: string }>>([{ label: 'Annual dues', amount: '420' }])
  const [due, setDue] = useState('Jan 15')
  const [notes, setNotes] = useState('')
  const total = lines.reduce((s, l) => s + (Number(l.amount) || 0), 0)
  const setLine = (i: number, patch: Partial<{ label: string; amount: string }>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)))
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-charcoal/30" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-warmwhite p-6 shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 text-charcoal/40 hover:text-charcoal focus-ring" aria-label="Close"><X size={16} /></button>
        <h2 className="font-serif text-2xl text-charcoal">New invoice</h2>
        <label className="mt-4 block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Member</span>
          <select value={member} onChange={(e) => setMember(e.target.value)} className="mt-1 w-full rounded-md border border-softline bg-white px-3 py-2.5 text-sm focus-ring">
            {MEMBERS.map((m) => <option key={m.id}>{m.brand}</option>)}
          </select>
        </label>
        <div className="mt-3">
          <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Line items</span>
          {lines.map((l, i) => (
            <div key={i} className="mt-2 flex gap-2">
              <input value={l.label} onChange={(e) => setLine(i, { label: e.target.value })} placeholder="Description" className="min-w-0 flex-1 rounded-md border border-softline px-3 py-2 text-sm focus-ring" />
              <input value={l.amount} onChange={(e) => setLine(i, { amount: e.target.value.replace(/[^0-9.]/g, '') })} inputMode="decimal" className="w-24 rounded-md border border-softline px-3 py-2 text-sm tabular-nums focus-ring" />
              {lines.length > 1 && <button onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className="px-2 text-charcoal/40 hover:text-clay focus-ring" aria-label="Remove line"><X size={14} /></button>}
            </div>
          ))}
          <button onClick={() => setLines((ls) => [...ls, { label: '', amount: '' }])} className="mt-2 text-[11px] uppercase tracking-[0.12em] text-clay hover:text-charcoal focus-ring rounded-sm">+ Add line</button>
        </div>
        <label className="mt-3 block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Due date</span>
          <input value={due} onChange={(e) => setDue(e.target.value)} placeholder="Jan 15" className="mt-1 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
        </label>
        <label className="mt-3 block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Notes</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Optional note on the invoice" className="mt-1 w-full resize-none rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
        </label>
        <p className="mt-3 text-sm text-charcoal">Total: <b className="tabular-nums">{fmt(total)}</b></p>
        <button onClick={() => onSend({ id: `inv-${Date.now()}`, member, number: `AC-2025-${1041 + seedCount + 1}`, amount: total, issued: 'Dec 15', due, status: 'Sent' })} className="mt-4 w-full rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
          <span className="inline-flex items-center gap-1.5"><Send size={13} /> Send invoice</span>
        </button>
        <p className="mt-3 text-[11px] text-charcoal/40">Demo only. No email goes out.</p>
      </div>
    </div>
  )
}

const REMINDER_TOGGLES = [
  ['7 days before due date', true],
  ['On the due date', true],
  ['7 days after due date', false],
  ['14 days after due date', false],
] as const

function Reminders({ onFire }: { onFire: (m: string) => void }) {
  const [on, setOn] = useState<Record<string, boolean>>(Object.fromEntries(REMINDER_TOGGLES.map(([label, def]) => [label, def])))
  const [template, setTemplate] = useState('Hi {{member}},\n\nYour annual Council dues of {{amount}} are due on {{dueDate}}. You can pay by card or check from your member billing page.\n\nThank you,\nAccessories Council')
  const [confirming, setConfirming] = useState(false)
  const overdue = DUES.filter((d) => d.status === 'Overdue')
  const preview = (member = 'Fern & Fable', amount = '$420', dueDate = 'Jan 1') => template.replace('{{member}}', member).replace('{{amount}}', amount).replace('{{dueDate}}', dueDate)
  return (
    <section className="mt-6 grid gap-5 lg:grid-cols-[1fr_0.9fr] items-start">
      <div className="space-y-5">
        <div className="rounded-xl border border-softline bg-warmwhite p-5">
          <h2 className="font-serif text-xl text-charcoal">Automatic reminders</h2>
          <div className="mt-3 space-y-2.5">
            {REMINDER_TOGGLES.map(([label]) => (
              <label key={label} className="flex items-center justify-between gap-3 text-sm text-charcoal/75">
                {label}
                <button
                  role="switch"
                  aria-checked={on[label]}
                  onClick={() => setOn((o) => ({ ...o, [label]: !o[label] }))}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus-ring ${on[label] ? 'bg-plum' : 'bg-charcoal/20'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on[label] ? 'left-[22px]' : 'left-0.5'}`} />
                </button>
              </label>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-softline bg-warmwhite p-5">
          <h2 className="font-serif text-xl text-charcoal">Message template</h2>
          <textarea value={template} onChange={(e) => setTemplate(e.target.value)} rows={7} className="mt-3 w-full resize-none rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
          <p className="mt-2 text-xs text-charcoal/45">Merge fields: {'{{member}}'}, {'{{amount}}'}, {'{{dueDate}}'}</p>
        </div>
        <div className="rounded-xl border border-softline bg-warmwhite p-5">
          <h2 className="font-serif text-xl text-charcoal">Overdue members</h2>
          <p className="mt-2 text-sm text-charcoal/65">{overdue.length} member{overdue.length === 1 ? '' : 's'} overdue, {fmt(overdue.reduce((s, r) => s + r.amount, 0))} outstanding.</p>
          {!confirming ? (
            <button onClick={() => setConfirming(true)} disabled={overdue.length === 0} className="mt-3 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors disabled:cursor-not-allowed disabled:opacity-35 focus-ring">
              Send reminders to all overdue
            </button>
          ) : (
            <div className="mt-3 rounded-lg border border-clay/30 bg-clay/5 p-3">
              <p className="text-sm text-charcoal/75">Send a reminder to all {overdue.length} overdue member{overdue.length === 1 ? '' : 's'}?</p>
              <div className="mt-2 flex gap-2">
                <button onClick={() => { setConfirming(false); onFire(`Reminders queued for ${overdue.length} overdue member${overdue.length === 1 ? '' : 's'}. Demo only, nothing was sent.`) }} className="rounded-md bg-charcoal px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-warmwhite hover:bg-clay transition-colors focus-ring">Yes, send</button>
                <button onClick={() => setConfirming(false)} className="rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/65 hover:text-charcoal focus-ring">Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="rounded-xl border border-softline bg-white p-5">
        <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Preview</p>
        <div className="mt-3 whitespace-pre-wrap rounded-lg border border-softline bg-warmwhite p-4 text-sm leading-relaxed text-charcoal/75">{preview()}</div>
      </div>
    </section>
  )
}

function Expenses({ onFire }: { onFire: (m: string) => void }) {
  const [expenses, setExpenses] = useState<Expense[]>(SEED_EXPENSES)
  const [formOpen, setFormOpen] = useState(false)
  const totals = useMemo(() => {
    const t: Record<string, number> = {}
    for (const e of expenses) t[e.category] = (t[e.category] ?? 0) + e.amount
    return t
  }, [expenses])
  const max = Math.max(...MONTHLY_SPEND.map((m) => m.total), 1)
  return (
    <section className="mt-6 space-y-6">
      <div className="flex justify-end">
        <button onClick={() => setFormOpen(true)} className="inline-flex items-center gap-1.5 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
          <Receipt size={13} /> Add expense
        </button>
      </div>
      <div className="overflow-x-auto rounded-xl border border-softline bg-warmwhite">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-softline bg-oat text-left text-[11px] uppercase tracking-[0.12em] text-charcoal/55">
              <th className="px-4 py-2.5 font-medium">Date</th>
              <th className="px-4 py-2.5 font-medium">Category</th>
              <th className="px-4 py-2.5 font-medium">Amount</th>
              <th className="px-4 py-2.5 font-medium">Submitted by</th>
              <th className="px-4 py-2.5 font-medium">Receipt</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium" />
            </tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr key={e.id} className="border-b border-hairline/60 last:border-0 hover:bg-oat/40">
                <td className="px-4 py-3 text-charcoal/70">{e.date}</td>
                <td className="px-4 py-3 font-medium text-charcoal">{e.category}</td>
                <td className="px-4 py-3 tabular-nums text-charcoal/70">{fmt(e.amount)}</td>
                <td className="px-4 py-3 text-charcoal/70">{e.by}</td>
                <td className="px-4 py-3"><span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-softline bg-white text-charcoal/35" title="Receipt placeholder"><Paperclip size={13} /></span></td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] ${e.status === 'Pending' ? 'bg-oat text-charcoal/65' : e.status === 'Approved' ? 'bg-moss/10 text-moss' : 'bg-greyf text-charcoal/55'}`}>{e.status}</span>
                </td>
                <td className="px-4 py-3">
                  {e.status === 'Pending' && (
                    <div className="flex justify-end gap-1.5">
                      <button onClick={() => { setExpenses((p) => p.map((x) => (x.id === e.id ? { ...x, status: 'Approved' } : x))); onFire(`${e.category} expense for ${fmt(e.amount)} approved.`) }} className="inline-flex items-center gap-1 rounded-md border border-softline px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-charcoal/65 hover:border-moss hover:text-moss transition-colors focus-ring"><Check size={11} /> Approve</button>
                      <button onClick={() => { setExpenses((p) => p.filter((x) => x.id !== e.id)); onFire('Expense rejected and removed.') }} className="inline-flex items-center gap-1 rounded-md border border-softline px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-charcoal/65 hover:border-clay hover:text-clay transition-colors focus-ring"><X size={11} /> Reject</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-softline bg-warmwhite p-5">
          <h2 className="font-serif text-xl text-charcoal">Totals by category</h2>
          <div className="mt-3 space-y-2">
            {(['Events', 'Travel', 'Software', 'Marketing', 'Office'] as const).map((c) => (
              <div key={c} className="flex items-center justify-between text-sm">
                <span className="text-charcoal/65">{c}</span>
                <b className="tabular-nums text-charcoal">{fmt(totals[c] ?? 0)}</b>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-softline pt-2 text-sm">
              <span className="font-medium text-charcoal">Total</span>
              <b className="tabular-nums text-charcoal">{fmt(expenses.reduce((s, e) => s + e.amount, 0))}</b>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-softline bg-warmwhite p-5">
          <h2 className="font-serif text-xl text-charcoal">Monthly spend</h2>
          <div className="mt-4 flex h-36 items-end gap-3">
            {MONTHLY_SPEND.map((m) => (
              <div key={m.month} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-[10px] tabular-nums text-charcoal/50">{fmt(m.total)}</span>
                <div className="w-full rounded-t bg-plum/70 transition-all" style={{ height: `${Math.max(8, (m.total / max) * 100)}%` }} />
                <span className="text-[10px] text-charcoal/50">{m.month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {formOpen && (
        <NewExpenseForm
          onClose={() => setFormOpen(false)}
          onAdd={(e) => { setExpenses((p) => [e, ...p]); setFormOpen(false); onFire(`Expense of ${fmt(e.amount)} submitted by ${e.by}.`) }}
        />
      )}
    </section>
  )
}

function NewExpenseForm({ onClose, onAdd }: { onClose: () => void; onAdd: (e: Expense) => void }) {
  const [category, setCategory] = useState<Expense['category']>('Events')
  const [amount, setAmount] = useState('')
  const [by, setBy] = useState(STAFF[0].name)
  const [date, setDate] = useState('Dec 15')
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-charcoal/30" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl bg-warmwhite p-6 shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 text-charcoal/40 hover:text-charcoal focus-ring" aria-label="Close"><X size={16} /></button>
        <h2 className="font-serif text-2xl text-charcoal">Add expense</h2>
        <label className="mt-4 block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Date</span>
          <input value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
        </label>
        <label className="mt-3 block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value as Expense['category'])} className="mt-1 w-full rounded-md border border-softline bg-white px-3 py-2.5 text-sm focus-ring">
            {(['Events', 'Travel', 'Software', 'Marketing', 'Office'] as const).map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="mt-3 block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Amount</span>
          <input value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))} inputMode="decimal" placeholder="250" className="mt-1 w-full rounded-md border border-softline px-3 py-2.5 text-sm tabular-nums focus-ring" />
        </label>
        <label className="mt-3 block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Submitted by</span>
          <select value={by} onChange={(e) => setBy(e.target.value)} className="mt-1 w-full rounded-md border border-softline bg-white px-3 py-2.5 text-sm focus-ring">
            {STAFF.map((s) => <option key={s.id}>{s.name}</option>)}
          </select>
        </label>
        <button
          onClick={() => onAdd({ id: `ex-${Date.now()}`, date, category, amount: Number(amount) || 0, by, status: 'Pending' })}
          disabled={!amount}
          className="mt-5 w-full rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors disabled:cursor-not-allowed disabled:opacity-35 focus-ring"
        >
          Add expense
        </button>
        <p className="mt-3 text-[11px] text-charcoal/40"><FileText size={11} className="mr-1 inline" />Receipt upload is a placeholder in this demo.</p>
      </div>
    </div>
  )
}
