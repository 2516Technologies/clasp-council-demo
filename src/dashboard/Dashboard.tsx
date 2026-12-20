import { useEffect, useState } from 'react'
import { Inbox, LayoutDashboard, BarChart3, KanbanSquare, Lightbulb, MessageSquareText, BookOpen, Database, Globe2, RefreshCw, ChevronDown, CreditCard } from 'lucide-react'
import type { Analytics } from './analytics'
import { useAnalytics } from './analytics'
import { Overview } from './Overview'
import { Channels } from './Channels'
import { CRM } from './CRM'
import { MemberBilling } from './Billing'
import { Digest } from './Digest'
import { Ask } from './Ask'
import { BrandContextPage } from './BrandContext'
import { DataSources } from './DataSources'
import { WebsiteMetrics } from './WebsiteMetrics'
import { ReplitAnalytics } from './ReplitAnalytics'
import { useSetSectionTitle } from '@/components/SectionTitle'
import type { NavItem } from '@/App'

export type DashPage = 'overview' | 'channels' | 'crm' | 'billing' | 'digest' | 'ask' | 'context' | 'sources' | 'website' | 'replit'

const NAV: { id: DashPage; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'channels', label: 'Sales by channel', icon: BarChart3 },
  { id: 'crm', label: 'CRM', icon: KanbanSquare },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'sources', label: 'Data sources', icon: Database },
  { id: 'website', label: 'Website metrics', icon: Globe2 },
  { id: 'replit', label: 'Replit analytics', icon: RefreshCw },
  { id: 'digest', label: 'Weekly digest', icon: Lightbulb },
  { id: 'ask', label: 'Ask your numbers', icon: MessageSquareText },
  { id: 'context', label: 'Brand context', icon: BookOpen },
]

export function Dashboard({ page, setPage, exposeNav, embedded = false }: { page: DashPage; setPage: (p: DashPage) => void; exposeNav?: (items: NavItem[]) => void; embedded?: boolean }) {
  const [navOpen, setNavOpen] = useState(false)
  const a: Analytics = useAnalytics()
  useSetSectionTitle(NAV.find((n) => n.id === page)?.label ?? 'Dashboard')

  useEffect(() => {
    exposeNav?.(NAV.map((n) => ({ id: n.id, label: n.label, go: () => setPage(n.id) })))
  }, [exposeNav, setPage])

  return (
    <div className="min-h-screen bg-white">
      <SyncIndicator />
      <div className="mx-auto max-w-[1200px] px-0 sm:px-8 flex">
        {!embedded && <aside className={`${navOpen ? 'block' : 'hidden'} md:block fixed md:sticky top-[41px] md:top-[57px] left-0 z-20 w-64 shrink-0 h-[calc(100vh-41px)] bg-white border-r border-hairline px-5 sm:px-0 py-6 sm:py-10`}>
          <nav className="flex flex-col">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => {
                  setPage(n.id)
                  setNavOpen(false)
                }}
                className={`flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors duration-150 focus-ring border-l-2 -ml-px ${page === n.id ? 'border-clay text-ink font-medium' : 'border-transparent text-grey2 hover:text-ink'}`}
              >
                <n.icon size={16} strokeWidth={1.5} />
                {n.label}
              </button>
            ))}
          </nav>
          <div className="mt-8 mx-1 border-t border-hairline pt-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-grey3">Demo with sample data</p>
            <p className="mt-1.5 text-xs leading-relaxed text-grey2">Everything here is seeded fiction for the Wren &amp; Hollis demo. No live store is connected.</p>
          </div>
        </aside>}

        <main className="flex-1 min-w-0 px-4 sm:px-10 py-6 sm:py-10 pb-16 sm:pb-10">
          {page === 'overview' && <Overview a={a} />}
          {page === 'channels' && <Channels a={a} />}
          {page === 'crm' && <CRM />}
          {page === 'billing' && <MemberBilling />}
          {page === 'sources' && <DataSources />}
          {page === 'website' && <WebsiteMetrics />}
          {page === 'replit' && <ReplitAnalytics />}
          {page === 'digest' && <Digest a={a} />}
          {page === 'ask' && <Ask a={a} />}
          {page === 'context' && <BrandContextPage />}
        </main>
      </div>
    </div>
  )
}

const SYNC_SOURCES = [
  { name: 'Google Analytics', sync: 'Today, 07:12', ok: true },
  { name: 'Replit', sync: 'Today, 07:00', ok: true },
  { name: 'Shopify', sync: 'Today, 06:45', ok: true },
  { name: 'Stripe', sync: 'Today, 07:02', ok: true },
]

function SyncIndicator() {
  const [open, setOpen] = useState(false)
  return (
    <div className="absolute top-2 right-4 z-30">
      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="inline-flex items-center gap-2 bg-white border border-inputline px-3.5 py-1.5 text-[11px] text-grey2 hover:text-ink hover:border-ink transition-colors duration-150 focus-ring"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-ink" />
          4 sources synced
          <ChevronDown size={12} className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <div className="absolute right-0 mt-2 w-64 bg-white border border-hairline p-3 animate-fade-in">
            <p className="text-[10px] uppercase tracking-[0.08em] text-grey3 px-1">Connected sources</p>
            <ul className="mt-1.5">
              {SYNC_SOURCES.map((s) => (
                <li key={s.name} className="flex items-center justify-between px-2 py-1.5 hover:bg-greyf transition-colors">
                  <span className="inline-flex items-center gap-2 text-xs text-ink">
                    <span className={`w-1.5 h-1.5 rounded-full ${s.ok ? 'bg-ink' : 'bg-clay'}`} />
                    {s.name}
                  </span>
                  <span className="text-[10px] text-grey3">{s.sync}</span>
                </li>
              ))}
            </ul>
            <button onClick={() => setOpen(false)} className="mt-2 w-full text-center text-[10px] uppercase tracking-[0.08em] text-clay hover:text-ink transition-colors focus-ring py-1">
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
