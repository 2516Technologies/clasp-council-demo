import { useEffect, useState } from 'react'
import { Check, Copy, Plus, Ban, FileText, Download, X } from 'lucide-react'
import { MEMBER_CRM_CONTACTS } from '@/data/memberContacts'

type Invoice = { id: string; customer: string; number: string; amount: number; issued: string; due: string; status: 'Sent' | 'Paid' | 'Overdue' | 'Void' }
type Expense = { id: string; date: string; category: string; amount: number; vendor: string; status: 'Logged' | 'Reimbursed' }

const EXPENSE_CATEGORIES = ['Leather and materials', 'Hardware and findings', 'Shipping and packaging', 'Tools and equipment', 'Studio rent and utilities', 'Marketing']

const SEED_INVOICES: Invoice[] = [
  { id: 'inv1', customer: 'Northstar Mercantile', number: 'WH-1041', amount: 4820, issued: 'Nov 28', due: 'Dec 28', status: 'Sent' },
  { id: 'inv2', customer: 'Alder House Goods', number: 'WH-1042', amount: 2260, issued: 'Dec 2', due: 'Jan 1', status: 'Sent' },
  { id: 'inv3', customer: 'Juniper Row Shop', number: 'WH-1043', amount: 1640, issued: 'Nov 10', due: 'Dec 10', status: 'Overdue' },
  { id: 'inv4', customer: 'Wren & Hollis Circle, A. Brooks', number: 'RT-0188', amount: 505, issued: 'Dec 11', due: 'Dec 11', status: 'Paid' },
  { id: 'inv5', customer: 'Lumen Studio Supply', number: 'PO-0031', amount: 740, issued: 'Dec 5', due: 'Dec 20', status: 'Paid' },
]

const SEED_EXPENSES: Expense[] = [
  { id: 'ex1', date: 'Dec 3', category: 'Leather and materials', amount: 1180, vendor: 'Coastal Tannery', status: 'Logged' },
  { id: 'ex2', date: 'Dec 6', category: 'Hardware and findings', amount: 340, vendor: 'Foundry Nine', status: 'Logged' },
  { id: 'ex3', date: 'Dec 9', category: 'Shipping and packaging', amount: 165, vendor: 'Portland Pack Co', status: 'Reimbursed' },
  { id: 'ex4', date: 'Nov 28', category: 'Studio rent and utilities', amount: 900, vendor: 'Icemeat Studios', status: 'Logged' },
  { id: 'ex5', date: 'Nov 20', category: 'Marketing', amount: 260, vendor: 'Slate Photo', status: 'Reimbursed' },
  { id: 'ex6', date: 'Nov 15', category: 'Tools and equipment', amount: 520, vendor: 'Maine Tool Library', status: 'Logged' },
]

const money = (n: number) => `$${n.toLocaleString('en-US')}`

export function MemberBilling() {
  const [tab, setTab] = useState<'invoices' | 'reminders' | 'expenses' | 'dues'>('invoices')
  const [invoices, setInvoices] = useState<Invoice[]>(SEED_INVOICES)
  const [newOpen, setNewOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3400)
    return () => clearTimeout(t)
  }, [toast])

  const addInvoice = (inv: Omit<Invoice, 'id'>) => {
    setInvoices((list) => [{ ...inv, id: `inv${Date.now()}` }, ...list])
    setNewOpen(false)
    setToast(`Invoice ${inv.number} sent to ${inv.customer}. Demo only, nothing was sent.`)
  }

  const setStatus = (id: string, status: Invoice['status'], note: string) => {
    setInvoices((list) => list.map((i) => (i.id === id ? { ...i, status } : i)))
    setToast(note)
  }

  const overdue = invoices.filter((i) => i.status === 'Overdue')
  const tabs = [
    { id: 'invoices' as const, label: 'Invoices' },
    { id: 'reminders' as const, label: 'Reminders' },
    { id: 'expenses' as const, label: 'Expenses' },
    { id: 'dues' as const, label: 'Membership dues' },
  ]

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Billing</p>
      <h1 className="mt-1 font-serif text-3xl text-charcoal">Money in, money out</h1>
      <p className="mt-1 max-w-2xl text-sm text-charcoal/55">Invoices to wholesale buyers, reminder rules, business expenses and your Council dues, all in one place.</p>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Billing sections">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} role="tab" aria-selected={tab === t.id} className={`rounded-md border border-softline px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] transition-colors focus-ring ${tab === t.id ? 'bg-charcoal text-warmwhite' : 'bg-warmwhite text-charcoal/60 hover:text-charcoal'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'invoices' && (
        <section className="mt-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-xl text-charcoal">Invoices</h2>
            <button onClick={() => setNewOpen(true)} className="inline-flex items-center gap-1.5 rounded-md bg-charcoal px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] text-warmwhite hover:bg-clay transition-colors focus-ring">
              <Plus size={13} /> New invoice
            </button>
          </div>
          <div className="mt-4 overflow-x-auto rounded-xl border border-softline bg-warmwhite">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-softline bg-oat text-left text-[11px] uppercase tracking-[0.12em] text-charcoal/55">
                  <th className="px-4 py-2.5 font-medium">Customer</th>
                  <th className="px-4 py-2.5 font-medium">Invoice</th>
                  <th className="px-4 py-2.5 font-medium">Amount</th>
                  <th className="px-4 py-2.5 font-medium">Issued</th>
                  <th className="px-4 py-2.5 font-medium">Due</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-hairline/60 last:border-0">
                    <td className="px-4 py-3 font-medium text-charcoal">{inv.customer}</td>
                    <td className="px-4 py-3 tabular-nums text-charcoal/70">{inv.number}</td>
                    <td className="px-4 py-3 tabular-nums text-charcoal">{money(inv.amount)}</td>
                    <td className="px-4 py-3 text-charcoal/70">{inv.issued}</td>
                    <td className="px-4 py-3 text-charcoal/70">{inv.due}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-[0.08em] ${inv.status === 'Paid' ? 'bg-moss/10 text-moss' : inv.status === 'Overdue' ? 'bg-clay/10 text-clay' : inv.status === 'Void' ? 'bg-charcoal/8 text-charcoal/45' : 'bg-oat text-charcoal/60'}`}>{inv.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => setToast(`Payment link for ${inv.number} copied. Demo only.`)} className="inline-flex items-center gap-1 rounded-md border border-softline px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-charcoal/60 hover:border-clay hover:text-clay transition-colors focus-ring"><Copy size={11} /> Pay link</button>
                        {inv.status !== 'Paid' && inv.status !== 'Void' && (
                          <button onClick={() => setStatus(inv.id, 'Paid', `${inv.number} marked as paid.`)} className="inline-flex items-center gap-1 rounded-md border border-softline px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-charcoal/60 hover:border-moss hover:text-moss transition-colors focus-ring"><Check size={11} /> Paid</button>
                        )}
                        {inv.status !== 'Void' && inv.status !== 'Paid' && (
                          <button onClick={() => setStatus(inv.id, 'Void', `${inv.number} voided.`)} className="inline-flex items-center gap-1 rounded-md border border-softline px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-charcoal/60 hover:border-clay hover:text-clay transition-colors focus-ring"><Ban size={11} /> Void</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {invoices.length === 0 && <tr><td colSpan={7} className="px-4 py-6 text-charcoal/45">No invoices yet.</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] text-charcoal/40">Demo only. No emails are sent and no money moves.</p>
        </section>
      )}

      {tab === 'reminders' && <Reminders overdueCount={overdue.length} overdueTotal={overdue.reduce((s, i) => s + i.amount, 0)} onToast={setToast} />}

      {tab === 'expenses' && <Expenses onToast={setToast} />}

      {tab === 'dues' && <Dues onToast={setToast} />}

      {newOpen && <NewInvoiceModal onClose={() => setNewOpen(false)} onSend={addInvoice} />}
      {toast && <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-charcoal px-5 py-2.5 text-sm text-warmwhite shadow-lg" role="status">{toast}</div>}
    </div>
  )
}

/* ---------------- Reminders ---------------- */

const REMINDER_RULES = [
  { id: 'r1', label: '7 days before due date', on: true },
  { id: 'r2', label: 'On the due date', on: true },
  { id: 'r3', label: '7 days after due date', on: true },
  { id: 'r4', label: '14 days after due date', on: false },
]

const DEFAULT_TEMPLATE = 'Hi {{customer}},\n\nA quick nudge about invoice {{number}} for {{amount}}, due {{due}}. You can pay online with the link below, or reply here with any questions.\n\nThank you,\nWren & Hollis'

function Reminders({ overdueCount, overdueTotal, onToast }: { overdueCount: number; overdueTotal: number; onToast: (m: string) => void }) {
  const [rules, setRules] = useState(REMINDER_RULES)
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE)
  const [confirming, setConfirming] = useState(false)

  const preview = (t: string) => t
    .replace(/{{customer}}/g, 'Northstar Mercantile')
    .replace(/{{number}}/g, 'WH-1041')
    .replace(/{{amount}}/g, '$4,820')
    .replace(/{{due}}/g, 'Dec 28')

  return (
    <section className="mt-6">
      <h2 className="font-serif text-xl text-charcoal">Reminder rules</h2>
      <p className="mt-1 text-sm text-charcoal/55">Reminders go out automatically by email while an invoice is unpaid.</p>
      <div className="mt-4 max-w-xl rounded-xl border border-softline bg-warmwhite p-2">
        {rules.map((r) => (
          <label key={r.id} className="flex items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-sm text-charcoal/80 hover:bg-oat/50 transition-colors">
            <span>{r.label}</span>
            <button
              role="switch"
              aria-checked={r.on}
              onClick={() => setRules((list) => list.map((x) => (x.id === r.id ? { ...x, on: !x.on } : x)))}
              className={`relative h-5 w-9 shrink-0 rounded-full transition-colors focus-ring ${r.on ? 'bg-moss' : 'bg-inputline'}`}
            >
              <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${r.on ? 'translate-x-4.5 left-0.5' : 'translate-x-0 left-0.5'}`} style={{ transform: r.on ? 'translateX(16px)' : 'translateX(0)' }} />
            </button>
          </label>
        ))}
      </div>

      <h2 className="mt-8 font-serif text-xl text-charcoal">Message template</h2>
      <div className="mt-4 grid gap-5 lg:grid-cols-2 max-w-3xl">
        <div>
          <label className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Edit template</label>
          <textarea value={template} onChange={(e) => setTemplate(e.target.value)} rows={9} className="mt-2 w-full resize-none rounded-md border border-softline bg-warmwhite px-3 py-2.5 text-sm leading-relaxed text-charcoal focus-ring" />
          <p className="mt-2 text-[11px] text-charcoal/40">Merge fields: {'{{customer}}, {{number}}, {{amount}}, {{due}}'}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Preview</p>
          <div className="mt-2 whitespace-pre-wrap rounded-md border border-softline bg-oat/50 px-3.5 py-3 text-sm leading-relaxed text-charcoal/80">{preview(template)}</div>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-softline bg-warmwhite p-5 max-w-xl">
        <h3 className="font-serif text-lg text-charcoal">Overdue right now</h3>
        <p className="mt-1 text-sm text-charcoal/60">{overdueCount} invoice{overdueCount === 1 ? '' : 's'}, {money(overdueTotal)} outstanding.</p>
        {!confirming ? (
          <button onClick={() => setConfirming(true)} className="mt-4 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
            Send reminders to all overdue
          </button>
        ) : (
          <div className="mt-4 rounded-lg border border-clay/30 bg-clay/5 p-4">
            <p className="text-sm text-charcoal/75">Send a reminder for each of the {overdueCount} overdue invoice{overdueCount === 1 ? '' : 's'}?</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => { setConfirming(false); onToast(`Reminders sent to ${overdueCount} customer${overdueCount === 1 ? '' : 's'}. Demo only, nothing was sent.`) }} className="rounded-md bg-charcoal px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] text-warmwhite hover:bg-clay transition-colors focus-ring">Yes, send them</button>
              <button onClick={() => setConfirming(false)} className="rounded-md border border-softline px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/65 hover:text-charcoal transition-colors focus-ring">Cancel</button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

/* ---------------- Expenses ---------------- */

function Expenses({ onToast }: { onToast: (m: string) => void }) {
  const [expenses, setExpenses] = useState<Expense[]>(SEED_EXPENSES)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ date: 'Dec 18', category: EXPENSE_CATEGORIES[0], amount: '', vendor: '' })

  const total = expenses.reduce((s, e) => s + e.amount, 0)
  const byCategory = EXPENSE_CATEGORIES.map((c) => ({ c, sum: expenses.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0) })).filter((x) => x.sum > 0)
  const monthly = [
    { label: 'Jul', sum: 1420 }, { label: 'Aug', sum: 980 }, { label: 'Sep', sum: 1610 },
    { label: 'Oct', sum: 1240 }, { label: 'Nov', sum: 1680 }, { label: 'Dec', sum: total },
  ]
  const monthMax = Math.max(...monthly.map((m) => m.sum), 1)

  const add = () => {
    const amount = Math.round(Number(form.amount))
    if (!form.vendor.trim() || !amount || amount <= 0) return
    setExpenses((list) => [{ id: `ex${Date.now()}`, date: form.date, category: form.category, amount, vendor: form.vendor.trim(), status: 'Logged' }, ...list])
    setForm({ date: 'Dec 18', category: EXPENSE_CATEGORIES[0], amount: '', vendor: '' })
    setAdding(false)
    onToast('Expense logged.')
  }

  return (
    <section className="mt-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-serif text-xl text-charcoal">Business expenses</h2>
        <button onClick={() => setAdding((a) => !a)} className="inline-flex items-center gap-1.5 rounded-md bg-charcoal px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] text-warmwhite hover:bg-clay transition-colors focus-ring">
          <Plus size={13} /> Add expense
        </button>
      </div>

      {adding && (
        <div className="mt-4 grid gap-3 rounded-xl border border-softline bg-warmwhite p-4 sm:grid-cols-[110px_1fr_120px_1fr_auto] items-end max-w-4xl">
          <label className="block"><span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50">Date</span>
            <input value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="mt-1 w-full rounded-md border border-softline px-3 py-2 text-sm text-charcoal focus-ring" />
          </label>
          <label className="block"><span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50">Category</span>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1 w-full rounded-md border border-softline bg-warmwhite px-3 py-2 text-sm text-charcoal focus-ring">
              {EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="block"><span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50">Amount</span>
            <input type="number" min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0" className="mt-1 w-full rounded-md border border-softline px-3 py-2 text-sm text-charcoal focus-ring" />
          </label>
          <label className="block"><span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50">Vendor</span>
            <input value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} placeholder="Who was paid" className="mt-1 w-full rounded-md border border-softline px-3 py-2 text-sm text-charcoal focus-ring" />
          </label>
          <button onClick={add} className="rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.12em] text-warmwhite hover:bg-clay transition-colors focus-ring">Log</button>
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr] items-start">
        <div className="overflow-x-auto rounded-xl border border-softline bg-warmwhite">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-softline bg-oat text-left text-[11px] uppercase tracking-[0.12em] text-charcoal/55">
                <th className="px-4 py-2.5 font-medium">Date</th>
                <th className="px-4 py-2.5 font-medium">Category</th>
                <th className="px-4 py-2.5 font-medium">Vendor</th>
                <th className="px-4 py-2.5 font-medium">Receipt</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id} className="border-b border-hairline/60 last:border-0">
                  <td className="px-4 py-3 text-charcoal/70">{e.date}</td>
                  <td className="px-4 py-3 text-charcoal">{e.category}</td>
                  <td className="px-4 py-3 text-charcoal/70">{e.vendor}</td>
                  <td className="px-4 py-3"><span className="inline-flex items-center gap-1.5 text-charcoal/45"><FileText size={13} /> <span className="text-[11px] uppercase tracking-[0.08em]">Attach</span></span></td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-[0.08em] ${e.status === 'Reimbursed' ? 'bg-moss/10 text-moss' : 'bg-oat text-charcoal/60'}`}>{e.status}</span></td>
                  <td className="px-4 py-3 text-right tabular-nums text-charcoal">{money(e.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-softline bg-oat/60">
                <td className="px-4 py-2.5 text-[11px] uppercase tracking-[0.12em] text-charcoal/55" colSpan={5}>Total</td>
                <td className="px-4 py-2.5 text-right tabular-nums font-medium text-charcoal">{money(total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="space-y-5">
          <div className="rounded-xl border border-softline bg-warmwhite p-5">
            <h3 className="font-serif text-lg text-charcoal">Totals by category</h3>
            <ul className="mt-3 space-y-2">
              {byCategory.map((x) => (
                <li key={x.c} className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-charcoal/70">{x.c}</span>
                  <span className="tabular-nums text-charcoal">{money(x.sum)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-softline bg-warmwhite p-5">
            <h3 className="font-serif text-lg text-charcoal">Last 6 months</h3>
            <div className="mt-4 flex h-28 items-end gap-3">
              {monthly.map((m) => (
                <div key={m.label} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="flex w-full items-end justify-center" style={{ height: '96px' }}>
                    <div className="w-full max-w-8 rounded-t bg-clay/70 transition-all" style={{ height: `${(m.sum / monthMax) * 100}%` }} title={`${m.label}: ${money(m.sum)}`} />
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.08em] text-charcoal/45">{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Membership dues ---------------- */

function Dues({ onToast }: { onToast: (m: string) => void }) {
  return (
    <section className="mt-6 max-w-xl">
      <h2 className="font-serif text-xl text-charcoal">Membership dues</h2>
      <p className="mt-1 text-sm text-charcoal/55">Wren &amp; Hollis membership with the Accessories Council.</p>
      <div className="mt-4 rounded-xl border border-softline bg-warmwhite p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Status</p>
            <p className="mt-1 inline-flex items-center gap-2 text-sm text-charcoal"><span className="w-2 h-2 rounded-full bg-moss" /> Paid in full</p>
          </div>
          <span className="rounded-full bg-moss/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-moss">Good standing</span>
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          <div><dt className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Paid through</dt><dd className="mt-1 text-sm text-charcoal">Jun 30, 2027</dd></div>
          <div><dt className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Next renewal</dt><dd className="mt-1 text-sm text-charcoal">Jul 1, 2027</dd></div>
          <div><dt className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Annual amount</dt><dd className="mt-1 text-sm text-charcoal">$385</dd></div>
        </dl>
        <button onClick={() => onToast('Receipt for the 2026 to 2027 membership year downloaded. Demo only.')} className="mt-6 inline-flex items-center gap-1.5 rounded-md border border-softline px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
          <Download size={13} /> Download receipt
        </button>
      </div>
    </section>
  )
}

/* ---------------- New invoice modal ---------------- */

function NewInvoiceModal({ onClose, onSend }: { onClose: () => void; onSend: (inv: Omit<Invoice, 'id'>) => void }) {
  const buyers = MEMBER_CRM_CONTACTS.filter((c) => c.type === 'Wholesale')
  const [customer, setCustomer] = useState(buyers[0]?.company ?? '')
  const [number, setNumber] = useState('WH-1044')
  const [amount, setAmount] = useState('')
  const [due, setDue] = useState('Jan 15')
  const [notes, setNotes] = useState('')
  const [lines, setLines] = useState([{ item: '', qty: '1', price: '' }])
  const total = lines.reduce((s, l) => s + (Number(l.qty) || 0) * (Number(l.price) || 0), 0)

  const setLine = (i: number, patch: Partial<{ item: string; qty: string; price: string }>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)))

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-charcoal/30" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-warmwhite p-6 shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 text-charcoal/40 hover:text-charcoal focus-ring" aria-label="Close"><X size={16} /></button>
        <h2 className="font-serif text-2xl text-charcoal">New invoice</h2>
        <p className="mt-2 text-sm text-charcoal/60">Send an invoice to a wholesale buyer. Demo only, nothing is sent.</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Customer</span>
            <select value={customer} onChange={(e) => setCustomer(e.target.value)} className="mt-1.5 w-full rounded-md border border-softline bg-warmwhite px-3 py-2.5 text-sm text-charcoal focus-ring">
              {buyers.map((b) => <option key={b.id} value={b.company}>{b.company}, {b.name}</option>)}
            </select>
          </label>
          <label className="block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Invoice number</span>
            <input value={number} onChange={(e) => setNumber(e.target.value)} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm text-charcoal focus-ring" />
          </label>
          <label className="block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Due date</span>
            <input value={due} onChange={(e) => setDue(e.target.value)} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm text-charcoal focus-ring" />
          </label>
        </div>

        <p className="mt-5 text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Line items</p>
        <div className="mt-2 space-y-2">
          {lines.map((l, i) => (
            <div key={i} className="grid grid-cols-[1fr_64px_88px_auto] gap-2">
              <input value={l.item} onChange={(e) => setLine(i, { item: e.target.value })} placeholder="Item, e.g. Saddle Leather Tote" className="rounded-md border border-softline px-3 py-2 text-sm text-charcoal focus-ring" />
              <input value={l.qty} onChange={(e) => setLine(i, { qty: e.target.value })} placeholder="Qty" type="number" min="1" className="rounded-md border border-softline px-2.5 py-2 text-sm text-charcoal focus-ring" />
              <input value={l.price} onChange={(e) => setLine(i, { price: e.target.value })} placeholder="Price" type="number" min="0" className="rounded-md border border-softline px-2.5 py-2 text-sm text-charcoal focus-ring" />
              {lines.length > 1 && <button onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className="px-1.5 text-charcoal/40 hover:text-clay focus-ring rounded-sm" aria-label={`Remove line ${i + 1}`}><X size={14} /></button>}
            </div>
          ))}
        </div>
        <button onClick={() => setLines((ls) => [...ls, { item: '', qty: '1', price: '' }])} className="mt-2 text-[11px] uppercase tracking-[0.12em] text-clay hover:text-charcoal focus-ring rounded-sm">Add line</button>
        <p className="mt-3 text-right text-sm text-charcoal">Total <b className="tabular-nums">{money(Math.round(total))}</b></p>

        <label className="mt-4 block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Notes</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Payment terms, thank you note, shipping timing" className="mt-1.5 w-full resize-none rounded-md border border-softline px-3 py-2.5 text-sm text-charcoal focus-ring" />
        </label>

        <button
          onClick={() => onSend({ customer, number, amount: Math.round(total || Number(amount) || 0), issued: 'Dec 18', due, status: 'Sent' })}
          disabled={!customer || total <= 0}
          className="mt-5 w-full rounded-md bg-charcoal px-4 py-3 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors disabled:cursor-not-allowed disabled:opacity-35 focus-ring"
        >
          Send invoice
        </button>
        {total <= 0 && <p className="mt-2 text-center text-[11px] text-charcoal/40">Add at least one line item with a price.</p>}
      </div>
    </div>
  )
}
