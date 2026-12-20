import { BarChart3, BookOpen, ClipboardList, FileText, ListChecks, Megaphone, type LucideIcon } from 'lucide-react'
import { PageHeading } from '@/council/parts'
import { FEATURE_REQUESTS } from '@/council/staff'

const ICONS: Record<string, LucideIcon> = {
  fr1: Megaphone,
  fr2: FileText,
  fr3: ListChecks,
  fr4: BarChart3,
  fr5: BookOpen,
}

export function CouncilRequestFeature() {
  return (
    <div>
      <PageHeading eyebrow="Available on request" title="Request a feature" description="Not built yet. Tell us what you want next." />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {FEATURE_REQUESTS.map((f) => {
          const Icon = ICONS[f.id] ?? FileText
          return (
            <article key={f.id} className="flex flex-col rounded-xl border border-hairline bg-greyf p-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-charcoal/8 text-grey2"><Icon size={18} strokeWidth={1.5} /></span>
              <h2 className="mt-3 font-serif text-lg text-charcoal">{f.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-charcoal/60">{f.note}</p>
            </article>
          )
        })}
      </div>
      <p className="mt-8 max-w-2xl text-sm text-charcoal/70">Interested in any of these? Let's talk.</p>
      <p className="mt-4 max-w-2xl rounded-xl border border-hairline bg-greyf px-5 py-4 text-sm leading-relaxed text-charcoal/65">
        Customizations are also offered. We can build features around how your team works.
      </p>
    </div>
  )
}
