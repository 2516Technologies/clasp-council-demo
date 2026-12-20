export type Staff = { id: string; name: string; first: string; last: string; role: string; email: string }

export const STAFF: Staff[] = [
  { id: 's1', name: 'Karen Giberson', first: 'Karen', last: 'Giberson', role: 'CEO', email: 'karen@accessoriescouncil.org' },
  { id: 's2', name: 'Priya Natarajan', first: 'Priya', last: 'Natarajan', role: 'Membership Director', email: 'priya@accessoriescouncil.org' },
  { id: 's3', name: 'Marcus Lowell', first: 'Marcus', last: 'Lowell', role: 'Events Manager', email: 'marcus@accessoriescouncil.org' },
  { id: 's4', name: 'Dana Okafor', first: 'Dana', last: 'Okafor', role: 'Finance and Operations', email: 'dana@accessoriescouncil.org' },
  { id: 's5', name: 'Elena Brooks', first: 'Elena', last: 'Brooks', role: 'Editorial, Ac Magazine', email: 'elena@accessoriescouncil.org' },
  { id: 's6', name: 'Tom Reyes', first: 'Tom', last: 'Reyes', role: 'Partnerships', email: 'tom@accessoriescouncil.org' },
]

export const initialsOf = (name: string) => name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

export type ConsentType = 'Directory listing' | 'Network visibility' | 'Email communications' | 'Analytics sharing'
export type ConsentSource = 'Invite link' | 'Event signup' | 'Added manually' | 'Speaker series'
export type ConsentRow = { id: string; memberId: string; type: ConsentType; optedIn: string; source: ConsentSource; status: 'Active' | 'Withdrawn' }

export const SEED_CONSENT: ConsentRow[] = [
  'm0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'm12', 'm13', 'm14', 'm15',
  'm16', 'm17', 'm18', 'm19', 'm20', 'm21', 'm22', 'm23', 'm24', 'm25', 'm26', 'm27', 'm28', 'm29', 'm30',
].flatMap((mid, i) => {
  const types: ConsentType[] = ['Directory listing', 'Network visibility', 'Email communications', 'Analytics sharing']
  const sources: ConsentSource[] = ['Invite link', 'Event signup', 'Added manually', 'Speaker series']
  return types.map((t, j) => {
    const k = i * 4 + j
    const withdrawn = ['m7', 'm13'].includes(mid) && t === 'Email communications'
    const months = ['Aug', 'Sep', 'Oct', 'Nov']
    return {
      id: `cl-${k + 1}`,
      memberId: mid,
      type: t,
      optedIn: `${months[k % 4]} ${5 + ((k * 7) % 20)}, 2025`,
      source: sources[(k + Math.floor(k / 7)) % 4],
      status: withdrawn ? 'Withdrawn' : 'Active',
    }
  })
})

export const emailConsentWithdrawn = (memberId: string, log: ConsentRow[]) =>
  log.some((c) => c.memberId === memberId && c.type === 'Email communications' && c.status === 'Withdrawn')

export type Campaign = { id: string; title: string; audience: number; sent: string; open: string; click: string }

export const CAMPAIGNS: Campaign[] = [
  { id: 'cp1', title: 'Spring market week roundup', audience: 124, sent: 'Mar 4', open: '61%', click: '24%' },
  { id: 'cp2', title: 'Atelier registration open', audience: 118, sent: 'Feb 18', open: '58%', click: '31%' },
  { id: 'cp3', title: 'Member survey: wholesale pricing', audience: 124, sent: 'Jan 29', open: '49%', click: '18%' },
  { id: 'cp4', title: 'Holiday pallet share sign up', audience: 97, sent: 'Nov 12', open: '66%', click: '38%' },
]

export type FeatureRequest = { id: string; title: string; note: string }

export const FEATURE_REQUESTS: FeatureRequest[] = [
  { id: 'fr1', title: 'Sponsors and advertisers', note: 'Track Ac Magazine placements, Atelier booths and sponsor invoices.' },
  { id: 'fr2', title: 'Board report export', note: 'One click PDF of members, connections, traffic and attendance.' },
  { id: 'fr3', title: 'Member applications', note: 'An intake queue for new members with approve or decline.' },
  { id: 'fr4', title: 'Surveys and polls', note: 'Quick member polls with response rates.' },
  { id: 'fr5', title: 'Resource library', note: 'Shared documents like buyer lists and vendor guides.' },
]
