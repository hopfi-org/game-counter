import { useEffect, useState } from 'preact/hooks'
import type { Spieler } from '../domain'

/** Kürzel, das beim Antippen ca. 2 s den vollen Namen zeigt; am Desktop zusätzlich per Hover. */
export function Kuerzel({ spieler, zusatz }: { spieler: Spieler; zusatz?: string }) {
  const [offen, setOffen] = useState(false)

  useEffect(() => {
    if (!offen) return
    const t = setTimeout(() => setOffen(false), 2000)
    return () => clearTimeout(t)
  }, [offen])

  return (
    <span class="kuerzel">
      <button type="button" class="kuerzel-knopf" title={spieler.name} onClick={() => setOffen(true)}>
        {spieler.kuerzel}
        {zusatz && <span class="kuerzel-zusatz"> · {zusatz}</span>}
      </button>
      {offen && (
        <span role="tooltip" class="tooltip">
          {spieler.name}
        </span>
      )}
    </span>
  )
}
