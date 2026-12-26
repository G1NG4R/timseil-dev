# ADR 0085 — Scroll-Bewegung ist CSS, und sie endet, sobald etwas ganz im Bild ist

**Status:** Angenommen
**Datum:** 2026-12-26
**Betrifft:** I2, ADR 0084, #479
**Invarianten:** 1 (keine erfundenen Zahlen), 8 (Tokens)

## Kontext

Das Blatt `Scroll Choreography` und der Build-Plan sehen für I2 Lenis und GSAP
ScrollTrigger vor. Gebraucht würden sie für weiches Scrollen, das Festhalten von
SYS.02 und die Parallaxe. Das Blatt rechnet dabei mit fünf Systemen und einem
Hintergrundraster. Die Seite hat zwei Systeme und kein Raster.

## Entscheidung

**Keine neue Abhängigkeit.** Alles läuft über `animation-timeline: view()` in
`@supports`. Der Endzustand ist der Normalzustand; die Animation beschreibt nur,
woher ein Element kommt. Ein Browser ohne diese Technik zeigt die Seite fertig.

Es bewegen sich drei Dinge:

- **Abschnittsköpfe** werden aufgedeckt, `entry 12%` bis `38%` wie im Blatt.
- **Trainingszeilen** kommen einzeln, von Deckkraft .28 und 14px tiefer.
- **Der Graph** füllt sich spaltenweise und wächst von unten.

**Zeilen und Graph enden bei `entry 100%`.** Das ist der Moment, in dem das
Element ganz im Bild ist. Ein späteres Ende ließe am Seitenfuß etwas halb
verdeckt stehen, weil sich dort nicht weiterscrollen lässt.

**Solange die Boot-Sequenz läuft, gilt sie.** Ihre Regeln sind spezifischer.
Danach steht alles still, was ganz im Bild ist.

**Druck schaltet jede Bewegung ab.** Papier scrollt nicht, und die Zeilen
unterhalb des Bildes wären blass gedruckt worden.

### Wo es vom Blatt abweicht

- **Zeilen und Graph laufen rückwärts.** Das Blatt will sie einmalig. Das
  bräuchte JavaScript, das sich merkt, was schon gesehen wurde.
- **Kein Takt in Millisekunden.** Die Staffelung entsteht aus der Lage der
  Zeilen, nicht aus 60 ms je Zeile.
- **Kein Festhalten von SYS.02, keine Parallaxe, kein weiches Scrollen.**
- **Kein Hochzählen von Messwerten.** Jeder Zwischenwert wäre eine Zahl, die nie
  gemessen wurde.

## Konsequenzen

- Ein Test, der Zeilen oder Graph vermisst, muss sie zuerst ins Bild scrollen.
- Während des Einblendens liegt der Kontrast einer Zeile unter dem Zielwert. Er
  stimmt, sobald sie ganz im Bild ist.
- Die Testreihe hat weiter nur Chromium. Der Fall ohne `view()` wird geprüft,
  indem die `@supports`-Bedingung im ausgelieferten Stylesheet unerfüllbar
  gemacht wird. In einem echten Firefox lief er nicht.

## Verworfene Alternativen

- **Lenis und GSAP:** zusätzliches JavaScript für Effekte, die hier nichts zu
  bewegen haben.
- **IntersectionObserver mit Klassen:** versteckt Inhalt, bis ein Skript ihn
  freigibt. Fällt das Skript aus, bleibt er weg.

## Belege

- `web/styles/globals.css`, `web/styles/home.css`
- `web/e2e/scroll.spec.ts`
