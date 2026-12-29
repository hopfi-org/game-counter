import { useState } from 'preact/hooks'
import { exportiere, importiere } from '../domain'
import type { SeitenProps } from './App'
import { pfad } from './navigation'

function dateiname(jetzt = new Date()): string {
  const tag = [jetzt.getFullYear(), jetzt.getMonth() + 1, jetzt.getDate()].map((n) => String(n).padStart(2, '0'))
  return `game-counter-${tag.join('-')}.json`
}

function umfang(spiele: number, partien: number): string {
  return `${spiele} ${spiele === 1 ? 'Spiel' : 'Spiele'}, ${partien} ${partien === 1 ? 'Partie' : 'Partien'}`
}

export function Datensicherung({ zustand, setZustand }: SeitenProps) {
  const [meldung, setMeldung] = useState<{ art: 'fehler' | 'erfolg'; text: string }>()

  const exportieren = () => {
    const url = URL.createObjectURL(new Blob([exportiere(zustand)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = dateiname()
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  const importieren = async (e: Event) => {
    const feld = e.currentTarget as HTMLInputElement
    const datei = feld.files?.[0]
    feld.value = ''
    if (!datei) return
    const ergebnis = importiere(await datei.text())
    if (!ergebnis.ok) {
      setMeldung({ art: 'fehler', text: `Import fehlgeschlagen: ${ergebnis.fehler} Deine Daten sind unverändert.` })
      return
    }
    const { spiele, partien } = ergebnis.zustand
    if (!confirm(`Alle bestehenden Daten durch die Sicherung ersetzen (${umfang(spiele.length, partien.length)})?`)) {
      return
    }
    setZustand(ergebnis.zustand)
    setMeldung({ art: 'erfolg', text: `Sicherung importiert: ${umfang(spiele.length, partien.length)}.` })
  }

  return (
    <main class="seite">
      <header class="kopf">
        <a class="zurueck" href={pfad({ seite: 'uebersicht' })} aria-label="Zurück zur Übersicht">
          ‹
        </a>
        <h1>Datensicherung</h1>
      </header>
      <p class="hinweis-text">
        Alle Daten liegen nur auf diesem Gerät. Eine Sicherung enthält alle Spiele und Partien.
      </p>
      <button type="button" class="knopf primaer gross" onClick={exportieren}>
        Exportieren
      </button>
      <div class="feld">
        <label for="import">Sicherung importieren</label>
        <input id="import" type="file" accept="application/json,.json" onChange={importieren} />
      </div>
      {meldung && (
        <p role={meldung.art === 'fehler' ? 'alert' : 'status'} class={meldung.art === 'fehler' ? 'fehler' : undefined}>
          {meldung.text}
        </p>
      )}
    </main>
  )
}
