import { useState } from 'react'
import { Network as NetworkIcon, Table2 } from 'lucide-react'
import { Directory } from '@/collective/Directory'
import { Network } from '@/collective/Network'

export function DirectoryHub({ council = false, initial = 'list' }: { council?: boolean; initial?: 'list' | 'network' }) {
  const [view, setView] = useState<'list' | 'network'>(initial)
  return (
    <div>
      <div className="mb-6 inline-flex rounded-lg border border-softline bg-warmwhite p-1">
        {(['list', 'network'] as const).map((v) => (
          <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors focus-ring ${view === v ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}>
            {v === 'list' ? <Table2 size={12} strokeWidth={1.75} /> : <NetworkIcon size={12} strokeWidth={1.75} />}
            {v === 'list' ? 'List' : 'Network'}
          </button>
        ))}
      </div>
      {view === 'list' ? <Directory council={council} /> : <Network mode={council ? 'council' : 'member'} embedded />}
    </div>
  )
}
