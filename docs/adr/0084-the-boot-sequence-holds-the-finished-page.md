# ADR 0084 — Die Boot-Sequenz hält eine fertige Seite an, sie baut keine auf

**Status:** Angenommen
**Datum:** 2026-12-26
**Betrifft:** I1, ADR 0079, #478
**Invarianten:** 1 (keine erfundenen Zahlen), 8 (Tokens), 9 (zwei localStorage-Keys)

## Kontext

Das Blatt `Boot Sequence` zeichnet 2,4 Sekunden in fünf Stufen: Rahmen,
Terminalzeilen, Schlagzeile, Trainingszeilen, Graph. Es verlangt dazu, dass
nichts springt, dass jede Eingabe sofort beendet, und dass die Sequenz einmal
pro Sitzung läuft.

Die Seite kommt vorgerendert und strömt den Rest nach. Wann React übernimmt,
steht nicht fest. Eine Sequenz, die an der Hydration hängt, zeigt deshalb erst
die fertige Seite und nimmt sie dann wieder weg.

## Entscheidung

**Das Markup ist immer das der fertigen Seite.** Ein kleines Skript im `<head>`
setzt vor dem ersten Bild `data-boot` auf `<html>` und hängt die Stufennamen
nach und nach an. CSS hält zurück, was noch nicht dran ist, nur mit `opacity`,
`clip-path` und `transform`. Ruhe heißt: das Attribut ist weg.

Daraus folgt der kaputte Fall von selbst. Ohne JavaScript, bei gesperrtem
Speicher, bei `prefers-reduced-motion` und beim zweiten Besuch gibt es das
Attribut nie, und die Seite steht fertig da. Fehlt eine Zeitmarke in
`tokens.css`, endet die Sequenz sofort.

**Die Entschlüsselung liegt über der Schlagzeile, nicht in ihr.** Der Satz
bleibt im `<h1>` und im Zugänglichkeitsbaum, nur unsichtbar gefüllt. Eine
`aria-hidden`-Ebene wiederholt die Zeilen, die der Browser gebrochen hat.

**`ts.boot` liegt im sessionStorage.** Invariante 9 zählt localStorage und
bleibt bei zwei. Der Eintrag entsteht ohne Klick; `/privacy` nennt ihn.

### Wo es vom Blatt abweicht

- **Nur echte Terminalzeilen.** Das Blatt zeichnet Startmeldungen, die kein
  System ausgibt. Gezeigt wird, was das Panel ohnehin meldet.
- **Kein Hintergrund.** Die Ebene hinter der Seite ist I3.
- **Der Graph bewegt sich als ein Element**, in Spaltenschritten aufgedeckt,
  statt als 365 einzelne Zellen.
- **Trainingszeilen zählen je Karte.** Die Karten stehen nebeneinander.
- **Kommt React erst nach der Stufe `headline`, entfällt die Entschlüsselung.**
  Eine lesbare Schlagzeile wird nicht noch einmal verschlüsselt.

## Konsequenzen

- Jeder frische Playwright-Kontext ist ein erster Besuch. Ein Test, der auf der
  Startseite Deckkraft oder Bilder misst, muss die Ruhe abwarten.
- Eine neue Region auf der Startseite ist sofort sichtbar. Wer sie in die
  Sequenz aufnehmen will, schreibt eine Regel in `home.css`.

## Verworfene Alternativen

- **Eine Client-Komponente steuert alles:** zeigt die fertige Seite, bevor sie
  sie versteckt, und lässt sie bei einem Skriptfehler versteckt.
- **Reines CSS mit `animation-delay`:** kennt keine Sitzung und kein Ende auf
  Tastendruck.
- **Cookie statt sessionStorage:** ginge bei jeder Anfrage an den Server, der
  nichts damit anfängt.

## Belege

- `web/lib/boot.ts`, `web/lib/boot.test.ts`
- `web/e2e/boot.spec.ts`
