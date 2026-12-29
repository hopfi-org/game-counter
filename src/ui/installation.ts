import { useEffect, useState } from 'preact/hooks'

/** Installationsangebot von Chromium-Browsern (nicht in den DOM-Typen enthalten). */
interface Installationsangebot extends Event {
  prompt(): Promise<void>
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export type Installation =
  | { art: 'keine' }
  /** Chromium: Installationsdialog des Browsers öffnen. */
  | { art: 'dialog'; installieren: () => Promise<void> }
  /** iPhone/iPad: Installation nur von Hand über „Teilen → Zum Home-Bildschirm“. */
  | { art: 'anleitung' }

// Das Angebot kommt oft, bevor die Oberfläche steht: daher schon beim Laden des Moduls abfangen.
let angebot: Installationsangebot | undefined
const beobachter = new Set<() => void>()
const melde = () => beobachter.forEach((b) => b())

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  angebot = e as Installationsangebot
  melde()
})
window.addEventListener('appinstalled', () => {
  angebot = undefined
  melde()
})

function laeuftInstalliert(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

function istIosGeraet(): boolean {
  // iPadOS gibt sich als Mac aus, hat aber einen Touchscreen.
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
}

function aktuell(): Installation {
  if (laeuftInstalliert()) return { art: 'keine' }
  if (istIosGeraet()) return { art: 'anleitung' }
  const a = angebot
  if (!a) return { art: 'keine' }
  return {
    art: 'dialog',
    installieren: async () => {
      // Ein Angebot lässt sich nur einmal nutzen; danach verschwindet der Knopf.
      angebot = undefined
      melde()
      await a.prompt()
      await a.userChoice
    },
  }
}

export function useInstallation(): Installation {
  const [installation, setInstallation] = useState(aktuell)
  useEffect(() => {
    const aktualisiere = () => setInstallation(aktuell())
    beobachter.add(aktualisiere)
    aktualisiere()
    return () => void beobachter.delete(aktualisiere)
  }, [])
  return installation
}
