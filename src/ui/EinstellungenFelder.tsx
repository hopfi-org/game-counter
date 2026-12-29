import type { Einstellungen, Gewinnrichtung } from '../domain'

/** Formularzustand der Einstellungen; Zahlen als Text, damit Zwischenstände tippbar bleiben. */
export interface EinstellungenEntwurf {
  gewinnrichtung: Gewinnrichtung
  mitZiel: boolean
  ziel: string
  mitPhasen: boolean
  phasen: string
  mitNullerRegel: boolean
  nullen: string
}

export function entwurfAus(e: Einstellungen): EinstellungenEntwurf {
  return {
    gewinnrichtung: e.gewinnrichtung,
    mitZiel: e.zielpunktzahl !== undefined,
    ziel: String(e.zielpunktzahl ?? ''),
    mitPhasen: e.phasen !== undefined,
    phasen: String(e.phasen ?? 10),
    mitNullerRegel: e.nullerRegel !== undefined,
    nullen: String(e.nullerRegel ?? 3),
  }
}

function zahlOderNaN(text: string): number {
  return text.trim() === '' ? NaN : Number(text)
}

/** Liefert die Einstellungen; ungültige Zahlen meldet der Domänenkern beim Speichern. */
export function einstellungenAus(e: EinstellungenEntwurf): Einstellungen {
  return {
    gewinnrichtung: e.gewinnrichtung,
    ...(e.mitZiel && { zielpunktzahl: zahlOderNaN(e.ziel) }),
    ...(e.mitPhasen && { phasen: zahlOderNaN(e.phasen) }),
    ...(e.mitNullerRegel && { nullerRegel: zahlOderNaN(e.nullen) }),
  }
}

export function EinstellungenFelder({
  entwurf,
  onChange,
}: {
  entwurf: EinstellungenEntwurf
  onChange: (e: EinstellungenEntwurf) => void
}) {
  const setze = (teil: Partial<EinstellungenEntwurf>) => onChange({ ...entwurf, ...teil })
  return (
    <>
      <fieldset>
        <legend>Wertung</legend>
        {(
          [
            ['viel', 'Viel gewinnt'],
            ['wenig', 'Wenig gewinnt'],
          ] as const
        ).map(([wert, text]) => (
          <label class="option" key={wert}>
            <input
              type="radio"
              name="gewinnrichtung"
              checked={entwurf.gewinnrichtung === wert}
              onChange={() => setze({ gewinnrichtung: wert })}
            />
            {text}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>Optionen</legend>
        <div class="option">
          <label class="option">
            <input type="checkbox" checked={entwurf.mitZiel} onChange={(e) => setze({ mitZiel: e.currentTarget.checked })} />
            Zielpunktzahl
          </label>
          {entwurf.mitZiel && (
            <input
              type="number"
              inputMode="numeric"
              aria-label="Zielpunktzahl in Punkten"
              value={entwurf.ziel}
              onInput={(e) => setze({ ziel: e.currentTarget.value })}
            />
          )}
        </div>
        <div class="option">
          <label class="option">
            <input type="checkbox" checked={entwurf.mitPhasen} onChange={(e) => setze({ mitPhasen: e.currentTarget.checked })} />
            Phasen
          </label>
          {entwurf.mitPhasen && (
            <input
              type="number"
              inputMode="numeric"
              min={1}
              aria-label="Anzahl der Phasen"
              value={entwurf.phasen}
              onInput={(e) => setze({ phasen: e.currentTarget.value })}
            />
          )}
        </div>
        <div class="option">
          <label class="option">
            <input
              type="checkbox"
              checked={entwurf.mitNullerRegel}
              onChange={(e) => setze({ mitNullerRegel: e.currentTarget.checked })}
            />
            Nuller-Regel
          </label>
          {entwurf.mitNullerRegel && (
            <input
              type="number"
              inputMode="numeric"
              min={1}
              aria-label="Nullen in Folge bis zum Verfall"
              value={entwurf.nullen}
              onInput={(e) => setze({ nullen: e.currentTarget.value })}
            />
          )}
        </div>
      </fieldset>
    </>
  )
}
