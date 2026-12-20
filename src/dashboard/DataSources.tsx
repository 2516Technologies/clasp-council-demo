import { useState, useEffect } from 'react'
import { Globe, Store, Copy, Check, RefreshCw, Link2, ExternalLink, ShieldCheck, AlertTriangle, Code2, Plug, Plus } from 'lucide-react'
import { Modal, Drawer } from '@/components/ui'
import { WEBSITES } from '@/data/websiteAdapter'
import type { WebsiteId } from '@/data/websiteAdapter'

type SourceId = 'ga4' | 'snippet' | 'replit' | 'shopify' | 'stripe' | 'etsy' | 'instagram' | 'csv'

type SourceState = { status: 'Connected' | 'Not connected' | 'Needs attention'; lastSync: string }

const SOURCES: { id: SourceId; name: string; glyph: string; color: string; blurb: string }[] = [
  { id: 'ga4', name: 'Google Analytics', glyph: 'GA', color: '#e37400', blurb: 'Visitors, sources and pages for any site' },
  { id: 'snippet', name: 'Website tracking snippet', glyph: '<>', color: '#3d3a36', blurb: 'First-party events for sites built elsewhere' },
  { id: 'replit', name: 'Replit', glyph: 'Rr', color: '#f26207', blurb: 'App traffic, signups, uptime and resources' },
  { id: 'shopify', name: 'Shopify', glyph: 'S', color: '#5c7350', blurb: 'Orders and catalog from your Shopify store' },
  { id: 'stripe', name: 'Stripe', glyph: 'St', color: '#4f7d8c', blurb: 'Payments and checkout conversion' },
  { id: 'etsy', name: 'Etsy', glyph: 'E', color: '#b56a3c', blurb: 'Marketplace orders and listings' },
  { id: 'instagram', name: 'Instagram', glyph: 'Ig', color: '#9c4f3d', blurb: 'Campaign link clicks and signups' },
  { id: 'csv', name: 'CSV import', glyph: 'CSV', color: '#8a6d2f', blurb: 'Bring a spreadsheet of historic orders' },
]

const INITIAL: Record<SourceId, SourceState> = {
  ga4: { status: 'Connected', lastSync: 'Today, 07:12' },
  snippet: { status: 'Not connected', lastSync: '—' },
  replit: { status: 'Connected', lastSync: 'Today, 07:00' },
  shopify: { status: 'Connected', lastSync: 'Today, 06:45' },
  stripe: { status: 'Connected', lastSync: 'Today, 07:02' },
  etsy: { status: 'Not connected', lastSync: '—' },
  instagram: { status: 'Not connected', lastSync: '—' },
  csv: { status: 'Not connected', lastSync: '—' },
}

const SITE_FEEDS: Record<WebsiteId, SourceId[]> = {
  'wren-hollis': ['ga4', 'replit', 'shopify', 'stripe'],
  'hartwell-knit': ['ga4'],
}

export function DataSources() {
  const [states, setStates] = useState(INITIAL)
  const [flow, setFlow] = useState<SourceId | null>(null)
  const [site, setSite] = useState<WebsiteId | 'add'>('wren-hollis')

  const openFlow = (id: SourceId) => {
    const s = states[id]
    if (id === 'ga4' && s.status === 'Connected') return
    if (id === 'replit' && s.status === 'Connected') return
    setFlow(id)
  }

  const markConnected = (id: SourceId) => setStates((st) => ({ ...st, [id]: { status: 'Connected', lastSync: 'Just now' } }))

  const activeSite = WEBSITES.find((w) => w.id === site)

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Data sources</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">Where the numbers come from</h1>
          <p className="mt-1 text-sm text-charcoal/55">Connect the places your brand lives. Everything here is demo data.</p>
        </div>
        <span className="rounded-full bg-clay/10 text-clay px-3 py-1 text-[10px] uppercase tracking-[0.14em]">Demo data</span>
      </div>

      {/* Website selector */}
      <div className="mt-8 rounded-xl bg-warmwhite border border-softline p-5">
        <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/50">Website</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {WEBSITES.map((w) => (
            <button
              key={w.id}
              onClick={() => setSite(w.id)}
              className={`rounded-lg border px-4 py-2.5 text-left transition-colors focus-ring ${site === w.id ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-softline hover:border-clay'}`}
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                {w.builtHere ? <Globe size={13} strokeWidth={1.75} /> : <ExternalLink size={13} strokeWidth={1.75} />}
                {w.name}
              </span>
            </button>
          ))}
          <button onClick={() => setSite('add')} className={`rounded-lg border px-4 py-2.5 text-sm transition-colors focus-ring inline-flex items-center gap-2 ${site === 'add' ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-dashed border-softline text-charcoal/60 hover:border-clay hover:text-clay'}`}>
            <Plus size={13} strokeWidth={1.75} /> Add a website
          </button>
        </div>
        {activeSite && (
          <div className="mt-4 border-t border-softline pt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-charcoal/60">
            <span>{activeSite.builtHere ? 'Built on the platform' : 'External site'}</span>
            <span>Fed by: {activeSite.sources.join(', ')}</span>
          </div>
        )}
        {site === 'add' && (
          <p className="mt-4 border-t border-softline pt-3 text-sm text-charcoal/60">
            In the full product you would paste a URL and pick a template or point us at an existing site. For now, switch back to a seeded site above.
          </p>
        )}
      </div>

      {/* Source cards */}
      <div className="mt-6 grid sm:grid-cols-2 gap-4">
        {SOURCES.map((s) => {
          const st = states[s.id]
          const connected = st.status === 'Connected'
          return (
            <div key={s.id} className="rounded-xl bg-warmwhite border border-softline p-5 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <span className="w-10 h-10 rounded-lg flex items-center justify-center text-warmwhite text-xs font-semibold tracking-wide" style={{ background: s.color }}>
                  {s.glyph}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-[0.1em] ${connected ? 'bg-moss/10 text-moss' : 'bg-oat text-charcoal/55'}`}>
                  {st.status}
                </span>
              </div>
              <p className="mt-3 text-sm font-medium text-charcoal">{s.name}</p>
              <p className="mt-0.5 text-xs text-charcoal/55 leading-relaxed flex-1">{s.blurb}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[11px] text-charcoal/45">Last sync: {st.lastSync}</span>
                <button
                  onClick={() => openFlow(s.id)}
                  className={`rounded-md px-3.5 py-1.5 text-[11px] uppercase tracking-[0.12em] transition-colors focus-ring ${connected ? 'border border-softline text-charcoal/70 hover:border-clay hover:text-clay' : 'bg-charcoal text-warmwhite hover:bg-clay'}`}
                >
                  {connected ? 'Manage' : 'Connect'}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Feeds this site */}
      {activeSite && (
        <p className="mt-5 text-xs text-charcoal/50">
          {activeSite.name} is fed by: {SITE_FEEDS[activeSite.id].map((id) => SOURCES.find((s) => s.id === id)!.name).join(', ')}.
        </p>
      )}

      {/* Flows */}
      {flow === 'ga4' && <Ga4Flow onClose={() => setFlow(null)} onConnected={() => { markConnected('ga4'); setFlow(null) }} />}
      {flow === 'snippet' && <SnippetFlow onClose={() => setFlow(null)} onConnected={() => { markConnected('snippet'); setFlow(null) }} />}
      {flow === 'replit' && <ReplitDrawer onClose={() => setFlow(null)} onSync={() => setStates((st) => ({ ...st, replit: { status: 'Connected', lastSync: 'Just now' } }))} />}
      {flow && !['ga4', 'snippet', 'replit'].includes(flow) && (
        <GenericFlow name={SOURCES.find((s) => s.id === flow)!.name} onClose={() => setFlow(null)} onConnected={() => { markConnected(flow); setFlow(null) }} />
      )}
    </div>
  )
}

/* ---- Google Analytics mock sign-in + property picker ---- */

function Ga4Flow({ onClose, onConnected }: { onClose: () => void; onConnected: () => void }) {
  const [step, setStep] = useState<'signin' | 'pick' | 'test' | 'done'>('signin')
  const [account, setAccount] = useState('Wren & Hollis Ltd')
  const [property, setProperty] = useState('Wren & Hollis site (GA4)')
  const [stream, setStream] = useState('Web — wrenandhollis.com')
  const [metrics, setMetrics] = useState<string[]>(['Traffic', 'Sources', 'Pages'])
  const ALL_METRICS = ['Traffic', 'Sources', 'Pages', 'Events', 'Conversions']

  useEffect(() => {
    if (step !== 'test') return
    const t = setTimeout(() => setStep('done'), 1400)
    return () => clearTimeout(t)
  }, [step])

  return (
    <Modal open onClose={onClose} label="Connect Google Analytics">
      <div className="p-6 sm:p-8">
        {step === 'signin' && (
          <div className="text-center">
            <span className="mx-auto w-12 h-12 rounded-full border border-softline flex items-center justify-center text-lg font-semibold" style={{ color: '#e37400' }}>G</span>
            <h2 className="font-serif text-2xl text-charcoal mt-4">Sign in with Google</h2>
            <p className="mt-2 text-sm text-charcoal/60">This mimics the Google sign-in. In this demo no Google account is contacted.</p>
            <button onClick={() => setStep('pick')} className="mt-6 w-full rounded-md border border-softline px-5 py-3 text-sm text-charcoal hover:bg-oat transition-colors focus-ring">
              Continue as studio@wrenandhollis.com
            </button>
          </div>
        )}
        {step === 'pick' && (
          <>
            <h2 className="font-serif text-2xl text-charcoal">Choose what to read</h2>
            <div className="mt-5 space-y-3">
              <Field label="Account">
                <select value={account} onChange={(e) => setAccount(e.target.value)} className="w-full rounded-md border border-softline bg-warmwhite px-3 py-2.5 text-sm text-charcoal focus-ring">
                  <option>Wren &amp; Hollis Ltd</option>
                  <option>Hartwell Knit</option>
                </select>
              </Field>
              <Field label="Property">
                <select value={property} onChange={(e) => setProperty(e.target.value)} className="w-full rounded-md border border-softline bg-warmwhite px-3 py-2.5 text-sm text-charcoal focus-ring">
                  <option>Wren &amp; Hollis site (GA4)</option>
                  <option>Hartwell Knit site (GA4)</option>
                </select>
              </Field>
              <Field label="Data stream">
                <select value={stream} onChange={(e) => setStream(e.target.value)} className="w-full rounded-md border border-softline bg-warmwhite px-3 py-2.5 text-sm text-charcoal focus-ring">
                  <option>Web — wrenandhollis.com</option>
                  <option>Web — hartwellknit.example</option>
                </select>
              </Field>
              <Field label="Metrics to sync">
                <div className="flex flex-wrap gap-2">
                  {ALL_METRICS.map((m) => (
                    <button
                      key={m}
                      onClick={() => setMetrics((ms) => (ms.includes(m) ? ms.filter((x) => x !== m) : [...ms, m]))}
                      className={`rounded-full border px-3 py-1.5 text-xs transition-colors focus-ring ${metrics.includes(m) ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-softline text-charcoal/65 hover:border-clay hover:text-clay'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
            <button onClick={() => setStep('test')} className="mt-6 w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
              Test connection
            </button>
          </>
        )}
        {step === 'test' && (
          <div className="text-center py-4">
            <RefreshCw size={22} strokeWidth={1.5} className="mx-auto animate-spin text-charcoal/50" />
            <p className="mt-3 text-sm text-charcoal/65">Testing the connection to {property}…</p>
          </div>
        )}
        {step === 'done' && <TestDone name="Google Analytics" onConnected={onConnected} />}
        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-charcoal/45 text-center">
          <ShieldCheck size={12} strokeWidth={1.5} /> Read-only access. You can disconnect any time.
        </p>
      </div>
    </Modal>
  )
}

function TestDone({ name, onConnected }: { name: string; onConnected: () => void }) {
  return (
    <div className="text-center py-2">
      <Check size={24} strokeWidth={2} className="mx-auto text-moss" />
      <h2 className="font-serif text-2xl text-charcoal mt-3">Connection works</h2>
      <p className="mt-2 text-sm text-charcoal/60">{name} responded with sample data. Your dashboard will fill in over the next sync.</p>
      <button onClick={onConnected} className="mt-6 w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">
        Done
      </button>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  )
}

/* ---- Tracking snippet ---- */

const SNIPPET = `<script defer src="https://cdn.wrenandhollis.example/track.js"
  data-site="wh-demo-4821"></script>`

function SnippetFlow({ onClose, onConnected }: { onClose: () => void; onConnected: () => void }) {
  const [tab, setTab] = useState<'Shopify' | 'Squarespace' | 'Wix' | 'WordPress' | 'Other'>('Shopify')
  const [copied, setCopied] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [verified, setVerified] = useState(false)

  const INSTRUCTIONS: Record<typeof tab, string> = {
    Shopify: 'In Shopify admin, go to Online Store → Themes → Edit code → theme.liquid, and paste the snippet just before the closing </body> tag.',
    Squarespace: 'In Squarespace, open Settings → Advanced → Code Injection → Footer, and paste the snippet there.',
    Wix: 'In Wix, open Settings → Custom Code, add a new snippet, place it in the Body — end section, on all pages.',
    WordPress: 'In WordPress, edit your child theme\u2019s footer.php or use a "Insert Headers and Footers" style plugin, and paste the snippet in the footer field.',
    Other: 'Paste the snippet just before the closing </body> tag of every page you want measured.',
  }

  return (
    <Modal open onClose={onClose} label="Website tracking snippet" wide>
      <div className="p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-charcoal">Website tracking snippet</h2>
        <p className="mt-2 text-sm text-charcoal/60 leading-relaxed">For sites the platform did not build. Paste this snippet on your site and we will count visitors, sources and form events.</p>

        <div className="mt-5 flex items-center justify-between gap-3 rounded-lg bg-charcoal text-warmwhite px-4 py-3">
          <code className="text-[11px] leading-relaxed overflow-x-auto whitespace-nowrap">{SNIPPET}</code>
          <button
            onClick={() => { setCopied(true); setTimeout(() => setCopied(false), 1500) }}
            className="shrink-0 rounded-md border border-warmwhite/30 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.12em] hover:bg-warmwhite/10 transition-colors focus-ring inline-flex items-center gap-1.5"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div className="mt-5">
          <div className="flex flex-wrap gap-1.5">
            {(['Shopify', 'Squarespace', 'Wix', 'WordPress', 'Other'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded-md px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] transition-colors focus-ring ${tab === t ? 'bg-charcoal text-warmwhite' : 'bg-oat text-charcoal/60 hover:text-charcoal'}`}>
                {t}
              </button>
            ))}
          </div>
          <p className="mt-3 rounded-lg bg-oat border border-softline px-4 py-3 text-xs leading-relaxed text-charcoal/70">{INSTRUCTIONS[tab]}</p>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          {!verified ? (
            <button
              onClick={() => { setVerifying(true); setTimeout(() => { setVerifying(false); setVerified(true) }, 1400) }}
              className="rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring disabled:opacity-60"
              disabled={verifying}
            >
              {verifying ? 'Checking your site…' : 'Verify installation'}
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 text-sm text-moss">
              <Check size={16} /> Snippet detected — receiving data.
            </span>
          )}
          {verified && (
            <button onClick={onConnected} className="rounded-md border border-softline px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
              Connect
            </button>
          )}
        </div>
      </div>
    </Modal>
  )
}

/* ---- Replit drawer ---- */

function ReplitDrawer({ onClose, onSync }: { onClose: () => void; onSync: () => void }) {
  const [freq, setFreq] = useState<'Hourly' | 'Daily'>('Hourly')
  const [include, setInclude] = useState<string[]>(['Traffic', 'Signups', 'Errors', 'Deployments', 'Database size'])
  const ALL = ['Traffic', 'Signups', 'Errors', 'Deployments', 'Database size']
  const [syncing, setSyncing] = useState(false)
  const [confirmDisconnect, setConfirmDisconnect] = useState(false)

  return (
    <Drawer open onClose={onClose} label="Replit connection">
      <div className="p-6 flex-1 overflow-y-auto">
        <span className="w-10 h-10 rounded-lg flex items-center justify-center text-warmwhite text-xs font-semibold" style={{ background: '#f26207' }}>Rr</span>
        <h2 className="font-serif text-2xl text-charcoal mt-3">Replit</h2>
        <p className="mt-1 text-sm text-charcoal/60 leading-relaxed">Your app is hosted on Replit. Choose how often we read its public metrics and what to include.</p>

        <div className="mt-6">
          <p className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50">Sync frequency</p>
          <div className="mt-2 flex gap-2">
            {(['Hourly', 'Daily'] as const).map((f) => (
              <button key={f} onClick={() => setFreq(f)} className={`flex-1 rounded-md border px-4 py-2.5 text-sm transition-colors focus-ring ${freq === f ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-softline text-charcoal/70 hover:border-clay hover:text-clay'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <p className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50">Data to include</p>
          <div className="mt-2 space-y-2">
            {ALL.map((a) => (
              <label key={a} className="flex items-center gap-3 rounded-lg border border-softline px-4 py-2.5 text-sm text-charcoal cursor-pointer hover:border-clay/50 transition-colors">
                <input
                  type="checkbox"
                  checked={include.includes(a)}
                  onChange={() => setInclude((inc) => (inc.includes(a) ? inc.filter((x) => x !== a) : [...inc, a]))}
                  className="accent-charcoal"
                />
                {a}
              </label>
            ))}
          </div>
        </div>

        <div className="mt-7 space-y-3">
          <button
            onClick={() => { setSyncing(true); setTimeout(() => { setSyncing(false); onSync() }, 1200) }}
            disabled={syncing}
            className="w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} /> {syncing ? 'Syncing…' : 'Sync now'}
          </button>
          {!confirmDisconnect ? (
            <button onClick={() => setConfirmDisconnect(true)} className="w-full rounded-md border border-clay/40 text-clay px-5 py-3 text-[12px] uppercase tracking-[0.16em] hover:bg-clay hover:text-warmwhite transition-colors focus-ring">
              Disconnect
            </button>
          ) : (
            <div className="rounded-lg border border-clay/40 p-4">
              <p className="text-xs text-charcoal/70 leading-relaxed">Disconnect Replit? The Replit analytics page will show an empty state until you reconnect.</p>
              <div className="mt-3 flex gap-2">
                <button onClick={onClose} className="flex-1 rounded-md border border-softline px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/60 hover:border-clay hover:text-clay transition-colors focus-ring">Keep it</button>
                <button onClick={onClose} className="flex-1 rounded-md bg-clay text-warmwhite px-3 py-2 text-[11px] uppercase tracking-[0.12em] hover:opacity-90 transition-opacity focus-ring">Disconnect</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Drawer>
  )
}

/* ---- Generic mock connect ---- */

function GenericFlow({ name, onClose, onConnected }: { name: string; onClose: () => void; onConnected: () => void }) {
  const [key, setKey] = useState('')
  const [testing, setTesting] = useState(false)
  const [ok, setOk] = useState(false)

  return (
    <Modal open onClose={onClose} label={`Connect ${name}`}>
      <div className="p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-charcoal">Connect {name}</h2>
        <p className="mt-2 text-sm text-charcoal/60">Paste an API key to link {name}. In this demo the field is masked and nothing is sent anywhere.</p>
        <label className="block mt-5">
          <span className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50">API key</span>
          <input
            type="password"
            value={key}
            onChange={(e) => { setKey(e.target.value); setOk(false) }}
            placeholder="sk_•••• •••• •••• ••••"
            className="mt-1.5 w-full rounded-md border border-softline bg-warmwhite px-4 py-3 text-sm text-charcoal placeholder:text-charcoal/35 focus-ring"
          />
        </label>
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-charcoal/50">
          <AlertTriangle size={12} strokeWidth={1.5} /> Demo only: no data leaves this app.
        </p>
        {ok && (
          <p className="mt-4 rounded-lg bg-moss/10 border border-moss/20 px-4 py-3 text-sm text-moss inline-flex items-center gap-2 w-full">
            <Check size={14} /> Connected — {name} is responding with sample data.
          </p>
        )}
        <button
          onClick={() => { if (!key.trim()) return; setTesting(true); setTimeout(() => { setTesting(false); setOk(true) }, 1000) }}
          disabled={testing}
          className="mt-6 w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring disabled:opacity-60"
        >
          {testing ? 'Testing…' : ok ? 'Done' : 'Test and connect'}
        </button>
        {ok && <button onClick={onConnected} className="mt-3 w-full rounded-md border border-softline px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">Close</button>}
      </div>
    </Modal>
  )
}

