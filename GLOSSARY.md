# Game Counter

Erfasst Punktestände von Karten- und Gesellschaftsspielen am Tisch, Runde für Runde, für mehrere Spieler.

## Language

**Spiel**:
Eine wiederverwendbare Vorlage für eine Spielart (z. B. „Phase 10“, „Rommé“) mit ihren Einstellungen.
_Avoid_: Vorlage, Template, Spieltyp

**Partie**:
Ein konkreter Durchgang eines Spiels mit bestimmten Spielern, von der ersten bis zur letzten Runde.
_Avoid_: Spiel (für den konkreten Durchgang), Session, Match

**Runde**:
Ein Abschnitt einer Partie, in dem jeder Spieler genau einen Punktwert erhält.
_Avoid_: Durchgang, Hand

**Spieler**:
Eine Person, die an einer Partie teilnimmt; existiert nur innerhalb dieser Partie.
_Avoid_: Teilnehmer, Mitspieler

**Kürzel**:
Die kurze Anzeigeform eines Spielers (z. B. „HE“), aus der der volle Name abrufbar ist.
_Avoid_: Initialen, Abkürzung

**Punktwert**:
Die ganze Zahl (auch negativ), die ein Spieler in einer Runde erhält.
_Avoid_: Score, Augen

**Eintrag**:
Was für einen Spieler in einer Runde festgehalten wird: sein Punktwert und, bei Spielen mit Phasen, ob er seine Phase geschafft hat.

**Phase**:
Eine nummerierte Stufe, die ein Spieler in einer Runde schaffen kann; nur in Spielen mit eingeschalteten Phasen.
_Avoid_: Level, Stufe

**Zielpunktzahl**:
Der Punktestand, bei dessen Erreichen durch einen Spieler die Partie zu Ende gehen soll.
_Avoid_: Limit, Endstand

**Wertung**:
Die Regel eines Spiels, nach der Spieler gereiht werden: zuerst nach höherer Phase (falls Phasen an), dann nach Punkten („Viel gewinnt“ oder „Wenig gewinnt“).
_Avoid_: Sieger-Regel, Ranking

**Nuller-Regel**:
Eine Spiel-Option: Nach einer festgelegten Anzahl Nullen in Folge verfällt der Gesamtstand eines Spielers.
_Avoid_: Drei-Nuller, Sonderregel

**Verfall**:
Das Zurücksetzen des Gesamtstands eines Spielers auf 0 durch die Nuller-Regel.
_Avoid_: Reset, Strafe

**Nicht teilgenommen**:
Der Zustand eines Spielers in einer Runde, bevor er der Partie beigetreten ist; zählt weder als Punktwert noch als Null.
_Avoid_: Leer, Lücke
