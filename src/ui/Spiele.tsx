import { useState } from 'preact/hooks'
import { aendereSpiel, DomaenenFehler, legeSpielAn, loescheSpiel } from '../domain'
import type { Einstellungen } from '../domain'
import type { SeitenProps } from './App'
import { punkteText } from './format'
import { einstellungenAus, EinstellungenFelder, entwurfAus } from './EinstellungenFelder'
import { navigiere, pfad } from './navigation'

export function Spiele({ zustand, setZustand }: SeitenProps) {
  return (
    <main class="seite">
      <header class="kopf">
        <a class="zurueck" href={pfad({ seite: 'uebersicht' })} aria-label="Zurück zur Übersicht">
          ‹
        </a>
        <h1>Spiele</h1>
      </header>
      <a class="knopf primaer gross" href={pfad({ seite: 'spiel' })}>
        Neues Spiel
      </a>
      {zustand.spiele.length === 0 && <p class="hinweis-text">Noch keine Spiele angelegt.</p>}
      <ul class="karten" aria-label="Spiele">
        {zustand.spiele.map((s) => (
          <li key={s.id} class="karte">
            <div class="inhalt">
              <strong>{s.name}</strong>
              <small>{beschreibung(s.einstellungen)}</small>
            </div>
            <a class="knopf" href={pfad({ seite: 'spiel', id: s.id })} aria-label={`${s.name} bearbeiten`}>
              Bearbeiten
            </a>
            <button
              type="button"
              class="knopf gefahr"
              aria-label={`${s.name} löschen`}
              onClick={() => {
                if (confirm(`Spiel „${s.name}“ löschen? Bestehende Partien bleiben erhalten.`)) {
                  setZustand(loescheSpiel(zustand, s.id))
                }
              }}
            >
              Löschen
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

function beschreibung(e: Einstellungen): string {
  return [
    e.gewinnrichtung === 'viel' ? 'Viel gewinnt' : 'Wenig gewinnt',
    e.zielpunktzahl !== undefined && `Ziel ${punkteText(e.zielpunktzahl)}`,
    e.phasen !== undefined && `${e.phasen} Phasen`,
    e.nullerRegel !== undefined && `Nuller-Regel ${e.nullerRegel}`,
  ]
    .filter(Boolean)
    .join(' · ')
}

export function SpielBearbeiten({ zustand, setZustand, spielId }: SeitenProps & { spielId?: string }) {
  const spiel = spielId ? zustand.spiele.find((s) => s.id === spielId) : undefined
  const [name, setName] = useState(spiel?.name ?? '')
  const [entwurf, setEntwurf] = useState(() => entwurfAus(spiel?.einstellungen ?? { gewinnrichtung: 'viel' }))
  const [fehler, setFehler] = useState<string>()

  if (spielId && !spiel) {
    return (
      <main class="seite">
        <p>Dieses Spiel gibt es nicht.</p>
        <a href={pfad({ seite: 'spiele' })}>Zu den Spielen</a>
      </main>
    )
  }

  const speichern = (e: Event) => {
    e.preventDefault()
    const eingabe = { name, einstellungen: einstellungenAus(entwurf) }
    try {
      setZustand(spiel ? aendereSpiel(zustand, spiel.id, eingabe) : legeSpielAn(zustand, eingabe))
      navigiere({ seite: 'spiele' }, true)
    } catch (err) {
      if (err instanceof DomaenenFehler) setFehler(err.message)
      else throw err
    }
  }

  return (
    <main class="seite">
      <header class="kopf">
        <a class="zurueck" href={pfad({ seite: 'spiele' })} aria-label="Zurück zu den Spielen">
          ‹
        </a>
        <h1>{spiel ? 'Spiel bearbeiten' : 'Neues Spiel'}</h1>
      </header>
      <form class="formular" onSubmit={speichern}>
        <div class="feld">
          <label for="spielname">Name</label>
          <input id="spielname" value={name} autocomplete="off" onInput={(e) => setName(e.currentTarget.value)} />
        </div>
        <EinstellungenFelder entwurf={entwurf} onChange={setEntwurf} />
        {fehler && (
          <p role="alert" class="fehler">
            {fehler}
          </p>
        )}
        <button type="submit" class="knopf primaer gross">
          Speichern
        </button>
      </form>
    </main>
  )
}
