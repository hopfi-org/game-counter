import { useState } from 'preact/hooks'
import { useInstallation } from './installation'

/** Knopf „App installieren“; erscheint nur, wenn die Installation möglich ist. */
export function AppInstallieren() {
  const installation = useInstallation()
  const [anleitungOffen, setAnleitungOffen] = useState(false)

  if (installation.art === 'keine') return null

  return (
    <>
      <button
        type="button"
        class="knopf gross"
        onClick={() => (installation.art === 'dialog' ? installation.installieren() : setAnleitungOffen(true))}
      >
        App installieren
      </button>
      {anleitungOffen && (
        <div class="eingabe" role="dialog" aria-modal="true" aria-label="App installieren">
          <h2>App installieren</h2>
          <ol class="anleitung">
            <li>
              In Safari auf das Teilen-Symbol <span aria-hidden="true">(□↑)</span> tippen.
            </li>
            <li>„Zum Home-Bildschirm“ wählen und mit „Hinzufügen“ bestätigen.</li>
          </ol>
          <p class="hinweis-text">Danach startet Game Counter wie eine App, auch ohne Internet.</p>
          <div class="eingabe-aktionen">
            <button type="button" class="knopf primaer" onClick={() => setAnleitungOffen(false)}>
              Schließen
            </button>
          </div>
        </div>
      )}
    </>
  )
}
