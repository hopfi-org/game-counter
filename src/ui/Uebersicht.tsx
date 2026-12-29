import type { SeitenProps } from './App'
import { pfad } from './navigation'

export const APP_NAME = 'Game Counter'

export function Uebersicht({ zustand }: SeitenProps) {
  const partien = [...zustand.partien].reverse()
  return (
    <main class="seite">
      <header class="kopf">
        <h1>{APP_NAME}</h1>
        <nav aria-label="Hauptmenü">
          <a href={pfad({ seite: 'spiele' })}>Spiele</a>
        </nav>
      </header>
      <a class="knopf primaer gross" href={pfad({ seite: 'neuePartie' })}>
        Neue Partie
      </a>
      {partien.length === 0 ? (
        <p class="hinweis-text">Punktestände bei Karten- und Würfelspielen erfassen.</p>
      ) : (
        <section aria-labelledby="partien-titel">
          <h2 id="partien-titel">Partien</h2>
          <ul class="partien">
            {partien.map((p) => (
              <li key={p.id}>
                <a href={pfad({ seite: 'partie', id: p.id })}>
                  <strong>{p.spielName}</strong>
                  <span>{p.spieler.map((s) => s.kuerzel).join(', ')}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
