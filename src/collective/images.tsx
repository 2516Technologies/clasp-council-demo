import type { Member } from '@/collective/data'
import { MEMBERS } from '@/collective/data'
import { useStore } from '@/store'

export const CAT_COLORS: Record<Member['category'], string> = {
  Optical: '#B5654A',
  Jewelry: '#1F3A5F',
  Footwear: '#6B8F71',
  Handbags: '#C9962B',
  'Hats and hair': '#7A3E65',
  'Belts and small leather goods': '#3E8FB0',
  Materials: '#7A5230',
  'Other accessories': '#111111',
}

const MEMBER_TYPES: Record<string, 'Individual' | 'Organization'> = {
  m5: 'Individual',
  m6: 'Individual',
  m10: 'Individual',
  m11: 'Individual',
  m15: 'Individual',
  m18: 'Individual',
  m23: 'Individual',
  m25: 'Individual',
}

export const memberType = (id: string): 'Individual' | 'Organization' => MEMBER_TYPES[id] ?? 'Organization'

export const catColor = (category: Member['category']): string => CAT_COLORS[category]

const hash = (s: string): number => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973
  return h
}

const SKINS = ['#E8C39E', '#D9A066', '#B07B4F', '#8C5A33']
const HAIRS = ['#2B2118', '#5C3A21', '#8C6239', '#3B3B3B', '#A65E2E']

/** Geometric logo mark, distinct per member id. Fits inside the box (no crop). */
export function OrgLogo({ id, brand, category, className }: { id: string; brand: string; category: Member['category']; className?: string }) {
  const h = hash(id + brand)
  const c = CAT_COLORS[category]
  const variant = h % 4
  const accent = h % 2 ? '#111111' : '#B5654A'
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label={`${brand} logo`}>
      {variant === 0 && (
        <>
          <circle cx="24" cy="24" r="17" fill="none" stroke={c} strokeWidth="3" />
          <circle cx="24" cy="24" r="9" fill={accent} />
        </>
      )}
      {variant === 1 && (
        <>
          <rect x="9" y="9" width="30" height="30" rx="4" fill="none" stroke={c} strokeWidth="3" />
          <path d="M24 14 L34 34 H14 Z" fill={accent} />
        </>
      )}
      {variant === 2 && (
        <>
          <rect x="8" y="12" width="32" height="6" rx="3" fill={c} />
          <rect x="8" y="22" width="32" height="6" rx="3" fill={accent} />
          <rect x="8" y="32" width="32" height="6" rx="3" fill={c} />
        </>
      )}
      {variant === 3 && (
        <>
          <path d="M24 7 L41 24 L24 41 L7 24 Z" fill="none" stroke={c} strokeWidth="3" />
          <circle cx="24" cy="24" r="7" fill={accent} />
        </>
      )}
    </svg>
  )
}

/** Illustrated headshot — stylized bust, no real-person photo. Fills the circle. */
export function PersonAvatar({ id, brand, className }: { id: string; brand: string; className?: string }) {
  const h = hash(id + brand)
  const skin = SKINS[h % SKINS.length]
  const hair = HAIRS[(h >> 2) % HAIRS.length]
  const style = h % 3
  const bg = ['#F3E9DC', '#EAE3D2', '#E6EDE4'][h % 3]
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label={`${brand} portrait`}>
      <rect width="48" height="48" fill={bg} />
      <circle cx="24" cy="52" r="20" fill={hair} />
      <rect x="17" y="30" width="14" height="10" rx="5" fill={skin} />
      <circle cx="24" cy="21" r="10" fill={skin} />
      {style === 0 && <path d="M13 22 Q13 8 24 8 Q35 8 35 22 L35 17 Q35 12 24 12 Q13 12 13 17 Z" fill={hair} />}
      {style === 1 && (
        <>
          <path d="M13 23 Q12 10 24 10 Q36 10 35 23 L33 15 Q24 10 15 15 Z" fill={hair} />
          <circle cx="24" cy="8" r="5" fill={hair} />
        </>
      )}
      {style === 2 && <path d="M14 20 Q15 10 24 10 Q33 10 34 20 L34 24 L31 16 Q24 12 17 16 L14 24 Z" fill={hair} />}
    </svg>
  )
}

export function InitialsCircle({ brand, category, size, className }: { brand: string; category: Member['category']; size: number; className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full text-white font-medium shrink-0 ${className ?? ''}`}
      style={{ width: size, height: size, background: CAT_COLORS[category], fontSize: Math.max(9, size * 0.36) }}
      aria-hidden
    >
      {initials(brand)}
    </span>
  )
}

const initials = (brand: string) =>
  brand
    .replace(/&/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

/**
 * The member's image at any size. Circle for individuals, rounded square for
 * organizations. A member's own uploaded image (headshot or logo) wins.
 */
export function MemberImage({ member, size, className }: { member: Member; size: number; className?: string }) {
  const { memberImages } = useStore()
  const uploaded = memberImages[member.id]
  const individual = memberType(member.id) === 'Individual'
  const shape = individual ? 'rounded-full' : 'rounded-lg'
  const wrap = `inline-flex items-center justify-center overflow-hidden shrink-0 bg-oat border border-softline ${shape} ${className ?? ''}`
  if (uploaded) {
    return <img src={uploaded} alt={`${member.brand} ${individual ? 'headshot' : 'logo'}`} className={`${wrap} object-cover`} style={{ width: size, height: size }} />
  }
  if (individual) {
    return (
      <span className={wrap} style={{ width: size, height: size, borderRadius: '9999px' }}>
        <PersonAvatar id={member.id} brand={member.brand} className="w-full h-full" />
      </span>
    )
  }
  if (member.you) {
    return <span className={wrap} style={{ width: size, height: size }}><OrgLogo id={member.id} brand={member.brand} category={member.category} className="w-[72%] h-[72%]" /></span>
  }
  return (
    <span className={wrap} style={{ width: size, height: size }}>
      <OrgLogo id={member.id} brand={member.brand} category={member.category} className="w-[72%] h-[72%]" />
    </span>
  )
}

export { initials as memberInitials, MEMBERS }
