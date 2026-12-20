import type { Contact, Order, Product, ContactType } from './types'
import { PIPELINE_STAGES } from './types'

export const CHANNEL_FEES = { Website: 0.03, Shopify: 0.04, Etsy: 0.09, Meta: 0.05, 'In person': 0.02 } as const

export const PRODUCTS: Product[] = [
  { id: 'p1', name: 'Waxed Canvas Weekender', price: 240, fabric: 'Waxed cotton canvas, 18 oz, bridle leather trim', fit: '12 x 14 x 5 in', care: 'Sponge clean, re-wax once a year', image: 'https://images.pexels.com/photos/9391902/pexels-photo-9391902.jpeg?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop', tagline: 'Rides overhead or on the aft deck. Patina included.' },
  { id: 'p2', name: 'Saddle Leather Tote', price: 340, fabric: 'Vegetable-tanned saddle leather, solid brass hardware', fit: '14 x 11 x 4 in', care: 'Condition twice a year', image: 'https://images.pexels.com/photos/31661556/pexels-photo-31661556.jpeg?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop', tagline: 'Cut from a single hide, sewn by hand, ages like the harbour.' },
  { id: 'p3', name: 'Brass Cuff Bracelet', price: 118, fabric: 'Solid cast brass, hand polished', fit: '8 in inner circumference', care: 'Polish with lemon or let it darken', image: 'https://images.pexels.com/photos/38827914/pexels-photo-38827914.jpeg?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop', tagline: 'Cast at the bench, worn warm from the wrist out.' },
  { id: 'p4', name: 'Harbor Leather Crossbody', price: 295, fabric: 'Vegetable-tanned leather, unlined', fit: '9 x 6 x 2 in, adjustable strap', care: 'Condition twice a year', image: 'https://images.pexels.com/photos/22432981/pexels-photo-22432981.jpeg?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop', tagline: 'Hands free for ropes, coffee and market bags.' },
  { id: 'p5', name: 'Bridle Leather Belt', price: 165, fabric: 'English bridle leather, solid brass buckle', fit: '1.5 in wide, cut to length', care: 'Condition twice a year', image: 'https://images.pexels.com/photos/31367058/pexels-photo-31367058.jpeg?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop', tagline: 'One hide, one buckle, thirty years of wear.' },
  { id: 'p6', name: 'Canvas Field Pack', price: 210, fabric: 'Waxed canvas, leather straps, brass buckles', fit: '12 x 16 x 6 in', care: 'Sponge clean, re-wax as needed', image: 'https://images.pexels.com/photos/2422476/pexels-photo-2422476.png?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop', tagline: 'Grew up on lobster boats, comfortable on bicycles.' },
  { id: 'p7', name: 'Leather Satchel', price: 275, fabric: 'Vegetable-tanned leather, canvas lining', fit: '11 x 9 x 3 in', care: 'Condition twice a year', image: 'https://images.pexels.com/photos/36492558/pexels-photo-36492558.jpeg?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop', tagline: 'A quiet briefcase for people who dislike briefcases.' },
  { id: 'p8', name: 'Leather Card Wallet', price: 68, fabric: 'Vegetable-tanned leather, saddle stitched', fit: '4 x 3 in', care: 'Condition sparingly', image: 'https://images.pexels.com/photos/37326710/pexels-photo-37326710.jpeg?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop', tagline: 'Four pockets, brass rivets, broken in within a month.' },
  { id: 'p9', name: 'Cast Brass Pendant', price: 198, fabric: 'Solid cast brass on a brass chain', fit: 'Pendant 1 in, chain 18 in', care: 'Polish with lemon or let it patina', image: 'https://images.pexels.com/photos/15947183/pexels-photo-15947183.jpeg?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop', tagline: 'Cast from a carving made at the bench by the harbour.' },
  { id: 'p10', name: 'Silver Hoop Earrings', price: 185, fabric: 'Sterling silver, hand formed', fit: '1.25 in diameter', care: 'Store dry, polish when needed', image: 'https://images.pexels.com/photos/39076774/pexels-photo-39076774.jpeg?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop', tagline: 'Formed at the bench, tumbled for an evening glow.' },
  { id: 'p11', name: 'Leather Travel Wallet', price: 155, fabric: 'Vegetable-tanned leather, cotton canvas lining', fit: '7 x 4 x 1 in', care: 'Condition twice a year', image: 'https://images.pexels.com/photos/28028316/pexels-photo-28028316.jpeg?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop', tagline: 'Passport, tickets and one card pocket too many.' },
  { id: 'p12', name: 'Leather Messenger Bag', price: 265, fabric: 'Waxed canvas body, vegetable-tanned leather base', fit: '15 x 11 x 5 in', care: 'Sponge clean, condition the leather twice a year', image: 'https://images.pexels.com/photos/36492563/pexels-photo-36492563.jpeg?auto=compress&cs=tinysrgb&w=600&h=750&fit=crop', tagline: 'Borrowed from the workroom, returned better.' },
]

function mulberry(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const WEIGHTS: Record<string, number> = {
  p1: 5, p2: 10, p3: 6, p4: 3, p5: 5, p6: 6, p7: 3, p8: 8, p9: 4, p10: 5, p11: 3, p12: 4,
}

function buildOrders(): Order[] {
  const rand = mulberry(1847)
  const channels = ['Website', 'Shopify', 'Etsy', 'Meta', 'In person'] as const
  const channelW = [0.3, 0.26, 0.2, 0.12, 0.12]
  const pool: string[] = []
  for (const [id, w] of Object.entries(WEIGHTS)) for (let i = 0; i < w; i++) pool.push(id)
  const orders: Order[] = []
  for (let week = 1; week <= 12; week++) {
    const count = 4 + Math.round(rand() * 3) + Math.floor(week / 4)
    for (let i = 0; i < count; i++) {
      const productId = pool[Math.floor(rand() * pool.length)]
      let r = rand(), ch: (typeof channels)[number] = channels[0]
      let acc = 0
      for (let c = 0; c < channels.length; c++) { acc += channelW[c]; if (r <= acc) { ch = channels[c]; break } }
      orders.push({ id: `o${week}-${i}`, productId, channelId: ch, week, qty: rand() < 0.85 ? 1 : 2 })
    }
  }
  return orders
}

export const SEED_ORDERS: Order[] = buildOrders()

// Demo "today" is Nov 26, 2026
const iso = (s: string) => new Date(s).toISOString()
type Seed = Omit<Contact, 'timeline'> & { timeline?: Contact['timeline'] }

const SEEDS: Seed[] = [
  // ---------- RETAIL (20) ----------
  { id: 'c1', name: 'June Okafor', company: '—', email: 'june@example.com', type: 'Retail', status: 'Customer', lastContact: 'Nov 18', value: 415, nextStep: { text: 'Send belt sizing guide for reorder', due: 'Nov 26' }, retail: { orders: ['Saddle Leather Tote × 1 — Nov 18', 'Leather Card Wallet × 2 — Sep 3', 'Brass Cuff Bracelet × 1 — Jun 12'], favorite: 'Leather bags', fit: 'Prefers brass hardware, gift buyer', birthday: 'Mar 14', source: 'Website' }, notes: [{ date: 'Nov 18', text: 'Third purchase this year. Sent a handwritten thank-you.' }] },
  { id: 'c2', name: 'Grace Tan', company: '—', email: 'grace@example.com', type: 'Retail', status: 'Customer', lastContact: 'Nov 4', value: 340, nextStep: { text: 'Early access to spring pieces', due: 'Dec 2' }, retail: { orders: ['Saddle Leather Tote × 1 — Nov 4', 'Saddle Leather Tote × 1 — Oct 2 (gift)'], favorite: 'Saddle Leather Tote', fit: 'Buys totes as gifts, dark leather only', birthday: 'Jul 22', source: 'Referral' }, notes: [{ date: 'Nov 4', text: 'Gifted the first tote to her sister. Loyal since the first batch.' }] },
  { id: 'c3', name: 'Owen Gallagher', company: '—', email: 'owen@example.com', type: 'Retail', status: 'Customer', lastContact: 'Oct 27', value: 505, retail: { orders: ['Canvas Field Pack × 1 — Oct 27', 'Leather Travel Wallet × 1 — Aug 9'], favorite: 'Canvas Field Pack', fit: 'Prefers the wide belt, 34 in', birthday: 'Jan 9', source: 'Event' }, notes: [{ date: 'Oct 27', text: 'Met at the harbour market stall, now orders online.' }] },
  { id: 'c4', name: 'Clara Hughes', company: '—', email: 'clara@example.com', type: 'Retail', status: 'Customer', lastContact: 'Nov 16', value: 383, nextStep: { text: 'Send leather-care note with winter order', due: 'Nov 28' }, retail: { orders: ['Saddle Leather Tote × 1 — Nov 16', 'Brass Cuff Bracelet × 1 — May 30'], favorite: 'Leather bags', fit: 'Prefers heavier hides, brass over silver', birthday: 'Sep 2', source: 'Instagram' }, notes: [{ date: 'Nov 16', text: 'Sends photos of the tote in the wild. Do not email too often — she prefers a letter.' }] },
  { id: 'c5', name: 'Hana Sato', company: '—', email: 'hana@example.com', type: 'Retail', status: 'Customer', lastContact: 'Nov 10', value: 685, retail: { orders: ['Bridle Leather Belt × 1 — Nov 10', 'Cast Brass Pendant × 2 — Jul 18', 'Brass Cuff Bracelet × 1 — Jul 18'], favorite: 'Brass jewelry', fit: 'Prefers 18 in chains, gift notes attached', birthday: 'Apr 30', source: 'Instagram' }, notes: [{ date: 'Nov 10', text: 'Etsy orders mostly. Values the leather provenance story.' }] },
  { id: 'c6', name: 'Sam Whitfield', company: '—', email: 'sam@example.com', type: 'Retail', status: 'New', lastContact: 'Nov 22', value: 240, retail: { orders: ['Waxed Canvas Weekender × 1 — Nov 22'], favorite: '—', fit: 'Prefers leather shoulder straps', birthday: 'Dec 11', source: 'Website' }, notes: [{ date: 'Nov 22', text: 'Asked about a matching travel wallet restock.' }] },
  { id: 'c7', name: 'Theo Walsh', company: '—', email: 'theo@example.com', type: 'Retail', status: 'New', lastContact: 'Nov 26', value: 118, nextStep: { text: 'Reply re: brass cuff restock', due: 'Nov 27' }, retail: { orders: [], favorite: '—', fit: 'Unknown', birthday: '—', source: 'Website' }, notes: [{ date: 'Nov 26', text: 'Contact form: asked about brass cuff restock timing.' }] },
  { id: 'c8', name: 'Beatriz Costa', company: '—', email: 'beatriz@example.com', type: 'Retail', status: 'New', lastContact: 'Nov 23', value: 155, retail: { orders: ['Leather Travel Wallet × 1 — Nov 23'], favorite: 'Leather Travel Wallet', fit: 'Prefers slim silhouettes', birthday: 'Feb 18', source: 'Instagram' }, notes: [{ date: 'Nov 23', text: 'Instagram question converted to site account.' }] },
  { id: 'c9', name: 'Maya Lindström', company: '—', email: 'maya@example.com', type: 'Retail', status: 'Contacted', lastContact: 'Nov 7', value: 0, retail: { orders: [], favorite: '—', fit: 'Prefers crossbody straps', birthday: 'Aug 5', source: 'Event' }, notes: [{ date: 'Nov 7', text: 'Tried the crossbody at the pop-up. Waiting for payday, sent a gentle reminder.' }] },
  { id: 'c10', name: 'Dexter Nguyen', company: '—', email: 'dexter@example.com', type: 'Retail', status: 'Customer', lastContact: 'Oct 12', value: 265, retail: { orders: ['Leather Messenger Bag × 1 — Oct 12'], favorite: 'Leather Messenger Bag', fit: 'Prefers the wide 1.5 in belt', birthday: 'Nov 2', source: 'Referral' }, notes: [{ date: 'Oct 12', text: 'Referred by Owen. Carries the messenger daily.' }] },
  { id: 'c11', name: 'Imogen Clarke', company: '—', email: 'imogen@example.com', type: 'Retail', status: 'Contacted', lastContact: 'Oct 3', value: 0, retail: { orders: [], favorite: 'Harbor Leather Crossbody', fit: 'Prefers the adjustable strap', birthday: 'Jun 27', source: 'Event' }, notes: [{ date: 'Oct 3', text: 'Crossbody was sold out at the pop-up. Added to restock list, no reply to the last email — gone quiet.' }] },
  { id: 'c12', name: 'Rafael Ortiz', company: '—', email: 'rafael@example.com', type: 'Retail', status: 'Customer', lastContact: 'Sep 14', value: 455, retail: { orders: ['Leather Satchel × 1 — Sep 14', 'Bridle Leather Belt × 1 — Sep 14'], favorite: 'Satchels', fit: 'Belt 36 in, brass buckle', birthday: 'May 19', source: 'Website' }, notes: [{ date: 'Sep 14', text: 'Carried the satchel to a wedding. Sent a photo.' }] },
  { id: 'c13', name: 'Nour Haddad', company: '—', email: 'nour@example.com', type: 'Retail', status: 'Customer', lastContact: 'Aug 21', value: 198, retail: { orders: ['Cast Brass Pendant × 1 — Aug 21'], favorite: 'Cast Brass Pendant', fit: 'Prefers 18 in chains', birthday: 'Oct 8', source: 'Instagram' }, notes: [{ date: 'Aug 21', text: 'Found us through the lookbook. No order in 90 days — lapsed.' }] },
  { id: 'c14', name: 'Felix Brandt', company: '—', email: 'felix@example.com', type: 'Retail', status: 'Customer', lastContact: 'Aug 8', value: 585, retail: { orders: ['Saddle Leather Tote × 1 — Aug 8 (pre-order)', 'Silver Hoop Earrings × 1 — Aug 8'], favorite: 'Leather bags', fit: 'Buys silver for gifting', birthday: 'Mar 3', source: 'Referral' }, notes: [{ date: 'Aug 8', text: 'Pre-ordered from the first batch. Lapsed since — worth a nudge before winter ends.' }] },
  { id: 'c15', name: 'Aoife Brennan', company: '—', email: 'aoife@example.com', type: 'Retail', status: 'Customer', lastContact: 'Oct 30', value: 353, retail: { orders: ['Silver Hoop Earrings × 1 — Oct 30', 'Leather Card Wallet × 1 — Oct 30'], favorite: 'Jewelry', fit: 'Prefers smaller hoops', birthday: 'Dec 24', source: 'Event' }, notes: [{ date: 'Oct 30', text: 'Bought the hoops and card wallet together at the winter market.' }] },
  { id: 'c16', name: 'Jonah Weiss', company: '—', email: 'jonah@example.com', type: 'Retail', status: 'New', lastContact: 'Nov 25', value: 0, retail: { orders: [], favorite: '—', fit: 'Unknown', birthday: '—', source: 'Instagram' }, notes: [{ date: 'Nov 25', text: 'DM asking if the weekender ships to Berlin.' }] },
  { id: 'c17', name: 'Wren Ashby', company: '—', email: 'wren@example.com', type: 'Retail', status: 'Customer', lastContact: 'Jul 2', value: 240, retail: { orders: ['Waxed Canvas Weekender × 1 — Jul 2'], favorite: 'Canvas bags', fit: 'Prefers bridle leather trim', birthday: 'Apr 12', source: 'Website' }, notes: [{ date: 'Jul 2', text: 'First-batch buyer. No order in 90 days — lapsed.' }] },
  { id: 'c18', name: 'Milo Petrov', company: '—', email: 'milo@example.com', type: 'Retail', status: 'Contacted', lastContact: 'Nov 13', value: 0, retail: { orders: [], favorite: '—', fit: 'Unknown', birthday: '—', source: 'Event' }, notes: [{ date: 'Nov 13', text: 'Long conversation at the pop-up about leather sourcing. Sent the tannery story.' }] },
  { id: 'c19', name: 'Sylvie Marchand', company: '—', email: 'sylvie@example.com', type: 'Retail', status: 'Customer', lastContact: 'Sep 25', value: 275, retail: { orders: ['Leather Satchel × 1 — Sep 25'], favorite: 'Satchels', fit: 'Prefers the canvas lining', birthday: 'Jan 30', source: 'Referral' }, notes: [{ date: 'Sep 25', text: 'Referred by Rafael. Returns in spring.' }] },
  { id: 'c20', name: 'Talia Rosen', company: '—', email: 'talia@example.com', type: 'Retail', status: 'Customer', lastContact: 'Aug 30', value: 463, retail: { orders: ['Harbor Leather Crossbody × 1 — Aug 30', 'Silver Hoop Earrings × 1 — Aug 30'], favorite: 'Crossbody bags', fit: 'Prefers silver over brass', birthday: 'Nov 9', source: 'Instagram' }, notes: [{ date: 'Aug 30', text: 'Lapsed — no order in 90 days. Birthday just passed.' }] },

  // ---------- WHOLESALE (12) ----------
  { id: 'c21', name: 'Maren Voss', company: 'Hartwell Shop', email: 'maren@hartwell.example', type: 'Wholesale', status: 'New', lastContact: 'Nov 24', value: 2400, nextStep: { text: 'Send line sheet and terms', due: 'Nov 27' }, wholesale: { city: 'Portland, OR', minimum: 1500, terms: 'Net 30', season: 'AW + SS', reorder: 'Jan 15' }, pipeline: { id: 'wholesale', stageIndex: 0, entered: iso('2026-11-24') }, notes: [{ date: 'Nov 24', text: 'First inquiry via site form. Wants the tote and crossbody for a winter edit.' }] },
  { id: 'c22', name: 'Tomas Lindqvist', company: 'Norra Studio', email: 'tomas@norra.example', type: 'Wholesale', status: 'Contacted', lastContact: 'Nov 21', value: 1800, wholesale: { city: 'Stockholm', minimum: 1200, terms: 'Net 30', season: 'AW', reorder: '—' }, pipeline: { id: 'wholesale', stageIndex: 1, entered: iso('2026-11-21') }, notes: [{ date: 'Nov 21', text: 'Sent line sheet. Scandinavian market, very on-brand.' }] },
  { id: 'c23', name: 'Colm Byrne', company: 'Harbour & Field', email: 'colm@harbourfield.example', type: 'Wholesale', status: 'Wholesale', lastContact: 'Nov 15', value: 5200, nextStep: { text: 'Confirm spring reorder quantities', due: 'Dec 20' }, wholesale: { city: 'Cork', minimum: 2000, terms: 'Net 45', season: 'AW + SS', reorder: 'Dec 28' }, pipeline: { id: 'wholesale', stageIndex: 4, entered: iso('2026-11-15') }, notes: [{ date: 'Nov 15', text: 'Standing order, 2 drops per year. Reorder for spring confirmed in principle.' }] },
  { id: 'c24', name: 'Elena Márquez', company: 'Casa Lino', email: 'elena@casalino.example', type: 'Wholesale', status: 'Wholesale', lastContact: 'Nov 12', value: 4600, wholesale: { city: 'Barcelona', minimum: 2500, terms: '50% deposit', season: 'SS', reorder: 'Jan 8' }, pipeline: { id: 'wholesale', stageIndex: 3, entered: iso('2026-11-12') }, notes: [{ date: 'Nov 12', text: 'Loves the brass pendant. Deposit paid for spring.' }] },
  { id: 'c25', name: 'Anouk de Vries', company: 'Atelier Noord', email: 'anouk@ateliernoord.example', type: 'Wholesale', status: 'New', lastContact: 'Nov 23', value: 3100, wholesale: { city: 'Amsterdam', minimum: 1800, terms: 'Net 30', season: 'AW', reorder: '—' }, pipeline: { id: 'wholesale', stageIndex: 0, entered: iso('2026-11-23') }, notes: [{ date: 'Nov 23', text: 'Concept store. Asked about leather provenance docs.' }] },
  { id: 'c26', name: 'Leo Fontaine', company: 'Modes du Nord', email: 'leo@modesdunord.example', type: 'Wholesale', status: 'Contacted', lastContact: 'Nov 8', value: 3900, wholesale: { city: 'Lyon', minimum: 3000, terms: 'Net 30', season: 'AW', reorder: '—' }, pipeline: { id: 'wholesale', stageIndex: 2, entered: iso('2026-11-14') }, notes: [{ date: 'Nov 8', text: 'Call booked for Tuesday. Wanted exclusivity in Lyon — declined gently, offered first-look.' }] },
  { id: 'c27', name: 'Sofia Berg', company: 'Villa Berg', email: 'sofia@villaberg.example', type: 'Wholesale', status: 'Wholesale', lastContact: 'Oct 30', value: 6100, wholesale: { city: 'Copenhagen', minimum: 2500, terms: 'Net 30', season: 'AW + SS', reorder: 'Dec 18' }, pipeline: { id: 'wholesale', stageIndex: 4, entered: iso('2026-10-30') }, notes: [{ date: 'Oct 30', text: 'Largest account. Ships EU-wide. Net 30, always pays on time.' }] },
  { id: 'c28', name: 'Yuki Mori', company: 'Mori General Store', email: 'yuki@morigeneral.example', type: 'Wholesale', status: 'New', lastContact: 'Nov 25', value: 2800, wholesale: { city: 'Kyoto', minimum: 1500, terms: 'Card on order', season: 'AW', reorder: '—' }, pipeline: { id: 'wholesale', stageIndex: 0, entered: iso('2026-11-25') }, notes: [{ date: 'Nov 25', text: 'Found us via the lookbook. Deliberate, careful questions.' }] },
  { id: 'c29', name: 'Nadia Petrov', company: 'Common Thread', email: 'nadia@commonthread.example', type: 'Wholesale', status: 'Contacted', lastContact: 'Nov 14', value: 2200, wholesale: { city: 'Berlin', minimum: 1000, terms: 'Net 60', season: 'SS', reorder: '—' }, pipeline: { id: 'wholesale', stageIndex: 1, entered: iso('2026-11-14') }, notes: [{ date: 'Nov 14', text: 'Curated marketplace. Lower margin but good exposure. Considering.' }] },
  { id: 'c30', name: 'Alistair Moore', company: 'The Gable', email: 'alistair@thegable.example', type: 'Wholesale', status: 'Wholesale', lastContact: 'Oct 21', value: 5400, wholesale: { city: 'London', minimum: 3000, terms: 'Net 30', season: 'AW + SS', reorder: 'Dec 5' }, pipeline: { id: 'wholesale', stageIndex: 4, entered: iso('2026-10-21') }, notes: [{ date: 'Oct 21', text: 'Second season with us. Autumn reorder settled.' }] },
  { id: 'c31', name: 'Freya Holm', company: 'Holm Provisions', email: 'freya@holmprovisions.example', type: 'Wholesale', status: 'New', lastContact: 'Nov 26', value: 1500, wholesale: { city: 'Portland, ME', minimum: 800, terms: 'Net 30', season: 'AW', reorder: '—' }, pipeline: { id: 'wholesale', stageIndex: 0, entered: iso('2026-11-26') }, notes: [{ date: 'Nov 26', text: 'General store in coastal Maine. Perfect fit for the card wallets. Inbound form lead.' }] },
  { id: 'c32', name: 'Greta Kohl', company: 'Laden Zwei', email: 'greta@ladenzwei.example', type: 'Wholesale', status: 'Contacted', lastContact: 'Oct 9', value: 2600, wholesale: { city: 'Hamburg', minimum: 1500, terms: 'Net 30', season: 'AW', reorder: '—' }, pipeline: { id: 'wholesale', stageIndex: 2, entered: iso('2026-10-12') }, notes: [{ date: 'Oct 9', text: 'Sample call went well, then silence. No reply in 30 days after the pitch — gone quiet.' }] },

  // ---------- PRESS & COLLAB (8) ----------
  { id: 'c33', name: 'Priya Raman', company: 'The Fold Magazine', email: 'priya@thefold.example', type: 'Press/Collab', status: 'Contacted', lastContact: 'Nov 19', value: 0, press: { outlet: 'The Fold Magazine', lastPitch: 'Nov 19', rights: 'Editorial, with credit', pressStatus: 'Interview scheduled' }, pipeline: { id: 'press', stageIndex: 2, entered: iso('2026-11-19') }, nextStep: { text: 'Send lookbook for the interview', due: 'Nov 28' }, notes: [{ date: 'Nov 19', text: 'Interview request for a slow craft feature.' }] },
  { id: 'c34', name: 'Marcus Reed', company: 'Field Notes Journal', email: 'marcus@fieldnotes.example', type: 'Press/Collab', status: 'New', lastContact: 'Nov 25', value: 0, press: { outlet: 'Field Notes Journal (podcast)', lastPitch: '—', rights: '—', pressStatus: 'Inbound' }, pipeline: { id: 'press', stageIndex: 0, entered: iso('2026-11-25') }, notes: [{ date: 'Nov 25', text: 'Podcast inquiry about small-batch production.' }] },
  { id: 'c35', name: 'Daniel Kim', company: 'Slow Made Co.', email: 'daniel@slowmade.example', type: 'Press/Collab', status: 'Contacted', lastContact: 'Oct 15', value: 0, press: { outlet: 'Slow Made newsletter', lastPitch: 'Oct 10', rights: 'Full usage, both directions', pressStatus: 'Published Oct 20' }, pipeline: { id: 'press', stageIndex: 3, entered: iso('2026-10-20') }, notes: [{ date: 'Oct 20', text: 'Newsletter feature ran. Small spike in website traffic after.' }] },
  { id: 'c36', name: 'Lucy Fairbanks', company: 'Caméra Observation', email: 'lucy@cameraobs.example', type: 'Press/Collab', status: 'Contacted', lastContact: 'Nov 2', value: 0, press: { outlet: 'Caméra Observation', lastPitch: 'Oct 20', rights: 'Negotiating', pressStatus: 'In conversation' }, pipeline: { id: 'press', stageIndex: 2, entered: iso('2026-11-2') }, notes: [{ date: 'Nov 2', text: 'Photographer proposing a coastal shoot collab. Rights still under discussion.' }] },
  { id: 'c37', name: 'Hettie Grant', company: 'The Craft Desk', email: 'hettie@thecraftdesk.example', type: 'Press/Collab', status: 'Contacted', lastContact: 'Oct 4', value: 0, press: { outlet: 'The Craft Desk', lastPitch: 'Sep 28', rights: 'Editorial, with credit', pressStatus: 'Pitched — no reply' }, pipeline: { id: 'press', stageIndex: 1, entered: iso('2026-09-28') }, notes: [{ date: 'Oct 4', text: 'Pitched the atelier story. No reply in 30 days after the pitch — gone quiet.' }] },
  { id: 'c38', name: 'Sol Achebe', company: 'Making Sound', email: 'sol@makingsound.example', type: 'Press/Collab', status: 'New', lastContact: 'Nov 20', value: 0, press: { outlet: 'Making Sound (podcast)', lastPitch: '—', rights: '—', pressStatus: 'Idea stage' }, pipeline: { id: 'press', stageIndex: 0, entered: iso('2026-11-20') }, notes: [{ date: 'Nov 20', text: 'Idea: a mini-episode on handwork as slow business. Need to draft the pitch.' }] },
  { id: 'c39', name: 'Ingrid Falk', company: 'Nord Journal', email: 'ingrid@nordjournal.example', type: 'Press/Collab', status: 'Contacted', lastContact: 'Nov 11', value: 0, press: { outlet: 'Nord Journal', lastPitch: 'Nov 11', rights: 'Editorial, with credit', pressStatus: 'Waiting on editor' }, pipeline: { id: 'press', stageIndex: 2, entered: iso('2026-11-11') }, notes: [{ date: 'Nov 11', text: 'Editor liked the brass jewelry piece. Waiting on the winter issue calendar.' }] },
  { id: 'c40', name: 'Caleb Stone', company: 'Stone & Feature', email: 'caleb@stonefeature.example', type: 'Press/Collab', status: 'Contacted', lastContact: 'Oct 22', value: 0, press: { outlet: 'Stone & Feature', lastPitch: 'Oct 22', rights: 'Usage for 12 months', pressStatus: 'Published Nov 1' }, pipeline: { id: 'press', stageIndex: 3, entered: iso('2026-11-1') }, notes: [{ date: 'Nov 1', text: 'Feature published. Sent traffic numbers as a thank-you.' }] },
]

function withTimelines(s: Seed[]): Contact[] {
  const rand = mulberry(99)
  return s.map((c) => {
    const timeline: Contact['timeline'] = (c.timeline ?? []).slice()
    for (const n of c.notes) timeline.push({ kind: 'note', date: n.date, text: n.text })
    if (c.type === 'Retail' && c.retail) {
      for (const o of c.retail.orders) {
        const m = o.match(/— (.+)$/)
        timeline.push({ kind: 'order', date: m ? m[1] : '', text: o })
      }
      timeline.push({ kind: 'email', date: c.lastContact, text: `Email exchange — ${c.name.split(' ')[0]}` })
    } else if (c.type === 'Wholesale') {
      timeline.push({ kind: 'email', date: c.lastContact, text: `Email exchange — ${c.name.split(' ')[0]}` })
    } else if (c.type === 'Press/Collab' && c.press && c.press.lastPitch !== '—') {
      timeline.push({ kind: 'email', date: c.press.lastPitch, text: `Pitch sent to ${c.press.outlet}` })
    }
    if (c.pipeline) {
      const stages = PIPELINE_STAGES[c.pipeline.id]
      timeline.push({ kind: 'stage', date: c.lastContact, text: `Moved to ${stages[c.pipeline.stageIndex]}` })
    }
    // newest first
    const parse = (d: string) => (d ? new Date(`${d} 2026`).getTime() || 0 : 0)
    timeline.sort((a, b) => parse(b.date) - parse(a.date))
    void rand
    return { ...c, timeline } as Contact
  })
}

export const SEED_CONTACTS: Contact[] = withTimelines(SEEDS)

export function contactTypeForInquiry(t: string): ContactType {
  if (t === 'Wholesale') return 'Wholesale'
  if (t === 'Press') return 'Press/Collab'
  return 'Retail'
}

export function pipelineForType(t: ContactType): 'wholesale' | 'press' | 'custom' | undefined {
  if (t === 'Wholesale') return 'wholesale'
  if (t === 'Press/Collab') return 'press'
  return undefined
}

export const SUGGESTED_QUESTIONS = [
  'Which batch sold best?',
  "What's my margin by channel?",
  'Who are my top customers?',
  'Which leads should I follow up with?',
  'How did this month compare to last?',
]
