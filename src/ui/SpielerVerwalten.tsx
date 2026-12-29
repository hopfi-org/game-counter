import { useState } from 'preact/hooks'
import { DomaenenFehler, entferneSpieler, fuegeSpielerHinzu, schlageKuerzelVor } from '../domain'
import type { Partie } from '../domain'

/** Spieler einer laufenden Partie hinzufügen (Nachzügler) oder entfernen. */
export function SpielerVerwalten({
  partie,
  onAendern,
  onSchliessen,
}: {
  partie: Partie
  onAendern: (p: Partie) => void
  onSchliessen: () => void
}) {
  const [name, setName] = useState('')
  const [kuerzel, setKuerzel] = useState('')
  const [kuerzelFest, setKuerzelFest] = useState(false)
  const [fehler, setFehler] = useState<string>()
  const vergeben = partie.spieler.map((s) => s.kuerzel)

  const versuche = (aenderung: () => Partie) => {
    try {
      onAendern(aenderung())
      setFehler(undefined)
      return true
    } catch (err) {
      if (err instanceof DomaenenFehler) setFehler(err.message)
      else throw err
      return false
    }
  }

  const hinzufuegen = (e: Event) => {
    e.preventDefault()
    if (versuche(() => fuegeSpielerHinzu(partie, { name, kuerzel }))) {
      setName('')
      setKuerzel('')
      setKuerzelFest(false)
    }
  }

  return (
    <div class="eingabe" role="dialog" aria-modal="true" aria-label="Spieler verwalten">
      <h2>Spieler</h2>
      <ul class="karten" aria-label="Spieler der Partie">
        {partie.spieler.map((s) => (
          <li key={s.id} class="karte">
            <div class="inhalt">
              <strong>{s.kuerzel}</strong>
              <small>{s.name}</small>
            </div>
            <button
              type="button"
              class="knopf gefahr"
              aria-label={`${s.name} entfernen`}
              onClick={() => versuche(() => entferneSpieler(partie, s.id))}
            >
              Entfernen
            </button>
          </li>
        ))}
      </ul>
      {fehler && (
        <p role="alert" class="fehler">
          {fehler}
        </p>
      )}
      <form class="formular" onSubmit={hinzufuegen}>
        <fieldset>
          <legend>Spieler hinzufügen</legend>
          <p class="hinweis-text">Nimmt ab der nächsten Runde teil.</p>
          <div class="spielerzeile">
            <input
              aria-label="Name des neuen Spielers"
              placeholder="Name"
              value={name}
              autocomplete="off"
              onInput={(e) => {
                const n = e.currentTarget.value
                setName(n)
                if (!kuerzelFest) setKuerzel(schlageKuerzelVor(n, vergeben))
              }}
            />
            <input
              class="kuerzel-feld"
              aria-label="Kürzel des neuen Spielers"
              placeholder="Kürzel"
              value={kuerzel}
              maxLength={4}
              autocomplete="off"
              onInput={(e) => {
                setKuerzel(e.currentTarget.value)
                setKuerzelFest(true)
              }}
            />
          </div>
          <button type="submit" class="knopf">
            Hinzufügen
          </button>
        </fieldset>
      </form>
      <div class="eingabe-aktionen">
        <button type="button" class="knopf primaer" onClick={onSchliessen}>
          Fertig
        </button>
      </div>
    </div>
  )
}
