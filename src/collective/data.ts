import type { ContactType } from '@/data/types'

export type CollectiveTab = 'directory' | 'network' | 'ask' | 'orders' | 'collabs' | 'events' | 'submissions' | 'benchmarks' | 'messages' | 'privacy'

export type Member = {
  id: string
  brand: string
  you?: boolean
  category: 'Optical' | 'Jewelry' | 'Footwear' | 'Handbags' | 'Hats and hair' | 'Belts and small leather goods' | 'Materials' | 'Other accessories'
  city: string
  line: string
  openTo: ('Collabs' | 'Referrals' | 'Wholesale' | 'Shared shoots')[]
  seekingRetailers?: boolean
  openToPress?: boolean
}

export type ReqType = 'Recommendation' | 'Talent'
export type ReqStatus = 'Open' | 'In conversation' | 'Filled'

export const REQ_CATEGORIES = ['Photography', 'Pattern making', 'Manufacturing', 'Styling', 'Fulfillment', 'Legal and accounting', 'Social media', 'Model or fit', 'Packaging', 'Other'] as const
export type ReqCategory = (typeof REQ_CATEGORIES)[number]

export type Reply = {
  id: string
  from: string
  date: string
  text?: string
  rec?: { name: string; what: string; contact: string; why: string }
  helpful: number
  used: number
}

export type CollectiveRequest = {
  id: string
  title: string
  type: ReqType
  category: ReqCategory
  description: string
  budget?: string
  timeline: string
  location: string
  brand: string
  anonymous?: boolean
  status: ReqStatus
  replies: Reply[]
  date: string
}

export type Talent = {
  id: string
  name: string
  specialty: string
  location: string
  rate: string
  availability: 'Available now' | 'Booked until June' | 'By request'
  portfolio: string[]
  recs: number
  bio: string
  recent: string[]
}

export type GroupOrder = {
  id: string
  item: string
  supplier: string
  pooledPrice: number
  singlePrice: number
  unit: string
  goal: number
  committed: number
  deadline: string
  joined?: boolean
}

export type Collab = {
  id: string
  title: string
  brands: string[]
  split: string
  status: 'Proposed' | 'Accepted' | 'Live'
  note: string
  isCollabCard?: boolean
}

export type EventItem = {
  id: string
  title: string
  date: string
  place: string
  blurb: string
  spots: string
  past?: boolean
  rsvp?: boolean
}

export const MEMBERS: Member[] = [
  { id: 'm0', brand: 'Wren & Hollis', you: true, category: 'Belts and small leather goods', city: 'Portland, ME', line: 'Small-batch leather bags, belts and brass jewelry, made by hand.', openTo: ['Collabs', 'Referrals', 'Wholesale', 'Shared shoots'], seekingRetailers: true, openToPress: true },
  { id: 'm1', brand: 'Fern & Fable', category: 'Hats and hair', city: 'Hudson, NY', line: 'Rescue-wool handwarmers, slouch hats and mittens, knit one flock at a time.', openTo: ['Collabs', 'Shared shoots'], openToPress: true },
  { id: 'm2', brand: 'Tannery Row', category: 'Belts and small leather goods', city: 'Portland, OR', line: 'Vegetable-tanned leather belts and small goods.', openTo: ['Wholesale', 'Referrals'], seekingRetailers: true },
  { id: 'm3', brand: 'Molde', category: 'Footwear', city: 'Minneapolis, MN', line: 'Stitched sailing shoes, resoled for free, forever.', openTo: ['Collabs', 'Referrals'] },
  { id: 'm4', brand: 'Loom & Ledger', category: 'Handbags', city: 'Oaxaca, MX', line: 'Loom-woven totes and carryalls in naturally dyed linen and wool.', openTo: ['Wholesale', 'Shared shoots'], seekingRetailers: true },
  { id: 'm5', brand: 'Hearth & Hollow', category: 'Hats and hair', city: 'Asheville, NC', line: 'Chunky alpaca beanies and headwraps heavy enough to mean it.', openTo: ['Collabs'], openToPress: true },
  { id: 'm6', brand: 'Aster & Anvil', category: 'Jewelry', city: 'Santa Fe, NM', line: 'Lost-wax cast pieces from recycled silver.', openTo: ['Referrals', 'Shared shoots'], openToPress: true },
  { id: 'm7', brand: 'Driftline Goods', category: 'Handbags', city: 'Santa Cruz, CA', line: 'Waxed-canvas totes and log bags for saltwater people.', openTo: ['Collabs', 'Wholesale'], seekingRetailers: true },
  { id: 'm8', brand: 'Kindred Cotton', category: 'Other accessories', city: 'Marfa, TX', line: 'One-of-one bandanas and neck quilts from deadstock shirting.', openTo: ['Referrals'] },
  { id: 'm9', brand: 'Bramble & Co', category: 'Footwear', city: 'Northampton, UK', line: 'Hand-welted suede walkers in quiet colors.', openTo: ['Wholesale', 'Collabs'], seekingRetailers: true },
  { id: 'm10', brand: 'Lantern Knit', category: 'Hats and hair', city: 'Portland, ME', line: 'Neighborhood micro-mill beanies and balaclavas, three blocks from our studio.', openTo: ['Collabs', 'Referrals', 'Shared shoots'] },
  { id: 'm11', brand: 'Field & Iron', category: 'Jewelry', city: 'Chicago, IL', line: 'Iron and brass everyday jewelry, forged in small batches.', openTo: ['Shared shoots', 'Wholesale'], seekingRetailers: true, openToPress: true },
  { id: 'm12', brand: 'Saltmarsh Slippers', category: 'Footwear', city: 'Halifax, NS', line: 'Felted-wool house shoes from mill ends.', openTo: ['Referrals', 'Wholesale'] },
  { id: 'm13', brand: 'Threadbare Co', category: 'Other accessories', city: 'Portland, ME', line: 'Canvas field packs and belt pouches cut from deadstock sailcloth.', openTo: ['Collabs', 'Referrals'], openToPress: true },
  { id: 'm14', brand: 'Hartwell Knit', category: 'Hats and hair', city: 'Brunswick, ME', line: 'Lambswool caps and headbands named after Maine lighthouses.', openTo: ['Wholesale', 'Shared shoots'], seekingRetailers: true },
  { id: 'm15', brand: 'Foxcord', category: 'Other accessories', city: 'New York, NY', line: 'Silk-cotton scarves printed from tide charts.', openTo: ['Collabs', 'Referrals'], openToPress: true },
  { id: 'm16', brand: 'Willowmere', category: 'Handbags', city: 'Kingston, NY', line: 'Stonewashed linen market bags in fading garden colors.', openTo: ['Wholesale', 'Shared shoots'], seekingRetailers: true },
  { id: 'm17', brand: 'Gull & Gasket', category: 'Other accessories', city: 'Gloucester, MA', line: 'Oilskin duffels and deck bags from a working harbor family.', openTo: ['Collabs', 'Wholesale'] },
  { id: 'm18', brand: 'Ember Oak', category: 'Belts and small leather goods', city: 'Cornwall, NY', line: 'Sheep-leather belts and card wallets, spun two towns from the flock.', openTo: ['Referrals'] },
  { id: 'm19', brand: 'Sable & Selvedge', category: 'Belts and small leather goods', city: 'New York, NY', line: 'Bridle leather goods that age kindly.', openTo: ['Collabs', 'Referrals'], seekingRetailers: true },
  { id: 'm20', brand: 'Cobble Works', category: 'Footwear', city: 'Brockton, MA', line: 'Resoleable walkers built on a 1940s last.', openTo: ['Wholesale', 'Referrals'] },
  { id: 'm21', brand: 'Marsh Light', category: 'Handbags', city: 'Savannah, GA', line: 'Breezy linen shoulder bags woven for porches.', openTo: ['Collabs', 'Shared shoots'], openToPress: true },
  { id: 'm22', brand: 'Purl & Pointer', category: 'Hats and hair', city: 'Harrisville, NH', line: 'Mill-end socks and hand-knit headbands, honest gauges.', openTo: ['Referrals', 'Wholesale'] },
  { id: 'm23', brand: 'Foundry Line', category: 'Jewelry', city: 'Detroit, MI', line: 'Cast brass everyday pieces from machine-shop scrap.', openTo: ['Collabs', 'Referrals'], seekingRetailers: true },
  { id: 'm24', brand: 'Quiet Tide', category: 'Other accessories', city: 'Newport, RI', line: 'Storm-ready deck hats in one quiet color a year.', openTo: ['Wholesale', 'Shared shoots'], openToPress: true },
  { id: 'm25', brand: 'Stonecrop Studio', category: 'Optical', city: 'Boulder, CO', line: 'Naturally dyed acetate frames, fitted by appointment.', openTo: ['Collabs', 'Referrals'], openToPress: true },
  { id: 'm26', brand: 'Hale Brothers', category: 'Footwear', city: 'Auburn, ME', line: 'Fourth-generation moccasins, stitched by three brothers.', openTo: ['Wholesale', 'Shared shoots'], seekingRetailers: true },
  { id: 'm27', brand: 'Winter Harbor Wools', category: 'Hats and hair', city: 'Winter Harbor, ME', line: 'Heavy seaman’s beanies and headwraps off a working wharf.', openTo: ['Collabs', 'Referrals'] },
  { id: 'm28', brand: 'Coastal Tannery', category: 'Materials', city: 'Reading, PA', line: 'Vegetable-tanned sides and tooling leather, tanned the slow way since 1948.', openTo: ['Referrals', 'Wholesale'] },
  { id: 'm29', brand: 'Foundry Nine', category: 'Materials', city: 'Detroit, MI', line: 'Solid brass and nickel hardware, cast and finished in small lots.', openTo: ['Referrals', 'Collabs'] },
  { id: 'm30', brand: 'Marlow & Sons', category: 'Materials', city: 'Providence, RI', line: 'Waxed linen thread, saddle-stitch needles and cotton canvas linings by the bolt.', openTo: ['Referrals'] },
]

export const REQUESTS: CollectiveRequest[] = [
  { id: 'r1', title: 'Looking for a pattern maker in NYC for a small wool accessories run', type: 'Talent', category: 'Pattern making', description: 'Twelve-piece hat and mitten run, need someone who reads a block well and works with heavy knits. One fitting expected.', budget: '$1,200–1,800', timeline: 'January', location: 'New York, NY', brand: 'Fern & Fable', status: 'In conversation', date: 'Nov 18', replies: [
    { id: 'r1a', from: 'Tannery Row', date: 'Nov 19', text: 'We have shared a pattern maker with two other members for years. Sending her details privately.', helpful: 3, used: 1 },
    { id: 'r1b', from: 'Lantern Knit', date: 'Nov 20', text: 'Seconding — she graded our hat blocks last spring and the fit was immaculate.', helpful: 2, used: 0 },
  ] },
  { id: 'r2', title: 'Who do you use for sustainable packaging under 200 units?', type: 'Recommendation', category: 'Packaging', description: 'Mailers that do not look like plastic and do not require a 500-unit minimum. Bonus if they ship flat.', timeline: 'Flexible', location: 'Remote', brand: 'Saltmarsh Slippers', status: 'Open', date: 'Nov 22', replies: [
    { id: 'r2a', from: 'Loom & Ledger', date: 'Nov 22', rec: { name: 'Papel Verde', what: 'Compostable mailers and tissue, 50-unit minimum', contact: 'papelverde.example', why: 'We use their mailers for every throw order. Look beautiful, break down in months, and the printed logo has never smeared.' }, helpful: 5, used: 2 },
  ] },
  { id: 'r3', title: 'Need a photographer for a one-day lookbook shoot in May', type: 'Talent', category: 'Photography', description: 'Coastal light, natural styling, no studio. Six to ten accessory sets, shot in a single day.', budget: '$900–1,400', timeline: 'May 2027', location: 'Maine coast', brand: 'Wren & Hollis', status: 'Open', date: 'Nov 24', replies: [] },
  { id: 'r4', title: 'Any accountant who understands wholesale and consignment?', type: 'Recommendation', category: 'Legal and accounting', description: 'Our books are a tangle of split invoices and net-30. Need someone who speaks small-brand retail.', timeline: 'Before January books close', location: 'Remote', brand: 'Driftline Goods', status: 'In conversation', date: 'Nov 15', replies: [
    { id: 'r4a', from: 'Bramble & Co', date: 'Nov 16', rec: { name: 'Hollis Grey Accounting', what: 'Small-brand bookkeeping and wholesale terms', contact: 'hello@hollisgrey.example', why: 'They untangled our consignment ledger in one afternoon and told us which stockists were quietly late. Worth every pound.' }, helpful: 6, used: 3 },
  ] },
  { id: 'r5', title: 'Sample sewer in the Pacific Northwest?', type: 'Talent', category: 'Manufacturing', description: 'One-off samples in waxed canvas and leather trim, quick turnaround preferred. Three to five pieces per season.', budget: '$400–700', timeline: 'Rolling', location: 'Portland, OR', brand: 'Tannery Row', status: 'Open', date: 'Nov 25', replies: [] },
  { id: 'r6', title: 'Fulfillment partner for 40–80 orders a month', type: 'Recommendation', category: 'Fulfillment', description: 'Big enough to fold and ship carefully, small enough to know our name. No same-day-scan vibes.', timeline: 'Q1', location: 'US, ideally East Coast', brand: 'Kindred Cotton', status: 'Open', date: 'Nov 21', replies: [] },
  { id: 'r7', title: 'Stylist for a wool accessories campaign, student-budget honest', type: 'Talent', category: 'Styling', description: 'A quiet, tactile campaign for heavyweight blankets. Want someone who styles with restraint.', budget: '$500–800', timeline: 'February', location: 'Remote with shoot in Asheville', brand: 'Hearth & Hollow', status: 'Filled', date: 'Nov 8', replies: [
    { id: 'r7a', from: 'Aster & Anvil', date: 'Nov 9', text: 'Loved working with the stylist from our last shoot — passed their name along directly.', helpful: 2, used: 1 },
  ] },
  { id: 'r8', title: 'Fit model, size 8–10, heavy knits', type: 'Talent', category: 'Model or fit', description: 'Fitting sessions for heavy beanies and headwraps, about two hours at a time. Warm demeanor, patient, can move naturally.', budget: '$35/hr', timeline: 'January fittings', location: 'Portland, ME', brand: 'Lantern Knit', status: 'In conversation', date: 'Nov 19', replies: [
    { id: 'r8a', from: 'Wren & Hollis', date: 'Nov 20', text: 'We work with someone wonderful for exactly this — sharing her contact in a DM.', helpful: 1, used: 1 },
  ] },
  { id: 'r9', title: 'Who runs your socials without making it feel gross?', type: 'Recommendation', category: 'Social media', description: 'We want someone to post three times a week in our voice. No dance trends, ever.', timeline: 'Ongoing', location: 'Remote', brand: 'Molde', status: 'Open', date: 'Nov 23', replies: [] },
  { id: 'r10', title: 'Hang tag and label printer in the EU?', type: 'Recommendation', category: 'Packaging', description: 'Recycled card tags with cotton string, 500 at a time. Must ship to Norway without customs drama.', timeline: 'February', location: 'EU/UK', brand: 'Bramble & Co', status: 'Open', date: 'Nov 26', replies: [] },
]

export const TALENT: Talent[] = [
  { id: 't1', name: 'Marguerite Oyelaran', specialty: 'Pattern maker — bags & small leather goods', location: 'New York, NY', rate: '$55–75/hr', availability: 'By request', portfolio: ['./look-4.webp', './look-2.webp'], recs: 3, bio: 'Fifteen years drafting patterns for small leather houses. Reads a silhouette from a sketch, patterns for heavy hides and waxed canvas alike.', recent: ['Fern & Fable — winter blocks', 'Lantern Knit — balaclava grading'] },
  { id: 't2', name: 'Pilar Ibáñez', specialty: 'Photographer — natural light, coastal', location: 'Portland, ME', rate: '$900–1,400/day', availability: 'Available now', portfolio: ['./look-1.webp', './look-7.webp'], recs: 2, bio: 'Shoots on the coast in available light. Works slowly, brings thermos tea, delivers in ten days flat.', recent: ['Wren & Hollis — spring lookbook', 'Saltmarsh Slippers — winter knit story'] },
  { id: 't3', name: 'Devon Marsh', specialty: 'Stylist — tactile campaigns', location: 'Asheville, NC', rate: '$500–800/day', availability: 'Booked until June', portfolio: ['./look-6.webp', './look-5.webp'], recs: 2, bio: 'Styles with restraint: honest wrinkles welcome, no fussing. Strong with texture-heavy leather goods and textiles.', recent: ['Hearth & Hollow — blanket campaign', 'Kindred Cotton — quilt flat lays'] },
  { id: 't4', name: 'Sew Good Studio', specialty: 'Sample sewing — canvas & leather trim', location: 'Portland, OR', rate: '$30–45/hr', availability: 'Available now', portfolio: ['./look-2.webp', './look-5.webp'], recs: 4, bio: 'Two-person sample room taking one-off prototypes from sketch to finished piece. Fast on waxed canvas and leather trim.', recent: ['Tannery Row — belt loops & straps', 'Driftline Goods — tote prototypes'] },
  { id: 't5', name: 'Noor Haddad', specialty: 'Fit model — size 8–10', location: 'New York, NY', rate: '$40/hr', availability: 'By request', portfolio: ['./look-3.webp'], recs: 2, bio: 'Patient, punctual, gives honest feedback about strap comfort. Wears samples like they are her own.', recent: ['Fern & Fable — hat fittings'] },
  { id: 't6', name: 'Fold & Send', specialty: 'Fulfillment — small brand friendly', location: 'Richmond, VA', rate: '$2.10/order + postage', availability: 'Available now', portfolio: ['./look-6.webp'], recs: 3, bio: 'Fold, wrap, ship with a note in your voice. Handles 40–500 orders a month for twelve member brands.', recent: ['Kindred Cotton — quilt shipping', 'Molde — resole returns'] },
  { id: 't7', name: 'Ines Kowalczyk', specialty: 'Social media — quiet brands', location: 'Remote (Lisbon)', rate: '$600/mo', availability: 'Booked until June', portfolio: ['./look-9.webp', './look-8.webp'], recs: 2, bio: 'Three posts a week, in your voice, no trends. Grew two member accounts past 10k with zero dancing.', recent: ['Driftline Goods — launch month', 'Aster & Anvil — process reels'] },
  { id: 't8', name: 'Hollis Grey Accounting', specialty: 'Bookkeeping — wholesale & consignment', location: 'Remote (London)', rate: '$90/hr', availability: 'By request', portfolio: [], recs: 5, bio: 'Speaks fluent net-30. Untangles split invoices and flags quietly late stockists before quarter end.', recent: ['Bramble & Co — consignment cleanup'] },
  { id: 't9', name: 'Camille Duras', specialty: 'Pattern maker — hats & knit accessories', location: 'Remote (Montréal)', rate: '$50–70/hr', availability: 'Available now', portfolio: ['./look-8.webp'], recs: 2, bio: 'Grades for roll and shrinkage so your beanie still fits after washing. Wool whisperer.', recent: ['Lantern Knit — balaclava blocks'] },
  { id: 't10', name: 'Northlight Photo', specialty: 'Photographer — product & studio', location: 'Chicago, IL', rate: '$700–1,100/day', availability: 'Available now', portfolio: ['./look-1.webp', './look-7.webp'], recs: 3, bio: 'Clean neutral-background product work for jewelry and small goods. Quick, kind, catalog-friendly.', recent: ['Field & Iron — jewelry catalog'] },
  { id: 't11', name: 'Thread & Thimble', specialty: 'Sample sewing — hand finishing', location: 'Hudson, NY', rate: '$28–40/hr', availability: 'By request', portfolio: ['./look-4.webp', './look-9.webp'], recs: 2, bio: 'Hand-finishes seams and buttons the machines cannot reach. Our handwarmers would not close without them.', recent: ['Fern & Fable — buttonwork'] },
  { id: 't12', name: 'Paper Crane Packing', specialty: 'Packaging — compostable line', location: 'Remote (Oaxaca)', rate: 'From $0.40/mailer', availability: 'Available now', portfolio: ['./look-6.webp'], recs: 2, bio: 'Compostable mailers and tissue with beautiful printing, 50-unit minimum. Ships flat and fast.', recent: ['Loom & Ledger — every order since 2024'] },
]

export const GROUP_ORDERS: GroupOrder[] = [
  { id: 'g1', item: 'Recycled mailers', supplier: 'Paper Crane Packing', pooledPrice: 0.42, singlePrice: 0.71, unit: 'box of 50', goal: 20, committed: 12, deadline: 'Dec 5' },
  { id: 'g2', item: 'Hang tags', supplier: 'Nord Press', pooledPrice: 0.19, singlePrice: 0.34, unit: 'tag', goal: 500, committed: 300, deadline: 'Dec 12' },
  { id: 'g3', item: 'Dust bags', supplier: 'Cotton Cloak Co', pooledPrice: 2.4, singlePrice: 3.95, unit: 'bag', goal: 150, committed: 60, deadline: 'Dec 15' },
  { id: 'g4', item: 'Studio photo day', supplier: 'Northlight Photo', pooledPrice: 480, singlePrice: 1100, unit: 'brand slot', goal: 6, committed: 4, deadline: 'Jan 20' },
  { id: 'g5', item: 'Shared freight to NYC', supplier: 'Slowboat Logistics', pooledPrice: 90, singlePrice: 260, unit: 'pallet share', goal: 8, committed: 3, deadline: 'Dec 22' },
]

export const COLLABS: Collab[] = [
  { id: 'x1', title: 'Complete the carry: leather tote, knit beanie and leather gloves', brands: ['Wren & Hollis', 'Lantern Knit', 'Tannery Row'], split: 'Shared shoot costs, 20% bundle discount, revenue by product line', status: 'Proposed', note: 'A winter "complete the carry" bundle for the holiday gifting season.' },
  { id: 'x2', title: 'Home office swap: linen throw + wool slipper bundle', brands: ['Loom & Ledger', 'Saltmarsh Slippers'], split: '50/50 on a shared product page, each fulfills own item', status: 'Accepted', note: 'The "stay in" bundle, pitched at two holiday weekends.' },
  { id: 'x3', title: 'Pop-up corner: jewelry with bags on the rail', brands: ['Aster & Anvil', 'Wren & Hollis'], split: 'Shared booth fee, cross-referral cards, no revenue split', status: 'Live', note: 'Selling together at the December market — jewelry by the fitting mirror.' },
  { id: 'x4', title: 'From the studio floor: process reels together', brands: ['Lantern Knit', 'Field & Iron', 'Hearth & Hollow'], split: 'Each brand films their own, shared editing cost', status: 'Proposed', note: 'A four-part "how it is made" reel series cross-posted to all three audiences.' },
]

export const EVENTS: EventItem[] = [
  { id: 'e1', title: 'Members\u2019 dinner', date: 'Dec 11', place: 'Lantern Knit studio, Portland, ME', blurb: 'Bring one thing you made and one thing you are stuck on. Soup provided.', spots: '10 seats' },
  { id: 'e2', title: 'Shared pop-up weekend', date: 'Jan 16–18', place: 'The Gable Arcade, Portland, ME', blurb: 'Six brands, one room, one till. Split the fee, share the foot traffic.', spots: '6 brand slots' },
  { id: 'e3', title: 'Office hours: pricing for wholesale', date: 'Dec 3', place: 'Remote, video call', blurb: 'Bring your line sheet. Leave with numbers you are not embarrassed by.', spots: 'Open to all members' },
  { id: 'e4', title: 'Material sourcing walk', date: 'Oct 9', place: 'New York, NY', blurb: 'Toured three tanneries and one very good sandwich shop.', spots: 'Past event', past: true },
  { id: 'e5', title: 'Launch drinks for the directory', date: 'Sep 25', place: 'Remote, video call', blurb: 'Introduced forty members and broke the internet for six minutes.', spots: 'Past event', past: true },
]

export const BENCHMARKS = [
  { label: 'Repeat-buyer rate', you: 34, median: 29, unit: '%' },
  { label: 'Average order value', you: 212, median: 187, unit: '$' },
  { label: 'Share of sales — own website', you: 38, median: 31, unit: '%' },
  { label: 'Wholesale reorder rate', you: 62, median: 55, unit: '%' },
]

export const SUGGESTED_QUESTIONS = ['Which batch sold best?', "What's my margin by channel?", 'Who are my top customers?', 'Which leads should I follow up with?', 'How did this month compare to last?']

export type { ContactType }

/* ---------------- Network ---------------- */

export type RelTag = 'Met IRL' | 'Worked together' | 'Collaborated' | 'Shared supplier' | 'Referral' | 'Mentorship' | 'Want to meet'

export const REL_TAGS: { id: RelTag; color: string; bg: string; dot: string }[] = [
  { id: 'Met IRL', color: 'text-clay', bg: 'bg-clay/10', dot: '#B5654A' },
  { id: 'Worked together', color: 'text-[#1F3A5F]', bg: 'bg-[#1F3A5F]/10', dot: '#1F3A5F' },
  { id: 'Collaborated', color: 'text-[#C9962B]', bg: 'bg-[#C9962B]/10', dot: '#C9962B' },
  { id: 'Shared supplier', color: 'text-[#6B8F71]', bg: 'bg-[#6B8F71]/10', dot: '#6B8F71' },
  { id: 'Referral', color: 'text-[#7A3E65]', bg: 'bg-[#7A3E65]/10', dot: '#7A3E65' },
  { id: 'Mentorship', color: 'text-[#3E8FB0]', bg: 'bg-[#3E8FB0]/10', dot: '#3E8FB0' },
  { id: 'Want to meet', color: 'text-[#111111]', bg: 'bg-[#111111]/10', dot: '#111111' },
]

export const relMeta = (t: RelTag) => REL_TAGS.find((r) => r.id === t)!

export type RelStatus = 'Confirmed' | 'Pending'

export type Relationship = {
  id: string
  a: string
  b: string
  tags: RelTag[]
  where?: string
  when?: string
  note?: string
  status: RelStatus
  /** member id who still needs to confirm */
  awaiting?: 'a' | 'b'
}

export const RELATIONSHIPS: Relationship[] = [
  { id: 'e01', a: 'm0', b: 'm1', tags: ['Met IRL', 'Referral'], where: 'Aperitifs and AI, NYC', when: 'Sep 2025', status: 'Confirmed' },
  { id: 'e02', a: 'm0', b: 'm2', tags: ['Collaborated'], where: 'Complete-the-carry bundle', when: 'Nov 2026', status: 'Confirmed' },
  { id: 'e03', a: 'm0', b: 'm6', tags: ['Collaborated', 'Met IRL'], where: 'Pop-up corner, December market', when: 'Dec 2026', status: 'Confirmed' },
  { id: 'e04', a: 'm0', b: 'm10', tags: ['Worked together', 'Met IRL'], where: 'Studio open night, Portland', when: 'Oct 2026', status: 'Confirmed' },
  { id: 'e05', a: 'm0', b: 'm12', tags: ['Shared supplier'], where: 'Shared freight — Slowboat Logistics', status: 'Confirmed' },
  { id: 'e06', a: 'm0', b: 'm14', tags: ['Met IRL', 'Worked together'], where: 'Material sourcing walk, NYC', when: 'Oct 2026', status: 'Confirmed' },
  { id: 'e07', a: 'm0', b: 'm13', tags: ['Shared supplier', 'Met IRL'], where: 'Sailcloth deadstock, Portsmouth', status: 'Confirmed' },
  { id: 'e08', a: 'm0', b: 'm3', tags: ['Referral'], where: 'Referred by Lantern Knit', status: 'Confirmed' },
  { id: 'e09', a: 'm1', b: 'm10', tags: ['Worked together'], where: 'Shared pattern maker', when: 'Apr 2026', status: 'Confirmed' },
  { id: 'e10', a: 'm1', b: 'm11', tags: ['Met IRL'], where: 'Members’ dinner', when: 'Dec 2025', status: 'Confirmed' },
  { id: 'e11', a: 'm2', b: 'm19', tags: ['Shared supplier', 'Worked together'], where: 'Vegetable-tanned sides — Coastal Tannery', status: 'Confirmed' },
  { id: 'e12', a: 'm2', b: 'm7', tags: ['Referral'], status: 'Confirmed' },
  { id: 'e13', a: 'm3', b: 'm20', tags: ['Worked together', 'Met IRL'], where: 'Last-carving workshop, Brockton', when: 'Feb 2026', status: 'Confirmed' },
  { id: 'e14', a: 'm3', b: 'm26', tags: ['Shared supplier'], where: 'Stitch thread — Marlow & Sons', status: 'Confirmed' },
  { id: 'e15', a: 'm4', b: 'm12', tags: ['Collaborated'], where: 'Stay-in bundle', when: 'Nov 2026', status: 'Confirmed' },
  { id: 'e16', a: 'm4', b: 'm16', tags: ['Shared supplier', 'Met IRL'], where: 'Loom visit, Oaxaca', when: 'Jan 2026', status: 'Confirmed' },
  { id: 'e17', a: 'm4', b: 'm21', tags: ['Worked together'], where: 'Porch-linen photo swap', when: 'Jun 2026', status: 'Confirmed' },
  { id: 'e18', a: 'm5', b: 'm27', tags: ['Shared supplier'], where: 'Undyed alpaca — Greyfield Spinning', status: 'Confirmed' },
  { id: 'e19', a: 'm5', b: 'm14', tags: ['Met IRL'], where: 'Members’ dinner', when: 'Dec 2025', status: 'Confirmed' },
  { id: 'e20', a: 'm6', b: 'm23', tags: ['Worked together', 'Shared supplier'], where: 'Recycled castings — Foundry Nine', status: 'Confirmed' },
  { id: 'e21', a: 'm6', b: 'm11', tags: ['Met IRL'], where: 'Launch drinks', when: 'Sep 2026', status: 'Confirmed' },
  { id: 'e22', a: 'm6', b: 'm15', tags: ['Collaborated'], where: 'Shared shoot — winter accessories', when: 'Oct 2026', status: 'Confirmed' },
  { id: 'e23', a: 'm7', b: 'm17', tags: ['Referral', 'Met IRL'], where: 'Saltwater trade day', when: 'Aug 2026', status: 'Confirmed' },
  { id: 'e24', a: 'm7', b: 'm15', tags: ['Worked together'], where: 'Tide-chart print run', when: 'Mar 2026', status: 'Confirmed' },
  { id: 'e25', a: 'm8', b: 'm21', tags: ['Shared supplier'], where: 'Deadstock shirting — Milton Falls', status: 'Confirmed' },
  { id: 'e26', a: 'm8', b: 'm16', tags: ['Referral'], status: 'Confirmed' },
  { id: 'e27', a: 'm9', b: 'm20', tags: ['Worked together', 'Met IRL'], where: 'Northampton open bench night', when: 'May 2026', status: 'Confirmed' },
  { id: 'e28', a: 'm9', b: 'm2', tags: ['Referral'], status: 'Confirmed' },
  { id: 'e29', a: 'm10', b: 'm14', tags: ['Worked together', 'Shared supplier'], where: 'Neighborhood micro-mill share', status: 'Confirmed' },
  { id: 'e30', a: 'm10', b: 'm27', tags: ['Met IRL'], where: 'Material sourcing walk, NYC', when: 'Oct 2026', status: 'Confirmed' },
  { id: 'e31', a: 'm10', b: 'm22', tags: ['Referral'], status: 'Confirmed' },
  { id: 'e32', a: 'm11', b: 'm23', tags: ['Shared supplier', 'Met IRL'], where: 'Brass sourcing trip, Detroit', when: 'Jul 2026', status: 'Confirmed' },
  { id: 'e33', a: 'm11', b: 'm15', tags: ['Collaborated'], where: 'Shared shoot — winter accessories', when: 'Oct 2026', status: 'Confirmed' },
  { id: 'e34', a: 'm12', b: 'm26', tags: ['Worked together'], where: 'Wool-trim moccasin run', when: 'Sep 2026', status: 'Confirmed' },
  { id: 'e35', a: 'm13', b: 'm17', tags: ['Shared supplier', 'Worked together'], where: 'Oilskin offcuts swap', status: 'Confirmed' },
  { id: 'e36', a: 'm13', b: 'm24', tags: ['Met IRL'], where: 'Shared pop-up weekend', when: 'Jan 2026', status: 'Confirmed' },
  { id: 'e37', a: 'm14', b: 'm27', tags: ['Met IRL', 'Referral'], where: 'Winter Harbor wharf visit', when: 'Nov 2026', status: 'Confirmed' },
  { id: 'e38', a: 'm14', b: 'm22', tags: ['Shared supplier'], where: 'Lambswool — Sunnybrook Mill', status: 'Confirmed' },
  { id: 'e39', a: 'm15', b: 'm19', tags: ['Met IRL'], where: 'Launch drinks', when: 'Sep 2026', status: 'Confirmed' },
  { id: 'e40', a: 'm16', b: 'm21', tags: ['Collaborated'], where: 'Table-and-throw shoot', when: 'Apr 2026', status: 'Confirmed' },
  { id: 'e41', a: 'm16', b: 'm25', tags: ['Shared supplier'], where: 'Natural dyes — Dye House 12', status: 'Confirmed' },
  { id: 'e42', a: 'm17', b: 'm24', tags: ['Worked together', 'Met IRL'], where: 'Storm-shell fitting, Gloucester', when: 'Feb 2026', status: 'Confirmed' },
  { id: 'e43', a: 'm18', b: 'm22', tags: ['Shared supplier', 'Met IRL'], where: 'Fleece pickup, Harrisville', when: 'Mar 2026', status: 'Confirmed' },
  { id: 'e44', a: 'm18', b: 'm5', tags: ['Referral'], status: 'Confirmed' },
  { id: 'e45', a: 'm19', b: 'm23', tags: ['Worked together'], where: 'Recycled-metal sourcing swap', when: 'Jun 2026', status: 'Confirmed' },
  { id: 'e46', a: 'm20', b: 'm26', tags: ['Met IRL'], where: 'New England maker crawl', when: 'Oct 2025', status: 'Confirmed' },
  { id: 'e47', a: 'm21', b: 'm25', tags: ['Collaborated'], where: 'Porch-linen photo swap', when: 'Jun 2026', status: 'Confirmed' },
  { id: 'e48', a: 'm22', b: 'm27', tags: ['Worked together', 'Shared supplier'], where: 'Mill-end bin share', status: 'Confirmed' },
  { id: 'e49', a: 'm23', b: 'm19', tags: ['Referral'], status: 'Confirmed' },
  { id: 'e50', a: 'm24', b: 'm13', tags: ['Referral'], status: 'Confirmed' },
  { id: 'e51', a: 'm25', b: 'm8', tags: ['Met IRL'], where: 'Natural-dye workshop', when: 'May 2026', status: 'Confirmed' },
  { id: 'e52', a: 'm26', b: 'm3', tags: ['Worked together'], where: 'Resole exchange', when: 'Aug 2026', status: 'Confirmed' },
  { id: 'e62', a: 'm2', b: 'm28', tags: ['Shared supplier', 'Worked together'], where: 'Tannery floor tour, Reading', when: 'May 2026', status: 'Confirmed' },
  { id: 'e63', a: 'm0', b: 'm28', tags: ['Shared supplier'], where: 'Vegetable-tanned sides, annual order', when: 'Mar 2026', status: 'Confirmed' },
  { id: 'e64', a: 'm19', b: 'm28', tags: ['Shared supplier'], where: 'Bridle butts — annual order', status: 'Confirmed' },
  { id: 'e65', a: 'm7', b: 'm29', tags: ['Shared supplier'], where: 'Brass buckles and rivets', status: 'Confirmed' },
  { id: 'e66', a: 'm0', b: 'm29', tags: ['Shared supplier', 'Met IRL'], where: 'Brass casting run, Detroit', when: 'Jul 2026', status: 'Confirmed' },
  { id: 'e67', a: 'm23', b: 'm29', tags: ['Shared supplier', 'Worked together'], where: 'Recycled brass stock swap', when: 'Jun 2026', status: 'Confirmed' },
  { id: 'e68', a: 'm0', b: 'm30', tags: ['Shared supplier'], where: 'Waxed linen thread and canvas lining', status: 'Confirmed' },
  { id: 'e69', a: 'm4', b: 'm30', tags: ['Shared supplier'], where: 'Cotton lining bolts, Oaxaca looms', when: 'Feb 2026', status: 'Confirmed' },
  { id: 'e70', a: 'm30', b: 'm19', tags: ['Referral'], where: 'Introduced at the sourcing walk', when: 'Oct 2026', status: 'Confirmed' },
  { id: 'e71', a: 'm13', b: 'm30', tags: ['Shared supplier'], where: 'Sailcloth and thread share', status: 'Confirmed' },
  { id: 'e53', a: 'm27', b: 'm5', tags: ['Met IRL'], where: 'Members’ dinner', when: 'Dec 2025', status: 'Confirmed' },
  { id: 'e54', a: 'm1', b: 'm14', tags: ['Want to meet'], status: 'Confirmed', note: '' },
  { id: 'e55', a: 'm7', b: 'm17', tags: ['Want to meet'], status: 'Confirmed' },
  { id: 'e58', a: 'm2', b: 'm13', tags: ['Shared supplier'], where: 'Sailcloth and leather share', status: 'Pending', awaiting: 'b' },
  { id: 'e59', a: 'm6', b: 'm16', tags: ['Met IRL'], where: 'Loom visit, Oaxaca', status: 'Pending', awaiting: 'b' },
  { id: 'e60', a: 'm15', b: 'm11', tags: ['Want to meet'], status: 'Pending', awaiting: 'b' },
  { id: 'e61', a: 'm21', b: 'm4', tags: ['Referral'], status: 'Pending', awaiting: 'b' },
]

export type Suggestion = {
  id: string
  member: string
  reason: string
  mutual: string[]
}

export const SUGGESTIONS: Suggestion[] = [
  { id: 's1', member: 'm12', reason: 'You both use the same freight partner — Slowboat Logistics', mutual: ['m10'] },
  { id: 's2', member: 'm14', reason: '3 mutual connections', mutual: ['m10', 'm1', 'm27'] },
  { id: 's3', member: 'm17', reason: 'Both work in oilskin and deadstock canvas — likely shared supplier', mutual: ['m13'] },
  { id: 's4', member: 'm6', reason: 'You both shopped the Material sourcing walk, NYC', mutual: ['m10'] },
  { id: 's5', member: 'm4', reason: '2 mutual connections', mutual: ['m12', 'm16'] },
  { id: 's6', member: 'm11', reason: 'You both recommended the same metal caster', mutual: ['m23'] },
  { id: 's7', member: 'm21', reason: '2 mutual connections', mutual: ['m8', 'm16'] },
  { id: 's8', member: 'm26', reason: 'You both sew for the same harbor crowd — shared resole partner', mutual: ['m3'] },
]
