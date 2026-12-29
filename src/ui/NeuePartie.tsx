import { useState } from 'preact/hooks'
import { DomaenenFehler, kuerzelFehler, legePartieAn, schlageKuerzelVor } from '../domain'
import type { SeitenProps } from './App'
import { navigiere, pfad } from './navigation'

interface Zeile {
  schluessel: number
  name: string
  kuerzel: string
  /** Kürzel wurde von Hand geändert und folgt dem Namen nicht mehr. */
  kuerzelFest: boolean
}

let naechsterSchluessel = 1
function leereZeile(): Zeile {
  return { schluessel: naechsterSchluessel++, name: '', kuerzel: '', kuerzelFest: false }
}

export function NeuePartie({ zustand, setZustand }: SeitenProps) {
  const [spielId, setSpielId] = useState(zustand.spiele[0]?.id ?? '')
  const [zeilen, setZeilen] = useState<Zeile[]>(() => [leereZeile()])
  const [fehler, setFehler] = useState<string>()

  const aendere = (i: number, aenderung: Partial<Zeile>) =>
    setZeilen((alt) => {
      const neu = alt.map((z, j) => (j === i ? { ...z, ...aenderung } : z))
      const z = neu[i]
      if (!z.kuerzelFest) {
        const vergeben = neu.filter((_, j) => j !== i).map((v) => v.kuerzel)
        neu[i] = { ...z, kuerzel: schlageKuerzelVor(z.name, vergeben) }
      }
      return neu
    })

  const starte = (e: Event) => {
    e.preventDefault()
    try {
      const { zustand: neu, partie } = legePartieAn(zustand, spielId, zeilen)
      setZustand(neu)
      navigiere({ seite: 'partie', id: partie.id }, true)
    } catch (err) {
      if (err instanceof DomaenenFehler) setFehler(err.message)
      else throw err
    }
  }

  return (
    <main class="seite">
      <header class="kopf">
        <a class="zurueck" href={pfad({ seite: 'uebersicht' })} aria-label="Zurück zur Übersicht">
          ‹
        </a>
        <h1>Neue Partie</h1>
      </header>
      <form onSubmit={starte} class="formular">
        <div class="feld">
          <label for="spielwahl">Spiel</label>
          <select id="spielwahl" value={spielId} onChange={(e) => setSpielId(e.currentTarget.value)}>
            {zustand.spiele.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <fieldset class="spielerliste">
          <legend>Spieler</legend>
          <ol>
            {zeilen.map((z, i) => {
              const nr = i + 1
              const kollision =
                z.kuerzel.trim() !== ''
                  ? kuerzelFehler(z.kuerzel, zeilen.slice(0, i).map((v) => v.kuerzel))
                  : undefined
              return (
                <li key={z.schluessel} class="spielerzeile">
                  <input
                    aria-label={`Name von Spieler ${nr}`}
                    placeholder="Name"
                    value={z.name}
                    autocomplete="off"
                    onInput={(e) => aendere(i, { name: e.currentTarget.value })}
                  />
                  <input
                    class="kuerzel-feld"
                    aria-label={`Kürzel von Spieler ${nr}`}
                    aria-invalid={kollision ? 'true' : undefined}
                    placeholder="Kürzel"
                    value={z.kuerzel}
                    maxLength={4}
                    autocomplete="off"
                    onInput={(e) => aendere(i, { kuerzel: e.currentTarget.value, kuerzelFest: true })}
                  />
                  {kollision && <span class="feldfehler">{kollision}</span>}
                </li>
              )
            })}
          </ol>
          <button type="button" class="knopf" onClick={() => setZeilen((alt) => [...alt, leereZeile()])}>
            Spieler hinzufügen
          </button>
        </fieldset>

        {fehler && (
          <p role="alert" class="fehler">
            {fehler}
          </p>
        )}
        <button type="submit" class="knopf primaer gross">
          Partie starten
        </button>
      </form>
    </main>
  )
}
