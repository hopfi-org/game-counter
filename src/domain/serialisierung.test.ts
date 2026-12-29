import { describe, expect, it } from 'vitest'
import { exportiere, fuegeRundeHinzu, importiere, legePartieAn, legeSpielAn, leererZustand } from './index'
import type { Zustand } from './index'

function beispielZustand(): Zustand {
  let zustand = legeSpielAn(leererZustand(), {
    name: 'Würfeln',
    einstellungen: { gewinnrichtung: 'viel', zielpunktzahl: 10000, nullerRegel: 3 },
  })
  zustand = legeSpielAn(zustand, { name: 'Phase 10', einstellungen: { gewinnrichtung: 'wenig', phasen: 10 } })
  const { zustand: mitPartie, partie } = legePartieAn(
    zustand,
    zustand.spiele[1].id,
    [
      { name: 'Helmut', kuerzel: 'HE' },
      { name: 'Anna', kuerzel: 'AN' },
    ],
    new Date('2026-12-24T18:00:00Z'),
  )
  const [he, an] = partie.spieler.map((s) => s.id)
  const gespielt = fuegeRundeHinzu(partie, {
    [he]: { punkte: 15, phaseGeschafft: true },
    [an]: { punkte: -5 },
  })
  return { ...mitPartie, partien: [gespielt] }
}

describe('Export und Import', () => {
  it('stellt den exportierten Zustand unverändert wieder her', () => {
    const zustand = beispielZustand()
    expect(importiere(exportiere(zustand))).toEqual({ ok: true, zustand })
  })

  it('trägt eine Schema-Version im Dokument', () => {
    expect(JSON.parse(exportiere(beispielZustand())).schemaVersion).toBe(1)
  })

  it('lehnt kaputtes JSON ab', () => {
    const r = importiere('{ nicht json')
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.fehler).toMatch(/JSON/)
  })

  it('lehnt eine fremde Struktur ab', () => {
    const r = importiere(JSON.stringify({ hallo: 'welt' }))
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.fehler).toMatch(/Game-Counter-Sicherung/)
  })

  it('lehnt eine unbekannte Schema-Version ab', () => {
    const dokument = { ...JSON.parse(exportiere(beispielZustand())), schemaVersion: 99 }
    const r = importiere(JSON.stringify(dokument))
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.fehler).toMatch(/Version 99/)
  })

  it.each([
    ['einen Punktwert, der keine ganze Zahl ist', (d: any) => (d.partien[0].runden[0].eintraege[d.partien[0].spieler[0].id].punkte = 1.5)],
    ['eine unbekannte Gewinnrichtung', (d: any) => (d.spiele[0].einstellungen.gewinnrichtung = 'egal')],
    ['einen fehlenden Spielernamen', (d: any) => delete d.partien[0].spieler[0].name],
    ['einen Eintrag für einen unbekannten Spieler', (d: any) => (d.partien[0].runden[0].eintraege.fremd = { punkte: 1, phaseGeschafft: false })],
    ['doppelte Kürzel', (d: any) => (d.partien[0].spieler[1].kuerzel = d.partien[0].spieler[0].kuerzel)],
    ['einen unbekannten Status', (d: any) => (d.partien[0].status = 'pausiert')],
    ['eine Partie ohne Liste der Runden', (d: any) => delete d.partien[0].runden],
    ['eine Phasenanzahl von 0', (d: any) => (d.spiele[1].einstellungen.phasen = 0)],
    ['doppelte Spiel-Ids', (d: any) => (d.spiele[1].id = d.spiele[0].id)],
    ['doppelte Partie-Ids', (d: any) => d.partien.push(d.partien[0])],
    ['eine Partie ohne Spieler', (d: any) => ((d.partien[0].spieler = []), (d.partien[0].runden = []))],
  ])('lehnt %s ab', (_, verderbe) => {
    const dokument = JSON.parse(exportiere(beispielZustand()))
    verderbe(dokument)
    const r = importiere(JSON.stringify(dokument))
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.fehler.length).toBeGreaterThan(0)
  })
})
