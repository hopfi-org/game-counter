import { useState } from 'preact/hooks'
import { aenderePartie, fuegeRundeHinzu, setzeAnsicht, stand } from '../domain'
import type { Partie, Stand, Zelle } from '../domain'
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

  const s = stand(partie)
  const aendere = (aenderung: (p: Partie) => Partie) => setZustand(aenderePartie(zustand, partie.id, aenderung))

  return (
    <main class="seite">
      <header class="kopf">
        <a class="zurueck" href={pfad({ seite: 'uebersicht' })} aria-label="Zurück zur Übersicht">
          ‹
        </a>
        <h1>{partie.spielName}</h1>
      </header>

      <div class="umschalter" role="group" aria-label="Ansicht">
        {(['liste', 'summe'] as const).map((a) => (
          <button
            type="button"
            key={a}
            aria-pressed={partie.ansicht === a}
            onClick={() => aendere((p) => setzeAnsicht(p, a))}
          >
            {a === 'liste' ? 'Liste' : 'Summe'}
          </button>
        ))}
      </div>

      {partie.ansicht === 'liste' ? <Liste partie={partie} s={s} /> : <Summe partie={partie} s={s} />}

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

function Fuehrt() {
  return <span class="unsichtbar"> (führt)</span>
}

function Liste({ partie, s }: { partie: Partie; s: Stand }) {
  const fuehrt = (id: string) => s.fuehrende.includes(id)
  return (
    <div class="tabelle-rahmen">
      <table class="liste" aria-label="Runden">
        <thead>
          <tr>
            <th scope="col" class="rundennr">
              <span class="unsichtbar">Runde</span>#
            </th>
            {partie.spieler.map((sp) => (
              <th scope="col" key={sp.id} class={fuehrt(sp.id) ? 'fuehrend' : undefined}>
                <Kuerzel spieler={sp} />
                {fuehrt(sp.id) && <Fuehrt />}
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
              <td key={st.spielerId} class={fuehrt(st.spielerId) ? 'fuehrend' : undefined}>
                {punkteText(st.gesamt)}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

function Summe({ partie, s }: { partie: Partie; s: Stand }) {
  return (
    <ol class="summe" aria-label="Stand nach Rang">
      {s.rangfolge.map((id) => {
        const sp = partie.spieler.find((x) => x.id === id)!
        const st = s.spieler.find((x) => x.spielerId === id)!
        const fuehrt = s.fuehrende.includes(id)
        return (
          <li key={id} class={fuehrt ? 'fuehrend' : undefined}>
            <span class="rang">{st.rang}.</span>
            <span class="name">
              <Kuerzel spieler={sp} />
              {fuehrt && <Fuehrt />}
            </span>
            <span class="punkte">{punkteText(st.gesamt)}</span>
          </li>
        )
      })}
    </ol>
  )
}
