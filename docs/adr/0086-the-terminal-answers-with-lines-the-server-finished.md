# ADR 0086 — Das Terminal antwortet mit Zeilen, die der Server fertig geschrieben hat

**Status:** Angenommen
**Datum:** 2026-12-26
**Betrifft:** J1, J2, ADR 0058, ADR 0083, #480, #189
**Invarianten:** 1 (keine erfundenen Zahlen), 2 (abgeleitete Zustände), 8 (Tokens)

## Kontext

Der Plan verlangt ein Befehlsregister mit echten Daten: Jeder Befehl zeigt auf
einen festen Endpoint, und keine Eingabe fließt in eine URL. Offen war, wer
fragt: der Browser bei jedem Befehl oder der Server einmal pro Seite.

Das Blatt zeichnet dazu eine Sitzung mit acht Boot-Zeilen und Antworten, hinter
denen auf diesem Host kein System steht.

## Entscheidung

**Der Server baut alle Antworten, der Browser zeigt sie nur.** `/` liest
Training, Systeme und Beiträge ohnehin für die Abschnitte darunter. Aus denselben
Lesungen entstehen die fertigen Zeilen jedes Befehls. Tippen löst keine Anfrage
aus. Damit gibt es keinen Weg, auf dem eine Eingabe in eine Adresse gelangen
könnte.

**Das Register ist eine `Map`.** Gesucht wird das erste Wort in Kleinbuchstaben,
alles dahinter wird ignoriert. Unbekanntes ergibt einen festen Text mit dem
getippten Wort als Text. Eine Zeile ist `{ text, tone }`; HTML kommt nicht vor.
Eingabe höchstens 200 Zeichen, Puffer höchstens 500 Zeilen.

**Das Terminal ist in jeder Sprache englisch.** Es ist die Stimme der Maschine
und eine Insel mit `lang="en"`, wie jedes andere Log (ADR 0083). Nur die Pfade
folgen der Sprache: Auf `/de` zeigt `work` auf `/de/work`.

**Ob es eine Eingabe gibt, entscheidet eine einzige CSS-Abfrage:** ab 720px,
feiner Zeiger, JavaScript an. Nur dort gelten die 348px Höhe des Blattes und
`TRY: HELP`. Überall sonst steht wie bisher `[SOON]`, bis J2 die Bedienung mit
dem Finger bringt. Weil es keine Klasse aus dem Skript ist, springt beim Laden
nichts.

### Wo es vom Blatt abweicht

- **Keine erfundenen Boot-Zeilen**, keine Versionen, Laufzeiten oder
  Antwortfristen. Es steht dort nur, was `/api/health` gesagt hat.
- **`cv` sagt `[SOON]`.** Die PDF und ihr fester Pfad kommen mit J2.
- **Die Hilfe nennt nur Befehle, die es gibt.** `matrix` verrät sie als
  „one command remains undocumented".

## Konsequenzen

- Die Antworten sind so alt wie die Seite. Wer sie eine Stunde offen lässt, liest
  den Stand von vor einer Stunde, wie in den Abschnitten darunter.
- Die Seite trägt alle Antworten mit, auch wenn niemand tippt.
- Fällt die API aus, antworten `stack` und `projects` mit `— NO DATA` und ihrem
  Endpoint. Das Terminal selbst funktioniert weiter.
- Der Browser braucht keine gemeinsame Adresse für `/` und `/api/*`. Deshalb
  bekommt der Dev-Stack keinen Proxy (#189); der Grund steht in
  `compose.dev.yaml`.

## Verworfene Alternativen

- **Anfrage je Befehl aus dem Browser:** frischer, aber mit Wartezustand,
  Fehlerfall und Anfragelimit für jeden Befehl, und mit einem zweiten Weg zu
  Daten, die auf der Seite schon stehen.
- **Eine Terminal-Bibliothek:** neue Abhängigkeit für eine Eingabezeile.

## Belege

- `web/lib/terminal/`, `web/components/home/TerminalSession.tsx`
- `web/lib/terminal/terminal.test.ts`, `web/e2e/terminal.spec.ts`

## Nachtrag 27.12.2026 — J2: die Bedienung hängt am Zeiger, nicht an der Breite

Eine Eingabe gibt es jetzt bei jeder Breite, sobald der Zeiger fein ist und
JavaScript läuft. Die Grenze bei 720px ist weg: Ein schmales Desktop-Fenster ist
kein Telefon. Mit grobem Zeiger oder ohne JavaScript steht im Rahmen `READ-ONLY`
und die Befehlsliste, dieselbe, die `help` ausgibt.

**Die Eingabe steht außerhalb der Tab-Reihenfolge, ein Link führt hin.** Der Plan
will das Terminal zuletzt, im Dokument steht es oben. Ein positiver `tabindex`
hätte die ganze Seite umsortiert. Deshalb ist der letzte Halt in `<main>` ein
Link `TO THE TERMINAL`, der erst bei Fokus sichtbar wird. Die Fußzeile kommt
danach.

**`Tab` ergänzt, hält aber niemanden fest.** Ist das Wort mehrdeutig, erscheint
die Auswahl einmal, das zweite `Tab` verlässt die Eingabe. `matrix` wird nie
vorgeschlagen.

**Angesagt wird aus einer eigenen Region, nicht aus dem Puffer.** Bis zwölf Zeilen
werden ganz vorgelesen, darüber eine Zusammenfassung. Der Plan sagt „~10“; `help`
hat elf und ist die eine Ausgabe, die jemand vollständig hören muss.

`cv` sagt weiter `[SOON]`, bis K2 die PDF liefert.
