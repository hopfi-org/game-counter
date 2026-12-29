import { useState } from 'preact/hooks'
import type { EintragEingabe, Id, Spieler } from '../domain'
import { anzeige, LEER, zahl, Ziffernblock } from './Ziffernblock'
import type { Wert } from './Ziffernblock'

interface Props {
  spieler: readonly Spieler[]
  /** Spiel mit Phasen: pro Spieler „Phase geschafft“ abfragen. */
  mitPhasen: boolean
  onSpeichern: (eingaben: Record<Id, EintragEingabe>) => void
  onAbbrechen: () => void
}

/** Fragt die Spieler der Reihe nach ab; gespeichert wird erst am Ende. */
export function Rundeneingabe({ spieler, mitPhasen, onSpeichern, onAbbrechen }: Props) {
  const [index, setIndex] = useState(0)
  const [werte, setWerte] = useState<Record<Id, Wert>>({})
  const [phasen, setPhasen] = useState<Record<Id, boolean>>({})
  const aktuell = spieler[index]
  const wert = werte[aktuell.id] ?? LEER
  const letzter = index === spieler.length - 1

  const speichern = () =>
    onSpeichern(
      Object.fromEntries(
        spieler.map((s) => [s.id, { punkte: zahl(werte[s.id] ?? LEER), phaseGeschafft: mitPhasen && !!phasen[s.id] }]),
      ),
    )
  const weiter = () => (letzter ? speichern() : setIndex(index + 1))

  return (
    <div class="eingabe" role="dialog" aria-modal="true" aria-label="Neue Runde">
      <p class="eingabe-fortschritt">
        Spieler {index + 1} von {spieler.length}
      </p>
      <h2 class="eingabe-kuerzel" aria-live="polite">
        {aktuell.kuerzel}
      </h2>
      <p class="eingabe-name">{aktuell.name}</p>
      <output class={`eingabe-wert${wert.ziffern ? '' : ' leer'}`} aria-label="Punktwert">
        {anzeige(wert)}
      </output>
      {mitPhasen && (
        <label class="eingabe-phase">
          <input
            type="checkbox"
            checked={!!phasen[aktuell.id]}
            onChange={(e) => setPhasen({ ...phasen, [aktuell.id]: e.currentTarget.checked })}
          />
          Phase geschafft
        </label>
      )}
      <Ziffernblock wert={wert} onChange={(w) => setWerte({ ...werte, [aktuell.id]: w })} onEnter={weiter} />
      <div class="eingabe-aktionen">
        <button type="button" class="knopf" onClick={onAbbrechen}>
          Abbrechen
        </button>
        {index > 0 && (
          <button type="button" class="knopf" onClick={() => setIndex(index - 1)}>
            Zurück
          </button>
        )}
        <button type="button" class="knopf primaer" onClick={weiter}>
          {letzter ? 'Speichern' : 'Weiter'}
        </button>
      </div>
    </div>
  )
}
