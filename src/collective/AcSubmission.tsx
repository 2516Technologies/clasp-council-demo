import { useMemo, useState } from 'react'
import { Send, Check, Eye } from 'lucide-react'
import { useStore } from '@/store'
import type { AcSubmission, AcSubmissionType } from '@/data/context'
import { Modal } from '@/components/ui'

export const AC_TYPES: AcSubmissionType[] = [
  'Event',
  'Co-hosted pop-up',
  'Collaboration',
  'Request',
  'Group order',
  'Talent request',
  'Product launch',
  'Press release',
  'Profile update',
]

export type AcPrefill = {
  type: AcSubmissionType
  headline: string
  description: string
  link?: string
}

/**
 * Shared "Submit to the Council" popup. The type and details arrive prefilled from
 * wherever the member clicked. Sending keeps the existing flow: a prefilled
 * email the member reviews and sends. No CRM contacts or customer data ever
 * goes to Ac — only the headline, description and link below.
 */
export function AcSubmissionModal({ prefill, onClose }: { prefill: AcPrefill; onClose: () => void }) {
  const { addAcSubmission, markSubmissionSent } = useStore()
  const [previewing, setPreviewing] = useState(false)
  const [savedId, setSavedId] = useState<string | null>(null)
  const [f, setF] = useState(() => ({
    type: prefill.type,
    headline: prefill.headline,
    description: prefill.description,
    link: prefill.link ?? '',
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }))
  const descOk = f.description.length <= 300

  const email = useMemo(() => {
    const subject = `Ac submission — ${f.type}: ${f.headline}`
    const body = [
      `Type: ${f.type}`,
      `Headline: ${f.headline}`,
      ``,
      f.description,
      ``,
      f.link ? `Link: ${f.link}` : '',
      f.date ? `Date: ${f.date}` : '',
      ``,
      `— Wren & Hollis via Clasp`,
    ]
      .filter((l) => l !== '')
      .join('\n')
    return { subject, body }
  }, [f])

  const save = (status: 'Draft' | 'Sent') => {
    if (!f.headline.trim() || !f.description.trim() || !descOk) return
    const id = addAcSubmission({ ...f, pressList: false, status })
    if (status === 'Sent') {
      // The prefilled email opens for the member to review and send; Ac never receives CRM contacts.
      window.location.href = `mailto:?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`
      markSubmissionSent(id)
    }
    setSavedId(id)
  }

  return (
    <Modal open onClose={onClose} label="Submit to the Council" wide>
      <div className="p-6 sm:p-8">
        {savedId ? (
          <div className="text-center py-8">
            <Check size={26} strokeWidth={1.5} className="mx-auto text-moss" />
            <h2 className="font-serif text-2xl text-charcoal mt-4">Submission saved</h2>
            <p className="mt-2 text-sm text-charcoal/65 max-w-sm mx-auto leading-relaxed">Find it under Submit to the Council in Accessories Council Community. Drafts can be opened in your email app any time.</p>
            <button onClick={onClose} className="mt-6 w-full max-w-xs rounded-md bg-charcoal px-5 py-3 text-[12px] uppercase tracking-[0.16em] text-warmwhite hover:bg-clay transition-colors focus-ring">Done</button>
          </div>
        ) : previewing ? (
          <>
            <h2 className="font-serif text-2xl text-charcoal">Preview</h2>
            <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-clay">This is exactly what the Council receives. No CRM contacts or customer data.</p>
            <div className="mt-5 rounded-lg border border-softline bg-oat/60 p-4">
              <p className="text-xs text-charcoal/80"><span className="text-charcoal/50">Subject:</span> {email.subject}</p>
              <pre className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-charcoal/70 font-sans">{email.body}</pre>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => {
                  const id = addAcSubmission({ ...f, pressList: false, status: 'Sent' })
                  window.location.href = `mailto:?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`
                  markSubmissionSent(id)
                  onClose()
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring"
              >
                <Send size={13} /> Open in email to send
              </button>
              <button onClick={() => setPreviewing(false)} className="rounded-md border border-softline px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring">Back to edit</button>
            </div>
          </>
        ) : (
          <>
            <h2 className="font-serif text-2xl text-charcoal">Submit to the Council</h2>
            <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-clay">Prefilled from where you clicked. Review, then send by email.</p>
            <form
              className="mt-5 space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                setPreviewing(true)
              }}
            >
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Type</span>
                  <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as AcSubmissionType })} className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring">
                    {AC_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11px] uppercase tracking-[0.14em] text-charcoal/55">Date</span>
                  <input value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} placeholder="Dec 12" className="mt-1.5 w-full rounded-md border border-softline px-3 py-2.5 text-sm focus-ring" />
                </label>
              </div>
              <input required value={f.headline} onChange={(e) => setF({ ...f, headline: e.target.value })} placeholder="Headline" className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              <div>
                <textarea
                  required
                  rows={3}
                  value={f.description}
                  onChange={(e) => setF({ ...f, description: e.target.value.slice(0, 300) })}
                  placeholder="Short description"
                  className={`w-full rounded-md border px-3.5 py-2.5 text-sm resize-none focus-ring ${descOk ? 'border-softline' : 'border-clay'}`}
                />
                <p className={`mt-1 text-right text-[11px] ${descOk ? 'text-charcoal/45' : 'text-clay'}`}>{f.description.length}/300</p>
              </div>
              <input value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} placeholder="Link (optional)" className="w-full rounded-md border border-softline px-3.5 py-2.5 text-sm focus-ring" />
              <p className="text-[11px] text-charcoal/45 leading-relaxed">The Council receives the headline, description and link only. Never your CRM contacts, customer data or another member's contact details.</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <button type="submit" className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-charcoal px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-warmwhite hover:bg-clay transition-colors focus-ring">
                  <Eye size={13} /> Preview
                </button>
                <button
                  type="button"
                  onClick={() => save('Draft')}
                  disabled={!f.headline.trim() || !f.description.trim() || !descOk}
                  className="rounded-md border border-softline px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/70 hover:border-clay hover:text-clay transition-colors focus-ring disabled:opacity-40"
                >
                  Save as draft
                </button>
                <button type="button" onClick={onClose} className="rounded-md border border-softline px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-charcoal/60 hover:border-clay hover:text-clay transition-colors focus-ring">Cancel</button>
              </div>
            </form>
          </>
        )}
      </div>
    </Modal>
  )
}

export function SubmitToAcButton({ prefill, label = 'Submit to the Council', variant = 'outline' }: { prefill: AcPrefill; label?: string; variant?: 'outline' | 'solid' }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] transition-colors focus-ring whitespace-nowrap ${
          variant === 'solid' ? 'bg-charcoal text-warmwhite hover:bg-clay' : 'border border-softline text-charcoal/70 hover:border-clay hover:text-clay'
        }`}
      >
        <Send size={13} /> {label}
      </button>
      {open && <AcSubmissionModal prefill={prefill} onClose={() => setOpen(false)} />}
    </>
  )
}
