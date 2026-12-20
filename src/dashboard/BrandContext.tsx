import { useMemo, useState } from 'react'
import { Lock, Globe, Users, Eye, Upload, Plus, Trash2, Download, FileText, Check, Info, Megaphone, MoreHorizontal, Send, Mail } from 'lucide-react'
import { useStore } from '@/store'
import { Modal } from '@/components/ui'
import type { BrandContext, ContextCard, Visibility, VisField, WhatsNewEntry, MarketEntry, WhatsNewType } from '@/data/context'
import { USED_BY, VIS_OPTIONS } from '@/data/context'
import { AcSubmissionModal, type AcPrefill } from '@/collective/AcSubmission'
import { MemberImage, memberType } from '@/collective/images'
import { MEMBERS } from '@/collective/data'

const TONE_WORDS = ['Quiet', 'Tactile', 'Unhurried', 'Exact', 'Warm', 'Playful', 'Bold', 'Utilitarian', 'Romantic', 'Minimal']
const NEED_TAGS = ['Photography', 'Pattern making', 'Fulfillment', 'Legal', 'Wholesale intros', 'Styling', 'Data help', 'Packaging']
const OFFER_TAGS = ['Introductions', 'Sourcing tips', 'Styling', 'Space', 'Data help', 'Photography intros', 'Sample sewing']
const TOOL_TAGS = ['Shopify', 'Stripe', 'Etsy', 'Instagram', 'Klaviyo']
const GOALS = ['Stay small and profitable', 'Scale up', 'License or sell', 'Open a store', 'Grow wholesale', 'Other']
const WHATS_NEW_TYPES: WhatsNewType[] = ['New launch', 'Collaboration', 'Trunk show', 'Press feature', 'Award', 'Other']

type Draft = BrandContext

export function BrandContextPage() {
  const { myContext, saveContext, saveRules, addGlossaryEntry, memberContexts, memberImages, setMemberImage } = useStore()
  const [draft, setDraft] = useState<Draft>(structuredClone(myContext.context))
  const [rules, setRules] = useState(myContext.rules)
  const [saved, setSaved] = useState(false)
  const [preview, setPreview] = useState<'owner' | 'member' | 'public'>('owner')
  const [newDef, setNewDef] = useState<{ term: string; definition: string } | null>(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [wnFormOpen, setWnFormOpen] = useState(false)
  const [mkFormOpen, setMkFormOpen] = useState(false)
  const [acPrefill, setAcPrefill] = useState<AcPrefill | null>(null)
  const [moreOpen, setMoreOpen] = useState(false)

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }))
  const setField = (key: keyof Draft, value: string) => setDraft((d) => ({ ...d, [key]: { ...(d[key] as VisField<string>), value } }))
  const setVis = (key: keyof Draft, vis: Visibility) => setDraft((d) => ({ ...d, [key]: { ...(d[key] as VisField<string>), vis } }))

  const completeness = useMemo(() => {
    const fields: [VisField<unknown> | VisField<string>, boolean][] = [
      [draft.oneLiner, !!draft.oneLiner.value], [draft.story, draft.story.value.length > 60], [draft.founded, !!draft.founded.value],
      [draft.city, !!draft.city.value], [draft.website, !!draft.website.value], [draft.instagram, !!draft.instagram.value],
      [draft.contactName, !!draft.contactName.value], [draft.email, !!draft.email.value], [draft.bestTimes, !!draft.bestTimes.value],
      [draft.toneWords, !!draft.toneWords.value], [draft.audience, !!draft.audience.value], [draft.pricePosition, !!draft.pricePosition.value],
      [draft.currentCollection, !!draft.currentCollection.value], [draft.materials, !!draft.materials.value],
      [draft.goal, !!draft.goal.value], [draft.priorities, !!draft.priorities.value],
      [draft.needs, !!draft.needs.value], [draft.offers, !!draft.offers.value],
      [draft.tools, !!draft.tools.value], [draft.leadTimes, !!draft.leadTimes.value], [draft.suppliers, !!draft.suppliers.value],
      [draft.anythingElse, !!draft.anythingElse.value],
    ]
    return Math.round((fields.filter(([, ok]) => ok).length / fields.length) * 100)
  }, [draft])

  const dirty = JSON.stringify(draft) !== JSON.stringify(myContext.context)

  const save = () => {
    saveContext(draft)
    saveRules(rules)
    setSaved(true)
    setTimeout(() => setSaved(false), 2200)
  }

  return (
    <div className="max-w-3xl">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-clay">Brand context</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">Tell the Council team who you are</h1>
          <p className="mt-1 text-sm text-charcoal/55">Everything here powers what others see — and how the dashboard talks about your numbers.</p>
        </div>
        <div className="flex items-center gap-4">
          <ProgressRing pct={completeness} />
          <div className="flex rounded-lg border border-softline bg-warmwhite p-1">
            {([['owner', 'Owner'], ['member', 'As a member'], ['public', 'As the public']] as const).map(([id, label]) => (
              <button key={id} onClick={() => setPreview(id)} className={`rounded-md px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] transition-colors focus-ring ${preview === id ? 'bg-charcoal text-warmwhite' : 'text-charcoal/60 hover:text-charcoal'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-5 rounded-lg bg-moss/10 border border-moss/20 px-4 py-3 text-xs leading-relaxed text-charcoal/70">
        Private fields are never shown to other members and never used in anonymous benchmarks.
      </p>

      {preview !== 'owner' ? (
        <PreviewPane ctx={draft} mode={preview} memberContexts={memberContexts} onExit={() => setPreview('owner')} />
      ) : (
        <>
          <SectionCard card="basics" title="Brand basics" helper="The core card other members and the website read first.">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="One-line description" f={draft.oneLiner} onChange={(val) => setField('oneLiner', val)} onVis={(vis) => setVis('oneLiner', vis)} />
              <Field label="Founded year" f={draft.founded} onChange={(val) => setField('founded', val)} onVis={(vis) => setVis('founded', vis)} />
              <Field label="City" f={draft.city} onChange={(val) => setField('city', val)} onVis={(vis) => setVis('city', vis)} />
              <Field label="Categories" f={draft.categories} onChange={(val) => setField('categories', val)} onVis={(vis) => setVis('categories', vis)} />
              <Field label="Website" f={draft.website} onChange={(val) => setField('website', val)} onVis={(vis) => setVis('website', vis)} />
              <Field label="Instagram" f={draft.instagram} onChange={(val) => setField('instagram', val)} onVis={(vis) => setVis('instagram', vis)} />
            </div>
            <Field label="Story" f={draft.story} onChange={(val) => setField('story', val)} onVis={(vis) => setVis('story', vis)} textarea />
            <ProfileImageCard uploaded={memberImages['m0']} individual={memberType('m0') === 'Individual'} onUpload={(dataUrl) => setMemberImage('m0', dataUrl)} onRemove={() => setMemberImage('m0', null)} />
            <div className="mt-4 flex items-center justify-between rounded-lg border border-dashed border-softline px-4 py-3 hover:border-clay/50 transition-colors">
              <span className="inline-flex items-center gap-2 text-sm text-charcoal/70"><Upload size={14} className="text-charcoal/40" /> {draft.logoName.value || 'Upload a logo (mock)'}</span>
              <span className="text-[10px] uppercase tracking-[0.12em] text-charcoal/40">PNG or SVG</span>
            </div>
          </SectionCard>

          <SectionCard card="contact" title="Contact" helper="How members reach you. Address stays private unless you say otherwise.">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Primary contact" f={draft.contactName} onChange={(val) => setField('contactName', val)} onVis={(vis) => setVis('contactName', vis)} />
              <Field label="Role" f={draft.contactRole} onChange={(val) => setField('contactRole', val)} onVis={(vis) => setVis('contactRole', vis)} />
              <Field label="Email" f={draft.email} onChange={(val) => setField('email', val)} onVis={(vis) => setVis('email', vis)} />
              <Field label="Phone" f={draft.phone} onChange={(val) => setField('phone', val)} onVis={(vis) => setVis('phone', vis)} />
              <Field label="Best times to reach me" f={draft.bestTimes} onChange={(val) => setField('bestTimes', val)} onVis={(vis) => setVis('bestTimes', vis)} />
              <Field label="Studio or showroom address" f={draft.address} onChange={(val) => setField('address', val)} onVis={(vis) => setVis('address', vis)} />
              <Field label="Time zone" f={draft.timeZone} onChange={(val) => setField('timeZone', val)} onVis={(vis) => setVis('timeZone', vis)} />
              <Field label="Languages" f={draft.languages} onChange={(val) => setField('languages', val)} onVis={(vis) => setVis('languages', vis)} />
            </div>
            <div className="mt-4 grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Preferred contact method</span>
                <select value={draft.contactMethod.value} onChange={(e) => set('contactMethod', { ...draft.contactMethod, value: e.target.value as typeof draft.contactMethod.value })} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring">
                  {['Email', 'Text', 'Instagram DM', 'Call'].map((m) => <option key={m}>{m}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Response time</span>
                <select value={rules.autoReply ? draft.responseTime : draft.responseTime} onChange={(e) => set('responseTime', e.target.value as typeof draft.responseTime)} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring">
                  {['Same day', '1 to 2 days', 'A few days'].map((m) => <option key={m}>{m}</option>)}
                </select>
              </label>
            </div>

            <div className="mt-5">
              <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55 mb-2">Who to contact for what</p>
              <div className="overflow-x-auto rounded-lg border border-softline">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-oat/60 text-left text-[10px] uppercase tracking-[0.12em] text-charcoal/50">
                      <th className="px-3 py-2 font-normal">For</th><th className="px-3 py-2 font-normal">Name</th><th className="px-3 py-2 font-normal">Email</th><th className="px-3 py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {draft.contactRows.map((row) => (
                      <tr key={row.id} className="border-t border-softline/70">
                        <td className="px-3 py-2 text-charcoal/80">{row.role}</td>
                        <td className="px-3 py-2"><input value={row.name} onChange={(e) => set('contactRows', draft.contactRows.map((r) => (r.id === row.id ? { ...r, name: e.target.value } : r)))} className="w-full bg-transparent text-charcoal focus:outline-none" /></td>
                        <td className="px-3 py-2"><input value={row.email} onChange={(e) => set('contactRows', draft.contactRows.map((r) => (r.id === row.id ? { ...r, email: e.target.value } : r)))} className="w-full bg-transparent text-charcoal/70 focus:outline-none" /></td>
                        <td className="px-3 py-2 text-right"><button onClick={() => set('contactRows', draft.contactRows.filter((r) => r.id !== row.id))} className="text-charcoal/35 hover:text-clay transition-colors focus-ring rounded-sm" aria-label={`Remove ${row.role}`}><Trash2 size={13} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button onClick={() => set('contactRows', [...draft.contactRows, { id: `cr-${Date.now()}`, role: 'New role', name: '', email: '' }])} className="mt-2 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-clay hover:text-charcoal transition-colors focus-ring rounded-sm">
                <Plus size={12} /> Add row
              </button>
            </div>
          </SectionCard>

          <SectionCard card="voice" title="Voice and style" helper="Feeds how proposals and AI answers sound when they quote you.">
            <TagPicker label="Tone words" options={TONE_WORDS} value={draft.toneWords.value} onChange={(val) => setField('toneWords', val)} />
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <Field label="Words to use" f={draft.wordsUse} onChange={(val) => setField('wordsUse', val)} onVis={(vis) => setVis('wordsUse', vis)} />
              <Field label="Words to avoid" f={draft.wordsAvoid} onChange={(val) => setField('wordsAvoid', val)} onVis={(vis) => setVis('wordsAvoid', vis)} />
            </div>
            <Field label="Example sentence" f={draft.exampleLine} onChange={(val) => setField('exampleLine', val)} onVis={(vis) => setVis('exampleLine', vis)} textarea />
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <Field label="Audience" f={draft.audience} onChange={(val) => setField('audience', val)} onVis={(vis) => setVis('audience', vis)} />
              <Field label="Price positioning" f={draft.pricePosition} onChange={(val) => setField('pricePosition', val)} onVis={(vis) => setVis('pricePosition', vis)} />
            </div>
          </SectionCard>

          <SectionCard card="products" title="Products and collections" helper="Used for collab matching and the website catalog.">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Current collection" f={draft.currentCollection} onChange={(val) => setField('currentCollection', val)} onVis={(vis) => setVis('currentCollection', vis)} />
              <Field label="Hero products" f={draft.heroProducts} onChange={(val) => setField('heroProducts', val)} onVis={(vis) => setVis('heroProducts', vis)} />
              <Field label="Seasonality" f={draft.seasonality} onChange={(val) => setField('seasonality', val)} onVis={(vis) => setVis('seasonality', vis)} />
              <Field label="Materials and sourcing" f={draft.materials} onChange={(val) => setField('materials', val)} onVis={(vis) => setVis('materials', vis)} />
            </div>
            <label className="block mt-4">
              <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Production method</span>
              <select value={draft.production.value} onChange={(e) => set('production', { ...draft.production, value: e.target.value as typeof draft.production.value })} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring">
                {['Made to order', 'Small batch', 'Wholesale runs'].map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
          </SectionCard>

          <SectionCard card="goals" title="Goals" helper="The digest nudges you based on this — no one else sees the numbers.">
            <div className="flex flex-wrap gap-2">
              {GOALS.map((g) => (
                <button key={g} onClick={() => setField('goal', g)} className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors focus-ring ${draft.goal.value === g ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-softline text-charcoal/65 hover:border-clay hover:text-clay'}`}>
                  {g}
                </button>
              ))}
            </div>
            <div className="mt-4 grid sm:grid-cols-2 gap-4">
              <Field label="Revenue ambition (private by default)" f={draft.revenueAmbition} onChange={(val) => setField('revenueAmbition', val)} onVis={(vis) => setVis('revenueAmbition', vis)} />
            </div>
            <Field label="Top 3 priorities" f={draft.priorities} onChange={(val) => setField('priorities', val)} onVis={(vis) => setVis('priorities', vis)} textarea />
          </SectionCard>

          <SectionCard card="needs" title="Needs and offers" helper="Matching other members' offers against your needs powers intro suggestions.">
            <TagPicker label="What I need help with" options={NEED_TAGS} value={draft.needs.value} onChange={(val) => setField('needs', val)} />
            <div className="mt-4"><TagPicker label="What I can offer others" options={OFFER_TAGS} value={draft.offers.value} onChange={(val) => setField('offers', val)} /></div>
          </SectionCard>

          <SectionCard card="operations" title="Operations" helper="Tools, suppliers and lead times — used for group-order matching.">
            <TagPicker label="Tools used" options={TOOL_TAGS} value={draft.tools.value} onChange={(val) => setField('tools', val)} />
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <Field label="Suppliers and manufacturers" f={draft.suppliers} onChange={(val) => setField('suppliers', val)} onVis={(vis) => setVis('suppliers', vis)} />
              <Field label="Typical lead times" f={draft.leadTimes} onChange={(val) => setField('leadTimes', val)} onVis={(vis) => setVis('leadTimes', vis)} />
              <Field label="Minimum order quantities" f={draft.moqs} onChange={(val) => setField('moqs', val)} onVis={(vis) => setVis('moqs', vis)} />
            </div>
          </SectionCard>

          <SectionCard card="glossary" title="Business definitions" helper="Teach the analytics and AI your vocabulary.">
            <div className="space-y-2">
              {draft.glossary.map((g) => (
                <div key={g.id} className="flex items-center justify-between rounded-lg border border-softline px-4 py-2.5 bg-oat/40">
                  <p className="text-sm text-charcoal"><span className="font-medium">{g.term}</span> = {g.definition}</p>
                  <button onClick={() => set('glossary', draft.glossary.filter((x) => x.id !== g.id))} className="text-charcoal/35 hover:text-clay transition-colors focus-ring rounded-sm" aria-label={`Remove ${g.term}`}><Trash2 size={13} /></button>
                </div>
              ))}
              {draft.glossary.length === 0 && <p className="text-sm text-charcoal/50 py-3 text-center rounded-lg border border-dashed border-softline">No definitions yet. Add one so the AI speaks your language.</p>}
            </div>
            {newDef ? (
              <div className="mt-3 grid sm:grid-cols-[1fr_1.4fr_auto] gap-2">
                <input value={newDef.term} onChange={(e) => setNewDef({ ...newDef, term: e.target.value })} placeholder="Term, e.g. Repeat buyer" className="rounded-md border border-softline px-3 py-2 text-sm focus-ring" />
                <input value={newDef.definition} onChange={(e) => setNewDef({ ...newDef, definition: e.target.value })} placeholder='Definition, e.g. "2 or more orders in 12 months"' className="rounded-md border border-softline px-3 py-2 text-sm focus-ring" />
                <button
                  onClick={() => {
                    if (newDef.term && newDef.definition) {
                      set('glossary', [...draft.glossary, { id: `g-${Date.now()}`, ...newDef }])
                      addGlossaryEntry(newDef.term, newDef.definition)
                      setNewDef(null)
                    }
                  }}
                  className="rounded-md bg-charcoal px-4 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring"
                >
                  Add
                </button>
              </div>
            ) : (
              <button onClick={() => setNewDef({ term: '', definition: '' })} className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-softline px-4 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
                <Plus size={13} /> New definition
              </button>
            )}
          </SectionCard>

          <SectionCard card="documents" title="Documents and notes" helper="Line sheets and lookbooks for press and wholesale.">
            <div className="space-y-2">
              {draft.documents.map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-lg border border-softline px-4 py-2.5">
                  <span className="inline-flex items-center gap-2.5 text-sm text-charcoal"><FileText size={14} className="text-charcoal/40" /> {d.name}<span className="text-[10px] uppercase tracking-[0.1em] text-charcoal/40">{d.kind} · {d.size}</span></span>
                  <button onClick={() => set('documents', draft.documents.filter((x) => x.id !== d.id))} className="text-charcoal/35 hover:text-clay transition-colors focus-ring rounded-sm" aria-label={`Remove ${d.name}`}><Trash2 size={13} /></button>
                </div>
              ))}
              {draft.documents.length === 0 && <p className="text-sm text-charcoal/50 py-3 text-center rounded-lg border border-dashed border-softline">No documents yet. Upload a line sheet so wholesale partners can find it.</p>}
            </div>
            <button onClick={() => setUploadOpen(true)} className="mt-3 w-full rounded-lg border border-dashed border-softline px-4 py-4 text-sm text-charcoal/55 hover:border-clay hover:text-clay transition-colors focus-ring">
              Upload a line sheet, lookbook or brand guidelines (mock)
            </button>
            <Field label="Anything else the Council team should know" f={draft.anythingElse} onChange={(val) => setField('anythingElse', val)} onVis={(vis) => setVis('anythingElse', vis)} textarea />
          </SectionCard>

          <SectionCard card="whatsnew" title="What's new" helper="Short updates other members and Ac can pick up for features.">
            <div className="space-y-2">
              {draft.whatsNew.map((e) => (
                <div key={e.id} className="rounded-lg border border-softline px-4 py-3 bg-oat/40">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-charcoal">{e.title}</span>
                        <span className="rounded-full bg-charcoal/8 text-charcoal/60 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em]">{e.type}</span>
                        <span className="text-[11px] text-charcoal/45">{e.date}</span>
                      </div>
                      <p className="mt-1 text-sm text-charcoal/70 leading-relaxed">{e.description}</p>
                      {e.link && <p className="mt-1 text-[11px] text-clay truncate">{e.link}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <VisPicker vis={e.vis} onChange={(vis) => set('whatsNew', draft.whatsNew.map((x) => (x.id === e.id ? { ...x, vis } : x)))} />
                      <button onClick={() => set('whatsNew', draft.whatsNew.filter((x) => x.id !== e.id))} className="text-charcoal/35 hover:text-clay transition-colors focus-ring rounded-sm" aria-label={`Remove ${e.title}`}><Trash2 size={13} /></button>
                    </div>
                  </div>
                </div>
              ))}
              {draft.whatsNew.length === 0 && (
                <p className="text-sm text-charcoal/50 py-4 text-center rounded-lg border border-dashed border-softline">No updates yet. Share a launch, a collab or a press mention so members and Ac can pick it up.</p>
              )}
            </div>
            {wnFormOpen ? (
              <WhatsNewForm
                onCancel={() => setWnFormOpen(false)}
                onSubmit={(entry) => {
                  set('whatsNew', [...draft.whatsNew, entry])
                  setWnFormOpen(false)
                }}
              />
            ) : (
              <button onClick={() => setWnFormOpen(true)} className="mt-3 w-full rounded-lg border border-dashed border-softline px-4 py-3 text-sm text-charcoal/55 hover:border-clay hover:text-clay transition-colors focus-ring inline-flex items-center justify-center gap-2">
                <Plus size={14} /> Add update
              </button>
            )}
          </SectionCard>

          <SectionCard card="market" title="Market week and trunk shows" helper="Where buyers and press can find you in person.">
            <div className="space-y-2">
              {draft.marketEntries.map((e) => (
                <div key={e.id} className="rounded-lg border border-softline px-4 py-3 bg-oat/40">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-charcoal">{e.event}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] ${e.appointmentsOpen ? 'bg-moss/10 text-moss' : 'bg-charcoal/8 text-charcoal/55'}`}>{e.appointmentsOpen ? 'Appointments open' : 'Appointments closed'}</span>
                      </div>
                      <p className="mt-1 text-sm text-charcoal/70">{e.dates} · {e.city} · {e.location}</p>
                      {e.bookingLink && <p className="mt-1 text-[11px] text-clay truncate">Book: {e.bookingLink}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <VisPicker vis={e.vis} onChange={(vis) => set('marketEntries', draft.marketEntries.map((x) => (x.id === e.id ? { ...x, vis } : x)))} />
                      <button onClick={() => set('marketEntries', draft.marketEntries.filter((x) => x.id !== e.id))} className="text-charcoal/35 hover:text-clay transition-colors focus-ring rounded-sm" aria-label={`Remove ${e.event}`}><Trash2 size={13} /></button>
                    </div>
                  </div>
                </div>
              ))}
              {draft.marketEntries.length === 0 && (
                <p className="text-sm text-charcoal/50 py-4 text-center rounded-lg border border-dashed border-softline">No appearances listed. Add your next market week or trunk show so buyers can book ahead.</p>
              )}
            </div>
            {mkFormOpen ? (
              <MarketForm
                onCancel={() => setMkFormOpen(false)}
                onSubmit={(entry) => {
                  set('marketEntries', [...draft.marketEntries, entry])
                  setMkFormOpen(false)
                }}
              />
            ) : (
              <button onClick={() => setMkFormOpen(true)} className="mt-3 w-full rounded-lg border border-dashed border-softline px-4 py-3 text-sm text-charcoal/55 hover:border-clay hover:text-clay transition-colors focus-ring inline-flex items-center justify-center gap-2">
                <Plus size={14} /> Add appearance
              </button>
            )}
          </SectionCard>

          <div className="mt-6 rounded-xl bg-warmwhite border border-softline p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1 inline-flex items-start gap-3">
              <Megaphone size={16} className="text-clay shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed text-charcoal/65">Visible updates can be shared with Ac for newsletter and magazine features.</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setAcPrefill({ type: 'Product launch', headline: '', description: 'Share an update with Ac for the newsletter and features.', link: '' })}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring"
              >
                <Send size={13} /> Submit to the Council
              </button>
              <div className="relative">
                <button
                  onClick={() => setMoreOpen(!moreOpen)}
                  aria-expanded={moreOpen}
                  aria-label="More actions"
                  className="inline-flex items-center justify-center rounded-md border border-softline px-3 py-2.5 text-charcoal/60 hover:text-charcoal hover:border-clay transition-colors focus-ring"
                >
                  <MoreHorizontal size={15} />
                </button>
                {moreOpen && (
                  <div className="absolute right-0 bottom-full mb-2 w-52 bg-white border border-hairline rounded-md py-1 animate-fade-in z-20">
                    <button
                      onClick={() => { exportAcCsv(draft); setMoreOpen(false) }}
                      className="w-full text-left px-4 py-2.5 text-xs text-charcoal/75 hover:bg-greyf hover:text-charcoal transition-colors inline-flex items-center gap-2"
                    >
                      <Download size={13} /> Export for Ac (CSV)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {acPrefill && <AcSubmissionModal prefill={acPrefill} onClose={() => setAcPrefill(null)} />}

          <SiteRequestsCard />

          <ReachCard rules={rules} setRules={setRules} />

          <div className="sticky bottom-4 mt-8 flex items-center gap-3 rounded-xl bg-charcoal/95 backdrop-blur px-5 py-3.5 shadow-lg">
            <p className="text-xs text-warmwhite/70 flex-1">{dirty ? 'You have unsaved changes.' : saved ? 'Context saved — your dashboard and profiles now use it.' : 'All changes saved.'}</p>
            {saved && <Check size={15} className="text-moss" />}
            <button onClick={save} className={`rounded-md px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] transition-colors focus-ring ${dirty ? 'bg-warmwhite text-charcoal hover:bg-clay hover:text-warmwhite' : 'bg-warmwhite/20 text-warmwhite/60'}`}>
              Save context
            </button>
          </div>

          <div className="mt-6 grid sm:grid-cols-2 gap-4 pb-4">
            <button onClick={() => setUploadOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-md border border-softline px-5 py-3 text-[12px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">
              <Download size={14} /> Export my context
            </button>
            <button onClick={() => setUploadOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-md border border-clay/40 px-5 py-3 text-[12px] uppercase tracking-[0.14em] text-clay hover:bg-clay hover:text-warmwhite transition-colors focus-ring">
              <Trash2 size={14} /> Delete my context
            </button>
          </div>
        </>
      )}

      {uploadOpen && (
        <Modal open onClose={() => setUploadOpen(false)} label="Mock upload">
          <div className="p-6 sm:p-8 text-center">
            <Upload size={26} strokeWidth={1.25} className="mx-auto text-charcoal/40" />
            <h2 className="font-serif text-2xl text-charcoal mt-4">Mock upload</h2>
            <p className="mt-2 text-sm text-charcoal/65 leading-relaxed">In this demo nothing is really uploaded — but your seeded line sheet and lookbook are already listed above.</p>
            <button onClick={() => setUploadOpen(false)} className="mt-6 w-full rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">Close</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
/* ---------- Profile image (headshot or logo) ---------- */

function ProfileImageCard({ uploaded, individual, onUpload, onRemove }: { uploaded: string | undefined; individual: boolean; onUpload: (dataUrl: string) => void; onRemove: () => void }) {
  const me = MEMBERS.find((m) => m.you)!
  const [err, setErr] = useState('')
  const onFile = (file: File | undefined) => {
    setErr('')
    if (!file) return
    if (!file.type.startsWith('image/')) { setErr('Choose an image file.'); return }
    if (file.size > 2 * 1024 * 1024) { setErr('Keep it under 2 MB.'); return }
    const reader = new FileReader()
    reader.onload = () => onUpload(String(reader.result))
    reader.readAsDataURL(file)
  }
  return (
    <div className="mt-4 rounded-lg border border-softline bg-oat/40 p-4">
      <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">{individual ? 'Your headshot' : 'Your logo'}</p>
      <div className="mt-3 flex items-center gap-4">
        <MemberImage member={me} size={64} />
        <div className="flex flex-col gap-2">
          <label className="inline-flex items-center gap-1.5 rounded-md border border-softline bg-warmwhite px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring cursor-pointer w-fit">
            <Upload size={13} /> {uploaded ? 'Replace' : 'Upload'}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          {uploaded && (
            <button onClick={onRemove} className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-charcoal/50 hover:text-charcoal transition-colors focus-ring rounded-sm w-fit">
              <Trash2 size={12} /> Remove
            </button>
          )}
        </div>
      </div>
      <p className="mt-2 text-[11px] text-charcoal/45">
        Member type: {individual ? 'Individual' : 'Organization'}. {individual ? 'Your headshot fills the circle.' : 'Your logo fits inside a rounded square, uncropped.'} Shown on your tile in the Directory.
      </p>
      {err && <p className="mt-1 text-[11px] text-charcoal/70">{err}</p>}
    </div>
  )
}

/* ---------- Site requests (from the "Request a site like this" form) ---------- */

function SiteRequestsCard() {
  const { siteRequests } = useStore()
  return (
    <section className="mt-6 rounded-xl bg-warmwhite border border-softline p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="font-serif text-xl text-charcoal">Site requests</h2>
          <p className="mt-0.5 text-xs text-charcoal/50">Brands who asked for a site like yours, via the Wren & Hollis reference build.</p>
        </div>
        <span className="rounded-full bg-clay/10 text-clay px-3 py-1 text-[10px] uppercase tracking-[0.14em]">Clasp team</span>
      </div>
      {siteRequests.length === 0 ? (
        <p className="text-sm text-charcoal/50 py-6 text-center rounded-lg border border-dashed border-softline">No requests yet. They land here when a visitor submits “Request a site like this”.</p>
      ) : (
        <ul className="space-y-2">
          {siteRequests.map((r) => (
            <li key={r.id} className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg border border-softline px-4 py-3 bg-oat/40">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-charcoal">{r.brand}</span>
                  <span className="rounded-full bg-charcoal/8 text-charcoal/60 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em]">{r.category}</span>
                  <span className="text-[11px] text-charcoal/45">{r.timeline} · {r.date}</span>
                </div>
                <p className="mt-1 text-xs text-charcoal/65">What's stuck: {r.stuck}{r.url ? ` · Now at ${r.url}` : ''}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/* ---------- What's new / market week forms + CSV ---------- */

function exportAcCsv(draft: BrandContext) {
  const visible = [
    ...draft.whatsNew.filter((e) => e.vis !== 'Private').map((e) => ['Update', e.type, e.title, e.description, e.date, e.link ?? '']),
    ...draft.marketEntries.filter((e) => e.vis !== 'Private').map((e) => ['Appearance', e.event, e.dates, e.city, e.location, e.appointmentsOpen ? 'Appointments open' : 'Appointments closed', e.bookingLink ?? '']),
  ]
  const header = 'Section,Title/Event,Detail 1,Detail 2,Detail 3,Detail 4'
  const body = visible.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([`${header}\n${body}`], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'wren-hollis-ac-export.csv'
  a.click()
  URL.revokeObjectURL(url)
}

const inputCls = 'w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring'

function WhatsNewForm({ onSubmit, onCancel }: { onSubmit: (e: WhatsNewEntry) => void; onCancel: () => void }) {
  const [f, setF] = useState({ title: '', description: '', date: '', type: 'New launch' as WhatsNewType, link: '' })
  return (
    <form
      className="mt-3 space-y-3 rounded-lg border border-softline bg-oat/40 p-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!f.title.trim() || !f.description.trim()) return
        onSubmit({ id: `wn-${Date.now()}`, ...f, date: f.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), vis: 'Council' })
      }}
    >
      <div className="grid sm:grid-cols-[1.4fr_1fr_0.8fr] gap-3">
        <input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Update title" className={inputCls} />
        <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as WhatsNewType })} className={inputCls}>
          {WHATS_NEW_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <input value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} placeholder="Date (Nov 30)" className={inputCls} />
      </div>
      <textarea required rows={2} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="One-line description" className={`${inputCls} resize-none`} />
      <input value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} placeholder="Optional link" className={inputCls} />
      <div className="flex gap-2">
        <button type="submit" className="rounded-md bg-charcoal px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">Save update</button>
        <button type="button" onClick={onCancel} className="rounded-md border border-softline px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-charcoal/60 hover:border-clay hover:text-clay transition-colors focus-ring">Cancel</button>
      </div>
    </form>
  )
}

function MarketForm({ onSubmit, onCancel }: { onSubmit: (e: MarketEntry) => void; onCancel: () => void }) {
  const [f, setF] = useState({ event: '', dates: '', city: '', location: '', appointmentsOpen: true, bookingLink: '' })
  return (
    <form
      className="mt-3 space-y-3 rounded-lg border border-softline bg-oat/40 p-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!f.event.trim() || !f.dates.trim() || !f.city.trim()) return
        onSubmit({ id: `mk-${Date.now()}`, ...f, vis: 'Council' })
      }}
    >
      <div className="grid sm:grid-cols-2 gap-3">
        <input required value={f.event} onChange={(e) => setF({ ...f, event: e.target.value })} placeholder="Event name" className={inputCls} />
        <input required value={f.dates} onChange={(e) => setF({ ...f, dates: e.target.value })} placeholder="Dates, e.g. Feb 1–4" className={inputCls} />
        <input required value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} placeholder="City" className={inputCls} />
        <input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} placeholder="Location or booth" className={inputCls} />
      </div>
      <label className="flex items-center gap-2.5">
        <input type="checkbox" checked={f.appointmentsOpen} onChange={(e) => setF({ ...f, appointmentsOpen: e.target.checked })} className="w-4 h-4 accent-clay" />
        <span className="text-sm text-charcoal/75">Appointments are open</span>
      </label>
      <input value={f.bookingLink} onChange={(e) => setF({ ...f, bookingLink: e.target.value })} placeholder="Optional booking link" className={inputCls} />
      <div className="flex gap-2">
        <button type="submit" className="rounded-md bg-charcoal px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">Save appearance</button>
        <button type="button" onClick={onCancel} className="rounded-md border border-softline px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-charcoal/60 hover:border-clay hover:text-clay transition-colors focus-ring">Cancel</button>
      </div>
    </form>
  )
}

/* ---------- pieces ---------- */

function SectionCard({ card, title, helper, children }: { card: ContextCard; title: string; helper: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 rounded-xl bg-warmwhite border border-softline p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h2 className="font-serif text-xl text-charcoal">{title}</h2>
          <p className="mt-0.5 text-xs text-charcoal/50">{helper}</p>
        </div>
        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-oat px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-charcoal/55" title={USED_BY[card]}>
          <Info size={10} /> Used by
        </span>
      </div>
      {children}
    </section>
  )
}

function VisPicker({ vis, onChange }: { vis: Visibility; onChange: (v: Visibility) => void }) {
  const Icon = vis === 'Private' ? Lock : vis === 'Council' ? Users : Globe
  return (
    <select value={vis} onChange={(e) => onChange(e.target.value as Visibility)} aria-label="Who can see this field" className="rounded-md border border-softline bg-oat/60 pl-7 pr-6 py-1.5 text-[10px] uppercase tracking-[0.1em] text-charcoal/60 focus-ring appearance-none" style={{ backgroundImage: 'none' }}>
      {VIS_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  )
}

function Field({ label, f, onChange, onVis, textarea = false }: { label: string; f: VisField<string>; onChange: (v: string) => void; onVis: (v: Visibility) => void; textarea?: boolean }) {
  return (
    <label className="block">
      <span className="flex items-center justify-between gap-2">
        <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55 inline-flex items-center gap-1.5">
          {f.vis === 'Private' && <Lock size={10} className="text-charcoal/40" />}
          {f.vis === 'Public' && <Globe size={10} className="text-moss" />}
          {label}
        </span>
        <VisPicker vis={f.vis} onChange={onVis} />
      </span>
      {textarea ? (
        <textarea value={f.value} onChange={(e) => onChange(e.target.value)} rows={3} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm resize-none focus-ring" />
      ) : (
        <input value={f.value} onChange={(e) => onChange(e.target.value)} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
      )}
    </label>
  )
}

function TagPicker({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  const selected = value.split(',').map((s) => s.trim()).filter(Boolean)
  const toggle = (t: string) => onChange(selected.includes(t) ? selected.filter((x) => x !== t).join(', ') : [...selected, t].join(', '))
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((t) => (
          <button key={t} onClick={() => toggle(t)} className={`rounded-full border px-3 py-1.5 text-xs transition-colors focus-ring ${selected.includes(t) ? 'border-charcoal bg-charcoal text-warmwhite' : 'border-softline text-charcoal/65 hover:border-clay hover:text-clay'}`}>
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}

function ProgressRing({ pct }: { pct: number }) {
  const r = 22
  const c = 2 * Math.PI * r
  return (
    <div className="relative w-14 h-14" title={`Context completeness: ${pct}%`}>
      <svg width="56" height="56" viewBox="0 0 56 56" className="-rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" stroke="#e8e2d6" strokeWidth="5" />
        <circle cx="28" cy="28" r={r} fill="none" stroke="#b56a3c" strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-medium text-charcoal">{pct}%</span>
    </div>
  )
}

function ReachCard({ rules, setRules }: { rules: { allowMessages: boolean; showEmail: boolean; showPhone: boolean; confirmedOnly: boolean; autoReply: boolean; autoReplyText: string }; setRules: (r: typeof rules) => void }) {
  const toggles: [string, string, keyof typeof rules, boolean][] = [
    ['Allow members to message me through the community', 'Members can open the Contact modal on your profile and write to you.', 'allowMessages', true],
    ['Show my email to members', 'Off and the Contact modal hides your address.', 'showEmail', false],
    ['Show my phone to members', 'Off and nobody but you sees it.', 'showPhone', false],
    ['Only allow contact from confirmed connections', 'New members must Connect first; they will see a friendly prompt.', 'confirmedOnly', false],
  ]
  return (
    <section className="mt-6 rounded-xl bg-warmwhite border border-softline p-6">
      <div className="mb-4">
        <h2 className="font-serif text-xl text-charcoal">How people can reach me</h2>
        <p className="mt-0.5 text-xs text-charcoal/50">Rules the Contact button on your profile follows.</p>
      </div>
      <div className="space-y-4">
        {toggles.map(([label, desc, key, dflt]) => (
          <div key={key} className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-charcoal">{label}</p>
              <p className="text-xs text-charcoal/55 mt-0.5">{desc}</p>
            </div>
            <Switch on={rules[key] as boolean || (dflt && rules[key] === undefined)} onToggle={() => setRules({ ...rules, [key]: !rules[key] })} />
          </div>
        ))}
        <div className="rounded-lg border border-softline bg-oat/40 p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-charcoal">Auto-reply when I'm away</p>
              <p className="text-xs text-charcoal/55 mt-0.5">Shown to anyone who messages you while it is on.</p>
            </div>
            <Switch on={rules.autoReply} onToggle={() => setRules({ ...rules, autoReply: !rules.autoReply })} />
          </div>
          {rules.autoReply && (
            <textarea value={rules.autoReplyText} onChange={(e) => setRules({ ...rules, autoReplyText: e.target.value })} rows={2} className="mt-3 w-full rounded-md border border-softline px-3 py-2 text-sm resize-none focus-ring" />
          )}
        </div>
      </div>
    </section>
  )
}

function Switch({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={onToggle} className={`shrink-0 relative w-11 h-6 rounded-full transition-colors focus-ring ${on ? 'bg-moss' : 'bg-charcoal/20'}`}>
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-warmwhite shadow transition-transform duration-200 ${on ? 'translate-x-5' : ''}`} />
    </button>
  )
}

function PreviewPane({ ctx, mode, memberContexts, onExit }: { ctx: BrandContext; mode: 'member' | 'public'; memberContexts: unknown[]; onExit: () => void }) {
  const show = (f: VisField<string>) => (mode === 'member' ? f.vis !== 'Private' : f.vis === 'Public') && !!f.value
  const rows: [string, VisField<string>][] = [
    ['One-liner', ctx.oneLiner], ['Story', ctx.story], ['Founded', ctx.founded], ['City', ctx.city], ['Categories', ctx.categories],
    ['Website', ctx.website], ['Instagram', ctx.instagram], ['Best times', ctx.bestTimes], ['Time zone', ctx.timeZone], ['Languages', ctx.languages],
    ['Tone words', ctx.toneWords], ['Current collection', ctx.currentCollection], ['Materials', ctx.materials],
  ]
  return (
    <div className="mt-6 rounded-xl bg-warmwhite border border-softline p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <p className="text-[11px] uppercase tracking-[0.16em] text-clay inline-flex items-center gap-2"><Eye size={13} /> {mode === 'member' ? 'What Council members see' : 'What the public sees'}</p>
        <button onClick={onExit} className="text-[11px] uppercase tracking-[0.12em] text-charcoal/50 hover:text-charcoal transition-colors focus-ring rounded-sm">Back to editing</button>
      </div>
      <div className="mt-5 space-y-4">
        {rows.filter(([, f]) => show(f)).map(([label, f]) => (
          <div key={label}>
            <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/45">{label}</p>
            <p className="mt-0.5 text-sm text-charcoal/80 leading-relaxed">{f.value}</p>
          </div>
        ))}
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/45">Who to contact for what</p>
          <ul className="mt-1 space-y-1">
            {ctx.contactRows.map((r) => (
              <li key={r.id} className="text-sm text-charcoal/80">{r.role} — {r.name}{r.email && ` · ${r.email}`}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/45">Needs and offers</p>
          <p className="mt-0.5 text-sm text-charcoal/80">Needs: {ctx.needs.value || '—'} · Offers: {ctx.offers.value || '—'}</p>
        </div>
        {mode === 'member' && show(ctx.suppliers) && (
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal/45">Suppliers</p>
            <p className="mt-0.5 text-sm text-charcoal/80">{ctx.suppliers.value}</p>
          </div>
        )}
      </div>
    </div>
  )
}
