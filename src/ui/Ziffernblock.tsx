import { useEffect } from 'preact/hooks'
import { punkteText } from './format'

/** Eingabewert des Ziffernblocks; leer bedeutet 0. */
export interface Wert {
  ziffern: string
  negativ: boolean
}

export const LEER: Wert = { ziffern: '', negativ: false }

export function wertAus(punkte: number): Wert {
  return { ziffern: punkte === 0 ? '' : String(Math.abs(punkte)), negativ: punkte < 0 }
}

export function zahl(wert: Wert): number {
  const n = Number(wert.ziffern || '0')
  return wert.negativ ? -n : n
}

export function anzeige(wert: Wert): string {
  return `${wert.negativ ? '-' : ''}${punkteText(Number(wert.ziffern || '0'))}`
}

const MAX_ZIFFERN = 7

export function Ziffernblock({ wert, onChange, onEnter }: { wert: Wert; onChange: (w: Wert) => void; onEnter?: () => void }) {
  const ziffer = (z: string) => {
    if (wert.ziffern.length >= MAX_ZIFFERN) return
    onChange({ ...wert, ziffern: (wert.ziffern + z).replace(/^0+/, '') })
  }
  const vorzeichen = () => onChange({ ...wert, negativ: !wert.negativ })
  const loesche = () => onChange({ ...wert, ziffern: wert.ziffern.slice(0, -1) })

  // Physische Tastatur (Desktop) als Abkürzung.
  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      // Eingabefelder und fokussierte Knöpfe (z. B. „Abbrechen“) behalten ihre eigene Tastenwirkung.
      if (e.target instanceof HTMLInputElement) return
      if (e.key === 'Enter' && e.target instanceof HTMLButtonElement) return
      if (/^\d$/.test(e.key)) ziffer(e.key)
      else if (e.key === '-' || e.key === '+') vorzeichen()
      else if (e.key === 'Backspace') loesche()
      else if (e.key === 'Enter' && onEnter) {
        e.preventDefault()
        onEnter()
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  })

  return (
    <div class="ziffernblock" role="group" aria-label="Ziffernblock">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((z) => (
        <button type="button" key={z} onClick={() => ziffer(z)}>
          {z}
        </button>
      ))}
      <button type="button" onClick={vorzeichen} aria-label="Vorzeichen wechseln">
        ±
      </button>
      <button type="button" onClick={() => ziffer('0')}>
        0
      </button>
      <button type="button" onClick={loesche} aria-label="Ziffer löschen">
        ⌫
      </button>
    </div>
  )
}
