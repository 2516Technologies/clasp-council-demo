import React, { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

/* Scroll-triggered soft fade + rise */
export function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.12 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? 'none' : 'translateY(18px)',
        transition: `opacity 500ms ease ${delay}ms, transform 500ms ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

export function Modal({ open, onClose, children, wide = false, label }: { open: boolean; onClose: () => void; children: React.ReactNode; wide?: boolean; label: string }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label={label}>
      <div className="absolute inset-0 bg-charcoal/40 backdrop-blur-[2px] animate-fade-in" onClick={onClose} />
      <div className={`relative bg-warmwhite w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-md'} h-[100dvh] sm:h-auto max-h-none sm:max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-xl shadow-2xl animate-rise`}>
        {/* Mobile: sticky sheet header with close */}
        <div className="sticky top-0 z-20 flex sm:hidden items-center justify-between px-5 h-14 bg-warmwhite/95 backdrop-blur border-b border-softline">
          <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/60 truncate pr-3">{label}</span>
          <button onClick={onClose} aria-label="Close" className="p-2 -mr-2 shrink-0 text-charcoal/60 hover:text-charcoal transition-colors focus-ring">
            <X size={19} strokeWidth={1.5} />
          </button>
        </div>
        <button onClick={onClose} aria-label="Close" className="hidden sm:flex absolute top-4 right-4 z-10 p-2 rounded-full text-charcoal/60 hover:text-charcoal hover:bg-oat transition-colors focus-ring">
          <X size={18} strokeWidth={1.5} />
        </button>
        {children}
      </div>
    </div>
  )
}

export function Drawer({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: React.ReactNode; label: string }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])
  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} role="dialog" aria-modal="true" aria-label={label} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-charcoal/40 transition-opacity duration-300 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} onClick={onClose} />
      <aside
        className={`absolute inset-x-0 bottom-0 max-h-[88dvh] sm:inset-x-auto sm:right-0 sm:top-0 sm:bottom-0 sm:h-full sm:max-h-none sm:w-full sm:max-w-sm w-full bg-warmwhite shadow-2xl flex flex-col rounded-t-2xl sm:rounded-none transition-transform duration-300 ease-out pointer-events-auto ${open ? 'translate-y-0 sm:translate-x-0' : 'translate-y-full sm:translate-y-0 sm:translate-x-full'}`}
      >
        <div className="mx-auto sm:hidden mt-2 h-1 w-10 rounded-full bg-softline shrink-0" aria-hidden />
        {children}
      </aside>
    </div>
  )
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-softline ${className}`} />
}

export function StatusPill({ status }: { status: string }) {
  const dots: Record<string, string> = {
    New: '#B5654A',
    Contacted: '#9A9A9A',
    Wholesale: '#111111',
    Customer: '#111111',
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-charcoal">
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: dots[status] ?? '#9A9A9A' }} />
      {status}
    </span>
  )
}

export function TypePill({ type }: { type: string }) {
  const dots: Record<string, string> = {
    Retail: '#9A9A9A',
    Wholesale: '#B5654A',
    'Press/Collab': '#6B6B6B',
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-charcoal">
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: dots[type] ?? '#9A9A9A' }} />
      {type}
    </span>
  )
}

export const money = (n: number) => `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`

/* Days since a display date like "Nov 24" (assumes 2026) */
export function daysSince(dateStr: string): number {
  if (!dateStr || dateStr === '—') return 999
  const then = new Date(`${dateStr} 2026`).getTime()
  if (Number.isNaN(then)) return 999
  const now = new Date('2026-11-26T12:00:00')
  return Math.floor((now.getTime() - then) / 86400000)
}

export function daysUntil(dateStr: string): number {
  if (!dateStr || dateStr === '—') return 999
  const then = new Date(`${dateStr} 2026`).getTime()
  if (Number.isNaN(then)) return 999
  const now = new Date('2026-11-26T12:00:00')
  return Math.ceil((then - now.getTime()) / 86400000)
}
