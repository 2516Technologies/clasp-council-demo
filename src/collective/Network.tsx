import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Network as NetworkIcon, Table2, ZoomIn, ZoomOut, RotateCcw, X, Search as SearchIcon, ArrowUpDown, Sparkles, UserPlus, Check, MinusCircle, Maximize, ChevronDown } from 'lucide-react'
import { MEMBERS, REL_TAGS, relMeta, SUGGESTIONS } from '@/collective/data'
import type { Member, Relationship, RelTag, RelStatus } from '@/collective/data'
import { useStore } from '@/store'
import { TagChip, ConnectModal, IntroModal } from './ConnectModal'
import { ContactModal, AboutPanel } from './About'
import { MemberImage } from './images'
import { BrandList } from './BrandList'

type Iso = { kind: 'tag' | 'category' | 'city'; value: string }

const CAT_COLORS: Record<Member['category'], string> = {
  Optical: '#B5654A',
  Jewelry: '#1F3A5F',
  Footwear: '#6B8F71',
  Handbags: '#C9962B',
  'Hats and hair': '#7A3E65',
  'Belts and small leather goods': '#3E8FB0',
  Materials: '#7A5230',
  'Other accessories': '#111111',
}
const ACCENT = '#B5654A'
const PENDING_GREY = '#BDBDBD'

const initials = (brand: string) =>
  brand
    .replace(/&/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

type Layout = 'force' | 'category' | 'city'

function useIsMobile() {
  const [m, setM] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false))
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const on = () => setM(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

export function Network({ mode = 'member', embedded = false }: { mode?: 'member' | 'council'; embedded?: boolean }) {
  const { relationships, settings, respondRelationship } = useStore()
  const isMobile = useIsMobile()
  const [view, setView] = useState<'graph' | 'list'>('graph')
  const [tag, setTag] = useState<'All' | RelTag>('All')
  const [cat, setCat] = useState('All')
  const [city, setCity] = useState('All')
  const [status, setStatus] = useState<'All' | RelStatus>('All')
  const [connectFor, setConnectFor] = useState<Member | null>(null)
  const [contactFor, setContactFor] = useState<Member | null>(null)
  const [showAbout, setShowAbout] = useState(false)
  const [focus, setFocus] = useState<string | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [isolate, setIsolate] = useState<Iso | null>(null)
  const [hidden, setHidden] = useState<{ cats: string[]; rels: RelTag[]; cities: string[] }>({ cats: [], rels: [], cities: [] })
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [resetTick, setResetTick] = useState(0)

  const visible = useMemo(() => {
    // privacy: your connections hidden when showConnections is off (you still appear)
    if (mode === 'council') return relationships
    return relationships.filter((r) => (r.a === 'm0' || r.b === 'm0' ? settings.showConnections : true))
  }, [relationships, settings.showConnections, mode])

  const facetOk = (id: string) => {
    const m = MEMBERS.find((x) => x.id === id)
    if (!m) return true
    if (cat !== 'All' && m.category !== cat) return false
    if (city !== 'All' && m.city !== city) return false
    return true
  }

  const filtered = useMemo(
    () =>
      visible.filter((r) => {
        if (status !== 'All' && r.status !== status) return false
        if (tag !== 'All' && !r.tags.includes(tag)) return false
        if (mode === 'council') return facetOk(r.a) || facetOk(r.b)
        const other = r.a === 'm0' ? r.b : r.a
        return facetOk(other)
      }),
    [visible, tag, cat, city, status, mode]
  )

  const confirmedCount = visible.filter((r) => r.status === 'Confirmed').length
  const cities = Array.from(new Set(MEMBERS.map((m) => m.city))).sort()
  const cats = Array.from(new Set(MEMBERS.map((m) => m.category)))
  const filterActive = tag !== 'All' || cat !== 'All' || city !== 'All' || status !== 'All'
  const clearFilters = () => { setTag('All'); setCat('All'); setCity('All'); setStatus('All') }
  const resetView = () => {
    setTag('All'); setCat('All'); setCity('All'); setStatus('All')
    setIsolate(null)
    setHidden({ cats: [], rels: [], cities: [] })
    setFocus(null)
    setResetTick((t) => t + 1)
  }

  const pendingForYou = relationships.filter((r) => r.status === 'Pending' && r.awaiting === 'b' && (r.a === 'm0' || r.b === 'm0'))

  const degreeOf = useCallback((id: string) => visible.filter((r) => r.a === id || r.b === id).length, [visible])
  const listLimited = !!isolate || !!focus || tag !== 'All' || cat !== 'All' || city !== 'All'
  const listMembers = useMemo(() => {
    let out = MEMBERS
    if (cat !== 'All') out = out.filter((m) => m.category === cat)
    if (city !== 'All') out = out.filter((m) => m.city === city)
    if (tag !== 'All') {
      const ok = new Set(visible.filter((r) => r.tags.includes(tag as RelTag)).flatMap((r) => [r.a, r.b]))
      out = out.filter((m) => ok.has(m.id))
    }
    if (isolate) {
      const ok = new Set<string>()
      if (isolate.kind === 'category') MEMBERS.forEach((m) => { if (m.category === isolate.value) ok.add(m.id) })
      else if (isolate.kind === 'city') MEMBERS.forEach((m) => { if (m.city === isolate.value) ok.add(m.id) })
      else visible.forEach((r) => { if (r.tags.includes(isolate.value as RelTag)) { ok.add(r.a); ok.add(r.b) } })
      out = out.filter((m) => ok.has(m.id))
    }
    if (focus) {
      const keep = new Set<string>([focus])
      visible.forEach((r) => { if (r.a === focus) keep.add(r.b); if (r.b === focus) keep.add(r.a) })
      out = out.filter((m) => keep.has(m.id))
    }
    return out
  }, [cat, city, tag, isolate, focus, visible])
  const showAll = () => { setFocus(null); setIsolate(null); setTag('All'); setCat('All'); setCity('All'); setStatus('All'); setHidden({ cats: [], rels: [], cities: [] }) }
  const toggleCat = (c: string) => setHidden((h) => ({ ...h, cats: h.cats.includes(c) ? h.cats.filter((x) => x !== c) : [...h.cats, c] }))
  const toggleRel = (t: RelTag) => setHidden((h) => ({ ...h, rels: h.rels.includes(t) ? h.rels.filter((x) => x !== t) : [...h.rels, t] }))
  const toggleCity = (c: string) => setHidden((h) => ({ ...h, cities: h.cities.includes(c) ? h.cities.filter((x) => x !== c) : [...h.cities, c] }))

  // member mode: legend click-to-hide removes those rows from the graph only
  const graphRows = useMemo(() => {
    if (mode === 'council') return filtered
    return filtered.filter((r) => {
      if (r.tags.some((t) => hidden.rels.includes(t))) return false
      const catOff = (id: string) => {
        const m = MEMBERS.find((x) => x.id === id)
        return !m || hidden.cats.includes(m.category)
      }
      return !(catOff(r.a) && catOff(r.b))
    })
  }, [filtered, hidden, mode])

  const filterSelects = (
    <>
      <select value={tag} onChange={(e) => setTag(e.target.value as typeof tag)} className="rounded-md border border-softline bg-warmwhite px-3 py-2 text-xs text-charcoal focus-ring">
        <option value="All">All tags</option>
        {REL_TAGS.map((t) => (
          <option key={t.id} value={t.id}>{t.id}</option>
        ))}
      </select>
      <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-md border border-softline bg-warmwhite px-3 py-2 text-xs text-charcoal focus-ring">
        <option value="All">All categories</option>
        {cats.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <select value={city} onChange={(e) => setCity(e.target.value)} className="rounded-md border border-softline bg-warmwhite px-3 py-2 text-xs text-charcoal focus-ring">
        <option value="All">All cities</option>
        {cities.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="rounded-md border border-softline bg-warmwhite px-3 py-2 text-xs text-charcoal focus-ring">
        <option value="All">All statuses</option>
        <option>Confirmed</option>
        <option>Pending</option>
      </select>
      {filterActive && (
        <button onClick={clearFilters} className="text-[11px] uppercase tracking-[0.12em] text-clay hover:text-charcoal transition-colors focus-ring rounded-sm">
          Clear filters
        </button>
      )}
    </>
  )

  return (
    <div>
      {!embedded && (
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Network</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">Who knows whom</h1>
          <p className="mt-1 text-sm text-charcoal/55">
            {MEMBERS.length} members, {confirmedCount} confirmed connections
          </p>
        </div>
        <div className="flex rounded-lg border border-softline bg-warmwhite p-1 self-start">
          {(['graph', 'list'] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`rounded-md px-3.5 py-2 md:py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors focus-ring inline-flex items-center gap-1.5 ${view === v ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}>
              {v === 'graph' ? <NetworkIcon size={12} strokeWidth={1.75} /> : <Table2 size={12} strokeWidth={1.75} />}
              {v === 'graph' ? 'Graph' : 'List'}
            </button>
          ))}
        </div>
      </div>
      )}

      {/* desktop filters */}
      <div className="hidden md:flex mt-6 flex-wrap gap-2 items-center">{filterSelects}</div>

      {/* mobile collapsible filters + legend */}
      <div className="md:hidden mt-4 rounded-xl bg-warmwhite border border-softline overflow-hidden">
        <button onClick={() => setFiltersOpen(!filtersOpen)} aria-expanded={filtersOpen} className="w-full flex items-center justify-between px-4 py-3 text-[11px] uppercase tracking-[0.14em] text-charcoal/70 focus-ring">
          <span className="inline-flex items-center gap-2">Filters{filterActive ? ' · on' : ''}</span>
          <ChevronDown size={14} className={`transition-transform duration-200 ${filtersOpen ? 'rotate-180' : ''}`} />
        </button>
        {filtersOpen && (
          <div className="px-4 pb-4 border-t border-softline pt-3">
            <div className="flex flex-wrap gap-2">{filterSelects}</div>
            <p className="mt-4 text-[10px] uppercase tracking-[0.12em] text-charcoal/50 mb-1.5">Tag colors</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              {REL_TAGS.map((t) => (
                <span key={t.id} className="inline-flex items-center gap-1.5 text-[10px] text-charcoal/70">
                  <span className="w-2 h-2 rounded-full" style={{ background: t.dot }} /> {t.id}
                </span>
              ))}
            </div>
            <p className="mt-2 text-[10px] text-charcoal/45">Dashed = pending · size = connections · pinch to zoom, drag to pan</p>
          </div>
        )}
      </div>

      {mode === 'member' && pendingForYou.length > 0 && view !== 'list' && (
        <div className="mt-5 rounded-xl bg-warmwhite border border-clay/30 p-4 flex items-center justify-between gap-4">
          <p className="text-sm text-charcoal/70">
            <span className="font-medium text-charcoal">{pendingForYou.length} connection request{pendingForYou.length > 1 ? 's' : ''} sent</span> — waiting for the other member to confirm. Pending lines are drawn dashed on the map.
          </p>
          <button onClick={() => setStatus('Pending')} className="shrink-0 rounded-md border border-clay/40 text-clay px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] hover:bg-clay hover:text-warmwhite transition-colors focus-ring">
            Review
          </button>
        </div>
      )}

      <div className={mode === 'council' ? 'mt-6' : 'mt-6 grid xl:grid-cols-[1fr_300px] gap-6 items-start'}>
        <div>
          {view === 'graph' && <GraphView mobile={isMobile} rows={graphRows} focus={focus} setFocus={setFocus} onConnect={(m) => setConnectFor(m)} onContact={(m) => setContactFor(m)} allVisible={visible} mode={mode} hidden={hidden} toggleCat={toggleCat} toggleRel={toggleRel} toggleCity={toggleCity} resetTick={resetTick} onReset={resetView} isolate={isolate} setIsolate={setIsolate} hoverId={hoverId} setHoverId={setHoverId} />}
          {view === 'list' && <ListView rows={filtered} onConnect={(m) => setConnectFor(m)} respond={respondRelationship} council={mode === 'council'} />}
        </div>
        {mode === 'member' && <SuggestPanel />}
      </div>

      {mode === 'council' && (
        <BrandList
          members={listMembers}
          limited={listLimited}
          onShowAll={showAll}
          focus={focus}
          onFocus={(id) => setFocus(focus === id ? null : id)}
          onHover={setHoverId}
          degreeOf={degreeOf}
        />
      )}

      {connectFor && <ConnectModal member={connectFor} onClose={() => setConnectFor(null)} />}
      {contactFor && <ContactGateFocused member={contactFor} onDone={() => setContactFor(null)} />}
    </div>
  )
}

function ContactGateFocused({ member, onDone }: { member: Member; onDone: () => void }) {
  const { myContext, memberContexts } = useStore()
  const ctx = memberContexts.find((c) => c.context.member === member.id)
  const rules = ctx
    ? { confirmedOnly: ctx.rules.confirmedOnly, showEmail: ctx.rules.showEmail, email: ctx.context.email.value }
    : { confirmedOnly: false, showEmail: false, email: undefined }
  void myContext
  return <ContactModal member={member} rules={rules} onClose={onDone} />
}

/* ---------------- Graph ---------------- */

function nodeRadius(m: Member, deg: number, council = false): number {
  return m.you && !council ? 26 : 12 + Math.min(10, deg * 1.6)
}

function GraphView({ mobile, rows, focus, setFocus, onConnect, onContact, allVisible, mode, hidden, toggleCat, toggleRel, toggleCity, resetTick, onReset, isolate, setIsolate, hoverId, setHoverId }: {
  mobile: boolean
  rows: Relationship[]
  focus: string | null
  setFocus: (id: string | null) => void
  onConnect: (m: Member) => void
  onContact: (m: Member) => void
  allVisible: Relationship[]
  mode: 'member' | 'council'
  hidden: { cats: string[]; rels: RelTag[]; cities: string[] }
  toggleCat: (c: string) => void
  toggleRel: (t: RelTag) => void
  toggleCity: (c: string) => void
  resetTick: number
  onReset: () => void
  isolate: Iso | null
  setIsolate: (v: Iso | null) => void
  hoverId: string | null
  setHoverId: (id: string | null) => void
}) {
  const [showAbout, setShowAbout] = useState(false)
  const memberAt = (id: string) => MEMBERS.find((m) => m.id === id)!
  const focused = focus ? memberAt(focus) : null
  const focusRels = focus ? rows.filter((r) => r.a === focus || r.b === focus) : []
  const visibleIds = useMemo(() => {
    const s = new Set<string>()
    rows.forEach((r) => { s.add(r.a); s.add(r.b) })
    if (mode === 'member') s.add('m0')
    return s
  }, [rows, mode])
  const visibleMembers = useMemo(() => MEMBERS.filter((m) => visibleIds.has(m.id)), [visibleIds])
  const { relationships } = useStore()
  const sharedCount = (m: Member) => {
    if (m.you) return 0
    const mine = relationships.filter((r) => r.status === 'Confirmed' && (r.a === 'm0' || r.b === 'm0')).map((r) => (r.a === 'm0' ? r.b : r.a))
    const theirs = relationships.filter((r) => r.status === 'Confirmed' && (r.a === m.id || r.b === m.id)).map((r) => (r.a === m.id ? r.b : r.a))
    return mine.filter((x) => theirs.includes(x)).length
  }

  return (
    <div>
      {mobile ? (
        <MobileGraph rows={rows} ids={visibleIds} visibleMembers={visibleMembers} focus={focus} setFocus={setFocus} mode={mode} hidden={hidden} toggleRel={toggleRel} toggleCat={toggleCat} toggleCity={toggleCity} resetTick={resetTick} onReset={onReset} isolate={isolate} setIsolate={setIsolate} />
      ) : (
        <DesktopGraph rows={rows} ids={visibleIds} visibleMembers={visibleMembers} focus={focus} setFocus={setFocus} allVisible={allVisible} mode={mode} hidden={hidden} toggleRel={toggleRel} toggleCat={toggleCat} toggleCity={toggleCity} resetTick={resetTick} onReset={onReset} isolate={isolate} setIsolate={setIsolate} hoverId={hoverId} setHoverId={setHoverId} />
      )}

      {/* desktop focus card */}
      {focused && !mobile && (
        <div className="mt-4 rounded-xl bg-warmwhite border border-softline p-5 relative">
          <button onClick={() => setFocus(null)} className="absolute top-4 right-4 p-1.5 rounded-full text-charcoal/50 hover:text-charcoal hover:bg-oat transition-colors focus-ring" aria-label="Close focus card">
            <X size={15} strokeWidth={1.5} />
          </button>
          <FocusHeader focused={focused} onAbout={() => setShowAbout(!showAbout)} showAbout={showAbout} onConnect={onConnect} onContact={onContact} mode={mode} />
          <FocusBody focused={focused} focusRels={focusRels} showAbout={showAbout} memberAt={memberAt} shared={sharedCount(focused)} mode={mode} />
        </div>
      )}

      {/* mobile bottom sheet */}
      {focused && mobile && (
        <BottomSheet open={!!focused} onClose={() => { setFocus(null); setShowAbout(false) }}>
          <div className="relative">
            <button onClick={() => { setFocus(null); setShowAbout(false) }} className="absolute top-0 right-0 p-1.5 rounded-full text-charcoal/50 hover:text-charcoal hover:bg-oat transition-colors focus-ring" aria-label="Close">
              <X size={16} strokeWidth={1.5} />
            </button>
            <FocusHeader focused={focused} onAbout={() => setShowAbout(!showAbout)} showAbout={showAbout} onConnect={onConnect} onContact={onContact} mode={mode} />
            <FocusBody focused={focused} focusRels={focusRels} showAbout={showAbout} memberAt={memberAt} shared={sharedCount(focused)} mode={mode} />
          </div>
        </BottomSheet>
      )}

      {rows.length === 0 && (
        <div className="mt-4 rounded-xl border border-dashed border-softline bg-warmwhite/60 py-14 text-center">
          <p className="text-sm text-charcoal/50">No tagged connections match these filters.</p>
        </div>
      )}
    </div>
  )
}

function FocusHeader({ focused, onAbout, showAbout, onConnect, onContact, mode }: { focused: Member; onAbout: () => void; showAbout: boolean; onConnect: (m: Member) => void; onContact: (m: Member) => void; mode: 'member' | 'council' }) {
  const { consentLog } = useStore()
  const withdrawn = mode === 'council' && consentLog.some((c) => c.memberId === focused.id && c.status === 'Withdrawn')
  return (
    <div className="flex flex-wrap items-center gap-3 pr-8">
      <span className="w-11 h-11 rounded-[2px] flex items-center justify-center text-white text-sm font-medium shrink-0" style={{ background: focused.you ? ACCENT : CAT_COLORS[focused.category] }}>
        {initials(focused.brand)}
      </span>
      <div className="min-w-0">
        <h3 className="font-serif text-xl text-charcoal leading-tight">{focused.brand}</h3>
        <p className="text-[11px] uppercase tracking-[0.12em] text-charcoal/45">{focused.category} · {focused.city}</p>
        {withdrawn && <span className="mt-1 inline-block rounded-full bg-clay/10 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-clay whitespace-nowrap">Consent withdrawn</span>}
      </div>
      {!focused.you && mode === 'member' && (
        <div className="flex gap-2 w-full sm:w-auto sm:ml-auto">
          <button onClick={onAbout} className={`flex-1 sm:flex-none rounded-md border px-3 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors focus-ring ${showAbout ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-softline text-charcoal/70 hover:border-clay hover:text-clay'}`}>
            About
          </button>
          <button onClick={() => onConnect(focused)} className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
            <UserPlus size={13} /> Ask for an intro
          </button>
          <button onClick={() => onContact(focused)} className="flex-1 sm:flex-none rounded-md bg-charcoal px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
            Message member
          </button>
        </div>
      )}
      {!focused.you && mode === 'council' && (
        <div className="flex gap-2 w-full sm:w-auto sm:ml-auto">
          <button onClick={onAbout} className={`flex-1 sm:flex-none rounded-md border px-3 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors focus-ring ${showAbout ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-softline text-charcoal/70 hover:border-clay hover:text-clay'}`}>
            About
          </button>
          <button onClick={() => onContact(focused)} className="flex-1 sm:flex-none rounded-md bg-charcoal px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
            Message member
          </button>
        </div>
      )}
    </div>
  )
}

function FocusBody({ focused, focusRels, showAbout, memberAt, shared, mode = 'member' }: { focused: Member; focusRels: Relationship[]; showAbout: boolean; memberAt: (id: string) => Member; shared: number; mode?: 'member' | 'council' }) {
  return (
    <>
      <p className="mt-3 text-sm text-charcoal/70">
        {mode === 'council' ? (
          <>{focused.category} · {focused.city} · {focusRels.length} connection{focusRels.length === 1 ? '' : 's'}.</>
        ) : (
          <>{focused.category} · {focused.city} · {shared} shared connection{shared === 1 ? '' : 's'} · {focusRels.length} relationship{focusRels.length === 1 ? '' : 's'} in view.</>
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {focused.seekingRetailers && <span className="rounded-full border border-inputline text-charcoal/60 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.08em]">Seeking retailers</span>}
        {focused.openToPress && <span className="rounded-full border border-inputline text-charcoal/60 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.08em]">Open to press</span>}
      </div>
      {showAbout && <div className="mt-4 border-t border-softline pt-4"><AboutPanel member={focused} /></div>}
      <div className="mt-3 flex flex-wrap gap-2">
        {focusRels.map((r) => {
          const other = memberAt(r.a === focused.id ? r.b : r.a)
          return (
            <span key={r.id} className="inline-flex items-center gap-2 rounded-full border border-softline bg-oat/50 pl-2.5 pr-3 py-1 text-xs text-charcoal/75">
              <span className="font-medium">{other.brand}</span>
              {r.tags.map((t) => <TagChip key={t} tag={t} />)}
              {r.status === 'Pending' && <span className="text-[10px] uppercase tracking-[0.1em] text-clay">Pending</span>}
            </span>
          )
        })}
        {focusRels.length === 0 && <p className="text-sm text-charcoal/50">No visible relationships match the current filters.</p>}
      </div>
    </>
  )
}

function BottomSheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} role="dialog" aria-modal="true" aria-hidden={!open}>
      <div className={`absolute inset-0 bg-charcoal/30 transition-opacity duration-300 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} onClick={onClose} />
      <div className={`absolute inset-x-0 bottom-0 max-h-[75vh] overflow-y-auto rounded-t-2xl bg-warmwhite shadow-2xl transition-transform duration-300 ease-out pointer-events-auto ${open ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="sticky top-0 flex justify-center pt-2 pb-1 bg-warmwhite">
          <span className="w-10 h-1 rounded-full bg-charcoal/20" />
        </div>
        <div className="px-5 pb-8">{children}</div>
      </div>
    </div>
  )
}

/* ---------------- Desktop graph (unchanged layout) ---------------- */

function DesktopGraph({ rows, ids, visibleMembers, focus, setFocus, allVisible, mode, hidden, toggleRel, toggleCat, toggleCity, resetTick, onReset, isolate, setIsolate, hoverId, setHoverId }: { rows: Relationship[]; ids: Set<string>; visibleMembers: Member[]; focus: string | null; setFocus: (id: string | null) => void; allVisible: Relationship[]; mode: 'member' | 'council'; hidden: { cats: string[]; rels: RelTag[]; cities: string[] }; toggleRel: (t: RelTag) => void; toggleCat: (c: string) => void; toggleCity: (c: string) => void; resetTick: number; onReset: () => void; isolate: Iso | null; setIsolate: (v: Iso | null) => void; hoverId: string | null; setHoverId: (id: string | null) => void }) {
  const [layout, setLayout] = useState<Layout>('force')
  const [zoom, setZoom] = useState(1)
  const [cursor, setCursor] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState<string | null>(null)
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>(() => layoutPositions('force', mode === 'council'))
  const [fit, setFit] = useState({ s: 1, tx: 0, ty: 0 })

  const ghost = (m: Member) => {
    if (!isolate) return false
    if (isolate.kind === 'category') return m.category !== isolate.value
    if (isolate.kind === 'city') return m.city !== isolate.value
    return false
  }
  const ghostRel = (r: Relationship) => {
    if (!isolate) return false
    if (isolate.kind === 'tag') return !r.tags.includes(isolate.value as RelTag)
    const ma = MEMBERS.find((x) => x.id === r.a)
    const mb = MEMBERS.find((x) => x.id === r.b)
    if (isolate.kind === 'category') return ma?.category !== isolate.value && mb?.category !== isolate.value
    return ma?.city !== isolate.value && mb?.city !== isolate.value
  }
  const containerRef = useRef<HTMLDivElement>(null)
  const dragOffset = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 })
  const canonical = useMemo(() => layoutPositions(layout, mode === 'council'), [layout, mode])
  const idsKey = useMemo(() => Array.from(ids).sort().join(','), [ids])

  const toContent = (clientX: number, clientY: number, _axis?: 'x' | 'y') => {
    const rect = containerRef.current!.getBoundingClientRect()
    const cx = ((clientX - rect.left - fit.tx) / (fit.s || 1) - rect.width / 2) / (zoom || 1) + rect.width / 2
    const cy = ((clientY - rect.top - fit.ty) / (fit.s || 1) - rect.height / 2) / (zoom || 1) + rect.height / 2
    return { x: cx, y: cy }
  }

  const refit = () => {
    const pts = visibleMembers.map((m) => canonical[m.id]).filter((p): p is { x: number; y: number } => !!p)
    const w = containerRef.current?.clientWidth ?? 900
    const h = 560
    if (pts.length === 0) {
      setFit({ s: 1, tx: 0, ty: 0 })
    } else {
      const pad = 48
      const minX = Math.min(...pts.map((p) => p.x)) - pad
      const maxX = Math.max(...pts.map((p) => p.x)) + pad
      const minY = Math.min(...pts.map((p) => p.y)) - pad
      const maxY = Math.max(...pts.map((p) => p.y)) + pad
      const bw = Math.max(maxX - minX, 1)
      const bh = Math.max(maxY - minY, 1)
      const s = Math.min(1, w / bw, h / bh)
      setFit({ s, tx: (w - bw * s) / 2 - minX * s, ty: (h - bh * s) / 2 - minY * s })
    }
    setZoom(1)
  }

  // re-center and fit the visible bubbles whenever the layout or the filtered node set changes
  useEffect(() => {
    refit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, idsKey, resetTick])

  // keep the graph fitted whenever the container size changes, including when it becomes visible again
  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => refit())
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, idsKey, resetTick])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHoverId(null)
        setFocus(null)
        setIsolate(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setFocus, setIsolate])

  // Reset view returns the layout, pan and zoom to the default fit
  useEffect(() => {
    if (resetTick === 0) return
    setLayout('force')
    setPositions(layoutPositions('force', mode === 'council'))
  }, [resetTick, mode])

  const degree = useMemo(() => {
    const d: Record<string, number> = {}
    allVisible.forEach((r) => {
      d[r.a] = (d[r.a] ?? 0) + 1
      d[r.b] = (d[r.b] ?? 0) + 1
    })
    return d
  }, [allVisible])

  const degreeIn = useMemo(() => {
    const d: Record<string, number> = {}
    rows.forEach((r) => {
      d[r.a] = (d[r.a] ?? 0) + 1
      d[r.b] = (d[r.b] ?? 0) + 1
    })
    return d
  }, [rows])

  const activeEdges = useMemo(() => {
    const key = (a: string, b: string) => [a, b].sort().join('|')
    const m = new Map<string, Relationship[]>()
    rows.forEach((r) => {
      const k = key(r.a, r.b)
      m.set(k, [...(m.get(k) ?? []), r])
    })
    return m
  }, [rows])

  const relayout = (l: Layout) => {
    setLayout(l)
    setPositions(layoutPositions(l, mode === 'council'))
    setZoom(1)
  }

  const pendingCount = rows.filter((r) => r.status === 'Pending').length

  const bbox = useMemo(() => {
    const pts = visibleMembers.map((m) => positions[m.id]).filter((p): p is { x: number; y: number } => !!p)
    if (pts.length === 0) return null
    const pad = 60
    const minX = Math.min(...pts.map((p) => p.x)) - pad
    const maxX = Math.max(...pts.map((p) => p.x)) + pad
    const minY = Math.min(...pts.map((p) => p.y)) - pad
    const maxY = Math.max(...pts.map((p) => p.y)) + pad
    return { x: minX, y: minY, w: Math.max(maxX - minX, 1), h: Math.max(maxY - minY, 1) }
  }, [visibleMembers, positions])

  const toolBtn = 'rounded-lg border border-softline bg-warmwhite p-2 text-charcoal/60 hover:text-charcoal transition-colors focus-ring shadow-sm'

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="flex rounded-lg border border-softline bg-warmwhite p-1 shadow-sm">
          {(['force', 'category', 'city'] as Layout[]).map((l) => (
            <button key={l} onClick={() => relayout(l)} className={`rounded-md px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] transition-colors focus-ring ${layout === l ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}>
              {l === 'force' ? 'Tagged connections' : l === 'category' ? 'By category' : 'By city'}
            </button>
          ))}
        </div>
        <button onClick={onReset} className="inline-flex items-center gap-1.5 rounded-lg bg-[#B5654A] px-3 py-2 text-[10px] uppercase tracking-[0.12em] text-white hover:bg-[#9a5540] transition-colors focus-ring shadow-sm">
          <RotateCcw size={13} strokeWidth={1.75} /> Reset view
        </button>
        <button onClick={() => setZoom((z) => Math.min(2, z + 0.2))} className={toolBtn} aria-label="Zoom in">
          <ZoomIn size={14} strokeWidth={1.5} />
        </button>
        <button onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))} className={toolBtn} aria-label="Zoom out">
          <ZoomOut size={14} strokeWidth={1.5} />
        </button>
        <button onClick={() => { relayout(layout); setFocus(null) }} className={toolBtn} aria-label="Reset layout">
          <RotateCcw size={14} strokeWidth={1.5} />
        </button>
      </div>
      <div className="relative mt-2 overflow-hidden" style={{ height: 560 }}>
        <div
          ref={containerRef}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
          onClick={(e) => {
            if ((e.target as HTMLElement).tagName !== 'BUTTON') { setFocus(null); setIsolate(null) }
          }}
          onWheel={(e) => {
            e.preventDefault()
            setZoom((z) => Math.min(2, Math.max(0.6, z - e.deltaY * 0.001)))
          }}
          onMouseMove={(e) => {
            if (!dragging || !containerRef.current) return
            const rect = containerRef.current.getBoundingClientRect()
            const x = toContent(e.clientX, e.clientY, 'x').x
            const y = toContent(e.clientX, e.clientY, 'y').y
            setPositions((p) => ({ ...p, [dragging]: { x: x - dragOffset.current.dx, y: y - dragOffset.current.dy } }))
          }}
          onMouseUp={() => setDragging(null)}
          onMouseLeave={() => setDragging(null)}
        >
          <div className="absolute inset-0" style={{ transform: `translate(${fit.tx}px, ${fit.ty}px) scale(${fit.s})`, transformOrigin: '0 0', transition: 'transform 0.3s ease' }}>
            <div className="absolute inset-0" style={{ transform: `scale(${zoom})`, transformOrigin: 'center center', transition: dragging ? 'none' : 'transform 0.25s ease' }}>
            {bbox ? (
            <svg className="absolute pointer-events-none" style={{ left: bbox.x, top: bbox.y, width: bbox.w, height: bbox.h, overflow: 'visible' }}>
              {Array.from(activeEdges.entries()).map(([key, rels]) => {
                const [a, b] = key.split('|')
                const pa = positions[a]
                const pb = positions[b]
                if (!pa || !pb) return null
                const dim = focus && a !== focus && b !== focus
                return rels.map((r, i) => {
                  const faded = ghostRel(r)
                  const meta = relMeta(r.tags[0])
                  const off = i * 5
                  const mx = (pa.x + pb.x) / 2 - bbox.x
                  const my = (pa.y + pb.y) / 2 - off - bbox.y
                  // trim each end so the line stops at the node edge, never under it
                  const dx = pb.x - pa.x
                  const dy = pb.y - pa.y
                  const len = Math.hypot(dx, dy) || 1
                  const ra = nodeRadius(MEMBERS.find((m) => m.id === a)!, degreeIn[a] ?? 0) + 3
                  const rb = nodeRadius(MEMBERS.find((m) => m.id === b)!, degreeIn[b] ?? 0) + 3
                  const x1 = pa.x + (dx / len) * ra - bbox.x
                  const y1 = pa.y + (dy / len) * ra - bbox.y
                  const x2 = pb.x - (dx / len) * rb - bbox.x
                  const y2 = pb.y - (dy / len) * rb - bbox.y
                  return (
                    <g key={r.id} opacity={dim ? 0.15 : faded ? 0.12 : r.status === 'Pending' ? 0.7 : 1}>
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={r.status === 'Pending' ? PENDING_GREY : meta.dot} strokeWidth={1.5} strokeDasharray={r.status === 'Pending' ? '5 4' : undefined} />
                      {hoverId === r.id && (
                        <text x={mx} y={my - 4} textAnchor="middle" fontSize="9" fill="#111111" className="uppercase tracking-wide">
                          {r.tags.join(' · ')}
                        </text>
                      )}
                    </g>
                  )
                })
              })}
            </svg>
            ) : null}

            {visibleMembers.map((m) => {
              const p = positions[m.id]
              if (!p) return null
              const deg = degree[m.id] ?? 0
              const r = nodeRadius(m, deg, mode === 'council')
              const isNeighbor = focus ? rows.some((x) => (x.a === focus && x.b === m.id) || (x.b === focus && x.a === m.id)) : false
              const isHoverNeighbor = hoverId ? rows.some((x) => (x.a === hoverId && x.b === m.id) || (x.b === hoverId && x.a === m.id)) : false
              const dim = (!!focus && focus !== m.id && !isNeighbor) || (!!hoverId && hoverId !== m.id && !isHoverNeighbor)
              const faded = ghost(m)
              const fill = focus === m.id ? ACCENT : CAT_COLORS[m.category]
              return (
                <button
                  key={m.id}
                  className="absolute rounded-full flex items-center justify-center font-medium text-white transition-opacity duration-150 focus-ring"
                  style={{
                    left: p.x - r,
                    top: p.y - r,
                    width: r * 2,
                    height: r * 2,
                    background: fill,
                    border: '2px solid #ffffff',
                    outline: focus === m.id ? `2px solid ${m.you && mode === 'member' ? '#111111' : fill}` : m.you && mode === 'member' ? '2px solid #111111' : 'none',
                    outlineOffset: m.you && mode === 'member' ? 3 : focus === m.id ? 3 : 0,
                    fontSize: Math.max(8, r * 0.42),
                    opacity: faded ? 0.18 : dim ? 0.15 : 1,
                    zIndex: m.you && mode === 'member' ? 5 : 2,
                    cursor: dragging === m.id ? 'grabbing' : 'pointer',
                  }}
                  onMouseDown={(e) => {
                    const rect = containerRef.current!.getBoundingClientRect()
                    dragOffset.current = { dx: toContent(e.clientX, e.clientY).x - p.x, dy: toContent(e.clientX, e.clientY).y - p.y }
                    setDragging(m.id)
                  }}
                  onClick={(e) => { e.stopPropagation(); setFocus(focus === m.id ? null : m.id) }}
                  onMouseEnter={(e) => { setHoverId(m.id); setCursor({ x: e.clientX - (containerRef.current?.getBoundingClientRect().left ?? 0), y: e.clientY - (containerRef.current?.getBoundingClientRect().top ?? 0) }) }}
                  onMouseMove={(e) => setCursor({ x: e.clientX - (containerRef.current?.getBoundingClientRect().left ?? 0), y: e.clientY - (containerRef.current?.getBoundingClientRect().top ?? 0) })}
                  onMouseLeave={() => setHoverId(null)}
                  aria-label={`${m.brand}, ${deg} connections`}
                >
                  <span className="rounded-full overflow-hidden block" style={{ width: r * 1.5, height: r * 1.5 }}>
                    <MemberImage member={m} size={Math.round(r * 1.5)} className="!border-0 !bg-transparent" />
                  </span>
                </button>
              )
            })}
          </div>
          </div>
        </div>

        {hoverId && (() => {
          const hm = MEMBERS.find((m) => m.id === hoverId)
          if (!hm) return null
          const hdeg = degreeIn[hm.id] ?? 0
          return (
            <div
              className="pointer-events-none absolute z-20 w-56 rounded-lg border border-softline bg-white shadow-lg p-3.5"
              style={{ left: Math.min(cursor.x + 14, (containerRef.current?.clientWidth ?? 900) - 236), top: Math.min(cursor.y + 14, 560 - 132) }}
              aria-hidden
            >
              <p className="font-serif text-sm text-charcoal leading-tight">{hm.brand}</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-charcoal/45">{hm.category} · {hm.city}</p>
              <p className="mt-1.5 text-xs text-charcoal/70">{hdeg} connection{hdeg === 1 ? '' : 's'}</p>
              {(hm.seekingRetailers || hm.openToPress) && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {hm.seekingRetailers && <span className="rounded-full border border-inputline text-charcoal/60 px-2 py-0.5 text-[9px] uppercase tracking-[0.08em]">Seeking retailers</span>}
                  {hm.openToPress && <span className="rounded-full border border-inputline text-charcoal/60 px-2 py-0.5 text-[9px] uppercase tracking-[0.08em]">Open to press</span>}
                </div>
              )}
            </div>
          )
        })()}

        <div className="absolute bottom-3 left-3 z-10 flex flex-col rounded-lg bg-white/95 border border-hairline p-3 max-w-[calc(100%-80px)]">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-[10px] uppercase tracking-[0.12em] text-grey2">{mode === 'member' ? (layout === 'force' ? 'Relationships, click to hide' : layout === 'category' ? 'Categories, click to hide' : 'Cities, click to hide') : (layout === 'force' ? 'Relationships, click to isolate' : layout === 'category' ? 'Categories, click to isolate' : 'Cities, click to isolate')}</span>
            {isolate && (
              <button onClick={() => setIsolate(null)} className="rounded-full border border-clay/40 bg-clay/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.1em] text-clay hover:bg-clay hover:text-warmwhite transition-colors focus-ring">Clear: {isolate.value}</button>
            )}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {layout === 'force' && (
              <>
                {REL_TAGS.map((t) => {
                  const sel = isolate?.kind === 'tag' && isolate.value === t.id
                  const off = mode === 'member' && hidden.rels.includes(t.id)
                  return (
                    <button key={t.id} onClick={() => (mode === 'member' ? toggleRel(t.id) : setIsolate(sel ? null : { kind: 'tag', value: t.id }))} aria-pressed={mode === 'member' ? !off : sel} title={mode === 'member' ? (off ? `Show ${t.id}` : `Hide ${t.id}`) : sel ? 'Clear isolation' : `Show only ${t.id}`} className={`inline-flex items-center gap-1.5 text-[10px] transition-opacity duration-150 focus-ring ${off ? 'opacity-35 line-through' : sel ? 'font-medium text-charcoal' : mode === 'council' ? 'text-grey2 hover:text-charcoal' : ''} hover:opacity-80`}>
                      <span className="w-2 h-2 rounded-full" style={{ background: t.dot, outline: sel ? '2px solid #111111' : 'none', outlineOffset: 2 }} /> {t.id}
                    </button>
                  )
                })}
                <span className="inline-flex items-center gap-1.5 text-[10px] text-charcoal">
                  <span className="w-2 h-2 rounded-full" style={{ background: PENDING_GREY }} /> Pending
                </span>
              </>
            )}
            {layout === 'category' && (Object.keys(CAT_COLORS) as Member['category'][]).map((c) => {
              const sel = isolate?.kind === 'category' && isolate.value === c
              const off = mode === 'member' && hidden.cats.includes(c)
              return (
                <button key={c} onClick={() => (mode === 'member' ? toggleCat(c) : setIsolate(sel ? null : { kind: 'category', value: c }))} aria-pressed={mode === 'member' ? !off : sel} title={mode === 'member' ? (off ? `Show ${c}` : `Hide ${c}`) : sel ? 'Clear isolation' : `Show only ${c}`} className={`inline-flex items-center gap-1.5 text-[10px] transition-opacity duration-150 focus-ring ${off ? 'opacity-35 line-through' : sel ? 'font-medium text-charcoal' : mode === 'council' ? 'text-grey2 hover:text-charcoal' : ''} hover:opacity-80`}>
                  <span className="w-2 h-2 rounded-[2px]" style={{ background: CAT_COLORS[c], outline: sel ? '2px solid #111111' : 'none', outlineOffset: 2 }} /> {c}
                </button>
              )
            })}
            {layout === 'city' && Array.from(new Set(MEMBERS.map((m) => m.city))).sort().map((c) => {
              const sel = isolate?.kind === 'city' && isolate.value === c
              const off = mode === 'member' && hidden.cities.includes(c)
              return (
                <button key={c} onClick={() => (mode === 'member' ? toggleCity(c) : setIsolate(sel ? null : { kind: 'city', value: c }))} aria-pressed={mode === 'member' ? !off : sel} title={mode === 'member' ? (off ? `Show ${c}` : `Hide ${c}`) : sel ? 'Clear isolation' : `Show only ${c}`} className={`inline-flex items-center gap-1.5 text-[10px] transition-opacity duration-150 focus-ring ${off ? 'opacity-35 line-through' : sel ? 'font-medium text-charcoal' : mode === 'council' ? 'text-grey2 hover:text-charcoal' : ''} hover:opacity-80`}>
                  <span className="w-2 h-2 rounded-[2px]" style={{ background: '#8A8A8A', outline: sel ? '2px solid #111111' : 'none', outlineOffset: 2 }} /> {c}
                </button>
              )
            })}
          </div>
        </div>
      </div>
      {pendingCount > 0 && <p className="mt-3 text-xs text-charcoal/45">{pendingCount} pending request{pendingCount === 1 ? '' : 's'} shown dashed until confirmed.</p>}
    </div>
  )
}

/* ---------------- Mobile graph: SVG viewBox, fit-to-screen, touch ---------------- */

const DESIGN = { w: 900, h: 560 }

function MobileGraph({ rows, ids, visibleMembers, focus, setFocus, mode, hidden, toggleRel, toggleCat, toggleCity, resetTick, onReset, isolate, setIsolate }: { rows: Relationship[]; ids: Set<string>; visibleMembers: Member[]; focus: string | null; setFocus: (id: string | null) => void; mode: 'member' | 'council'; hidden: { cats: string[]; rels: RelTag[]; cities: string[] }; toggleRel: (t: RelTag) => void; toggleCat: (c: string) => void; toggleCity: (c: string) => void; resetTick: number; onReset: () => void; isolate: Iso | null; setIsolate: (v: Iso | null) => void }) {
  const [layout, setLayout] = useState<Layout>('force')
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>(() => layoutPositions('force', mode === 'council'))
  const containerRef = useRef<HTMLDivElement>(null)
  const [vb, setVb] = useState({ x: 0, y: 0, w: DESIGN.w, h: DESIGN.h })
  const touch = useRef({ mode: 'none' as 'none' | 'pan' | 'pinch', x: 0, y: 0, vbX: 0, vbY: 0, dist: 0, t0: 0, moved: false })

  const fit = useCallback(() => {
    const pos = Object.entries(positions).filter(([id]) => ids.has(id)).map(([, p]) => p)
    if (pos.length === 0) return
    const pad = 40
    const minX = Math.min(...pos.map((p) => p.x)) - pad
    const maxX = Math.max(...pos.map((p) => p.x)) + pad
    const minY = Math.min(...pos.map((p) => p.y)) - pad
    const maxY = Math.max(...pos.map((p) => p.y)) + pad
    const bw = maxX - minX
    const bh = maxY - minY
    const el = containerRef.current
    if (!el) {
      setVb({ x: minX, y: minY, w: Math.max(bw, DESIGN.w * 0.4), h: (bh * Math.max(bw, DESIGN.w * 0.4)) / bw })
      return
    }
    // viewBox units per screen px, equal in both axes (preserveAspectRatio meet)
    const scale = Math.max(bw / el.clientWidth, bh / el.clientHeight)
    const vw = el.clientWidth * scale
    const vh = el.clientHeight * scale
    setVb({ x: minX + bw / 2 - vw / 2, y: minY + bh / 2 - vh / 2, w: vw, h: vh })
  }, [positions, ids])

  // auto-fit on load, after filter or layout change
  useEffect(() => {
    fit()
    const el = containerRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => fit())
    ro.observe(el)
    return () => ro.disconnect()
  }, [fit, layout, rows, resetTick])

  const relayout = (l: Layout) => {
    setLayout(l)
    setPositions(layoutPositions(l, mode === 'council'))
  }

  // Reset view returns the layout to the default fit
  useEffect(() => {
    if (resetTick === 0) return
    setLayout('force')
    setPositions(layoutPositions('force', mode === 'council'))
  }, [resetTick, mode])

  const degree = useMemo(() => {
    const d: Record<string, number> = {}
    rows.forEach((r) => {
      d[r.a] = (d[r.a] ?? 0) + 1
      d[r.b] = (d[r.b] ?? 0) + 1
    })
    return d
  }, [rows])

  const pxPerUnit = useMemo(() => {
    const el = containerRef.current
    return el ? el.clientWidth / vb.w : 0.4
  }, [vb.w])

  const minR = 18 / (pxPerUnit || 0.4) // ~36px tap target on screen
  const focusNeighbors = useMemo(() => {
    if (!focus) return new Set<string>()
    return new Set(rows.filter((r) => r.a === focus || r.b === focus).map((r) => (r.a === focus ? r.b : r.a)))
  }, [focus, rows])

  const ghostM = (m: Member) => {
    if (!isolate) return false
    if (isolate.kind === 'category') return m.category !== isolate.value
    if (isolate.kind === 'city') return m.city !== isolate.value
    return false
  }
  const ghostR = (r: Relationship) => {
    if (!isolate) return false
    if (isolate.kind === 'tag') return !r.tags.includes(isolate.value as RelTag)
    const ma = MEMBERS.find((x) => x.id === r.a)
    const mb = MEMBERS.find((x) => x.id === r.b)
    if (isolate.kind === 'category') return ma?.category !== isolate.value && mb?.category !== isolate.value
    return ma?.city !== isolate.value && mb?.city !== isolate.value
  }

  const toSvg = (clientX: number, clientY: number) => {
    const rect = containerRef.current!.getBoundingClientRect()
    return { x: vb.x + ((clientX - rect.left) * vb.w) / rect.width, y: vb.y + ((clientY - rect.top) * vb.h) / rect.height }
  }

  const onTouchStart = (e: React.TouchEvent) => {
    const el = containerRef.current
    if (!el) return
    if (e.touches.length === 1) {
      touch.current = { mode: 'pan', x: e.touches[0].clientX, y: e.touches[0].clientY, vbX: vb.x, vbY: vb.y, dist: 0, t0: Date.now(), moved: false }
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      touch.current = { mode: 'pinch', x: 0, y: 0, vbX: vb.x, vbY: vb.y, dist: Math.hypot(dx, dy), t0: Date.now(), moved: true }
    }
  }

  const onTouchMove = (e: React.TouchEvent) => {
    const t = touch.current
    if (t.mode === 'none') return
    e.preventDefault()
    const el = containerRef.current
    if (!el) return
    if (t.mode === 'pan' && e.touches.length === 1) {
      const dx = e.touches[0].clientX - t.x
      const dy = e.touches[0].clientY - t.y
      if (Math.abs(dx) + Math.abs(dy) > 10) t.moved = true
      const u = vb.w / el.clientWidth
      setVb((v) => ({ ...v, x: t.vbX - dx * u, y: t.vbY - dy * u }))
    } else if (t.mode === 'pinch' && e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      const dist = Math.hypot(dx, dy)
      const ratio = dist / (t.dist || dist)
      const rect = el.getBoundingClientRect()
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top
      setVb((v) => {
        const nw = Math.min(2600, Math.max(220, v.w / ratio))
        const anchorX = v.x + (midX * v.w) / rect.width
        const anchorY = v.y + (midY * v.h) / rect.height
        const nh = (v.h / v.w) * nw
        return { x: anchorX - (midX * nw) / rect.width, y: anchorY - (midY * nh) / rect.height, w: nw, h: nh }
      })
    }
  }

  const onTouchEnd = (e: React.TouchEvent) => {
    const t = touch.current
    if (t.mode === 'pan' && !t.moved && Date.now() - t.t0 < 400) {
      const last = e.changedTouches[e.changedTouches.length - 1]
      const p = toSvg(last.clientX, last.clientY)
      const hit = visibleMembers.find((m) => {
        const q = positions[m.id]
        const r = m.you && mode === 'member' ? minR * 1.3 : minR
        return q && Math.hypot(p.x - q.x, p.y - q.y) <= r + 6
      })
      if (hit) setFocus(focus === hit.id ? null : hit.id)
      else { setFocus(null); setIsolate(null) }
    }
    touch.current.mode = 'none'
  }

  return (
    <div>
        <div className="mb-2 flex flex-col items-start gap-1.5">
          <div className="flex rounded-lg border border-softline bg-warmwhite p-1 shadow-sm">
            {(['force', 'category', 'city'] as Layout[]).map((l) => (
              <button key={l} onClick={() => relayout(l)} className={`rounded-md px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] transition-colors focus-ring ${layout === l ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60'}`}>
                {l === 'force' ? 'Tagged' : l === 'category' ? 'Category' : 'City'}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <button onClick={onReset} className="inline-flex items-center gap-1.5 rounded-lg bg-[#B5654A] px-2.5 py-2 text-[10px] uppercase tracking-[0.1em] text-white transition-colors focus-ring shadow-sm">
              <RotateCcw size={12} strokeWidth={1.75} /> Reset view
            </button>
            <button onClick={fit} className="inline-flex items-center gap-1.5 rounded-lg border border-softline bg-warmwhite px-2.5 py-2 text-[10px] uppercase tracking-[0.1em] text-charcoal/70 hover:text-charcoal transition-colors focus-ring shadow-sm">
              <Maximize size={12} strokeWidth={1.75} /> Fit
            </button>
          </div>
        </div>

      <div className="relative overflow-hidden" style={{ height: 440 }} ref={containerRef}>
        <svg
          className="absolute inset-0 h-full w-full touch-none select-none"
          viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
          preserveAspectRatio="xMidYMid meet"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onTouchCancel={() => (touch.current.mode = 'none')}
        >
          {rows.map((r) => {
            const pa = positions[r.a]
            const pb = positions[r.b]
            if (!pa || !pb) return null
            const meta = relMeta(r.tags[0])
            const dim = focus && r.a !== focus && r.b !== focus
            const ma = MEMBERS.find((m) => m.id === r.a)
            const mb = MEMBERS.find((m) => m.id === r.b)
            const degA = rows.filter((x) => x.a === r.a || x.b === r.a).length
            const degB = rows.filter((x) => x.a === r.b || x.b === r.b).length
            const ra = (ma && mb ? nodeRadius(ma, degA, mode === 'council') : minR) + 3 / (pxPerUnit || 0.4)
            const rb = (ma && mb ? nodeRadius(mb, degB, mode === 'council') : minR) + 3 / (pxPerUnit || 0.4)
            const dx = pb.x - pa.x
            const dy = pb.y - pa.y
            const len = Math.hypot(dx, dy) || 1
            const x1 = pa.x + (dx / len) * ra
            const y1 = pa.y + (dy / len) * ra
            const x2 = pb.x - (dx / len) * rb
            const y2 = pb.y - (dy / len) * rb
            return (
              <line
                key={r.id}
                x1={x1} y1={y1} x2={x2} y2={y2}
                strokeWidth={(r.status === 'Pending' ? 1.25 : 1.5) / (pxPerUnit || 0.4)}
                stroke={r.status === 'Pending' ? PENDING_GREY : meta.dot}
                strokeDasharray={r.status === 'Pending' ? `${6 / (pxPerUnit || 0.4)} ${4 / (pxPerUnit || 0.4)}` : undefined}
                opacity={dim ? 0.15 : ghostR(r) ? 0.12 : r.status === 'Pending' ? 0.7 : 1}
              />
            )
          })}
          {visibleMembers.map((m) => {
            const p = positions[m.id]
            if (!p) return null
            const deg = degree[m.id] ?? 0
            const r = nodeRadius(m, deg, mode === 'council')
            const isFocus = focus === m.id
            const isNeighbor = focusNeighbors.has(m.id)
            const dim = !!focus && !isFocus && !isNeighbor
            const faded = ghostM(m)
            const fs = 12 / (pxPerUnit || 0.4)
            return (
              <g key={m.id} opacity={faded ? 0.18 : dim ? 0.15 : 1}>
                <circle
                  cx={p.x} cy={p.y} r={r}
                  fill={isFocus ? ACCENT : CAT_COLORS[m.category]}
                  stroke="#ffffff" strokeWidth={2 / (pxPerUnit || 0.4)}
                />
                {m.you && mode === 'member' && (
                  <circle cx={p.x} cy={p.y} r={r + 5 / (pxPerUnit || 0.4)} fill="none" stroke="#111111" strokeWidth={2 / (pxPerUnit || 0.4)} />
                )}
                {isFocus && !m.you && (
                  <circle cx={p.x} cy={p.y} r={r + 5 / (pxPerUnit || 0.4)} fill="none" stroke={ACCENT} strokeWidth={2 / (pxPerUnit || 0.4)} />
                )}
                {r >= 26 ? (
                  <foreignObject x={p.x - r * 0.72} y={p.y - r * 0.72} width={r * 1.44} height={r * 1.44}>
                    <span style={{ display: 'block', width: '100%', height: '100%', borderRadius: '9999px', overflow: 'hidden' }}>
                      <MemberImage member={m} size={Math.round(r * 1.44)} className="!border-0 !bg-transparent" />
                    </span>
                  </foreignObject>
                ) : (
                  <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fill="#ffffff" fontSize={fs * 0.78} fontWeight={500}>
                    {initials(m.brand)}
                  </text>
                )}
                {(m.you && mode === 'member' ? true : isFocus || (focus && isNeighbor) ? true : false) && (
                  <text x={p.x} y={p.y + r + fs * 1.3} textAnchor="middle" fill="#111111" fontSize={fs} fontWeight={500} stroke="#ffffff" strokeWidth={fs * 0.18} paintOrder="stroke">
                    {m.brand}
                  </text>
                )}
              </g>
            )
          })}
        </svg>

        <div className="absolute bottom-2 left-2 right-14 z-10 flex flex-col rounded-lg bg-white/95 border border-hairline p-2.5">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span className="text-[9px] uppercase tracking-[0.12em] text-grey2">{mode === 'member' ? (layout === 'force' ? 'Relationships, tap to hide' : layout === 'category' ? 'Categories, tap to hide' : 'Cities, tap to hide') : (layout === 'force' ? 'Relationships, tap to isolate' : layout === 'category' ? 'Categories, tap to isolate' : 'Cities, tap to isolate')}</span>
            {isolate && (
              <button onClick={() => setIsolate(null)} className="rounded-full border border-clay/40 bg-clay/10 px-1.5 py-0.5 text-[8px] uppercase tracking-[0.1em] text-clay transition-colors focus-ring">Clear</button>
            )}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 max-h-24 overflow-y-auto">
            {layout === 'force' && (
              <>
                {REL_TAGS.map((t) => {
                  const sel = isolate?.kind === 'tag' && isolate.value === t.id
                  const off = mode === 'member' && hidden.rels.includes(t.id)
                  return (
                    <button key={t.id} onClick={() => (mode === 'member' ? toggleRel(t.id) : setIsolate(sel ? null : { kind: 'tag', value: t.id }))} aria-pressed={mode === 'member' ? !off : sel} className={`inline-flex items-center gap-1 text-[9px] transition-opacity duration-150 focus-ring ${off ? 'opacity-35 line-through' : sel ? 'font-medium text-charcoal' : mode === 'council' ? 'text-grey2' : ''}`}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: t.dot, outline: sel ? '2px solid #111111' : 'none', outlineOffset: 2 }} /> {t.id}
                    </button>
                  )
                })}
                <span className="inline-flex items-center gap-1 text-[9px] text-charcoal">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: PENDING_GREY }} /> Pending
                </span>
              </>
            )}
            {layout === 'category' && (Object.keys(CAT_COLORS) as Member['category'][]).map((c) => {
              const sel = isolate?.kind === 'category' && isolate.value === c
              const off = mode === 'member' && hidden.cats.includes(c)
              return (
                <button key={c} onClick={() => (mode === 'member' ? toggleCat(c) : setIsolate(sel ? null : { kind: 'category', value: c }))} aria-pressed={mode === 'member' ? !off : sel} className={`inline-flex items-center gap-1 text-[9px] transition-opacity duration-150 focus-ring ${off ? 'opacity-35 line-through' : sel ? 'font-medium text-charcoal' : mode === 'council' ? 'text-grey2' : ''}`}>
                  <span className="w-1.5 h-1.5 rounded-[2px]" style={{ background: CAT_COLORS[c], outline: sel ? '2px solid #111111' : 'none', outlineOffset: 2 }} /> {c}
                </button>
              )
            })}
            {layout === 'city' && Array.from(new Set(MEMBERS.map((m) => m.city))).sort().map((c) => {
              const sel = isolate?.kind === 'city' && isolate.value === c
              const off = mode === 'member' && hidden.cities.includes(c)
              return (
                <button key={c} onClick={() => (mode === 'member' ? toggleCity(c) : setIsolate(sel ? null : { kind: 'city', value: c }))} aria-pressed={mode === 'member' ? !off : sel} className={`inline-flex items-center gap-1 text-[9px] transition-opacity duration-150 focus-ring ${off ? 'opacity-35 line-through' : sel ? 'font-medium text-charcoal' : mode === 'council' ? 'text-grey2' : ''}`}>
                  <span className="w-1.5 h-1.5 rounded-[2px]" style={{ background: '#8A8A8A', outline: sel ? '2px solid #111111' : 'none', outlineOffset: 2 }} /> {c}
                </button>
              )
            })}
          </div>
        </div>

        <p className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 rounded-full bg-charcoal/80 text-warmwhite text-[10px] px-3 py-1 pointer-events-none">
          {focus ? MEMBERS.find((m) => m.id === focus)?.brand : 'Tap a brand · drag to pan · pinch to zoom'}
        </p>
      </div>
      <p className="mt-3 text-xs text-charcoal/45">{rows.filter((r) => r.status === 'Pending').length} pending shown dashed until confirmed.</p>
    </div>
  )
}

function layoutPositions(layout: Layout, council = false): Record<string, { x: number; y: number }> {
  const pos: Record<string, { x: number; y: number }> = {}
  if (layout === 'force') {
    // deterministic pseudo-force: circle with brand-seeded angle and radius by id hash
    MEMBERS.forEach((m, i) => {
      const ang = (i / MEMBERS.length) * Math.PI * 2 + m.id.length
      const rad = m.you && !council ? 0 : 150 + ((m.brand.length * 37) % 140)
      pos[m.id] = { x: 470 + Math.cos(ang) * rad, y: 280 + Math.sin(ang) * rad * 0.72 }
    })
  } else {
    const keyOf = (m: Member) => (layout === 'category' ? m.category : m.city)
    const groups = Array.from(new Set(MEMBERS.map(keyOf)))
    MEMBERS.forEach((m) => {
      const gi = groups.indexOf(keyOf(m))
      const inGroup = MEMBERS.filter((x) => keyOf(x) === keyOf(m))
      const mi = inGroup.findIndex((x) => x.id === m.id)
      const col = gi % 4
      const row = Math.floor(gi / 4)
      const spread = Math.min(140, inGroup.length * 18)
      pos[m.id] = {
        x: 130 + col * 230 + (mi % 3) * 60 - spread / 3,
        y: 80 + row * 160 + mi * 26,
      }
    })
  }
  return pos
}

/* ---------------- List ---------------- */

function ListView({ rows, onConnect, respond, council = false }: { rows: Relationship[]; onConnect: (m: Member) => void; respond: (id: string, accept: boolean) => void; council?: boolean }) {
  const [q, setQ] = useState('')
  const [sortKey, setSortKey] = useState<'member' | 'tags' | 'status'>('member')
  const { settings } = useStore()
  const brand = (id: string) => MEMBERS.find((m) => m.id === id)?.brand ?? id
  const memberOf = (id: string) => MEMBERS.find((m) => m.id === id)

  const sorted = useMemo(() => {
    const f = rows.filter((r) => !q || `${brand(r.a)} ${brand(r.b)} ${r.tags.join(' ')} ${r.where ?? ''}`.toLowerCase().includes(q.toLowerCase()))
    return [...f].sort((a, b) => {
      if (sortKey === 'status') return a.status.localeCompare(b.status) || brand(a.a).localeCompare(brand(b.a))
      if (sortKey === 'tags') return a.tags[0].localeCompare(b.tags[0])
      return `${brand(a.a)}${brand(a.b)}`.localeCompare(`${brand(b.a)}${brand(b.b)}`)
    })
  }, [rows, q, sortKey, settings])

  return (
    <div className="rounded-xl bg-warmwhite border border-softline overflow-hidden">
      <div className="flex flex-col sm:flex-row gap-3 p-4 border-b border-softline">
        <label className="relative flex-1">
          <SearchIcon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" strokeWidth={1.75} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search members, tags, where we met…" className="w-full rounded-md border border-softline pl-8 pr-3 py-2 text-sm text-charcoal placeholder:text-charcoal/40 focus-ring" />
        </label>
        <button onClick={() => setSortKey(sortKey === 'member' ? 'tags' : sortKey === 'tags' ? 'status' : 'member')} className="inline-flex items-center gap-1.5 rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/60 hover:border-clay hover:text-clay transition-colors focus-ring">
          <ArrowUpDown size={12} /> Sort: {sortKey === 'member' ? 'Member' : sortKey === 'tags' ? 'Tag' : 'Status'}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-softline text-left text-[10px] uppercase tracking-[0.14em] text-charcoal/45">
              <th className="px-4 py-2.5 font-normal">Member A</th>
              <th className="px-4 py-2.5 font-normal">Member B</th>
              <th className="px-4 py-2.5 font-normal">Tags</th>
              <th className="px-4 py-2.5 font-normal">Where &amp; when</th>
              <th className="px-4 py-2.5 font-normal">Status</th>
              <th className="px-4 py-2.5 font-normal"></th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => {
              const involvesYou = r.a === 'm0' || r.b === 'm0'
              const otherId = r.a === 'm0' ? r.b : r.a
              const other = memberOf(otherId)
              const showWhere = r.where && !(involvesYou && !settings.showWhereMet)
              return (
                <tr key={r.id} className="border-b border-softline/70 last:border-0 hover:bg-oat/50 transition-colors">
                  <td className="px-4 py-3 text-charcoal whitespace-nowrap">{brand(r.a)}</td>
                  <td className="px-4 py-3 text-charcoal whitespace-nowrap">{brand(r.b)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">{r.tags.map((t) => <TagChip key={t} tag={t} />)}</div>
                  </td>
                  <td className="px-4 py-3 text-charcoal/60 text-xs">{showWhere ? r.where : '—'}{r.when ? ` · ${r.when}` : ''}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em] ${r.status === 'Confirmed' ? 'bg-moss/10 text-moss' : 'bg-clay/10 text-clay'}`}>{r.status}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {council ? null : involvesYou && r.status === 'Pending' && r.awaiting === 'a' ? (
                      <button onClick={() => respond(r.id, true)} className="inline-flex items-center gap-1 rounded-md border border-moss/50 text-moss px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] hover:bg-moss hover:text-warmwhite transition-colors focus-ring">
                        <Check size={11} /> Confirm
                      </button>
                    ) : council ? null : involvesYou && r.status === 'Pending' ? (
                      <span className="text-[10px] uppercase tracking-[0.1em] text-charcoal/40">Awaiting them</span>
                    ) : !involvesYou && other ? (
                      <button onClick={() => onConnect(other)} className="text-[10px] uppercase tracking-[0.1em] text-clay hover:text-charcoal transition-colors focus-ring rounded-sm">
                        Connect
                      </button>
                    ) : null}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {sorted.length === 0 && <p className="py-12 text-center text-sm text-charcoal/50">No relationships match. Adjust the filters above or search for something broader.</p>}
      </div>
    </div>
  )
}

/* ---------------- Suggestions ---------------- */

function SuggestPanel() {
  const { settings, relationships, pushToday, pushDigest } = useStore()
  const [introFor, setIntroFor] = useState<{ member: string; via: string } | null>(null)
  const [asked, setAsked] = useState<string[]>([])

  const suggestions = useMemo(() => {
    if (!settings.allowIntros) return []
    const confirmedWithYou = relationships.filter((r) => r.status === 'Confirmed' && (r.a === 'm0' || r.b === 'm0')).map((r) => (r.a === 'm0' ? r.b : r.a))
    return SUGGESTIONS.filter((s) => !confirmedWithYou.includes(s.member)).slice(0, 4)
  }, [settings.allowIntros, relationships])

  const memberBrand = (id: string) => MEMBERS.find((m) => m.id === id)?.brand ?? 'a member'

  return (
    <aside className="rounded-xl bg-warmwhite border border-softline p-5">
      <h2 className="font-serif text-xl text-charcoal inline-flex items-center gap-2">
        <Sparkles size={15} strokeWidth={1.5} className="text-clay" /> People you might meet
      </h2>
      <p className="mt-1 text-xs text-charcoal/50">Based on shared suppliers, events and mutual connections.</p>
      <div className="mt-4 space-y-3">
        {suggestions.map((s) => (
          <div key={s.id} className="rounded-lg border border-softline bg-oat/40 p-4">
            <p className="font-medium text-sm text-charcoal">{memberBrand(s.member)}</p>
            <p className="mt-1 text-xs leading-relaxed text-charcoal/60">{s.reason}</p>
            {s.mutual.length > 0 && <p className="mt-1 text-[11px] text-charcoal/45">via {s.mutual.map(memberBrand).join(', ')}</p>}
            {asked.includes(s.id) ? (
              <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-moss inline-flex items-center gap-1">
                <Check size={12} /> Intro requested
              </p>
            ) : (
              <button
                onClick={() => {
                  setIntroFor({ member: memberBrand(s.member), via: memberBrand(s.mutual[0] ?? 'm10') })
                  setAsked((a) => [...a, s.id])
                  pushToday(`Intro requested: ${memberBrand(s.member)} via ${memberBrand(s.mutual[0] ?? 'm10')}`)
                  pushDigest(`You asked ${memberBrand(s.mutual[0] ?? 'm10')} for an intro to ${memberBrand(s.member)}.`)
                }}
                className="mt-3 w-full rounded-md border border-softline bg-warmwhite px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring inline-flex items-center justify-center gap-1.5"
              >
                <UserPlus size={12} /> Ask for an intro
              </button>
            )}
          </div>
        ))}
        {suggestions.length === 0 && (
          <div className="rounded-lg border border-dashed border-softline py-10 text-center">
            <p className="text-sm text-charcoal/50 px-4">You are already connected with everyone we would suggest. The map did its job.</p>
          </div>
        )}
        {!settings.allowIntros && (
          <div className="rounded-lg border border-dashed border-softline py-10 text-center px-4">
            <MinusCircle size={18} strokeWidth={1.25} className="mx-auto text-charcoal/35" />
            <p className="mt-2 text-sm text-charcoal/55">Suggested introductions are turned off in your privacy settings.</p>
          </div>
        )}
      </div>
      {introFor && <IntroModal member={introFor.member} via={introFor.via} onClose={() => setIntroFor(null)} />}
    </aside>
  )
}
