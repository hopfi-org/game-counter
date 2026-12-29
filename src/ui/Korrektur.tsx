import { useState } from 'preact/hooks'
import type { Eintrag, Spieler } from '../domain'
import { anzeige, wertAus, zahl, Ziffernblock } from './Ziffernblock'

interface Props {
  spieler: Spieler
  runde: number
  eintrag: Eintrag
  onSpeichern: (eintrag: Eintrag) => void
  onAbbrechen: () => void
}

/** Korrigiert genau einen Punktwert einer vergangenen Runde. */
export function Korrektur({ spieler, runde, eintrag, onSpeichern, onAbbrechen }: Props) {
  const [wert, setWert] = useState(() => wertAus(eintrag.punkte))
  const speichern = () => onSpeichern({ ...eintrag, punkte: zahl(wert) })

  return (
    <div class="eingabe" role="dialog" aria-modal="true" aria-label="Punktwert korrigieren">
      <p class="eingabe-fortschritt">Runde {runde + 1} korrigieren</p>
      <h2 class="eingabe-kuerzel">{spieler.kuerzel}</h2>
      <p class="eingabe-name">{spieler.name}</p>
      <output class={`eingabe-wert${wert.ziffern ? '' : ' leer'}`} aria-label="Punktwert">
        {anzeige(wert)}
      </output>
      <Ziffernblock wert={wert} onChange={setWert} onEnter={speichern} />
      <div class="eingabe-aktionen">
        <button type="button" class="knopf" onClick={onAbbrechen}>
          Abbrechen
        </button>
        <button type="button" class="knopf primaer" onClick={speichern}>
          Speichern
        </button>
      </div>
    </div>
  )
}
