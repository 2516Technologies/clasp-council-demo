import { useEffect, useMemo, useState } from 'react'
import { BarChart3, CalendarDays, Check, ChevronRight, ClipboardList, Clock, Copy, CreditCard, LayoutDashboard, Link2, Mail, MapPin, MessageSquare, Megaphone, Network as NetworkIcon, Plus, Shield, Sparkles, Upload, UserPlus, Users, X, CircleDot } from 'lucide-react'
import { BackButton } from '@/council/parts'
import { useStore, type CouncilSubmission } from '@/store'
import { MEMBERS } from '@/collective/data'
import { DirectoryHub } from '@/collective/DirectoryHub'
import type { NavItem } from '@/App'
import { CouncilAskData } from '@/council/AskData'
import { CouncilTeam } from '@/council/Team'
import { CouncilCommunications } from '@/council/Communications'
import { CouncilBilling } from '@/council/Billing'
import { CouncilRequestFeature } from '@/council/RequestFeature'
import { STAFF, type Staff } from '@/council/staff'

export type CouncilPage = 'overview' | 'directory' | 'network' | 'team' | 'privacy' | 'events' | 'messages' | 'review' | 'invite' | 'communications' | 'billing' | 'analytics' | 'askdata' | 'request'

type Access = 'included' | 'addon' | 'request'
type Nav = { id: CouncilPage; label: string; icon: typeof LayoutDashboard; access: Access }

const NAV: Nav[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, access: 'included' },
  { id: 'directory', label: 'Directory', icon: Users, access: 'included' },
  { id: 'team', label: 'Team', icon: UserPlus, access: 'included' },
  { id: 'privacy', label: 'Privacy', icon: Shield, access: 'included' },
  { id: 'events', label: 'Events', icon: CalendarDays, access: 'addon' },
  { id: 'messages', label: 'Messages', icon: MessageSquare, access: 'addon' },
  { id: 'review', label: 'Review queue', icon: ClipboardList, access: 'addon' },
  { id: 'invite', label: 'Invite members', icon: Plus, access: 'addon' },
  { id: 'communications', label: 'Communications', icon: Megaphone, access: 'addon' },
  { id: 'billing', label: 'Billing', icon: CreditCard, access: 'addon' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, access: 'addon' },
  { id: 'askdata', label: 'Ask my Data', icon: Sparkles, access: 'addon' },
  { id: 'request', label: 'Request a feature', icon: CircleDot, access: 'request' },
]

export function Council({ page, setPage, exposeNav, onUnread }: { page: CouncilPage; setPage: (p: CouncilPage) => void; exposeNav?: (items: NavItem[]) => void; onUnread?: (n: number) => void }) {
  const { councilSubmissions, councilThreads, markCouncilRead, applyDirectoryPreset } = useStore()
  const [history, setHistory] = useState<CouncilPage[]>([])
  const [viewer, setViewer] = useState<Staff>(STAFF[0])
  const go = (p: CouncilPage) => { if (p === page) return; setHistory((h) => [...h, page]); setPage(p) }
  const goBack = () => {
    if (history.length > 0) {
      const prev = history[history.length - 1]
      setHistory((h) => h.slice(0, -1))
      setPage(prev)
    }
  }
  const unread = councilThreads.filter((t) => !t.read).length
  useEffect(() => { onUnread?.(unread) }, [onUnread, unread])
  const navItems: NavItem[] = NAV.map((n) => ({ id: n.id, label: n.label, go: () => go(n.id), tag: n.access === 'addon' ? 'addon' as const : n.access === 'included' && n.id !== 'privacy' ? 'included' as const : undefined }))
  useMemo(() => { exposeNav?.(navItems) }, [exposeNav, page])
  const taggedForViewer = councilThreads.filter((t) => viewer.id !== 's1' && t.taggedWith.includes(viewer.id))
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1200px] px-0 sm:px-8 flex">
        <aside className="hidden md:block w-72 shrink-0 border-r border-hairline bg-white px-4 py-7">
          <CouncilMark />
          <nav className="mt-5 flex flex-col pb-8">
            <p className="px-3 text-[10px] uppercase tracking-[0.14em] text-charcoal/45">Included with the partnership</p>
            {NAV.filter((n) => n.access === 'included').map((n) => <CouncilNavItem key={n.id} item={n} active={page === n.id || (n.id === 'directory' && page === 'network')} badge={n.id === 'messages' ? unread : undefined} onClick={() => go(n.id)} />)}
            <p className="mt-6 px-3 text-[10px] uppercase tracking-[0.14em] text-charcoal/45">Optional add-ons, paid by the Council</p>
            {NAV.filter((n) => n.access === 'addon').map((n) => <CouncilNavItem key={n.id} item={n} active={page === n.id || (n.id === 'directory' && page === 'network')} badge={n.id === 'messages' ? unread : n.id === 'review' ? councilSubmissions.filter((s) => s.status === 'Pending').length : undefined} onClick={() => go(n.id)} />)}
            <p className="mt-6 px-3 text-[10px] uppercase tracking-[0.14em] text-charcoal/45">Available on request</p>
            {NAV.filter((n) => n.access === 'request').map((n) => <CouncilNavItem key={n.id} item={n} active={page === n.id || (n.id === 'directory' && page === 'network')} onClick={() => go(n.id)} />)}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-10 sm:py-10 pb-16">
          <div className="mb-7 flex items-start justify-between gap-4 md:hidden">
            <div className="flex items-center gap-3"><img src="./image.png" alt="Accessories Council" className="h-12 w-12 object-contain" /><div><p className="font-serif text-lg text-charcoal">Accessories Council</p><p className="text-[10px] uppercase tracking-[0.12em] text-charcoal/45">Powered by Clasp</p></div></div>
          </div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="hidden sm:block"><BackButton onClick={goBack} disabled={page === 'overview' && history.length === 0} /></div>
            <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/55">
              View as
              <select value={viewer.id} onChange={(e) => setViewer(STAFF.find((s) => s.id === e.target.value) ?? STAFF[0])} className="rounded-md border border-softline bg-warmwhite px-2.5 py-2 text-[12px] normal-case tracking-normal text-charcoal focus-ring">
                {STAFF.map((s) => <option key={s.id} value={s.id}>{s.name}, {s.role}</option>)}
              </select>
            </label>
          </div>
          {viewer.id !== 's1' && (
            <div className="mb-6 rounded-xl border border-plum/30 bg-plum-tint px-5 py-4">
              <p className="text-sm font-medium text-charcoal">Welcome back, {viewer.first}. You were tagged in {taggedForViewer.length} thread{taggedForViewer.length === 1 ? '' : 's'}.</p>
              {taggedForViewer.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {taggedForViewer.map((t) => (
                    <button key={t.id} onClick={() => go('messages')} className="rounded-full bg-white px-3 py-1.5 text-xs text-plum border border-plum/30 hover:bg-plum-sel transition-colors focus-ring">
                      {t.subject}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {page === 'overview' && <CouncilOverview onGo={go} onPreset={applyDirectoryPreset} />}
          {page === 'directory' && <DirectoryHub key="d" council />}
          {page === 'network' && <DirectoryHub key="n" council initial="network" />}
          {page === 'team' && <CouncilTeam />}
          {page === 'events' && <CouncilEvents />}
          {page === 'messages' && <CouncilMessages viewerId={viewer.id} />}
          {page === 'review' && <ReviewQueue />}
          {page === 'invite' && <InviteMembers />}
          {page === 'communications' && <CouncilCommunications />}
          {page === 'billing' && <CouncilBilling />}
          {page === 'analytics' && <CouncilAnalytics />}
          {page === 'askdata' && <CouncilAskData />}
          {page === 'privacy' && <CouncilPrivacy />}
          {page === 'request' && <CouncilRequestFeature />}
        </main>
      </div>
    </div>
  )
}

function CouncilMark() {
  return <div className="border-b border-softline pb-5"><img src="./image.png" alt="Accessories Council" className="h-24 w-24 object-contain" /><p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-charcoal/45">Powered by Clasp</p></div>
}

function CouncilNavItem({ item, active, badge, onClick }: { item: Nav; active: boolean; badge?: number; onClick: () => void }) {
  const addon = item.access === 'addon'
  return (
    <button onClick={onClick} className={`flex items-center gap-2.5 border-l-2 px-3 py-2.5 text-left text-[13px] transition-colors focus-ring ${active ? 'border-clay text-ink font-medium' : 'border-transparent text-grey2 hover:text-ink'}`}>
      <item.icon size={20} strokeWidth={1.5} className="shrink-0" />
      <span className="flex min-w-0 flex-1 items-center gap-2 whitespace-nowrap">
        {item.label}
        {badge ? <span className="min-w-5 rounded-full bg-clay px-1.5 py-0.5 text-center text-[10px] leading-4 text-white">{badge}</span> : null}
      </span>
      <span className="flex w-[76px] shrink-0 justify-end">
        {addon && <span className="rounded-full bg-plum px-2.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-white whitespace-nowrap">Add-on</span>}
        {!addon && item.access === 'included' && item.id !== 'privacy' && <span className="rounded-full bg-leaf px-2.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-white whitespace-nowrap">Included</span>}
      </span>
    </button>
  )
}

function AccessBadge({ kind }: { kind: 'included' | 'addon' }) {
  if (kind === 'included') {
    return <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-white whitespace-nowrap"><span className="w-1.5 h-1.5 rounded-full bg-white/70" /> Included</span>
  }
  return <span className="inline-flex items-center rounded-full bg-plum px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-white whitespace-nowrap">Add-on</span>
}

function PageHeading({ eyebrow, title, description, badge }: { eyebrow: string; title: string; description: string; badge?: Access }) {
  return <div><div className="flex flex-wrap items-center gap-3"><p className="text-[11px] uppercase tracking-[0.2em] text-clay">{eyebrow}</p>{badge && badge !== 'request' && <AccessBadge kind={badge} />}</div><h1 className="mt-1 font-serif text-3xl text-charcoal">{title}</h1><p className="mt-1 max-w-2xl text-sm text-charcoal/55">{description}</p></div>
}

function Toast({ msg }: { msg: string }) {
  return <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-charcoal px-5 py-2.5 text-sm text-warmwhite shadow-lg" role="status">{msg}</div>
}

function CouncilOverview({ onGo, onPreset }: { onGo: (p: CouncilPage) => void; onPreset: (p: string | null) => void }) {
  const { councilSubmissions, councilThreads } = useStore()
  const pending = councilSubmissions.filter((s) => s.status === 'Pending').length
  const unread = councilThreads.filter((t) => !t.read).length
  const goDirectory = (preset: string) => { onPreset(preset); onGo('directory') }
  const cards = [
    ['Total members', '31', 'Directory', 'directory'], ['Connections', '54', 'Across the network', 'network'], ['Seeking retailers', '11', 'Members open to new stockists', 'Seeking retailers'], ['Open to press', '10', 'Members ready for coverage', 'Open to press'],
  ] as const
  return <div><PageHeading eyebrow="Accessories Council" title="A clear view of the member network" description="Partnership activity, member health and shared opportunities in one place." />
    <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value, note, go]) => <button key={label} onClick={() => (go === 'Seeking retailers' || go === 'Open to press' ? goDirectory(go) : onGo(go))} className="rounded-xl border border-softline bg-warmwhite p-5 text-left hover:border-clay/50 transition-colors focus-ring"><p className="text-[11px] uppercase tracking-[0.12em] text-charcoal/45">{label}</p><p className="mt-2 font-serif text-3xl text-charcoal">{value}</p><p className="mt-1 text-xs text-charcoal/50">{note}</p></button>)}</div>
    <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]"><section className="rounded-xl border border-softline bg-warmwhite p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/45">Member traffic, last 30 days</p><h2 className="mt-1 font-serif text-2xl text-charcoal">12,480 <span className="font-sans text-sm font-normal text-charcoal/45">member site visits</span></h2><p className="mt-1 text-sm text-charcoal/55">1,860 platform actions</p></div><MiniSpark /></div><div className="mt-6 grid grid-cols-3 gap-3 text-xs text-charcoal/55"><span>Logins <b className="block text-lg text-charcoal">620</b></span><span>Profile views <b className="block text-lg text-charcoal">740</b></span><span>Intro requests <b className="block text-lg text-charcoal">500</b></span></div></section><section className="rounded-xl border border-softline bg-warmwhite p-6"><p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/45">Needs attention</p><button onClick={() => onGo('review')} className="mt-4 flex w-full items-center justify-between rounded-lg bg-oat/60 px-4 py-3 text-left hover:bg-oat transition-colors focus-ring"><span><b className="block text-sm text-charcoal">{pending} pending submissions</b><span className="text-xs text-charcoal/50">Ready for Council review</span></span><ChevronRight size={15} /></button><button onClick={() => onGo('messages')} className="mt-2 flex w-full items-center justify-between rounded-lg bg-oat/60 px-4 py-3 text-left hover:bg-oat transition-colors focus-ring"><span><b className="block text-sm text-charcoal">{unread} unread message{unread === 1 ? '' : 's'}</b><span className="text-xs text-charcoal/50">Members are waiting for a reply</span></span><ChevronRight size={15} /></button></section></div>
  </div>
}

function MiniSpark() { return <svg viewBox="0 0 150 52" className="h-14 w-36" aria-label="Traffic trending upward"><path d="M2 43 L25 37 L45 39 L65 27 L83 31 L105 17 L125 20 L148 6" fill="none" stroke="#B5654A" strokeWidth="2" /><path d="M2 43 L25 37 L45 39 L65 27 L83 31 L105 17 L125 20 L148 6 L148 52 L2 52Z" fill="#B5654A" opacity=".08" /></svg> }

/* ---------------- Events ---------------- */

type DetailEvent = {
  id: string
  title: string
  group: 'hosted' | 'collab'
  date: string
  time: string
  venue: string
  host: string
  description: string
  agenda: string[]
  capacity: number
  rsvps: string[]
}

const COUNCIL_EVENTS: DetailEvent[] = [
  {
    id: 'spring-press-preview', title: 'Spring Press Preview', group: 'hosted', date: 'Mar 6', time: '11:00 AM to 3:00 PM', venue: 'Gallery 204, New York, NY', host: 'Accessories Council',
    description: 'A quiet first look at new season work from members across the network, ahead of spring market week. Editors and stylists walk the floor while brands show samples and take notes.',
    agenda: ['11:00 Coffee and booth setup', '11:30 Editor walk-through with Council staff', '1:00 Press introductions, first floor', '2:30 Buyer and editor mixer'],
    capacity: 60, rsvps: ['Fern & Fable', 'Aster & Anvil', 'Foxcord', 'Loom & Ledger', 'Sable & Selvedge', 'Stonecrop Studio', 'Marsh Light', 'Tannery Row'],
  },
  {
    id: 'wholesale-buyer-breakfast', title: 'Wholesale Buyer Breakfast', group: 'hosted', date: 'Feb 12', time: '8:30 AM to 11:00 AM', venue: 'The Dean Hotel, Providence, RI', host: 'Accessories Council',
    description: 'A morning of table-top appointments between member brands and visiting buyers from regional and national stockists. Bring line sheets and a honest wholesale story.',
    agenda: ['8:30 Breakfast and badge pickup', '9:00 Buyer appointments, round one', '10:00 Buyer appointments, round two', '10:45 Open networking and line sheets'],
    capacity: 40, rsvps: ['Tannery Row', 'Hartwell Knit', 'Driftline Goods', 'Willowmere', 'Winter Harbor Wools', 'Hale Brothers', 'Molde'],
  },
  {
    id: 'leather-brass-makers-meetup', title: 'Leather and Brass Makers Meetup', group: 'collab', date: 'Apr 3', time: '5:00 PM to 8:00 PM', venue: 'Coastal Tannery, Reading, PA', host: 'Coastal Tannery with Foundry Nine',
    description: 'A member-hosted evening on the tannery floor: hide selection, hardware finishing and a pizza truck outside. Co-hosted by two of our supplier members.',
    agenda: ['5:00 Tannery floor tour', '6:00 Brass finishing demo by Foundry Nine', '7:00 Maker show and tell', '7:45 Shared sourcing swaps'],
    capacity: 30, rsvps: ['Ember Oak', 'Tannery Row', 'Foundry Line', 'Threadbare Co', 'Marlow & Sons', 'Hearth & Hollow'],
  },
  {
    id: 'speaker-series-materials', title: 'Speaker series: Making a material choice', group: 'hosted', date: 'Jan 22', time: '1:00 PM to 2:30 PM', venue: 'Remote, video call', host: 'Accessories Council',
    description: 'A conversation with makers, tanneries and the next generation of small brands about choosing materials with conviction.',
    agenda: ['1:00 Welcome and member news', '1:10 Panel: tanners, casters and brand founders', '1:50 Audience questions', '2:20 Closing notes'],
    capacity: 100, rsvps: ['Lantern Knit', 'Hearth & Hollow', 'Field & Iron', 'Gull & Gasket', 'Purl & Pointer', 'Quiet Tide', 'Kindred Cotton', 'Bramble & Co', 'Saltmarsh Slippers'],
  },
]

function CouncilEvents() {
  const [openId, setOpenId] = useState<string | null>(null)
  const [lumaFor, setLumaFor] = useState<DetailEvent | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3400)
    return () => clearTimeout(t)
  }, [toast])
  const open = openId ? COUNCIL_EVENTS.find((e) => e.id === openId) ?? null : null
  const hosted = COUNCIL_EVENTS.filter((e) => e.group === 'hosted')
  const collabs = COUNCIL_EVENTS.filter((e) => e.group === 'collab')
  return (
    <div>
      <PageHeading eyebrow="Events" title="Gather the right people" description="Council programming and member-led collaborations, with RSVP counts in one place." badge="addon" />
      <EventGroup title="Hosted by the Council" items={hosted} onView={setOpenId} />
      <EventGroup title="Collaborations with members" items={collabs} onView={setOpenId} />
      {open && (
        <EventDetail
          event={open}
          onClose={() => setOpenId(null)}
          onLuma={() => setLumaFor(open)}
          onInvited={(n) => setToast(`${n} invitation${n === 1 ? '' : 's'} queued for ${open.title}. Nothing was sent.`)}
        />
      )}
      {lumaFor && (
        <LumaModal
          event={lumaFor}
          onClose={() => setLumaFor(null)}
          onConnect={() => { setLumaFor(null); setToast('Luma connected. Events will sync to the Council calendar. Demo only.') }}
        />
      )}
      {toast && <Toast msg={toast} />}
    </div>
  )
}

function EventGroup({ title, items, onView }: { title: string; items: DetailEvent[]; onView: (id: string) => void }) {
  return (
    <section className="mt-8">
      <h2 className="font-serif text-2xl text-charcoal">{title}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {items.map((e) => (
          <article key={e.id} className="rounded-xl border border-softline bg-warmwhite p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-clay">{e.date} · {e.venue}</p>
                <h3 className="mt-2 font-serif text-xl text-charcoal">{e.title}</h3>
              </div>
              <span className="shrink-0 rounded-full bg-moss/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-moss">{e.rsvps.length} RSVPs</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/65">{e.description}</p>
            <button onClick={() => onView(e.id)} className="mt-5 inline-flex items-center gap-2 rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/65 hover:border-clay hover:text-clay transition-colors focus-ring">
              View event <ChevronRight size={13} />
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}

function EventDetail({ event, onClose, onLuma, onInvited }: { event: DetailEvent; onClose: () => void; onLuma: () => void; onInvited: (n: number) => void }) {
  const [copied, setCopied] = useState(false)
  const link = `https://lu.ma/accessoriescouncil/${event.id}`
  const pct = Math.min(100, Math.round((event.rsvps.length / event.capacity) * 100))
  const copy = () => {
    try { navigator.clipboard?.writeText(link) } catch { /* clipboard unavailable */ }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={event.title}>
      <div className="absolute inset-0 bg-charcoal/30" onClick={onClose} />
      <aside className="absolute right-0 top-0 h-full w-full max-w-2xl bg-warmwhite shadow-2xl flex flex-col animate-rise">
        <div className="flex items-start justify-between gap-4 border-b border-softline px-6 py-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] text-clay">{event.group === 'hosted' ? 'Hosted by the Council' : 'Collaboration with members'} · {event.date}</p>
            <h2 className="mt-1.5 font-serif text-2xl text-charcoal">{event.title}</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-charcoal/50 hover:text-charcoal hover:bg-oat transition-colors focus-ring" aria-label="Close event">
            <X size={17} strokeWidth={1.5} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 text-sm">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-charcoal/70">
            <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} className="text-clay" /> {event.date}</span>
            <span className="inline-flex items-center gap-1.5"><Clock size={14} className="text-clay" /> {event.time}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin size={14} className="text-clay" /> {event.venue}</span>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Host</p>
            <p className="mt-1 text-charcoal/80">{event.host}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">About this event</p>
            <p className="mt-1 leading-relaxed text-charcoal/75">{event.description}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Agenda</p>
            <ol className="mt-2 space-y-1.5">
              {event.agenda.map((a, i) => (
                <li key={a} className="flex gap-3 text-charcoal/75"><span className="w-5 shrink-0 text-right text-xs tabular-nums text-charcoal/40">{i + 1}.</span>{a}</li>
              ))}
            </ol>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">RSVPs</p>
              <p className="text-xs text-charcoal/55 tabular-nums">{event.rsvps.length} of {event.capacity} spots</p>
            </div>
            <div className="mt-2 h-2 rounded-full bg-oat overflow-hidden">
              <div className="h-full rounded-full bg-moss transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {event.rsvps.map((b) => <span key={b} className="rounded-full bg-moss/10 text-moss px-2.5 py-0.5 text-[10px] uppercase tracking-[0.08em]">{b}</span>)}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Invite link</p>
            <div className="mt-2 flex gap-2">
              <input readOnly value={link} className="min-w-0 flex-1 rounded-md border border-softline bg-white px-3 py-2.5 text-sm text-charcoal/80" />
              <button onClick={copy} className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/65 hover:border-clay hover:text-clay transition-colors focus-ring">
                {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <InviteTabs event={event} onSent={onInvited} />
        </div>
        <div className="border-t border-softline px-6 py-4 flex flex-wrap items-center gap-3">
          <button onClick={onLuma} className="inline-flex items-center gap-2 rounded-md border border-softline px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
            Sync to Luma
            <span className="inline-flex items-center rounded-full bg-plum px-2.5 py-1 text-[9px] uppercase tracking-[0.1em] text-white whitespace-nowrap">Add-on</span>
          </button>
          <p className="text-[11px] text-charcoal/40">Demo only. Nothing is sent or synced.</p>
        </div>
      </aside>
    </div>
  )
}

function LumaModal({ event, onClose, onConnect }: { event: DetailEvent; onClose: () => void; onConnect: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-charcoal/30" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl bg-warmwhite p-6 shadow-2xl">
        <button onClick={onClose} className="absolute right-4 top-4 text-charcoal/40 hover:text-charcoal focus-ring" aria-label="Close">
          <X size={16} />
        </button>
        <div className="flex items-center gap-2">
          <h2 className="font-serif text-2xl text-charcoal">Sync to Luma</h2>
          <span className="inline-flex items-center rounded-full bg-plum px-2.5 py-1 text-[9px] uppercase tracking-[0.1em] text-white whitespace-nowrap">Add-on</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-charcoal/70">
          Connecting Luma puts {event.title} on the Council public calendar automatically. New sessions, venue changes and RSVP updates sync both ways, so members always see the current plan.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/70">
          Luma is an optional add-on paid by the Council. In this demo nothing connects and nothing syncs.
        </p>
        <button onClick={onConnect} className="mt-5 w-full rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
          Connect Luma
        </button>
      </div>
    </div>
  )
}

function InviteTabs({ event, onSent }: { event: DetailEvent; onSent: (n: number) => void }) {
  const [tab, setTab] = useState<'city' | 'category' | 'manual'>('city')
  const [cities, setCities] = useState<string[]>([])
  const [cats, setCats] = useState<string[]>([])
  const [picked, setPicked] = useState<string[]>([])
  const [q, setQ] = useState('')
  const cityList = Array.from(new Set(MEMBERS.map((m) => m.city))).sort()
  const catList = Array.from(new Set(MEMBERS.map((m) => m.category))).sort()
  const cityMatches = MEMBERS.filter((m) => cities.includes(m.city)).length
  const catMatches = MEMBERS.filter((m) => cats.includes(m.category)).length
  const manualMatches = MEMBERS.filter((m) => !q || m.brand.toLowerCase().includes(q.toLowerCase()))
  const toggleIn = (list: string[], setList: (v: string[]) => void, v: string) => setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
  const send = () => {
    if (tab === 'city') onSent(cityMatches)
    else if (tab === 'category') onSent(catMatches)
    else onSent(picked.length)
  }
  const tabBtn = (id: typeof tab, label: string) => (
    <button key={id} onClick={() => setTab(id)} className={`rounded-md px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] transition-colors focus-ring ${tab === id ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}>
      {label}
    </button>
  )
  return (
    <div className="rounded-xl border border-softline bg-white p-4">
      <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Invite members to {event.title}</p>
      <div className="mt-3 flex flex-wrap gap-1 rounded-lg border border-softline bg-warmwhite p-1">
        {tabBtn('city', 'By city')}
        {tabBtn('category', 'By category')}
        {tabBtn('manual', 'Select members manually')}
      </div>
      {tab === 'city' && (
        <div className="mt-3">
          <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
            {cityList.map((c) => (
              <label key={c} className="flex items-center gap-2 py-1 text-[13px] text-charcoal/75">
                <input type="checkbox" checked={cities.includes(c)} onChange={() => toggleIn(cities, setCities, c)} className="w-3.5 h-3.5 accent-clay" />
                {c}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-charcoal/55" aria-live="polite">{cityMatches} member{cityMatches === 1 ? '' : 's'} match</p>
        </div>
      )}
      {tab === 'category' && (
        <div className="mt-3">
          <div className="grid grid-cols-2 gap-x-4">
            {catList.map((c) => (
              <label key={c} className="flex items-center gap-2 py-1 text-[13px] text-charcoal/75">
                <input type="checkbox" checked={cats.includes(c)} onChange={() => toggleIn(cats, setCats, c)} className="w-3.5 h-3.5 accent-clay" />
                {c}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-charcoal/55" aria-live="polite">{catMatches} member{catMatches === 1 ? '' : 's'} match</p>
        </div>
      )}
      {tab === 'manual' && (
        <div className="mt-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search members…" className="w-full rounded-md border border-softline bg-warmwhite px-3 py-2 text-sm text-charcoal placeholder:text-charcoal/40 focus-ring" />
          <div className="mt-2 flex gap-3 text-[11px] uppercase tracking-[0.12em]">
            <button onClick={() => setPicked(Array.from(new Set([...picked, ...manualMatches.map((m) => m.id)])))} className="text-clay hover:text-charcoal transition-colors focus-ring rounded-sm">Select all</button>
            <button onClick={() => setPicked([])} className="text-charcoal/50 hover:text-charcoal transition-colors focus-ring rounded-sm">Clear</button>
          </div>
          <div className="mt-2 max-h-48 space-y-0.5 overflow-y-auto pr-1">
            {manualMatches.map((m) => (
              <label key={m.id} className="flex items-center gap-2 py-1 text-[13px] text-charcoal/75">
                <input type="checkbox" checked={picked.includes(m.id)} onChange={() => toggleIn(picked, setPicked, m.id)} className="w-3.5 h-3.5 accent-clay" />
                {m.brand}
                <span className="text-[11px] text-charcoal/40">{m.city}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-charcoal/55" aria-live="polite">{picked.length} member{picked.length === 1 ? '' : 's'} selected</p>
        </div>
      )}
      <button onClick={send} className="mt-4 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
        Send invitations
      </button>
    </div>
  )
}

/* ---------------- Messages ---------------- */

function CouncilMessages({ viewerId }: { viewerId?: string }) {
  const { councilThreads, markCouncilRead, replyCouncilThread } = useStore()
  const [selId, setSelId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [filter, setFilter] = useState<'all' | 'unread' | 'tagged'>('all')
  const [tags, setTags] = useState<Record<string, string[]>>({})
  const [mentionOpen, setMentionOpen] = useState(false)
  const selected = councilThreads.find((t) => t.id === selId) ?? null
  const unread = councilThreads.filter((t) => !t.read).length
  const threadTags = (id: string) => {
    const seed = councilThreads.find((t) => t.id === id)?.taggedWith ?? []
    return Array.from(new Set([...seed, ...(tags[id] ?? [])]))
  }
  const visibleThreads = councilThreads.filter((t) => (filter === 'unread' ? !t.read : filter === 'tagged' ? threadTags(t.id).length > 0 : true))
  const open = (id: string) => {
    setSelId(id)
    setDraft('')
    const t = councilThreads.find((x) => x.id === id)
    if (t && !t.read) markCouncilRead(t.id)
  }
  const send = () => {
    if (!selected || !draft.trim()) return
    replyCouncilThread(selected.id, draft.trim())
    setDraft('')
  }
  const addTag = (staffId: string) => {
    if (!selected) return
    setTags((m) => ({ ...m, [selected.id]: Array.from(new Set([...(m[selected.id] ?? []), staffId])) }))
    setMentionOpen(false)
  }
  return (
    <div>
      <PageHeading eyebrow="Messages" title="Stay close to the network" description={`${unread} unread conversation${unread === 1 ? '' : 's'} from members and Council inboxes.`} badge="addon" />
      <div className="mt-7 flex flex-wrap gap-2">
        {(['all', 'unread', 'tagged'] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`rounded-full border px-3.5 py-1.5 text-[11px] uppercase tracking-[0.12em] transition-colors focus-ring ${filter === f ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-softline bg-warmwhite text-charcoal/60 hover:text-charcoal'}`}>
            {f === 'all' ? 'All' : f === 'unread' ? 'Unread' : 'Tagged'}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-[340px_1fr] items-start">
        <aside className="rounded-xl border border-softline bg-warmwhite divide-y divide-softline overflow-hidden">
          {visibleThreads.map((t) => {
            const last = t.messages[t.messages.length - 1]
            const tt = threadTags(t.id)
            return (
              <button key={t.id} onClick={() => open(t.id)} className={`flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-oat/50 transition-colors focus-ring ${t.id === selId ? 'bg-oat/70' : !t.read ? 'bg-clay/5' : ''}`}>
                <span className="mt-1.5 w-2 shrink-0">{!t.read && <span className="block w-2 h-2 rounded-full bg-clay" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <b className="text-sm text-charcoal">{t.from}</b>
                    <span className="rounded-full bg-oat px-2 py-0.5 text-[9px] uppercase tracking-[0.1em] text-charcoal/55">{t.type}</span>
                    {tt.length > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-plum-tint px-2 py-0.5 text-[9px] uppercase tracking-[0.1em] text-plum whitespace-nowrap">
                        <MessageSquare size={9} /> {tt.map((id) => STAFF.find((s) => s.id === id)?.first ?? '').filter(Boolean).join(', ')}
                      </span>
                    )}
                  </span>
                  <span className={`mt-0.5 block truncate text-[13px] ${!t.read ? 'font-medium text-charcoal' : 'text-charcoal/70'}`}>{t.subject}</span>
                  <span className="mt-0.5 block truncate text-xs text-charcoal/45">{last?.from.split(',')[0]}: {last?.body}</span>
                </span>
                <span className="shrink-0 text-[11px] text-charcoal/40">{t.date}</span>
              </button>
            )
          })}
          {visibleThreads.length === 0 && <p className="px-4 py-6 text-sm text-charcoal/45">No conversations match this filter.</p>}
        </aside>
        <section className="rounded-xl border border-softline bg-warmwhite min-h-[420px] flex flex-col">
          {selected ? (
            <>
              <div className="border-b border-softline px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-xl text-charcoal">{selected.subject}</h2>
                  <span className="rounded-full bg-oat px-2 py-0.5 text-[9px] uppercase tracking-[0.1em] text-charcoal/55">{selected.type}</span>
                </div>
                <p className="mt-1 text-xs text-charcoal/50">Started by {selected.from} · {selected.date}</p>
                {threadTags(selected.id).length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/45">Tagged:</span>
                    {threadTags(selected.id).map((id) => {
                      const s = STAFF.find((x) => x.id === id)
                      if (!s) return null
                      return (
                        <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-plum-tint px-2.5 py-1 text-[11px] text-plum whitespace-nowrap">
                          {s.name}
                          {!selected.taggedWith.includes(id) && (
                            <button onClick={() => setTags((m) => ({ ...m, [selected.id]: (m[selected.id] ?? []).filter((x) => x !== id) }))} className="text-plum/60 hover:text-plum focus-ring rounded-sm" aria-label={`Remove tag ${s.name}`}>
                              <X size={11} />
                            </button>
                          )}
                        </span>
                      )
                    })}
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-4 px-5 py-5">
                {selected.messages.map((m) => {
                  const mine = m.from.startsWith('Karen Giberson')
                  return (
                    <div key={m.id} className={`max-w-[85%] ${mine ? 'ml-auto' : ''}`}>
                      <p className={`text-[11px] uppercase tracking-[0.1em] ${mine ? 'text-right text-clay' : 'text-charcoal/45'}`}>{m.from} · {m.time}</p>
                      <div className={`mt-1 rounded-xl px-4 py-3 text-sm leading-relaxed ${mine ? 'bg-clay/10 text-charcoal/85' : 'border border-softline bg-white text-charcoal/80'}`}>{m.body}</div>
                    </div>
                  )
                })}
              </div>
              <div className="border-t border-softline px-5 py-4 relative">
                {mentionOpen && (
                  <div className="absolute bottom-full left-5 mb-2 w-72 rounded-lg border border-hairline bg-white py-1.5 shadow-lg z-10">
                    {STAFF.map((s) => (
                      <button key={s.id} onClick={() => addTag(s.id)} className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-charcoal hover:bg-oat/60 transition-colors focus-ring">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-plum text-[10px] font-medium text-white">{s.name.split(' ').map((p) => p[0]).join('')}</span>
                        <span className="min-w-0"><b className="block text-[13px]">{s.name}</b><span className="block text-[11px] text-charcoal/50">{s.role}</span></span>
                      </button>
                    ))}
                  </div>
                )}
                <textarea value={draft} onChange={(e) => { setDraft(e.target.value); if (e.target.value.endsWith('@')) setMentionOpen(true) }} rows={3} placeholder={`Reply to ${selected.from}…`} className="w-full resize-none rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setMentionOpen((o) => !o)} className="inline-flex items-center gap-1.5 rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/65 hover:border-clay hover:text-clay transition-colors focus-ring">
                      <MessageSquare size={12} /> Tag teammate
                    </button>
                    <p className="text-[11px] text-charcoal/40">Replies send as Karen Giberson, Accessories Council. Demo only.</p>
                  </div>
                  <button onClick={send} disabled={!draft.trim()} className="inline-flex items-center gap-1.5 rounded-md bg-charcoal px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors disabled:cursor-not-allowed disabled:opacity-35 focus-ring">
                    <Mail size={13} /> Send reply
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center px-6 py-16 text-center">
              <p className="text-sm text-charcoal/45">Select a conversation to read the full thread and reply.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function ReviewQueue() {
  const { councilSubmissions, reviewCouncilSubmission, councilThreads } = useStore()
  const unreadMsgs = councilThreads.filter((t) => !t.read).length
  return <div><PageHeading eyebrow="Review queue" title="Member submissions" description={`Review press features, event ideas and magazine pitches before they move into Council programming. ${unreadMsgs} message${unreadMsgs === 1 ? '' : 's'} also waiting in Messages.`} badge="addon" /><div className="mt-7 space-y-3">{councilSubmissions.map((s) => <SubmissionRow key={s.id} submission={s} review={reviewCouncilSubmission} />)}</div></div>
}

function SubmissionRow({ submission, review }: { submission: CouncilSubmission; review: (id: string, status: CouncilSubmission['status']) => void }) { return <article className="rounded-xl border border-softline bg-warmwhite p-5"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-oat px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-charcoal/55">{submission.type}</span><span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] ${submission.status === 'Pending' ? 'bg-clay/10 text-clay' : submission.status === 'Approved' ? 'bg-moss/10 text-moss' : 'bg-charcoal/8 text-charcoal/55'}`}>{submission.status}</span></div><h2 className="mt-2 font-serif text-xl text-charcoal">{submission.title}</h2><p className="mt-1 text-xs text-charcoal/50">From {submission.from}</p><p className="mt-3 max-w-2xl text-sm leading-relaxed text-charcoal/65">{submission.description}</p></div>{submission.status === 'Pending' && <div className="flex shrink-0 flex-wrap gap-2"><button onClick={() => review(submission.id, 'Approved')} className="inline-flex items-center gap-1.5 rounded-md bg-moss px-3 py-2 text-[10px] uppercase tracking-[0.12em] text-white hover:opacity-90 focus-ring"><Check size={12} /> Approve</button><button onClick={() => review(submission.id, 'Changes requested')} className="rounded-md border border-softline px-3 py-2 text-[10px] uppercase tracking-[0.12em] text-charcoal/65 hover:border-clay hover:text-clay focus-ring">Request changes</button><button onClick={() => review(submission.id, 'Declined')} className="rounded-md border border-softline px-3 py-2 text-[10px] uppercase tracking-[0.12em] text-charcoal/65 hover:border-clay hover:text-clay focus-ring">Decline</button></div>}</div></article> }

function InviteMembers() {
  const [consent, setConsent] = useState(false)
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)
  return <div><PageHeading eyebrow="Invite members" title="Grow the network carefully" description="Paste email addresses or import a CSV in this demo. Nothing is sent." badge="addon" /><section className="mt-8 max-w-2xl rounded-xl border border-softline bg-warmwhite p-6"><label className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Emails or CSV contents</label><textarea value={text} onChange={(e) => setText(e.target.value)} rows={7} placeholder="name@example.com, Name" className="mt-2 w-full resize-none rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" /><div className="mt-3 flex flex-wrap items-center gap-3"><button onClick={() => setText('demo-member@example.com, Demo member')} className="inline-flex items-center gap-1.5 rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/65 hover:border-clay hover:text-clay focus-ring"><Upload size={13} /> Import CSV</button><label className="flex items-center gap-2 text-xs text-charcoal/65"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="h-4 w-4 accent-clay" required /> Members are only added after they opt in</label></div><button disabled={!consent || !text.trim()} onClick={() => setSent(true)} className="mt-6 rounded-md bg-charcoal px-5 py-3 text-[11px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-clay disabled:cursor-not-allowed disabled:opacity-35 focus-ring">Send invitations</button>{sent && <p className="mt-4 rounded-md bg-moss/10 px-3 py-2.5 text-sm text-moss">Demo invitations queued. No messages were sent.</p>}</section></div>
}

function CouncilAnalytics() {
  const cards = [{ id: 'site', title: 'Council website analytics', note: 'Visits, referral paths and member site traffic.', bars: [45, 62, 54, 76, 66, 90] }, { id: 'social', title: 'Social analytics', note: 'Instagram, TikTok and LinkedIn reach in one view.', bars: [70, 52, 82, 60, 88, 74] }, { id: 'newsletter', title: 'Newsletter and magazine readership', note: 'Open rates, clicks and readership trends.', bars: [35, 48, 44, 66, 58, 78] }]
  return <div><PageHeading eyebrow="Analytics" title="Partnership intelligence" description="Optional add-ons the Council can sponsor for the whole network." badge="addon" /><div className="mt-8 grid gap-5 lg:grid-cols-3">{cards.map((c) => <article key={c.id} className="rounded-xl border border-softline bg-warmwhite p-5"><AccessBadge kind="addon" /><h2 className="mt-4 font-serif text-xl text-charcoal">{c.title}</h2><p className="mt-2 text-sm leading-relaxed text-charcoal/60">{c.note}</p><div className="mt-6 flex h-20 items-end gap-2">{c.bars.map((h, i) => <span key={i} className="flex-1 rounded-t bg-clay/70" style={{ height: `${h}%` }} />)}</div></article>)}</div><p className="mt-6 text-sm text-charcoal/55">Members can get the same analytics for their own site and socials at a member discount.</p></div>
}

function CouncilPrivacy() { return <div className="max-w-2xl"><PageHeading eyebrow="Privacy" title="A member-first partnership" description="The Council only sees what members choose to share." badge="included" /><div className="mt-8 space-y-4 text-sm leading-relaxed text-charcoal/70"><p>Members opt in before they join the network. They can update or remove their profile information at any time.</p><div className="rounded-xl border border-softline bg-warmwhite p-5"><h2 className="font-serif text-xl text-charcoal">The Council can see</h2><p className="mt-2">A member profile, shared tags, confirmed connections and aggregate traffic across opted-in member sites.</p></div><div className="rounded-xl border border-softline bg-warmwhite p-5"><h2 className="font-serif text-xl text-charcoal">Members keep private</h2><p className="mt-2">Sales, revenue, customer data and any fields marked private remain with the member.</p></div></div></div> }
