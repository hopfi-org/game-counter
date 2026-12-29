import { useState } from 'preact/hooks'
import { aendereEinstellungen, DomaenenFehler } from '../domain'
import type { Partie } from '../domain'
import { einstellungenAus, EinstellungenFelder, entwurfAus } from './EinstellungenFelder'

/** Einstellungen nur dieser Partie ändern (Hausregeln); das Spiel bleibt unberührt. */
export function PartieEinstellungen({
  partie,
  onSpeichern,
  onAbbrechen,
}: {
  partie: Partie
  onSpeichern: (p: Partie) => void
  onAbbrechen: () => void
}) {
  const [entwurf, setEntwurf] = useState(() => entwurfAus(partie.einstellungen))
  const [fehler, setFehler] = useState<string>()

  const speichern = (e: Event) => {
    e.preventDefault()
    try {
      onSpeichern(aendereEinstellungen(partie, einstellungenAus(entwurf)))
    } catch (err) {
      if (err instanceof DomaenenFehler) setFehler(err.message)
      else throw err
    }
  }

  return (
    <div class="eingabe" role="dialog" aria-modal="true" aria-label="Einstellungen der Partie">
      <form class="formular" onSubmit={speichern}>
        <h2>Einstellungen der Partie</h2>
        <p class="hinweis-text">Gilt nur für diese Partie, nicht für das Spiel „{partie.spielName}“.</p>
        <EinstellungenFelder entwurf={entwurf} onChange={setEntwurf} />
        {fehler && (
          <p role="alert" class="fehler">
            {fehler}
          </p>
        )}
        <div class="eingabe-aktionen">
          <button type="button" class="knopf" onClick={onAbbrechen}>
            Abbrechen
          </button>
          <button type="submit" class="knopf primaer">
            Speichern
          </button>
        </div>
      </form>
    </div>
  )
}
