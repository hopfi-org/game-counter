# Game Counter

Installierbare Web-App zum Erfassen von Punkteständen bei Karten- und Würfelspielen am Tisch: Runde für Runde, für mehrere Spieler, auch offline.

**App öffnen:** https://hopfi-org.github.io/game-counter/

## Funktionen

- **Spiele** als Vorlagen mit Wertung („Viel gewinnt“ / „Wenig gewinnt“), optionaler Zielpunktzahl, Phasen und Nuller-Regel. Mitgeliefert: Phase 10, Flip 7, Würfeln, Freies Spiel.
- **Partie** anlegen: Spieler mit Namen und automatisch vorgeschlagenem Kürzel; die Spieler der letzten Partie werden vorgeschlagen.
- **Runden erfassen** mit Ziffernblock (inkl. ± für negative Werte), Spieler für Spieler; leer zählt als 0.
- **Liste oder Summe**: alle Runden als Tabelle oder der Stand nach Rang; der Führende ist hervorgehoben.
- **Korrekturen**: Zelle antippen, Runde löschen; alle Stände werden sofort neu berechnet.
- **Phasen** (z. B. Phase 10): „Phase geschafft“ abhaken, Rang zuerst nach Phase, dann nach Punkten.
- **Nuller-Regel** (z. B. Würfeln): nach N Nullen in Folge verfällt der Gesamtstand.
- **Nachzügler** können mitten in der Partie einsteigen.
- **Verlauf** aller Partien; die offene Partie öffnet sich beim Start direkt.
- **Datensicherung** als JSON-Datei (Export und Import).
- **Installierbar** als App auf Handy und Desktop, über den Knopf „App installieren“.

Begriffe wie Spiel, Partie, Runde oder Verfall sind in [GLOSSARY.md](GLOSSARY.md) definiert.

## Auf dem Handy installieren

Seite im Browser öffnen und in der Übersicht auf **„App installieren“** tippen:

- **Android (Chrome, Edge, Samsung Internet):** Der Knopf öffnet den Installationsdialog des Browsers.
- **iPhone und iPad (Safari):** Der Knopf zeigt eine kurze Anleitung: Teilen-Symbol → „Zum Home-Bildschirm“.

Der Knopf erscheint nur, wenn der Browser die Installation unterstützt und die App noch nicht installiert ist. Fehlt er (z. B. in Firefox), geht es über das Browser-Menü: „App installieren“ bzw. „Zum Startbildschirm hinzufügen“.

Nach dem ersten Laden funktioniert die App auch ohne Internet. Updates werden im Hintergrund geladen und gelten ab dem nächsten Start.

## Daten

Alle Daten bleiben im Browser des Geräts (`localStorage`); es gibt kein Konto und keinen Server. Wer das Handy wechselt oder die Browserdaten löscht, sollte vorher unter „Datensicherung“ exportieren.

## Entwicklung

Voraussetzung: Node.js in der Version aus [.nvmrc](.nvmrc).

```sh
npm install
npm run dev          # Entwicklungsserver
npm run typecheck    # TypeScript prüfen
npm test             # Unit-Tests (Vitest)
npm run test:e2e     # End-to-End-Tests (Playwright, gegen den gebauten Stand)
npm run build        # Produktions-Build nach dist/
```

Vor dem ersten `npm run test:e2e` einmal `npx playwright install chromium` ausführen.

### Aufbau

```text
src/
├── domain/      # Domänenkern: reines TypeScript ohne UI- und Browser-Abhängigkeiten
│   └── index.ts # öffentliche Schnittstelle (Befehle und stand(partie))
├── speicher.ts  # dünner Adapter auf localStorage
└── ui/          # Preact-Oberfläche, enthält keine Fachlogik
e2e/             # Playwright-Tests der Kernabläufe
```

Der Domänenkern arbeitet mit unveränderlichen Daten: Befehle nehmen einen Zustand und liefern einen neuen. Gespeichert werden nur Eingaben; alle Stände, Ränge und Hinweise werden daraus abgeleitet. Fachregeln werden mit Vitest über `src/domain/index.ts` getestet, die Oberfläche mit Playwright über Rollen und Beschriftungen.

### Deployment

Jeder Push auf `main` startet die CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)): Typecheck, Unit- und E2E-Tests, danach Deployment des getesteten Builds auf GitHub Pages.

## Lizenz

[Apache License 2.0](LICENSE)
