import { ArrowLeft } from 'lucide-react'
import { initialsOf } from '@/council/staff'

export function AccessBadge({ kind }: { kind: 'included' | 'addon' }) {
  if (kind === 'included') {
    return <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-white whitespace-nowrap"><span className="w-1.5 h-1.5 rounded-full bg-white/70" /> Included</span>
  }
  return <span className="inline-flex items-center rounded-full bg-plum px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-white whitespace-nowrap">Add-on</span>
}

export function StaffAvatar({ name, size = 32 }: { name: string; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-plum text-white font-medium"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      aria-hidden
    >
      {initialsOf(name)}
    </span>
  )
}

export function PageHeading({ eyebrow, title, description, badge }: { eyebrow: string; title: string; description: string; badge?: 'included' | 'addon' }) {
  return <div><div className="flex flex-wrap items-center gap-3"><p className="text-[11px] uppercase tracking-[0.2em] text-clay">{eyebrow}</p>{badge && <AccessBadge kind={badge} />}</div><h1 className="mt-1 font-serif text-3xl text-charcoal">{title}</h1><p className="mt-1 max-w-2xl text-sm text-charcoal/55">{description}</p></div>
}

export function Toast({ msg }: { msg: string }) {
  return <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-charcoal px-5 py-2.5 text-sm text-warmwhite shadow-lg" role="status">{msg}</div>
}

export function BackButton({ onClick, disabled = false, label = 'Back' }: { onClick: () => void; disabled?: boolean; label?: string }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors focus-ring ${disabled ? 'cursor-not-allowed border-softline/70 text-charcoal/30' : 'border-softline text-charcoal/65 hover:border-clay hover:text-clay'}`}
    >
      <ArrowLeft size={13} strokeWidth={1.75} /> {label}
    </button>
  )
}
