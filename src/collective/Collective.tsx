import { useEffect, useState } from 'react'
import { Users, MessageSquareText, Package, Handshake, CalendarDays, BarChart2, Shield, Network as NetworkGlyph, Mail, ListChecks } from 'lucide-react'
import type { CollectiveTab } from '@/collective/data'
import { useSetSectionTitle } from '@/components/SectionTitle'
import type { NavItem } from '@/App'
import { Directory } from './Directory'
import { Network } from './Network'
import { MessagesPage } from './Messages'
import { Ask } from './Ask'
import { GroupOrders } from './GroupOrders'
import { Collabs } from './Collabs'
import { DirectoryHub } from './DirectoryHub'
import { Events } from './Events'
import { MySubmissions } from './MySubmissions'
import { Benchmarks } from './Benchmarks'
import { Privacy } from './Privacy'

const NAV: { id: CollectiveTab; label: string; icon: typeof Users }[] = [
  { id: 'directory', label: 'Directory', icon: Users },
  { id: 'events', label: 'Events', icon: CalendarDays },
  { id: 'ask', label: 'Ask the Community', icon: MessageSquareText },
  { id: 'orders', label: 'Group orders', icon: Package },
  { id: 'collabs', label: 'Collabs', icon: Handshake },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'submissions', label: 'Submit to the Council', icon: ListChecks },
  { id: 'benchmarks', label: 'Benchmarks', icon: BarChart2 },
  { id: 'privacy', label: 'Privacy', icon: Shield },
]

export function Collective({ exposeNav, page, setPage, embedded = false }: { exposeNav?: (items: NavItem[]) => void; page?: CollectiveTab; setPage?: (page: CollectiveTab) => void; embedded?: boolean }) {
  const [tab, setTab] = useState<CollectiveTab>('directory')
  const [navOpen, setNavOpen] = useState(false)
  const activeTab = page ?? tab
  useSetSectionTitle(NAV.find((n) => n.id === activeTab)?.label ?? 'Accessories Council Community')

  const go = (t: CollectiveTab) => {
    setPage?.(t)
    if (!setPage) setTab(t)
    setNavOpen(false)
  }

  useEffect(() => {
    exposeNav?.(NAV.map((n) => ({ id: n.id, label: n.label, go: () => go(n.id) })))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1200px] px-0 sm:px-8 flex">
        {!embedded && <aside className={`${navOpen ? 'block' : 'hidden'} md:block fixed md:sticky top-[41px] md:top-[57px] left-0 z-20 w-60 shrink-0 h-[calc(100vh-41px)] bg-white border-r border-hairline px-4 sm:px-0 py-6 sm:py-10`}>
          <p className="px-4 text-[11px] uppercase tracking-[0.08em] text-grey2 mb-3">Accessories Council Community</p>
          <nav className="flex flex-col">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => go(n.id)}
                className={`flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors duration-150 focus-ring border-l-2 -ml-px ${(activeTab === n.id || (n.id === 'directory' && activeTab === 'network')) ? 'border-clay text-ink font-medium' : 'border-transparent text-grey2 hover:text-ink'}`}
              >
                <n.icon size={16} strokeWidth={1.5} />
                {n.label}
              </button>
            ))}
          </nav>
          <div className="mt-8 mx-1 border-t border-hairline pt-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-grey3">Demo with sample data</p>
            <p className="mt-1.5 text-xs leading-relaxed text-grey2">Member brands, requests and numbers here are seeded fiction for the demo.</p>
          </div>
        </aside>}

        <main className="flex-1 min-w-0 px-4 sm:px-10 py-6 sm:py-10 pb-16 sm:pb-10">
          {activeTab === 'directory' && <DirectoryHub key="d" />}
          {activeTab === 'events' && <Events />}
          {activeTab === 'ask' && <Ask />}
          {activeTab === 'orders' && <GroupOrders />}
          {activeTab === 'collabs' && <Collabs />}
          {activeTab === 'messages' && <MessagesPage />}
          {activeTab === 'submissions' && <MySubmissions />}
          {activeTab === 'benchmarks' && <Benchmarks onGoPrivacy={() => go('privacy')} />}
          {activeTab === 'network' && <DirectoryHub key="n" initial="network" />}
          {activeTab === 'privacy' && <Privacy />}
        </main>
      </div>
    </div>
  )
}
