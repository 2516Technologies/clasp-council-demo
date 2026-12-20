export type Visibility = 'Private' | 'Council' | 'Public'

export type VisField<V> = { value: V; vis: Visibility }

export type ContactRow = { id: string; role: string; name: string; email: string }

export type WhatsNewType = 'New launch' | 'Collaboration' | 'Trunk show' | 'Press feature' | 'Award' | 'Other'

export type WhatsNewEntry = {
  id: string
  title: string
  description: string
  date: string
  type: WhatsNewType
  link?: string
  vis: Visibility
}

export type MarketEntry = {
  id: string
  event: string
  dates: string
  city: string
  location: string
  appointmentsOpen: boolean
  bookingLink?: string
  vis: Visibility
}

export type TrackedLink = {
  id: string
  preset: string
  destination: string
  url: string
  created: string
}

export type WholesaleInquiry = {
  id: string
  member: string
  buyerName: string
  company: string
  email: string
  location: string
  storeType: 'Boutique' | 'Department store' | 'Online retailer' | 'Other'
  interest: string
  message?: string
  date: string
}

export type AcSubmissionType =
  | 'Event'
  | 'Co-hosted pop-up'
  | 'Collaboration'
  | 'Request'
  | 'Group order'
  | 'Talent request'
  | 'Product launch'
  | 'Press release'
  | 'Profile update'

export type AcSubmission = {
  id: string
  type: AcSubmissionType
  headline: string
  description: string
  link?: string
  image?: string
  date: string
  pressList: boolean
  status: 'Draft' | 'Sent'
}

export type SiteRequest = {
  id: string
  brand: string
  category: string
  url?: string
  stuck: string
  timeline: string
  date: string
}

export type GlossaryEntry = { id: string; term: string; definition: string }

export type ContextCard =
  | 'basics'
  | 'contact'
  | 'voice'
  | 'products'
  | 'goals'
  | 'needs'
  | 'operations'
  | 'glossary'
  | 'documents'
  | 'whatsnew'
  | 'market'

export const USED_BY: Record<ContextCard, string> = {
  basics: 'Powers: directory listing, website about page, intro suggestions',
  contact: 'Powers: Contact button, messages, response-time badge',
  voice: 'Powers: Ask your numbers tone, collab proposals',
  products: 'Powers: product matching, collab suggestions, website catalog',
  goals: 'Powers: weekly digest nudges, benchmark commentary',
  needs: 'Powers: People you might meet, talent and request suggestions',
  operations: 'Powers: group-order matching, freight suggestions',
  glossary: 'Powers: Ask your numbers, weekly digest metric definitions',
  documents: 'Powers: press kit, wholesale inquiries',
  whatsnew: 'Powers: Council About tab, Ac newsletter and magazine features',
  market: 'Powers: Council About tab, market week listings shared with Ac',
}

export type BrandContext = {
  member: string
  /* basics */
  oneLiner: VisField<string>
  story: VisField<string>
  founded: VisField<string>
  city: VisField<string>
  categories: VisField<string>
  website: VisField<string>
  instagram: VisField<string>
  logoName: VisField<string>
  /* contact */
  contactName: VisField<string>
  contactRole: VisField<string>
  email: VisField<string>
  phone: VisField<string>
  contactMethod: VisField<'Email' | 'Text' | 'Instagram DM' | 'Call'>
  bestTimes: VisField<string>
  address: VisField<string>
  timeZone: VisField<string>
  languages: VisField<string>
  contactRows: ContactRow[]
  responseTime: 'Same day' | '1 to 2 days' | 'A few days'
  /* voice */
  toneWords: VisField<string>
  wordsUse: VisField<string>
  wordsAvoid: VisField<string>
  exampleLine: VisField<string>
  audience: VisField<string>
  pricePosition: VisField<string>
  /* products */
  currentCollection: VisField<string>
  heroProducts: VisField<string>
  seasonality: VisField<string>
  materials: VisField<string>
  production: VisField<'Made to order' | 'Small batch' | 'Wholesale runs'>
  /* goals */
  goal: VisField<string>
  revenueAmbition: VisField<string>
  priorities: VisField<string>
  /* needs and offers */
  needs: VisField<string>
  offers: VisField<string>
  /* operations */
  tools: VisField<string>
  suppliers: VisField<string>
  leadTimes: VisField<string>
  moqs: VisField<string>
  /* glossary + docs */
  glossary: GlossaryEntry[]
  documents: { id: string; name: string; kind: string; size: string }[]
  anythingElse: VisField<string>
  /* what's new + market week */
  whatsNew: WhatsNewEntry[]
  marketEntries: MarketEntry[]
}

export type ContactRules = {
  allowMessages: boolean
  showEmail: boolean
  showPhone: boolean
  confirmedOnly: boolean
  autoReply: boolean
  autoReplyText: string
}

export type Message = {
  id: string
  from: string
  to: string
  reason: 'Collab' | 'Wholesale' | 'Referral or intro' | 'Question' | 'Other'
  subject: string
  body: string
  metIRL?: string
  date: string
  read: boolean
  thread?: { from: string; text: string; date: string }[]
}

export const VIS_OPTIONS: Visibility[] = ['Private', 'Council', 'Public']

export type MemberContext = {
  context: BrandContext
  rules: ContactRules
  complete: boolean
}

const v = (value: string, vis: Visibility = 'Council'): VisField<string> => ({ value, vis })

function wrenContext(): BrandContext {
  return {
    member: 'm0',
    oneLiner: v('Small-batch leather bags, belts and brass jewelry, made by hand on the Maine coast by a woman-founded studio.', 'Public'),
    story: v('I started Wren & Hollis in 2019 with one bag pattern, a secondhand bench and borrowed tools. Today we make small runs of sixty, from vegetable-tanned leather and solid brass. Nothing sits in a warehouse and nothing is rushed. Every piece is made in our studio by the harbour, by me and a small bench team.', 'Public'),
    founded: v('2019', 'Public'),
    city: v('Portland, ME', 'Public'),
    categories: v('Belts and small leather goods', 'Public'),
    website: v('wrenandhollis.example', 'Public'),
    instagram: v('@wrenandhollis', 'Public'),
    logoName: v('wren-hollis-mark.svg', 'Public'),
    contactName: v('Wren Ashby'),
    contactRole: v('Founder and maker'),
    email: v('hello@wrenandhollis.example'),
    phone: v('+1 (207) 555-0148', 'Private'),
    contactMethod: { value: 'Email', vis: 'Council' },
    bestTimes: v('Tue–Fri, 9am–4pm ET'),
    address: v('14 Rope Walk, Studio 2, Portland, ME', 'Private'),
    timeZone: v('Eastern Time (ET)'),
    languages: v('English'),
    contactRows: [
      { id: 'cr1', role: 'Wholesale inquiries', name: 'Wren Ashby', email: 'wholesale@wrenandhollis.example' },
      { id: 'cr2', role: 'Press', name: 'Hollis Marchetti', email: 'press@wrenandhollis.example' },
      { id: 'cr3', role: 'Collabs and partnerships', name: 'Wren Ashby', email: 'hello@wrenandhollis.example' },
      { id: 'cr4', role: 'Customer service', name: 'Hollis Marchetti', email: 'care@wrenandhollis.example' },
      { id: 'cr5', role: 'Vendors', name: 'Wren Ashby', email: 'sourcing@wrenandhollis.example' },
    ],
    responseTime: 'Same day',
    toneWords: v('Quiet, tactile, unhurried, exact'),
    wordsUse: v('brass, bridle, hide, run, harbour, provenance'),
    wordsAvoid: v('elevated, timeless, must-have, luxe, curated'),
    exampleLine: v('Made twice a year, in runs of sixty, and gone by spring.'),
    audience: v('People who buy one good bag a decade and want to know the maker.'),
    pricePosition: v('Premium but explainable — every dollar maps to material or hand-work.'),
    currentCollection: v('Winter 2026 — "The Long Quiet" (12 pieces)'),
    heroProducts: v('Saddle Leather Tote, Harbor Leather Crossbody, Leather Messenger Bag'),
    seasonality: v('Two batches a year: April (bags and belts) and October (jewelry)'),
    materials: v('Vegetable-tanned leather from a Pennsylvania tannery; solid brass castings; sterling silver.'),
    production: { value: 'Small batch', vis: 'Council' },
    goal: v('Stay small and profitable'),
    revenueAmbition: v('$180k–220k next year', 'Private'),
    priorities: v('1. Grow wholesale to 6 solid accounts. 2. Sell through the winter batch by February. 3. Ship the spring jewelry batch on time.'),
    needs: v('Photography, Fulfillment, Wholesale intros'),
    offers: v('Introductions, Sourcing tips, Studio space'),
    tools: v('Shopify, Stripe, Instagram, Klaviyo'),
    suppliers: v('Coastal Tannery (leather), Foundry Nine (brass castings), Greyfield Silver (sterling)', 'Private'),
    leadTimes: v('4–6 weeks made to order; batches ship in 2 weeks'),
    moqs: v('No MOQ retail; wholesale minimum $1,500'),
    glossary: [
      { id: 'g1', term: 'Repeat buyer', definition: '2 or more orders in 12 months' },
      { id: 'g2', term: 'Wholesale', definition: 'orders of 6+ units' },
      { id: 'g3', term: 'VIP', definition: '$500+ lifetime' },
      { id: 'g4', term: 'Batch', definition: 'limited release under 8 weeks' },
    ],
    documents: [
      { id: 'd1', name: 'Winter 2026 line sheet', kind: 'PDF', size: '1.2 MB' },
      { id: 'd2', name: 'Spring lookbook', kind: 'PDF', size: '8.4 MB' },
      { id: 'd3', name: 'Brand guidelines v3', kind: 'PDF', size: '3.1 MB' },
    ],
    anythingElse: v('The studio is above a chandlery — knock twice, the bench is loud. Happy to host small member meetups in Portland.'),
    whatsNew: [
      { id: 'wn1', title: 'Winter 2026 — “The Long Quiet” is live', description: 'Twelve leather and brass pieces, made in runs of sixty. The tote sold through half its run in the first week.', date: 'Nov 18', type: 'New launch', link: 'wrenandhollis.example/long-quiet', vis: 'Public' },
      { id: 'wn2', title: 'Pop-up corner with Aster & Anvil', description: 'Selling together at the December market — jewelry by the fitting mirror, bags on the rail.', date: 'Nov 22', type: 'Collaboration', link: '', vis: 'Council' },
      { id: 'wn3', title: 'Featured in Ac Magazine’s maker issue', description: 'A four-page spread on small-batch leather goods and the Maine coast studio.', date: 'Nov 25', type: 'Press feature', link: 'acmagazine.example/wren-hollis', vis: 'Public' },
    ],
    marketEntries: [
      { id: 'mk1', event: 'NY Now Winter Market', dates: 'Feb 1–4', city: 'New York, NY', location: 'Javits Center, booth 2814', appointmentsOpen: true, bookingLink: 'wrenandhollis.example/appointments', vis: 'Council' },
      { id: 'mk2', event: 'Portland Trunk Show', dates: 'Dec 19–20', city: 'Portland, ME', location: 'The Gable Arcade, stall 6', appointmentsOpen: false, vis: 'Public' },
    ],
  }
}

export const WREN_RULES: ContactRules = {
  allowMessages: true,
  showEmail: false,
  showPhone: false,
  confirmedOnly: false,
  autoReply: false,
  autoReplyText: 'Away in the studio until Monday — I work the bench Tuesdays to Fridays and reply between pieces.',
}

export function partialContext(member: string, brand: string, category: string, city: string): BrandContext {
  return {
    member,
    oneLiner: v(partialLine(brand, category)),
    story: v(`${brand} joined the Council this year. ${category} made slowly in ${city.split(',')[0]}.`),
    founded: v(String(2014 + (brand.length % 9))),
    city: v(city, 'Public'),
    categories: v(category, 'Public'),
    website: v(''),
    instagram: v(''),
    logoName: v(''),
    contactName: v(''),
    contactRole: v(''),
    email: v(`hello@${brand.toLowerCase().replace(/[^a-z]+/g, '')}.example`),
    phone: v(''),
    contactMethod: { value: 'Email', vis: 'Council' },
    bestTimes: v('Weekday mornings'),
    address: v('', 'Private'),
    timeZone: v(city.includes('UK') || city.includes('Northampton') ? 'GMT' : 'Eastern Time (ET)'),
    languages: v('English'),
    contactRows: [{ id: `cr-${member}`, role: 'General inquiries', name: brand, email: `hello@${brand.toLowerCase().replace(/[^a-z]+/g, '')}.example` }],
    responseTime: 'A few days',
    toneWords: v('Honest, practical'),
    wordsUse: v(''),
    wordsAvoid: v(''),
    exampleLine: v(''),
    audience: v(''),
    pricePosition: v(''),
    currentCollection: v(''),
    heroProducts: v(''),
    seasonality: v(''),
    materials: v(''),
    production: { value: 'Small batch', vis: 'Council' },
    goal: v(''),
    revenueAmbition: v('', 'Private'),
    priorities: v(''),
    needs: v(partialNeeds(member)),
    offers: v(partialOffers(member)),
    tools: v('Instagram'),
    suppliers: v('', 'Private'),
    leadTimes: v(''),
    moqs: v(''),
    glossary: [{ id: `g-${member}`, term: 'Wholesale', definition: 'orders of 6+ units' }],
    documents: [],
    anythingElse: v(''),
    whatsNew: [],
    marketEntries: [],
  }
}

function partialLine(brand: string, category: string): string {
  const map: Record<string, string> = {
    'Fern & Fable': 'Rescue-wool handwarmers, slouch hats and mittens, knit one flock at a time.',
    'Tannery Row': 'Vegetable-tanned leather that outlives its owner.',
    Molde: 'Stitched sailing shoes with a forever resole.',
    'Loom & Ledger': 'Naturally dyed throws on wooden looms in Oaxaca.',
    'Hearth & Hollow': 'Undyed alpaca blankets heavy enough to mean it.',
    'Aster & Anvil': 'Recycled silver, lost-wax cast, small batches.',
    'Driftline Goods': 'Waxed canvas for saltwater people.',
    'Kindred Cotton': 'One-of-one quilts from deadstock shirting.',
    'Bramble & Co': 'Hand-welted walkers in quiet colors.',
    'Lantern Knit': 'Micro-mill knits, three blocks from the studio.',
    'Field & Iron': 'Iron and brass jewelry, forged in small batches.',
    'Saltmarsh Slippers': 'Felted-wool house shoes from mill ends.',
  }
  return map[brand] ?? `${category}, made slowly.`
}

function partialNeeds(member: string): string {
  const map: Record<string, string> = {
    m1: 'Photography, Styling',
    m2: 'Wholesale intros',
    m3: 'Fulfillment',
    m4: 'Photography, Legal',
    m5: 'Photography',
    m6: 'Wholesale intros, Data help',
    m7: 'Legal, Pattern making',
    m8: 'Fulfillment, Wholesale intros',
    m9: 'Photography, Introductions',
    m10: 'Data help',
    m11: 'Styling, Wholesale intros',
    m12: 'Pattern making',
  }
  return map[member] ?? ''
}

function partialOffers(member: string): string {
  const map: Record<string, string> = {
    m1: 'Sourcing tips',
    m2: 'Sourcing tips, Introductions',
    m3: 'Introductions',
    m4: 'Sourcing tips',
    m5: 'Studio space',
    m6: 'Introductions, Sourcing tips',
    m7: 'Studio space',
    m8: 'Data help',
    m9: 'Introductions',
    m10: 'Photography intros, Sourcing tips',
    m11: 'Sourcing tips',
    m12: 'Sourcing tips',
  }
  return map[member] ?? ''
}

export const WREN_CONTEXT: MemberContext = { context: wrenContext(), rules: WREN_RULES, complete: true }

export const SEEDED_MEMBER_CONTEXT: MemberContext[] = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'm12'].map((id) => {
  const m = { m1: ['Fern & Fable', 'Knit accessories', 'Hudson, NY'], m2: ['Tannery Row', 'Accessories', 'Portland, OR'], m3: ['Molde', 'Footwear', 'Minneapolis, MN'], m4: ['Loom & Ledger', 'Home textiles', 'Oaxaca, MX'], m5: ['Hearth & Hollow', 'Knit accessories', 'Asheville, NC'], m6: ['Aster & Anvil', 'Jewelry', 'Santa Fe, NM'], m7: ['Driftline Goods', 'Accessories', 'Santa Cruz, CA'], m8: ['Kindred Cotton', 'Home textiles', 'Marfa, TX'], m9: ['Bramble & Co', 'Footwear', 'Northampton, UK'], m10: ['Lantern Knit', 'Knit accessories', 'Portland, ME'], m11: ['Field & Iron', 'Jewelry', 'Chicago, IL'], m12: ['Saltmarsh Slippers', 'Footwear', 'Halifax, NS'] }[id] as [string, string, string]
  return { context: partialContext(id, m[0], m[1], m[2]), rules: { ...WREN_RULES, showEmail: id === 'm10' || id === 'm2', confirmedOnly: id === 'm6', autoReply: id === 'm4', autoReplyText: 'At the loom all week — replies on weekends.' }, complete: false }
})

export const SEEDED_MESSAGES: Message[] = [
  { id: 'msg1', from: 'm10', to: 'm0', reason: 'Collab', subject: 'Complete-the-carry bundle — in?', body: 'We would love to do the winter bundle with you and Tannery Row. The tote, a knit beanie, leather gloves — shot together, sold together. Can we talk timing?', date: 'Nov 24', read: false, thread: [{ from: 'm0', text: 'Interested! What did you imagine for the split?', date: 'Nov 24' }] },
  { id: 'msg2', from: 'm2', to: 'm0', reason: 'Wholesale', subject: 'Belt and glove pairing for your stockists', body: 'Your stockists keep asking about gloves and belts. We could put together a paired wholesale offer for your autumn accounts.', date: 'Nov 22', read: false },
  { id: 'msg3', from: 'm6', to: 'm0', reason: 'Referral or intro', subject: 'Intro to the caster we both use', body: 'Heard you are looking at recycled silver for hardware. Our caster takes small batches — happy to introduce you.', date: 'Nov 20', read: false },
  { id: 'msg4', from: 'm4', to: 'm0', reason: 'Question', subject: 'Canvas weight for humid climates?', body: 'Your canvas tote lining — does it hold shape in humidity? We are planning throws for Gulf Coast porches and want your honest take.', date: 'Nov 18', read: true, thread: [{ from: 'm0', text: 'It does — the cotton canvas softens but keeps its weave. Ask for the washed finish.', date: 'Nov 18' }] },
  { id: 'msg5', from: 'm12', to: 'm0', reason: 'Other', subject: 'Box of leather offcuts, yours if you want them', body: 'We ended a slipper run with two boxes of soft suede offcuts in oat and charcoal. Good lining weight for wallets. Yours before we pass them to Purl & Pointer.', date: 'Nov 15', read: true },
  { id: 'msg6', from: 'm14', to: 'm0', reason: 'Referral or intro', subject: 'Met IRL at the sourcing walk', body: 'Good to walk the tanneries with you last month. Let us keep the materials conversations going — coffee in Brunswick soon?', date: 'Nov 12', read: true },
]

export const SEEDED_SENT: Message[] = [
  { id: 'sent1', from: 'm0', to: 'm10', reason: 'Collab', subject: 'Re: Complete-the-carry bundle — in?', body: 'We are in. Let us sketch the split and the shoot day — the tote photographs best in low coastal light.', date: 'Nov 25', read: true },
  { id: 'sent2', from: 'm0', to: 'm1', reason: 'Referral or intro', subject: 'Our pattern maker, shared', body: "Sending Marguerite's details — she drafted our crossbody pattern and reads a bag shape better than anyone we have worked with.", date: 'Nov 21', read: true },
  { id: 'sent3', from: 'm0', to: 'm5', reason: 'Question', subject: 'Alpaca shed test', body: 'Before we recommend your blankets to our jewelry customers — how much does the boucle shed in month one?', date: 'Nov 17', read: true },
  { id: 'sent4', from: 'm0', to: 'm2', reason: 'Wholesale', subject: 'Paired offer — yes, let us', body: 'A paired offer for our autumn accounts sounds right. Can you hold quantities until the January reorder?', date: 'Nov 12', read: true },
]
