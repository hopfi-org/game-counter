import { useState } from 'preact/hooks'
import {
  aenderePartie,
  beendePartie,
  fuegeRundeHinzu,
  korrigiereEintrag,
  loeschePartie,
  loescheRunde,
  setzeAnsicht,
  stand,
} from '../domain'
import type { Id, Partie, Stand, Zelle } from '../domain'
import type { SeitenProps } from './App'
import { datumText, punkteText } from './format'
import { Korrektur } from './Korrektur'
import { PartieEinstellungen } from './PartieEinstellungen'
import { SpielerVerwalten } from './SpielerVerwalten'
import { Kuerzel } from './Kuerzel'
import { navigiere, pfad } from './navigation'
import { Rundeneingabe } from './Rundeneingabe'

export function PartieSeite({ zustand, setZustand, partieId }: SeitenProps & { partieId: string }) {
  const partie = zustand.partien.find((p) => p.id === partieId)
  const [eingabeOffen, setEingabeOffen] = useState(false)
  const [einstellungenOffen, setEinstellungenOffen] = useState(false)
  const [spielerOffen, setSpielerOffen] = useState(false)
  const [korrektur, setKorrektur] = useState<{ runde: number; spielerId: Id }>()

  if (!partie) {
    return (
      <main class="seite">
        <p>Diese Partie gibt es nicht.</p>
        <a href={pfad({ seite: 'uebersicht' })}>Zur Übersicht</a>
      </main>
    )
  }

  const s = stand(partie)
  const mitPhasen = partie.einstellungen.phasen !== undefined
  const offen = partie.status === 'offen'
  const aendere = (aenderung: (p: Partie) => Partie) => setZustand(aenderePartie(zustand, partie.id, aenderung))

  const beenden = () => {
    if (confirm('Partie beenden? Danach sind keine Eingaben mehr möglich.')) {
      aendere((p) => setzeAnsicht(beendePartie(p), 'summe'))
    }
  }
  const loeschen = () => {
    if (confirm(`Partie „${partie.spielName}“ endgültig löschen?`)) {
      setZustand(loeschePartie(zustand, partie.id))
      navigiere({ seite: 'uebersicht' }, true)
    }
  }

  return (
    <main class="seite">
      <header class="kopf">
        <a class="zurueck" href={pfad({ seite: 'uebersicht' })} aria-label="Zurück zur Übersicht">
          ‹
        </a>
        <h1>{partie.spielName}</h1>
      </header>

      {offen ? (
        <EndeHinweise partie={partie} s={s} />
      ) : (
        <p class="ende-hinweis">
          Endstand – beendet am {datumText(partie.beendetAm ?? partie.erstelltAm)}
        </p>
      )}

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

      {partie.ansicht === 'liste' ? (
        <Liste
          partie={partie}
          s={s}
          onZelle={offen ? (runde, spielerId) => setKorrektur({ runde, spielerId }) : undefined}
          onRundeLoeschen={
            offen
              ? (runde) => {
                  if (confirm(`Runde ${runde + 1} wirklich löschen?`)) aendere((p) => loescheRunde(p, runde))
                }
              : undefined
          }
        />
      ) : (
        <Summe partie={partie} s={s} />
      )}

      {offen && (
        <div class="aktionen">
          <button type="button" class="knopf primaer gross" onClick={() => setEingabeOffen(true)}>
            Neue Runde
          </button>
          <button type="button" class="knopf" onClick={() => setSpielerOffen(true)}>
            Spieler
          </button>
          <button type="button" class="knopf" onClick={() => setEinstellungenOffen(true)}>
            Einstellungen
          </button>
          <button type="button" class="knopf" onClick={beenden}>
            Partie beenden
          </button>
        </div>
      )}
      <div class="aktionen">
        <button type="button" class="knopf gefahr" onClick={loeschen}>
          Partie löschen
        </button>
      </div>

      {eingabeOffen && (
        <Rundeneingabe
          spieler={partie.spieler}
          mitPhasen={mitPhasen}
          onAbbrechen={() => setEingabeOffen(false)}
          onSpeichern={(eingaben) => {
            aendere((p) => fuegeRundeHinzu(p, eingaben))
            setEingabeOffen(false)
          }}
        />
      )}
      {spielerOffen && (
        <SpielerVerwalten partie={partie} onAendern={(neu) => aendere(() => neu)} onSchliessen={() => setSpielerOffen(false)} />
      )}

      {einstellungenOffen && (
        <PartieEinstellungen
          partie={partie}
          onAbbrechen={() => setEinstellungenOffen(false)}
          onSpeichern={(neu) => {
            aendere(() => neu)
            setEinstellungenOffen(false)
          }}
        />
      )}

      {korrektur && (
        <Korrektur
          spieler={partie.spieler.find((sp) => sp.id === korrektur.spielerId)!}
          runde={korrektur.runde}
          eintrag={partie.runden[korrektur.runde].eintraege[korrektur.spielerId]}
          mitPhasen={mitPhasen}
          onAbbrechen={() => setKorrektur(undefined)}
          onSpeichern={(eintrag) => {
            aendere((p) => korrigiereEintrag(p, korrektur.runde, korrektur.spielerId, eintrag))
            setKorrektur(undefined)
          }}
        />
      )}
    </main>
  )
}

function EndeHinweise({ partie, s }: { partie: Partie; s: Stand }) {
  if (s.endeHinweise.length === 0) return null
  const kuerzel = (ids: readonly Id[]) =>
    ids.map((id) => partie.spieler.find((sp) => sp.id === id)?.kuerzel).join(', ')
  return (
    <div role="status" class="ende-hinweis">
      {s.endeHinweise.map((h) => (
        <p key={h.grund}>
          {h.grund === 'zielpunktzahl'
            ? `Zielpunktzahl ${punkteText(partie.einstellungen.zielpunktzahl ?? 0)} erreicht: ${kuerzel(h.spielerIds)}.`
            : `Letzte Phase geschafft: ${kuerzel(h.spielerIds)}.`}
        </p>
      ))}
      <p>Die Partie kann beendet werden.</p>
    </div>
  )
}

function zellText(zelle: Zelle): string {
  if (zelle.art === 'nichtTeilgenommen') return '–'
  return `${punkteText(zelle.punkte)}${zelle.verfall ? ' ↺' : ''}${zelle.phaseGeschafft ? ' ✓' : ''}`
}

function zellBeschreibung(zelle: Zelle): string {
  if (zelle.art === 'nichtTeilgenommen') return 'nicht teilgenommen'
  return `${punkteText(zelle.punkte)}${zelle.verfall ? ', Verfall' : ''}${zelle.phaseGeschafft ? ', Phase geschafft' : ''}`
}

function phaseVon(s: Stand, id: Id): string | undefined {
  const p = s.spieler.find((sp) => sp.spielerId === id)?.phase
  return p === undefined ? undefined : String(p)
}

function Fuehrt() {
  return <span class="unsichtbar"> (führt)</span>
}

interface ListeProps {
  partie: Partie
  s: Stand
  /** Fehlt bei beendeten Partien: dann keine Korrekturen. */
  onZelle?: (runde: number, spielerId: Id) => void
  onRundeLoeschen?: (runde: number) => void
}

function Liste({ partie, s, onZelle, onRundeLoeschen }: ListeProps) {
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
                <Kuerzel spieler={sp} zusatz={phaseVon(s, sp.id)} />
                {fuehrt(sp.id) && <Fuehrt />}
              </th>
            ))}
            <th scope="col">
              <span class="unsichtbar">Aktionen</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {partie.runden.map((_, r) => (
            <tr key={r}>
              <th scope="row" class="rundennr">
                {r + 1}
              </th>
              {s.spieler.map((st, i) => {
                const zelle = st.zellen[r]
                const kuerzel = partie.spieler[i].kuerzel
                return (
                  <td key={st.spielerId}>
                    {zelle.art === 'nichtTeilgenommen' || !onZelle ? (
                      <span
                        class={zelle.art === 'nichtTeilgenommen' ? 'nicht-teilgenommen' : zelle.verfall ? 'verfall' : undefined}
                        aria-label={`Runde ${r + 1}, ${kuerzel}: ${zellBeschreibung(zelle)}`}
                      >
                        {zellText(zelle)}
                      </span>
                    ) : (
                      <button
                        type="button"
                        class={zelle.verfall ? 'zelle-knopf verfall' : 'zelle-knopf'}
                        aria-label={`Runde ${r + 1}, ${kuerzel}: ${zellBeschreibung(zelle)}`}
                        onClick={() => onZelle(r, st.spielerId)}
                      >
                        {zellText(zelle)}
                      </button>
                    )}
                  </td>
                )
              })}
              <td>
                {onRundeLoeschen && (
                  <button
                    type="button"
                    class="runde-loeschen"
                    aria-label={`Runde ${r + 1} löschen`}
                    onClick={() => onRundeLoeschen(r)}
                  >
                    🗑
                  </button>
                )}
              </td>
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
            <td />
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
              <Kuerzel spieler={sp} zusatz={phaseVon(s, id)} />
              {fuehrt && <Fuehrt />}
            </span>
            <span class="punkte">{punkteText(st.gesamt)}</span>
          </li>
        )
      })}
    </ol>
  )
}
