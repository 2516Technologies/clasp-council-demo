import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { Modal } from '@/components/ui'
import type { Contact } from '@/data/types'

export function NudgeModal({ contact, onClose }: { contact: Contact; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const first = contact.name.split(' ')[0]
  const outlet = contact.press?.outlet && contact.press.outlet !== '—' ? contact.press.outlet : contact.company !== '—' ? contact.company : ''

  const draft =
    outlet
      ? `Hi ${first},\n\nIt's Wren & Hollis — we shared our line sheet and a few samples with ${outlet} a little while back. I know the season gets busy, so no hurry at all.\n\nIf it's useful, I can send our spring lookbook when it's ready, or a shorter summary of what's new. Either way, thank you for taking a look.\n\nWarmly,\nThe studio at Wren & Hollis`
      : `Hi ${first},\n\nIt's Wren & Hollis — we were in touch a little while back and I wanted to say hello again. I know how full an inbox can get.\n\nIf our leather and brass pieces would still be useful to you, I'd be glad to send the current line sheet or answer any questions. And if the timing isn't right, no worries at all.\n\nWarmly,\nThe studio at Wren & Hollis`

  return (
    <Modal open onClose={onClose} label="Draft nudge">
      <div className="p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-charcoal">A gentle nudge to {first}</h2>
        <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-clay">Draft — edit before sending</p>
        <pre className="mt-5 whitespace-pre-wrap rounded-lg bg-oat/70 border border-softline p-4 text-sm leading-relaxed text-charcoal/85 font-sans">{draft}</pre>
        <div className="mt-5 flex gap-3">
          <button
            onClick={() => {
              navigator.clipboard?.writeText(draft).catch(() => {})
              setCopied(true)
              setTimeout(() => setCopied(false), 1500)
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-md border border-softline px-4 py-2.5 text-[12px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy draft'}
          </button>
          <button onClick={onClose} className="flex-1 rounded-md bg-charcoal px-4 py-2.5 text-[12px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
            Done
          </button>
        </div>
      </div>
    </Modal>
  )
}
