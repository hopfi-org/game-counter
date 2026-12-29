import type { Partie } from '../domain'
import type { SeitenProps } from './App'
import { AppInstallieren } from './AppInstallieren'
import { datumText } from './format'
import { pfad } from './navigation'

export const APP_NAME = 'Game Counter'

export function Uebersicht({ zustand }: SeitenProps) {
  const neuesteZuerst = [...zustand.partien].reverse()
  const offene = neuesteZuerst.filter((p) => p.status === 'offen')
  const beendete = neuesteZuerst.filter((p) => p.status === 'beendet')

  return (
    <main class="seite">
      <header class="kopf">
        <h1>{APP_NAME}</h1>
        <nav aria-label="Hauptmenü">
          <a href={pfad({ seite: 'spiele' })}>Spiele</a>
          <a href={pfad({ seite: 'einstellungen' })}>Datensicherung</a>
        </nav>
      </header>
      <a class="knopf primaer gross" href={pfad({ seite: 'neuePartie' })}>
        Neue Partie
      </a>
      <AppInstallieren />
      {zustand.partien.length === 0 && (
        <p class="hinweis-text">Punktestände bei Karten- und Würfelspielen erfassen.</p>
      )}
      {offene.length > 0 && <PartieListe titel="Offene Partien" partien={offene} />}
      {beendete.length > 0 && <PartieListe titel="Beendete Partien" partien={beendete} />}
    </main>
  )
}

function PartieListe({ titel, partien }: { titel: string; partien: Partie[] }) {
  return (
    <section>
      <h2>{titel}</h2>
      <ul class="karten" aria-label={titel}>
        {partien.map((p) => (
          <li key={p.id} class={p.status === 'offen' ? 'karte offen' : 'karte'}>
            <a href={pfad({ seite: 'partie', id: p.id })}>
              <strong>{p.spielName}</strong>
              <small>{datumText(p.erstelltAm)}</small>
              <span>{p.spieler.map((s) => s.kuerzel).join(', ')}</span>
            </a>
            <span class={p.status === 'offen' ? 'marke' : 'marke beendet'}>
              {p.status === 'offen' ? 'Offen' : 'Beendet'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
