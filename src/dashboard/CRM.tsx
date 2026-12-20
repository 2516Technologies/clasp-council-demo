import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, Download, Upload, Plus, X, ChevronUp, ChevronDown } from 'lucide-react'
import { useStore } from '@/store'
import { PIPELINE_STAGES } from '@/data/types'
import type { Contact, ContactType } from '@/data/types'
import { money, daysSince, daysUntil } from '@/components/ui'
import { ContactPanel } from './ContactPanel'
import { Today } from './Today'
import { Segments, type SegmentId, SEGMENTS } from './Segments'
import { MEMBERS } from '@/collective/data'
import { MemberImage } from '@/collective/images'

export type CrmTab = 'today' | 'contacts' | 'segments'

type ViewId = 'all' | 'followups' | 'wholesale' | 'press' | 'new'

const VIEWS: { id: ViewId; label: string }[] = [
  { id: 'all', label: 'All contacts' },
  { id: 'followups', label: 'My follow-ups due' },
  { id: 'wholesale', label: 'Wholesale pipeline' },
  { id: 'press', label: 'Press and collabs' },
  { id: 'new', label: 'New inquiries' },
]

const OWNERS = ['Wren Ashby', 'Hollis Marchetti']
const STAGE_BY_TYPE: Record<ContactType, string[]> = {
  Retail: ['New', 'Contacted', 'Customer', 'Lapsed'],
  Wholesale: PIPELINE_STAGES.wholesale,
  'Press/Collab': PIPELINE_STAGES.press,
}

type SortKey = 'name' | 'company' | 'type' | 'stage' | 'email' | 'phone' | 'lastContact' | 'nextStep' | 'due' | 'value' | 'owner'

type Row = {
  c: Contact
  stage: string
  nextStep: string
  due: string
  owner: string
  phone: string
}

function toRow(c: Contact): Row {
  const stage = c.pipeline ? PIPELINE_STAGES[c.pipeline.id][c.pipeline.stageIndex] : c.status
  return {
    c,
    stage,
    nextStep: c.nextStep?.done ? '' : c.nextStep?.text ?? '',
    due: c.nextStep && !c.nextStep.done ? c.nextStep.due : '',
    owner: c.owner ?? 'Wren Ashby',
    phone: c.phone ?? '',
  }
}

export function CRM() {
  const { contacts, updateContact, bulkUpdateContacts, addNote, setNextStep, completeNextStep } = useStore()
  const [tab, setTab] = useState<CrmTab>('today')
  const [view, setView] = useState<ViewId>('all')
  const [q, setQ] = useState('')
  const [segment, setSegment] = useState<SegmentId | null>(null)
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortDir, setSortDir] = useState<1 | -1>(1)
  const [colFilters, setColFilters] = useState<Partial<Record<SortKey, string>>>({})
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkOpen, setBulkOpen] = useState<false | 'stage' | 'owner'>(false)
  const [selected, setSelected] = useState<Contact | null>(null)
  const [editing, setEditing] = useState<{ id: string; key: SortKey } | null>(null)
  const [editVal, setEditVal] = useState('')
  const editRef = useRef<HTMLInputElement | HTMLSelectElement | null>(null)

  useEffect(() => {
    editRef.current?.focus()
  }, [editing])

  const rows = useMemo(() => {
    let list = contacts
    if (segment) {
      const ids = SEGMENTS.find((s) => s.id === segment)!.match(contacts).map((c) => c.id)
      list = list.filter((c) => ids.includes(c.id))
    }
    if (view === 'followups') list = list.filter((c) => c.nextStep && !c.nextStep.done)
    if (view === 'wholesale') list = list.filter((c) => c.type === 'Wholesale')
    if (view === 'press') list = list.filter((c) => c.type === 'Press/Collab')
    if (view === 'new') list = list.filter((c) => c.status === 'New')
    if (q) {
      const needle = q.toLowerCase()
      list = list.filter((c) => {
        const r = toRow(c)
        return [c.name, c.company, c.type, r.stage, c.email, r.phone, c.lastContact, r.nextStep, r.due, r.owner, String(c.value)]
          .join(' ')
          .toLowerCase()
          .includes(needle)
      })
    }
    for (const [k, v] of Object.entries(colFilters)) {
      if (!v) continue
      const needle = v.toLowerCase()
      list = list.filter((c) => {
        const r = toRow(c)
        const vals: Record<string, string> = {
          name: c.name, company: c.company, type: c.type, stage: r.stage, email: c.email,
          phone: r.phone, lastContact: c.lastContact, nextStep: r.nextStep, due: r.due, value: String(c.value), owner: r.owner,
        }
        return (vals[k] ?? '').toLowerCase().includes(needle)
      })
    }
    const val = (r: Row): string | number => {
      switch (sortKey) {
        case 'name': return r.c.name.toLowerCase()
        case 'company': return r.c.company.toLowerCase()
        case 'type': return r.c.type
        case 'stage': return r.stage
        case 'email': return r.c.email.toLowerCase()
        case 'phone': return r.phone
        case 'lastContact': return daysSince(r.c.lastContact)
        case 'nextStep': return r.nextStep.toLowerCase()
        case 'due': return r.due ? daysUntil(r.due) : 9999
        case 'value': return r.c.value
        case 'owner': return r.owner.toLowerCase()
      }
    }
    return list.map(toRow).sort((a, b) => {
      const va = val(a)
      const vb = val(b)
      if (va === vb) return a.c.name.localeCompare(b.c.name)
      return (va < vb ? -1 : 1) * sortDir
    })
  }, [contacts, view, q, segment, colFilters, sortKey, sortDir])

  const totalValue = rows.reduce((s, r) => s + r.c.value, 0)

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === 1 ? -1 : 1))
    else {
      setSortKey(k)
      setSortDir(1)
    }
  }

  const toggleRow = (id: string) => {
    setSelectedIds((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const commitEdit = (row: Row, key: SortKey) => {
    if (!editing) return
    const v = editVal.trim()
    if (key === 'type') {
      const t = v as ContactType
      updateContact(row.c.id, { type: t })
    } else if (key === 'stage') {
      // Retail contacts keep their simple status; pipelines move by stage name
      const c = row.c
      if (c.pipeline) {
        const stages = PIPELINE_STAGES[c.pipeline.id]
        const idx = stages.indexOf(v)
        if (idx >= 0 && idx !== c.pipeline.stageIndex) moveStage(c, idx)
      } else if (v === 'New' || v === 'Contacted' || v === 'Customer') {
        updateContact(c.id, { status: v })
      }
    } else if (key === 'email') updateContact(row.c.id, { email: v })
    else if (key === 'phone') updateContact(row.c.id, { phone: v })
    else if (key === 'name') updateContact(row.c.id, { name: v })
    else if (key === 'company') updateContact(row.c.id, { company: v })
    else if (key === 'owner') updateContact(row.c.id, { owner: v })
    else if (key === 'lastContact') updateContact(row.c.id, { lastContact: v })
    else if (key === 'nextStep') setNextStep(row.c.id, v, row.due || 'Dec 15')
    else if (key === 'due' && row.c.nextStep) setNextStep(row.c.id, row.c.nextStep.text, v)
    else if (key === 'value') updateContact(row.c.id, { value: Number(v.replace(/[^0-9.]/g, '')) || 0 })
    setEditing(null)
  }

  const { moveCard } = useStore()
  const moveStage = (c: Contact, idx: number) => moveCard(c.id, idx)

  const exportCsv = () => {
    const header = ['Name', 'Company', 'Type', 'Stage', 'Email', 'Phone', 'Last activity', 'Next step', 'Due date', 'Value', 'Owner']
    const lines = rows.map((r) =>
      [r.c.name, r.c.company, r.c.type, r.stage, r.c.email, r.phone, r.c.lastContact, r.nextStep, r.due, r.c.value, r.owner]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',')
    )
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'wren-hollis-contacts.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const beginEdit = (row: Row, key: SortKey) => {
    const current: Record<SortKey, string> = {
      name: row.c.name, company: row.c.company, type: row.c.type, stage: row.stage, email: row.c.email,
      phone: row.phone, lastContact: row.c.lastContact, nextStep: row.nextStep, due: row.due, value: String(row.c.value), owner: row.owner,
    }
    setEditing({ id: row.c.id, key })
    setEditVal(current[key])
  }

  const cellCls = 'px-3 py-2 border-r border-hairline/70 whitespace-nowrap text-[13px] text-charcoal/80'
  const headerBtn = (k: SortKey, label: string) => (
    <button onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.1em] font-medium text-charcoal/55 hover:text-charcoal transition-colors focus-ring rounded-sm">
      {label}
      {sortKey === k && (sortDir === 1 ? <ChevronUp size={11} /> : <ChevronDown size={11} />)}
    </button>
  )
  const filterBox = (k: SortKey) => (
    <input
      value={colFilters[k] ?? ''}
      onChange={(e) => setColFilters((f) => ({ ...f, [k]: e.target.value }))}
      placeholder="Filter"
      className="mt-1 w-full min-w-[90px] rounded-sm border border-hairline bg-white px-2 py-1 text-[11px] text-charcoal placeholder:text-charcoal/30 focus-ring"
      onClick={(e) => e.stopPropagation()}
    />
  )

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">CRM</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">People &amp; pipeline</h1>
          <p className="mt-1 text-sm text-charcoal/55">{contacts.length} contacts — inquiries, orders and demo checkouts land here instantly</p>
        </div>
        <div className="flex rounded-lg border border-softline bg-warmwhite p-1 self-start">
          {([['today', 'Today'], ['contacts', 'People'], ['segments', 'Segments']] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`rounded-md px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors focus-ring ${tab === id ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TODAY */}
      {tab === 'today' && <Today onOpenContact={setSelected} />}

      {/* CONTACTS — spreadsheet list view */}
      {tab === 'contacts' && (
        <div className="mt-8">
          {/* Toolbar */}
          <div className="flex flex-col xl:flex-row xl:items-center gap-3">
            <label className="relative xl:flex-1 max-w-xl w-full">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search every column as you type…"
                className="w-full rounded-md border border-softline bg-warmwhite pl-9 pr-3 py-2.5 text-sm text-charcoal placeholder:text-charcoal/40 focus-ring"
              />
            </label>
            <select value={view} onChange={(e) => setView(e.target.value as ViewId)} className="rounded-md border border-softline bg-warmwhite px-3 py-2.5 text-sm text-charcoal focus-ring">
              {VIEWS.map((v) => (
                <option key={v.id} value={v.id}>{v.label}</option>
              ))}
            </select>
            {segment && (
              <button onClick={() => setSegment(null)} className="inline-flex items-center gap-1.5 rounded-full bg-clay/10 text-clay px-3 py-1.5 text-xs focus-ring">
                {SEGMENTS.find((s) => s.id === segment)?.name} <X size={12} />
              </button>
            )}
            <div className="flex flex-wrap gap-2 xl:ml-auto">
              <button onClick={() => setSelectedIds(new Set(rows.map((r) => r.c.id)))} className="rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
                Select all
              </button>
              <button className="inline-flex items-center gap-1.5 rounded-md bg-charcoal px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-warmwhite hover:bg-clay transition-colors focus-ring">
                <Plus size={13} /> New contact
              </button>
              <button className="inline-flex items-center gap-1.5 rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
                <Upload size={13} /> Import CSV
              </button>
              <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
                <Download size={13} /> Export CSV
              </button>
            </div>
          </div>

          {/* Bulk actions bar */}
          {selectedIds.size > 0 && (
            <div className="sticky top-[57px] md:top-[57px] z-20 mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-charcoal px-4 py-2.5 text-warmwhite">
              <p className="text-xs">{selectedIds.size} selected</p>
              <button onClick={() => setBulkOpen('stage')} className="rounded-md bg-warmwhite/10 px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] hover:bg-warmwhite/20 transition-colors focus-ring">Change stage</button>
              <button onClick={() => setBulkOpen('owner')} className="rounded-md bg-warmwhite/10 px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] hover:bg-warmwhite/20 transition-colors focus-ring">Assign owner</button>
              <button onClick={exportCsv} className="rounded-md bg-warmwhite/10 px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] hover:bg-warmwhite/20 transition-colors focus-ring">Export CSV</button>
              <button onClick={() => setSelectedIds(new Set())} className="ml-auto inline-flex items-center gap-1 text-warmwhite/70 hover:text-warmwhite transition-colors focus-ring">
                <X size={13} /> Clear
              </button>
            </div>
          )}

          {/* Record count + total value */}
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-charcoal/55">
            <span><span className="font-medium text-charcoal">{rows.length}</span> records</span>
            <span>Total value <span className="font-medium text-charcoal">{money(totalValue)}</span></span>
            <span className="hidden sm:inline text-charcoal/40">Double-click a cell to edit · Type and Stage are dropdowns</span>
          </div>

          {/* The table — only this scrolls sideways on a phone */}
          <div className="mt-2 overflow-x-auto overscroll-x-contain rounded-lg border border-softline bg-warmwhite" style={{ WebkitOverflowScrolling: 'touch' }}>
            <table className="border-collapse text-sm" style={{ minWidth: 1240 }}>
              <thead className="sticky top-0 z-10">
                <tr className="bg-oat">
                  <th className="sticky left-0 z-20 bg-oat px-3 py-2 border-r border-hairline w-9">
                    <input
                      type="checkbox"
                      aria-label="Select all rows"
                      checked={rows.length > 0 && rows.every((r) => selectedIds.has(r.c.id))}
                      onChange={(e) => setSelectedIds(e.target.checked ? new Set(rows.map((r) => r.c.id)) : new Set())}
                      className="w-3.5 h-3.5 accent-clay"
                    />
                  </th>
                  <th className="sticky left-9 z-20 bg-oat px-3 py-2 text-left border-r border-hairline min-w-[140px]">
                    {headerBtn('name', 'Name')}
                    {filterBox('name')}
                  </th>
                  {([
                    ['company', 'Company', 130], ['type', 'Type', 110], ['stage', 'Stage', 130], ['email', 'Email', 190],
                    ['phone', 'Phone', 120], ['lastContact', 'Last activity', 110], ['nextStep', 'Next step', 200],
                    ['due', 'Due date', 100], ['value', 'Value', 90], ['owner', 'Owner', 120],
                  ] as const).map(([k, label]) => (
                    <th key={k} className="bg-oat px-3 py-2 text-left border-r border-hairline last:border-r-0">
                      {headerBtn(k as SortKey, label)}
                      {filterBox(k as SortKey)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const checked = selectedIds.has(r.c.id)
                  return (
                    <tr key={r.c.id} className={`${checked ? 'bg-clay/5' : 'bg-white'} hover:bg-oat/50 transition-colors`}>
                      <td className={`sticky left-0 z-10 px-3 py-2 border-r border-hairline ${checked ? 'bg-warmwhite' : 'bg-white'}`}>
                        <input type="checkbox" aria-label={`Select ${r.c.name}`} checked={checked} onChange={() => toggleRow(r.c.id)} className="w-3.5 h-3.5 accent-clay" />
                      </td>
                      <td className={`sticky left-9 z-10 px-3 py-2 border-r border-hairline whitespace-nowrap text-[13px] font-medium ${checked ? 'bg-warmwhite' : 'bg-white'}`}>
                        <button onClick={() => setSelected(r.c)} className="flex items-center gap-2 text-clay hover:text-charcoal transition-colors focus-ring rounded-sm text-left">
                          {MEMBER_BY_BRAND.get(r.c.company) && <MemberImage member={MEMBER_BY_BRAND.get(r.c.company)!} size={32} />}
                          {r.c.name}
                        </button>
                      </td>
                      {([
                        ['company', r.c.company], ['type', r.c.type], ['stage', r.stage], ['email', r.c.email], ['phone', r.phone],
                        ['lastContact', r.c.lastContact], ['nextStep', r.nextStep], ['due', r.due], ['value', r.c.value ? money(r.c.value) : '—'], ['owner', r.owner],
                      ] as const).map(([k, display]) => {
                        const isEditing = editing?.id === r.c.id && editing.key === k
                        if (isEditing) {
                          const options = k === 'type' ? ['Retail', 'Wholesale', 'Press/Collab'] : k === 'stage' ? STAGE_BY_TYPE[r.c.type] : null
                          return (
                            <td key={k} className={cellCls}>
                              {options ? (
                                <select
                                  ref={(el) => { editRef.current = el }}
                                  value={editVal}
                                  onChange={(e) => { setEditVal(e.target.value); commitEdit(r, k as SortKey) }}
                                  onBlur={() => commitEdit(r, k as SortKey)}
                                  className="w-full min-w-[110px] rounded-sm border border-clay px-1.5 py-1 text-[13px] focus-ring"
                                >
                                  {options.map((o) => <option key={o}>{o}</option>)}
                                </select>
                              ) : (
                                <input
                                  ref={(el) => { editRef.current = el }}
                                  value={editVal}
                                  onChange={(e) => setEditVal(e.target.value)}
                                  onBlur={() => commitEdit(r, k as SortKey)}
                                  onKeyDown={(e) => e.key === 'Enter' && commitEdit(r, k as SortKey)}
                                  className="w-full min-w-[90px] rounded-sm border border-clay px-1.5 py-1 text-[13px] focus-ring"
                                />
                              )}
                            </td>
                          )
                        }
                        return (
                          <td
                            key={k}
                            onDoubleClick={() => beginEdit(r, k as SortKey)}
                            className={`${cellCls} ${k === 'value' ? 'text-right tabular-nums' : ''} ${k === 'stage' ? '' : ''}`}
                            title="Double-click to edit"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              {k === 'type' && <TypeDot type={r.c.type} />}
                              {display as string}
                              {k === 'nextStep' && r.due && <span className="text-[10px] uppercase tracking-[0.08em] text-charcoal/40">· {r.due}</span>}
                            </span>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={12} className="px-5 py-12 text-center text-sm text-charcoal/50 bg-white">
                      Nothing here yet. Clear the search or filters to see everyone.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[11px] text-charcoal/40 sm:hidden">Swipe the table sideways to see more columns. The page itself never scrolls sideways.</p>
        </div>
      )}

      {/* SEGMENTS */}
      {tab === 'segments' && <Segments onPick={(id) => { setSegment(id); setTab('contacts'); setView('all'); setQ(''); setColFilters({}) }} />}

      {/* Bulk modals */}
      {bulkOpen && (
        <BulkModal
          kind={bulkOpen}
          count={selectedIds.size}
          onClose={() => setBulkOpen(false)}
          onApply={(patch) => {
            bulkUpdateContacts([...selectedIds], patch)
            setBulkOpen(false)
            setSelectedIds(new Set())
          }}
        />
      )}

      {selected && (
        <ContactPanel
          contact={contacts.find((c) => c.id === selected.id) ?? selected}
          onClose={() => setSelected(null)}
          onAddNote={(t) => addNote(selected.id, t)}
          onNextStep={(t, d) => setNextStep(selected.id, t, d)}
          onComplete={() => completeNextStep(selected.id)}
        />
      )}
    </div>
  )
}

const MEMBER_BY_BRAND = new Map(MEMBERS.map((m) => [m.brand, m]))

function TypeDot({ type }: { type: ContactType }) {
  const dots: Record<ContactType, string> = { Retail: '#9A9A9A', Wholesale: '#B5654A', 'Press/Collab': '#6B6B6B' }
  return <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: dots[type] }} aria-hidden />
}

function BulkModal({ kind, count, onClose, onApply }: { kind: 'stage' | 'owner'; count: number; onClose: () => void; onApply: (patch: Partial<Contact>) => void }) {
  const [v, setV] = useState('')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Bulk ${kind}`}>
      <div className="absolute inset-0 bg-charcoal/40" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-xl bg-warmwhite p-6 shadow-2xl">
        <h2 className="font-serif text-xl text-charcoal">{kind === 'stage' ? 'Change stage' : 'Assign owner'}</h2>
        <p className="mt-1 text-xs text-charcoal/55">{count} contacts will be updated.</p>
        {kind === 'stage' ? (
          <select value={v} onChange={(e) => setV(e.target.value)} className="mt-4 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring">
            <option value="">Choose a stage…</option>
            {[...new Set([...PIPELINE_STAGES.wholesale, ...PIPELINE_STAGES.press, 'New', 'Contacted', 'Customer'])].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        ) : (
          <select value={v} onChange={(e) => setV(e.target.value)} className="mt-4 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring">
            <option value="">Choose an owner…</option>
            {OWNERS.map((o) => <option key={o}>{o}</option>)}
          </select>
        )}
        <div className="mt-5 flex gap-2">
          <button
            disabled={!v}
            onClick={() => onApply(kind === 'stage' ? stagePatch(v) : { owner: v })}
            className="flex-1 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors disabled:opacity-40 focus-ring"
          >
            Apply
          </button>
          <button onClick={onClose} className="rounded-md border border-softline px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/60 hover:text-charcoal transition-colors focus-ring">Cancel</button>
        </div>
      </div>
    </div>
  )
}

function stagePatch(stage: string): Partial<Contact> {
  return { status: stage as Contact['status'] }
}

export { Today, Segments, ContactPanel }
