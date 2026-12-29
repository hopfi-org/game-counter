const zahlen = new Intl.NumberFormat('de-DE')

/** Punktwerte mit Tausenderpunkt, z. B. „10.000“ oder „-5“. */
export function punkteText(punkte: number): string {
  return zahlen.format(punkte)
}

const datum = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short' })

export function datumText(iso: string): string {
  return datum.format(new Date(iso))
}
