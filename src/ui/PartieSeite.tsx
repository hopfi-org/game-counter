import { useState } from 'preact/hooks'
import { aenderePartie, fuegeRundeHinzu, stand } from '../domain'
import type { Partie, Zelle } from '../domain'
import type { SeitenProps } from './App'
import { punkteText } from './format'
import { Kuerzel } from './Kuerzel'
import { pfad } from './navigation'
import { Rundeneingabe } from './Rundeneingabe'

export function PartieSeite({ zustand, setZustand, partieId }: SeitenProps & { partieId: string }) {
  const partie = zustand.partien.find((p) => p.id === partieId)
  const [eingabeOffen, setEingabeOffen] = useState(false)

  if (!partie) {
    return (
      <main class="seite">
        <p>Diese Partie gibt es nicht.</p>
        <a href={pfad({ seite: 'uebersicht' })}>Zur Übersicht</a>
      </main>
    )
  }

  const aendere = (aenderung: (p: Partie) => Partie) => setZustand(aenderePartie(zustand, partie.id, aenderung))

  return (
    <main class="seite">
      <header class="kopf">
        <a class="zurueck" href={pfad({ seite: 'uebersicht' })} aria-label="Zurück zur Übersicht">
          ‹
        </a>
        <h1>{partie.spielName}</h1>
      </header>

      <Liste partie={partie} />

      <div class="aktionen">
        <button type="button" class="knopf primaer gross" onClick={() => setEingabeOffen(true)}>
          Neue Runde
        </button>
      </div>

      {eingabeOffen && (
        <Rundeneingabe
          spieler={partie.spieler}
          onAbbrechen={() => setEingabeOffen(false)}
          onSpeichern={(eingaben) => {
            aendere((p) => fuegeRundeHinzu(p, eingaben))
            setEingabeOffen(false)
          }}
        />
      )}
    </main>
  )
}

function zellText(zelle: Zelle): string {
  if (zelle.art === 'nichtTeilgenommen') return '–'
  return punkteText(zelle.punkte)
}

function Liste({ partie }: { partie: Partie }) {
  const s = stand(partie)
  return (
    <div class="tabelle-rahmen">
      <table class="liste" aria-label="Runden">
        <thead>
          <tr>
            <th scope="col" class="rundennr">
              <span class="unsichtbar">Runde</span>#
            </th>
            {partie.spieler.map((sp) => (
              <th scope="col" key={sp.id}>
                <Kuerzel spieler={sp} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {partie.runden.map((_, r) => (
            <tr key={r}>
              <th scope="row" class="rundennr">
                {r + 1}
              </th>
              {s.spieler.map((st) => (
                <td key={st.spielerId}>{zellText(st.zellen[r])}</td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr class="summenzeile">
            <th scope="row" class="rundennr">
              Σ
            </th>
            {s.spieler.map((st) => (
              <td key={st.spielerId}>{punkteText(st.gesamt)}</td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
