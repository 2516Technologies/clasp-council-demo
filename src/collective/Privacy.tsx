import { useState } from 'react'
import { Download, LogOut, Shield, EyeOff, Unlink } from 'lucide-react'
import { Modal } from '@/components/ui'
import { useStore } from '@/store'
import { MEMBERS } from '@/collective/data'

export type SettingId = 'directory' | 'benchmarks' | 'orders' | 'collabs' | 'anonName' | 'emailDigest' | 'showConnections' | 'showWhereMet' | 'allowIntros' | 'shareWebsiteMetrics'

export const SETTINGS: { id: SettingId; label: string; description: string }[] = [
  { id: 'directory', label: 'Share my brand in the directory', description: 'Other members can find you by name, category and city. Off means you are invisible — nobody can ask you for a collab, either.' },
  { id: 'benchmarks', label: 'Share anonymous benchmarks', description: 'Your numbers are pooled with everyone else\u2019s and shown only as a median, and only when 5 or more members contribute. No prices, costs, margins, inventory or customer lists ever leave your account.' },
  { id: 'orders', label: 'Join group orders', description: 'You can commit quantities to pooled buys. Off hides the join buttons; you can still browse the board.' },
  { id: 'collabs', label: 'Receive collab proposals', description: 'Other members can propose bundles with your brand in them. Off and proposals route around you politely.' },
  { id: 'anonName', label: 'Show my brand name on requests I post', description: 'Off posts as "A member brand" — replies still come to you, nobody knows who asked. On and your name sits with the question.' },
  { id: 'emailDigest', label: 'Receive talent and recommendation requests by email digest', description: 'A once-a-week summary of open requests in your categories. Off and nothing arrives; the feed is always here.' },
  { id: 'showConnections', label: 'Show my connections on the network map', description: 'Off and you still appear on the map, but your lines to other members are hidden. Only confirmed connections would ever show.' },
  { id: 'showWhereMet', label: 'Show where we met', description: 'Adds the place or event (for example "Aperitifs and AI") to a connection once both of you confirm it. Off and only the tag shows.' },
  { id: 'allowIntros', label: 'Allow suggested introductions', description: 'The Council team may notice shared suppliers, mutual connections and shared events, and suggest an introduction. Off and you never appear in "People you might meet".' },
  { id: 'shareWebsiteMetrics', label: 'Share anonymous website metrics', description: 'Contributes your average conversion rate to community benchmarks (for example, conversion versus the community median). Never shares raw traffic, customer data or revenue.' },
]

export const DEFAULTS: Record<SettingId, boolean> = { directory: true, benchmarks: false, orders: false, collabs: false, anonName: false, emailDigest: false, showConnections: false, showWhereMet: false, allowIntros: true, shareWebsiteMetrics: false }

export function Privacy() {
  const { settings, setSetting, relationships, removeRelationship } = useStore()
  const [modal, setModal] = useState<'export' | 'leave' | 'hide' | 'remove' | null>(null)
  const removable = relationships.filter((r) => r.a === 'm0' || r.b === 'm0')
  const memberBrand = (id: string) => MEMBERS.find((m) => m.id === id)?.brand ?? 'a member'

  return (
    <div className="max-w-3xl">
      <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Privacy</p>
      <h1 className="font-serif text-3xl text-charcoal mt-1">You decide what is shared</h1>
      <p className="mt-1 text-sm text-charcoal/55">Everything is off by default except your directory listing — and even that is one click away from gone.</p>

      <p className="mt-6 rounded-lg bg-moss/10 border border-moss/20 px-4 py-3 text-xs leading-relaxed text-charcoal/70">
        Relationships appear only when both members confirm them. Private notes are never shown to anyone else.
      </p>

      <div className="mt-8 space-y-3">
        {SETTINGS.map((s) => (
          <div key={s.id} className="rounded-xl bg-warmwhite border border-softline p-5 flex items-start justify-between gap-6">
            <div>
              <p className="text-sm font-medium text-charcoal">{s.label}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-charcoal/55">{s.description}</p>
            </div>
            <Switch id={s.id} on={settings[s.id]} onToggle={() => setSetting(s.id, !settings[s.id])} />
          </div>
        ))}
      </div>

      <div className="mt-10 grid sm:grid-cols-2 gap-4">
        <button onClick={() => setModal('export')} className="inline-flex items-center justify-center gap-2 rounded-md border border-softline px-5 py-3 text-[12px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
          <Download size={14} /> Export my data
        </button>
        <button onClick={() => setModal('hide')} className="inline-flex items-center justify-center gap-2 rounded-md border border-softline px-5 py-3 text-[12px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
          <EyeOff size={14} /> Hide me from the network map
        </button>
        <button onClick={() => setModal('remove')} className="inline-flex items-center justify-center gap-2 rounded-md border border-softline px-5 py-3 text-[12px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
          <Unlink size={14} /> Remove a connection
        </button>
        <button onClick={() => setModal('leave')} className="inline-flex items-center justify-center gap-2 rounded-md border border-clay/40 px-5 py-3 text-[12px] uppercase tracking-[0.14em] text-clay hover:bg-clay hover:text-warmwhite transition-colors focus-ring">
          <LogOut size={14} /> Leave the community
        </button>
      </div>

      {modal && (
        <Modal open onClose={() => setModal(null)} label={modal === 'export' ? 'Export data' : modal === 'hide' ? 'Hide from network map' : modal === 'remove' ? 'Remove a connection' : 'Leave the community'}>
          <div className="p-6 sm:p-8 text-center">
            <Shield size={26} strokeWidth={1.25} className="mx-auto text-charcoal/40" />
            {modal === 'export' ? (
              <>
                <h2 className="font-serif text-2xl text-charcoal mt-4">Export my data</h2>
                <p className="mt-2 text-sm text-charcoal/65 leading-relaxed">We would pack up your profile, requests, replies and orders as a tidy file. In this demo, nothing is really generated — but it would be, promise.</p>
                <button onClick={() => setModal(null)} className="mt-6 w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">Close</button>
              </>
            ) : modal === 'hide' ? (
              <>
                <h2 className="font-serif text-2xl text-charcoal mt-4">Hide me from the network map</h2>
                <p className="mt-2 text-sm text-charcoal/65 leading-relaxed">Done — you will still appear as a dot on the map, but your lines to other members are hidden until you turn them back on in the toggles above.</p>
                <button
                  onClick={() => { setSetting('showConnections', false); setModal(null) }}
                  className="mt-6 w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring"
                >
                  Hide my connections
                </button>
              </>
            ) : modal === 'remove' ? (
              <>
                <h2 className="font-serif text-2xl text-charcoal mt-4">Remove a connection</h2>
                <p className="mt-2 text-sm text-charcoal/65 leading-relaxed">Pick a confirmed or pending connection to remove. The other member is not notified.</p>
                <div className="mt-5 max-h-64 overflow-y-auto space-y-2 text-left">
                  {removable.length === 0 && <p className="text-sm text-charcoal/50 text-center py-4">No connections to remove yet.</p>}
                  {removable.map((r) => (
                    <div key={r.id} className="flex items-center justify-between rounded-lg border border-softline px-4 py-2.5">
                      <div>
                        <p className="text-sm text-charcoal">{memberBrand(r.a === 'm0' ? r.b : r.a)}</p>
                        <p className="text-[11px] uppercase tracking-[0.1em] text-charcoal/45">{r.tags.join(' · ')} — {r.status}</p>
                      </div>
                      <button
                        onClick={() => { removeRelationship(r.id); setModal(null) }}
                        className="rounded-md border border-clay/40 text-clay px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] hover:bg-clay hover:text-warmwhite transition-colors focus-ring"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <button onClick={() => setModal(null)} className="mt-6 w-full rounded-md border border-softline px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">Close</button>
              </>
            ) : (
              <>
                <h2 className="font-serif text-2xl text-charcoal mt-4">Leave the community?</h2>
                <p className="mt-2 text-sm text-charcoal/65 leading-relaxed">You would be removed from the directory, group orders and benchmarks. In this demo we will not let you actually go. The community would miss you.</p>
                <div className="mt-6 flex gap-3">
                  <button onClick={() => setModal(null)} className="flex-1 rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">Stay</button>
                  <button onClick={() => setModal(null)} className="flex-1 rounded-md border border-softline px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-charcoal/60 hover:border-clay hover:text-clay transition-colors focus-ring">Leave anyway</button>
                </div>
              </>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}

export function Switch({ id, on, onToggle }: { id: string; on: boolean; onToggle: () => void }) {
  return (
    <button
      id={`switch-${id}`}
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className={`shrink-0 relative w-11 h-6 rounded-full transition-colors focus-ring ${on ? 'bg-moss' : 'bg-charcoal/20'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-warmwhite shadow transition-transform duration-200 ${on ? 'translate-x-5' : ''}`} />
    </button>
  )
}

export function Toggle({ id, label, description }: { id: string; label: string; description: string }) {
  const { settings, setSetting } = useStore()
  const sid = id as SettingId
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-charcoal">{label}</p>
        <p className="text-xs text-charcoal/55 mt-0.5">{description}</p>
      </div>
      <Switch id={sid} on={settings[sid]} onToggle={() => setSetting(sid, !settings[sid])} />
    </div>
  )
}
