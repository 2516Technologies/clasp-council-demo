import { useEffect, useMemo, useRef, useState } from 'react'
import { X, Globe, Search as SearchIcon, ChevronUp, ChevronDown, LayoutGrid, Table2, Download, Mail, Linkedin, Instagram, Music2, Pin, Phone, type LucideIcon } from 'lucide-react'
import * as XLSX from 'xlsx'
import { MEMBERS, type Member, type RelStatus } from '@/collective/data'
import { MEMBER_DETAILS } from '@/council/memberDetails'
import { useStore } from '@/store'
import { ConnectModal, ContactModal, AboutPanel } from './About'
import { SubmitToAcButton } from './AcSubmission'
import { MemberImage, memberType } from './images'

type SortKey = 'brand' | 'category' | 'city' | 'description' | 'tags' | 'connection' | 'shared' | 'website' | 'state' | 'contact' | 'title' | 'email' | 'phone' | 'instagram' | 'founded' | 'level' | 'since'
type Facet = 'category' | 'city' | 'tags' | 'connection' | 'type'
type Option = { value: string; label: string; count: number }

const FACETS: { id: Facet; label: string }[] = [
  { id: 'category', label: 'Category' },
  { id: 'city', label: 'City' },
  { id: 'tags', label: 'Tags' },
  { id: 'connection', label: 'Connection' },
  { id: 'type', label: 'Member type' },
]

const SORTS: { id: string; label: string; key: SortKey; dir: 1 | -1 }[] = [
  { id: 'brand-asc', label: 'Brand A to Z', key: 'brand', dir: 1 },
  { id: 'brand-desc', label: 'Brand Z to A', key: 'brand', dir: -1 },
  { id: 'category', label: 'Category A to Z', key: 'category', dir: 1 },
  { id: 'city', label: 'City A to Z', key: 'city', dir: 1 },
  { id: 'shared', label: 'Shared connections', key: 'shared', dir: -1 },
]

const EMPTY_SEL: Record<Facet, string[]> = { category: [], city: [], tags: [], connection: [], type: [] }

const uniq = (a: string[]) => Array.from(new Set(a))

const memberTagList = (m: Member): string[] => [
  ...m.openTo,
  ...(m.seekingRetailers ? ['Seeking retailers'] : []),
  ...(m.openToPress ? ['Open to press'] : []),
]

type Row = {
  m: Member
  tags: string
  connection: 'Connected' | 'Pending' | 'Not connected'
  connectionStatus: RelStatus | null
  shared: number
  website: string
}

const LIST_KEY = 'clasp-directory-view'

function toRow(m: Member, relStatus: RelStatus | null, shared: number): Row {
  return {
    m,
    tags: [...m.openTo, ...(m.seekingRetailers ? ['Seeking retailers'] : []), ...(m.openToPress ? ['Open to press'] : [])].join(', '),
    connection: relStatus === 'Confirmed' ? 'Connected' : relStatus === 'Pending' ? 'Pending' : 'Not connected',
    connectionStatus: relStatus,
    shared,
    website: `${brandSlug(m.brand)}.example`,
  }
}

function brandSlug(brand: string): string {
  return brand.toLowerCase().replace(/&/g, 'and').replace(/[^a-z]+/g, '-')
}

const CONTACT_ICONS: Record<string, LucideIcon> = {
  Globe,
  Linkedin,
  Instagram,
  Music2,
  Pin,
  Mail,
  Phone,
}

export function Directory({ council = false }: { council?: boolean }) {
  const { relationships, directoryPreset, applyDirectoryPreset, consentLog } = useStore()
  const [tiles, setTiles] = useState(() => (typeof localStorage !== 'undefined' ? localStorage.getItem(LIST_KEY) !== 'list' : true))
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<Record<Facet, string[]>>(EMPTY_SEL)
  const [sortKey, setSortKey] = useState<SortKey>('brand')
  const [sortDir, setSortDir] = useState<1 | -1>(1)
  const [selected, setSelected] = useState<Member | null>(null)
  const [connectFor, setConnectFor] = useState<Member | null>(null)
  const [contactFor, setContactFor] = useState<Member | null>(null)
  const [dlOpen, setDlOpen] = useState(false)
  const [emailOpen, setEmailOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const dlRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3400)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (!dlOpen) return
    const onDoc = (e: MouseEvent) => {
      if (dlRef.current && !dlRef.current.contains(e.target as Node)) setDlOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [dlOpen])

  useEffect(() => {
    if (directoryPreset === 'Seeking retailers' || directoryPreset === 'Open to press') {
      setSel({ category: [], city: [], tags: [directoryPreset], connection: [], type: [] })
      setQ('')
      applyDirectoryPreset(null)
    }
  }, [directoryPreset, applyDirectoryPreset])

  const setViewMode = (t: boolean) => {
    setTiles(t)
    try { localStorage.setItem(LIST_KEY, t ? 'tiles' : 'list') } catch { /* private mode */ }
  }

  const relWith = (id: string) => relationships.find((r) => (r.a === 'm0' && r.b === id) || (r.b === 'm0' && r.a === id))
  const withdrawnConsent = useMemo(() => new Set(consentLog.filter((c) => c.status === 'Withdrawn').map((c) => c.memberId)), [consentLog])

  const mine = relationships
    .filter((r) => r.status === 'Confirmed' && (r.a === 'm0' || r.b === 'm0'))
    .map((r) => (r.a === 'm0' ? r.b : r.a))
  const sharedCount = (id: string) => {
    const theirs = relationships.filter((r) => r.status === 'Confirmed' && (r.a === id || r.b === id)).map((r) => (r.a === id ? r.b : r.a))
    return mine.filter((x) => theirs.includes(x)).length
  }

  const val = (r: Row): string | number => {
    const det = MEMBER_DETAILS[r.m.id]
    switch (sortKey) {
      case 'brand': return r.m.brand.toLowerCase()
      case 'category': return r.m.category
      case 'city': return r.m.city
      case 'description': return r.m.line.toLowerCase()
      case 'tags': return r.tags.toLowerCase()
      case 'connection': return r.connection
      case 'shared': return r.shared
      case 'website': return r.website
      case 'state': return det.state
      case 'contact': return det.contactName.toLowerCase()
      case 'title': return det.contactTitle.toLowerCase()
      case 'email': return det.email
      case 'phone': return det.phone
      case 'instagram': return det.instagram
      case 'founded': return det.founded
      case 'level': return det.level
      case 'since': return det.memberSince
    }
  }

  const rows = useMemo(() => {
    let out = MEMBERS.map((m) => toRow(m, relWith(m.id)?.status ?? null, sharedCount(m.id)))
    if (q) {
      const needle = q.toLowerCase()
      out = out.filter((r) =>
        [r.m.brand, r.m.category, r.m.city, r.m.line, r.tags, r.connection, r.website, String(r.shared)]
          .join(' ')
          .toLowerCase()
          .includes(needle)
      )
    }
    if (sel.category.length) out = out.filter((r) => sel.category.includes(r.m.category))
    if (sel.city.length) out = out.filter((r) => sel.city.includes(r.m.city))
    if (sel.tags.length) out = out.filter((r) => sel.tags.some((t) => memberTagList(r.m).includes(t)))
    if (sel.connection.length) out = out.filter((r) => sel.connection.includes(r.connection))
    if (sel.type.length) out = out.filter((r) => sel.type.includes(memberType(r.m.id)))
    return out.sort((a, b) => {
      if (!council && a.m.you) return -1
      if (!council && b.m.you) return 1
      const va = val(a)
      const vb = val(b)
      if (va === vb) return a.m.brand.localeCompare(b.m.brand)
      return (va < vb ? -1 : 1) * sortDir
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [relationships, q, sel, sortKey, sortDir])

  const facetOptions: Record<Facet, Option[]> = useMemo(
    () => ({
      category: uniq(MEMBERS.map((m) => m.category)).sort().map((c) => ({ value: c, label: c, count: MEMBERS.filter((m) => m.category === c).length })),
      city: uniq(MEMBERS.map((m) => m.city)).sort().map((c) => ({ value: c, label: c, count: MEMBERS.filter((m) => m.city === c).length })),
      tags: uniq(MEMBERS.flatMap(memberTagList)).sort().map((t) => ({ value: t, label: t, count: MEMBERS.filter((m) => memberTagList(m).includes(t)).length })),
      connection: ['Connected', 'Pending', 'Not connected'].map((c) => ({
        value: c,
        label: c,
        count: MEMBERS.filter((m) => (c === 'Connected' ? relWith(m.id)?.status === 'Confirmed' : c === 'Pending' ? relWith(m.id)?.status === 'Pending' : !relWith(m.id))).length,
      })),
      type: ['Individual', 'Organization'].map((t) => ({ value: t, label: t, count: MEMBERS.filter((m) => memberType(m.id) === t).length })),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [relationships]
  )

  const toggle = (facet: Facet, value: string) =>
    setSel((s) => ({ ...s, [facet]: s[facet].includes(value) ? s[facet].filter((v) => v !== value) : [...s[facet], value] }))
  const clearAll = () => setSel({ category: [], city: [], tags: [], connection: [], type: [] })
  const chips = FACETS.flatMap((f) => sel[f.id].map((value) => ({ facet: f.id, value })))

  const sortId = SORTS.find((s) => s.key === sortKey && s.dir === sortDir)?.id ?? 'brand-asc'
  const setSort = (id: string) => {
    const s = SORTS.find((x) => x.id === id)
    if (s) {
      setSortKey(s.key)
      setSortDir(s.dir)
    }
  }

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === 1 ? -1 : 1))
    else {
      setSortKey(k)
      setSortDir(1)
    }
  }

  const exportScope = (scope: 'view' | 'all') => {
    setDlOpen(false)
    const src = scope === 'all' ? MEMBERS : rows.map((r) => r.m)
    const data = src.map((m) => {
      const det = MEMBER_DETAILS[m.id]
      const pub = {
        Brand: m.brand,
        Category: m.category,
        City: m.city.split(',')[0],
        State: det.state,
        Website: `${brandSlug(m.brand)}.example`,
        Instagram: det.instagram,
        Founded: det.founded,
        Tags: memberTagList(m).join(', '),
        Description: m.line,
      }
      if (!council) return pub
      return {
        Brand: m.brand,
        Category: m.category,
        City: m.city.split(',')[0],
        State: det.state,
        'Primary contact': det.contactName,
        Title: det.contactTitle,
        Email: det.email,
        Phone: det.phone,
        Website: `${brandSlug(m.brand)}.example`,
        Instagram: det.instagram,
        Founded: det.founded,
        'Membership level': det.level,
        'Member since': det.memberSince,
        Tags: memberTagList(m).join(', '),
        Description: m.line,
      }
    })
    const name = `${council ? 'accessories-council' : 'community-directory'}-members-${scope === 'all' ? 'all' : 'view'}`
    try {
      const ws = XLSX.utils.json_to_sheet(data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Members')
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

  const headerBtn = (k: SortKey, label: string) => (
    <button onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.1em] font-medium text-charcoal/55 hover:text-charcoal transition-colors focus-ring rounded-sm">
      {label}
      {sortKey === k && (sortDir === 1 ? <ChevronUp size={11} /> : <ChevronDown size={11} />)}
    </button>
  )
  const ConnectionBadge = ({ r }: { r: Row }) =>
    council ? null : relWith(r.m.id) ? (
      <span
        className="inline-flex items-center gap-1 rounded-full bg-moss/10 text-moss px-2 py-0.5 text-[10px] uppercase tracking-[0.08em]"
        title={relWith(r.m.id)!.tags.join(', ')}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${r.connection === 'Connected' ? 'bg-moss' : 'bg-clay'}`} />
        {r.connection}
      </span>
    ) : null

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Directory</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">Every maker in the community</h1>
          <p className="mt-1 text-sm text-charcoal/55">Small makers who share sourcing, shoots and sometimes customers</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 self-start">
          {(
            <div className="relative" ref={dlRef}>
              <div className="flex gap-1.5">
                <button onClick={() => setEmailOpen(true)} className="inline-flex items-center gap-1.5 rounded-md border border-softline bg-warmwhite px-2.5 py-1.5 text-[10px] uppercase tracking-[0.12em] text-charcoal/70 hover:text-charcoal hover:border-charcoal/30 transition-colors focus-ring">
                  <Mail size={11} strokeWidth={1.75} /> Email list
                </button>
                <button onClick={() => setDlOpen((o) => !o)} aria-expanded={dlOpen} className="inline-flex items-center gap-1.5 rounded-md border border-softline bg-warmwhite px-2.5 py-1.5 text-[10px] uppercase tracking-[0.12em] text-charcoal/70 hover:text-charcoal hover:border-charcoal/30 transition-colors focus-ring">
                  <Download size={11} strokeWidth={1.75} /> Excel
                </button>
              </div>
              {dlOpen && (
                <div className="absolute right-0 top-full z-30 mt-1.5 w-56 rounded-lg border border-hairline bg-white py-1.5 shadow-lg">
                  <button onClick={() => exportScope('view')} className="block w-full px-4 py-2 text-left text-sm text-charcoal hover:bg-oat/50 transition-colors focus-ring">Current view ({rows.length})</button>
                  <button onClick={() => exportScope('all')} className="block w-full px-4 py-2 text-left text-sm text-charcoal hover:bg-oat/50 transition-colors focus-ring">All members ({MEMBERS.length})</button>
                </div>
              )}
            </div>
          )}
          <div className="flex rounded-lg border border-softline bg-warmwhite p-1">
            <button onClick={() => setViewMode(true)} aria-pressed={tiles} className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors focus-ring ${tiles ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}>
              <LayoutGrid size={12} strokeWidth={1.75} /> Tiles
            </button>
            <button onClick={() => setViewMode(false)} aria-pressed={!tiles} className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors focus-ring ${!tiles ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}>
              <Table2 size={12} strokeWidth={1.75} /> List
            </button>
          </div>
        </div>
      </div>

      {/* Filter bar — identical in Tiles and List view */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <label className="relative flex-1 min-w-[220px]">
          <SearchIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" strokeWidth={1.75} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search members…"
            className="w-full rounded-md border border-softline bg-warmwhite pl-9 pr-3 py-2.5 text-sm text-charcoal placeholder:text-charcoal/40 focus-ring"
          />
        </label>
        {FACETS.map((f) => (
          <FilterDropdown key={f.id} label={f.label} options={facetOptions[f.id]} selected={sel[f.id]} onToggle={(v) => toggle(f.id, v)} />
        ))}
        <select value={sortId} onChange={(e) => setSort(e.target.value)} aria-label="Sort members" className="rounded-md border border-softline bg-warmwhite px-3 py-2.5 text-sm text-charcoal focus-ring">
          {SORTS.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 min-h-[28px]">
        <p className="text-[11px] uppercase tracking-[0.12em] text-charcoal/45 tabular-nums" aria-live="polite">
          {rows.length} of {MEMBERS.length} members
        </p>
        {chips.map((c) => (
          <button
            key={c.facet + c.value}
            onClick={() => toggle(c.facet, c.value)}
            className="inline-flex items-center gap-1.5 rounded-full bg-charcoal/8 px-3 py-1 text-[11px] text-charcoal hover:bg-charcoal/15 transition-colors focus-ring"
            aria-label={`Remove filter ${c.value}`}
          >
            {c.value}
            <X size={11} />
          </button>
        ))}
        {(chips.length > 0 || q) && (
          <button
            onClick={() => { clearAll(); setQ('') }}
            className="text-[11px] uppercase tracking-[0.12em] text-clay hover:text-charcoal transition-colors focus-ring rounded-sm underline underline-offset-2"
          >
            Clear all
          </button>
        )}
      </div>

      {/* TILES — original brand cards */}
      {tiles && (
        <div className="mt-8 grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {rows.map((r) => (
            <button key={r.m.id} onClick={() => setSelected(r.m)} className="group text-left rounded-xl bg-warmwhite border border-softline p-6 transition-all hover:border-clay/50 hover:shadow-sm focus-ring flex flex-col">
              <div className="flex items-start gap-4">
                <MemberImage member={r.m} size={64} className="group-hover:border-clay/50 transition-colors" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-xl text-charcoal group-hover:text-clay transition-colors leading-tight">{r.m.brand}</h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!council && <ConnectionBadge r={r} />}
                      {r.m.you && !council && <span className="rounded-full bg-clay text-warmwhite px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em]">You</span>}
                    </div>
                  </div>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/45">
                    {memberType(r.m.id)} · {r.m.category} · {r.m.city}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/70">{r.m.line}</p>
              <div className="mt-4 flex flex-wrap gap-1.5 mt-auto">
                {r.m.openTo.map((t) => (
                  <span key={t} className="rounded-full bg-moss/10 text-moss px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em]">{t}</span>
                ))}
                {r.m.seekingRetailers && <OutlinedTag label="Seeking retailers" />}
                {r.m.openToPress && <OutlinedTag label="Open to press" />}
                {!council && !r.m.you && r.shared > 0 && (
                  <span className="inline-flex items-center rounded-full bg-clay/10 text-clay px-2.5 py-0.5 text-[10px] uppercase tracking-[0.08em]" title="Connections you share">
                    {r.shared} shared
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* LIST — spreadsheet table */}
      {!tiles && (
        <div className="mt-2 overflow-x-auto overscroll-x-contain rounded-lg border border-softline bg-warmwhite" style={{ WebkitOverflowScrolling: 'touch' }}>
          <table className="border-collapse text-sm" style={{ minWidth: council ? 1560 : 1240 }}>
            <thead className="sticky top-0 z-10">
              <tr className="bg-oat">
                <th className="sticky left-0 z-20 bg-oat px-3 py-2 border-r border-hairline min-w-[170px] text-left">
                  {headerBtn('brand', 'Brand')}
                </th>
                {([
                  ['category', 'Category', 160], ['city', 'City', 125],
                  ...(council ? ([['state', 'State', 80], ['contact', 'Primary contact', 150], ['title', 'Title', 170], ['email', 'Email', 200], ['phone', 'Phone', 140]] as const) : []),
                  ['description', 'Description', 250], ['tags', 'Tags', 230],
                  ...(council ? ([['website', 'Website', 175], ['instagram', 'Instagram', 150], ['founded', 'Founded', 90], ['level', 'Membership level', 140], ['since', 'Member since', 120]] as const) : ([['connection', 'Connection', 120], ['shared', 'Shared connections', 110], ['website', 'Website', 175]] as const)),
                ] as const).map(([k, label]) => (
                  <th key={k} className="bg-oat px-3 py-2 text-left border-r border-hairline last:border-r-0">
                    {headerBtn(k as SortKey, label)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const cellCls = 'px-3 py-2 border-r border-hairline/70 whitespace-nowrap text-[13px] text-charcoal/80'
                return (
                  <tr key={r.m.id} className="bg-white hover:bg-oat/50 transition-colors">
                    <td className="sticky left-0 z-10 px-3 py-2 border-r border-hairline whitespace-nowrap text-[13px] font-medium bg-white">
                      <button onClick={() => setSelected(r.m)} className="flex items-center gap-2 text-clay hover:text-charcoal transition-colors focus-ring rounded-sm text-left">
                        <MemberImage member={r.m} size={32} />
                        {r.m.brand}
                        {r.m.you && !council && <span className="rounded-full bg-clay text-warmwhite px-2 py-0.5 text-[9px] uppercase tracking-[0.1em]">You</span>}
                      </button>
                    </td>
                    <td className={cellCls}>{r.m.category}</td>
                    <td className={cellCls}>{r.m.city}</td>
                    {council && <td className={cellCls}>{MEMBER_DETAILS[r.m.id].state}</td>}
                    {council && <td className={cellCls}>{MEMBER_DETAILS[r.m.id].contactName}</td>}
                    {council && <td className={cellCls}>{MEMBER_DETAILS[r.m.id].contactTitle}</td>}
                    {council && <td className={cellCls}>{MEMBER_DETAILS[r.m.id].email}</td>}
                    {council && <td className={cellCls}>{MEMBER_DETAILS[r.m.id].phone}</td>}
                    <td className={`${cellCls} max-w-[250px] truncate`} title={r.m.line}>{r.m.line}</td>
                    <td className={cellCls}>
                      <div className="flex flex-wrap gap-1">
                        {r.m.openTo.map((t) => (
                          <span key={t} className="rounded-full bg-moss/10 text-moss px-2 py-0.5 text-[10px] uppercase tracking-[0.08em]">{t}</span>
                        ))}
                        {r.m.seekingRetailers && <span className="rounded-full border border-inputline text-charcoal/60 px-2 py-0.5 text-[10px] uppercase tracking-[0.08em]">Seeking retailers</span>}
                        {r.m.openToPress && <span className="rounded-full border border-inputline text-charcoal/60 px-2 py-0.5 text-[10px] uppercase tracking-[0.08em]">Open to press</span>}
                      </div>
                    </td>
                    {council ? (
                      <>
                        <td className={`${cellCls} last:border-r-0`}>
                          <a
                            href={`https://${r.website}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-clay hover:text-charcoal transition-colors focus-ring rounded-sm"
                            onClick={(e) => e.preventDefault()}
                          >
                            <Globe size={12} /> {r.website}
                          </a>
                        </td>
                        <td className={cellCls}>{MEMBER_DETAILS[r.m.id].instagram}</td>
                        <td className={`${cellCls} tabular-nums`}>{MEMBER_DETAILS[r.m.id].founded}</td>
                        <td className={cellCls}>{MEMBER_DETAILS[r.m.id].level}</td>
                        <td className={`${cellCls} last:border-r-0`}>{MEMBER_DETAILS[r.m.id].memberSince}</td>
                      </>
                    ) : (
                      <>
                        <td className={cellCls}>
                          <span className={`inline-flex items-center gap-1.5 ${r.connection === 'Connected' ? 'text-moss' : r.connection === 'Pending' ? 'text-clay' : 'text-charcoal/40'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${r.connection === 'Connected' ? 'bg-moss' : r.connection === 'Pending' ? 'bg-clay' : 'bg-charcoal/25'}`} />
                            {r.connection}
                          </span>
                        </td>
                        <td className={`${cellCls} text-right tabular-nums`}>{r.m.you ? '—' : r.shared}</td>
                        <td className={`${cellCls} last:border-r-0`}>
                          <a
                            href={`https://${r.website}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-clay hover:text-charcoal transition-colors focus-ring rounded-sm"
                            onClick={(e) => e.preventDefault()}
                          >
                            <Globe size={12} /> {r.website}
                          </a>
                        </td>
                      </>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {!tiles && <p className="mt-2 text-[11px] text-charcoal/40 sm:hidden">Swipe the table sideways to see more columns. The page itself never scrolls sideways.</p>}

      {rows.length === 0 && (
        <div className="mt-10 rounded-xl border border-dashed border-softline px-4 py-14 text-center">
          <p className="font-serif text-xl text-charcoal">No members match these filters</p>
          <p className="mt-1 text-sm text-charcoal/55">Try removing a filter or broadening your search.</p>
          <button
            onClick={() => { clearAll(); setQ('') }}
            className="mt-5 rounded-md border border-softline px-4 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring"
          >
            Clear all filters
          </button>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label={`${selected.brand} profile`}>
          <div className="absolute inset-0 bg-charcoal/30" onClick={() => setSelected(null)} />
          <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-warmwhite shadow-2xl flex flex-col animate-rise">
            <div className="flex items-start justify-between border-b border-softline px-6 py-5">
              <div className="flex items-center gap-4">
                <MemberImage member={selected} size={64} />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-serif text-2xl text-charcoal">{selected.brand}</h2>
                    {selected.you && !council && <span className="rounded-full bg-clay text-warmwhite px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em]">You</span>}
                    {council && withdrawnConsent.has(selected.id) && <span className="rounded-full bg-clay/10 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-clay whitespace-nowrap">Consent withdrawn</span>}
                  </div>
                  <p className="mt-1 text-sm text-charcoal/55">
                    {memberType(selected.id)} · {selected.category} · {selected.city}
                  </p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-full text-charcoal/50 hover:text-charcoal hover:bg-oat transition-colors focus-ring self-start" aria-label="Close panel">
                <X size={17} strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 text-sm">
              <AboutPanel member={selected} />
              {council && (() => {
                const det = MEMBER_DETAILS[selected.id]
                const slug = brandSlug(selected.brand)
                const links: Array<[string, string, string]> = [
                  ['Website', `https://${slug}.example`, 'Globe'],
                  ['LinkedIn', `https://www.linkedin.com/company/${slug}-example`, 'Linkedin'],
                  ['Instagram', `https://www.instagram.com/${det.instagram.replace('@', '')}`, 'Instagram'],
                  ['TikTok', `https://www.tiktok.com/@${slug}-example`, 'Music2'],
                  ['Pinterest', `https://www.pinterest.com/${slug}example`, 'Pin'],
                  ['Email', `mailto:${det.email}`, 'Mail'],
                  ['Phone', `tel:${det.phone.replace(/[^+\d]/g, '')}`, 'Phone'],
                ]
                return (
                  <div className="rounded-xl border border-hairline bg-white p-4">
                    <div className="flex items-center gap-2">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Contact</p>
                    </div>
                    <p className="mt-2 text-xs text-charcoal/55">One-click contact links for this member.</p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {links.map(([label, href, icon]) => {
                        const Icon = CONTACT_ICONS[icon] ?? Globe
                        return (
                          <a key={label} href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-md border border-softline bg-white px-3 py-2 text-[12px] text-charcoal/80 transition-colors hover:border-clay hover:text-clay focus-ring">
                            <Icon size={13} className="shrink-0 text-clay" /> {label}
                          </a>
                        )
                      })}
                    </div>
                  </div>
                )
              })()}
              {council && (() => {
                const det = MEMBER_DETAILS[selected.id]
                return (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Membership details</p>
                    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
                      {[['Primary contact', det.contactName], ['Title', det.contactTitle], ['Email', det.email], ['Phone', det.phone], ['Website', `${brandSlug(selected.brand)}.example`], ['Instagram', det.instagram], ['City and state', `${selected.city.split(',')[0]}, ${det.state}`], ['Founded', String(det.founded)], ['Membership level', det.level], ['Member since', det.memberSince]].map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-charcoal/45">{k}</dt>
                          <dd className="text-charcoal/80">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )
              })()}
              {!council && !selected.you && (
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Your relationship</p>
                  {relWith(selected.id) ? (
                    <p className="mt-1.5 text-charcoal/75">
                      {relWith(selected.id)!.tags.join(', ')} · <span className={relWith(selected.id)!.status === 'Confirmed' ? 'text-moss' : 'text-clay'}>{relWith(selected.id)!.status}</span>
                    </p>
                  ) : (
                    <p className="mt-1.5 text-charcoal/55">Not connected yet.</p>
                  )}
                </div>
              )}
            </div>
            <div className="border-t border-softline px-6 py-4 space-y-2">
              {selected.you && !council && (
                <SubmitToAcButton prefill={{ type: 'Profile update', headline: `${selected.brand} — directory profile update`, description: `Updated listing: ${selected.line} Category: ${selected.category}, ${selected.city}. Open to: ${selected.openTo.join(', ')}.`, link: '' }} />
              )}
              {!selected.you && !council && (
                <div className="flex gap-2">
                  <button onClick={() => setConnectFor(selected)} className="flex-1 rounded-md border border-softline px-3 py-3 text-[12px] uppercase tracking-[0.16em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
                    Connect
                  </button>
                  <button onClick={() => setContactFor(selected)} className="flex-1 rounded-md bg-charcoal px-3 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
                    Contact
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {connectFor && <ConnectModal member={connectFor} onClose={() => setConnectFor(null)} />}
      {contactFor && <ContactGate member={contactFor} onDone={() => setContactFor(null)} />}
      {emailOpen && <EmailListModal council={council} count={rows.length} onClose={() => setEmailOpen(false)} onSent={(scope) => { setEmailOpen(false); { const to = council ? 'karen@accessoriescouncil.org' : 'wren@wrenandhollis.example'; setToast(scope === 'all' ? `List of all ${MEMBERS.length} members sent to ${to}` : `List sent to ${to}`) } }} />}
      {toast && <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-charcoal px-5 py-2.5 text-sm text-warmwhite shadow-lg" role="status">{toast}</div>}
    </div>
  )
}

function EmailListModal({ council, count, onClose, onSent }: { council: boolean; count: number; onClose: () => void; onSent: (scope: 'view' | 'all') => void }) {
  const [scope, setScope] = useState<'view' | 'all'>('view')
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-charcoal/30" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl bg-warmwhite p-6 shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 text-charcoal/40 hover:text-charcoal focus-ring" aria-label="Close">
          <X size={16} />
        </button>
        <h2 className="font-serif text-2xl text-charcoal">Email me this list</h2>
        <p className="mt-2 text-sm text-charcoal/60">We will send a spreadsheet of the member list to your inbox.</p>
        <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Send to</p>
        <input readOnly value={council ? 'karen@accessoriescouncil.org' : 'wren@wrenandhollis.example'} className="mt-1.5 w-full rounded-md border border-softline bg-oat/50 px-3 py-2.5 text-sm text-charcoal/70" />
        <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Which members?</p>
        <div className="mt-1.5 space-y-1.5">
          <label className="flex items-center gap-2 text-sm text-charcoal/80">
            <input type="radio" name="dl-scope" checked={scope === 'view'} onChange={() => setScope('view')} className="w-3.5 h-3.5 accent-clay" />
            Current view ({count} member{count === 1 ? '' : 's'})
          </label>
          <label className="flex items-center gap-2 text-sm text-charcoal/80">
            <input type="radio" name="dl-scope" checked={scope === 'all'} onChange={() => setScope('all')} className="w-3.5 h-3.5 accent-clay" />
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

function OutlinedTag({ label }: { label: string }) {
  return <span className="rounded-full border border-inputline text-charcoal/60 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em]">{label}</span>
}

function FilterDropdown({ label, options, selected, onToggle }: { label: string; options: Option[]; selected: string[]; onToggle: (v: string) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2.5 text-sm transition-colors focus-ring ${selected.length ? 'border-clay/60 text-clay' : 'border-softline bg-warmwhite text-charcoal/70 hover:border-clay/50'}`}
      >
        {label}
        {selected.length > 0 && <span className="rounded-full bg-clay px-1.5 py-0.5 text-[10px] text-warmwhite tabular-nums">{selected.length}</span>}
        <ChevronDown size={13} className="text-charcoal/40" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-1.5 max-h-72 w-64 overflow-y-auto rounded-lg border border-hairline bg-white py-1.5 shadow-lg">
          {options.map((o) => (
            <label key={o.value} className="flex cursor-pointer items-center gap-2.5 px-3 py-1.5 text-sm text-charcoal transition-colors hover:bg-oat/50">
              <input type="checkbox" checked={selected.includes(o.value)} onChange={() => onToggle(o.value)} className="w-3.5 h-3.5 accent-clay" />
              <span className="flex-1">{o.label}</span>
              <span className="text-[11px] text-charcoal/40 tabular-nums">{o.count}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

function ContactGate({ member, onDone }: { member: Member; onDone: () => void }) {
  const { memberContexts } = useStore()
  const ctx = memberContexts.find((c) => c.context.member === member.id)
  const rules = ctx
    ? { confirmedOnly: ctx.rules.confirmedOnly, showEmail: ctx.rules.showEmail, email: ctx.context.email.value }
    : { confirmedOnly: false, showEmail: false, email: undefined }
  return <ContactModal member={member} rules={rules} onClose={onDone} />
}
