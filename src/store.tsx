import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { PRODUCTS, SEED_CONTACTS, SEED_ORDERS, contactTypeForInquiry, pipelineForType } from '@/data/seed'
import { MEMBER_CRM_CONTACTS } from '@/data/memberContacts'
import { PIPELINE_STAGES } from '@/data/types'
import type { CartLine, Contact, ContactType, Order, Source } from '@/data/types'
import type { Collab, CollectiveRequest, GroupOrder, Relationship, RelTag } from '@/collective/data'
import { COLLABS, GROUP_ORDERS, MEMBERS, RELATIONSHIPS, REQUESTS } from '@/collective/data'
import { SEED_CONSENT, type ConsentRow } from '@/council/staff'
import type { BrandContext, ContactRules, GlossaryEntry, MemberContext, Message, MarketEntry, TrackedLink, WhatsNewEntry, WholesaleInquiry, AcSubmission, SiteRequest } from '@/data/context'
import { SEEDED_MESSAGES, SEEDED_MEMBER_CONTEXT, SEEDED_SENT, WREN_CONTEXT } from '@/data/context'
import type { SettingId } from '@/collective/Privacy'
import { DEFAULTS } from '@/collective/Privacy'

type DemoOrder = { id: string; items: { name: string; qty: number; price: number }[]; total: number; date: string }

export type CouncilSubmission = { id: string; from: string; type: 'Press feature' | 'Event idea' | 'Magazine pitch'; title: string; description: string; status: 'Pending' | 'Approved' | 'Changes requested' | 'Declined' }

const SEED_COUNCIL_SUBMISSIONS: CouncilSubmission[] = [
  { id: 'cs1', from: 'Fern & Fable', type: 'Press feature', title: 'A slower way to carry', description: 'A feature idea about small-batch leather work and the makers behind it.', status: 'Pending' },
  { id: 'cs2', from: 'Fern & Fable', type: 'Event idea', title: 'Winter materials roundtable', description: 'A member session about sourcing wool, leather and hardware in small lots.', status: 'Pending' },
  { id: 'cs3', from: 'Aster & Anvil', type: 'Magazine pitch', title: 'The return of hand-finished brass', description: 'A short pitch for the next Accessories Council magazine issue.', status: 'Approved' },
]

export type CouncilThreadMessage = { id: string; from: string; body: string; time: string }

export type CouncilThread = { id: string; from: string; subject: string; type: 'Ask the Council' | 'Direct message'; date: string; read: boolean; taggedWith: string[]; messages: CouncilThreadMessage[] }

const SEED_COUNCIL_THREADS: CouncilThread[] = [
  { id: 'ct1', from: 'Fern & Fable', subject: 'Intro to department store buyers?', type: 'Ask the Council', date: 'Dec 18', read: false, taggedWith: ['s2'], messages: [
    { id: 'ct1m1', from: 'June Fernsby, Fern & Fable', body: 'We are ready for wholesale but have no idea who to pitch at the big department stores. Could the Council introduce us to buyers who take small-batch knit accessories?', time: '9:12 AM' },
    { id: 'ct1m2', from: 'Karen Giberson, Accessories Council', body: 'Happy to help. Our buyer mixer in February is the best first step, and I can also send a warm note to two contacts who watch the knit category. Expect a follow up early January.', time: '11:40 AM' },
    { id: 'ct1m3', from: 'June Fernsby, Fern & Fable', body: 'That would mean a lot. We will register for the mixer today and can send line sheets ahead of the note.', time: '1:05 PM' },
  ] },
  { id: 'ct2', from: 'Aster & Anvil', subject: 'Getting featured in Ac Magazine', type: 'Ask the Council', date: 'Dec 18', read: false, taggedWith: ['s5'], messages: [
    { id: 'ct2m1', from: 'Paloma Anvil, Aster & Anvil', body: 'We loved the last issue. What is the best way to be considered for a maker feature in Ac Magazine? We have a new recycled-silver collection landing in March.', time: '8:02 AM' },
    { id: 'ct2m2', from: 'Karen Giberson, Accessories Council', body: 'Pitch the March issue by January 15 through the member press form, and include three finished-piece photos. I will flag it to the editor as well.', time: '10:26 AM' },
  ] },
  { id: 'ct3', from: 'Molde', subject: 'Dallas Atelier question', type: 'Direct message', date: 'Dec 17', read: false, taggedWith: ['s3'], messages: [
    { id: 'ct3m1', from: 'Anders Molde, Molde', body: 'Is the Dallas Atelier workshop open to associate members, or brand members only? Two of our stitching team would like to attend the resoling session.', time: '2:18 PM' },
    { id: 'ct3m2', from: 'Karen Giberson, Accessories Council', body: 'Associate members are welcome as guests of a brand member. Register your team under your brand and note the two attendees in the comments.', time: '3:44 PM' },
  ] },
  { id: 'ct4', from: 'Saltmarsh Slippers', subject: 'Group shipping rates for the holidays', type: 'Direct message', date: 'Dec 16', read: false, taggedWith: ['s3', 's4'], messages: [
    { id: 'ct4m1', from: 'Maren Saltmarsh, Saltmarsh Slippers', body: 'Several of us in the Maritimes and New England would like to pool our holiday freight. Could the Council connect us with the logistics partner other members use?', time: '9:55 AM' },
    { id: 'ct4m2', from: 'Karen Giberson, Accessories Council', body: 'Yes, Slowboat Logistics runs the member pallet share. I will introduce you by email today, and the winter pallet board opens Monday.', time: '12:31 PM' },
    { id: 'ct4m3', from: 'Maren Saltmarsh, Saltmarsh Slippers', body: 'Wonderful. We could contribute two pallets from Halifax if the rates work out.', time: '1:12 PM' },
  ] },
  { id: 'ct5', from: 'Gull & Gasket', subject: 'Directory listing problem', type: 'Ask the Council', date: 'Dec 15', read: true, taggedWith: ['s4'], messages: [
    { id: 'ct5m1', from: 'Cormick Gull, Gull & Gasket', body: 'Our Directory listing still shows our old Gloucester phone number even after we updated it. Can someone on the staff side take a look?', time: '4:40 PM' },
    { id: 'ct5m2', from: 'Karen Giberson, Accessories Council', body: 'That was a stale sync on our end. It is fixed now, and your new number shows everywhere. Thank you for flagging it.', time: '5:22 PM' },
  ] },
  { id: 'ct6', from: 'Loom & Ledger', subject: 'Trade show booth share for spring', type: 'Direct message', date: 'Dec 12', read: true, taggedWith: [], messages: [
    { id: 'ct6m1', from: 'Lucia Vega, Loom & Ledger', body: 'Would the Council help match members who want to share a booth at the spring trade shows? We could split a corner stand with one or two accessories brands.', time: '10:05 AM' },
    { id: 'ct6m2', from: 'Karen Giberson, Accessories Council', body: 'Great idea. I will post it in the Council bulletin and connect you with two brands that asked about the same shows.', time: '2:47 PM' },
  ] },
]

export type DigestLine = { id: string; text: string }

type Store = {
  orders: Order[]
  demoOrders: DemoOrder[]
  contacts: Contact[]
  cart: CartLine[]
  addToCart: (productId: string) => void
  setQty: (productId: string, qty: number) => void
  clearCart: () => void
  placeDemoOrder: (name: string, email: string) => DemoOrder
  addContactFromForm: (lead: { name: string; email: string; inquiryType: string; message: string }) => void
  moveCard: (contactId: string, stageIndex: number) => void
  addNote: (contactId: string, text: string) => void
  setNextStep: (contactId: string, text: string, due: string) => void
  completeNextStep: (contactId: string) => void
  // Collective
  groupOrders: GroupOrder[]
  joinGroupOrder: (id: string, qty: number) => void
  requests: CollectiveRequest[]
  addRequest: (r: Omit<CollectiveRequest, 'id' | 'replies' | 'status' | 'date' | 'brand'> & { anonymous: boolean }) => void
  addReply: (reqId: string, text: string) => void
  addRecommendation: (reqId: string, rec: { name: string; what: string; contact: string; why: string }) => void
  markHelpful: (reqId: string, replyId: string, kind: 'helpful' | 'used') => void
  markFilled: (reqId: string) => void
  collabs: Collab[]
  respondCollab: (id: string, accept: boolean) => void
  addCollab: (c: { title: string; brands: string[]; split: string; note: string }) => void
  digestLines: DigestLine[]
  todayItems: string[]
  pushToday: (text: string) => void
  pushDigest: (text: string) => void
  clearToday: () => void
  relationships: Relationship[]
  connect: (memberId: string, tags: RelTag[], where: string, note: string) => void
  respondRelationship: (id: string, accept: boolean) => void
  removeRelationship: (id: string) => void
  myContext: MemberContext
  memberContexts: MemberContext[]
  saveContext: (ctx: BrandContext) => void
  saveRules: (rules: ContactRules) => void
  addGlossaryEntry: (term: string, definition: string) => void
  messages: Message[]
  sentMessages: Message[]
  sendMessage: (m: Omit<Message, 'id' | 'date' | 'read' | 'thread'>) => void
  replyMessage: (id: string, text: string) => void
  markRead: (id: string) => void
  settings: Record<SettingId, boolean>
  setSetting: (id: SettingId, on: boolean) => void
  saveWhatsNew: (entries: WhatsNewEntry[]) => void
  saveMarketEntries: (entries: MarketEntry[]) => void
  trackedLinks: TrackedLink[]
  addTrackedLink: (l: Omit<TrackedLink, 'id' | 'created'>) => TrackedLink
  wholesaleInquiries: WholesaleInquiry[]
  addWholesaleInquiry: (inq: Omit<WholesaleInquiry, 'id' | 'date'>) => void
  siteRequests: SiteRequest[]
  addSiteRequest: (r: Omit<SiteRequest, 'id' | 'date'>) => void
  updateContact: (contactId: string, patch: Partial<Contact>) => void
  bulkUpdateContacts: (ids: string[], patch: Partial<Contact>) => void
  acSubmissions: AcSubmission[]
  addAcSubmission: (s: Omit<AcSubmission, 'id'>) => string
  markSubmissionSent: (id: string) => void
  memberImages: Record<string, string>
  setMemberImage: (memberId: string, dataUrl: string | null) => void
  councilSubmissions: CouncilSubmission[]
  addCouncilSubmission: (submission: Omit<CouncilSubmission, 'id' | 'status'>) => void
  reviewCouncilSubmission: (id: string, status: CouncilSubmission['status']) => void
  councilThreads: CouncilThread[]
  consentLog: ConsentRow[]
  withdrawConsent: (id: string) => void
  markCouncilRead: (id: string) => void
  replyCouncilThread: (id: string, body: string) => void
  directoryPreset: string | null
  applyDirectoryPreset: (p: string | null) => void
  resetDemo: () => void
}

const Ctx = createContext<Store | null>(null)
const today = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [orders] = useState<Order[]>(SEED_ORDERS)
  const [demoOrders, setDemoOrders] = useState<DemoOrder[]>([])
  const [contacts, setContacts] = useState<Contact[]>(MEMBER_CRM_CONTACTS)
  const [cart, setCart] = useState<CartLine[]>([])
  const [groupOrders, setGroupOrders] = useState<GroupOrder[]>(GROUP_ORDERS)
  const [requests, setRequests] = useState<CollectiveRequest[]>(REQUESTS)
  const [collabs, setCollabs] = useState<Collab[]>(COLLABS)
  const [digestLines, setDigestLines] = useState<DigestLine[]>([])
  const [todayItems, setTodayItems] = useState<string[]>([])
  const [settings, setSettings] = useState<Record<SettingId, boolean>>(DEFAULTS)
  const [trackedLinks, setTrackedLinks] = useState<TrackedLink[]>([])
  const [wholesaleInquiries, setWholesaleInquiries] = useState<WholesaleInquiry[]>([])
  const [siteRequests, setSiteRequests] = useState<SiteRequest[]>([])
  const [acSubmissions, setAcSubmissions] = useState<AcSubmission[]>([])
  const [memberImages, setMemberImages] = useState<Record<string, string>>({})
  const [councilSubmissions, setCouncilSubmissions] = useState<CouncilSubmission[]>(SEED_COUNCIL_SUBMISSIONS)
  const [councilThreads, setCouncilThreads] = useState<CouncilThread[]>(SEED_COUNCIL_THREADS)
  const [directoryPreset, setDirectoryPreset] = useState<string | null>(null)
  const [consentLog, setConsentLog] = useState<ConsentRow[]>(SEED_CONSENT)

  const setSetting = useCallback((id: SettingId, on: boolean) => {
    setSettings((s) => ({ ...s, [id]: on }))
  }, [])

  const setMemberImage = useCallback((memberId: string, dataUrl: string | null) => {
    setMemberImages((m) => {
      const next = { ...m }
      if (dataUrl) next[memberId] = dataUrl
      else delete next[memberId]
      return next
    })
  }, [])

  const pushDigest = useCallback((text: string) => {
    setDigestLines((d) => [{ id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text }, ...d])
  }, [])

  const pushToday = useCallback((text: string) => {
    setTodayItems((t) => (t.includes(text) ? t : [text, ...t]))
  }, [])

  const clearToday = useCallback(() => setTodayItems([]), [])

  const memberBrand = useCallback((id: string) => {
    const m = MEMBERS.find((x) => x.id === id)
    return m ? m.brand : 'a member'
  }, [])

  const addToCart = useCallback((productId: string) => {
    setCart((c) => {
      const found = c.find((l) => l.productId === productId)
      if (found) return c.map((l) => (l.productId === productId ? { ...l, qty: l.qty + 1 } : l))
      return [...c, { productId, qty: 1 }]
    })
  }, [])

  const setQty = useCallback((productId: string, qty: number) => {
    setCart((c) => (qty <= 0 ? c.filter((l) => l.productId !== productId) : c.map((l) => (l.productId === productId ? { ...l, qty } : l))))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const placeDemoOrder = useCallback((name: string, email: string) => {
    const items = cart.map((l) => {
      const p = PRODUCTS.find((pr) => pr.id === l.productId)!
      return { name: p.name, qty: l.qty, price: p.price }
    })
    const total = items.reduce((s, i) => s + i.price * i.qty, 0)
    const order: DemoOrder = { id: `demo-${Date.now()}`, items, total, date: today() }
    setDemoOrders((o) => [...o, order])
    setCart([])

    // Create or update the Retail contact + timeline
    setContacts((cs) => {
      const idx = cs.findIndex((c) => c.email.toLowerCase() === email.toLowerCase() || c.name.toLowerCase() === name.toLowerCase())
      const summary = items.map((i) => `${i.name} × ${i.qty}`).join(', ')
      if (idx >= 0) {
        const c = cs[idx]
        const updated: Contact = {
          ...c,
          status: 'Customer',
          value: c.value + total,
          lastContact: order.date,
          retail: c.retail ? { ...c.retail, orders: [`${summary} — ${order.date}`, ...c.retail.orders] } : { orders: [`${summary} — ${order.date}`], favorite: '—', fit: '—', birthday: '—', source: 'Website' as Source },
          timeline: [{ kind: 'order', date: order.date, text: summary, amount: total }, ...c.timeline],
        }
        return [updated, ...cs.filter((_, i) => i !== idx)]
      }
      const fresh: Contact = {
        id: `c-${Date.now()}`,
        name,
        company: '—',
        email,
        type: 'Retail',
        status: 'Customer',
        lastContact: order.date,
        value: total,
        notes: [{ date: order.date, text: `Placed a demo order on the website. Email: ${email}` }],
        timeline: [{ kind: 'order', date: order.date, text: summary, amount: total }],
        retail: { orders: [`${summary} — ${order.date}`], favorite: '—', fit: '—', birthday: '—', source: 'Website' },
      }
      return [fresh, ...cs]
    })
    return order
  }, [cart])

  const addContactFromForm = useCallback((lead: { name: string; email: string; inquiryType: string; message: string }) => {
    const type: ContactType = contactTypeForInquiry(lead.inquiryType)
    const pid = pipelineForType(type)
    setContacts((cs) => {
      const fresh: Contact = {
        id: `c-${Date.now()}`,
        name: lead.name,
        company: '—',
        email: lead.email,
        type,
        status: 'New',
        lastContact: today(),
        value: 0,
        notes: [{ date: today(), text: `${lead.inquiryType} inquiry via contact form: ${lead.message}` }],
        timeline: [{ kind: 'note', date: today(), text: `${lead.inquiryType} inquiry via contact form: ${lead.message}` }],
        ...(type === 'Retail' ? { retail: { orders: [], favorite: '—', fit: '—', birthday: '—', source: 'Website' as Source } } : {}),
        ...(type === 'Wholesale' ? { wholesale: { city: '—', minimum: 0, terms: '—', season: '—', reorder: '—' } } : {}),
        ...(type === 'Press/Collab' ? { press: { outlet: '—', lastPitch: '—', rights: '—', pressStatus: 'Inbound' } } : {}),
        ...(pid ? { pipeline: { id: pid, stageIndex: 0, entered: new Date().toISOString() } } : {}),
      }
      return [fresh, ...cs]
    })
  }, [])

  const moveCard = useCallback((contactId: string, stageIndex: number) => {
    setContacts((cs) =>
      cs.map((c) => {
        if (c.id !== contactId || !c.pipeline) return c
        if (c.pipeline.stageIndex === stageIndex) return c
        return {
          ...c,
          pipeline: { ...c.pipeline, stageIndex, entered: new Date().toISOString() },
          timeline: [{ kind: 'stage', date: today(), text: `Moved to ${PIPELINE_STAGES[c.pipeline.id][stageIndex]}` }, ...c.timeline],
        }
      })
    )
  }, [])

  const addNote = useCallback((contactId: string, text: string) => {
    setContacts((cs) =>
      cs.map((c) =>
        c.id === contactId
          ? { ...c, lastContact: today(), timeline: [{ kind: 'note' as const, date: today(), text }, ...c.timeline] }
          : c
      )
    )
  }, [])

  const setNextStep = useCallback((contactId: string, text: string, due: string) => {
    setContacts((cs) => cs.map((c) => (c.id === contactId ? { ...c, nextStep: { text, due, done: false } } : c)))
  }, [])

  const completeNextStep = useCallback((contactId: string) => {
    setContacts((cs) =>
      cs.map((c) =>
        c.id === contactId && c.nextStep
          ? {
              ...c,
              nextStep: { ...c.nextStep, done: true },
              timeline: [{ kind: 'note' as const, date: today(), text: `Completed: ${c.nextStep.text}` }, ...c.timeline],
            }
          : c
      )
    )
  }, [])

  // ---------- Collective ----------
  const joinGroupOrder = useCallback((id: string, qty: number) => {
    setGroupOrders((os) =>
      os.map((o) => {
        if (o.id !== id || o.joined) return o
        const remaining = Math.max(0, o.goal - o.committed)
        const text = `You joined the ${o.item.toLowerCase()} order. ${Math.max(0, remaining - qty)} more needed by ${o.deadline}.`
        pushDigest(text)
        pushToday(`Group order: ${o.item} — you committed ${qty} ${o.unit}${qty > 1 ? 's' : ''}`)
        return { ...o, committed: Math.min(o.goal, o.committed + qty), joined: true }
      })
    )
  }, [pushDigest, pushToday])

  const addRequest = useCallback((r: Omit<CollectiveRequest, 'id' | 'replies' | 'status' | 'date' | 'brand'> & { anonymous: boolean }) => {
    const req: CollectiveRequest = {
      id: `r-${Date.now()}`,
      title: r.title,
      type: r.type,
      category: r.category,
      description: r.description,
      budget: r.budget || undefined,
      timeline: r.timeline,
      location: r.location,
      brand: r.anonymous ? 'A member brand' : 'Wren & Hollis',
      anonymous: r.anonymous,
      status: 'Open',
      replies: [],
      date: today(),
    }
    setRequests((rs) => [req, ...rs])
    pushDigest(r.anonymous ? 'Your anonymous request is live in the community feed.' : `Your "${r.title.slice(0, 40)}${r.title.length > 40 ? '…' : ''}" request is live. The photographer request has 3 replies.`)
    pushToday(`New request posted: ${r.title}`)
  }, [pushDigest, pushToday])

  const addReply = useCallback((reqId: string, text: string) => {
    setRequests((rs) =>
      rs.map((r) =>
        r.id === reqId
          ? { ...r, replies: [...r.replies, { id: `rep-${Date.now()}`, from: 'Wren & Hollis', date: today(), text, helpful: 0, used: 0 }] }
          : r
      )
    )
    pushToday(`Reply sent on: ${rs0Title(requests, reqId)}`)
  }, [pushToday, requests])

  const addRecommendation = useCallback((reqId: string, rec: { name: string; what: string; contact: string; why: string }) => {
    setRequests((rs) =>
      rs.map((r) =>
        r.id === reqId
          ? { ...r, status: 'In conversation', replies: [...r.replies, { id: `rep-${Date.now()}`, from: 'Wren & Hollis', date: today(), rec, helpful: 0, used: 0 }] }
          : r
      )
    )
    pushToday(`Recommendation shared: ${rec.name}`)
  }, [pushToday])

  const markHelpful = useCallback((reqId: string, replyId: string, kind: 'helpful' | 'used') => {
    setRequests((rs) =>
      rs.map((r) =>
        r.id !== reqId
          ? r
          : { ...r, replies: r.replies.map((p) => (p.id === replyId ? { ...p, helpful: kind === 'helpful' ? p.helpful + 1 : p.helpful, used: kind === 'used' ? p.used + 1 : p.used } : p)) }
      )
    )
  }, [])

  const markFilled = useCallback((reqId: string) => {
    setRequests((rs) => rs.map((r) => (r.id === reqId ? { ...r, status: 'Filled' } : r)))
    pushDigest(`One of your requests was marked filled. Nice turnaround.`)
  }, [pushDigest])

  const respondCollab = useCallback((id: string, accept: boolean) => {
    setCollabs((cs) =>
      cs.map((c) =>
        c.id === id
          ? { ...c, status: accept ? 'Accepted' : 'Proposed' }
          : c
      )
    )
    if (accept) {
      const c = collabs.find((x) => x.id === id)
      if (c) pushDigest(`You accepted the collab "${c.title.slice(0, 44)}${c.title.length > 44 ? '…' : ''}". It now appears on your website.`)
      pushToday(`Collab accepted: ${c?.title ?? ''}`)
    }
  }, [collabs, pushDigest, pushToday])

  const addCollab = useCallback((c: { title: string; brands: string[]; split: string; note: string }) => {
    setCollabs((cs) => [{ id: `x-${Date.now()}`, ...c, status: 'Proposed' }, ...cs])
    pushDigest(`Your collab proposal "${c.title.slice(0, 40)}${c.title.length > 40 ? '…' : ''}" was sent to ${c.brands.length - 1} ${c.brands.length === 2 ? 'brand' : 'brands'}.`)
    pushToday(`Collab proposed: ${c.title}`)
  }, [pushDigest, pushToday])

  // ---------- Network ----------
  const [relationships, setRelationships] = useState<Relationship[]>(RELATIONSHIPS)

  const connect = useCallback(
    (memberId: string, tags: RelTag[], where: string, note: string) => {
      const brand = memberBrand(memberId)
      pushDigest(`Connection request sent to ${brand}. It shows as pending until they confirm.`)
      pushToday(`Connection request sent: ${brand}`)
      if (!MEMBERS.some((m) => m.id === memberId)) return
      setRelationships((rs) => {
        const idx = rs.findIndex((r) => (r.a === 'm0' && r.b === memberId) || (r.b === 'm0' && r.a === memberId))
        if (idx >= 0) {
          const r = rs[idx]
          const merged: Relationship = {
            ...r,
            tags: Array.from(new Set([...r.tags, ...tags])),
            where: where || r.where,
            note: note || r.note,
            status: r.status === 'Confirmed' ? 'Confirmed' : 'Pending',
            awaiting: r.status === 'Confirmed' ? undefined : 'b',
          }
          return rs.map((x, i) => (i === idx ? merged : x))
        }
        return [...rs, { id: `e-${Date.now()}`, a: 'm0', b: memberId, tags, where: where || undefined, note: note || undefined, status: 'Pending', awaiting: 'b' }]
      })
    },
    [memberBrand, pushDigest, pushToday]
  )

  const respondRelationship = useCallback(
    (id: string, accept: boolean) => {
      let confirmedBrand = ''
      let metIRL = false
      let whereText = ''
      setRelationships((rs) =>
        rs.map((r) => {
          if (r.id !== id) return r
          if (!accept) return { ...r, status: 'Pending' as const, awaiting: undefined }
          confirmedBrand = memberBrand(r.a === 'm0' ? r.b : r.a)
          metIRL = r.tags.includes('Met IRL')
          whereText = r.where ?? ''
          return { ...r, status: 'Confirmed' as const, awaiting: undefined }
        })
      )
      if (!accept || !confirmedBrand) return
      pushDigest(`You and ${confirmedBrand} confirmed a connection${whereText ? ` (${whereText})` : ''}.`)
      pushToday(`Connection confirmed: ${confirmedBrand}`)
      if (metIRL) {
        setContacts((cs) => {
          const idx = cs.findIndex((c) => c.name === confirmedBrand || c.company === confirmedBrand)
          const tl = `Met IRL via the Council${whereText ? ` — ${whereText}` : ''}`
          if (idx >= 0) {
            const c = cs[idx]
            return [
              { ...c, timeline: [{ kind: 'note' as const, date: today(), text: tl }, ...c.timeline] },
              ...cs.filter((_, i) => i !== idx),
            ]
          }
          const fresh: Contact = {
            id: `c-${Date.now()}`,
            name: confirmedBrand,
            company: confirmedBrand,
            email: `hello@${confirmedBrand.toLowerCase().replace(/[^a-z]+/g, '')}.example`,
            type: 'Wholesale',
            status: 'Contacted',
            lastContact: today(),
            value: 0,
            notes: [{ date: today(), text: tl }],
            timeline: [{ kind: 'note', date: today(), text: tl }],
            wholesale: { city: '—', minimum: 0, terms: '—', season: '—', reorder: '—' },
          }
          return [fresh, ...cs]
        })
      }
    },
    [memberBrand, pushDigest, pushToday]
  )

  const removeRelationship = useCallback(
    (id: string) => {
      setRelationships((rs) => {
        const r = rs.find((x) => x.id === id)
        if (r) pushDigest(`Connection with ${memberBrand(r.a === 'm0' ? r.b : r.a)} removed.`)
        return rs.filter((x) => x.id !== id)
      })
    },
    [memberBrand, pushDigest]
  )

  // ---------- Brand context & messages ----------
  const [myContext, setMyContext] = useState<MemberContext>(WREN_CONTEXT)
  const [memberContexts, setMemberContexts] = useState<MemberContext[]>(SEEDED_MEMBER_CONTEXT)
  const [messages, setMessages] = useState<Message[]>(SEEDED_MESSAGES)
  const [sentMessages, setSentMessages] = useState<Message[]>(SEEDED_SENT)

  const saveContext = useCallback(
    (ctx: BrandContext) => {
      setMyContext((c) => ({ ...c, context: ctx }))
      pushDigest('Brand context saved. Your directory listing and suggestions now reflect it.')
    },
    [pushDigest]
  )

  const saveRules = useCallback((rules: ContactRules) => {
    setMyContext((c) => ({ ...c, rules }))
  }, [])

  const addGlossaryEntry = useCallback(
    (term: string, definition: string) => {
      setMyContext((c) => ({ ...c, context: { ...c.context, glossary: [...c.context.glossary, { id: `g-${Date.now()}`, term, definition }] } }))
      pushDigest('Definitions updated. Your dashboard metrics now use this meaning.')
      pushToday(`Glossary updated: ${term}`)
    },
    [pushDigest, pushToday]
  )

  const sendMessage = useCallback(
    (m: Omit<Message, 'id' | 'date' | 'read' | 'thread'>) => {
      const msg: Message = { id: `msg-${Date.now()}`, ...m, date: today(), read: true }
      setSentMessages((s) => [msg, ...s])
      const toBrand = memberBrand(m.to)
      pushDigest(`Message sent to ${toBrand}${m.metIRL ? ' — tagged as met IRL.' : '.'}`)
      pushToday(`Message sent: ${toBrand} — ${m.subject}`)
      if (m.metIRL) {
        setRelationships((rs) => {
          const idx = rs.findIndex((r) => (r.a === 'm0' && r.b === m.to) || (r.b === 'm0' && r.a === m.to))
          if (idx >= 0) return rs.map((r, i) => (i === idx ? { ...r, tags: Array.from(new Set([...r.tags, 'Met IRL' as const])), where: m.metIRL || r.where, status: 'Confirmed' as const, awaiting: undefined } : r))
          return [...rs, { id: `e-${Date.now()}`, a: 'm0', b: m.to, tags: ['Met IRL' as const], where: m.metIRL || undefined, status: 'Confirmed' as const }]
        })
        setContacts((cs) => {
          const idx = cs.findIndex((c) => c.company === toBrand || c.name === toBrand)
          const tl = `Met IRL via the Council${m.metIRL ? ` — ${m.metIRL}` : ''}`
          if (idx >= 0) return [{ ...cs[idx], timeline: [{ kind: 'note' as const, date: today(), text: tl }, ...cs[idx].timeline] }, ...cs.filter((_, i) => i !== idx)]
          const fresh: Contact = {
            id: `c-${Date.now()}`,
            name: toBrand,
            company: toBrand,
            email: `hello@${toBrand.toLowerCase().replace(/[^a-z]+/g, '')}.example`,
            type: 'Wholesale',
            status: 'Contacted',
            lastContact: today(),
            value: 0,
            notes: [{ date: today(), text: tl }],
            timeline: [{ kind: 'note', date: today(), text: tl }],
            wholesale: { city: '—', minimum: 0, terms: '—', season: '—', reorder: '—' },
          }
          return [fresh, ...cs]
        })
      }
    },
    [memberBrand, pushDigest, pushToday]
  )

  const replyMessage = useCallback(
    (id: string, text: string) => {
      setMessages((ms) =>
        ms.map((m) => (m.id === id ? { ...m, thread: [...(m.thread ?? []), { from: 'm0', text, date: today() }] } : m))
      )
      setSentMessages((s) => {
        const orig = messages.find((m) => m.id === id)
        if (!orig) return s
        return [{ id: `msg-r-${Date.now()}`, from: 'm0', to: orig.from, reason: orig.reason, subject: `Re: ${orig.subject}`, body: text, date: today(), read: true }, ...s]
      })
      pushToday(`Reply sent: ${memberBrand(messages.find((m) => m.id === id)?.from ?? '')}`)
    },
    [messages, memberBrand, pushToday]
  )

  const markRead = useCallback((id: string) => {
    setMessages((ms) => ms.map((m) => (m.id === id ? { ...m, read: true } : m)))
  }, [])

  const saveWhatsNew = useCallback((entries: WhatsNewEntry[]) => {
    setMyContext((c) => ({ ...c, context: { ...c.context, whatsNew: entries } }))
  }, [])

  const saveMarketEntries = useCallback((entries: MarketEntry[]) => {
    setMyContext((c) => ({ ...c, context: { ...c.context, marketEntries: entries } }))
  }, [])

  const addTrackedLink = useCallback((l: Omit<TrackedLink, 'id' | 'created'>): TrackedLink => {
    const full: TrackedLink = { id: `tl-${Date.now()}`, created: today(), ...l }
    setTrackedLinks((ls) => [full, ...ls])
    return full
  }, [])

  const addWholesaleInquiry = useCallback(
    (inq: Omit<WholesaleInquiry, 'id' | 'date'>) => {
      const date = today()
      setWholesaleInquiries((w) => [...w, { id: `wi-${Date.now()}`, date, ...inq }])
      const type: ContactType = 'Wholesale'
      setContacts((cs) => {
        const fresh: Contact = {
          id: `c-${Date.now()}`,
          name: inq.buyerName,
          company: inq.company,
          email: inq.email,
          type,
          status: 'New',
          lastContact: date,
          value: 0,
          notes: [{ date, text: `Wholesale inquiry via the Directory — ${inq.storeType} in ${inq.location}. Interested in: ${inq.interest}` }],
          timeline: [{ kind: 'note', date, text: `Wholesale inquiry via the Directory — ${inq.storeType} in ${inq.location}. Interested in: ${inq.interest}` }],
          wholesale: { city: inq.location, minimum: 0, terms: '—', season: '—', reorder: '—' },
          pipeline: { id: 'wholesale', stageIndex: 0, entered: new Date().toISOString() },
        }
        return [fresh, ...cs]
      })
      pushDigest(`New wholesale inquiry from ${inq.company} via the directory.`)
      pushToday(`Wholesale inquiry: ${inq.company} — ${inq.buyerName}`)
    },
    [pushDigest, pushToday]
  )

  const addSiteRequest = useCallback((r: Omit<SiteRequest, 'id' | 'date'>) => {
    setSiteRequests((rs) => [{ id: `sr-${Date.now()}`, date: today(), ...r }, ...rs])
    pushDigest(`Site request received from ${r.brand} — the Clasp team will follow up.`)
    pushToday(`Site request: ${r.brand}`)
  }, [pushDigest, pushToday])

  const updateContact = useCallback((contactId: string, patch: Partial<Contact>) => {
    setContacts((cs) => cs.map((c) => (c.id === contactId ? { ...c, ...patch } : c)))
  }, [])

  const bulkUpdateContacts = useCallback((ids: string[], patch: Partial<Contact>) => {
    setContacts((cs) => cs.map((c) => (ids.includes(c.id) ? { ...c, ...patch } : c)))
  }, [])

  const addAcSubmission = useCallback((s: Omit<AcSubmission, 'id'>): string => {
    const id = `cs-${Date.now()}`
    setAcSubmissions((ss) => [{ id, ...s }, ...ss])
    return id
  }, [])

  const markSubmissionSent = useCallback((id: string) => {
    setAcSubmissions((ss) => ss.map((s) => (s.id === id ? { ...s, status: 'Sent' as const } : s)))
    pushDigest('Your submission was opened in your email app. The Council editors see it in the next roundup.')
  }, [pushDigest])

  const addCouncilSubmission = useCallback((submission: Omit<CouncilSubmission, 'id' | 'status'>) => {
    setCouncilSubmissions((ss) => [{ ...submission, id: `council-${Date.now()}`, status: 'Pending' }, ...ss])
  }, [])

  const reviewCouncilSubmission = useCallback((id: string, status: CouncilSubmission['status']) => {
    setCouncilSubmissions((ss) => ss.map((s) => (s.id === id ? { ...s, status } : s)))
  }, [])

  const markCouncilRead = useCallback((id: string) => {
    setCouncilThreads((ts) => ts.map((t) => (t.id === id ? { ...t, read: true } : t)))
  }, [])

  const replyCouncilThread = useCallback((id: string, body: string) => {
    setCouncilThreads((ts) =>
      ts.map((t) =>
        t.id === id
          ? {
              ...t,
              read: true,
              messages: [...t.messages, { id: `${id}r${t.messages.length + 1}`, from: 'Karen Giberson, Accessories Council', body, time: 'Just now' }],
            }
          : t
      )
    )
  }, [])

  const applyDirectoryPreset = useCallback((p: string | null) => setDirectoryPreset(p), [])

  const withdrawConsent = useCallback((id: string) => {
    setConsentLog((log) => log.map((c) => (c.id === id ? { ...c, status: 'Withdrawn' as const } : c)))
  }, [])

  const resetDemo = useCallback(() => {
    setDemoOrders([])
    setContacts(MEMBER_CRM_CONTACTS)
    setCart([])
    setGroupOrders(GROUP_ORDERS)
    setRequests(REQUESTS)
    setCollabs(COLLABS)
    setDigestLines([])
    setTodayItems([])
    setSettings(DEFAULTS)
    setTrackedLinks([])
    setWholesaleInquiries([])
    setSiteRequests([])
    setAcSubmissions([])
    setMemberImages({})
    setCouncilSubmissions(SEED_COUNCIL_SUBMISSIONS)
    setCouncilThreads(SEED_COUNCIL_THREADS)
    setConsentLog(SEED_CONSENT)
    setDirectoryPreset(null)
    setRelationships(RELATIONSHIPS)
    setMyContext(WREN_CONTEXT)
    setMemberContexts(SEEDED_MEMBER_CONTEXT)
    setMessages(SEEDED_MESSAGES)
    setSentMessages(SEEDED_SENT)
  }, [])

  const value = useMemo(
    () => ({
      orders, demoOrders, contacts, cart, addToCart, setQty, clearCart, placeDemoOrder, addContactFromForm, moveCard, addNote, setNextStep, completeNextStep,
      groupOrders, joinGroupOrder, requests, addRequest, addReply, addRecommendation, markHelpful, markFilled, collabs, respondCollab, addCollab,
      digestLines, todayItems, pushToday, pushDigest, clearToday, relationships, connect, respondRelationship, removeRelationship,
      myContext, memberContexts, saveContext, saveRules, addGlossaryEntry, messages, sentMessages, sendMessage, replyMessage, markRead, settings, setSetting,
      memberImages, setMemberImage,
      saveWhatsNew, saveMarketEntries, trackedLinks, addTrackedLink, wholesaleInquiries, addWholesaleInquiry,
      siteRequests, addSiteRequest, acSubmissions, addAcSubmission, markSubmissionSent, updateContact, bulkUpdateContacts,
      councilSubmissions, addCouncilSubmission, reviewCouncilSubmission, councilThreads, markCouncilRead, replyCouncilThread, directoryPreset, applyDirectoryPreset, consentLog, withdrawConsent, resetDemo,
    }),
    [orders, demoOrders, contacts, cart, addToCart, setQty, clearCart, placeDemoOrder, addContactFromForm, moveCard, addNote, setNextStep, completeNextStep,
      groupOrders, joinGroupOrder, requests, addRequest, addReply, addRecommendation, markHelpful, markFilled, collabs, respondCollab, addCollab,
      digestLines, todayItems, pushToday, pushDigest, clearToday, relationships, connect, respondRelationship, removeRelationship,
      myContext, memberContexts, saveContext, saveRules, addGlossaryEntry, messages, sentMessages, sendMessage, replyMessage, markRead, settings, setSetting,
      memberImages, setMemberImage,
      saveWhatsNew, saveMarketEntries, trackedLinks, addTrackedLink, wholesaleInquiries, addWholesaleInquiry,
      siteRequests, addSiteRequest, acSubmissions, addAcSubmission, markSubmissionSent, updateContact, bulkUpdateContacts,
      councilSubmissions, addCouncilSubmission, reviewCouncilSubmission, consentLog, withdrawConsent, resetDemo]
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

function rs0Title(rs: CollectiveRequest[], id: string): string {
  return rs.find((r) => r.id === id)?.title ?? 'a request'
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore must be used within StoreProvider')
  return v
}
