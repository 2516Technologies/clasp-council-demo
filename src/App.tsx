import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, BarChart3, BookOpen, CalendarDays, ClipboardList, CreditCard, Database, Globe2, Handshake, LayoutDashboard, Mail, Menu, Network as NetworkIcon, Package, RefreshCw, Shield, Users, X, type LucideIcon } from 'lucide-react'
import { StoreProvider, useStore } from '@/store'
import { SectionTitleProvider, useSectionTitleValue } from '@/components/SectionTitle'
import { Website, type SitePage } from '@/site/Website'
import { Dashboard, type DashPage } from '@/dashboard/Dashboard'
import { Collective } from '@/collective/Collective'
import type { CollectiveTab } from '@/collective/data'
import { Council, type CouncilPage } from '@/council/Council'

export type NavItem = { id: string; label: string; go: () => void; tag?: 'included' | 'addon' }
type CommunityPage = `business:${DashPage}` | `community:${CollectiveTab}`

type CommunityNavItem = { id: CommunityPage; label: string; icon: LucideIcon }

const BUSINESS_NAV: CommunityNavItem[] = [
  { id: 'business:overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'business:channels', label: 'Sales by channel', icon: BarChart3 },
  { id: 'business:crm', label: 'CRM', icon: Users },
  { id: 'business:billing', label: 'Billing', icon: CreditCard },
  { id: 'business:sources', label: 'Data sources', icon: Database },
  { id: 'business:website', label: 'Website metrics', icon: Globe2 },
  { id: 'business:replit', label: 'Replit analytics', icon: RefreshCw },
  { id: 'business:digest', label: 'Weekly digest', icon: BookOpen },
  { id: 'business:ask', label: 'Ask your numbers', icon: BarChart3 },
  { id: 'business:context', label: 'Brand context', icon: BookOpen },
]

const COMMUNITY_NAV: CommunityNavItem[] = [
  { id: 'community:directory', label: 'Member directory', icon: Users },
  { id: 'community:network', label: 'Network', icon: NetworkIcon },
  { id: 'community:events', label: 'Events', icon: CalendarDays },
  { id: 'community:ask', label: 'Ask the Community', icon: Mail },
  { id: 'community:orders', label: 'Group orders', icon: Package },
  { id: 'community:collabs', label: 'Collabs', icon: Handshake },
  { id: 'community:messages', label: 'Messages', icon: Mail },
  { id: 'community:submissions', label: 'Submit to the Council', icon: ClipboardList },
  { id: 'community:benchmarks', label: 'Benchmarks', icon: BarChart3 },
  { id: 'community:privacy', label: 'Privacy', icon: Shield },
]

const A_LA_CARTE_NOTE = 'A la carte features, offered to members at a discount: Website, Dashboard and sales analytics, CRM, Billing, and Analytics for your own site and socials. Ask us about pricing.'

function Shell() {
  const { resetDemo } = useStore()
  const [signedIn, setSignedIn] = useState(false)
  const [exp, setExp] = useState<'council' | 'member'>('council')
  const [memberTab, setMemberTab] = useState<'site' | 'community'>('site')
  const [memberVisited, setMemberVisited] = useState(false)
  const [sitePage, setSitePage] = useState<SitePage>('home')
  const [councilPage, setCouncilPage] = useState<CouncilPage>('overview')
  const [communityPage, setCommunityPage] = useState<CommunityPage>('business:overview')
  const [resetTick, setResetTick] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [councilItems, setCouncilItems] = useState<NavItem[]>([])
  const [communityItems, setCommunityItems] = useState<NavItem[]>([])
  const [, setCouncilUnread] = useState(0)
  const sectionTitle = useSectionTitleValue()

  const signIn = () => { setSignedIn(true); setExp('council'); setCouncilPage('overview'); setMenuOpen(false) }
  const signOut = () => { setSignedIn(false); setMenuOpen(false) }
  const reset = () => { resetDemo(); setResetTick((n) => n + 1) }
  const openMember = () => { setExp('member'); setMemberVisited(true); setMenuOpen(false) }
  const openCouncil = () => { setExp('council'); setMenuOpen(false) }

  if (!signedIn) return <SignIn onContinue={signIn} />

  const inCouncil = exp === 'council'
  const inCommunityTab = memberTab === 'community'
  const activeItems = inCouncil ? councilItems : communityItems
  const activePage = inCouncil ? councilPage : communityPage
  const onGoActive = (id: string) => { if (inCouncil) setCouncilPage(id as CouncilPage); else setCommunityPage(id as CommunityPage) }

  return (
    <div className="min-h-screen bg-warmwhite">
      <header className="sticky top-0 z-40 bg-charcoal text-warmwhite">
        <div className="mx-auto flex h-[57px] max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            {(inCouncil || inCommunityTab) && (
              <button onClick={() => setMenuOpen(true)} className="rounded-sm p-1.5 text-warmwhite/75 hover:text-warmwhite focus-ring md:hidden" aria-label="Open menu"><Menu size={18} /></button>
            )}
            <span className="hidden font-serif text-lg tracking-wide md:inline">Clasp</span>
            {inCouncil ? null : (
              <div className="flex shrink-0 items-center rounded-full border border-warmwhite/20 p-0.5" role="tablist" aria-label="Member experience">
                <button onClick={() => setMemberTab('site')} role="tab" aria-selected={memberTab === 'site'} className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] transition-colors focus-ring sm:px-4 sm:tracking-[0.12em] ${memberTab === 'site' ? 'bg-warmwhite text-charcoal' : 'text-warmwhite/60 hover:text-warmwhite'}`}>Website</button>
                <button onClick={() => setMemberTab('community')} role="tab" aria-selected={inCommunityTab} className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] transition-colors focus-ring sm:px-4 sm:tracking-[0.12em] ${inCommunityTab ? 'bg-warmwhite text-charcoal' : 'text-warmwhite/60 hover:text-warmwhite'}`}><span className="sm:hidden">Community</span><span className="hidden sm:inline">Accessories Council Community</span></button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 sm:gap-3">
            {!(exp === 'member' && !inCommunityTab) && <span className="hidden max-w-[190px] truncate text-[11px] text-warmwhite/55 lg:inline">{sectionTitle}</span>}
            {inCouncil ? (
              <button onClick={openMember} className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-warmwhite/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-warmwhite hover:bg-warmwhite hover:text-charcoal transition-colors focus-ring">
                Member Experience <ArrowRight size={12} />
              </button>
            ) : (
              <button onClick={openCouncil} className="hidden sm:inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-warmwhite/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-warmwhite hover:bg-warmwhite hover:text-charcoal transition-colors focus-ring">
                <ArrowLeft size={12} /> <span className="hidden sm:inline">Back to Accessories Council</span><span className="sm:hidden">Back</span>
              </button>
            )}
            <button onClick={reset} className="whitespace-nowrap rounded-full px-1.5 py-1 text-[10px] uppercase tracking-[0.12em] text-warmwhite/60 hover:text-warmwhite transition-colors focus-ring sm:px-2.5"><span className="sm:hidden">Reset</span><span className="hidden sm:inline">Reset demo</span></button>
            <button onClick={signOut} className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-warmwhite/60 hover:text-warmwhite transition-colors focus-ring ${exp === 'member' && !inCommunityTab ? 'inline' : 'hidden sm:inline'}`}>Sign out</button>
          </div>
        </div>
      </header>

      {(inCouncil || inCommunityTab) && (
        <div className={`fixed inset-0 z-50 md:hidden ${menuOpen ? '' : 'pointer-events-none'}`} role="dialog" aria-modal="true" aria-hidden={!menuOpen}>
          <div className={`absolute inset-0 bg-charcoal/40 transition-opacity ${menuOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setMenuOpen(false)} />
          <aside className={`absolute left-0 top-0 h-full w-[300px] max-w-[88%] overflow-y-auto bg-white px-5 py-6 transition-transform ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="flex items-center justify-between"><p className="font-serif text-lg text-charcoal">{inCouncil ? 'Accessories Council' : 'Accessories Council Community'}</p><button onClick={() => setMenuOpen(false)} className="rounded-sm p-1 text-charcoal/50 hover:text-charcoal focus-ring" aria-label="Close menu"><X size={17} /></button></div>
            <MobileNav items={activeItems} active={activePage} onGo={(id) => { onGoActive(id); setMenuOpen(false) }} />
            <div className="mt-8 border-t border-hairline pt-4"><button onClick={reset} className="text-xs text-clay focus-ring">Reset demo</button><button onClick={signOut} className="ml-4 text-xs text-charcoal/55 focus-ring">Sign out</button></div>
          </aside>
        </div>
      )}

      {/* Council experience stays mounted so its state survives the round trip */}
      <div style={{ display: inCouncil ? 'block' : 'none' }}>
        <div key={`council-${resetTick}`} className="app-skin">
          <Council page={councilPage} setPage={setCouncilPage} exposeNav={setCouncilItems} onUnread={setCouncilUnread} />
        </div>
      </div>

      {/* Member experience mounts on first visit and stays mounted after that */}
      {memberVisited && (
        <div style={{ display: inCouncil ? 'none' : 'block' }}>
          <div key={`member-${resetTick}`}>
            {memberTab === 'site' ? (
              <div className="site-view"><Website page={sitePage} setPage={setSitePage} onDemoClasp={() => setMemberTab('community')} /></div>
            ) : (
              <CommunityShell page={communityPage} setPage={setCommunityPage} exposeNav={setCommunityItems} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function SignIn({ onContinue }: { onContinue: () => void }) {
  return <div className="min-h-screen bg-oat/45 px-4 py-10 sm:py-20"><div className="mx-auto max-w-md"><section className="rounded-2xl border border-softline bg-warmwhite p-7 shadow-sm sm:p-9"><img src="./image.png" alt="Accessories Council" className="mx-auto h-28 w-28 object-contain" /><p className="mt-5 text-center text-[11px] uppercase tracking-[0.17em] text-clay">Demo login</p><h1 className="mt-2 text-center font-serif text-3xl text-charcoal">Member network and back office, powered by Clasp</h1><label className="mt-8 block"><span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Email</span><input value="karen@accessoriescouncil.org" readOnly className="mt-1.5 w-full rounded-md border border-softline bg-oat/40 px-3 py-2.5 text-sm text-charcoal/75" /></label><button onClick={onContinue} className="mt-5 w-full rounded-md bg-charcoal px-4 py-3 text-[11px] uppercase tracking-[0.14em] text-white hover:bg-clay transition-colors focus-ring">Continue as Karen Giberson, Council CEO</button></section></div></div>
}

function CommunityShell({ page, setPage, exposeNav }: { page: CommunityPage; setPage: (p: CommunityPage) => void; exposeNav?: (items: NavItem[]) => void }) {
  const nav = [...BUSINESS_NAV, ...COMMUNITY_NAV]
  useEffect(() => { exposeNav?.(nav.map((n) => ({ id: n.id, label: n.label, go: () => setPage(n.id) }))) }, [exposeNav, setPage])
  const [group, item] = page.split(':') as ['business' | 'community', string]
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto flex max-w-[1200px] px-0 sm:px-8">
        <aside className="hidden md:block w-64 shrink-0 border-r border-hairline bg-white px-4 py-7">
          <div className="border-b border-softline px-4 pb-5">
            <p className="font-serif text-xl text-charcoal">Wren &amp; Hollis</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-charcoal/45">Accessories Council Community</p>
          </div>
          <CommunityGroup title="My business" note={A_LA_CARTE_NOTE} items={BUSINESS_NAV} active={page} onGo={setPage} />
          <CommunityGroup title="Community" note="Included for all members. Availability follows what the Accessories Council has turned on." items={COMMUNITY_NAV} active={page} onGo={setPage} />
          <div className="mt-8 border-t border-hairline px-4 pt-4">
            <p className="text-[10px] leading-relaxed text-charcoal/50">In partnership with the Accessories Council</p>
            <img src="./image.png" alt="Accessories Council" className="mt-2 h-9 w-9 object-contain" />
          </div>
        </aside>
        <main className="min-w-0 flex-1">
          {group === 'business'
            ? <Dashboard embedded page={item as DashPage} setPage={(p) => setPage(`business:${p}`)} />
            : <Collective embedded page={item as CollectiveTab} setPage={(p) => setPage(`community:${p}`)} />}
        </main>
      </div>
    </div>
  )
}

function CommunityGroup({ title, note, items, active, onGo }: { title: string; note?: string; items: CommunityNavItem[]; active: CommunityPage; onGo: (id: CommunityPage) => void }) {
  return (
    <div className="mt-6">
      <p className="px-4 text-[10px] uppercase tracking-[0.14em] text-charcoal/40">{title}</p>
      {note && <p className="mt-1.5 px-4 text-[10px] leading-relaxed text-charcoal/50">{note}</p>}
      <nav className="mt-2 flex flex-col">
        {items.map((n) => (
          <button key={n.id} onClick={() => onGo(n.id)} className={`flex items-center gap-3 border-l-2 px-4 py-2.5 text-left text-sm transition-colors focus-ring ${active === n.id ? 'border-clay font-medium text-ink' : 'border-transparent text-grey2 hover:text-ink'}`}>
            <n.icon size={20} strokeWidth={1.5} className="shrink-0" />
            <span className="flex-1">{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

function MobileNav({ items, active, onGo }: { items: NavItem[]; active: string; onGo: (id: string) => void }) {
  return (
    <nav className="mt-8 flex flex-col">
      {items.map((n) => (
        <button key={n.id} onClick={() => onGo(n.id)} className={`flex items-center justify-between gap-3 border-b border-softline px-1 py-3 text-left text-sm ${active === n.id ? 'font-medium text-clay' : 'text-charcoal/70'}`}>
          <span>{n.label}</span>
          {n.tag === 'addon' && <span className="shrink-0 whitespace-nowrap rounded-full bg-plum px-2.5 py-0.5 text-[9px] font-normal uppercase tracking-[0.1em] text-white">Add-on</span>}
          {n.tag === 'included' && <span className="shrink-0 whitespace-nowrap rounded-full bg-leaf px-2.5 py-0.5 text-[9px] font-normal uppercase tracking-[0.1em] text-white">Included</span>}
        </button>
      ))}
    </nav>
  )
}

export default function App() {
  return <StoreProvider><SectionTitleProvider><Shell /></SectionTitleProvider></StoreProvider>
}
