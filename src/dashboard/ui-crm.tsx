import { useState } from 'react'
import { CheckSquare, Square } from 'lucide-react'

export function Checkbox({ onToggle }: { onToggle: () => void }) {
  const [checked, setChecked] = useState(false)
  return (
    <button
      onClick={() => {
        setChecked(true)
        setTimeout(onToggle, 250)
      }}
      aria-label="Mark follow-up complete"
      className="shrink-0 text-charcoal/40 hover:text-moss transition-colors focus-ring rounded-sm"
    >
      {checked ? <CheckSquare size={18} className="text-moss" /> : <Square size={18} />}
    </button>
  )
}
