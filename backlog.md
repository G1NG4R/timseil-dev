# Backlog

Notizblock zwischen den Sessions. Kein Ticketsystem — am Ende jeder Stufe
wird triagiert und geleert.

**Diese Datei ist öffentlich.** Was über *diesen Host* verrät, wie man ihn
angreift — Adressen, Ports, welche Härtung noch aussteht — gehört nach
`backlog.local.md`, das `.gitignore` fernhält und `check-repo` nicht ins
Repository lässt. Hier steht dann die Aufgabe, nicht der Zustand: „gegen L3
geprüft, Ergebnis nicht hier" ist eine vollständige Notiz für einen Notizblock
und eine unvollständige Wegbeschreibung für jemand anderen.

---

## Abnahme K1 und Dependabot-Welle · 28.12.2026 — zehn Tausche, einer mit Loch

**Live nachgemessen**

- **K1 (#568, `3759407`):** `--dim` in Mocha ist live `#9399b2`, `--grid` ist in Mocha,
  Tokyo Night und Latte leer. Metrik-Kacheln der Fallstudie bei acht Breiten in drei
  Sprachen: 90 wartende Kacheln, alle `— NO DATA`, keine ragt heraus. 150 Kacheln mit
  Werten, keine ragt heraus. Das Dokument läuft nirgends über.
- **M2 (#569, `903f4c9`):** 27 Titel, neun verschiedene je Sprache. Sieben Radio-Inputs,
  24×24 mit Maus bei 1440 und 44×44 mit Touch bei 390. Pfeiltasten, Tab und Neuladen
  verhalten sich wie im Test.

| PR | `main` | Zeuge je Pfad | Nicht-200 | `deploy` |
|---|---|---|---|---|
| #568 K1 | `3759407` | 570 | 0 | 492 s |
| #569 M2 | `903f4c9` | 602 | 0 | 538 s |
| #565 Go-Module | `c677d83` | 534 | 0 | 455 s |
| #560 Loki | `44af73b` | 581 | 0 | 500 s |
| #559 distroless | `980ab41` | 1754 | 0 | 292 s |
| #564 node-exporter | `4eafbb6` | 508 | 0 | 426 s |
| #561 Traefik im Labor | `84c9935` | 505 | **3** | 431 s |
| #563 Actions | `30de998` | 513 | 0 | 440 s |
| #566 Web-Werkzeuge | `822cce5` | 449 | 0 | 370 s |
| #572 Werkzeug-Pins | `875abe1` | 507 | 0 | 429 s |

Pfade: `/`, `/privacy`, `/api/health`. `check-deployed` war nach jedem Tausch grün.

**Gefunden**

- **Der Tausch von #561 hat drei Anfragen verloren.** Um 13:51:43Z (± 2 s) je eine 503
  auf `/` und `/privacy`, eine Sekunde später auf `/privacy` keine Verbindung.
  `/api/health` hielt. Das sind rund 13 s nach dem `startedAt` des neuen `api`-Prozesses,
  also das Band von #304. Der PR ändert nur `compose.lab.yaml`, der Inhalt ist nicht die
  Ursache. Danach 70 von 70 auf sieben Pfaden. Die Welle stand hier still und lief
  erst nach Tims Freigabe mit #563 weiter.
- **Ein reiner Digest-Wechsel kann ein Versionssprung sein.** #561 zeigte nur zwei
  Prüfsummen. Aus den OCI-Labels gelesen sind es Traefik v3.7.16 und v3.8.3, und der
  Kommentar daneben sagte v3.7.15. Betroffen ist nur `compose.lab.yaml`. Mit den
  Schaltern des Labors und einem Datei-Router liefern beide dieselben 34 Messreihen.
  Der Docker-Provider ist dabei nicht geprüft.
- **#562 (Postgres 18.6 → 18.7) ist rot, weil eine erzeugte Datei fehlt.**
  `api/internal/seed/stack.gen.json` nennt noch 18.6. `make gen` ändert genau diese
  Zeile; der Weg steht in `.github/dependabot.yml`. Offen, weil der Merge die Datenbank
  neu startet. `CLAUDE.md` und `README.md` nennen 18.6 von Hand.
- **`publish` scheiterte einmal an einer abgerissenen Verbindung zu GHCR**
  (`use of closed network connection`, `980ab41`). Der Deploy wurde übersprungen, live
  blieb der Stand davor.
- **sqlc 1.32 braucht Go 1.27.** Deshalb bleibt sqlc in #565 auf 1.31.1.
- **Drei Werkzeuge hebt kein Bot:** cosign, syft und golangci-lint. Gemerkt hat es nur der
  geplante `scan`, der daran rot wurde; die PR-Checks bleiben grün. #572 hebt sie auf
  3.1.7, 1.58.0 und 2.16.0.
- **Ein Kaltstart allein prüft keine Capability-Liste** (#89). Ohne `DAC_READ_SEARCH` oder
  `DAC_OVERRIDE` startet Postgres auf einem leeren Volume einwandfrei und scheitert erst
  beim Neustart. Die Matrix steht in #573.

**Offen**

- Das Menü auf `/fr` ist noch englisch, also sind es dort auch die Seitentitel.

## M2-Reste · 28.12.2026 — eigene Seitentitel, echte Radio-Knöpfe

- **#553:** Jede Seite außer der Startseite trägt ihr Menüwort vor `timseil.dev`. Ein
  Test prüft in allen drei Sprachen, dass kein Titel doppelt vorkommt.
- **#554:** Die Farbschemata sind native Radio-Inputs: ein Tab-Stopp, Pfeiltasten
  wechseln. Der Test drückt die Tasten.
- **#257:** Mitgelöst. Das Input ist 24×24, der Farbpunkt bleibt 11×11. Bei 390 null
  abweichende Pixel gegen die Live-Seite, geprüft in vier der sieben Schemata.
- **Offen:** #529 (Klickfläche der Sprach- und Footer-Links) steht weiter als Ausnahme in
  `web/e2e/axe.ts`. #492 wartet auf den Test mit einem Screenreader.

## K1 umgesetzt · 28.12.2026 — neun Entscheidungen, ein echter Überlauf

Alle Empfehlungen aus der Prüfung vom 27.12. sind angenommen. Die zwölf Issues, die
nur ein altes Blatt betreffen, und #221 sind mit Begründung geschlossen.

- **#428:** Die Metrik-Kacheln lassen `— NO DATA` jetzt umbrechen. 720 ist die achte
  Prüfbreite, und die mitgeführte Ausnahme in `de.sweep.spec.ts` ist weg.
- **#248:** `--dim` in Mocha ist `#9399B2`. Tokyo Night bleibt.
- **#303:** `--grid` und sein Tailwind-Alias sind entfernt.
- **#302:** `--st-dot` bleibt in `state.css`; der Grund steht jetzt daneben.
- **#476:** Die Liste in ADR 0079 ist beispielhaft, das Register ist `stack.yaml`.

Ohne Code, als Regel:

- **#293:** Eine Beschriftung hat auf jeder Breite denselben Wortlaut.
- **#294:** Nichts scrollt versteckt seitwärts. Was nicht passt, bricht um oder stapelt.
- **#295:** Die Spalte „Anmerkung oder Text" gibt es in `INDEX.md` nicht, also nur zu.
- **#309:** Die gebaute Beschriftung gilt, nicht die des Blatts.

### Gefunden
- **Der Überlauf war breiter als gemeldet.** #428 nannte 720 bis 722. Die Wörter ragten
  in jeder fünfspaltigen Kachel unter 144 px Platz aus ihrem Rahmen; gesehen hat es nur
  720, weil erst dort das Dokument mitwuchs. Der neue Test misst deshalb die Kachel und
  nicht die Seite, und er war ohne die Korrektur rot.
- **e2e auf dem neuen Rechner:** Chromium fehlen Systembibliotheken und jede Schrift. Ohne
  Schriften stürzt der Tab ab, und das sieht im Bericht wie ein Testfehler aus. Dauerhaft
  hilft `npx playwright install --with-deps chromium` (braucht sudo). `golangci-lint`
  fehlt dort auch.
- **Der erste Besuch der Startseite verschiebt selten das Layout,** um 0,0012 bei 1440.
  `boot.spec.ts` sieht es lokal auf `main` in 1 von 96 Läufen, auf dem K1-Branch in 1 von
  24, immer mit demselben Wert. Ursache offen; passt zu #238 (Ersatzschrift ohne Metrik).

## Nachtlauf · 27.12.2026 — Werkzeuge, und drei Reparaturen live nachgemessen

**Live nachgemessen**

- **#362**, `5360a44`, v0.53.1: Der Pfeil der Systemzeile misst mit Finger 44×44
  bei 390 und 1024, mit Maus weiter 7,8×14. Kein Überlauf. Zeuge 409 von 409 je Pfad.
- **#555**, `6e9b140`, v0.53.2: Das erste Feld auf `/contact` trägt beim Fokus per
  Tastatur eine Kontur von 1 px, die 404 läuft bei 320 nicht über, `/de` zeichnet
  drei englische Textstellen mit `lang="en"` aus. Zeuge 444 von 444 je Pfad.

**Gefunden**

- **#323 war kein Rechteproblem des Volumes, sondern ein verlorener Mount.**
  `rm -rf .next` in `make bundle-size` entfernt den Einhängepunkt. Das Volume löst
  sich, und der noch laufende Dev-Server schreibt als root in den Checkout. Eine
  feste `USER node` reicht nicht: Der Runner hat uid 1001, dort hing die Seite an
  `EACCES`. Deshalb reicht `make dev` die uid des Aufrufers durch. Das alte Volume
  `timseil-dev_web-next` ist damit unbenutzt.
- **Der Zwilling kommt 23 bis 24 s vor dem endgültigen Prozess** — sechs Deploys
  dieser Nacht, Gate-Protokoll gegen den Ausgangswert des jeweils nächsten Laufs.
  Der Zeuge maß 30 s ab dem Zwilling und schloss damit rund 6 s nach dem Start des
  endgültigen Prozesses, vor den +11 bis +13 s von #304. Jetzt 60 s ab dem letzten
  (#453).
- **Beide Skripte lasen „anders" als „neuer".** Beim Verify hat das einen Rollback
  bestätigt, der noch nicht stattgefunden hatte (#467). Der Vergleich liegt jetzt
  einmal in `tools/newer-start.sh`. Er ist kein einfacher Textvergleich: Go lässt
  auf der vollen Sekunde den Bruchteil weg, und `…28Z` sortiert hinter `…28.5Z`.
- **Zwei Selbsttests zugleich bedienen sich gegenseitig**, weil beide 8731 benutzen.
  Wer alt gegen neu messen will, gibt der Kopie eigene Ports.

**Offen**

- #468 bleibt: Das Verify-Budget von 60 s ist nicht hergeleitet. Seit #467 kann
  auch der Rollback daran scheitern, wo er vorher zu Unrecht grün war.
- `sign.sh` wiederholt nur Verbindungsfehler. Ein 5xx von Sigstore scheitert beim
  ersten Mal — bisher nicht vorgekommen, also keine Regel dafür.

---

## M2 vorgearbeitet · 27.12.2026 — Tastatur und axe, der Screenreader fehlt noch

Produktions-Build mit echten Daten, zehn Adressen auf Englisch, Deutsch und
Französisch bei 1440 und 390. #492 bleibt offen, bis ein Mensch die Startseite,
die Fallstudie und das Formular mit einem Screenreader gehört hat.

- **axe, WCAG 2.2 AA:** auf jeder Adresse nur `target-size`, bekannt als #257 und
  #529. Die sechs weiteren Farbschemata bei 1440 bringen nichts dazu.
- **Tastatur:** jede Seite erreicht jede Station in Leserichtung, keine Falle. Der
  Sprunglink ist überall die erste, das Terminal lässt sich mit `Tab` verlassen,
  `Esc` im mobilen Menü bringt den Fokus auf den Knopf zurück.

Anhang B, Punkt für Punkt:

| Punkt | Stand |
|---|---|
| Kontrast AA | erfüllt, axe in allen sieben Schemata |
| Fokusrahmen überall gleich | **war falsch:** die drei Kontaktfelder zeigten keinen Fokus. Behoben |
| Sprunglink zuerst, Leserichtung | erfüllt |
| Terminal: `aria-label`, `aria-live` | erfüllt |
| kein Zustand nur über Farbe | jeder trägt sein Wort; nicht neu gemessen, G6 hat es gebaut |
| Touch-Ziele ≥ 44 px | erfüllt seit #362; mit Maus bleiben #257 und #529 |
| Formular | erfüllt: Label, Beschreibung, `aria-invalid`, Fokus aufs erste Fehlerfeld |
| Honeypot | erfüllt |
| Farbschema als `radiogroup` | Rollen stimmen, Pfeiltasten tun nichts: #554 |
| CV mobil | gibt es noch nicht, wartet auf K2 |
| 404-Canvas | gibt es noch nicht, wartet auf H11 |
| `<html lang>`, nichts unter 9 px | Sprache stimmt; Meta-Balken und Fußzeile stehen bei 8,5 px, so wie das Blatt sie zeichnet |

### Gefunden
- **Drei Fehler behoben, jeder mit einem Test, der vorher rot war:** kein
  Fokusrahmen in den Kontaktfeldern (`outline: none` hob den globalen auf); die 404
  lief bei 320 px um 13 px über, weil die Anfrage-ID nicht umbrach; Titel, Vorspann
  und Zusammenfassung der Log-Einträge standen auf `/de` und `/fr` als Deutsch und
  Französisch ausgezeichnet, obwohl sie englisch sind.
- **axe hat keinen der drei gesehen.** Den Fokus fand der Tastaturgang, den Überlauf
  die Messung bei 320, die Sprache das Lesen des Markups.
- **Acht Seitenarten heißen alle `timseil.dev`** (WCAG 2.4.2). Im Code als
  Entscheidung vermerkt, deshalb Frage statt Änderung: #553.

## K1 geprüft · 27.12.2026 — zehn Issues zu, der Code war nirgends falsch

Jedes offene Issue im Milestone gegen Code und Produktion gehalten. Geschlossen mit
Beleg: #5 bis #13 und #292. #482 bleibt offen.

- **Zwölf betreffen nur noch die Blätter:** #36 bis #39, #70, #77 bis #83, dazu #221.
  Die Seite ist richtig, das Blatt ist alt, und `docs/design/` ist read-only.
- **Neun brauchen eine Entscheidung,** jeweils mit Empfehlung im Issue: #248, #293,
  #294, #295, #302, #303, #309, #428, #476.
- In Produktion gemessen: `/api/training` meldet 8 `applied` und 6 `learning`;
  `/work/timseil-dev` läuft bei 719 bis 800 in keiner Sprache über.

### Gefunden
- `web/styles/layout.css:259` blendet `.sys-pin` aus, eine Klasse, die nichts mehr
  trägt. Harmlos, geht mit der nächsten Änderung an der Datei. Erledigt am 28.12.

## Abnahme J2 · 27.12.2026 — live, `c0a0dd2`, `v0.53.0`

Zeuge 456 von 456 je Pfad auf `/`, `/work` und `/api/health`, davon 5 s ohne
Probe; er lief rund 12 s über den Start des neuen Prozesses hinaus.
`check-deployed` 8 Behauptungen grün; zehn von zehn Lesungen mit derselben
Startzeit.

Das Terminal in Produktion, nur mit Tastatur, bei 1440 auf `/` und `/de` und bei
719 und 390 auf `/`: `Tab` erreicht den Sprunglink, `Enter` landet in der Eingabe.
Verlauf, Vervollständigung und `Ctrl+L` tun, was sie sollen. Die Live-Region trägt
bei `help` und `projects` die Antwort, bei `stack` nur „14 lines, printed above the
input". Keine Anfrage beim Tippen, keine Konsolenmeldung, kein Überlauf. Mit Finger
bei 390 und ohne JavaScript bei 1440 stehen elf Zeilen Befehlsliste und keine
Eingabe.

### Gefunden

- **Der Tausch davor hat eine Anfrage verloren.** `6607955` (#548): `/work`
  389 × 200 und **1 × 503**, `/` und `/api/health` je 390 × 200. Die 503 liegt auf
  01:10:03Z (± 2 s), rund 11 s nach dem Start des neuen `api`-Prozesses, und damit
  im bekannten Band von #304. Danach 60 von 60 auf sechs Seiten. Die Tausche von
  `6d0cf80` (#547, 403 je Pfad) und `c0a0dd2` (#549) waren sauber.

## J2 · 27.12.2026 — das Terminal geht ohne Maus, `cv` fehlt noch

Verlauf, `Tab`, `Ctrl+L`, Ansagen für Screenreader und eine lesbare Befehlsliste,
wo niemand tippen kann (ADR 0086, Nachtrag). Eigener Code auf `/` 14.670 B von
15.903, Summe 149.784 B von 150.000.

### Offen — #481 bleibt dafür offen

- **`cv` und der Link in der mobilen Fußzeile** warten auf die PDF aus K2.
- **Kein echter Screenreader hat mitgelesen.** Geprüft ist, was in der
  Live-Region steht und dass eine wiederholte Antwort neu angesagt wird, nicht
  was NVDA oder VoiceOver daraus machen.
- **216 B Luft in der Summe.** Der nächste Baustein auf `/` braucht vorher Platz.

## #429 · 27.12.2026 — der flackernde Kontakt-Test hatte recht

Kein Lastproblem, ein Fehler der Seite. Der Test tippte und sendete, bevor React
im Browser bereit war. Mit künstlich verzögerten Skripten in jedem Lauf nachgestellt.

### Gefunden

- **Zu früh gesendet hieß: nichts gesendet.** Der Browser schickte das Formular
  selbst ab, als Seitenaufruf mit allen Feldern in der Adresse. Der Knopf ist
  jetzt gesperrt, bis die Seite antworten kann.
- **Zu früh getippt hieß: Text weg.** React leerte die Felder beim Start. Jetzt
  wird übernommen, was schon dasteht.
- **Der Zähl-Test aus demselben Issue** ist seit `22b9035` (25.12.) nicht mehr
  rot geworden. Er zählte, bevor die Seite fertig gestreamt war.
- **`notfound` „five ways out“ (26.12.)** war dieselbe Sorte: zwei Kopien des
  Panels während des Streamens. Wartet seitdem auf `settled`.

## #301 · 27.12.2026 — `/` liegt wieder unter beiden Budgets

Eigener Code 14.610 B von 15.903, Summe 149.724 B von 150.000 (vorher 21.399 und
156.715). Was gegangen ist, steht im Nachtrag zu ADR 0050.

### Gefunden

- **Ein Skript-Text als Konstante reist mit.** `THEME_SNIPPET` und `BOOT_SNIPPET`
  stehen im `<head>` und lagen zusätzlich im Bundle, weil ein Client-Modul etwas
  anderes aus derselben Datei brauchte.
- **`error.tsx` und `global-error.tsx` liegen auf jeder Seite,** auch wenn nie
  etwas scheitert. Was beide importieren, wird zweimal ausgeliefert.

### Offen

- **276 B Luft in der Summe.** 135.114 B davon gehören dem Rahmen, und ein
  Next-Update kann sie allein aufbrauchen. J2 muss mit dem Rest auskommen.

## CI · 27.12.2026 — `e2e` auf vier Läufern, 6:05 statt 17:09 Minuten

Gemessen an je einem PR-Lauf: #545 mit einem Läufer 17:09, #546 mit vieren 6:05
vom Start der Teile bis zum Sammeljob. Die Teile brauchten 5:54, 5:35, 4:17 und
5:15. 3.231 statt 3.316 Tests: 17 Kontakt-Tests, die je die Drei-Sekunden-Sperre
abwarten, laufen bei 1440 und 390 statt bei sieben Breiten.

### Idee

- **`e2e` bei reinen Doku-PRs überspringen.** Nur mit einer Regel, durch die nie
  eine echte Änderung ungetestet rutscht. Bewusst nicht mit #546 gebaut.

## #301 · 26.12.2026 — `make bundle-size` misst wieder, und beide Budgets sind gerissen

Eigener Code 21.399 B von 15.903, Summe 156.715 B von 150.000, Rahmen 135.316 B.
Ein gemischter Chunk zählt jetzt als unserer (ADR 0050, Nachtrag).

### Gefunden

- **`next/link` liegt auf `/` in zwei Chunks,** einmal beim Chrome und einmal bei
  `global-error.tsx`, das es über `RenderFailed` mitzieht. Gemessen mit Source Maps.
- **Das Client-Manifest sagt nicht, wo ein Modul liegt,** sondern welche Chunks es
  zum Laden braucht. Das Werkzeug hatte das verwechselt und einen Chunk als
  gemischt abgewiesen, in dem kein Byte `next/link` steht.

### Offen

- Den eigenen Anteil unter das Budget bringen, vor J2. Erledigt am 27.12.2026,
  siehe oben.

## Abnahme J1 · 26.12.2026 — live, `c3a80b6`, `v0.52.0`

Zeuge 1168 von 1168 je Pfad auf `/`, `/work` und `/api/health`, davon 17 s ohne
Probe; er lief noch rund 14 s über den Start des neuen Prozesses hinaus.
`check-deployed` 8 Behauptungen grün; zehn von zehn Lesungen mit derselben
Startzeit.

Das Terminal bei 1440 auf `/` und `/de`, mit Maus und Tastatur bedient: Ein Klick
in den leeren Rahmen setzt den Cursor, elf Befehle antworten mit Produktionsdaten,
das `<img …>` ist eine Textzeile, kein Dialog, keine Anfrage beim Tippen, keine
Konsolenmeldung, die Seite behält ihre Höhe. Bei 390 mit Finger steht `[SOON]`,
und es gibt keine Eingabe.

### Gefunden

- **Der Footer ist bei 390 mit Finger 27 px zu breit, auf allen sechs gemessenen
  Seiten.** `.theme-row` endet bei 417, ohne Finger passt sie. H3 hat dieselben
  Zahlen am 01.09.2026 als Emulation des Rigs verworfen. Das war falsch: Es ist
  die Reihe der Theme-Schalter, die mit Finger je 44 px breit sind. Nicht von J1.
  Issue #542, behoben mit einem Test, der mit Finger misst.
  Live nachgemessen auf `6969fbc`, `v0.52.1`: kein Überlauf bei 360 und 390, auf
  denselben sechs Seiten. Zeuge 1004 von 1004 je Pfad.
- **CLS 0,0011 während der Tipp-Sitzung, 0 beim bloßen Laden.** Vermutung, nicht
  gemessen: `matrix` schiebt die Eingabezeile länger als eine halbe Sekunde nach
  dem Tastendruck weiter, und dann zählt der Browser es nicht mehr als Folge der
  Eingabe.

## J1 · 26.12.2026 — das Terminal antwortet, und Tippen kostet keine Anfrage

#480, ADR 0086. Zehn Befehle und einer, den die Hilfe nicht nennt. Die Antworten
schreibt der Server beim Rendern. Volle Browser-Suite: 3224 bestanden,
84 übersprungen. JavaScript von `/`, gzip ohne Polyfills: 155.245 B vorher,
156.715 B mit J1.

### Gefunden

- **`/` liegt über dem Budget von 150.000 B, und das schon vor J1.** Aufgefallen
  ist es erst jetzt, weil `make bundle-size` nicht läuft (#301).
- **Der Regen war da und unsichtbar.** In einer Flex-Spalte schrumpft eine Zeile
  mit `overflow: hidden` auf Höhe 0. Der Test zählte sechs Elemente und war grün;
  er misst jetzt ihre Höhe. Gesehen hat es erst der Screenshot.
- **`toContainText` findet auch Verstecktes.** Wer prüft, welche von zwei
  Beschriftungen gilt, braucht `toBeVisible`.
- **Lokal grün, in der CI dreimal rot, und das Terminal war es nicht.** Auf
  langsamer CPU wachsen die Abschnitte darunter erst nach `load`, und der Test
  nahm sein „vorher" davor. `settled()` fehlte. Mit sechsfach gedrosselter CPU
  fällt die alte Fassung in 11 von 18 Läufen durch, die neue in keinem von 18.

### Offen

- Einmal CLS 0,007 bei 1440, beim ersten Laden nach dem Serverstart. In 44
  weiteren Ladevorgängen null. Ursache unbekannt.
- Verlauf, Tab-Vervollständigung, Vorlesen, Finger-Bedienung und `cv` sind J2.

## Abnahme I2 · 26.12.2026 — live, `fef7da2`, `v0.51.0`

Zeuge 1038 von 1038 auf `/`, `/work` und `/api/health`, davon 13 s ohne Probe;
`check-deployed` 8 Behauptungen grün; zehn von zehn Lesungen mit derselben
Startzeit. Köpfe, Zeilen und Graph folgen dem Scrollen in beide Richtungen bei
1440 und 390, mit reduzierter Bewegung steht alles still. CLS 0, keine
Konsolenfehler.

## I2 · 26.12.2026 — Scrollen deckt auf, und am Seitenende bleibt nichts halb verdeckt

#479, ADR 0085. Nur CSS, keine neue Abhängigkeit, kein neuer Wert in `tokens.css`.
Trainingszeilen und Graph blenden beim Eintreten ein, die Abschnittsköpfe folgen
jetzt dem Bereich des Blattes. Volle Browser-Suite:
3180 bestanden, 57 übersprungen.

### Gefunden

- **Der Druck hätte blasse Zeilen gezeigt.** Papier scrollt nicht, also blieb
  alles unterhalb des Bildes bei Deckkraft .28. Druck schaltet Bewegung jetzt ab,
  mit Test.
- **Ein Test kann den nächsten zu Fall bringen.** `page.route` mit `route.fetch`
  lief über das Testende hinaus, und rot wurde ein Test in `work.spec.ts`. Wer
  Antworten umschreibt, endet mit `page.unrouteAll({ behavior: "wait" })`.
- **axe beurteilt den Kontrast der Trainingszeilen nicht.** Es meldet
  19 Stellen als unentschieden, wegen des Verlaufs im Hintergrund. Mit
  abgeschalteter Bewegung sind es genauso viele, I2 ändert daran nichts.

### Offen

- In einem echten Firefox lief I2 nicht. Geprüft ist Chromium mit unerfüllbarer
  `@supports`-Bedingung.

## Abnahme I1 · 26.12.2026 — live, `d5fb82c`, `v0.50.0`

Zeuge 1034 von 1034 auf `/`, `/work` und `/api/health`; `check-deployed`
8 Behauptungen grün; zehn von zehn Lesungen mit derselben Startzeit. Erster
Besuch: alle Stufen in Reihenfolge, CLS 0, LCP 1248 ms bei 1440 und 1080 ms bei
390, je eine Messung. Zweiter Besuch ohne Sequenz. Klick, Taste und Scrollen
beenden sie in 25 bis 57 ms. LCP über 4G ist nicht gemessen.

## I1 · 26.12.2026 — die Boot-Sequenz läuft einmal, und jeder kann sie beenden

#478, ADR 0084. Lokal gemessen gegen `5031fea`, Produktions-Build, Median aus
fünf ersten Besuchen, Daten echt, API mit 20 ms und mit 1500 ms Verzögerung:

| | `main` | I1 |
|---|---|---|
| LCP 1440, API schnell / langsam | 160 / 164 ms | 764 / 768 ms |
| LCP 390, API schnell / langsam | 140 / 140 ms | 760 / 752 ms |
| CLS, alle vier Fälle | 0 | 0 |
| JavaScript von `/`, gzip | 193.319 B | 194.637 B |

Die 600 ms sind die Sequenz selbst: Die Schlagzeile ist das größte Element, und
ihre Stufe beginnt bei 640 ms. Der zweite Besuch im selben Tab zahlt nichts.
Volle Browser-Suite: 3061 bestanden, 57 übersprungen.

### Gefunden

- **`make bundle-size` misst nicht mehr, auch auf `main`.** Es bricht mit „holds
  framework and our own modules" ab: `next/link` und eigene Komponenten liegen im
  selben Chunk. Die Zahlen oben sind deshalb die Summe aller Skripte des
  Dokuments, ohne Trennung. Das Budget prüft gerade niemand.

## Abnahme H13 · 26.12.2026 — ein Fehler zeigt die gebaute Seite und hinterlässt eine Spur

**H13 läuft vollständig in Produktion** (`5031fea`, `v0.49.1`), gemessen ab
13:44Z. Das Kriterium hat zwei Hälften. Die gestaltete 500 belegt weiter das
e2e-Rig, weil ihre Auslöser in Produktion zu sind. Die Spur belegt Produktion
selbst: die 500 auf `/favicon.ico`, siehe den Abschnitt darunter.

```
make check-deployed REF=5031fea     8 Behauptungen grün, 1 nur auf dem Host fragbar
/api/health                         zehn von zehn Lesungen auf v0.49.1
27 Adressen aus sitemap.xml         200
/blog/… und /work/… ohne Eintrag    404 mit Stylesheet, Kopf und Fuß, en und de, rund 31 KB
/favicon.ico und zehn Verwandte     404, vorher 500; die sechs echten Dateien 200
/drill/root /drill/closed           404
/error-drill/render /dev/components 404
/blog/no-such-post bei 793 px       scrollWidth = clientWidth, Klick auf „Selected work"
                                    führt nach /work
Konsole auf der 404                 nur der Kanarienvogel
```

### Drei Tausche, kein Aussetzer

| Commit | Inhalt | je Pfad, `/` · `/work` · `/api/health` | Deploy-Job |
|---|---|---|---|
| `72c2d6a` | H13c, #534 | 1065 von 1065 | 12:41:16–12:41:49Z |
| `cb05b56` | #231, #535 | 1285 von 1285 | 13:25:17–13:25:59Z |
| `5031fea` | die 500, #536 | 1050 von 1050 | 13:43:47–13:44:14Z |

Je Fenster fehlen drei bis sieben Sekunden ohne Probe.

### Verschoben — was H13 offen lässt

- Die 404 unter `/de` und die Fehlerseiten sind englisch.
- Ein eigenes Icon: #96.

**Als Nächstes:** H11 (#503) steht im Plan nach dem Launch, davor kommt Stufe I.

## #231 und #186 · 26.12.2026 — ein Zähler fällt weg, und eine echte 500 liegt im Log

**#231 entschieden:** `retryLine()` und die Zeile im Fehlerpanel sind weg, weil
nichts auf dieser Seite einen Aufruf wiederholt. ADR 0078, Nachtrag. `waitLine()`
bleibt, das Formular zeigt damit ein gemessenes `Retry-After`.

### Gefunden und behoben — `/favicon.ico` antwortete mit 500

Browser und Bots fragen den Pfad ungefragt ab. In den letzten 14 Tagen stammten
87 von 99 Treffern der Loki-Suche nach `request failed` daher. Eine Adresse aus
nur einem Segment, die der Proxy in Ruhe lässt, trifft `app/[lang]`, und
`asLocale()` wirft in `generateMetadata`. Zwei Wege führten dorthin:

- `RESERVED` nannte Namen, unter denen nichts antwortet: `/favicon.ico`, `/dev`,
  `/drill`, `/_next`. Jetzt gelten Verzeichnisse nur mit etwas darunter und
  Dateien nur exakt.
- Der Matcher in `proxy.ts` schloss Präfixe aus statt Namen: `/healthzx`,
  `/og.png%5C`, `/robots.txtx`. Er endet jetzt auf `$`.

Zwölf solche Adressen stehen in `notfound.spec.ts` und bekommen die gestaltete
404. Ein eigenes Icon bleibt #96. Der Kommentar an `asLocale()` hielt den Fall
für praktisch unerreichbar; gefunden hat ihn das Log, nicht ein Test.

### Gefunden — damit ist #186 in Produktion belegt, ohne Drill

Eine Anfrage an `/favicon.ico` mit selbst gewählter Trace-ID, 12:25:17Z: Antwort
500, und in Loki genau eine Zeile `request failed` mit derselben `trace_id` und
der `request_id` aus dem Antwort-Header. Der Drill hätte mehr gekostet als
notiert: `compose.yaml` reicht `DEV_ERROR_DRILL` nicht an `web` weiter, eine
Variable im Panel allein bewirkt nichts.

## H13c · 25.12.2026 — die 404 in den Bytes und im Chrome

Erledigt: #359 (der Proxy schickt unbekannte `/blog/<slug>` und `/work/<slug>`
auf eine Adresse ohne Route) und #358 (Kopf und Fußzeile auf der 404,
`NOT_FOUND_SWITCHES = [1080, 900, 720]`, `.nf-legal` weg). ADR 0073, Nachtrag.

### Gefunden — richtig in den Bytes und trotzdem kaputt

Status, Text, Stylesheet und Kopfzeile stimmten in `response.text()`, und die
Seite warf im Browser React-Fehler 418. Der Beleg aus H10a („die Bytes, nicht das
DOM") sieht die eine Hälfte, die Konsole die andere. `notfound.spec.ts` prüft
jetzt beides, auf drei Adressen.

### Gefunden — nach einem Dependabot-Merge sind die lokalen `node_modules` alt

`package.json` stand auf Next 16.4.6, installiert war 16.4.3, und jeder lokale
Build lief dagegen, ohne es zu sagen. `npm audit` hilft nicht: es liest das
Lockfile und meldet den Stand, der **nicht** läuft. Erkennbar ist es mit
`npm ls --depth=0`, behoben mit `npm ci`.

### Verschoben — die 404 unter `/de` ist englisch

Unverändert seit H10a. Das Sprachmenü der Kopfzeile führt jetzt immerhin nach
`/de` zurück; die fünf Rückwege im Inhalt führen weiter ins Englische.

## Abnahme H13b · 25.12.2026 — die 500 steht in Produktion, und ihre Auslöser sind zu

**H13b läuft in Produktion** (`bc03179`, `v0.48.0`), gemessen auf `2a3d766`,
ab 19:41Z. Die Root-500 selbst lässt sich dort nicht auslösen und soll es auch
nicht: ihr Beleg bleibt das e2e-Rig, die Abnahme prüft die geschlossene Tür.

```
make check-deployed REF=2a3d766    8 Behauptungen grün, 1 nur auf dem Host fragbar
11 Seiten, en und de               200
/drill/root /drill/closed /drill/x 404, ohne den Text der absichtlichen Ausnahme
/error-drill/render                404
/dev/components                    404
/about bei 793 px                  scrollWidth = clientWidth, Menü per Klick offen,
                                   alle 9 Ziele im Menü am Mittelpunkt erreichbar
Konsole                            drei Kanarienvögel, sonst kein Fehler
```

### Die drei Tausche vom 25.12.: zwei sauber, einer mit der 503 des Postgres-Wechsels

Der dritte (`2a3d766`: #532, #525) lief ohne Aussetzer: 1202 von 1202 je Pfad,
Deploy-Job 19:39:54–19:40:33Z, danach acht von acht Lesungen auf dem neuen
Commit. Die beiden davor stehen unten im Abschnitt „Abhängigkeiten".

### Die Logs kommen nach dem Update in Grafana an

Gelesen 19:29Z, Fenster acht Minuten: api 999, web 490, db 4 Zeilen, keine
Fehlerzeile in api und web, alle sechs Prometheus-Ziele `up`. Damit ist auch
Alloy 1.21 mit dem neuen Flag in Produktion belegt und nicht nur lokal.

### Gefunden — #359 betrifft mehr Adressen, als das Issue nennt

`/blog/kein-post` und `/work/kein-system` antworten 404 mit Nexts
Fehlerdokument: rund 15 KB, kein Stylesheet, kein Text der Seite, in en und de.
Genauso `/error-drill/render`. `/es/about` und `/blog/a/b` treffen dagegen keine
Route und bekommen die gestaltete 404 in den Bytes. Der Unterschied ist also
nicht der Status, sondern wer ihn vergibt: der Router oder `notFound()`.

**Als Nächstes:** H13c — die 404 in den Bytes und im Chrome (#359, #358).

---

## Abhängigkeiten · 25.12.2026 — zwei Updates, die Dependabot halb liefert

### Gefunden — Alloy 1.21 startet mit unserer Config nicht mehr (#517)

`loki.write` mit eingeschaltetem WAL verlangt ab 1.21
`--stability.level=experimental`. Lokal gegen das Image aus dem PR gemessen:
ohne Flag „could not perform the initial load successfully", mit Flag bereit und
alle fünf Komponenten gesund. In der CI von #517 war nur `check` rot, und zwar
wegen der Versionsanzeige: **kein Job startet Alloy.** Die Release Notes haben
es gesagt, nicht das Grün. Das Flag steht jetzt in `compose.yaml`.

### Gefunden — Dependabot führt `make gen` nicht aus

#517 und #531 waren rot mit „generated files are stale": die Versionsköpfe von
sqlc und oapi-codegen und das Stack-Manifest hängen an den gebumpten Versionen.
Der Handgriff: Branch holen, `make gen`, Commit obendrauf, normaler Push.
Dependabot kann den Branch zwischendurch neu aufsetzen (bei #531 passiert),
dann den Commit auf den neuen Stand übertragen statt zu forcen.

### Gefunden — ein zitiertes Schlüsselwort schließt das Issue (#477)

Der Text von #527 beschrieb nur, dass ein **späterer** PR das
Phasen-Issue schließt. GitHub liest das Schlüsselwort, nicht den Satz: #477 war
nach dem Merge zu und ist wieder offen.

### Gefunden — `make prod` startet weniger, als `check-observability` prüft

`make prod` nennt api, web, prometheus, loki und alloy; `node-exporter` und
`postgres-exporter` hängen an niemandem und fehlen. Die Abnahme wird damit rot
(`node=down, postgres=down, traefik=down`), das Runbook verspricht „alle zehn
Dienste". Mit beiden Exportern von Hand: alle Ziele `up`, `pg_up=1`; `traefik`
gibt es nur im Lab. So gemessen am 25.12. mit Alloy 1.21.3, Prometheus 3.13.5,
Loki 3.7.9: Logs von sechs Diensten kommen an, Zeitstempel stimmen.

### Gefunden — der Postgres-Tausch kostet eine 503, und er kam einen Deploy früher

Zeuge ab 18:55:44Z: `/` 206 × 200, `/api/health` 205 × 200 und **1 × 503**, die
162. Anfrage, also etwa 18:58:25Z. Der neue `db`-Container startete um
18:58:25,9Z. Es ist also der Wechsel der Datenbank und **keine** Probe für #304,
auch wenn die Form dieselbe ist: erst die Startzeiten lesen, dann zuordnen.

Der Deploy hieß `1fe4940`, das neue Postgres-Image steht erst in `2eead89`. Das
Panel klont den Kopf von `main`, nicht den Commit des Laufs: `IMAGE_TAG` und
`compose.yaml` können aus verschiedenen Commits stammen. Der Folgetausch auf
`6067611` lief ohne Aussetzer: 922 von 922 je Pfad.

---

## H13b · 02.11.2026 — die 500 ohne Chrome, und ein Root-Layout, das fünfzehn Sweeps rot machte

Erledigt aus „Verschoben aus H13a": `app/global-error.tsx`, das zweite
Root-Layout `app/drill/[mode]` als Auslöser, `drill` in `RESERVED`, die
Palette aus `ts.theme` (`storedTheme` in `lib/theme.ts`, derselbe Whitelist wie
das Snippet), der Breiten-Sweep der 500 und zwei Galerie-Fälle mit und ohne
Digest. `/drill/root` gemessen am Produktionsbuild: **500**, Nexts
`__next_error__`-Dokument, die Seite nicht in den Bytes; `onRequestError`
schreibt die ERROR-Zeile mit `digest`, `request_id`, `trace_id`.

### Gefunden — ein Font-Import in einem dritten Root-Layout verschiebt die CSS-Chunks

Mit `fontVariables` aus `app/fonts.ts` im Drill-Layout landete `layout.css` auf
`/about` **vor** `about.css` und `case.css`. Fünfzehn Sweeps rot, auf `main` im
selben Baum 26 von 26 grün. Halbiert: ohne `app/drill/` grün, ohne
`global-error.tsx` rot, Drill-Layout ohne Font-Import grün — mit und ohne
`chrome.css` in `global-error.tsx`. Das Drill-Layout trägt jetzt weder Styles
noch Schrift, Kommentar dort, Runbook `web.md`. Kein Test prüft die
Chunk-Reihenfolge direkt; die Sweeps haben es gefangen, und das reicht als
Auslöser-Regel — keine neue Prüfregel.

### Gefunden — die 500 hat eine Kante, nicht drei

Erwartet waren 1080 · 900 · 720. Gemessen: im Chrome **nur 900** (das Chrome
selbst), in der Root-500 **keine**. `.er-head` setzt `--t-disp-52` per Klasse
und schlägt damit die `h1`-Stufe auf 34 bei 720 aus `layout.css`; bei 390 bricht
„RENDER FAILED" um, ohne Überlauf (gemessen: `scrollWidth` = `clientWidth`).
Ob die Überschrift die mobile Stufe mitnehmen soll wie `.nf-display`, ist eine
Gestaltungsfrage — das State-Language-Blatt zeichnet keine Seite. **Tim
fragen**, nicht ungefragt bauen. Der Sweep hält den gemessenen Stand fest.

### Gefunden — ein lokaler Build ohne `DEV_GALLERY=1` backt die Galerie als 404

Die Galerie entscheidet zur Build-Zeit. Wer nur `next start` mit dem Flag
startet, bekommt 404 auf `/dev/components` und jeden `gallery.*`-Test rot. Das
Rig setzt `webServer.env` für Build und Start zugleich; von Hand heißt das
`DEV_GALLERY=1 DEV_ERROR_DRILL=1 npm run build`.

---

## Triage · 24.10.2026 — der Plan steht im Tracker, und jedes offene Issue hat eine Phase

Jede verbleibende Phase des Build-Plans hat jetzt ihr eigenes Issue (Label
`phase`): Launch-Pfad #477–#496 (H13, I1–I2, J1–J2, K1–K2, L2–L8, M1–M6),
nach dem Launch #497–#504 (F6–F11, H11, I3). U9 bleibt bei #470–#474. Das Issue
zeigt auf die Zeile im Plan und trägt das Abnahmekriterium als Checkliste — **der
Plan bleibt die Quelle für Umfang und Begründung, das Issue trägt den Stand.**
Der Phasen-PR schließt es mit `Closes #N`.

- **63 Issues einer Phase zugeordnet**, jedes mit einem Kommentar, der den Grund
  nennt. Dabei auch die neun, die in Milestones bereits gebauter Phasen lagen.
- **Sechs bewusst ohne Phase**, mit Begründung am Issue: #46 (Datum 28.10.),
  #71 und #97 (Sammlungen mit Auslösern), #188 (erster Cross-Origin-Aufrufer),
  #145 und #291 (`selftest.sh`-Reparaturen).
- **Geschlossen:** #193 (der Post ist seit U2 weg, #403), #381 (alle dreizehn
  haben eine Phase; die Wiederholung verhindert der Abschnitt *Before
  acceptance* in jedem Phasen-Issue).
- **15 leere Milestones gebauter Phasen geschlossen** (E1–E5, F2–F5, G1, G3, G4,
  G7, H8, L1), wie vorher schon C1–D3.

**Zwei Widersprüche im Plan, beim Anlegen gefunden und ins Issue geschrieben:**

- **L2 (#484):** Stufe L sagt „alle im Launch-Pfad", die Tabelle in „Zwei Pfade"
  und P0 führen das Threat Model als „danach". Vor dem Bau entscheiden.
- **M6 (#496):** U9 wartet auf den Cutover in einem anderen Repository, und der
  Plan sagt nicht, ob der Launch auf U9 wartet.

---

## Gefunden · 24.10.2026 — fünf rote Zellen, drei Ereignisse, und zwei davon stehen nirgends

`/api/systems/timseil-dev?window=91`, abgefragt 23.10.2026 22:10Z: `ok 57`,
`nodata 29`, `outage 5`, `incidents: []`. `uptime-log.txt` auf `ops-data` hat
dazu genau drei `down`/`up`-Paare — zwei davon überqueren Mitternacht UTC und
färben deshalb je zwei Zellen.

| Zellen | `downSec` | `down` → `up` (UTC) | Grund der Sonde | Stand |
|---|---|---|---|---|
| 05.09. | 16 348 | 01:10:23 → 05:42:51 | `http 4xx` | erklärt, oben unter 05.09. |
| 25.09. + 26.09. | 5 400 + 2 529 | 22:28:40 → 00:45:49 | `probe failed` | **nicht notiert** |
| 10.10. + 11.10. | 6 600 + 3 178 | 22:06:52 → 00:54:50 | `http 4xx` | **nicht notiert** |

- **Die Dauer ist in beiden neuen Fällen eine Kadenzlücke.** Zwischen dem
  `down`- und dem `up`-Lauf hat `probe.yml` **gar nicht** gelaufen:
  `36196883804` → `36206021695` (2 h 17 min) und `38090181603` → `38100026694`
  (2 h 48 min). Derselbe Befund wie am 05.09. („der Replay macht aus der
  Kadenzlücke eine Dauer"), zweimal wiederholt — und am 05.09. selbst lief
  dazwischen ebenfalls **kein** Sondenlauf (`33935340257` → `33947920204`).
  #180 ist geschlossen; die Grammatik-Hälfte ist jetzt #505 (M1).
- **25.09. fällt in einen Tausch.** `lastDeploy.at` von `a66c2f0` (#412, ein
  reiner Backlog-PR) ist 22:28:30Z, die Sonde fragt um 22:28:40Z und bekommt
  keine Verbindung — innerhalb des Versatzes `lastDeploy.at` → `startedAt`, den
  die Zeugen-Reihe misst. Kein Zeuge lief dort. Plausibel, nicht bewiesen.
- **10.10.: an diesem Abend gab es keinen Deploy und keinen Commit.** Ein `4xx`
  am Eingang, wie am 05.09. Ursache gegen den Host prüfen, Ergebnis nicht hier.
- Keines der drei hatte ein Post-Mortem. **Erledigt am 01.11.2026:** #506 ist der
  Beitrag, und INC-001 bis INC-003 stehen in `incidents`, eingetragen nach dem
  Runbook-Abschnitt aus #506. `/api/systems/timseil-dev` trägt sie an allen fünf
  Tagen, und auf `/work/timseil-dev` führt die Kerbe bis zum Log-Eintrag.
- **Der erste Beitrag seit #403 machte `e2e` rot: 61 Fehlschläge** (#506, Lauf
  `40118359888`). Die Blog- und SYS.04-Tests übersprangen sich bei leerem
  `content/posts` und liefen dann wieder, aber gegen den alten Korpus aus 25
  Beiträgen. Sie erwarteten den Titel `001-zero-downtime-…`, mindestens zwei
  oder drei Einträge, ein Pull-Quote und Nachbarn. **Behoben in #506 selbst**
  (`3d51171`): `e2e/widths.ts` liest jetzt Anzahl, ältesten Beitrag,
  SYS.04-Zeilen und Pull-Quote aus `content/posts`. Die zwei Nachbar-Tests
  überspringen sich mit benanntem Grund, solange ein Beitrag beide Enden ist.
  Die Lehre für K2 (#483) bleibt: ein Test, der den Korpus abtippt, wird vom
  nächsten Beitrag rot. *(24.10.2026, behoben 25.10.2026)*

---

## Triage · 24.10.2026 — Stufe U steht im Tracker, und die fünf Pflichten von U9 standen in keinem Issue

Gesucht über **alle** Zustände: kein Issue nannte `U9`, `cutover` oder `talos`,
und von 27 Milestones hieß keiner nach einer U-Phase. Die Pflichten von U9 lagen
auf drei Ebenen — eine davon meldet sich selbst, zwei nicht:

| Ebene | wo | hält es jemand? |
|---|---|---|
| selbstmeldend | `about.sheet.spec.ts:45-50` (drei `NOT_DRAWN_TODAY`-Ids, `minimumEntries: 61`), `about.css:182-191`, `en.ts:598-604`, `seed.sql:38-48` · `:51-59` | ja — der Lauf wird rot oder der Kommentar steht am Verbrauchsort |
| Plan und ADR | `build-plan.md:1307-1308`, ADR 0079 | nur ein Leser |
| **nur Prosa hier** | fünf Zeilen über 15.099 | **niemand** |

Die dritte Ebene war die Lücke, und sie war strukturell: die Regel im Kopf
dieser Datei sagt, dass am Ende der Stufe **geleert** wird. Derselbe Fehler wie
bei der F5-Abnahme, nur spiegelbildlich — damals stand der Fund im Tracker und
hier behauptete der Notizblock, ihn allein zu tragen.

### Angelegt — Milestone `U9`, fünf Issues

| # | was | blockiert durch |
|---|---|---|
| **#470** | `talos-prod` auf `live` — und heute **messt es nichts** | Cutover |
| **#471** | die geteilten Belege sind nach dem Cutover **eine Maschine, zweimal gezählt** | Cutover |
| **#472** | der Schlussstreifen auf `/about` kommt zurück, über eine andere Maschine | Cutover |
| **#473** | die VPS-Aussagen auf Seite und README überleben den Cutover | Cutover |
| **#474** | der `vat-check`-DELETE kann weg | **nur die Entscheidung** |

**Zwei Funde beim Schreiben, keiner davon aus dem Plan:**

- **#471 ist eine Entscheidung, kein Abschreiben.** `build-plan.md:1308` will die
  Cluster-Tracks auf `applied`, ADR 0079 sagt „kein einziger auf `core`, bis der
  Cutover zwei laufende Systeme unter denselben Track stellt". Nach dem Cutover
  sind **beide** Systeme `live`, also leiten die **fünf** geteilten Tracks
  (`Ingress & TLS`, `Metrics & alerts`, `PostgreSQL`, `Backups`,
  `AI-assisted engineering`) `core` von selbst ab — die Abnahme oben ist nur
  erfüllt, wenn die Zeilen vorher fallen. Wird die Seite **vom** Cluster
  bedient, heißt „zwei laufende Systeme" aber eine Maschine, zweimal gezählt.
  Will einen eigenen ADR.
- **#474s Bedingung ist schon erfüllt.** „Löschbar, wenn die Produktion den Seed
  einmal gelaufen ist" — `/api/systems` liefert heute genau `talos-prod` (01) und
  `timseil-dev` (02), die Zeile ist dort weg. Der DELETE wartet also nicht auf
  den Cutover, sondern auf die Abwägung: ein alter Datenbestand ohne U3-Seed
  scheitert danach **laut** an `system_no UNIQUE` statt still zu divergieren —
  und genau diesen Fehlschlag nennt die Datei selbst „the one worth having".

### Angelegt — zwei Reste aus U3, ohne Milestone

*Seitdem M4 (#475) und K1 (#476), zugeordnet von der Triage darüber.*

- **#475** — die Komponenten-Galerie schreibt vier Versionen ab, die gewandert
  sind. Heute gemessen, nicht vom 25.09. übernommen: `React 19.2` → 19.3.1,
  `pgx 5.10` → v5.11.0, `goose 3.27` → **v3.29.0** (der Backlog sagte 3.28),
  `Alloy 1.18` → v1.20.1. Die anderen sieben stimmen auf major.minor. Keine
  Prüfregel liegt dazwischen: `stack.gen.json` trägt **Namen**, keine Versionen.
  Die React-Zeile gehört #383 und wird dort nicht mitentschieden.
- **#476** — ADR 0079 nennt `Flannel` und `Cloudflare Tunnel` nicht,
  `stack.yaml:69` · `:73` führt beide, und `/api/systems` liefert alle zwölf
  öffentlich. Die Grenze des ADR ist unberührt.

### Bewusst verworfen, mit Begründung

- **Das Kachelraster bei 900 statt 720.** Steht als Entscheidung samt Messung am
  Verbrauchsort — `layout.css:379-396`, sieben Breiten, der Preis („zwischen 899
  und 720 zwei Kacheln, wo drei passten") benannt. Ein Issue wäre die Kopie
  eines Kommentars, den niemand übersehen kann.
- **Die `reasonKey`-Verzweigung auf `/about`.** Entschieden und am Ort
  kommentiert; sie bleibt, weil das Paar `reasonKey`/`owedBy` das Gerät aus
  ADR 0065 §3 ist.
- **Die Post-Mortems aus ADR 0079.** Kein offener Posten in diesem Sinne:
  `/api/systems/timseil-dev` liefert `incidents: []`, es hängt also kein
  `post_slug` ins Leere. Mit der ersten Kerbe wird es fällig, und dann erzwingt
  es Invariante 4, nicht ein Issue. **Dass die Kerbe selbst geschuldet ist** —
  fünf rote Zellen ohne eine einzige Incident-Zeile — ist der Eintrag darüber
  und nicht diese Triage.
- **Eine Markierung für erledigte Phasen im Build-Plan.** U6 hat genau das schon
  abgelehnt — eine Konvention erfinden, die es nicht gibt.

### Damit ist Stufe U im Tracker vollständig

U0–U8a sind gebaut, U9 ist die zehnte und letzte Phase. Was danach noch an
Stufe U hängt, hängt nicht an U9: **114 Issues warten auf die Triage**, die
seit U1 an sieben Stellen „nach U9" verschoben wurde. Die Issues oben sind die
Phase; die Triage ist die Stufe.

**Weiter geschuldet:** die Zeile über den Tausch von `1f0c93e` selbst. Ein
Eintrag kann seinen eigenen Tausch nicht enthalten, und ein eigener Doku-PR
tauscht nur erneut.

---

## #461–#466 · 22.10.2026 — Vier Dependabot-PRs, sechs bezeugte Fenster, und das grüne Häkchen war zwei Tage alt

Die Welle ist in der vorgegebenen Folge abgearbeitet, einer pro Durchlauf. Was
sie gekostet hat, stand in keinem der vier Diffs: **#465 war mit dreizehn grünen
Checks `CLEAN` und derselbe Commit war auf `main` sofort rot.**

| PR | Inhalt | Ausgang | `main` | `deploy` | Zeuge je Pfad | Nicht-200 | Versatz | Deckung |
|---|---|---|---|---|---|---|---|---|
| **#465** | `codeql-action` v4.38.3 → v4.39.0, dreimal | gemergt, **Lauf rot** | `3737b55` | **ausgefallen** | Fenster verworfen | — | — | — |
| **#466** | Go 1.26.10 — `api/go.mod` + `api/Dockerfile` | gemergt, grün | `5602f62` | 20:47:01 → 20:47:31 | **1 104** | **0** | +15,9 s | **12,1 s** |
| **#463** | traefik `575fa15` → `0f61502` + Versionskommentar | gemergt, **`deploy` rot → Rollback** | `0e0fdf3` | 21:29:24 → 21:30:43 | **1 195** | **1 × 503** (`/contact`) | — | **−29,0 s** |
| **#463** | derselbe Commit, `deploy` neu gestartet | grün | `0e0fdf3` | 21:36:16 → 21:36:46 | **62** | **0** | +4,3 s | **14,7 s** |
| **#464** | `@axe-core/playwright` 4.14.0 · `@playwright/test` 1.64.1 · `@redocly/cli` 2.64.0 | gemergt, grün | `2402235` | 22:14:05 → 22:15:08 | **1 011** | **0** | +10,9 s | **12,1 s** |
| **#462** | `react` + `react-dom` 19.3.1 | gemergt, grün | `e85d54b` | 22:36:30 → 22:37:03 | **955** | **1 × no connection** (`/api/health`) | +14,3 s | **11,7 s** |
| **#461** | der wartende Backlog-Eintrag, mit frischem Lauf | gemergt, grün | `02aa1cf` | 05:51:40 → 05:52:11 | **1 152** | **0** | +15,0 s | **13,0 s** |

Jeder `startedAt`-Wert zehnmal gelesen, zehnmal identisch — eine einzelne
Lesung ist im Rollout eine Stichprobe und keine Identität. Produktion lief beim
Schreiben dieses Eintrags `02aa1cf`, Prozess seit **05:52:22,977Z**; der Merge
dieses Eintrags tauscht sie wie jeder andere.

### Der stärkste Fund: ein Dependabot-Grün ist so alt wie sein Lauf

`3737b55` (#465) ging um 19:22:13Z raus und der Lauf auf `main` war in
dreiundvierzig Sekunden rot — **zwei Jobs, eine Ursache:**

| Job | Schritt | Befund |
|---|---|---|
| `scan` | `make check-vuln` | govulncheck: **GO-2026-6809**, `crypto/x509@go1.26.9`, erreichbar |
| `publish` | Trivy auf dem api-Image | **CVE-2026-111943** HIGH, `stdlib v1.26.9`, fixed in 1.26.10 |

Der erreichbare Pfad, den govulncheck druckt, ist
`internal/httpx/gen.go:2389:19` — `io.Copy` aus dem generierten OpenAPI-Handler
nach `x509.Certificate.Verify`.

**Die Lücke ist zeitlich, nicht in der Abdeckung.** Der PR-Lauf von #465 war
`39203685873` vom **19.10. 05:16Z**: `scan` grün um 05:16:59, `images` — und
damit Trivy auf api- **und** web-Image — grün um 05:19:06. Go 1.26.10 erschien
am **20.10.** Beide Scanner fragen eine lebende Datenbank, also ist derselbe
Baum an einem Tag grün und am nächsten rot, ohne dass sich eine Zeile bewegt.
Einmal falsch vermutet und hier korrigiert: `images` hat
`if: github.event_name == 'pull_request'` und läuft auf **jedem** PR; auf `main`
ist `images` übersprungen und `publish` macht denselben Scan. Es fehlt kein Job.

`CLEAN` heißt nicht aktuell: ohne „require branches up to date" meldet GitHub
auch einen zwei Tage alten Lauf als mergebereit. **Die drei verbliebenen PRs
haben deshalb vor dem Merge `gh pr update-branch` bekommen** — ein Merge, kein
Rebase — und erst deren Grün ist eine Aussage über heute. Für #462 hat
Dependabot den Branch selbst neu gesetzt, nachdem #464 gelandet war.

Der Fix ist #466 und sind zwei Zeilen, dieselben wie bei #433: `api/go.mod` auf
1.26.10 und der Build-Digest in `api/Dockerfile`. **Der Digest ist nicht vom Tag
kopiert** — über die Registry-API aufgelöst, der amd64-Config-Blob von
`9ce231b2` trägt `GOLANG_VERSION=1.26.10`, erstellt 2026-10-20.
`tools/check-versions.sh` vergleicht nur major.minor, `1.26` und der Patch in
`go.mod` bleiben also einig.

### Zwei Löcher im Deploy-Gate, und das zweite lobt sich selbst — #467 und #468

`0e0fdf3` wurde deployt, **kam hoch** und wurde trotzdem zurückgerollt.

| Zeit | was |
|---|---|
| 21:29:33,3Z | dokploy hat angenommen; `verify` startet, Grundlinie `20:47:43,907Z` |
| 21:30:28,3Z | der `0e0fdf3`-Prozess läuft an — **55,0 s** in ein 60-s-Budget |
| 21:30:34Z | **`witness.sh` sieht ihn** |
| 21:30:35,2Z | `verify` gibt auf: „60s elapsed and the deploy did not come up" |
| 21:30:39Z | Rollback bestellt, neue Grundlinie gelesen: **`21:30:28,341Z`** |
| 21:30:41Z | Rollback-`verify` besteht: „✓ a new process, up since **20:47:43,907Z**" |
| 21:31:33Z | der echte Rollback-Prozess läuft an |

**#468** ist die erste Hälfte: `verify-deploy.sh:139` hat 60 s Budget bei
`INTERVAL_SEC=3`, und im Rollout ist `/api/health` über zwei Prozesse
lastverteilt. Nach 55,0 s blieben zwei, drei Stichproben, jede ein Münzwurf,
und alle trafen den Zwilling. Derselbe Tausch, zwei Instrumente: der Zeuge mit
einer Anfrage pro Sekunde sah den neuen Prozess um 21:30:34, `verify` mit 3 s
Takt sah ihn nie. **Eine Sekunde Unterschied im Urteil, Faktor drei im Takt.**

**#467** ist die zweite und die schärfere: `verify-deploy.sh:189` wartet auf
eine Stichprobe, deren `startedAt` **ungleich** der Grundlinie ist — nicht
**neuer**. `deploy-gate.sh:183` liest die Grundlinie bewusst direkt vor dem
Rollback und erwischt dabei den eben angelaufenen neuen Prozess. Jeder noch
lebende ältere Prozess ist dann „ungleich" und besteht. Das Gate druckte `✓ a
new process` neben einen Zeitstempel, der **43 Minuten älter** war als seine
eigene Grundlinie, und für 52 Sekunden danach lieferte Produktion den Build
aus, den das Gate gerade für gescheitert erklärt hatte.

Der Neulauf des `deploy`-Jobs — **ohne Codeänderung, auf Entscheidung, nicht
als Flake-Abtun** — brachte `0e0fdf3` in 30 s live, mit +4,3 s Versatz und
14,7 s Deckung. Die Hälfte der Ursache ist damit auch belegt: derselbe Baum,
dasselbe Gate, einmal verloren und einmal gewonnen.

### Was Dependabot nicht mitbewegt: den Versionskommentar

`compose.lab.yaml:85` bekam den neuen Digest und darüber stand weiter
`# traefik v3.7.14`. Gemessen, nicht geraten: `575fa15` trägt
`org.opencontainers.image.version=v3.7.14` (06.10.), `0f61502` trägt
**v3.7.15** (15.10.). **Keine Prüfung fängt das** — `check-pins.sh` liest
`.cosign-image` und `tools/*.sh`, `check-compose.sh` Regel 8b verlangt einen
Digest, keine Version daneben. Die Zeile ist mit dem Bump korrigiert; der
Zustand, vor dem `check-pins.sh` selbst warnt, war genau eingetreten: „a bare
hash is unreadable six months later".

### react 19.3.1 bewegt das Bundle um null Byte

`make bundle-size` bricht ab — `static/chunks/2p5y--z8cofcj.js holds framework
and our own modules`. Das ist **#301** und nicht der Build: das Werkzeug kann
einen gemischten Chunk nicht **zuordnen**, und die **Summe** hängt nicht an der
Zuordnung. Also von Hand, mit denselben Eingaben wie `bundle-size.sh` — jedes
`<script src>` aus `.next/server/app/en.html` ohne Polyfills, `gzip -9`:

| Baum | Dateien | Initial JS |
|---|---|---|
| `main` `2402235` | 8 | **146 387 B** |
| #462, react 19.3.1 | 8 | **146 387 B** |

**Byte für Byte identisch**, 3 613 B unter dem Budget von 150 000 B. Beide im
selben Arbeitsbaum gebaut, nicht in einem Worktree. Und keine Drift: `make
check` grün und `git status` leer, `stack.gen.json` trägt major.minor, also
bleibt „React 19.3" stehen — geprüft, nicht angenommen.

### Ruhezustands-Zählung, fortgeschrieben

**Sechs neue Zeilen in der Tabelle oben**, eine je bezeugtem Fenster. Das
Fenster um `3737b55` ist **verworfen**: `publish` war rot, `deploy` fiel aus,
also konnte es per Definition keinen Tausch enthalten — dasselbe Urteil wie
beim fünften Fenster ohne Tausch, das deshalb verworfen wurde. Dieses ist das
sechste solche Fenster und das zweite verworfene.

Nachgerechnet über alle Zeilen: **33 Läufe, 49 117 Anfragen, 9 Ausfälle in
8 Läufen.** Der Stand vor dieser Welle war 27 Zeilen, 43 638 Anfragen,
7 Ausfälle in 6 Läufen; dazu kommen 5 479 Anfragen und 2 Ausfälle. Nachgezählt,
nicht übernommen — die Textsumme vor #460 („rund 42 540") prüft sich als
42 535 über 26 Zeilen.

**Und die Deckung des Rollback-Fensters ist negativ: −29,0 s.** Der
Rollback-Prozess lief erst 21:31:33Z an, das Fenster schloss 21:31:04Z. Es hat
den Tausch, zu dem es gehörte, nicht zu Ende bezeugt — #453 in Reinform,
diesmal nicht am Zwilling, sondern an einem Rollback, den der 30-s-Nachlauf
nicht mehr erreicht. Die 503 liegt deshalb **im** Tausch und sagt über die
**Lage** im Tausch nichts; als Beleg steht sie an #304.

Die Deckungen sind nachgerechnet, nicht gerundet: Sekunde N liegt bei
`start + N - 1` (`witness.sh:316`), die Deckung ist also letzte Sekunde minus
`startedAt`. Was die fünf sauberen Fenster über #304 sagen können, ist
deswegen **unterschiedlich viel**:

| Tausch | Deckung | hätte ein Loch gesehen bei |
|---|---|---|
| `0e0fdf3` (Neulauf) | **14,7 s** | +11,3 · +12 · +12,9 · +13,3 — das ganze Band |
| `02aa1cf` | **13,0 s** | +11,3 · +12 · +12,9 — **nicht** +13,3 |
| `5602f62` | **12,1 s** | +11,3 · +12 — **nicht** +12,9 und darüber |
| `2402235` | **12,1 s** | +11,3 · +12 — **nicht** +12,9 und darüber |
| `e85d54b` | **11,7 s** | +11,3 — **nicht** +12 und darüber |

Ein sauberes Fenster ist also nur so breit wie seine Deckung, und vier dieser
fünf reichen nicht über das Band hinaus. Das ist #453, und es ist der Grund,
warum „fünf saubere Tausche" hier **nicht** „#304 tritt nicht auf" heißt.

---

## #459 · 17.10.2026 — Das Loch liegt zwölf Sekunden nach dem Prozess, und es war nur sichtbar, weil der Rest groß genug war

**Die erste Nicht-200 der Nacht, nach rund 42 500 gemessenen Anfragen.** Der
Tausch zu `206df65` zeigt auf `/` eine **503**, während `/api/health` durch
dieselbe Sekunde 200 hält. Das ist Evidenz für **#304**, und zwar die vierte.

| | |
|---|---|
| `e2e` | 04:56:10 → 05:13:44, **17:34**, grün |
| `deploy` | 05:13:47 → 05:14:15 |
| `ops.lastDeploy.at` | 05:14:11Z |
| `startedAt` (5 × gezählt) | **05:14:25,711Z** |
| Versatz | **+14,7 s** |
| **rote Sekunde** | **1104 → ≈ 05:14:37Z** |
| **Abstand zu `startedAt`** | **+11,3 bis +13,3 s** |
| `/` | 1 107 Anfragen, **1 106 × 200, 1 × 503** |
| `/api/health` | 1 107 Anfragen, **1 107 × 200** |

Die Sekundennummer ist **Wanduhrzeit, kein Index** — `elapsed=$(( now - start +
1 ))` in `tools/witness.sh:316`. Deshalb ist die Sekunde auf ±1 s festgenagelt;
die Spanne kommt allein daher, dass `witness.sh` seine eigene Uhr ein bis zwei
Sekunden nach der Logzeile des Runners nimmt. **In Wanduhrzeit umgerechnet, wie
die Regel es verlangt** — und diesmal liegt die rote Sekunde wirklich im
Tauschfenster, anders als beim vierzehnten Tausch, wo dieselbe Arithmetik einen
Fund abgewiesen hat.

**Dreimal dieselbe Form, und jetzt ein Cluster statt dreier Punkte:**

- **503, kein 404.** Der Router steht, der Dienst hat keinen gesunden Endpunkt.
- **`/api/health` hält durch.** Nur der Container, der die Seite ausliefert,
  zeigt das Loch — das vierte Mal.
- **Das Loch liegt nach dem Anlaufen des neuen `api`-Prozesses**, nicht im
  `deploy`-Job. Die drei belastbaren Abstände sind jetzt **+11,3…13,3**, **+12**
  und **+12,9 s** — also rund **12 s**, und nicht drei verstreute Werte.

### Und der eigentliche Satz: gesehen wurde es nur, weil der Rest groß genug war

Dieses Fenster deckte **15,3 s** über das Anlaufen des ausliefernden Prozesses
hinaus. Dasselbe Werkzeug deckte beim `3b990e5`-Tausch derselben Nacht **3,4 s**
— der Nachlauf ist 30 s **ab dem Zwilling**, nicht ab dem endgültigen Prozess.
Ein Loch bei +12 s ist für einen Rest von 3,4 s unsichtbar.

| Tausch | Deckung | hätte +12 s gesehen? |
|---|---|---|
| `3b990e5` | 3,4 s | **nein** |
| `50bd9cc` | 14,4 s | ja |
| `944a1e4` | 13,3 s | ja |
| `592da9d` | 13,7 s | ja |
| `d0bdd76` | ≈ 21,2 s | ja |
| **`206df65`** | **15,3 s** | **ja — und hat** |

**#453 ist damit keine Aufräumarbeit.** Es ist der Unterschied zwischen „dieser
Defekt ist gemessen" und „dieser Defekt ist nicht gemessen", und die Nacht hat
beide Ausgänge geliefert. Eins von sechs Fenstern hätte die 503 verschluckt.

### Nachtrag `72f6a8e` — sauber, und diesmal heißt das etwas

Der Tausch direkt nach der 503 ist **1 103 × 200 je Pfad**, null Nicht-200. Das
ist nur deshalb eine Aussage, weil das Fenster weit genug reichte: **15,2 s**
über das Anlaufen des ausliefernden Prozesses hinaus (`startedAt`
05:54:19,795Z, `lastDeploy.at` 05:54:05Z, Versatz **+14,8 s**). Ein Loch im
gemessenen Band +11,3…13,3 s hätte also drinnen gelegen. Es war nicht da.

**Damit hat #304 erstmals eine begrenzte Zahl statt zweier Vorkommen:**

| Tausch | Deckung | konnte ein ~12-s-Loch sehen | Ergebnis |
|---|---|---|---|
| `3b990e5` | 3,4 s | **nein** | blind |
| `50bd9cc` | 14,4 s | ja | sauber |
| `944a1e4` | 13,3 s | knapp | sauber |
| `592da9d` | 13,7 s | ja | sauber |
| `d0bdd76` | ≈ 21,2 s | ja | sauber |
| **`206df65`** | **15,3 s** | **ja** | **1 × 503** |
| `72f6a8e` | 15,2 s | ja | sauber |

**Rund ein Tausch von sechs**, gezählt nur über die Fenster, die es überhaupt
sehen konnten. Zwei Vorbehalte bleiben ausdrücklich stehen: die 13,3 s von
`944a1e4` liegen genau auf der Bandobergrenze, und die Deckung von `d0bdd76` ist
**hergeleitet**, nicht gelesen — der Runner hatte dort den `printf`-Fehler mit
dem führenden `-`. Beide machen den **Nenner** weicher, nicht den Zähler: die
503 selbst ist gelesen.

Die Tabelle steht mit derselben Arithmetik als Kommentar an **#304**.

**Dieser Eintrag wartet auf seinen Merge** — er wurde um 05:55 geschrieben, und
sein eigener Merge erzeugt den nächsten Tausch, den dann wieder jemand bezeugen
müsste. Die Schleife endet hier, also endet sie mit einem geschriebenen Fund und
einem offenen PR, nicht mit einem Fund in einer Chat-Nachricht.

### Das Eskalationskriterium ist erfüllt — zum ersten Mal

Die Zählung sagt es wörtlich: „ein Issue wäre es, wenn ein Lauf **zwei**
Ausfälle auf **einem** Pfad zeigt **oder einer in den Tausch fällt**." Dieser
fällt in den Tausch. Also ist das Kriterium **erfüllt**, und zwar erstmals seit
H7a — alle sechs Ausfälle davor lagen im Ruhezustand, sieben bis achtzehn
Minuten vom Tausch entfernt.

Was es verlangt, existiert schon: **#304**, und dort steht die Beobachtung jetzt
mit der Arithmetik daneben. Kein neues Issue, aber auch nicht die Zeile „nicht
erfüllt", die hier beinahe gestanden hätte.

### Offen

- **#304** hat jetzt vier Beobachtungen und einen Cluster bei rund 12 s.
- **#453** offen, und durch diesen Lauf begründet statt nur begründbar.
- **#323** offen, Klausel 1 braucht eine Entscheidung.
- **#359** ist als nächste Einheit gewählt: der einzige offene Bug mit
  vollständigem Abnahmekriterium und **ohne** offene Entscheidung. Geplant, nicht
  begonnen.

---

## #458 · 17.10.2026 — Ein Zeuge pro `e2e`-Versuch, und zwanzig Sekunden, die eine Messung kosteten

Der erste **Code**-Fix dieser Nacht: `bundle-size.sh` nennt jetzt den Clean statt
den Build, wenn `.next` nicht weichen will. `d0bdd76`, und weil der Typ `fix`
ist, hat `release.sh` daraus **`v0.47.3`** geschnitten — die erste Freigabe der
Nacht, nach sechs Merges mit `chore` und `docs`, die korrekt keine gaben.

### Der Fix, und wie er geprüft ist

`rm -rf .next && npm run build` meldete den Grund des Builds für beide Fälle.
`make dev` lässt root-eigene Dateien in `.next/dev`, `rm` kommt nicht dran, und
der Lauf endete auf `npm run build failed` für einen Build, der **nie begonnen
hatte** — zweihundert Zeilen `Permission denied` darüber, und die Meldung zeigte
auf die falsche Hälfte. Vier Sichtungen, je eine Viertelstunde (#323).

Jetzt sind es zwei Befehle. Beide Richtungen echt reproduziert, nicht behauptet:

| Fall | Meldung |
|---|---|
| Clean scheitert | `✗ could not remove …/web/.next — the build never started` + die echte `rm`-Zeile + der Ausweg |
| Clean gelingt, Build scheitert | `✗ npm run build failed` — unverändert |

`bundle-size.sh` stand **gar nicht** in der Kopierliste von `selftest.sh`, hatte
also keine Abdeckung. Jetzt ein `refuses`-Fall: ein nicht schreibbares
Verzeichnis ist dieselbe Weigerung von `rm`, ohne dass ein Container dafür
gebraucht wird. **Ohne den Fix geht er rot** (`rejected, but not for 'the build
never started'`) — geprüft, indem die Datei auf `HEAD` zurückgesetzt wurde. Und
er lief **in CI** um 03:55:11, die `id -u`-Sperre hat ihn dort nicht
stillschweigend übersprungen.

**#323 bleibt offen.** Klausel 1 — `make dev`, dann `make bundle-size`, ohne von
Hand zu löschen — braucht die Entscheidung, die das Issue benennt und nicht
trifft: Dev-Container als `node`, oder Build-Ausgabe aus `.next` heraus.

### Der Fund: der Zeuge gehört an den `e2e`-**Versuch**, nicht an den Lauf

`f0e5998` ist **unbezeugt**, und die Ursache ist die Zeitplanung, nicht der Host:

| | |
|---|---|
| Zeuge an, während `e2e`-Versuch 1 lief | 03:01:06 |
| `e2e`-Versuch 1 | 28:48, **rot** → `deploy` übersprungen |
| Reißleine 2 700 s ausgelaufen | **03:46:06** |
| `e2e`-Versuch 2 nach Neulauf | 14:56, grün, fertig 03:46:23 |
| `deploy` begann | **03:46:26** |

**Zwanzig Sekunden.** Die Reißleine verbrannte in einem Fenster, in dem `deploy`
per Definition nicht liegen konnte — ein roter `e2e` sperrt ihn. Ein zweiter
Zeuge lief um 03:51 an und maß, was längst vorbei war.

Die Regel, die bisher fehlte: **ein Zeuge pro `e2e`-Versuch.** Der Runner prüft
nach jedem Fenster, ob die Ziel-`sha` ausliefert, und armiert sonst neu. Beim
nächsten Tausch hat das gleich funktioniert — Start 04:13:34, zwölf Sekunden
nach `e2e`.

### Der bezeugte Tausch

| | |
|---|---|
| `e2e` | 04:13:22 → 04:28:15, **14:53**, grün |
| `deploy` | 04:28:17 → 04:28:39 |
| `ops.lastDeploy.at` | 04:28:37Z |
| `startedAt` (5 × gezählt) | 04:28:52,755Z |
| **Versatz** | **+15,8 s** |
| Zeuge je Pfad | **934 × 200**, 6 s ohne Stichprobe |

Null Nicht-200. #453 bekommt einen sechsten Datenpunkt, **hergeleitet statt
gelesen**: Spanne ≈ 940 s ab 04:13:34, also Ende ≈ 04:29:14, Zwilling-Abstand
≈ 8,8 s, Deckung ≈ 21,2 s. Hergeleitet, weil mein eigener Runner die Endzeit
nicht aufschrieb — siehe unten.

### `p95` las 241,2 ms, und das ist die #452-Notiz, nicht eine Regression

`measuredAt 04:33:52` liegt **fünf Minuten nach** dem Start des Prozesses
(04:28:52) und 74 s vor `generatedAt`. Dieselbe Form wie am 15.10., als 950 ms
gelesen wurden und die nächste Messung 22,8 ms ergab: die Messung, die kurz nach
einem Neustart fällt, misst die Aufwärmphase. Wer sie als Zustand nimmt, meldet
eine Regression, die es nicht gibt. **Nicht als Zustand notiert.**

**Und eine eigene zweite Messung liegt nicht vor.** Um 04:35 und um 04:38
gelesen, beide Male dieselbe `measuredAt` — die Momentaufnahme war noch nicht
erneuert. Die Einordnung stützt sich also auf den Vorfall vom 15.10. und auf
die Zeitarithmetik, nicht auf einen zweiten Wert von hier. Das ist der
Unterschied zwischen „ist erklärt" und „ist widerlegt".

### Zwei eigene Werkzeugfehler, beide aus derselben Familie

- **`kill` kam mit 0 zurück und traf den Zeugen nicht.** PID 1065495 war nur das
  Wrapper-Skript; der Zeuge war 1065510 und maß weiter. Erst das Nachzählen der
  Prozesse zeigte es. Ein Rückgabewert ist kein Beweis — dieselbe Wurzel wie die
  `pkill`-Falle, einen Stock höher.
- **`printf '--- witness exit …'` schrieb nichts.** Eine Formatzeichenkette, die
  mit `-` beginnt, wird als Option gelesen — genau die Portabilitätsfalle, die
  im Kopf von `witness.sh` für `echo` steht. Deshalb fehlt die Endzeit oben und
  die Deckung ist hergeleitet. Der nächste Runner stellt ein Zeichen davor.

### Offen

- **#323** offen, Klausel 1 braucht eine Entscheidung.
- **#429** hat jetzt eine **gemessene Rate**: der Zähl-Test fiel in **3 von 12**
  `e2e`-Läufen dieser Nacht (25 %), jedes Mal mit identischen Zahlen, und
  **zwei** davon auf `main`, wo `deploy` dadurch übersprungen wird. Steht als
  Kommentar am Issue, nicht hier.
- **#453** offen, sechs Datenpunkte.
- **I1** geplant, gesperrt an drei Entscheidungen (Tokens, Lenis/GSAP, Ambient-Ebene).
  *Entschieden am 26.12.2026: ADR 0084 und 0085, Ambient bleibt I3.*

---

## #450 · 17.10.2026 — Eine Lesung ist keine Identität, und `e2e` ist doppelt so lang wie behauptet

Die Dependabot-Warteschlange ist leer. `592da9d` (#450) hat `@next/mdx` und
`eslint-config-next` von 16.3.6 auf 16.3.8 gezogen, transitiv
`@next/eslint-plugin-next` — drei Pakete, alle `dev: true`, keine
Produktions-Abhängigkeit. Davor `944a1e4` (#455), der Eintrag, der auf das Ende
von Dokploys Aufräumfenster gewartet hat; gemergt um 00:04:28 UTC, gemessen.

**Die Prämisse stand in der Config, nicht im Kopf.** `.github/dependabot.yml`
sperrt `next`, `@next/mdx` und `eslint-config-next` nur für **semver-minor**;
16.3.x-Patches sollen ankommen. #450 ist ein Patch *innerhalb* der mit #445
festgeschriebenen Linie und zieht die beiden Pakete auf das `next` 16.3.8, das
`main` schon trug. Der PR steht nicht gegen die Entscheidung, er vollzieht sie.

**Das rote `e2e` vom 14.10. war der Zähl-Test, und diesmal brauchte es keine
Wiederholung.** `touch-targets.coarse.spec.ts:207`, der #429-Mechanismus. Nach
`gh pr update-branch` lief die frische CI **von selbst grün** — die eine
erlaubte Wiederholung ohne Codeänderung blieb ungenutzt.

### Korrektur: `e2e` auf `main` ist 12:40 bis **34:57**, nicht bis 17:38

Im Eintrag darüber steht die Spanne 12:40–17:38, aus sechs Stichproben. Sie ist
falsch, und zwar an der Obergrenze um den Faktor zwei:

| `main` | `e2e` | |
|---|---|---|
| `944a1e4` | **34:57** | grün |
| `592da9d` | 17:24 | grün |

**34:57 und grün** — lang heißt also nicht rot. Die alte Notiz koppelte die
29,5 min vom 01.10. an einen roten Lauf und legte den Verdacht nahe, eine lange
`e2e` sei eine mit Wiederholungen. Dieser Lauf widerlegt das.

**Die Regel „sofort bei `in_progress` starten" hält** — sie ist der einzige
Weg, der auch bei 34:57 noch Vorlauf hat. Was nicht hält, ist die
**Reißleine**: 1 800 s decken eine 35-Minuten-`e2e` nicht. Beide Zeugen danach
liefen mit `WITNESS_MAX_SEC=2700`.

**Und der erste Zeuge lief tatsächlich leer**, 1 800 × 200 je Pfad ohne einen
neuen Prozess. Ein **verketteter** zweiter übernahm mit **4 s Lücke** und
schrieb die Identität vor seinem Start mit — `23:32:29,559Z`, unverändert. Also
ist belegt und nicht bloß gehofft, dass in der Lücke nichts getauscht wurde.
Die Lebendprüfung hing an der **Ergebnisdatei**, nicht an einem Prozessmuster.

### Der Fund: eine einzelne Lesung von `/api/health` kann einen Prozess melden, der schon weg ist

Um 00:40:17, neun Sekunden nach dem `deploy`, meldete `/api/health`
`startedAt 00:39:53,604Z` — **vor** `ops.lastDeploy.at` (00:40:04Z). Das wäre
der erste **negative** Versatz der Reihe gewesen, ein Tausch, bei dem der
Prozess vor seiner eigenen Meldung anläuft.

Er war es nicht. Acht Stichproben später:

| | |
|---|---|
| erste Lesung, 00:40:17 | `00:39:53,604Z` — ein **Zwilling**, der schon abgeräumt wird |
| 8 × gelesen, 00:40:40 ff. | `00:40:16,706Z`, stabil |
| `ops.lastDeploy.at` | 00:40:04Z |
| **Versatz, richtig** | **+12,7 s** — mitten im bekannten Band |

Im Rollout ist `/api/health` über **zwei** Prozesse lastverteilt, also ist eine
Lesung eine Stichprobe und keine Identität. Wer einmal liest, liest mit
Wahrscheinlichkeit den Prozess, der in Sekunden verschwindet. Eine erfundene
Zahl wäre das Ergebnis gewesen — und zwar eine spektakuläre, weil ein negativer
Versatz nach einem Befund aussieht. **Identität wird gezählt, nicht gelesen:
mehrfach abfragen, bis der Wert stabil ist.**

Derselbe Familienname wie die `p95`-Notiz von #452: dort ist die Zahl alt, hier
ist der Prozess alt. Beides sieht nach Zustand aus und ist eine Stichprobe.

### Zwei bezeugte Tausche, beide sauber

| Tausch | `main` | `ops.lastDeploy.at` | `startedAt` (gezählt) | Versatz | Zeuge je Pfad |
|---|---|---|---|---|---|
| — | `944a1e4` | 00:40:04Z | 00:40:16,706Z | **+12,7 s** | **339 × 200** |
| — | `592da9d` | 00:59:07Z | 00:59:19,327Z | **+12,3 s** | **1 087 × 200** |

Null Nicht-200 in beiden, 0 bzw. 4 s ohne Stichprobe. Die Seite berichtet
`v0.47.2-14-g592da9d`, `status ok`, p95 **72,3 ms**, `uptime90d` 78,88 %,
`systemsLive` 1 von 2.

### #453 hat jetzt vier Datenpunkte, und das Muster hält

Deckung nach dem Anlaufen des ausliefernden Prozesses = **30 s minus dem
Abstand Zwilling → endgültiger Prozess**:

| Tausch | Abstand | Deckung |
|---|---|---|
| `3b990e5` | 26,6 s | **3,4 s** |
| `50bd9cc` | 15,6 s | 14,4 s |
| `944a1e4` | 16,7 s | 13,3 s |
| `592da9d` | 16,3 s | 13,7 s |

Drei von vier liegen knapp über den bekannten #304-Abständen (+12 s, +12,9 s),
einer klar darunter. Vier Punkte sagen: der Normalfall ist ein Abstand um 16 s,
und der Ausreißer bei 26,6 s ist der, der das Fenster zumacht. Die Deckung
bleibt ein Rest, kein Versprechen — #453 unverändert offen.

### Nachtrag `a60f44c` — die erhöhte Reißleine hat sich in achteinhalb Minuten bezahlt

Der Merge dieses Eintrags lief in eine `e2e` von **38:30** — grün, und damit
wieder ein neues Maximum. Die von mir veröffentlichte Obergrenze war heute
Nacht **zweimal** zu klein: 17:38, überholt von 34:57, überholt von 38:30.

**Das ist der Beleg für die Reißleine, und er ist knapp.** Der Zeuge lief um
01:19:26 an, mit `WITNESS_MAX_SEC=2700`:

| | |
|---|---|
| Zeugenstart | 01:19:26Z |
| alte Reißleine (1 800 s) wäre ausgelaufen | **01:49:26Z** |
| `deploy` | 01:57:53Z → 01:58:15Z |
| Zeugenende | 01:58:45Z, nach **2 359 s** |

**Achteinhalb Minuten** zwischen der alten Grenze und dem Tausch. Mit 1 800 s
wäre diese Messung verloren gewesen — derselbe Ausgang wie bei #439, nur aus
einem anderen Grund: dort lag die Runner-Warteschlange davor, hier ist die
`e2e` selbst länger als die Reißleine.

**Die Lehre ist nicht die Spanne, sondern das Misstrauen gegen sie.** Eine aus
Stichproben geschätzte Obergrenze ist in einer einzigen Nacht zweimal überholt
worden.
Richtig ist: **sofort bei `in_progress` starten** und die Reißleine **großzügig**
setzen, weil ein zu früher Start nichts kostet und ein zu kurzes Fenster die
ganze Messung.

| Tausch | `main` | `ops.lastDeploy.at` | `startedAt` (10 × gezählt) | Versatz | Zeuge je Pfad |
|---|---|---|---|---|---|
| — | `a60f44c` | 01:58:13Z | 01:58:28,779Z | **+15,8 s** | **2 359 × 200** |

Null Nicht-200, 9 s ohne Stichprobe. `v0.47.2-15-ga60f44c`, p95 **67,8 ms**.
Die Identität wurde zehnmal gelesen und war zehnmal gleich — nach dem Fund von
oben wird hier nicht mehr einmal gelesen.

**#453, fünfter Datenpunkt:** Abstand Zwilling → endgültiger Prozess 13,8 s,
Deckung danach **16,2 s**. Damit deckt dieses Fenster die bekannten
#304-Abstände (+12 s, +12,9 s) ab. Vier von fünf tun das; der Ausreißer bleibt
`3b990e5` mit 3,4 s.

### Offen — und warum die Schleife hier hält

- **I1 · Boot-Sequenz** ist die nächste Einheit und **geplant**, aber nicht
  begonnen. Sie hängt an drei Entscheidungen, die mir nicht gehören:
  **(1)** sechs neue `--d-boot-*`-Tokens in `tokens.css` — die Offsets
  (80/340/640/1040/1200/2400) dürfen nicht als `animation-delay` hart im CSS
  stehen, `tools/check-tokens.sh:80` fängt das, und seine Meldung nennt die
  neun bestehenden Dauern. `--d-decode: 540ms` **existiert** und ist genau die
  Decode-Dauer des Blattes.
  **(2)** Lenis und GSAP ScrollTrigger für **I2** — zwei neue Abhängigkeiten
  gegen #237 (143 KB von 150 KB), und der Plan nennt I2 ausdrücklich *ein*
  Integrationsproblem.
  **(3)** Die **Ambient-Ebene** steht in der Spec-Tabelle des Blattes
  (1900 ms, opacity .06), der Build-Plan schiebt sie nach **I3, nach Launch**.
  Zwei Quellen, ein Widerspruch.
  *Alle drei entschieden am 26.12.2026: ADR 0084 und 0085, Ambient bleibt I3.*
- **#453** offen, fünf Datenpunkte.
- **#304**: fünf bezeugte Tausche in dieser Nacht, **alle sauber**, keine neue
  Evidenz.

---

## #451 · 16.10.2026 — Zwei rote Gründe, beide echt, und ein Fenster, das zu früh zumacht

`goose` 3.28.0 → 3.29.0 in `/api`, gemergt als **`3b990e5`**. Der PR war an
**zwei** Stellen rot, und keine davon war ein Flake:

| Check | Ursache | Handgriff |
|---|---|---|
| `check` | `api/internal/seed/stack.gen.json` liest die goose-Version aus `api/go.mod` und stand eine Minor zurück | `make gen`, eine Zeile — dieselbe Form wie #424 |
| `title` | Dependabots Titel war **85** Zeichen, und der Squash hängt ` (#451)` an | gekürzt auf 61 + 7 = **68** von 72, vorher mit `tools/check-pr-title.sh` gemessen |

Der Zweig hing außerdem drei Commits hinter `main` — `gh pr update-branch`, also
ein Merge und kein Rebase. `go.sum` verliert dabei die OTel-Hashes: nachgesehen,
nicht angenommen, denn `api/internal/traceparent/traceparent.go` sagt im Kopf,
dass das SDK **bewusst** noch keine Abhängigkeit ist (F6 liegt nach dem Launch).
Es sind alte transitive Hashes der vorigen grpc-Version, kein Verlust.

### Der Tausch, und der größte Versatz der Reihe

| | |
|---|---|
| `e2e` auf `main` | 22:15:39Z → 22:28:19Z |
| `deploy` | 22:28:22Z → 22:29:02Z, 40 s |
| `ops.lastDeploy.at` | 22:28:59Z, `result ok`, `sha 3b990e5` |
| `api`-Prozess `startedAt` | 22:29:17,556Z |
| **Versatz** (`lastDeploy.at` → `startedAt`) | **18,6 s** |

**18,6 s ist der größte Versatz der Reihe** — bisher stand das Maximum bei
15,9 s (#445) und das Minimum bei 3,9 s (#447). Die Seite berichtet
`v0.47.2-11-g3b990e5`, `status ok`, p95 **73,9 ms** bei `measuredAt`
22:29:17,563Z: das ist die erste Messung des neuen Prozesses und keine alte,
also diesmal **kein** Fall der #452-Notiz über das minutenalte `p95`.

### Der Fund: `e2e` auf `main` dauert 12:40 bis 17:38, nicht 17 bis 30 Minuten

Der Zeuge wurde zehn Minuten nach `e2e`-Start angeworfen, weil „`e2e` dauert
17–30 min" als Erfahrungswert im Kopf stand. Nachgezählt an den letzten sechs
`ci`-Läufen auf `main`:

| Lauf | `e2e` |
|---|---|
| `3b990e5` | 12:40 |
| `aa6c757` | 13:23 |
| `13899c4` | 14:36 |
| `0ac5e99` | 12:41 |
| `59fc9c7` | **17:38** |
| `51f9197` | 14:10 |

**Die Spanne ist 12:40 bis 17:38, im Mittel rund 14 Minuten.** Nach den zehn
Minuten Warten blieben heute **2:40** Rest; bei einem Lauf wie `0ac5e99` wäre
der Tausch **verpasst** worden. Die Regel war also knapp daneben, und zwar in
die gefährliche Richtung.

**Die richtige Regel ist die einfachere:** anwerfen, **sobald `e2e`
`in_progress` ist**, nicht N Minuten danach. Die Reißleine des Zeugen liegt bei
1 800 s und deckt damit die längste gemessene `e2e` plus Deploy (17:38 + 0:40 ≈
18,5 min) mit Abstand. Der #439-Fehlgriff kam **nicht** vom zu frühen Start,
sondern vom Start **vor** dem `e2e`-Start — dort lagen noch elf Minuten
Runner-Warteschlange davor, die keine Reißleine überbrückt.

### Der Zeuge ist sauber, und das Fenster schließt 3,4 s nach dem Prozess

| | |
|---|---|
| Zeugenstart | 22:26:25Z |
| neuer Prozess gesehen (der **Zwilling**) | ≈ 22:28:51Z — Laufende minus 30 s Nachlauf |
| Zeugenende | 22:29:21Z |
| `/` | **176 × 200** |
| `/api/health` | **176 × 200** |
| Nicht-200 | **0** |

Je Pfad eine Sekunde ohne Stichprobe — der Lauf sagt das selbst, statt sie
glattzubügeln. Die Zeile in der Ruhezustands-Tabelle oben ist die **kürzeste**
der Reihe und wiegt entsprechend wenig: 176 Anfragen je Pfad sind ein Beleg
über den Tausch, keiner über den Ruhezustand.

**Und damit zum fünften Mal die Notiz, die nie ein Issue wurde.** Der Nachlauf
hängt am **ersten** neuen `api`-Prozess, und das ist im Rollout der Zwilling; ab
`seen_at` wird die Identität nicht mehr gelesen (`tools/witness.sh:324`,
`tools/witness.sh:334`). Das Fenster lief **3,4 s** nach dem Anlaufen des
Prozesses aus, der die Seite jetzt ausliefert — die zwei belastbaren
#304-Beobachtungen liegen bei **+12 s** und **+12,9 s** nach `startedAt` und
damit **außerhalb**. Das `✓ every answer was 200` ist wahr und enger, als es
sich liest; genau die Form, von der der Kopf dieser Datei sagt, dass ein
Instrument sie nicht haben darf.

Die Notiz steht seit H5c, als dritte und vierte gezählt am 03. und 04.09.2026
(`backlog.md:6965`, `backlog.md:6607`, Aufgabe ausformuliert in
`backlog.md:7204`). **Jetzt #453**, damit sie nicht ein sechstes Mal gefunden
wird.

### Nachtrag #454 — der Nachlauf ist 30 s **minus** dem Zwilling, und das ist zweimal gemessen

`50bd9cc`, der Doku-Merge dieses Eintrags, hat selbst zwei Messungen geliefert
und die Aufgabe aus #453 geschärft.

**`e2e` auf `main` war rot, und es war wieder der Zähl-Test.**
`touch-targets.coarse.spec.ts:211` bei `coarse-390` erwartet 2 interaktive
Elemente in `<main>` auf `/` und zählt 1 — 1 failed, 348 skipped, **2 457
passed**, dieselbe Zeile und dieselbe Zahl wie bei #448. Der #429-Mechanismus,
also die **eine** erlaubte Wiederholung ohne Codeänderung: `gh run rerun
--failed`, grün, **kein Code angefasst**. Die Spanne von oben hält sich dabei
auf die Sekunde: Versuch 1 **13:35**, Versuch 2 **17:38** — derselbe Wert wie
das bisherige Maximum.

**Zwei Fenster, zwei Zeilen in der Ruhezustands-Tabelle:**

| Fenster | Anfragen je Pfad | Nicht-200 | |
|---|---|---|---|
| 23:00 – 23:29:56, Zeuge bis an die Reißleine | **1 800 × 200** | **0** | `deploy` war durch das rote `e2e` gesperrt, also korrekt `✗ this window is not the deploy` |
| 23:30:25 – 23:32:44, um den Tausch | **140 × 200** | **0** | `✓ every answer was 200` |

Je Pfad 9 s bzw. 1 s ohne Stichprobe. Der Tausch: `ops.lastDeploy.at`
**23:32:18Z**, `api`-Prozess `startedAt` **23:32:29,559Z**, Versatz **11,6 s**
und damit wieder im gewohnten Band. Die Seite berichtet
`v0.47.2-12-g50bd9cc`, p95 **73,3 ms**.

**Und jetzt die Zahl, die #453 trägt.** Der Nachlauf ist nicht 30 s über dem
Tausch, sondern **30 s minus dem Abstand zwischen Zwilling und endgültigem
Prozess** — zweimal an einem Abend gemessen:

| Tausch | Zwilling gesehen | endgültiger Prozess | Abstand | **Deckung danach** |
|---|---|---|---|---|
| `3b990e5` | ≈ 22:28:51 | 22:29:17,556 | 26,6 s | **3,4 s** |
| `50bd9cc` | ≈ 23:32:14 | 23:32:29,559 | 15,6 s | **14,4 s** |

Das erste Fenster deckt die zwei bekannten #304-Abstände (+12 s, +12,9 s)
**nicht** ab, das zweite **gerade eben**. Die Deckung ist also keine Eigenschaft
des Instruments, sondern ein Rest — sie hängt daran, wie lange der Rollout
zwischen Zwilling und Aufräumen braucht, und das ist nichts, was der Zeuge
kennt oder garantiert. Genau deshalb steht #453 offen und nicht als Notiz.

**Gefunden · `pkill -f` trifft sich selbst, wie `pgrep -f`**

Die Wachhund-Schleife für das Deploy-Fenster sollte mit
`pkill -f "deploy-window-guard" ; kill <pid>` beendet werden. Das Muster steht
im **eigenen** Kommandotext der Zeile, also hat `pkill` die eigene Shell
abgeschossen, bevor das `kill <pid>` dran war — Exit 144, und die zweite Hälfte
des Befehls lief nie. Dieselbe Familie wie die `pgrep -f`-Falle vom 23.09. und
wie der Wächter vom 15.10., der auf sich selbst wartete; diesmal als
Bedienfehler, obwohl die Notiz dazu dastand. **Die PID, die man in der Hand
hat, zuerst benutzen** — nicht nach einem Muster suchen, in dem man selbst
vorkommt. Der Zeuge hat es überlebt, weil er nicht auf das Muster passte.

### Offen aus diesem Lauf

- **#450** (web-development-Gruppe, `e2e` rot) ist nicht angesehen worden.
- **#453** ist neu.
- **Dieser Nachtrag wartet auf seinen Merge.** Geschrieben um 23:33 UTC, und
  eine CI von rund 18 Minuten hätte den Tausch auf ~23:52 gelegt — mitten in
  Dokploys Aufräumfenster. Gemessen mit `date -u`, nicht geschätzt. Merge nach
  00:00 UTC, so wie #452 am 15.10. aus demselben Grund gewartet hat.

---

## Abhängigkeiten · 14.10.2026 — sechs PRs, sechs Tausche, und einer war eine Entscheidung

**Stand: die Welle ist abgeräumt.** Vier Dependabot-PRs gemergt, einer durch
einen eigenen Ersatz-PR abgelöst, einer durch eine Regel beendet — und beide
abgelösten hat Dependabot **selbst** geschlossen, bevor jemand es von Hand tat.

| PR | Inhalt | Ausgang | `main` |
|---|---|---|---|
| #425 | `prom/prometheus` v3.13.3 → v3.13.4 | gemergt | `dc72668` |
| #441 | actions-Gruppe, 5 Bumps | gemergt | `f58f4d9` |
| #439 | `traefik`-Digest im Labor-Overlay | gemergt, **mit korrigiertem Kommentar** | `166c1c7` |
| #424 | `grafana/alloy` v1.19.2 → v1.20.1 | gemergt, **mit `make gen`** | `73b8824` |
| #442 | web-development, 5 Updates | **geschlossen**, ersetzt durch #446 | `51f9197` |
| #440 | `next` 16.3.8 → 16.4.0 | **geschlossen**, Linie festgeschrieben in #445 | `59fc9c7` |

Einzeln gemergt, wie entschieden: sechs Tausche, sechs Zeugen, und jede Zeile im
Verlauf nennt genau eine Ursache.

### Die Regel hat sich in sieben Sekunden selbst bewiesen

Der Beleg für die `ignore`-Zeilen war für den nächsten Montagslauf vorgesehen.
Er kam früher: der Merge von #445 um **22:27:22** löst Dependabots eigene
npm-Auswertung aus, und um **22:27:29** zieht sie #440 zurück —

> „Looks like next is no longer being updated by Dependabot, so this is no
> longer needed."

**#442 fiel schon vorher**, um 22:14:27, und aus dem anderen Grund: *„updatable
in another way"*. Der Merge von #446 hatte die Gruppe unter ihm neu aufgelöst —
dasselbe Muster wie #344 → #351, diesmal ohne Ersatz-PR, weil die Gruppe nichts
mehr anzubieten hat. Zwei Schließungen, zwei verschiedene Mechanismen, und
keine davon von Hand.

### Sechs Tausche, fünf bezeugt, einer unbeobachtet — und null Ausfälle

| Tausch | `main` | Deploy (UTC) | Zeuge je Pfad | Nicht-200 | Versatz `startedAt` |
|---|---|---|---|---|---|
| 15. | `dc72668` | 20:56:33 | 1 036 × 200 | 0 | 8,9 s |
| 16. | `f58f4d9` | 21:17:08 | 1 173 × 200 | 0 | 12,2 s |
| — | `166c1c7` | 21:49:17 | 1 800 × 200 **+** 32 × 200 | 0 | 12,2 s |
| 17. | `73b8824` | 22:11:03 | 1 250 × 200 | 0 | 11,1 s |
| 18. | `51f9197` | 22:26:38 | 899 × 200 | 0 | 12,2 s |
| 19. | `59fc9c7` | 22:45:31 | 1 046 × 200 | 0 | 15,9 s |

**7 236 Anfragen je Pfad an einem Abend, keine einzige Nicht-200.** Für die
Ruhezustands-Zählung sind das sechs Läufe mit null Ausfällen; die laufende
Tabelle dazu steht im #431-Eintrag.

**Der dritte ist kein bezeugter Tausch, und das ist der Fund des Abends.** Der
Zeuge lief um 21:19 an, der `e2e`-Job startete aber erst um **21:30:33** — elf
Minuten Runner-Warteschlange —, also lief der Zeuge um 21:49:07 in seine
1 800-s-Grenze, zweiundzwanzig Sekunden **vor** dem Tausch. Ein zweiter, sofort
gestarteter Zeuge fand den neuen Prozess bereits vor. In Wanduhrzeit:

| | |
|---|---|
| erster Zeuge bis | 21:49:07 |
| `lastDeploy.at` | **21:49:17** |
| api-`startedAt` | **21:49:29,2** |
| zweiter Zeuge ab | 21:49:30 |

Rund **20 Sekunden hat niemand gemessen**, beide Fenster drumherum sind
lückenlos 200. Für #304 ist das **keine** Evidenz, in keiner Richtung — und es
wird hier als Fehlmessung geführt und nicht als sauberer Tausch.

**Die Reparatur ist gemessen, nicht beabsichtigt:** von Zyklus 4 an hängt der
Zeugenstart an einer Bedingung statt an einer Uhrzeit — ein Wächter wartet, bis
der `e2e`-Job wirklich `in_progress` meldet, und startet ihn dann. Ergebnis in
derselben Einheit: **1 s ohne Stichprobe** statt 20 unbeobachteter Sekunden.
Beim ersten Versuch hat dieser Wächter auf einen Teilstring gematcht und den
Zeugen eine Minute zu früh gestartet; abgebrochen und mit exaktem Vergleich neu
gesetzt. Und die Lebendprüfung danach fand `pgrep -f` sich selbst — die Falle,
die genau dafür aufgeschrieben ist.

### `quickstart` war rot, und die Wurzel lag nicht im Baum

Im `main`-Lauf nach #441: `npm ci` im `Dockerfile.dev`-Build endet nach 20,3 s
mit `npm error code ECONNRESET`, `errno -104`. Dieselbe Wurzel wie am
04.09.2026, wo der Satz dazu schon steht — *dort ist nichts zu reparieren* —
und wo auch steht, dass ein rotes `quickstart` keinen Deploy aufhält: `deploy`
hängt an `[check, db, e2e, publish]`. Der Neulauf des Jobs war grün, kein Code
angefasst. **Kein Fix für einen Transient**, und damit auch keine neue Regel.

### Alloy 1.20.1 — Teil 1 belegt, Teil 2 nicht erreichbar

Die zweiteilige Abnahme aus #275, und die Hälften haben ungleiche Kosten.

**Teil 1, Collector oben und keine Restart-Schleife** — über den Inspect der
Panel-API, zweimal gelesen:

```
image         grafana/alloy:v1.20.1@sha256:2aa2099…   ← der gepinnte Digest läuft
startedAt     22:11:48,3Z   (beide Lesungen identisch)
restartCount  0
```

Zweite Lesung 4 min 48 s nach dem Start. Damit ist belegt, dass der Digest aus
`compose.yaml` auch der ist, der in Produktion läuft — eine Aussage, die vorher
niemand gegen die laufende Maschine geprüft hatte.

**Teil 2, Zeilen in Loki mit Zeitstempel nach dem Deploy: nicht gemessen.** Loki
hat nach den Sicherheitsregeln keinen Port und keinen Router nach außen, die
Panel-API hat keinen Log- oder Query-Endpunkt, und der Lesepfad in das
Docker-Netz braucht eine Shell auf dem Host. **Die Lücke steht hier, statt dass
Teil 1 als ganze Abnahme gelesen wird** — der Grund dafür ist #275 selbst: ein
Collector, der läuft und nichts weiterreicht, sieht von außen aus wie einer, der
arbeitet. Vor dem Merge lokal gegengeprüft war beides: mit derselben
`config.alloy` kommt 1.20.1 hoch, und danach kennt Loki drei Dienste.

### Gefunden · der Labor-Traefik-Digest ist v3.7.14, und der Kommentar sagte v3.7.13

Über dem Pin in `compose.lab.yaml` steht die Version als Kommentar — von Hand,
und **kein Werkzeug liest ihn**: `check-compose` prüft Digest und Bildnamen.
Beide Manifeste gelesen statt geschätzt:

```
24841fe…  org.opencontainers.image.version: v3.7.13
575fa15…  org.opencontainers.image.version: v3.7.14
```

Der Kommentar ist mit demselben PR nachgezogen. Dieselbe Prüfung an #425: dort
**ist** der Digest 3.13.4, selbst ausgeführt (`prometheus, version 3.13.4`).
Und an #424 beweist es jetzt der Inspect aus Produktion.

### Gefunden · die Sonde aus dem Runbook löst keinen Dienstnamen auf

`docs/runbooks/observability.md` prüft die stille Pipeline aus dem
prometheus-Container: `exec prometheus wget -qO- 'http://loki:3100/…'`. Lokal
antwortet das mit `wget: bad address 'loki:3100'`, für beide Namen.

Drei Messungen, damit die Zuordnung steht: über die Container-IP antwortet Loki
sofort, ein Wegwerf-`busybox` auf demselben Netz löst `loki` **auf**, und `wget`
im prometheus-Container funktioniert gegen `127.0.0.1:9090`. Der Netz-DNS ist in
Ordnung, der Sonden-Container ist es nicht. Die Messung lief über die IP. Der
Runbook braucht diesen Rückfall, sonst liest der nächste Leser ein „bad address"
als „die Pipeline ist tot". **Issue-Kandidat für die Triage nach U9.**

### Gefunden · die Titel-Arithmetik hat zweimal zugeschlagen, beide Male vor dem Merge

| PR | Titel | auf `main` | Urteil |
|---|---|---|---|
| #440 | 74 | **81** | rot |
| #442 | 71 | **78** | rot |

Das Tor aus #351/#354 hat beide gefangen. Für #442 war der Titel der **einzige**
rote Check — und trotzdem nicht der Grund, aus dem er nicht gemergt wurde.

### Gemessen · die acht Dev-Advisories sind dieselben acht wie auf `main`

`npm audit --omit=dev`: **0** — die Aussage „nichts Hohes in dem, was
ausgeliefert wird" steht. Mit Dev-Abhängigkeiten sind es acht hohe, alle
indirekt und alle aus derselben Klasse (CPU-Erschöpfung in Glob- und
YAML-Hilfspaketen), und gegen `main`s eigene `package-lock.json` gezählt sind es
**dort dieselben acht**. Redocly 2.63.0 nimmt keines weg und bringt keines mit.

### Nachtrag 15.10. — der letzte Tausch, und der Wächter, der auf sich selbst wartete

Die zwei Doku-PRs liefen nach 00:00 UTC, also nach dem `docker-cleanup`-Fenster,
und nicht vorher: ein Merge um 23:32 hätte den Tausch auf ~23:52 gelegt.

- **#447 `0ac5e99`**, Deploy 00:17:47 — Zeuge **814 × 200** je Pfad, 3 s ohne
  Stichprobe, Versatz **3,9 s** und damit der kürzeste der Reihe.
- **#448 `13899c4`**: `e2e` auf `main` **rot**, und damit `deploy` übersprungen.
  `touch-targets.coarse.spec.ts:207` erwartet 2 interaktive Elemente in `<main>`
  auf `/` und zählt 1 — der Zähl-Test gegen U7s Wartetafel, derselbe Mechanismus
  wie #429, nur eine andere Zeile als am 01.10. (168 → 207, weil U2 und SYS.04
  die Erwartung auf 6/2 gespalten haben). 1 failed, 2 457 passed. Neulauf mit
  `--failed` grün, Deploy 01:22:22, **kein Code angefasst**.

**Und dieser letzte Tausch ist unbeobachtet, diesmal durch einen eigenen
Fehler.** Der verkettete Wächter sollte warten, bis der alte Zeuge aus ist, und
prüfte das mit `ps -eo cmd= | grep "[t]ools/witness.sh"` — ein Muster, das in
**seinem eigenen** Kommandotext steht. Er hat auf sich selbst gewartet, bis er
abgeschossen wurde. Dieselbe Falle wie `pgrep -f`, eine Ebene höher: dort
beruhigt sie falsch, hier blockiert sie. Was eine Lebendprüfung über einen
Prozess tun muss, ist ihn an der PID zu greifen, die man beim Starten schon in
der Hand hatte.

Das Fenster davor zählt trotzdem: **1 799 × 200** je Pfad, 11 s ohne Stichprobe,
kein neuer Prozess — das Urteil `✗` sagt dort korrekt „dieses Fenster ist nicht
der Deploy", weil `deploy` ja gesperrt war.

### Gefunden · `p95` im Health-Endpunkt ist bis zu zehn Minuten alt

Nach dem Tausch stand dort **950 ms**, und die Zahl daneben sagt, warum:

```
generatedAt 01:37:01   p95 950 ms     measuredAt 01:27:37
generatedAt 01:38:16   p95  22,8 ms   measuredAt 01:37:37
```

`measuredAt` lag **9,4 Minuten** vor `generatedAt`, und die Messung selbst fiel
fünf Minuten nach den Neustart. Wer nur `p95` liest, meldet eine Regression, die
vorher ein Neustart war — die Lektion vom 07.09. („sieben Regressionen an einem
Nachmittag"), diesmal mit dem Grund daneben: nicht die Messung ist langsam, der
Wert ist alt, und `measuredAt` ist das Feld, das es verrät.

### Verschoben

- **`docs/dependabot-wave-october` (`4364d06`, 02.10.) liegt ungepusht und ist
  nicht auf `main`.** Der Eintrag vom 03.10. hat seinen Inhalt größtenteils
  aufgesogen — der 01.10.-Abschnitt selbst fehlt. Entweder löschen oder den Rest
  nachziehen; liegen bleiben entscheidet nichts.
- **Teil 2 der Alloy-Abnahme**, ein Befehl im Docker-Netz, sobald ein Lesepfad
  dorthin offen ist.
- Die Triage der Stufe H und aller offenen Issues läuft weiter nach **U9**.

## #431 · 12.10.2026 — Der eine Satz über diese Seite, und warum sechs Felder vier sind

**Stand:** gemergt als `3d12e7c` (#443), **`v0.47.2`**, Produktion läuft es,
`status ok`. **Damit ist #431 abgenommen.**
`siteDescription(locale)` in `lib/i18n/messages.ts`, das `[lang]`-Layout von
`metadata` auf `generateMetadata` umgestellt, **973 Unit-Tests** (gegen 968 auf
`main` gezählt, im selben Baum: drei in `messages.test.ts`, zwei in
`pages.test.ts`; die Tests an `jsonld` und am Alt-Text wurden **erweitert**,
nicht hinzugefügt), `make check` grün. ADR 0083 bekommt einen
Nachtrag vom 12.10. und **kein eigenes ADR daneben**, zum zweiten Mal aus
demselben Grund: `check-adrs` liest diese Datei mit, und eine Nummer, die hier
steht, bevor die Datei existiert, macht `make check` rot.

### Gegen Produktion gezählt, nicht behauptet

`curl https://timseil.dev{,/de,/fr}`, nach dem Tausch:

| Route | `html lang` | die vier Felder | `og:image:alt` | JSON-LD `inLanguage` |
|---|---|---|---|---|
| `/` | `en` | englisch | englisch | `en` |
| `/de` | `de` | **deutsch** | englisch *(Entscheidung)* | `de` |
| `/fr` | `fr` | englisch | englisch | `en` |

Auf `/de` steht jetzt *Junior-DevOps-Portfolio — Kubernetes auf eigener
Hardware, Luxemburg.* in `<meta name="description">`, `og:description`,
`twitter:description` und im JSON-LD `WebSite`, unter `<html lang="de">`.
`check-deployed`: **8 Ansprüche, 1 hier nicht gefragt** (die Digests der
laufenden Container sieht nur der Host).

### Der dreizehnte bezeugte Tausch, und er hat kein Loch

Zeuge um den Tausch gestartet (19:25:26 UTC, während `e2e`), `--until-restart`:

| | |
|---|---|
| `/` | **872 Anfragen, 872 × 200** |
| `/api/health` | **872 Anfragen, 872 × 200** |
| Fenster | 872 s, davon 5 s ohne Stichprobe |
| Urteil | ✓ jede Antwort war 200 |

Der Tausch selbst: `ok, 894 s, 19:39:30 UTC`, von der Seite über sich selbst
berichtet. Kein #304 diesmal — **eine** saubere Stichprobe, und das ist genau
so viel, wie sie wert ist: #304 bleibt offen, weil zwei Stichproben nicht sagen
können, wie oft es passiert, und drei auch nicht.

### Der vierzehnte bezeugte Tausch ist sauber, und das rote Urteil ist der Ruhezustand

Der Doku-Merge (#444, `4763ce2`) deployt wie jeder andere, also ein zweites
Fenster gratis. Zeuge um 19:09:42 UTC gestartet, `--until-restart`:

```
/           1–28  200 · 29  no connection · 33–1181  200
/api/health 1–1181  200
✗ this run does not show a clean deploy
```

**Das Urteil gilt für den ganzen Lauf, nicht für das Deploy-Fenster** — dieselbe
Lektion wie beim siebten Tausch. In Wanduhrzeit:

| | Wanduhr | Lage |
|---|---|---|
| Zeuge-Start | 19:09:42 | |
| **rote Sekunde 29** | **19:10:10** | **18 min 42 s VOR dem Tausch** |
| Image gebaut | 19:10:50 | 40 s *nach* dem Abbruch |
| Tausch / Neustart | 19:28:52 | |
| Deploy über sich selbst | `ok, 1164 s, 19:28:57` | |

`/` antwortet von Sekunde 33 bis 1181 durchgehend 200, und das deckt das ganze
Tauschfenster; `/api/health` ist 1181 × 200 ohne Lücke. **Der Tausch selbst war
sauber.** Das Urteil des Werkzeugs ungeprüft übernommen hätte einen
#304-Befund in die Abnahme geschrieben, den die Arithmetik abweist.

Was es stattdessen ist: **ein weiterer Abbruch im Ruhezustand**, und damit eine
Zeile in der Zählung, die seit H7a läuft — jedes Mal auf **einem** Pfad, jedes
Mal im Ruhezustand, **nie im Tausch**:

| Lauf | Anfragen | Ausfälle | Abstand zum Tausch |
|---|---|---|---|
| H7a `a813cca` | 2 120 | 1 (`/about`) | 7 min davor |
| H8a `89d4062` | 2 992 | 1 (`/`) | 10:38 davor |
| H8a-Abnahme `ca7b6e0` | 2 928 | 1 (`/contact`) | 11:15 davor |
| H8b `2b3dce0` | 4 556 | 2 (`/contact`, `/api/health`) | 8:02 / 7:18 davor |
| #332 `b044ca4` | 3 558 | **0** | — |
| #331 `6f58455` | 2 037 | **0** | — |
| **#443 `3d12e7c`** | **872** | **0** | — |
| **#444 `4763ce2`** | **1 181** | **1 (`/`)** | **18:42 davor** |
| #425 `dc72668` | 1 036 | **0** | — |
| #441 `f58f4d9` | 1 173 | **0** | — |
| #439 `166c1c7` | 1 800 **+** 32 | **0** | Tausch unbeobachtet |
| #424 `73b8824` | 1 250 | **0** | — |
| #446 `51f9197` | 899 | **0** | — |
| #445 `59fc9c7` | 1 046 | **0** | — |
| #447 `0ac5e99` | 814 | **0** | — |
| #448 `13899c4` (Fenster ohne Deploy) | 1 799 | **0** | kein Tausch im Fenster |
| **#451 `3b990e5`** | **176** | **0** | — |
| **#454** (Fenster ohne Deploy) | **1 800** | **0** | kein Tausch im Fenster |
| **#454 `50bd9cc`** | **140** | **0** | — |
| **#455** (Fenster ohne Deploy) | **1 800** | **0** | kein Tausch im Fenster |
| **#455 `944a1e4`** | **339** | **0** | — |
| **#450 `592da9d`** | **1 087** | **0** | — |
| **#456 `a60f44c`** | **2 359** | **0** | — |
| **#457** (Fenster ohne Deploy) | **2 700** | **0** | `e2e` rot, `deploy` gesperrt |
| **#458 `d0bdd76`** | **934** | **0** | — |
| **#459 `206df65`** | **1 107** | **1 (`/`, 503)** | **im Tausch, +11,3…13,3 s nach `startedAt`** |
| **#460 `72f6a8e`** | **1 103** | **0** | Deckung 15,2 s, also aussagekräftig |
| **#466 `5602f62`** | **1 104** | **0** | Deckung 12,1 s |
| **#463 `0e0fdf3`** (1. Versuch) | **1 195** | **1 (`/contact`, 503)** | **im Rollback-Tausch**, 21:31:03Z |
| **#463 `0e0fdf3`** (Neulauf) | **62** | **0** | Deckung 14,7 s |
| **#464 `2402235`** | **1 011** | **0** | Deckung 12,1 s |
| **#462 `e85d54b`** | **955** | **1 (`/api/health`, no connection)** | **5:12 davor**, 22:31:18Z |
| **#461 `02aa1cf`** | **1 152** | **0** | Deckung 13,0 s |

Also **9 Ausfälle auf 49 117 Anfragen**, in acht von dreiunddreißig Läufen.
Die längste ausfallfreie Einzelzeile bleibt #332 mit 3 558, dicht gefolgt von
`#457` mit 2 700 und `a60f44c` mit 2 359. Die Serie von dreizehn
ausfallfreien Tausch-Läufen **endet mit `206df65`** — und sie endet anders als
alle sechs Ausfälle davor: **im Tausch**, nicht im Ruhezustand. Die vier
Fenster ohne Deploy zählen in dieser Reihe nicht mit; ein fünftes wurde
**verworfen**, weil es nach dem verpassten `f0e5998`-Tausch anlief und keinen
Deploy mehr vor sich hatte.
Das Kriterium lautet: ein Issue wäre es, wenn ein Lauf **zwei** Ausfälle auf
**einem** Pfad zeigt **oder einer in den Tausch fällt**.

- Für `4763ce2` (#444) war es **nicht** erfüllt: einer, auf einem Pfad,
  18 Minuten vom Tausch entfernt — während `/api/health` in derselben Sekunde
  durchhält.
- Für `206df65` ist es **erfüllt**, und zwar erstmals: der Ausfall fällt in den
  Tausch. Das verlangte Issue existiert schon — **#304**, wo die Beobachtung
  mit ihrer Arithmetik steht.
- Für `e85d54b` (#462) war es **nicht** erfüllt: einer, auf `/api/health`,
  5:12 vor dem Start des `deploy`-Jobs, während `/` und `/contact` durch
  dieselbe Sekunde halten.
- Für `0e0fdf3` (#463, erster Versuch) ist es **erfüllt**, zum zweiten Mal:
  die 503 auf `/contact` liegt im Tausch — nur im **Rollback**, 24 s nach
  seiner Bestellung. Auch sie steht an **#304**, mit der Einschränkung, dass
  das Fenster 29 s vor dem Prozess schloss und über die Lage nichts sagt.

Alle Messungen kommen weiter von derselben Maschine über dasselbe Netz, also
ist Ursprung von Leitung hier nicht zu trennen, und die Notiz sagt das statt
einen Verdacht zu behaupten.

Damit stehen zwei bezeugte Tausche aus dieser Arbeit, **beide sauber**, und
#304 hat **keine** neue Evidenz. Das ist das ehrliche Ergebnis, nicht das
enttäuschende.

### Gefunden · `gh pr create --fill` hätte das Release verschluckt

Bei **zwei** Commits nimmt `--fill` den Titel nicht aus dem ersten Commit,
sondern aus dem **Branch-Namen**: der PR hieß `chore/site description follows
the language` — kein Doppelpunkt, kein Conventional Commit. Der Squash macht den
PR-Titel zum Commit auf `main`, also hätte `tools/release.sh` keinen Typ
gefunden und **kein Release gegeben**; `v0.47.2` wäre nicht entstanden. Genau
der #338-Fall, für den `pr-title.yml` gebaut wurde — und der Workflow hat ihn
auch gefangen: PR geöffnet 18:55:56 UTC, `title` rot um 18:56:07 — **11
Sekunden**, und grün um 18:57:19, nachdem der Titel stand.

Zweiter Teil desselben Funds: der *korrigierte* Titel war beim ersten Versuch
**70 Zeichen** und wurde abgewiesen. `check-pr-title.sh` misst die sieben
Zeichen ` (#443)` mit, die der Squash anhängt — 77 gegen ein Limit von 72. Die
#351/#354-Lektion, gehalten von dem Tor, das für sie gebaut wurde. Der Titel,
der steht, ist 65 + 7 = **72**.

### Gemessen · die vier Felder am ausgelieferten Dokument, lokaler Produktionsbau

`next start` auf 3200 (nicht 3100 — das gehört dem e2e-Rig), `curl`, aus dem
HTML gelesen:

| Route | `html lang` | die vier Felder | `og:image:alt` | JSON-LD `inLanguage` |
|---|---|---|---|---|
| `/` | `en` | englisch | englisch | `en` |
| `/de` | `de` | **deutsch** | englisch *(Entscheidung)* | `de` |
| `/fr` | `fr` | englisch | englisch | `en` |

e2e: `de.spec.ts` + `notfound.spec.ts` **282 passed**, und die zwei neuen Tests
einzeln nachgezogen — **14 passed** über alle sieben Prüfbreiten. Der Bau
bleibt statisch: 57 Seiten, jede `[lang]`-Route `◐` (Partial Prerender),
einzige `ƒ`-Route ist `/healthz` wie vorher.

### Gemessen · `/es` antwortet weiter 404, und das war der Handgriff mit dem Risiko

`asLocale` **wirft**, und `generateMetadata` des Layouts läuft jetzt für jede
Route im Baum — auch für eine, die gleich 404 antwortet. Next fängt bei der
Metadaten-Auflösung nur den HTTP-Access-Fallback-Fehler und wirft alles andere
aus dem `MetadataOutlet` weiter. Dagegen stand, dass `getDictionary()` →
`notFound()` im Layout-Körper vor jedem Nachfahren läuft. **Gemessen statt
angenommen:** `notfound.spec.ts` **117 passed**, `/es/about` grün auf allen
sieben Breiten. Der vorbereitete Rückfall (`isLocale(lang) ? lang :
DEFAULT_LOCALE`) war nicht nötig und steht nicht im Code.

### Gefunden · die „sechs Felder" des Issues sind vier, und die zwei anderen sind eine Konstante

Das Issue zählt sechs Leser von `SITE_DESCRIPTION`. Übersetzbar sind **vier**:
`<meta name="description">`, `og:description`, `twitter:description` und das
JSON-LD `WebSite`. Die beiden übrigen sind **ein** `OG_ALT`, zweimal gelesen
(`seoFor` und `seoForPost`) — und es transkribiert `/og.png`, einen
Route-Handler an der Wurzel, der den englischen Satz zur Bauzeit als Bild
zeichnet und nach ADR 0047 nie eine Sprache bekommt. Sein Kommentar sagt seit
U1, dass der Alt beschreibt, *was das Bild sagt*; ein deutscher Alt würde
behaupten, das Bild sage Deutsch.

Die Abweichung steht jetzt dreifach da, damit sie keine Auslassung ist: im
Kommentar an `OG_ALT`, in einem eigenen Test, der den Alt in **allen drei**
Sprachen als denselben englischen String behauptet, und im ADR-Nachtrag. Und
der e2e-Test prüft **pro Feld** — „kein englischer Satz im `head` von `/de`"
wäre eine Behauptung, die nach dieser Entscheidung falsch ist.

### Gefunden · `innerText` auf einem `<script>` ist leer, und es stand schon aufgeschrieben

Der erste Entwurf des neuen e2e-Tests las den JSON-LD-Block mit `innerText()`.
`about.spec.ts` hält seit H7 fest, warum das nicht geht: der Block wird nie
gerendert, `innerText` ist über das definiert, was ein Mensch sieht, und
antwortet mit dem leeren String — `JSON.parse` wirft darauf. Gefunden durch
Lesen, bevor der Test lief, nicht durch den roten Lauf.

Zwei Dinge daran sind der Fund und nicht die Anekdote. Erstens steht in
`blog-index.spec.ts:248` ein `blocks.innerText()`, das grün ist — eine Zeile,
die funktioniert, obwohl die Begründung daneben sagt, dass sie es nicht
könnte. Zweitens liest der neue Test den Graphen jetzt **geparst statt
gezählt**, was in dieser Datei die Ausnahme ist: `serializeLd` ersetzt `<`,
`>` und `&` durch Escapes, also sucht eine Teilstring-Suche über den Rohtext in
einem String, der umgeschrieben wurde.

### Gefunden · ein Testkommentar behauptete, alle drei Routen seien englisch

`lib/seo/jsonld.test.ts` schrieb über dem `inLanguage`-Test: „Today all three
routes serve English." Seit U8 ist das für `/de` falsch. Korrigiert statt
gelöscht — derselbe Handgriff wie bei den zwei Katalog-Kommentaren in U8a, und
dieselbe Sorte Satz: eine Begründung, die einmal stimmte, altert still, weil
kein Werkzeug Kommentare liest.

### Idee · eine Social-Karte pro Sprache

`/og.png` zeichnet einen Satz, den vier Felder daneben inzwischen übersetzt
ausliefern. Würde die Karte je Sprache gezeichnet, folgte der Alt-Text ohne
eine weitere Entscheidung. **Bewusst kein Issue** — niemand hat gemessen, dass
eine geteilte Karte auf `/de` jemanden stört, und die Regel für neue Arbeit in
diesem Repository ist ein Fehler, den man benennen kann.

## Wo wir stehen — 11.10.2026, U8a gemergt: `v0.47.0`, und die Abnahme findet ein Wort, das 2.437 Tests nicht gefunden haben

`main` = `d34a81b`, Produktion = `d34a81b`, **`v0.47.1`**, `status ok`.
**Damit ist U8 abgenommen** — beide Hälften, die Mechanik aus U8 und die Prosa
aus U8a.

### Vier Merges, zwei Kerben, drei Tausche

| | Squash | was |
|---|---|---|
| 1 | `474a4a3` | `chore`: next 16.3.6 → 16.3.8 (#426) |
| 2 | `e145043` | `chore`: Go 1.26.9 und sharp 0.35.5 (#433) |
| 3 | `5a5d8fa` | **`feat`: U8a (#432) → `v0.47.0`** |
| 4 | `d2384c1` | `test`: der Insel-Test liest einmal statt elementweise (#435) |
| 5 | `d34a81b` | **`fix`: die Uplink-Kachel nannte ihre Quelle englisch (#436) → `v0.47.1`** |

Drei Container-Tausche statt fünf: nach #426 brach `publish` an Trivy ab und
`deploy` wurde übersprungen, nach dem U8a-Merge sperrte ein roter `e2e` das
Gatter. **Beide Male hat die Pipeline gehalten, was sie verspricht** — es ging
nichts halb Fertiges hinaus.

### Der Zeuge, dreimal, und dreimal nichts

| Tausch | Fenster | Anfragen je Pfad | Nicht-200 |
|---|---|---|---|
| `e145043` (Abhängigkeiten) | 829 s | 829 | **0** |
| `d2384c1` (U8a) | 1.118 s | 1.118 | **0** |
| `d34a81b` (Uplink-Fix) | 1.137 s | 1.137 | **0** |

Jeder vor dem Merge **während `e2e`** gestartet, nicht danach — `--until-sha`
braucht die SHA **und** einen neuen Prozess, zu spät gestartet ist er rot. Für
**#304** sind das die Tausche neun bis elf; zehn von elf ohne eine Nicht-200.

Uhr beim letzten: `lastDeploy.at` 17:01:32Z, `durationSec` **1111** — wieder die
Pipeline und nicht der Tausch (#242). `startedAt` 17:01:46,878Z, also **14,9 s**
nach der gemeldeten Deploy-Zeit; die Reihe davor war 5,4 · 11,8 · 12,3 · 12,6 ·
14,9 · 13,0 s. Siebte Beobachtung, nichts Neues.

### Gefunden · der zwölfte Tausch hat ein Loch, und es ist genau das des siebten

Der Zeuge über den Doku-Merge `9277938` — der vierte Tausch des Tages, und der
erste mit einer roten Sekunde. **Eine von 1.290 auf `/` war `503`.**
Nachgerechnet statt geschätzt, nach der Regel aus H5c und H7a: `witness.sh`
kennt das Deploy-Fenster nicht, und jede rote Sekunde gehört zuerst in
Wanduhrzeit.

| | |
|---|---|
| Zeugenstart | 17:24:02Z |
| rote Sekunde | 1287 → **17:45:29Z** |
| Sekunde davor und danach | 1286 und 1288 → beide `200` |
| `deploy` gemeldet | `lastDeploy.at` **17:45:00Z** |
| `api`-Prozess `startedAt` | **17:45:16,478Z** |
| Zeugenende | 17:45:32,364Z |

**12,9 s nach dem Anlaufen des neuen `api`-Prozesses** — und beim siebten Tausch
waren es **12 s**. Zwei Beobachtungen, derselbe Versatz auf eine Sekunde genau,
dieselbe Form:

- **`503`, kein `404`.** Der Router ist da, der Dienst hat keinen gesunden
  Endpunkt — die andere der beiden Formen, die E4b mit zehn Sekunden `404`
  beschrieben hat.
- **`/api/health` blieb über denselben Tausch 1.290 × 200.** Wieder nur einer
  der beiden Container zeigt das Loch, und es ist wieder der, der die Seite
  ausliefert.

Für **#304** ist das die dritte belastbare Beobachtung und die erste, die einen
**Versatz** nennt statt nur ein Vorkommen. Zwei Punkte sind keine Verteilung,
aber zwei Punkte, die 0,9 s auseinanderliegen, sind auch kein Zufall: das Loch
liegt nicht im `deploy`-Job, sondern **nach** dem Anlaufen des neuen
api-Prozesses, dort wo der `web`-Container erneuert wird. Wer es sucht, misst
ab `startedAt` und nicht ab dem Merge.

Zählung nach heute: **zwölf bezeugte Tausche, zehn davon ohne eine Nicht-200.**

### Gegen Produktion gezählt, nicht behauptet

`grep -o … | wc -l`, nie `grep -c`. **2** heißt Markup plus Flight-Payload
(ADR 0082), nicht zweimal auf der Seite.

| Route | englisch | deutsch |
|---|---|---|
| `/de` | `SHIPPED IN` 0 · `SELF-TRACKED` 0 · `SELECTED WORK` 0 · `TRAINING LOG` 0 · `LATEST` 0 · `SOURCE:` 0 | `AUSGELIEFERT IN` 16 · `SELBST ERFASST` 4 · `AUSGEWÄHLTE ARBEITEN` 4 · `TRAININGS-LOG` 4 · `LETZTE` 4 · `QUELLE:` 10 |
| `/de/about` | `Read the source…` 0 · `Self-taught…` 0 · `WHAT I RUN` 0 · `PRIMARY` 0 | `Erst den Quellcode…` 2 · `Autodidakt, vom Labor aus` 2 · `WAS ICH BETREIBE` 2 · `SCHWERPUNKT` 2 |
| `/de/work/timseil-dev` | `This site is the system…` 0 · `of 91 days measured` 0 | `Diese Seite ist das System…` 2 · `von 91 Tagen gemessen` 2 |
| `/de/work` | `This site as a system` 0 | `Diese Seite als System` **2** |

Die letzte Zeile ist die, die kein e2e-Test zeigen konnte: der `blurb` braucht
eine antwortende API, und das Rig hat keine. Hier steht sie.

**Die Zeile unter dem Graphen, wörtlich von der Seite:**

    1.820 CONTRIBUTIONS · LETZTE 365 TAGE · QUELLE: /api/contributions · 54M ALT

Rahmen deutsch, Tausenderpunkt deutsch, `CONTRIBUTIONS` als GitHubs Begriff
stehen geblieben — Entscheidung 1 der Phase, auf der laufenden Seite.

**Und was `Luxembourg · UTC+1` auf `/de/about` beweist:** 2 Vorkommen,
unübersetzt. Das ist die andere Hälfte von ADR 0083s sechster Entscheidung —
die Beschriftung bewegt sich, der Datenwert nicht.

### Die Attribute, über zehn Routen gezählt

| Route | `<html>` | Inseln darin |
|---|---|---|
| `/` | `en` | 4 × `.st-log` |
| `/de` | `de` | 4 × `.st-log` — **sonst nichts** |
| `/fr` | `fr` | `.skip`, Kopf, `<main>`, Fuß **und** 4 × `.st-log` |
| `/de/about` · `/de/blog` | `de` | **keine** |
| `/de/work` · `/de/work/timseil-dev` | `de` | 1 bzw. 2 × `.st-log` |
| `/de/contact` | `de` | `.tx-body` |
| `/de/privacy` · `/de/imprint` | `de` | `.lg` |

Das Terminal trägt keine Insel, weil es deutsch spricht. Genau die Liste, die
ADR 0083s Nachtrag beschreibt, und keine zweite.

### Bytes, als Differenz

185.382 → **185.683 B** gzip über neun Skripte, derselbe Baum, `.next` beide
Male entfernt: **+301 B** für ganz U8a client-seitig. Davon 268 B die deutsche
Fehlerseite und 33 B die drei Insel-Attribute im Kontakt-Chunk. `make
bundle-size` verweigert weiter (#301), die Zahl ist jedes `<script src>` des
gelieferten Dokuments, gzippt und summiert — vergleichbar ist nur die Differenz.

### Gefunden · die Abnahme war das Einzige, das das englische `SOURCE:` gesehen hat

Steht unten ausführlich. Die Kurzfassung ist die Lehre: **2.437 e2e-Tests waren
grün, `make check` war grün, und auf `/de` stand ein englisches Wort.** Eine
Abnahme, die die gelieferte Seite zählt, ist nicht die Wiederholung der Tests
mit anderen Mitteln — sie ist die einzige Prüfung, die nicht weiß, wonach sie
suchen soll, und genau deshalb findet sie, was niemand als Testfall
aufgeschrieben hat.

### Gefunden · ein PR ohne Checks ist kein PR, der noch anläuft

#436 hing zwanzig Minuten mit **null** Checks da — nicht rot, gar keine. Der
Branch war von einem veralteten `origin/main` abgezweigt, also
`mergeStateStatus: DIRTY`, und **GitHub legt für einen `pull_request`-Lauf gar
keinen Job an, wenn es den Merge-Commit nicht bilden kann.** Das sieht aus wie
„läuft noch" und ist „läuft nie". Dieselbe Wurzel wie die Regel, vor dem Push
`origin/main` zu holen — nur ist die Folge hier kein Dublett-PR, sondern
Stille.

---

## Wo wir stehen — 04.10.2026, U8 gemergt: `v0.46.0`, der achte bezeugte Tausch, und drei Trennzeichen in den Bytes

`main` = `5fbcf0c`, Produktion = `5fbcf0c`, `v0.46.0`, `status ok`.
**Die Phase ist damit nicht abgenommen** — U8a fehlt, und was dazwischen auf
`/de` englisch steht, ist unten gemessen statt behauptet.

### Der Tausch

| | |
|---|---|
| Squash | `5fbcf0c` |
| Merge | **21:24:30Z** (`date -u`, beidseitig gelesen) |
| Version | `v0.45.0` → **`v0.46.0`** — erster `feat:`-Merge seit U7, also eine Kerbe |
| Checks | **neun von neun grün im ersten Lauf** auf dem Branch, `e2e` 18m07s |
| `e2e` auf `main` | 21:24:33Z–21:39:33Z (15m00s) |
| `deploy` | 21:39:35Z–21:40:08Z, **33 s** |
| `durationSec` | 936, `result ok`, `at` 21:40:06Z |
| Wanduhr Merge → Deploy-Meldung | 936 s |
| `check-deployed` | 8 Zusicherungen, eine hier nicht gefragt (#243) |

**Die 936 s sind die Pipeline, nicht der Tausch** (#242): der `deploy`-Job war
33 s, die gemeldete Zahl ist 28-mal so groß. Zufällig ist `durationSec` hier
gleich der Wanduhrzeit von Merge bis Meldung — das ist kein neuer Befund,
sondern dieselbe Verwechslung aus einem anderen Blickwinkel.

`ops.lastDeploy.at` 21:40:06Z gegen `measuredAt` 21:40:11,375Z = **5,4 s**. Die
vier Vorbeobachtungen lagen bei 11,8 · 12,3 · 12,6 · 14,9 s; das ist die
niedrigste bisher und die fünfte Beobachtung derselben offenen Frage. Der neue
`api`-Prozess steht seit **21:40:11,370663794Z**, also **3,4 s** nach dem Ende
des `deploy`-Jobs.

### Der Zeuge hat den achten Tausch gesehen, und diesmal ohne Loch

Gestartet **während** `e2e`, nicht nach dem Merge — ein Skript hat den Job
gepollt und bei 670 s Laufzeit angelegt. Deckel 2700 s.

```
Start 21:35:43Z · Ende 21:40:26Z · 283 s
283 Anfragen je Pfad ( / · /api/health ), 283 × 200
2 s ohne Stichprobe, keine abgerissene Verbindung
✓ every answer was 200
```

Nachgerechnet, nicht gehofft: das Fenster umschließt `startedAt` des neuen
Prozesses (21:40:11,37Z) mit **232 s Vorlauf und 18 s Nachlauf**. Für **#304**
ist das der **achte** bezeugte Tausch und der **siebte ohne eine Nicht-200** —
das Loch vom 03.10. (eine `503` auf `/`, 23 s nach dem Job) bleibt der einzige.

### Drei Trennzeichen, in den Bytes der laufenden Seite

Das ist die Messung, die lokal nicht möglich war: ohne API gibt es keine Zahl,
an der ein Dezimalzeichen hängen könnte.

| Route | Fußzeilen-Zelle, rohe Bytes |
|---|---|
| `/` | `UPTIME … 81.96%` |
| `/de` | `VERFÜGBARKEIT … 81,96` + `C2 A0` + `%` |
| `/fr` | `UPTIME … 81,96` + `E2 80 AF` + `%` |

Also **U+00A0** im Deutschen und **U+202F** im Französischen, genau wie LANG.01
sie vorschreibt, und das englische ohne Leerzeichen. Die Unit-Tests pinnen
dieselben Codepoints; hier stehen sie auf dem Draht.

Die fünf Kacheln auf `/de/work/timseil-dev`, gegen
`/api/systems/timseil-dev?window=91` nachgerechnet:

| Kachel | API | `/de` | `/` |
|---|---|---|---|
| `VERFÜGBARKEIT · 91 D` | `81.95652173913044` | **`81,96`** | `81.96` |
| `P95` | `70.95588235294115` | **`71,0`** | `71.0` |
| `FEHLERRATE` | `0` | **`0,00`** | `0.00` |
| `PIPELINE · MEDIAN` | 181 Werte | **`342`** | `342` |
| `VORFÄLLE` | `[]` | `0` | `0` |

Ein gemessener Nullwert bleibt eine Zahl: `FEHLERRATE 0,00`, nicht `— NO DATA`.
Die Deckungszeile unter der ersten Kachel sagt weiter `43 of 91 days measured` —
englisch und absichtlich, U8 hat dort nur die Ziffern lokalisiert.

### Die Attribute, über neun Routen gezählt

| Route | `<html lang>` | Blöcke mit `lang="en"` |
|---|---|---|
| `/` | `en` | 1 (nur `<html>` selbst im `grep`) |
| `/de` · `/de/about` · `/de/work` · `/de/blog` · `/de/contact` | `de` | **0** |
| `/de/privacy` · `/de/imprint` | `de` | 1 — die Insel am `.lg` |
| `/fr` | `fr` | 4 — Skip, Kopf, `<main>`, Fußzeile |

Englische Katalogsätze in `/de`: **0** von sechs geprüften, jeder mit
`grep -o … | wc -l` gezählt. Die deutschen stehen je zweimal im Dokument —
Markup plus Flight-Nutzlast, wie ADR 0082 das schon gemessen hat.

### Und was auf `/de` noch englisch ist — gemessen, nicht geschätzt

Das ist der Preis, den ADR 0083 unter *Was das kostet* angekündigt hat, in
Vorkommen auf der laufenden Seite:

| Zeichenkette | Vorkommen | Quelle | fällt mit |
|---|---|---|---|
| `SHIPPED IN` | **16** auf `/de` | `lib/api/training.ts` | U8a |
| `CONTRIBUTIONS` | 2 auf `/de` | `lib/api/contributions.ts` | U8a, nach der Nomenklatur-Entscheidung |
| `Read the source before the docs` | 3 auf `/de/about` | `lib/about/content.ts` | U8a |
| `Self-taught, from the lab up` | 2 auf `/de/about` | `lib/about/content.ts` | U8a |
| `This site is the system it describes` | 2 auf `/de/work/timseil-dev` | `content/case-studies/timseil-dev.ts` | U8a |
| `43 of 91 days measured` | 1 auf der Fallstudie | `lib/api/systems.ts#coverageNote` | U8a |

**`LETZTE 30 TAGE` steht zweimal auf `/de`**, und `LAST 30 DAYS` keinmal — die
sechste Zeichenkette aus dem Template ist in Produktion angekommen.

### Gefunden · `/fr` trägt französische Zahlen in einem Block, der `lang="en"` sagt

Auf `/fr` steht `81,96` + U+202F + `%` **innerhalb** von
`<footer class="foot col" lang="en">`. Die Zahl folgt der Route-Locale, der Text
der aufgelösten Sprache, und das sind auf `/fr` zwei verschiedene.

Gewollt, und der Grund gehört aufgeschrieben, bevor jemand fragt: das Blatt
sagt „ZAHLEN NACH LOCALE" und seine Locale-Tabelle **ist** die Routen-Tabelle.
Ein Leser auf einer französischen Adresse erwartet `81,96`, auch wenn der Satz
daneben englisch ist — und `lang` beschreibt natürliche Sprache, nicht die
Gruppierung einer Ziffer. Die Gegenposition wäre, `resolved` statt `locale` zu
nehmen: dann stimmten Block und Inhalt überein, und ein französischer Besucher
bekäme englische Zahlen. **Entscheidung steht, Begründung jetzt hier** — sie
stand vorher nirgends, und das war die eigentliche Lücke.

---

## U8a · 10.–11.10.2026 — Die Prosa, und ein Register, das nicht fehlschlagen konnte

**Stand:** `phase/u8a-german-prose`, elf Commits, **nicht gemergt**. Fünf
Bündel in `BUNDLES`, **879 Wörter** deutsche Seitenprosa (gezählt in den fünf
`*.de.ts`, Kommentare abgezogen), 968 Unit-Tests, `make check` grün. Die
Fehlerseite kostet **+268 B** gzip (185.382 → 185.650 B über neun Skripte,
derselbe Baum, `.next` beide Male entfernt). ADR 0083 hat einen Nachtrag vom
11.10. und **kein eigenes ADR daneben** — 0083 trägt U8a schon im `Betrifft`,
und `check-adrs` liest den Backlog mit: wer hier die nächste Nummer hinschreibt,
macht `make check` rot für eine Datei, die es nicht gibt. Genau so passiert.

Was offen ist: die volle e2e-Suite, der Produktionsbuild von Hand bei den
sieben Prüfbreiten **und 720**, der PR, und danach die Abnahme beider Hälften
als `docs(backlog): u8 accepted`.


### Gefunden · der Bündel-Walker in `complete.test.ts` konnte nicht grün werden und nicht rot

`translationModules()` antwortet relativ zu der Wurzel, die man ihm übergibt —
damit der Fixture-Test *einen* nackten Dateinamen prüfen kann. Die Importzeile
daneben hing `../../` davor und verlor damit das `lib/`: das erste wirklich
registrierte Bündel landete auf `web/about/trajectory.de.ts` und der Test starb
mit `ERR_MODULE_NOT_FOUND`. Solange `BUNDLES` leer war, lief die Schleife nie,
also war der Fehler unsichtbar — genau die Form einer Prüfung, die noch nicht
fehlschlagen kann. Behoben in C6, mit der Begründung im Test.

### Gefunden · zweimal stand im Katalog, Abschnittstitel seien Nomenklatur

`en.ts` begründete für `/about`, die Köpfe `TRAJECTORY · WHAT I RUN · HOW I
WORK` und die sieben Kartenbeschriftungen seien Nomenklatur — „a German About
page would still read SYS.05.02 WHAT I RUN". C5 hatte dieselbe Behauptung über
die vier Abschnittstitel der Startseite gefunden, während der Katalog für zwei
von ihnen längst Deutsch trug, gelesen auf einer anderen Seite. ADR 0083,
Entscheidung 6 entscheidet andersherum: eine Beschriftung über Inhalt ist ein
Label. **Beide Kommentare sind korrigiert, nicht gelöscht** — der Fund ist
nicht das eine falsche Wort, sondern dass dieselbe Begründung zweimal
unabhängig aufgeschrieben wurde.

### Gefunden · `blurb` ist auf Deutsch nicht bezeugbar, solange das Rig keine API hat

Die eine Fallstudien-Zeile, die auf einer **anderen** Seite steht — die
Beschreibung der Systemzeile auf `/` und `/work`. Deshalb nimmt `systemEntries`
seit C8 eine Locale. Bezeugen lässt sie sich im e2e-Rig nicht: beide Listen
kommen aus `/api/systems`, das Rig hat keine, und eine Seite ohne Zeilen hat
keine Beschreibungen (`/de` zeigt ein Ausfall-Panel, `/de/work` die Wartetafel).
Geprüft wird sie jetzt gegen die geseedete Antwort in `lib/home/systems.test.ts`
— **und sie gehört in die Produktionsabnahme**: `Diese Seite als System —
gebaut, ausgeliefert und gemessen …` muss auf `/de` **1×** vorkommen, die
englische Fassung **0×**.


### Gefunden · `Claude Code` steht auf `/about` zweimal, und ein Test hat es für einen Fehler gehalten

Einmal als Zeile `WERKZEUG` der Operator-Karte, einmal im Satz der Lede über
den Assistenten (ADR 0079 §3 will beides). Ein Zeuge, der über das ganze
`<main>` zählte, prüfte damit `aboutLede` und behauptete, er prüfe die Karte.
Der Test liest jetzt `.op-card`. Kein Seitenfehler — ein Messfehler, und die
Sorte, die grün aussieht, sobald man die Zahl anpasst.

### Gemessen · `/de/about` überläuft nirgends zwischen 1440 und 390

Sechs Bildunterschriften teilen eine Reihe, und `Bare-Metal-Cluster` ist die
längste. 53 Stichproben, kein Überlauf, `/de/about` steht ab C6 in
`de.sweep.spec.ts`' `ROUTES`. `about.spec.ts` liest `scrollWidth` an sieben
Breiten und hätte eine Unterschrift, die bei *einer* Breite aus ihrer Spalte
wächst, nicht sehen können.

### Gefunden · der Insel-Test war nicht deterministisch, und `main` hat es gezeigt

Der C10-Test lief über `logs.nth(i)` und rief `.evaluate()` je Element. Auf dem
Branch grün, auf `main` **zweimal rot**: 30 s Timeout bei 719, und bei 390 eine
Strict-Mode-Verletzung — `.term-body ul.st-log` löste auf **zwei** Elemente auf.

Die Seite hält diese Tafel zeitweise wirklich doppelt: die Suspense-Rückfallebene
von SYS.INIT **ist** dieselbe Komponente wie ihre Antwort, und unter
`cacheComponents` bleibt die verborgene Kopie im Dokument. Derselbe Effekt, den
der Sprachumschalter-Test seit H10 mit zwei Kopfzeilen aufgeschrieben hat — nur
hat ihn diesmal niemand erwartet, weil der Branch-Lauf grün war.

Der Test liest die Regel jetzt **einmal** aus dem Dokument und prüft eine
**Menge**: jeder `ul.st-log` trägt die richtige Antwort, egal wie viele Kopien
die Seite gerade hält. Verborgene werden mitgeprüft, und das ist richtig — ein
verborgener Block mit der falschen Sprache ist beim nächsten Paint ein
sichtbarer. 776–936 ms statt 30 s Timeout.

**Die Lehre ist nicht „Schleifen sind langsam".** Ein grüner Branch-Lauf beweist
bei acht Workern nicht, dass ein Test deterministisch ist; er beweist, dass
diese eine Verteilung ihn nicht getroffen hat. #429 ist über zwei fremde Tests
derselben Art — dieser hier war unserer.
### Gefunden · ein englisches `SOURCE:` hat die Phase überlebt, und die Abnahme hat es gefunden

`components/home/OpsStrip.tsx:91` schreibt die Quellzeile der Uplink-Kachel.
Auf `/de` las sie bis zur Abnahme:

    OPERATION · LETZTE 30 TAGE · EINE ZELLE IST EIN TAG
    SOURCE: /api/systems/timseil-dev?window=30

Ein englisches Wort unter einer deutschen Bildunterschrift. **Warum C5 es nicht
gefunden hat:** dort wurde nach `title=`/`label=`-Attributen und nach ganzen
Textknoten gesucht; dieses `SOURCE:` ist ein nacktes Wort zwischen zwei
Ausdrücken (`{body?.slug ?? …}` und `{String(days)}`) und fällt durch beide
Raster. Der Schlüssel existierte längst — `sourceLabel`, den die drei anderen
Metazeilen schon zusammensetzen.

**Das ist der Wert der Abnahme gegen Produktion, in einem Wort.** Die volle
e2e-Suite war grün, 2.437 Tests, und keiner hat danach gefragt. Gezählt wird
jetzt über die ganze Seite: `SOURCE:` → 0 auf `/de`, `QUELLE:` > 0.

### Verschoben · was U8a nicht trägt, und warum nicht

**`lib/contact/validate.ts` kann nicht deutsch werden, und das hat der Code
entschieden.** `ContactForm.tsx:291` setzt die lokalen Ablehnungsgründe in
denselben `invalid`-Zustand, den `:389` mit `problem.invalidParams` **aus der
Go-API** füllt, und `reasonFor()` rendert beide in denselben Slot. Deutsch wäre
die eine Hälfte und englisch die andere — für denselben Fehler im denselben
Feld. Geht nur mit einer Contract-Änderung, also eigene Phase. **Kein Issue**,
weil es keine Aufgabe ist, bis entschieden ist, ob der Contract Ablehnungsgründe
übersetzt ausliefern soll.

**Französisch bleibt leer** (ADR 0083, Entscheidung 1). `/fr` serviert Englisch
und sagt es — und U8a hat genau dafür zwei echte Zeugen bekommen: `/fr/about`
trägt `main[lang="en"]` über der englischen Stationsprosa, die Fehlerseite auf
`/fr` trägt `lang="en"` auf `section.er`.

**`updatedAt` wurde zum dritten Mal von Hand bewegt** (C8, auf `2026-10-10`).
Steht als **#284** im Tracker, seit U6 mit demselben Grund. Dieses Mal war der
Auslöser eine zweite Sprache, also eine echte Änderung an dem, was die Seite
sagt — die Regel hat gehalten, nur hält sie niemand außer dem Leser der Datei.

### In den Tracker gegangen — vier Issues

| # | Was |
|---|---|
| **#428** | `design-correction` — Kachelreihe bricht bei 720, die Prüfbreiten halten 719. Die 2 px sind das Symptom, das Loch in der Breitenliste ist der Fund. |
| **#429** | `chore` — zwei flackernde e2e-Tests am Deploy-Gatter (`contact.spec.ts:542`, `touch-targets.coarse.spec.ts:172`), mit **#291** als Nachbarn. Der Backlog verwies auf #180/#181, **beide geschlossen**. |
| **#430** | `documentation` — Rechtstexte DE+FR, 1.842 Wörter, eigene Phase mit Gegenleser. Enthält die eine Zeile, die die Mechanik nicht mitbringt: `lang="en"` auf `.lg` ist ein Literal und muss zur gerechneten Fassung werden. |
| **#431** | `chore` — `SITE_DESCRIPTION` englisch in sechs Feldern auf `/de`; braucht `generateMetadata()` im `[lang]`-Layout und respektiert dabei die flache `openGraph`-Verschmelzung. |

### Idee · die Begriffsliste prüft sich nicht selbst

ADR 0083, Entscheidung 8 ist mit U8a auf 20 Zeilen gewachsen und ist für `de.ts`
**und** für jedes Bündel verbindlich. Geprüft wird sie von Hand. Einmal hat das
schon gegriffen: `constraint` heißt im Katalog `RANDBEDINGUNGEN`, also musste der
Absatz der Fallstudie `Randbedingung` sagen und nicht „Vorgabe" — und der Test,
der das jetzt hält, liest `de.csConstraints` statt dem Übersetzer zu glauben.

Denkbar wäre ein Test, der die Tabelle aus der ADR parst und jede deutsche
Zeichenkette gegen die verbotene Seite hält. **Noch nicht entschieden** — eine
Prüfregel braucht in diesem Repository einen Fehler, der wirklich passiert ist,
und bisher ist es ein Fehler, der beim Schreiben auffiel. Wenn das Gegenteil
passiert, ist das der Auslöser.

---

## U8 · 03.10.2026 — Das Prädikat prüfte 143 Schlüssel und sprach für 3.040 Wörter

Gezählt gegen den Baum von `b19015a`, nicht geschätzt.

### Gefunden · die Lücke zwischen `isComplete` und `<main lang>`

`isComplete` fragt die Schlüssel von `web/lib/i18n/messages/en.ts` ab — **143**.
Daraus leitet `getDictionary()` `textLang` ab, und daran hängen vier Blöcke:
Skip-Link, `<main>`, `<header>`, `<footer>`. Englische Prosa auf öffentlichen
Seiten **außerhalb** dieses Katalogs:

| Quelle | Wörter | Seite |
|---|---|---|
| `lib/legal/*` — `content` · `imprint` · `sections` · `readout` · `retention` | 1.842 | `/privacy`, `/imprint` |
| `lib/about/*` — `trajectory` · `content` · `sections` | 454 | `/about` |
| `content/case-studies/timseil-dev.ts` | 395 | `/work/timseil-dev` |
| `lib/errors/words.ts` | 66 | jede Seite, im Fehlerfall |
| `lib/contact/{validate,log,trace,fields}.ts` | 83 | `/contact` |
| `lib/api/{systems,contributions,training}.ts` | ~74 | `/`, `/work`, Fallstudie |
| `lib/state/{lines,retry}.ts` · `lib/notfound/trace.ts` | 82 | überall, im Warte- und Fehlerfall |
| `lib/work/*` · `lib/blog/*` · `lib/home/posts.ts` | 45 | Zähler- und Quellzeilen |
| **Summe** | **~3.040** | |

In der Sekunde, in der `de.ts` den letzten Schlüssel bekommt, verliert `<main>`
auf `/de` sein `lang="en"` — und jede dieser Zeichenketten behauptet danach,
Deutsch zu sein. **Der Fund ist älter als die Phase**, nicht von ihr gemacht:
die Lücke stand seit G5 offen und niemand hat sie je gemessen. `complete.ts`
und ADR 0083 stellen sie ab, `languageComplete` ist das Prädikat, und der Test,
der die Phase begründet, ist „vollständiger Katalog, ein Bündel fehlt → liefert
Englisch".

### Gefunden · die sechste Zeichenkette lag in einem Template, nicht im Markup

Der Plan zählte **fünf** englische Literale im TSX auf: `SpecRail`, `WorkRow`,
`Log`, `BlogHeader`, `NotFoundHero`. Es waren **sechs**.
`components/home/OpsStrip.tsx` baut seine Bildunterschrift als

```
`${messages.csOperation} · LAST ${days} ${messages.csDays} · ${messages.csOneCellOneDay}`
```

— drei Teile aus dem Katalog und **ein englisches Wort in der Mitte des
Templates**. Es steht auf `/`, also auf der Seite mit den meisten Lesern. Ein
`grep` nach `>TEXT<` findet es nicht, weil es in keinem JSX-Textknoten liegt;
gefunden wurde es beim Lesen der Aufrufer von `csDays`. **Die Suche nach
Literalen muss Template-Strings mitlesen** — für U8a ist das die Lehre, denn
`lib/api/*` baut seine Zeilen genauso.

### Gefunden · 2 px Überlauf bei 720, und die Prüfbreiten können sie nicht sehen

Der neue `/de`-Sweep tastet in 20er-Schritten von 1440 nach 390 und trifft
damit **720**. Dort ist das Dokument 2 px breiter als das Fenster, bei 721 und
722 sind es 3 px.

| | |
|---|---|
| Route | `/work/timseil-dev` · `/de/…` · `/fr/…` — **alle drei identisch** |
| Betroffene Breiten | 720 (2 px), 721–722 (3 px), ab 740 wieder sauber |
| Das überlaufende Element | `span.st-nodata-text` — der `— NO DATA`-Lauf, **144 px**, bricht nicht |
| Zustand | **nur im Ausfall.** Mit Zahlen in den Kacheln passt die Reihe |
| Warum es niemand gesehen hat | `case-study.spec.ts` prüft `scrollWidth <= clientWidth` bereits — an den sieben Prüfbreiten, und die halten **719, aber nicht 720** |

Nicht deutsch: U8 ist nur das erste, was diese Breite abtastet. Der eigentliche
Fund ist das Loch in der Liste: CLAUDE.md verlangt „jeder Schalter beidseitig",
der Kachel-Schalter liegt bei 720, und die Liste trägt nur die Seite darunter.
Die 2 px sind das Symptom.

Getragen als benannte Ausnahme in `e2e/de.sweep.spec.ts` (`CARRIED`), die rot
wird, sobald die Zahl sich ändert. **Nicht reparierbar in dieser Phase ohne
eine Entscheidung:** entweder eine achte Prüfbreite, oder die Reflow-Grenze aus
`Intermediate Widths` verschiebt sich. Gehört in den Tracker.

### Gefunden · `<Activity>` hält zwei Sprachen gleichzeitig im Dokument

Der erste Umschalter-Test hat strict mode gerissen: nach `/de/about → /fr/about`
lagen **zwei** `.lang-button` im Dokument, einer mit `aria-label="Language —
Français"` und einer mit `"Sprache — Français"`. `/about` und `/de/about` sind
verschiedene `[lang]`-Segmente, also verschiedene Layout-Instanzen, und
`cacheComponents: true` hält bis zu drei Routen montiert und nur versteckt.
Kein Defekt — `mobile-menu.coarse.spec.ts` ist über dasselbe Verhalten
geschrieben —, aber der erste Test auf dieser Seite, der ihm begegnet. Ein
`.first()` wäre dort ein Münzwurf darüber gewesen, welches Sprach-Chrome
geklickt wird; der Test filtert auf `visible`.

### Gefunden · der erste Entwurf des Nav-Tests verlangte vier Labels

Rot gegen eine Seite, die recht hatte: `LOG` wird nicht gezeichnet, solange
`content/posts` leer ist (U2, ADR 0079). Der Test folgt jetzt `HAS_LOG`, wie
`log-gate.spec.ts`. Lehre für U8a: **jede neue Zusicherung über das Chrome muss
dieses Gatter mitlesen.**

### Gefunden · ein zweiter flackernder Test, und er hängt am Deploy-Gatter

`contact.spec.ts:542` — „the duration is on the page, and it is what proves a
real send" — einmal rot im zweiten vollen lokalen Lauf, grün im ersten.
`.tx-log li[data-dir='in']` war nach 5 s nicht da; die geroutete Antwort kam
nicht an oder kam zu spät.

| | |
|---|---|
| Voller Lauf 1 | 2.352 grün, 348 übersprungen, 8,3 min |
| Voller Lauf 2 | 2.351 grün, **1 rot**, 8,6 min |
| Nur `contact.spec.ts` @ w1081 | 37 grün, 31 s |
| Nur dieser Test, dreimal | **3 × grün** |

Also Last, nicht Bruch: acht Worker, und jede Einsendung wartet die
Verweildauer-Schwelle von 3.000 ms ab (ADR 0021 §2). **Nicht von U8 berührt** —
`contact.spec.ts` ist unverändert, `lib/contact/*` auch, und die
Katalogzeichenketten auf `/contact` sind in diesem Projekt englisch.

Das ist der **zweite** Test dieser Art neben `touch-targets.coarse.spec.ts:172`,
und `deploy` hängt an `e2e`. Zwei flackernde Tests an einem Gatter sind keine
zwei Ärgernisse, sondern eine Sperre, die man nicht mehr lesen kann: wer bei
Rot immer erst neu läuft, hat das Gatter abgeschafft. Gehört in den Tracker,
zusammen mit #180/#181.

### Gemessen · Deutsch kostet null Client-Bytes, und `make bundle-size` kann es nicht sagen

Lokale Abnahme, `npm run build` + `npm run start -- --port 3200`, Server nach dem
Build neu gestartet. Über die `<script src>` des vorgerenderten Dokuments,
gzip, neun Dateien:

| Route | Dateien | Byte gzip |
|---|---|---|
| `/` | 9 | 185.809 |
| `/de` | 9 | **185.809 — identisch** |

Erwartbar und trotzdem die Zahl, die #320 fehlte: U8 zieht fünf Zeichenketten
aus dem Markup **in den Katalog**, und der Katalog wird serverseitig gelesen.
Die einzige Client-Komponente, die eine neue Zeichenkette bekommt
(`NotFoundHero`), bekommt sie als **Prop** — die liegt in der Flight-Nutzlast,
nicht im JS. Erst U8a bezahlt echte Bytes, mit der zweiten Fassung von
`lib/errors/words.ts`.

**`make bundle-size` läuft nicht**, und das ist #301 und nicht U8:
`static/chunks/2-*.js` hält Framework und eigene Module, das Werkzeug weigert
sich statt zu raten. Die Zahl oben ist deshalb von Hand gemessen — dieselbe
Methode, die die H3-Abnahme schon benutzen musste. **Sie ist nicht mit den
143 KB aus ADR 0050 vergleichbar**: das Werkzeug zählt `polyfillFiles` und
`rootMainFiles` aus `build-manifest.json`, diese Messung zählt jedes
`<script src>` des Dokuments. Was vergleichbar ist, ist die **Differenz**, und
die ist null.

Achtung für die nächste Messung: `make bundle-size` macht `rm -rf .next` und
baut neu. Ein laufender `next start` auf 3200 liefert danach aus einem
gelöschten Build — Server **nach** dem Werkzeug neu starten, nicht davor.

### Idee · `themeLabel` heißt im Blatt `THEMA`

Übernommen wie gezeichnet, mit einem Kommentar daneben. `THEMA` ist auf Deutsch
das Thema eines Textes, nicht ein Farbschema — `themeAria` sagt daneben
`Farbschema` in Langform. Es ist eine Wortwahl, keine Messung, und die erste
Zeile, die sich ändert, wenn sie auf der Seite falsch liest. Entscheidung von
Tim, nicht von mir.

### Verschoben · was U8a trägt

- **Prosa:** About (454 W), Fallstudie (395 W), `errors/words.ts` (66 W),
  `contact/validate.ts` (25 W), `state/{lines,retry}.ts` (41 W),
  `api/{systems,contributions,training}.ts` (~74 W), die Zählerzeilen (45 W).
- **`coverageNote`** — U8 lokalisiert die zwei Zahlen, der Satz
  („8 of 91 days measured") bleibt englisch bis U8a.
- **Ein Widerspruch, der vor U8a entschieden werden muss.** Der Plan führt
  `lib/api/{systems,contributions,training}.ts` unter „übersetzen, über
  `messages`". `contributions.ts` sagt über seine eigene Meta-Zeile das
  Gegenteil: „The words are nomenclature and stay English, the call
  `trainingMeta` and `systemsMeta` already make." Eine Quellenangabe
  (`· SOURCE: /api/contributions`) bleibt — ein Zähler davor
  (`1247 CONTRIBUTIONS`) ist eine Beschriftung über einer Zahl und wäre nach
  STATE.05 deutsch, **samt Tausendertrennzeichen**. Deshalb ist die Zahl in U8
  bewusst *nicht* lokalisiert worden: sie steht in einer Zeile, deren Sprache
  noch nicht entschieden ist. `graphLabel` daneben ist ein zugänglicher Name,
  also Prosa, und gehört in jedem Fall übersetzt.
- **`make bundle-size` vor/nach** der zweiten Fassung von `lib/errors/words.ts`
  — die eine Datei, die ins Client-Bündel geht (#237).
- **Rechtstexte DE und FR**, 1.842 Wörter, eigene Phase mit Gegenleser.
  Gehört als Issue angelegt.
- **`/_not-found` kann nicht zurück nach Deutsch.** Die Route wird einmal für
  die ganze Seite vorgerendert, hat also kein Sprachsegment: `/de/unsinn`
  liefert eine englische 404 unter `<html lang="en">` — ehrlich, aber die fünf
  Wege hinaus verlassen die Sprache.

### Beantwortet · #221

Kein dritter `localStorage`-Schlüssel. Invariante 9 gewinnt, und es kostet
nichts: dasselbe Blatt macht die URL zur einzigen Wahrheit, `LangMenu` liest die
aktive Zeile seit G5 aus `usePathname()`, und ein gespeicherter Wert könnte der
Adresse nur widersprechen. Begründung in ADR 0083, Entscheidung 5. Schließen
entscheidet Tim.

---

## Abhängigkeiten · 03.10.2026 — #420 und #417 gemergt, und der siebte bezeugte Tausch hat **ein Loch**

Einmalige Freigabe für genau zwei Dependabot-PRs (#420, #417), beide nach
00:00 UTC, sequenziell. `CLAUDE.md` ist unverändert — die Regel „Push und Merge
entscheide ich" gilt beim nächsten PR wieder.

| | #420 · `ci:` codeql-action 4.38.1 → 4.38.2 |
|---|---|
| Squash | `95dbf00` |
| Merge | **00:03:32Z** (`date -u`, beidseitig gelesen) |
| Version | `v0.45.0` → **`v0.45.0`** |
| `e2e` 1. Lauf | **rot**, 00:03:37Z–00:17:01Z, `deploy` übersprungen |
| `e2e` Neulauf | grün, 00:18:20Z–00:35:45Z (17m25s) |
| `deploy` | 00:35:48Z–00:36:22Z, **34 s** |
| `durationSec` | 1084, `result ok` |
| Wanduhr Merge → Deploy-Meldung | **1967 s** — darin der rote `e2e` und der Neulauf |
| Zeuge | **2013 × 200** je Pfad |
| `check-deployed` | 8 Zusicherungen, eine hier nicht gefragt |

| | #417 · `chore:` traefik-Digest in `compose.lab.yaml` |
|---|---|
| Squash | `b19015a` |
| Merge | **00:56:02Z** |
| Version | `v0.45.0` → **`v0.45.0`** |
| Checks | neun von neun grün im **ersten** Lauf, `e2e` 17m5s |
| `deploy` | 01:12:57Z–01:13:21Z, **24 s** |
| `durationSec` | 1036, `result ok` |
| Wanduhr Merge → Deploy-Meldung | **1038 s** |
| Zeuge | 1078 Anfragen je Pfad, **1077 × 200 und 1 × 503 auf `/`** |
| `check-deployed` | 8 Zusicherungen, eine hier nicht gefragt |

**Ein `ci:`-Merge schneidet keine Version, und das ist Absicht.** `release.sh`
gibt für `docs chore ci test refactor style build revert` kein Release aus; der
Tag bleibt `v0.45.0`. Für #417 (`chore:`) gilt dasselbe. Das ist kein #338 —
dort fehlte der Typ, hier ist er da und trägt bewusst keine Kerbe.

**Die 1084 s sind die Pipeline, nicht der Tausch** (#242). Diese Abnahme ist der
deutlichste Fall bisher: der `deploy`-Job war 34 s, die gemeldete Zahl ist
32-mal so groß, weil der Neulauf von `e2e` darin steckt.

### Der Zeuge hat den sechsten Tausch gesehen, und wieder nichts

Start **00:03:12Z**, 20 Sekunden vor dem Merge, Deckel 2700 s statt 1800 —
und der Deckel war nötig: zwischen Start und Tausch lagen **2013 s**, die
Vorgabe hätte 213 s vor dem Tausch die Reißleine gezogen.

```
2013 Anfragen je Pfad ( / · /api/health ), 2013 × 200
14 s ohne Stichprobe, keine abgerissene Verbindung
✓ every answer was 200
```

Für **#304** ist das die **sechste** bezeugte Beobachtung über die volle Dauer,
nach U4, U5, U6, U6a und U7 — und die erste über einen Tausch, den kein
Phasen-Merge ausgelöst hat.

### Der siebte Tausch hat ein Loch, und es ist das erste seit E4b

**Eine Sekunde von 1078 auf `/` war `503`.** Nachgerechnet, nicht geschätzt —
die Regel aus H5c und H7a lautet, dass `witness.sh` das Deploy-Fenster nicht
kennt und jede rote Sekunde zuerst in Wanduhrzeit gehört:

| | |
|---|---|
| Zeugenstart | 00:55:48Z |
| rote Sekunde | 1077 → **01:13:44Z** |
| Sekunde davor und danach | 1076 und 1078 → beide `200` |
| `deploy`-Job | 01:12:57Z – **01:13:21Z** |
| `api`-Prozess `startedAt` | **01:13:32.25Z** |
| Zeugenende | 01:13:46Z (neuer `api`-Prozess + 30 s Nachlauf) |

Die Sekunde liegt **23 s nach dem Ende des `deploy`-Jobs und 12 s nach dem
Anlaufen des neuen `api`-Prozesses** — also im Nachlauf, genau dort, wo der
`web`-Container erneuert wird. Bei H5c lag die rote Sekunde 116 s **vor** dem
Tausch und bei H7a sieben Minuten davor; beide waren Scheinfunde. **Dieser ist
keiner.**

Zwei Dinge daran sind neu:

- **Es ist ein `503`, kein `404`.** E4b hat zehn Sekunden `404` gemessen, mit
  der Begründung, dass die Router Labels auf den Containern sind: ein Container,
  der verschwindet, nimmt seinen Router mit und Traefik antwortet seine Vorgabe.
  Ein `503` ist die andere Form — der Router **ist** da, der Dienst hat nur
  keinen gesunden Endpunkt. Welche der beiden Formen auftritt, ist also nicht
  gleichgültig, und bisher war nur die erste beschrieben.
- **`/api/health` blieb über denselben Tausch 1078 × 200.** Beide Container
  werden im selben Atemzug erneuert, aber nur einer hat ein Loch gezeigt. Das
  stützt, was der Zeugen-Kopfkommentar vermutet: der Container, der die bekannten
  Löcher erzeugt, ist `web`, und er kommt **nach** `api`.

Für **#304** ist das die erste bezeugte Beobachtung mit einem Loch — nach sechs
sauberen (U4, U5, U6, U6a, U7, #420). Eine Sekunde von 1078 ist **0,09 %** des
Fensters, und die Zahl ist zu klein, um eine Quote zu sein; was sie beendet, ist
die Vermutung, dass sechs saubere Tausche die Frage geschlossen hätten.

### Die Uhr aus U6, zum dritten und vierten Mal

| | #420 | #417 |
|---|---|---|
| `ops.lastDeploy.at` | 00:36:19Z | 01:13:20Z |
| `measuredAt` des Prozesses, der jetzt antwortet | 00:36:30.837Z | 01:13:32.262Z |
| Abstand | **11,8 s** | **12,3 s** |

U6: 12,6 s · U7: 14,9 s · #420: 11,8 s · #417: 12,3 s. **Vier Beobachtungen,
gleiche Richtung, nicht erklärt** — und alle vier zwischen 11,8 und 14,9 s, also
eher eine Eigenschaft der Reihenfolge als Streuung. Dass der Prozess, der die
Seite ausliefert, **nach** der Deploy-Meldung startet, ist jetzt die Regel und
nicht die Ausnahme — und die rote Sekunde oben liegt in genau diesem Abstand.

### Gefunden

- **Der Zähl-Test in `touch-targets.coarse.spec.ts:172` flackert auch auf
  `main`, und er ist damit eine Deploy-Sperre.** `expect(targets.length).toBe(2)`
  fand **1**; der Test macht `page.goto("/")` und misst sofort, und seit #421
  steht die Wartetafel vor dem leeren SYS.02-Panel — die zeichnet keinen Link.
  Eine von 2585 Zusicherungen, Neulauf grün, nichts dazwischen geändert.
  **Vier Beobachtungen in drei Tagen:** #419 und `main/3be6044` am 01.10.,
  `main/95dbf00` am 03.10. — jedes Mal grün im zweiten Lauf. `publish` bleibt
  dabei grün, es wird kein neues Image gebaut, der Digest bleibt derselbe und
  `deploy` zieht nach. **Vorschlag: ein Issue.** Der Handgriff ist bekannt
  (`gh run rerun <run> --failed`), aber er ist ein Handgriff, und ohne ihn steht
  `main` eine Kerbe vor Produktion — hier 19 Minuten.
- **Ein gepinnter Action-SHA lässt sich gegen seinen Versionskommentar
  nachrechnen, und das kostet zwei Aufrufe.** Der Tag `v4.38.2` von
  `github/codeql-action` ist **annotiert**: `git/ref/tags/v4.38.2` gibt ein
  Tag-Objekt (`88585263…`), nicht den Commit. Erst `git/tags/<sha>` löst auf
  `2892aa5e…` auf — genau den eingetragenen Pin. Wer nur die erste Antwort liest,
  vergleicht zwei Dinge, die nie gleich sein können, und hält den Pin für falsch.
- **Dasselbe für einen Docker-Digest, über die Registry-API.** `traefik:v3.7.13`
  löst heute auf `sha256:24841fe…` auf, identisch mit dem Digest in #417 — und
  `v3.7` zeigt auf denselben. Der Bump ist also ein Neubau derselben Zeile, kein
  Versionssprung; der Kommentar `# traefik v3.7.13` bleibt wahr.
- **Der stärkste Fund des Laufs steht oben:** die `503` auf `/` im Nachlauf des
  siebten Tausches, 23 s nach dem Ende des `deploy`-Jobs. Sie gehört an **#304**,
  und sie ist die erste, die die Umrechnung in Wanduhrzeit **überlebt** hat.
  Vorschlag: die Messung als Kommentar an #304 — angelegt oder geschlossen hat
  diese Sitzung nichts, der Tracker gehört dir.

### Erledigt mit diesem Lauf

Die Zeile „die vier restlichen Dependabot-PRs: #416, #417, #419, #420" aus der
U7-Abnahme ist abgearbeitet: #416 und #419 lagen vorher, #420 und #417 hier.
Offene Dependabot-PRs: keine.

---

## Wo wir stehen — 01.10.2026, U7 abgenommen: `v0.45.0`, der fünfte saubere Tausch, und eine rote Sperre, die nicht uns gehörte

`9b20f4f` läuft, **`v0.45.0`**. Die Phase hat einen Merge gebraucht — und davor
einen fremden: **#418** musste zuerst, weil `scan` auf `main` rot war und der
Branch das erbte. Die Reihenfolge wurde dafür gedreht, nicht die Entscheidung.
Der Befund selbst steht in `backlog.local.md`; hier steht die Aufgabe, und sie
ist erledigt: **Abhängigkeits-Advisories vor dem Merge gegen die ausgelieferte
Version geprüft.**

| | #421 · U7 |
|---|---|
| Squash | `9b20f4f` |
| Merge | **19:22:41Z** |
| Version | `v0.44.1` → **`v0.45.0`** |
| `durationSec` | 849, `result ok` |
| Wanduhr Merge → Deploy-Meldung | 855 s |
| Zeuge | 934 × 200 je Pfad |

Uhrzeit mit `date -u` gelesen, jedes Mal. 19:22Z liegt viereinhalb Stunden vor
dem Dokploy-Fenster.

### Der Zeuge hat den fünften Tausch gesehen, und wieder nichts

Start **19:21:49Z**, 52 Sekunden vor dem Merge. 934 Anfragen je Pfad, 934 × 200
auf `/` und 934 × 200 auf `/api/health`, zwei Sekunden ohne Stichprobe. Keine
404, keine 502, keine abgerissene Verbindung.

Für **#304** ist das die **fünfte** bezeugte Beobachtung über die volle Dauer,
nach U4, U5, U6 und U6a. Fünf saubere Tausche sind keine Quote, aber sie sind
fünf, und alle fünf mit derselben Methode gemessen.

### Die Uhr aus U6, zum zweiten Mal

| | |
|---|---|
| `ops.lastDeploy.at` | 19:36:53Z — **855 s** nach dem Merge |
| `startedAt` des Prozesses, der jetzt antwortet | 19:37:07.946Z — **870 s** nach dem Merge |
| Abstand | **14,9 s** |

In U6 waren es 12,6 s. **Zweite Beobachtung, gleiche Richtung, nicht erklärt.**
Dass der Prozess, der die Seite ausliefert, nach der Deploy-Meldung startet, ist
jetzt zweimal gemessen und bleibt eine offene Frage — keine Schlussfolgerung.

### Gegen Produktion gemessen

Die Zusicherung der Phase lautet: **API langsam zeigt den Ladezustand, API tot
den Fehlertext, und das rohe HTML trägt keine Fehlermeldung, solange die API
antwortet.** Die dritte Hälfte ist die, die nur gegen eine antwortende API
messbar ist:

| Seite | 28.09., `v0.44.1` | 01.10., `v0.45.0` |
|---|---|---|
| `/` | **6×** „did not answer" + 2× Kalender-Variante | **0** · 4 Wartetafeln |
| `/work` | **2×** | **0** · 1 Wartetafel |
| `/work/timseil-dev` | **2×** `EMPTY ON PURPOSE` | **0** · 2 Wartetafeln |

`st-wait` steht 8 / 2 / 4 Mal im Dokument — zwei Kopien je Tafel, Markup und
Flight-Nutzlast. Und `EMPTY ON PURPOSE` fehlt aus dem **richtigen** Grund, nicht
weil ein Fehlertext an seine Stelle getreten ist: die Kacheln sind gefüllt.

| | |
|---|---|
| `/api/health` | `sha 9b20f4f` · `version v0.45.0` · `status ok` · `ops.systemsLive 1` von `2` |
| Kacheln | `81,26 %` über *40 of 91 days measured*, `80,2 MS`, `0,00 %`, `331 S`, `0` |
| Raster | **91 Zellen** — `nodata 51`, `ok 37`, `outage 3`, **identisch zu `/api/systems/timseil-dev?window=91`** |
| Zwei Zahlen, die sich gegenseitig halten | 37 + 3 gemessene Tage = die **40** der Uptime-Kachel |
| Incident-Log | `NO INCIDENTS IN THIS WINDOW` — jetzt als `ok`-Zustand, über ein Fenster, das gemessen wurde |
| `/` | 154 324 B, **298 B kleiner als vor der Phase** |

Die 298 Bytes sind der Nebeneffekt, auf den niemand gewettet hätte: vier
Prosa-Sätze über einen Ausfall sind länger als vier Log-Zeilen, die sagen, was
geholt wird.

### Gefunden

- **Eine Wartezeile steht dreimal im Dokument, die Tafel zweimal.** Nachgesehen
  statt geraten: Markup einmal, Flight-Nutzlast zweimal — dort ist die Zeile
  einmal der React-**Key** des `<li>` und einmal sein Inhalt, weil
  `LoadingLines` seit G6 `key={line}` schreibt. Drei Vorkommen, drei Pfade, kein
  Rätsel. Eine Zahl, die man nicht zuordnen kann, gehört nicht in eine Abnahme.
- **`grep -c` zählt auf dieser Seite zu wenig.** Das gelieferte Dokument ist
  eine Zeile, also gibt `grep -c "did not answer this request"` **1**, wo
  `grep -o … | wc -l` **6** gibt. Der U5-Fund war dieselbe Mechanik in die
  andere Richtung — eine Zahl, die zu hoch war, weil der Footer mitzählte. Für
  gelieferte HTML gilt: `-o` und zählen, nie `-c`.
- **`make check` kann einen Merge nicht freigeben, und das ist Absicht.**
  `check-vuln` hängt am `scan`-Job, nicht an `make check` (ADR 0031: „was `make
  check` trägt und was die Pipeline trägt"). Diese Phase ist der erste Fall, in
  dem der Unterschied einen Merge aufgehalten hat — lokal war neun Mal alles
  grün, und die Sperre lag trotzdem da. Die Trennung bleibt richtig; was fehlte,
  war die Erwartung, dass „lokal grün" nicht „mergefähig" heißt.
- **Ein Titel-Check kann einen fremden PR blockieren, und niemand sieht nach.**
  #418 lag seit dem 28.09. vollständig grün außer seinem Titel: 74 Zeichen plus
  ` (#418)` sind 82, die Grenze ist 72 (#354). Drei Tage, ein Retitle. Die
  Dependabot-PRs werden gelesen, wenn man sie braucht — und der, den man am
  dringendsten brauchte, war der blockierte.

### Was diese Abnahme nicht beweist

**Den Wartezustand hat gegen Produktion niemand *gesehen*.** Er ist dort in den
Bytes nachgewiesen, 4 / 1 / 2 Tafeln, und das ist die einzige Form, in der er
gegen eine antwortende API überhaupt messbar ist: er lebt so lange, wie der
Lesezug dauert. Wie er *aussieht*, ist im Rig und in der Galerie gemessen, wo
`/dev/components` ihn neben seinen Geschwistern zeichnet — und die Galerie ist
in Produktion abgeschaltet.

**Die Zustände oberhalb von 1080 hat wieder niemand gegen Produktion gesehen**,
aus dem Grund, der seit U4 in jeder dieser Abschnitte steht: das Fenster hier
ist 1048 breit. Die volle Suite gegen die Seite zu ziehen wurde bewusst nicht
gemacht.

**Und die 14,9 s sind gemessen, nicht verstanden.**

### Verschoben

- Die Triage der Stufe H und aller offenen Issues läuft nach **U9**.
- Die vier restlichen Dependabot-PRs: #416, #417, #419, #420.
- Die offenen Punkte der Phase stehen im U7-Eintrag darunter, samt der Antwort
  mit null Einträgen, die weiter den Ausfall-Satz erreicht.

## U7 · 29.09.2026 — Laden vs. Fehler: acht Sätze über einen Ausfall, die in Produktion standen

Der Fund ist nicht, dass ein Zustand fehlte. Der Fund ist, dass die Seite ihn
**gemeldet hat**, und zwar den falschen. Gemessen am 28.09. gegen Produktion,
`v0.44.1`, mit antwortender API:

| Seite | Status · Bytes | Im Dokument |
|---|---|---|
| `/` | 200 · 154 622 B | **6×** „…did not answer this request" + 2× die Kalender-Variante — neben 44 Zeilen echter Antwortdaten |
| `/work` | 200 · 45 649 B | **2×** `workListDown` |
| `/work/timseil-dev` | 200 · 78 133 B | **2×** `EMPTY ON PURPOSE` — „diese fünf Kacheln füllen sich ab dem ersten Betriebstag", neben `80,05 %` Uptime |

Je zweimal, weil ein gestreamtes Dokument den Fallback **und** seinen Ersatz
trägt: einmal als Markup, einmal in der Flight-Nutzlast. Nach der Reparatur,
gegen den Dev-Stack von Null mit antwortender API: **0 · 0 · 0**, und
`fetching ` 12× auf `/`, 3× auf `/work`, 6× auf der Fallstudie.

Ursache: `body: T | null`, und `null` kam aus zwei Richtungen — vom
`<Suspense>`-Fallback und von einem `*Now()`, dessen Anfrage scheiterte.
`app/[lang]/work/[slug]/page.tsx` hat es selbst angekündigt: *„U7 separates the
two."* Entscheidung, Messungen und vier verworfene Alternativen in ADR 0082.

### Gefunden

- **Der Ladezustand lag seit G6 fertig im Repository und hat nie gerendert.**
  `components/state/LoadingLines.tsx`, `.st-wait` und `--st-lines` in
  `styles/state.css` („a wait holds the height the answer will need"), und in der
  Inventur steht `ContributionGraph` mit `loading (skeleton)` als **erstem** von
  vier Zuständen. Verbraucher außerhalb der Galerie: keiner, über elf
  Suspense-Grenzen und sechs Stufen. Ein Bauteil, das eine Galerie zeigt, gilt
  als gebaut — und niemand fragt, ob es irgendwo eingebaut ist.
- **Ein Kommentar kann eine Entscheidung zitieren, die so nie gefallen ist.**
  Jede `*Live`-Datei und beide Seiten berufen sich für „Fallback = Ruhezustand"
  auf **ADR 0044**. Im ADR steht der Satz nicht: 0044 beschreibt die Naht für
  `FooterMeta` — *eine* Komponente zeichnet jeden Zustand —, und daraus ist in
  sieben Dateien eine Regel über das *Aussehen* geworden. Die Naht war richtig
  und bleibt; ihre Folgerung hat sich unterwegs dazugeschrieben.
- **`grep -c` hat hier zu wenig gezählt, nicht zu viel.** Auf `/` gibt
  `grep -c "did not answer this request"` **1**, weil das Dokument eine Zeile
  ist; `grep -o … | wc -l` gibt 6. Der U5-Fund war eine Zahl, die zu hoch war
  (der Footer zählte mit) — dieser ist dieselbe Mechanik in die andere Richtung,
  und `-c` ist bei einer minifizierten Seite die falsche Zählung.
- **`incidentList` trennt `null` und `[]` seit H2b im eigenen Kopf, und
  `IncidentLog` hat beide in einen Zweig geschrieben.** `NO INCIDENTS IN THIS
  WINDOW` ist eine Behauptung über ein Fenster; drei Zustände haben sie geteilt,
  einer hatte eine Messung dahinter. Invariante 1, eine Ebene über den Zahlen.

### Verschoben

- **Eine Antwort mit null Einträgen sagt weiter „der Endpunkt hat nicht
  geantwortet".** `/work` und `/blog` haben für diesen Fall je einen eigenen Satz
  (`workListNone`, `blogNoEntriesReason`), die vier Regionen der Startseite
  nicht. Ohne kaputten Seed nicht erreichbar, und es kostet vier Sätze statt einer
  Verzweigung — also U7 bewusst nicht. Für die Triage nach U9.
- **`DegradedNotice` bleibt ohne Verbraucher**, jetzt mit Begründung in ADR 0082
  §Verworfene Alternativen statt als Lücke.
- **Die 129 px leeres Raster unter `.ops-live`** bleiben, wie im U6-Backlog
  notiert. Es ist ein Rahmen, keine Behauptung; U7 hat nur die Tafel darunter
  angefasst.
- **`FooterLead` trägt `LINKEDIN ↗ [SOON]` und `X ↗ [SOON]` in jeder Fußzeile.**
  K2 hat die Regel — „nur rendern, wenn eine URL existiert" — und besitzt die
  Fußzeile; U7 hat sie nicht vorweggenommen. Die übrigen `[SOON]` sind benannte
  Abwesenheiten mit einem Schuldner: Terminal-Rahmen (J1), Fehlerbudget auf der
  404 (Stufe M).
- **Stufe U hat in `docs/design/INDEX.md` keine Zeile.** U7 ist thematisch das
  `State Language`-Blatt (dort H13 · G6 · M2); gelesen wurde es nicht, weil die
  Regel des Index „fehlt deine Phase, such nicht weiter" heißt und STATE.05 in
  `lib/state/lines.ts`, `words.ts` und `state.css` transkribiert vorliegt. Wenn
  die Zuordnung für U-Phasen gelten soll, gehört sie in den Index.

### Idee

- **Zwei Schlüssel zurück an U8.** `csOpsDown` und `csMetricsDown`; U6 hatte
  fünfzehn erspart. Kein Problem, nur die Buchhaltung dazu.

## Wo wir stehen — 26.09.2026, U6 abgenommen: `v0.44.1`, zwei Merges an einem Tag, und ein Kriterium, das zu weit griff

`b400a17` läuft, **`v0.44.1`**. Die Phase hat zwei Merges gebraucht: #413 hat die
Prosa der Fallstudie entfernt, #414 hat `.01 PROBLEM` drei Stunden später
zurückgeholt. Der zweite war keine Nacharbeit an einem Fehler im Code, sondern an
einem Fehler im Kriterium — das ist der Fund der Stufe und steht unten.

| | #413 · U6 | #414 · U6a |
|---|---|---|
| Squash | `2de8c80` | `b400a17` |
| Merge | **12:45:48Z** | **14:15:02Z** |
| Version | `v0.43.0` → **`v0.44.0`** | → **`v0.44.1`** |
| `durationSec` | 1031, `result ok` | 1039, `result ok` |
| Wanduhr Merge → Deploy-Meldung | 1033 s | 1041 s |
| Zeuge | 1071 × 200 je Pfad | 1074 × 200 je Pfad |

Uhrzeiten mit `date -u` gelesen, jedes Mal. 12:45Z und 14:15Z liegen beide gut
neun Stunden vor dem Dokploy-Fenster.

### Der Zeuge hat beide Tausche von vorn gesehen

**#413:** 1071 Anfragen je Pfad, 1071 × 200 auf `/` und 1071 × 200 auf
`/api/health`, drei Sekunden ohne Stichprobe.
**#414:** Start **14:14:55Z**, sieben Sekunden vor dem Merge. 1074 Anfragen je
Pfad, 1074 × 200 auf beiden, fünf Sekunden ohne Stichprobe.

Keine 404, keine 502, keine abgerissene Verbindung, in keinem der beiden Läufe.
Für **#304** sind das die **dritte und vierte** bezeugte Beobachtung über die
volle Dauer, nach U4 und U5. Vier saubere Tausche sind keine Quote, aber sie sind
vier — und zum ersten Mal zwei am selben Tag, auf demselben Host, mit demselben
Ergebnis.

### Die Uhr, die keine zweite Uhr ist

Bei #414 stehen drei Zeitpunkte nebeneinander, und sie sagen drei verschiedene
Dinge:

| | |
|---|---|
| `ops.lastDeploy.at` | 14:32:23Z — **1041 s** nach dem Merge |
| `startedAt` des Prozesses, der jetzt antwortet | 14:32:35.645832365Z — **1054 s** nach dem Merge |
| Zeuge sieht „ein neuer Prozess antwortet" | ≈ 14:32:19Z — erschlossen aus Laufende minus 30 s Nachlauf |

**Der Prozess, der die Seite jetzt ausliefert, ist 12,6 s nach der
Deploy-Meldung gestartet.** Sechsmal `startedAt` abgefragt, im Abstand von zwei
Sekunden: immer derselbe Wert, also keine Zwillinge mehr im Spiel. Woher die
12,6 s kommen, ist hier **nicht** geklärt — `witness.sh` sagt über sich selbst,
dass ein Wechsel in `startedAt` beweist, dass ein neuer Prozess aufgetaucht ist,
und nicht, dass der alte weg ist. Das ist eine Messung mit einer offenen Frage
daran, keine Schlussfolgerung. Notiert, nicht erklärt.

### Gegen Produktion gemessen

| | |
|---|---|
| `/api/health` | `sha b400a17` · `version v0.44.1` · `status ok` · `ops.systemsLive 1` von `2` |
| Sektionen | `01 PROBLEM` · `02 BUILD` · `03 OPERATIONS` |
| `.01` | 3 Absätze, 5 Constraints |
| Spec-Rail | `STACK` · `YEAR` · `STATUS` · `SOURCE` — vier Zeilen, keine ROLE |
| Pipeline | 7 Stationen |
| Raster | **91 Zellen** — `nodata 56`, `ok 32`, `outage 3`, identisch zu `/api/systems/timseil-dev` |
| Kacheln | `80.05 %` über *35 of 91 days measured*, `218.5 ms`, `0.00 %`, `290 s`, `0` |
| Alte Rolle | `/` · `/work` · `/work/timseil-dev` · `/about` · `/blog` · `/contact` → **0**, in `main` **und** im ganzen Dokument |
| Schluss-`grep` (A11) | **4 Zeilen**, keine davon eine Rolle |

**Sektionshöhen Zeile für Zeile identisch zur lokalen Messung:** 515 / 334 /
242 + 337, bei `clientWidth 1048`, Inhaltsspalte 968, `.cs-prob` einspaltig,
Constraints `443.947px 443.947px`. Der einzige Unterschied zum lokalen Lauf ist
das Raster — 91 Zellen gegen 0, weil das e2e-Rig keine API hat.

`uptime90d 80,05 %` ist kein Befund: das Fenster trägt die Tage, an denen noch
nichts gemessen wurde, und die Kachel sagt daneben, wie viele es sind.

---

### Der Fund der Stufe: ein Kriterium kann richtig sein und trotzdem zu weit greifen

ADR 0081 §1 hat entschieden: *was ein System erzeugt oder eine Prüfung hält,
bleibt.* Das ist das richtige Kriterium **für eine Behauptung über das System**.
Der Anfrageweg und die Entscheidungstabelle sind zu Recht gefallen — sie
behaupten Nachprüfbares, und nichts hielt sie dagegen.

`.01 PROBLEM` behauptet nichts über das System. Es begründet, dass es das System
gibt. Darauf angewandt heißt „nichts hält es" nur, dass **kein System erzeugen
kann, warum jemand etwas gebaut hat** — wahr, und ohne Beweiskraft. Eine Seite,
deren ganzes Argument „jede Behauptung hat einen Beleg" lautet, schuldet dem
Leser den Satz, der das Argument ausspricht. Der Nachtrag zu ADR 0081 schärft es:

> Was eine Sache über das System behauptet, braucht einen Beleg. Was begründet,
> warum es das System gibt, braucht einen Autor.

**Und der unbequeme Teil.** Das Kriterium ist durch ein ADR gegangen, gegen 24
Dateien angewandt, durch `make check` und **2170** e2e-Tests gefahren, im Diff
gegengelesen, gemergt und gegen Produktion gemessen. Jede Stufe war grün. Keine
davon konnte melden, dass der Block fehlt — sie prüfen, ob die Seite tut, was
sie soll, nicht ob sie sagen sollte, was sie sagt.

Der Fund ist also nicht „ein Test hat gefehlt". **Die Abnahme hatte keinen
Leser.** Die einzige Prüfung, die das findet, ist jemand, der die Seite liest.

### Gefunden

- **Eine Messung nach einer Client-Navigation liest die verlassene Route.** Der
  erste Produktionslauf dieser Abnahme meldete alle Sektionshöhen als **0** und
  **121** Raster-Zellen. Beides war echt gemessen und beides war falsch: der Tab
  stand auf `/`, und die Fallstudie war noch mounted — zwei `<h1>` im Dokument,
  die alte Route versteckt statt entfernt. Das ist der Befund aus H6a und H12c,
  hier zum dritten Mal, diesmal gegen die eigene Abnahme. **Die Reparatur ist
  eine Zeile:** `location.href` in derselben Abfrage mitlesen, in der man misst.
- **`Makefile:1105` sagt, e2e laufe „not in the pipeline yet".**
  `.github/workflows/ci.yml:207` hat den Job seit H1, und
  `web/content/case-studies/timseil-dev.ts` führt die Stufe `E2E` mit
  `job: "e2e"` — von `lib/content/pipeline.test.ts` gegen genau diese
  Workflow-Datei gehalten. **Der Test hält den Job-Namen, nicht die Behauptung
  darüber, ob es den Job gibt.** Ein Kommentar kann neben einem Test veralten,
  der ihn fast prüft.
- **Zwei unabhängige Uhren waren bei #413 eine Sekunde auseinander** — Wanduhr
  1033 s gegen `durationSec` 1031 —, bei #414 dreizehn. Der Unterschied ist die
  Wahl des Endpunkts, nicht die Genauigkeit: die eine Zahl endet an der
  Deploy-Meldung, die andere am `startedAt` des überlebenden Prozesses.
- **Eine gemergte Zahl bewegt sich, wenn ein Kommentar sie zitiert.** Der erste
  Entwurf des neuen Absatz-Kommentars zitierte die alte Rollenformulierung
  wörtlich. Der Schluss-`grep` liest diese Datei und zählt **Zeilen** — die
  veröffentlichte Vier wäre eine Fünf geworden und hätte ausgesehen, als hätte
  die Phase etwas übersehen.

### Was diese Abnahme nicht beweist

**Die Zustände oberhalb von 1080 hat niemand gegen Produktion gesehen.** Das
Fenster hier ist 1048 breit und der Tiling-WM gibt es nicht her; die 380er-Rail
bei 1440 ist lokal durch das Blatt-Orakel belegt (`problem-rail-width`) und
gegen Produktion **nicht**. Die volle Suite gegen die Seite zu ziehen wurde
bewusst nicht gemacht — mehrere hundert Anfragen gegen einen Host mit einem
Bouncer davor ist eine Vier-Stunden-Sperre als Preis für eine Zahl, die das Rig
schon liefert.

### Verschoben

- Die Triage der Stufe H und aller offenen Issues läuft nach **U9**, nicht
  vorher. #297, #292 und #294 lösen sich durch U6 auf und sind notiert, nicht
  geschlossen.
- Die 12,6 s zwischen Deploy-Meldung und `startedAt` — offen, siehe oben.
- Der Makefile-Kommentar — Reparatur ist eine Zeile, gehört in die Triage.

---

## Wo wir stehen — 25.09.2026, U5 abgenommen: `v0.43.0`, der zweite saubere Tausch in Folge, und ein `grep`, der zu weit griff

`8b02a61` läuft, **`v0.43.0`**. Merge **21:32:30Z**, neuer Prozess ab
**21:50:07.775Z**. Wanduhr vom Merge bis zum neuen Prozess: **1057 s**; die
Pipeline meldet `durationSec 1068`, `result ok`. Uhrzeit mit `date -u` gelesen —
21:32Z liegt gut zwei Stunden vor dem Dokploy-Fenster.

Der `feat(web):`-Titel hat getan, was er soll: `v0.42.0` → **`v0.43.0`**, Minor,
mit `(#411)` im Subject.

### Der Zeuge hat den zweiten vollständigen Tausch gesehen, und wieder nichts

**1103 Anfragen je Pfad, 1103 × 200 auf `/` und 1103 × 200 auf `/api/health`.**
Keine 404, keine 502, keine abgerissene Verbindung. Zehn der 1103 Sekunden
tragen keine Stichprobe — Sekunden, in denen eine Anfrage länger als eine
Sekunde brauchte, nicht Sekunden ohne Antwort.

Das ist die **zweite** Beobachtung über die volle Dauer, nach U4. Für #304 heißt
das weiterhin wenig und etwas mehr als vorher: zwei saubere Läufe sind keine
Quote, aber sie sind zwei. Der Tausch war diesmal deutlich kürzer — 1057 s
gegen 1633 s bei U4 —, was denselben Vorbehalt trägt wie jede Einzelmessung
hier: es ist eine Beobachtung, keine Verbesserung, die jemand herbeigeführt hat.

### Gegen Produktion gemessen

| | |
|---|---|
| `/api/health` | `sha 8b02a61` · `version v0.43.0` · `status ok` · `ops.systemsLive 1` von `2` |
| `[SOON]` im `main` von `/about` | **null** — das Kriterium der Phase |
| Stationen | `Homelab` · `Helpdesk` · `First website` · `Own VPS` · `Talos lab` · `Bare-metal cluster` |
| Belegzellen | `02 timseil.dev` **mit** `<a>`, `01 talos-prod` **ohne** |
| Hero | `Self-taught, from the lab up` · `It started with a hypervisor at home` |
| Alte Rolle | `grep -ci backend` auf `/about`: **0** |
| Prüfbreiten | zehn gemessen, **Zeile für Zeile identisch** zur lokalen Messung |

**Die Rail bedient sich, und zwar auch ohne JavaScript.** Mit Skripten:
Ruhelage `Bare-metal cluster` → `ArrowLeft` `Talos lab` → `ArrowLeft` `Own VPS`
→ `ArrowRight` `Talos lab`; von Station 01 aus läuft `ArrowLeft` auf `NOW` um.
Ohne Skripte, im selben Lauf: Ruhelage `Bare-metal cluster`, Klick auf 05
`Talos lab`, `ArrowLeft` `Own VPS`. Das ist die Zusicherung aus ADR 0066, zum
ersten Mal gegen Produktion gefahren statt gegen das Rig.

### Der Fund der Abnahme: `grep -c` auf dem ganzen Dokument zählt den Footer mit

Die erste Abfrage meldete `[SOON]` **einmal** auf `/about` und sah damit aus wie
ein gerissenes Kriterium. Sie war zu breit gegriffen: `grep -c` zählt **Zeilen**,
das gerenderte HTML ist praktisch eine einzige, und die Fundstelle lag nicht in
der Rail, sondern im Footer — `LINKEDIN ↗ [SOON]` und `X ↗ [SOON]`, auf jeder
Seite dieser Site.

Nachgezählt im `main`, wo das Kriterium hingehört: **null**. Im ganzen Dokument
sind es **vier** — zwei gerendert im Footer, zwei ihre Kopien in der
RSC-Nutzlast. Sie gehören K2: *„LinkedIn/X-Zeile nur rendern, wenn eine URL
existiert."*

**Die Lehre ist nicht „grep ist ungenau", sondern dass die Abnahme denselben
Ausschnitt messen muss wie die Zusicherung.** `e2e/about.spec.ts` zählt seit U5
im `main` und war grün; die Abnahme zählte im Dokument und war rot. Zwei Zahlen
über zwei verschiedene Flächen, und die falsche stand fast in diesem Eintrag.
Dieselbe Form wie die `null` aus dem falschen Pfad in U1, U2 und U4 — nur
diesmal am Ausschnitt statt am Schlüssel.

### Was diese Abnahme nicht beweist

**Die p95 misst wieder den Tausch.** `p95Ms 83,9` bei `measuredAt
21:50:33.707Z` — 26 Sekunden nach dem Start des neuen Prozesses. Über die
Antwortzeiten im Normalbetrieb sagt sie nichts, genau wie bei U4.

**`uptime90d 85,68 %` ist kein Befund.** Das Fenster trägt die Tage, an denen
noch nichts gemessen wurde; Invariante 6 zählt einen Tag ohne Messung als
`nodata` und nicht als Ausfall.

---

## U6a · 26.09.2026 — `.01 PROBLEM` kommt zurück, drei Stunden nach dem Merge

**Tim hat den Block zurückgefordert, und er hatte recht.** Die drei Absätze und
die fünf Constraints stehen wieder auf `/work/timseil-dev`, als `.01`; BUILD und
OPERATIONS rücken auf `.02` und `.03`. Die übrigen Streichungen von U6 bleiben.

### Der Fehler war nicht die Regel, sondern ihre Reichweite

ADR 0081 §1 sagt: *„was ein System erzeugt oder eine Prüfung hält, bleibt."* Das
ist richtig **für eine Behauptung über das System** — eine Zahl, eine
Versionsangabe, ein Job-Name, eine Station im Anfrageweg. Der Anfrageweg und die
Entscheidungstabelle sind zu Recht gefallen: sie behaupten Nachprüfbares, und
nichts hielt sie dagegen.

`.01 PROBLEM` behauptet nichts über das System. Es begründet, dass es das System
gibt:

> „A portfolio that only shows screenshots asks the reader to take the
> engineering on trust."

Auf so einen Satz ist das Kriterium nicht anwendbar. Es anzuwenden hieß, ihn mit
„nichts hält ihn" zu erledigen — wahr, und ohne Beweiskraft. **Kein System kann
erzeugen, warum jemand etwas gebaut hat.** Eine Seite, deren ganzes Argument
„jede Behauptung hat einen Beleg" lautet, schuldet dem Leser den Satz, der das
Argument ausspricht. Ohne ihn ist die Fallstudie eine Messtafel ohne Anlass.

Die geschärfte Fassung steht im Nachtrag zu ADR 0081:

> Was eine Sache über das System behauptet, braucht einen Beleg. Was begründet,
> warum es das System gibt, braucht einen Autor.

### Was das über den Prozess sagt, und es ist unbequem

Das Kriterium wurde entschieden, in ein ADR geschrieben, gegen 24 Dateien
angewandt, durch `make check` und **2170** e2e-Tests gefahren, von mir selbst im
Diff gegengelesen, gemergt und gegen Produktion gemessen. Jede dieser Stufen war
grün. **Keine davon konnte melden, dass der Block fehlt**, weil sie alle prüfen,
ob die Seite tut, was sie soll — nicht, ob sie sagen sollte, was sie sagt.

Der Fund ist also nicht „ein Test hat gefehlt". Es ist: **die Abnahme dieser
Phase hatte keinen Leser.** Die Zahlen stimmten alle, und trotzdem war eine
Seite entstanden, die ihre eigene Begründung nicht mehr trägt. Die einzige
Prüfung, die das findet, ist jemand, der die Seite liest.

### Die Constraints hatten sogar einen Verbraucher, und §1 hat ihn übersehen

Kapitel 3 des Build-Plans lehnt WebGL ab, indem es *„bricht Constraint 04
deiner eigenen Fallstudie"* zurückzitiert. Ein nummerierter Satz, aus dem ein
anderes Dokument argumentiert, ist das Nächste an einer **gehaltenen** Aussage,
was diese Datei zu bieten hat — die Fundstelle stand im alten Dateikommentar
(*„load-bearing text, not decoration"*) und wurde beim Löschen mitgelöscht statt
gelesen.

### Gefunden

- **Ein Kommentar über eine Zeile kann die Zahl bewegen, die über sie berichtet
  wird.** Der erste Entwurf des neuen Absatz-Kommentars zitierte die alte
  Formulierung wörtlich. Der Schluss-grep aus A11 liest `timseil-dev.ts` und
  zählt **Zeilen**: die veröffentlichte Vier wäre eine Fünf geworden, und
  sie hätte ausgesehen, als hätte U6 etwas übersehen. Der Kommentar sagt jetzt,
  warum er das Zitat weglässt.
- **Eine zweite Zusicherung derselben Sache wird zur Falle, sobald sich die
  Seite ändert.** `case-study.spec.ts` verbot neben `/\bbackend\b/i` auch
  `/\bROLE\b/` — eine zweite Schreibweise des Tests „die Spec-Rail hat vier
  Zeilen". Mit `.01 PROBLEM` steht „For a DevOps role" auf der Seite, und
  **allein das fehlende `i`-Flag** hielt den Test grün. Eine Wache, die wegen
  eines Flags besteht, auf das sich niemand berufen wollte, ist schlechter als
  keine. Entfernt; die Rail wird dort geprüft, wo die Rail geprüft wird.
- **Der Orakel-Filter kann in die andere Richtung falsch werden.** `CUT_IN_U6`
  ging von 22 auf 14: acht Einträge messen `.01` und messen wieder etwas. Ein
  Filter, der einen Eintrag stummschaltet, den die Seite **zeichnet**, ist
  derselbe Defekt wie ein geschrumpftes Orakel, eine Ebene tiefer — beide enden
  als Lauf, der weniger zusichert und nichts darüber sagt. Der Lauf erklärt
  jetzt **36** statt 28 Einträge.
- **Die zwei Sweep-Proben kommen zurück, und der Grund ist derselbe wie beim
  Löschen.** `.cs-prob` und `.cs-constraints` zeichnen wieder, also ist ihre
  Abwesenheit in `PROBES` jetzt die Lücke, die sie vorher geschlossen hat. Alle
  vier Kanten haben die ganze Zeit gehalten; `SWITCHES` hat sich nie bewegt.

### Nicht gemacht

- **Kein `.cs-arch`.** Die 420er-Rail bleibt gelöscht — die Build-Phasen kommen
  nicht zurück, und ein Paar ohne Zeichner ist die Behauptung, dass es etwas
  gibt.
- **Keine Issue-Triage.** Unverändert nach U9.

---

## U6 · 26.09.2026 — Case Study: die Prosa fällt, und zwei Blöcke bleiben, die der Plan nicht aufzählt

Die Fallstudie hatte 409 Zeilen Inhalt, achtzehn Felder, fünf Sektionen und
neunzehn Bauteile. Sie hat jetzt 144 Zeilen, neun Felder, zwei Sektionen und
zwölf Bauteile. Was weg ist, war ein Argument über Tims Arbeit, geschrieben von
Claude Code. Was bleibt, erzeugt ein System oder hält ein Test.

`1816` gelöschte Zeilen gegen `507` neue, verteilt auf 24 Dateien plus ADR 0081
und eine umbenannte Spec.

### Das Kriterium stand seit H2b in einem Testkopf

`web/lib/content/pipeline.test.ts:4-13`, über sich selbst geschrieben:

> „Everything else in content/case-studies is an argument — it is right or wrong
> the way a sentence is, and a test cannot tell. The pipeline row is different:
> it is a list of NAMES that exist somewhere else."

Der Satz war als Begründung für einen Test gedacht und ist die Definition, die
die Phase gebraucht hat. **Ein Kriterium, das schon im Baum liegt, muss man nicht
erfinden — man muss es finden.** Der Weg dorthin war, vor dem Löschen zu fragen,
was eigentlich einen Block hält, und die Antwort stand in der Datei, die ihn
hält.

### Der Fund der Phase: die zwei neuen Tests waren zuerst falsch, und der Browser hat es gezeigt

Beide Zusicherungen dieser Phase sind grün durch **2170** e2e-Tests gelaufen —
und beide waren trotzdem falsch geschrieben. Gesehen hat das erst ein
Handaufruf gegen den lokalen Produktionsserver, nicht das Rig.

1. **`.spec .spec-key` gab acht Schlüssel statt vier.** React streamt eine
   Region in `<div hidden id="S:3">` ans Ende von `<body>` und schiebt sie per
   Inline-Skript an ihren Platz. Bis das läuft, steht **jede** gestreamte Region
   zweimal im Dokument. `settled()` macht das Rennen unwahrscheinlich, nicht
   unmöglich — der Handaufruf hat es getroffen. Die Reparatur ist dieselbe wie
   bei U5: **auf `main` einschränken.** Zweimal in zwei Phasen war „über das
   ganze Dokument gezählt" die Ursache.
2. **`<template id="B:5">` steht zwischen Pipeline und Raster.** React setzt
   eins pro Suspense-Grenze, sieben auf dieser Seite, alle mit Höhe 0. Der Test
   „keine Sektion ist ein Kopf ohne Rumpf" hätte es als leeren Block gezählt und
   wäre über das Framework rot geworden statt über die Seite. Ein `<template>`
   ist ein Marker und kein Rahmen; es wird jetzt ausgenommen.

**Beides hätte ein grüner Lauf nie gemeldet.** Der Unterschied war, die Seite
im Browser aufzumachen und die Zahlen selbst zu lesen, statt dem Lauf zu
glauben.

### Das Orakel wird gefiltert, nicht geschrumpft

22 der 50 Einträge in `case-study.gen.json` messen Bauteile, die es nicht mehr
gibt. Der erste Entwurf wollte sie aus `tools/gen-sheet-oracle.mjs` streichen —
das hätte `minimumEntries` von **39 auf 28** gedrückt, und `e2e/sheet.ts` sagt
über genau diese Schwelle: *„it never moves down without someone saying why"*,
dazu `drawnWidths`, damit *„a shrinking oracle is a failure rather than a
quieter run"*. Eine fallende Schwelle ist die Form, in der eine Messung
verschwindet, ohne dass es jemand merkt.

**U2 hatte den richtigen Haken schon gebaut**: `applies`, für die zehn
`home-log-*`-Einträge. Die 22 stehen jetzt als `Set` in
`case-study.sheet.spec.ts`, das Orakel ist unberührt, die Schwelle steht bei 39,
und `make check` meldet keine Codegen-Drift, weil kein Generat angefasst wurde.
Der Lauf erklärt **29** statt 51 Tests (28 Einträge plus den Wächter), alle drei
gezeichneten Breiten bleiben besetzt: 1440: 18, 1024: 5, 390: 5.

**Die Falle daneben:** `applies` wird in `runSheetOracle` **synchron** in der
ersten Zeile aufgerufen. Ein `const` unter dem Aufruf steht dann noch in seiner
temporalen Totzone, und die Datei fällt beim Einsammeln mit einem
`ReferenceError` aus — nicht ein Test wird rot, sondern alle. `home.sheet.spec.ts`
ist dem nie begegnet, weil `HAS_LOG` importiert ist.

### Gefunden

- **Kein Schalter verliert alle seine Beweger.** `layout.sweep.spec.ts` verliert
  zwei von zehn Proben (`.cs-prob`, `.cs-constraints`). Nachgerechnet: 1080
  behält `.cs-spec`, `.spec-body` und die Rail, 900 den Header, 720
  `.spec-body` und den Display-Schritt, 560 die Kacheln. `SWITCHES` bleibt
  `[1080, 900, 720, 560]`. **Hätte ein Schalter seinen letzten Beweger
  verloren, hätte ihn nichts rot gemeldet** — `sweep.ts` gibt für ein fehlendes
  Element an jeder Breite `"absent"` zurück, also überall dasselbe, also keine
  Kante. Das ist wörtlich die Drift, gegen die `SWITCH_MOVES` geschrieben wurde.
- **`.cs-panel` verliert alle vier Zeichner auf einmal.** Die Platte war von
  `Constraints`, `BuildPhases`, `NextSystem` und `Result` gezeichnet — alle vier
  fallen. Keine Prüfregel findet eine CSS-Klasse ohne Zeichner; das war
  Handarbeit, und #292 ist der Beleg, dass so etwas sonst liegen bleibt.
- **`en.ts` bereinigt sich selbst, `case.css` nicht.** `Messages` ist
  `Record<keyof typeof en, string>`, also ist ein übrig gebliebener
  Wörterbuch-Verbraucher ein Typfehler — `tsc` hat die Arbeitsliste geschrieben.
  Für die 419 gelöschten Zeilen `case.css` und 142 `layout.css` gibt es nichts
  Vergleichbares.
- **Der Build-Plan markiert erledigte Phasen überhaupt nicht.** U1 bis U5 stehen
  unverändert im Futur. Eine Markierung für U6 zu erfinden hätte eine Konvention
  eingeführt, die es nicht gibt; stattdessen steht dort jetzt der Verweis auf
  ADR 0081 und die Abweichung, die er trägt.
- **Die Schluss-Prämisse aus A11 war falsch, und nicht wegen U6.** Der Plan
  erwartet nach dieser Phase „genau die neun Zeilen" aus seiner Bleibt-Tabelle.
  Die Tabelle zählt sieben Dateien auf, die im `grep`-Umfang gar nicht
  vorkommen, und eine ihrer Zeilen (`web/lib/state/words.ts:50`) trägt das Wort
  seit U1 nicht mehr. Gemessen: vorher **6**, nachher **4**, keine davon eine
  Rolle. Korrigiert in ADR 0081 §7.
- **Der Compose-Block passt jetzt in eine Zeile.** Die längste generierte Zeile
  ist die `image:`-Zeile mit 125 Zeichen; in der 680px-Spalte von `.cs-arch`
  brach sie um, in der 1160px-Inhaltsspalte nicht mehr. Kein Eingriff — eine
  Folge davon, dass die 420er-Rail weg ist.

### Verschoben

- **Ohne API zeichnet `.ops-grid` 129 px Nichts.** Null Zellen, eine Bildunterschrift
  `OPERATION · — NO DATA`, und darunter eine leere Fläche bis zum Incident-Log.
  Gegen Produktion trägt das Raster 91 Zellen, also ist es kein Befund über
  diese Phase — `OpsGrid` und `OpsSection` stehen nicht im Diff. Es ist der
  Zustand, den **U7** trennen soll: ein Ladezustand ist kein Fehler, und
  „keine Daten" ist keins von beidem. Die neue „keine leeren Rahmen"-Zusicherung
  fängt es bewusst **nicht**: sie misst die Rahmen, die U6 hätte brechen können,
  und ein ehrliches „— NO DATA" ist kein gebrochener Rahmen.
- **Die zwei Divergenz-Klassen `path-stacks` (= #294) und `one-copy-set` haben
  nach U6 keinen Eintrag mehr, der sie in Anspruch nimmt.** Sie bleiben stehen:
  `divergenceReasons` ist ein **globaler** Block, der in alle zehn Orakel
  geschrieben wird, und eine gelöschte Klasse zieht neun fremde Seiten in den
  Diff. `build()` prüft ohnehin nur die Richtung „Divergenz ohne Begründung",
  nie die Gegenrichtung. Vorgemerkt für die Triage nach U9.
- **#297 löst sich auf.** „Rot steht zweimal auf der Case Study" war die
  Hero-Zeile gegen die erste Ausfallzelle. Mit `alert` ist die Hero-Zeile weg,
  **bevor** die erste Kerbe kommt; `--alert` steht auf dieser Seite nur noch auf
  der Ausfallzelle, ihrer Legende und der Incident-Kennung.
- **#294 löst sich auf** — der Anfrageweg fällt mit `RequestPath`.
- **#292 ist erledigt** — `.decision-table { grid-template-columns: 1fr }` fällt
  mit der `<table>`, die sie nie erreicht hat.
- **#293 bleibt offen und schrumpft** — `mobile-lanes-columns` war ein Träger und
  fällt aus dem erklärten Satz; `en.ts:194-198` bleibt der lebende Träger.
- **#284 bleibt, und U6 ist sein zweiter Beleg.** `updatedAt` musste zum zweiten
  Mal von Hand bewegt werden (`2026-08-31` → `2026-09-26`), weil eine Regel im
  Kopf der Datei es verlangt und nichts sie prüft.
- Keine Issue-Triage. Stufe U läuft; aufgeräumt wird nach U9.

### Idee

- **`year: "2026 — ongoing"` ist der zweite handgetippte Zeitwert der Seite**,
  gleiche Klasse wie #284, nur ohne Verbraucher, der ihn falsch anzeigen könnte.
  Kein Vorfall, keine Regel — nur notiert.
- **`hosting: "self-hosted"` wird beim Cutover mehrdeutig.** Gehört zu U9.

### Fünfzehn Schlüssel weniger für U8

`csRole` · `csProblem` · `csConstraints` · `csArchitecture` · `csSideLanes` ·
`csDecisions` · `csDecision` · `csAlternative` · `csWhyThisOne` · `csPhases` ·
`csResult` · `csObservability` · `csWhatHolds` · `csWhatIdChange` ·
`csNextSystem`.

`de.ts` und `fr.ts` sind leere `Partial<Messages>`, und `isComplete()` iteriert
`Object.keys(en)`. Fünfzehn Überschriften, die niemand mehr zeichnet, sind
fünfzehn Übersetzungen, die U8 nicht schreiben und niemand prüfen muss.

---

## U5 · 25.09.2026 — Trajectory: die Rail hat den Hero widerlegt

Die Rail zeichnet den Weg vom Homelab zum Cluster. Sechs Stationen, keine
Jahreszahlen, jede mit einem Absatz — und damit steht auf `/about` kein `[SOON]`
mehr. Mechanik unberührt: es bleibt die Radiogruppe aus ADR 0066, null Byte
JavaScript. Reine `web/`-Phase. Entschieden in ADR 0080.

### Der stärkste Fund: `aboutLede` stand seit U4 falsch, und die Rail hat es gezeigt

Jeder Entwurf dieser Phase hatte den Service Desk als Station `01` — die
Reihenfolge, die ein Lebenslauf nahelegt: erst die Stelle, dann das Hobby. Sie
ist falsch herum. Der Hypervisor zu Hause stand am Anfang und ist der Grund,
warum der Service Desk stattgefunden hat.

**Der Fund ist nicht die Reihenfolge, sondern wo sie stand.** `aboutLede` sagte
seit U4:

> „I came **from the helpdesk** and learned the rest by building: **a VPS, a
> Proxmox homelab**, and now a Kubernetes cluster on bare metal."

Zweimal falsch, im Hero derselben Seite, zwei Bildschirmhöhen über der Rail. Die
Zeile ist in U4 entstanden, gelesen und freigegeben worden, und sie ist
niemandem aufgefallen — weil nichts danebenstand, das ihr widersprechen konnte.
Genau das ist die Rail jetzt: die ausführlichste von drei Flächen, die dieselbe
Reihenfolge behaupten. Die erste Fläche, die eine Prosa-Zeile widerlegt hat,
seit es Prosa auf dieser Seite gibt.

Mitgezogen sind `aboutLede` und `OPERATOR · ROUTE`. Die ROUTE-Zeile wollte
zuerst ein drittes Glied — `Homelab → helpdesk → self-taught` —, und die Messung
hat es abgewiesen: bei 390 zwei Zeilen, als einzige der sieben Kartenzeilen und
ausgerechnet die in Signalfarbe. Sie heißt jetzt `Self-taught, from the lab up`
und ist an allen zehn gemessenen Breiten einzeilig. Der bessere Grund ist aber
nicht die Zeilenzahl: eine Karte, die die Stationen aufzählt, ist eine zweite,
kürzere Fassung der Rail eine Sektion darunter, und genau so fängt das an, was
diese Phase an `aboutLede` gefunden hat.

`homeBio` auf `/` bleibt: eine Aussage über den beruflichen Weg, auf einer
anderen Seite, ohne Rail daneben.

### Der dritte Fund: der Überlauf-Test sieht fünf von sechs Panels nicht

`about.spec.ts` prüft `scrollWidth <= clientWidth` an jeder Breite. Fünf der
sechs Trajectory-Panels stehen auf `display: none`, und eine verborgene Box
trägt nichts zu `scrollWidth` bei — der Test misst also immer nur das offene
Panel. Ein `.tag` ist `white-space: nowrap`; eines, das zu breit für seine
Spalte ist, wäre in fünf von sechs Stationen unsichtbar geblieben, bis jemand
die falsche anklickt.

Von Hand nachgemessen: jede Station einzeln geöffnet, zehn Breiten, das
breiteste Tag jeder Station mindestens 1 px schmaler als seine Reihe. **Keine
neue Prüfregel** — ein Vorfall ist es nicht, nur eine Lücke, die benannt gehört.
Wer sie schließen will, hat mit dieser Zeile den Auslöser, den „Maß halten"
verlangt, sobald sie einmal zuschlägt.

**Was das über die Prüfungen sagt:** eine Reihenfolge steht an drei Stellen und
nichts hält sie gegeneinander. Ein Test darüber wäre ein Test über Prosa, und
den gibt es hier nicht. Die Kopplung ist, dass alle drei auf einer Seite stehen —
mehr ist es nicht, und es hat diesmal gereicht.

### Der zweite Fund: ein Gate, das seit H7b nur zufällig dieselbe Antwort gab

`app/dev/components/page.tsx` setzte die Belegzeile der Galerie mit
`` `/work/${station.shipped.slug}` `` **von Hand** zusammen, während die Seite
`caseStudyFor` fragt. Zwei Ausdrücke für eine Frage, und sie stimmten überein,
solange jedes ausgelieferte System eine Seite hatte — was bis U5 der Fall war,
weil genau eine Station etwas auslieferte und genau eine Case Study existierte.

`01 talos-prod` löst das auf: seit U3 ist der Cluster System `01`, und ADR 0079
§2 gibt ihm keine Case Study. Die Seite hätte die Zeile als Text gezeichnet, die
Galerie als **Link auf eine 404** — in der Fläche, deren einzige Aufgabe es ist,
Zustände zu zeigen, die die Seite auch erzeugt. Der Kommentar daneben behauptete
dabei wörtlich das Gegenteil: *„THE GALLERY GATES THE LINK THE WAY THE PAGE
DOES."*

Die Form ist bekannt und steht in diesem Notizblock schon zweimal: ein Kommentar
beschreibt eine Absicht, der Code daneben erfüllt sie durch Zufall, und der
Zufall hält, bis sich die Daten bewegen. Die Galerie stellt jetzt dieselbe Frage
wie die Seite — ein Ausdruck, nicht zwei.

### Und eine Frage, die U8 beantworten muss

Die sechs Stationsabsätze liegen in `lib/about/trajectory.ts` und nicht im
Wörterbuch. Das ist die Anordnung, die `/about` ohnehin hat: `PRINCIPLES` und
`STACK` stehen seit H7a als englische Sätze in `lib/about/content.ts`, nicht in
`messages/en.ts`. Es macht aber eine Frage fällig, die bisher niemand gestellt
hat, weil die Fläche klein war — **was `/de` mit der Prosa der About-Seite tut.**
U8s Kriterium lautet „`/de` zeigt keinen englischen Block mehr", und `isComplete`
kann dabei wahr sein, während drei Tabellen englisch bleiben. Die Antwort ist
für alle drei dieselbe und nicht speziell für die Rail.

### Nicht gemacht

- **Keine Issue-Triage.** Stufe U läuft; aufgeräumt wird nach U9.
- **Kein Blatt angefasst.** Die Abweichung von `docs/design/` ist in Stufe U
  gewollt und im Code begründet (ADR 0079).

---

## Wo wir stehen — 25.09.2026, U4 abgenommen: `v0.42.0`, ein Tausch ohne eine einzige Nicht-200, und eine Null, die diesmal vorher auffiel

`db787fe` läuft, **`v0.42.0`**. Merge **17:47:45Z**, neuer Prozess ab
**18:14:57.764Z**. Wanduhr vom Merge bis zum neuen Prozess: **1633 s**; die
Pipeline meldet `durationSec 1614`, `result ok`. Uhrzeit mit `date -u` gelesen —
17:47Z liegt sechs Stunden vor dem Dokploy-Fenster.

Der `feat(web):`-Titel hat getan, was er soll: `v0.41.0` → **`v0.42.0`**, Minor,
mit `(#408)` im Subject.

### Der Zeuge stand davor, und er hat nichts gesehen — das ist der Punkt

Zum ersten Mal seit H13a lief `witness.sh --until-restart` über einen
vollständigen Tausch. **1667 Anfragen je Pfad, 1667 × 200 auf `/` und 1667 × 200
auf `/api/health`.** Keine 404, keine 502, keine abgerissene Verbindung. Neun
Sekunden der 1667 tragen keine Stichprobe — das sind die Sekunden, in denen eine
Anfrage länger als eine Sekunde brauchte, nicht Sekunden ohne Antwort.

**Das ist der Datenpunkt, den U3 nicht liefern konnte.** Die U3-Abnahme hat
ausdrücklich festgehalten, dass sie für #304 nichts beiträgt, „damit die
U4-Abnahme nicht auf eine Serie zurückgreift, die eine Lücke hat". Die Lücke ist
jetzt geschlossen, und zwar mit einem sauberen Tausch. Das ist **eine**
Beobachtung, keine Quote: #304 sagt selbst, dass zwei Stichproben nicht sagen
können, wie oft es passiert. Drei können es auch nicht — aber sie sind mehr als
zwei, und diese eine ist die erste, die über die volle Dauer misst.

### Gegen Produktion gemessen

| | |
|---|---|
| `/api/health` | `sha db787fe` · `version v0.42.0` · `status ok` · `ops.systemsLive 1` von `2` |
| `/about` OPERATOR | 7 Zeilen: `Junior DevOps` · `Kubernetes · GitOps` · `Helpdesk → self-taught` · **`TOOLING · Claude Code`** |
| `/about` WHAT I RUN | 6 Kacheln, 12 Namen, `TALOS-PROD · BARE METAL` |
| Marker | `SYS.05.01 · SYS.05.02 · SYS.05.03` — kein `SYS.05.04` |
| Rolle auf `/about` | `grep -i backend` auf dem gerenderten `main`: **kein Treffer** |
| `[SOON]` auf `/about` | **genau eins**, im offenen Trajectory-Panel |
| `READ THE CASE STUDY` | weg |
| `homeBio` auf `/` | steht, und `/` trägt das Wort `backend` **nullmal** |

**Die Rail klickt, in beide Richtungen und per Tastatur:** Ruhelage
`Platform work` → Klick auf 03 `First service in public` → `ArrowRight`
`Go, and the container habit` → Klick auf NOW zurück auf `Platform work`.
ADR 0066 unberührt.

**Die sieben Prüfbreiten sind Zahl für Zahl identisch zur lokalen Messung.**
Kachelraster drei Spuren bei 1440 · 1081 · 1079 · 1024, zwei bei 899 · 719 · 390;
`scrollWidth == clientWidth` an allen sieben; kein Abschnittstitel zweizeilig.
Der schmalste Textkasten misst **121 px** gegen die **91 px**, die
`CloudNativePG` braucht. Kein Unterschied zwischen Dev-Stack und Produktion.

### Die Null kam zum dritten Mal vom falschen Pfad — und fiel diesmal vorher auf

`.systemsLive` auf der obersten Ebene gibt es nicht; die Antwort trägt dort nur
`generatedAt`, `ops`, `sha`, `startedAt`, `status`, `version`. `systemsLive`
liegt unter `ops`, zusammen mit `p95Ms`, `uptime90d` und `lastDeploy`.

Derselbe Fehler wie in der U1- und der U2-Abnahme, dieselbe Form. Der
Unterschied ist, dass `jq -c 'keys'` diesmal **vor** der Behauptung lief, wie es
die U2-Abnahme aufgeschrieben hat: *vor der Behauptung die Form der Antwort
lesen, nicht den Pfad raten.* Die Lehre hat gehalten. Eine Zeile `keys` hat sie
eingelöst.

### Was diese Abnahme nicht beweist

**Die p95 misst wieder den Tausch.** `p95Ms 86,1` bei `measuredAt
18:14:57.773Z` — dieselbe Sekunde, in der der neue Prozess startete. Über die
Seite im Ruhezustand sagt die Zahl nichts. Dritte Abnahme in Folge mit derselben
Einschränkung.

`uptime90d 85,6 %` ist die Sondenreihe und älter als diese Phase.

**Und der Tag hat zwei Deploys mehr gekostet, als die Phase brauchte.** #407 war
auf einen Messfehler gebaut, #409 hat ihn zurückgenommen; der Eintrag darunter
sagt, wie. `a2684275` trägt die Co-Author-Zeile seitdem doppelt und bleibt so
stehen. Der U4-Squash trägt sie **genau einmal** — die wiederhergestellte Regel
ist damit an ihrem ersten Feature-Merge geprüft und hat gehalten.

---

## Zwischendurch — 25.09.2026: sechs Nullen, die aus dem `grep` kamen und nicht aus `main`

Die U2-Abnahme hat gemeldet, dass kein U-Squash die `Co-Authored-By`-Zeile
trägt. Darauf ist eine Änderung an `CLAUDE.md`, ein Nachtrag in ADR 0079 und
der PR #407 gebaut worden. Die Meldung war falsch, und der Nachweis, der sie
bestätigen sollte, hat denselben Fehler ein zweites Mal gemacht.

### Der Fehler war die Suche, nicht die Regel

Gezählt wurde mit `grep -c '^Co-Authored-By:'`. GitHub hängt den Trailer aus den
Branch-Commits an den Squash und **normalisiert ihn dabei klein**:

```
Co-authored-by: Claude Code <noreply@anthropic.com>
```

Verankert und case-sensitiv gesucht ergibt das auf jedem einzelnen Squash null.
Sechs Nullen hintereinander sehen nicht aus wie ein kaputtes Muster, sondern wie
ein Befund — das ist der ganze Mechanismus. Case-insensitiv gezählt tragen
`c042823`, `5ab4592`, `1713c1e`, `5c26356`, `518eb99` und `a310ac1` die Zeile
alle sechs.

**Der Gegenbeleg lag im Repository und ist überlesen worden.** Der Body von
`1713c1e` sagt wörtlich, der Squash habe „the single `Co-Authored-By` line"
getragen. Ein Eintrag, der einem anderen Eintrag derselben Datei widerspricht,
ist ein Anlass zum Nachlesen und nicht zum Weiterzählen.

### Was nicht falsch war, und warum es trotzdem nicht reichte

`squash_merge_commit_title: PR_TITLE` und `squash_merge_commit_message: PR_BODY`
stimmen; die Einstellung ist gemessen. Der Fehlschluss war, daraus zu folgern,
der Squash trage **nur** den Body. Er trägt den Body **und** die
Co-Author-Zeilen der Commits, die er ersetzt. **Eine gemessene Einstellung ist
kein gemessenes Verhalten** — und das ist dieselbe Lehre wie die aus der
U2-Abnahme, nur an einem anderen Werkzeug: *vor der Behauptung die Form der
Antwort lesen, nicht den Pfad raten.* Dort war es `jq` und ein Pfad, hier ein
`grep` und eine Großschreibung.

### Der Preis steht auf `main`

`a2684275` (#407) trägt die Zeile **zweimal** — einmal aus dem PR-Body, einmal
von GitHub angehängt. Genau die Doppelung, vor der die alte Regel gewarnt hat.
`main` ist gegen Force-Push gesperrt, also bleibt sie stehen; dieselbe Lage wie
bei den sechzehn Dependabot-Squashes aus dem U0-Eintrag.

Zurückgenommen sind die `CLAUDE.md`-Änderung und der ADR-Nachtrag. Dazu kommt
eine Zeile, die vorher nirgends stand: **wer prüft, ob die Zeile angekommen ist,
sucht case-insensitiv.** Keine neue Prüfregel — ein Satz an der Stelle, an der
sonst wieder falsch gezählt wird.

### Nicht gemacht

- **Keine Prüfregel in `check-repo.sh` oder `selftest.sh`.** Der Vorfall ist
  benannt und wäre damit nach „Maß halten" zulässig — aber was hier zu prüfen
  wäre, gehört dem Merge-Dialog von GitHub und nicht diesem Baum. Ein Werkzeug,
  das einen fremden Dialog nachbaut, prüft seine eigene Annahme.
- **Keine Issue-Triage.** Stufe U läuft; aufgeräumt wird nach U9.

---

## U4 · 25.09.2026 — About-Seite und Bio: die Zahl 900 hat ihr Argument verloren

`/about` trägt die Rolle nicht mehr. Die Operator-Karte liest `Junior DevOps`,
`Kubernetes · GitOps`, `Helpdesk → self-taught` und eine siebte Zeile `TOOLING ·
Claude Code`; WHAT I RUN zeigt sechs Kacheln mit genau den zwölf Namen, die
`stack.yaml` für `talos-prod` führt; `homeBio` und `aboutLede` sind neu; die
Sektion OFF-SYSTEM ist weg, und mit ihr das letzte `[SOON]` außerhalb der
Trajectory. Reine `web/`-Phase — kein `api/`, kein Contract, kein Seed.

### Der stärkste Fund: der Schalter bei 900 steht noch, seine Herleitung nicht

`layout.css` hat den 900er-Schalter in H7 **wegen** WHAT I RUN bekommen. Die
Rechnung stand im Kommentar: vier Kacheln, jede mit einer Prosazeile von 70
Zeichen, wollten eine 836-px-Spalte, also ein 916-px-Fenster, und 900 war der
nächste deklarierte Schalter darunter. Die Prinzipien-Spalten hätten bis 720
laufen können und haben sich den Schalter geteilt.

In U4 fallen die Prosazeilen weg. Was eine Kachel jetzt bindet, ist der längste
nicht umbrechbare Lauf in einer Namensliste — am gebauten Blatt bei
`width: min-content` gemessen: `CloudNativePG` **91 px**, `prometheus-` 77,
`Talos · Kubernetes` und die EDGE-Liste je 70, `Flannel · MetalLB` 49,
`Flux · SOPS` 28. Drei Spuren schaffen 91 px ab etwa **513 px Fenster**. Das
Kachelraster braucht diesen Schalter also nicht mehr; von den beiden Rastern
ist jetzt das Prinzipien-Raster das engere, und das ist die genaue Umkehrung
der Lage, die die Zahl gewählt hat.

**Die Zahl bleibt trotzdem.** Zwei Raster 180 px auseinander zu schalten
erzeugt ein Band, in dem die Seite drei Kacheln und ein Prinzip breit ist; bei
900 schaltet ohnehin der Kopf, es entsteht also kein Band, das es nicht schon
gibt. Der Preis ist kosmetisch: zwischen 899 und 720 stehen zwei Kacheln, wo
drei passten. Aufgeschrieben, weil eine Zahl, deren Begründung verfallen ist
und die niemand nachrechnen kann, beim nächsten Mal als gegeben gilt.

### Gefunden

- **Die vakuöse Zusicherung war nicht die, auf die der Plan gezeigt hat.** Der
  Paar-Test in `sections.test.ts` („a section is either filled or owed") hält
  auch mit drei gefüllten Sektionen — er vergleicht zwei Booleans je Zeile und
  läuft dreimal. Vakuös wurde die Zusicherung daneben, *„every reason a section
  names exists in the dictionary"*: ihr Rumpf steht hinter
  `if (section.reasonKey === null) continue;` und lief nach dem Streichen von
  SYS.05.04 **null Mal**. Die Form aus ADR 0057, eine Phase nach dem Fund bei
  `TestNoTrackIsLostOnTheWayOut`. Ersetzt durch die positive Fassung, die
  `lib/home/sections.test.ts` in H5c schon benutzt hat; der Paar-Test baut
  seinen kaputten Fall jetzt selbst, dafür ist `accountedFor` aus dem Testrumpf
  nach `sections.ts` gewandert.
- **Das Entwurfs-Oracle steht in keiner Liste des Sitzungsplans, und es kostet
  fünf Einträge.** `about.gen.json` wird aus `tools/gen-sheet-oracle.mjs`
  erzeugt, steht in `GENERATED` und wird von `check-contract` auf Drift
  geprüft. Vier Einträge messen `.run-detail` und den Schlussstreifen, einer die
  Spuranzahl. Der Reflex — sie im Generator löschen — wäre falsch gewesen:
  `e2e/sheet.ts` hat dafür seit U2 das `applies`-Prädikat, und der Satz steht
  dort wörtlich („a shrinking oracle is still a failure"). Also filtert der
  Spec, `minimumEntries: 61` bleibt, und nur die Spuranzahl ändert ihren Wert —
  mit einer registrierten `DIVERGENCE`-Klasse, ohne die das Skript anhält.
  Der Filter ist zweigeteilt benannt: der Streifen ist bis U9 geschuldet,
  `.run-detail` kommt nie zurück.
- **Der Beleg-Link war nicht überflüssig, sondern falsch.** `READ THE CASE
  STUDY` wurde über `caseStudyFor(SITE_SYSTEM_SLUG)` aufgelöst, zeigte also auf
  timseil.dev. Unter sechs talos-prod-Kacheln wäre das ein Ausgang zu einem
  anderen System. Der ganze `.run-note`-Streifen fällt damit weg, Satz und Link,
  und `/about` hat bis U9 **keinen ausgehenden Beleg-Link** mehr. Bewusst
  entschieden; die Zeile steht hier, damit U9 sie wiederfindet.
- **`VLANs · BGP` hätte eine Entscheidung von U3 zurückgenommen.** Der
  Kachel-Entwurf nannte sie; `seed.sql:89-92` hat vier Tage vorher das Gegenteil
  entschieden und die Begründung mitgeschrieben („a track name is a sentence on
  a public page. Unsure counts as yes."). Stattdessen sind die Kacheln jetzt
  eine **Gruppierung von `stack.yaml`** — zwölf Namen, keine dreizehnte Liste —
  und `content.test.ts` hält sie in beide Richtungen gegen
  `api/internal/seed/stack.gen.json`. Ein erfundener Name macht den Test rot;
  gegengeprüft, nicht angenommen. Über die Repo-Grenze zu lesen ist die Bewegung
  aus `lib/seo/pages.test.ts` (seed.sql) und `lib/contact/fields.test.ts`
  (Contract).
- **Zwei Lint-Fehler kamen aus angenommenen Typen, nicht aus der Logik.**
  `node.textContent` ist in diesem DOM-Lib `string`, nicht `string | null` — das
  `?? ""` war unerreichbar. Und eine Index-Signatur ohne `| undefined` macht die
  Wache gegen ein fehlendes `talos-prod` zu totem Code, den der Linter meldet;
  die Signatur trägt das `| undefined` jetzt, damit die Wache eine Wache bleibt.
  Beide Male hätte kein Test etwas gesagt.
- **Ein E2E-Flake in `contact.spec.ts`, der nichts mit dieser Phase zu tun
  hat.** `a 202 is a receipt, and the text stays in the field` bei `w899` meldete
  `data-state="rejected"` statt `accepted`; derselbe Test einzeln nachgezogen
  ist grün. Der volle Lauf war sonst 2205 grün, 1 rot. Die Datei hängt an keiner
  Datei dieser Phase. Notiert, nicht triagiert.

### Verschoben

- **Das Kachelraster könnte bis 720 laufen, tut es aber nicht.** Siehe oben —
  eine Entscheidung, keine Rechnung, und sie kostet zwischen 899 und 720 eine
  Kachelspalte. Ob das ein vierter Schalter wert ist, entscheidet eine Phase,
  die das Prinzipien-Raster ohnehin anfasst.
  *Ursprungsphase: U4 · 25.09.2026.*
- **Der Schlussstreifen und seine zwei Wörterbuch-Schlüssel kommen in U9
  zurück.** `aboutStackNote` und `aboutCaseStudy` sind gelöscht, nicht
  auskommentiert; der Satz, der zurückkommt, wird ein anderer sein, weil er
  dann über den Cluster gesagt wird. Die drei Oracle-Einträge stehen als
  `NOT_DRAWN_TODAY` im Spec und warten dort benannt.
  *Ursprungsphase: U4 · 25.09.2026.*
- **Die `reasonKey`-Verzweigung auf `/about` hat keinen Auslöser mehr.** Nach
  U4 ist keine Sektion geschuldet, der Zweig wird nie genommen. Er bleibt
  stehen, weil das Paar `reasonKey`/`owedBy` das Gerät aus ADR 0065 §3 ist und
  K2 eine Sektion im Sinn hat; ein Kommentar sagt, dass heute niemand ihn
  auslöst. Wer ihn löscht, löscht das Paar mit.
  *Ursprungsphase: U4 · 25.09.2026.*

---

## Wo wir stehen — 25.09.2026, U3 abgenommen: `v0.41.0`, 14 Tracks in Produktion, und eine elfte Fundstelle, die kein lokaler Lauf sehen konnte

`518eb99` läuft, **`v0.41.0`**. Merge **14:36:17Z**, neuer Prozess ab
**14:54:50.423Z**. Wanduhr vom Merge bis zum neuen Prozess: **1113 s**; die
Pipeline meldet `durationSec 1122`, `result ok`. Uhrzeit mit `date -u` gelesen —
14:36Z liegt neun Stunden vor dem Dokploy-Fenster.

Der `feat(api):`-Titel hat getan, was er soll: `v0.40.0` → **`v0.41.0`**, Minor,
mit `(#405)` im Subject.

### Gegen Produktion gemessen

| | |
|---|---|
| `/api/health` | `sha 518eb99` · `version v0.41.0` · `status ok` · `systemsLive 1` von `2` |
| `/api/training` | 6 Module · 14 Tracks · `evidenceSystems 2` · **8 `applied`, 6 `learning`** |
| `/api/systems` | 01 `talos-prod` `in_build` private·internal, Stack 12, **alle Metriken `null`** · 02 `timseil-dev` live public, Stack 11 |
| `/work/talos-prod` | **404** · `/work/timseil-dev` 200 · `/work` 200 · `/` 200 |
| Work-Index | `talos-prod` fünfmal genannt, **null** Links darauf; ein Link auf `timseil-dev` |

**Im Browser, nicht nur im Abzug:** die Kopfzeile liest
`SELF-TRACKED · 14 TRACKS · EVIDENCE: 02 SYSTEMS · SOURCE: /api/training`, und
alle vierzehn Zeilen stehen mit ihren Belegen da — sechs LEARNING, die nur der
Cluster trägt, acht APPLIED. Kein Wort aus dem alten Baum ist auf der Seite
übrig. Der Filter klickt: ALL 2 → IN BUILD 1 → ALL 2.

**Die STACK-Zeile hält.** An allen sieben Prüfbreiten gegen Produktion: kein
horizontaler Scroll, kein Element über die Fensterkante. Die Chip-Zeile wird
höher — 54 px bei 1440, 85 px von 1081 bis 899, 116 px bei 719, **209 px bei
390**. Identisch zur lokalen Messung vor dem Merge, also kein Unterschied
zwischen Dev-Stack und Produktion.

### Der stärkste Fund: eine Prüfung, die kein lokaler Lauf erreichen kann

`make check-topology` (`Makefile:951`) trug die alten Zahlen fest verdrahtet und
ließ die CI mit `✗ seeded rows are 2/14/19, want 2/22/13` auflaufen — **nachdem**
derselbe Job `✓ seed ran and exited 0` gemeldet hatte. Der Seed war richtig, die
Prüfung dahinter hielt an der alten Behauptung fest.

Das Bemerkenswerte ist nicht die Zeile, sondern **wo sie liegt**. Die Phase hat
jetzt drei Ebenen, die je etwas anderes sehen:

| Lauf | sah von U3 |
|---|---|
| `make check` | **nichts** — vom ersten bis zum letzten Schritt grün, auch mit ausgetauschtem Seed |
| `make check-db` | die zwölf roten Tests |
| CI-Job `images` | genau diese eine Zeile, und sonst niemand |

`check-topology` hängt am `images`-Job, der erst die Container baut. Eine
vollständige lokale Abnahme — `check`, `check-db`, `e2e`, `dev-reset && dev` —
konnte sie nicht sehen. Danach gezielt gesucht: in `Makefile`, `tools/` und
`.github/workflows/` steht keine weitere fest verdrahtete Seed-Zahl. Damit ist
das die **elfte** Fundstelle einer Liste, die A4 mit vierzehn Dateien angesetzt
hatte und die bei ~45 endete.

### Was diese Abnahme nicht beweist

**Der Zeuge lief nicht.** Für diesen Tausch gibt es keine Messung von außen über
den Container-Wechsel — #304 bekommt keinen Datenpunkt, in keine Richtung. Die
Zahlen oben sind alle **nach** dem Deploy erhoben; über die Sekunden während des
Tauschs sagen sie nichts. Das ist keine Vermutung über den Tausch, sondern das
Fehlen einer Beobachtung, und es steht hier, damit die U4-Abnahme nicht auf eine
Serie zurückgreift, die eine Lücke hat.

`uptime90d 85,6 %` auf `timseil-dev` ist die Sondenreihe und älter als diese
Phase; sie gehört nicht zu U3.

---

## U3 · 25.09.2026 — Seed: Systeme und Training Log

`vat-check` ist weg, `talos-prod` erbt die 01 als `in_build` mit privater
Quelle, und der Baum schrumpft von 5 Modulen / 22 Tracks / 13 Belegen auf
**6 / 14 / 19**. Gemessen, nicht behauptet: der Seed-Container meldet
`2 systems, 6 modules, 14 tracks, 19 evidence`, `/api/training` antwortet mit
`applied 8` und `learning 6`, `/api/systems` mit 01 `talos-prod in_build
private·internal` und 02 `timseil-dev live public`. Kein `core`, kein `queued`.
Schema, View und Contract sind unberührt.

### Gefunden

- **ADR 0079 widerspricht sich in der Zahl, die diese Phase erzeugt.** Zeile 142
  sagt „sechs Tracks auf `learning`, acht auf `applied`", Zeile 169 sagt „Acht
  Tracks fallen auf `learning`". Gegen `v_track_states` nachgerechnet und gegen
  die laufende API gemessen sind es sechs; Zeile 169 ist korrigiert. Die Zahl
  stand seit dem 24.09. in dem Dokument, das die Phase begründet, und **keine
  Prüfregel kann sie fangen** — sie ist Prosa über eine Ableitung, und bis U3
  gab es die Ableitung nicht, an der man sie hätte messen können.
- **Das `grep`-Kriterium von U3 ist in U3 nicht erfüllbar.** „`grep -rn
  'vat-check' web/ api/ stack.yaml README.md` findet nichts mehr" steht im
  Sitzungsplan neben A4, und A4 verlangt im selben Atemzug das explizite
  `DELETE FROM systems WHERE slug = 'vat-check'` — ein Upsert kann eine Zeile
  nicht entfernen, und `system_no` ist `UNIQUE` und nicht deferrable, also kann
  `'01'` nicht wandern, solange die alte Zeile sie hält. Drei Fundstellen
  bleiben deshalb in `seed.sql` stehen, alle im selben Statement und seinem
  Kommentar. Löschbar erst, wenn die Produktion den Seed einmal gelaufen ist —
  **Kandidat für U9**, nicht für heute.
- **A4 ist eine Karte, keine Koordinatenliste, und zwar um den Faktor drei.**
  A4 nennt 14 Dateien; betroffen waren ~45. Nicht genannt und trotzdem rot oder
  falsch: `api/internal/store/training_db_test.go` (vier Tests, nicht nur der
  Kommentar auf Zeile 215), `systems_db_test.go`, `health_db_test.go`,
  `api/internal/systems/systems_test.go`, `training_test.go`, `config_test.go`,
  `problem_test.go`, `fixtures.go`, `fixtures_db_test.go`,
  `track_states_db_test.go`, vier weitere Web-Testdateien,
  `web/content/case-studies/timseil-dev.ts`, `docs/runbooks/seed.md`,
  `docs/systemhandbuch.md`. Auch die Zeilennummern sind gewandert
  (`blog/[slug]/page.tsx` ist 122, nicht 102). Für U4 bis U9 heißt das: die
  Listen im Sitzungsplan suchen lassen, nicht anspringen.
  **Nachtrag aus der CI:** eine fünfzehnte Stelle fand erst der `images`-Job —
  `make check-topology` mit `2/22/13` im Makefile. Kein lokaler Lauf erreicht
  sie; die Abnahme oben sagt, warum.
- **Eine Erwartung ist durch jeden `grep` gefallen, weil sie den Slug nicht
  nennt.** `systems.test.ts` prüfte `"Python · FastAPI · Docker · SQLite"` —
  der ganze alte Stack als eine Zeichenkette, ohne das Wort `vat-check` darin.
  Gefunden hat sie `make check`, nicht die Suche. Dieselbe Form steckte in
  `web/lib/work/stacks.test.ts` und in `filter.test.ts`. **Ein Slug-`grep`
  findet einen Datensatz nicht, der ohne seinen Namen auskommt.**
- **Ein Test wäre still vakuös geworden, und das ist genau die Form aus
  ADR 0057.** `TestNoTrackIsLostOnTheWayOut` zählte Tracks ohne Belegzeile und
  verglich mit neun. Nach U3 sind es null — die Zusicherung hätte null gegen
  null gehalten, wäre grün geblieben und hätte aufgehört, den Left-Join zu
  beweisen, für den sie existiert. Sie **baut den Fall jetzt selbst**: eine
  Belegzeile wird gelöscht, und der Track muss trotzdem zurückkommen, als
  `queued`. Beim Umschreiben gefunden, nicht von einer Prüfregel.
- **`queued` ist aus der Produktion verschwunden, und zwei Dateien hatten es zu
  ihrer Identität gemacht.** `store/systems_db_test.go` hieß die Konstante
  `queuedSlug`; sie meinte immer „nicht live" und heißt jetzt `buildingSlug`.
  In der Dev-Galerie war `in_build` fünf Phasen lang der Zustand, *den die
  Produktion nicht herstellen kann* (#289, H6) — jetzt ist `queued` es. Die
  erfundene dritte Zeile hat deshalb das Wort getauscht statt den Slug: die
  Galerie zeichnet weiter alle drei und weiter genau einen, den es nirgends
  gibt. **Abweichung vom Plan**, der die erste Zeile erfinden wollte; so bleibt
  die Aussage „die ersten zwei Zeilen sind die des Seeds" wahr.
- **`api/migrations/fixtures_db_test.go:73` blieb grün und richtig, weil sich
  zwei Änderungen aufhoben** — ein System ist weiterhin nicht live. Nur der
  Klammerkommentar `(vat-check)` war falsch. Die Sorte Stelle, die kein Lauf
  meldet.
- **`launchDay` im Handler-Test war der alte Seed, Zeile für Zeile.** Ihn
  mitzuziehen hätte die Abdeckung *verkleinert*: der neue Seed erzeugt kein
  `queued`, und der Track ohne Beleg ist die Zeile, für die ADR 0018 diesen
  Endpunkt überhaupt gebaut hat. Die Bühne bleibt also stehen und heißt jetzt
  `everyState` — was sie ist. Die Seed-Zahlen werden dort geprüft, wo ein
  echter Server antwortet.
- **`make check` sieht keinen einzigen Test dieser Phase.** Zwölf Tests gingen
  rot, alle nur unter `make check-db`; `make check` war vom ersten bis zum
  letzten Schritt grün, obwohl der Seed schon ausgetauscht war. In CI sind es
  getrennte Jobs, in Produktion hängt `api` an
  `seed: service_completed_successfully` — ein Seed, der nicht durchläuft, ist
  kein roter Test, sondern ein Container, der nicht startet.
- **Die STACK-Zeile auf `/work` wächst um zwölf Chips und hält.** Gemessen an
  allen sieben Prüfbreiten gegen den laufenden Dev-Stack: kein horizontaler
  Scroll, kein Element über die Fensterkante. Die Chip-Zeile wird höher —
  54 px bei 1440, 85 px von 1081 bis 899, 116 px bei 719, **209 px bei 390**,
  also sieben Reihen auf dem Telefon. Das ist kein Defekt und keine
  Regression, aber es ist die Zeile, die U7 als erstes wiedersieht.
- **`/work/talos-prod` ist der neue bewusste 404**, und `case-study.spec.ts`
  misst ihn wirklich — das Tor ist `caseStudyFor()`, nicht die API.
  `work.spec.ts:136` misst ihn dagegen weiterhin **nullmal**: ohne API rendert
  `/work` keine einzige Zeile, die Zusicherung ist vakuös wahr. Das ist #359
  und steht seit dem 25.09. hier; **keine neue Meldung**, nur der Hinweis, dass
  der Fall durch U3 sichtbarer geworden ist.

### Verschoben

- **`web/app/dev/components/page.tsx` zitiert einen veralteten
  `stack.gen.json`.** Die timseil.dev-Zeile der Galerie nennt `React 19.2`,
  `pgx 5.10`, `goose 3.27`, `Alloy 1.18`; `make check-stack` liest heute
  `19.3`, `5.11`, `3.28`, `1.19`. Die Drift ist älter als U3 und betrifft die
  Zeile, die diese Phase nicht angefasst hat. Eine Fixture, die sich
  „transcribed from stack.gen.json" nennt und es nicht mehr ist — aber keine
  Prüfregel ohne einen Vorfall, und ein Vorfall ist es nicht.
  *Ursprungsphase: U3 · 25.09.2026.*
- **Die Komponentenliste in ADR 0079 nennt Flannel und Cloudflare Tunnel
  nicht**, `stack.yaml` führt beide. Tim hat die zwölf Namen gegen den Cluster
  bestätigt, die Liste im ADR wird damit als **beispielhaft** gelesen und nicht
  als abschließend. Die Grenze selbst — keine Adressen, Ports, VPN,
  Schutzwerkzeuge, kein VLAN-Zuschnitt — ist unberührt und eingehalten: der
  Track heißt `Cluster networking`, und `bgp peering`, `bgp mode` und `dns-01`
  aus dem A5-Entwurf stehen nirgends. Ob der ADR die Liste nachzieht, ist eine
  Entscheidung und kein Nachmittag.
  *Ursprungsphase: U3 · 25.09.2026.*

## Wo wir stehen — 25.09.2026, U2 abgenommen: `v0.40.0`, ein bezeugter Tausch, und eine Zeile, die nie angekommen ist

`5c26356` läuft, **`v0.40.0`**. Merge **10:35:55Z**, `publish` 10:36:02Z bis
10:39:40Z, `deploy` 10:50:02Z bis 10:50:26Z, neuer Prozess ab **10:50:39Z**.
Wanduhr vom Merge bis zum neuen Prozess: **885 s**; die Pipeline meldet
`durationSec 866`, `result ok`. Uhrzeit mit `date -u` gelesen — 10:35Z liegt
dreizehn Stunden vor dem Dokploy-Fenster.

Der `feat:`-Titel hat wieder getan, was er soll: `v0.39.0` → **`v0.40.0`**,
Minor, mit `(#403)` im Subject.

### Der Zeuge lief, und er hat etwas gesehen

**874 Anfragen je Pfad, 874×200, kein einziger Nicht-200 über den
Container-Tausch.** Der Lauf endete nach 874 s, weil er den neuen Prozess sah
und die dreißig Sekunden Nachlauf abwartete — er ist nicht ausgelaufen. Damit
steht wieder ein **bezeugter sauberer Tausch**, der erste seit H13a: neun statt
acht, und **#304** bekommt einen Datenpunkt in die entlastende Richtung.

Dass er lief, ist die Korrektur an U1, wo er es nicht tat. Der erste Versuch
dieser Abnahme lief trotzdem ins Leere: gestartet um 01:18Z, gemergt wurde erst
neun Stunden später. **1800 s Reißleine sind kein Vorlauf, sondern ein Fenster**
— der Zeuge gehört in dieselbe Minute wie der Merge, nicht in dieselbe Sitzung.

Der verlorene Lauf hat dabei etwas gemessen, das sonst niemand misst: **1799
Anfragen auf `/` und 1799 auf `/api/health`, alle 200, dreißig Minuten
Ruhezustand, null Abbrüche.** Die Notiz aus H8b — im Ruhezustand pro Lauf eine
verlorene Verbindung, drei Läufe, drei Abbrüche — findet hier keinen vierten.

### Auf der Seite gemessen

| Fläche | Stand |
|---|---|
| Nav auf `/` | `WORK · ABOUT · CONTACT`, kein `href="/blog"` |
| Marker | `SYS.01 · SYS.02 · SYS.03` |
| `/blog` | 200, `ENTRIES 00`, `robots: noindex`, **keine `LATEST`-Kachel** (ADR 0071 §4) |
| `feed.xml` | 200, **0 `<item>`** — der gültige leere Kanal aus ADR 0047 |
| `sitemap.xml` | **21 URLs, keine davon `/blog`** — sechs Routen plus die Case Study, mal drei Sprachen |
| Case Study | 0 Incidents in Produktion, also keine Kerbe, an der sich der Slug-als-Text-Zweig zeigen könnte |

`errorRate 0`, `uptime90d 85,60 %`, Fenster 91 Tage mit 91 Tageseinträgen,
`state live`.

### Der Fund der Abnahme: die `Co-Authored-By`-Zeile steht auf keinem U-Commit

> **Falsch, korrigiert am 25.09.2026 — siehe den Eintrag ganz oben.** Die Zeile
> steht auf allen sechs Squashes. Die Tabelle darunter zählt mit einem
> verankerten, case-sensitiven `grep`, und GitHub schreibt den Trailer klein.
> Der Abschnitt bleibt stehen, weil der Fehler und nicht nur seine Korrektur
> lesbar sein soll.

Nachgezählt auf `main`, nicht erschlossen:

| Commit | Phase | `Co-Authored-By`-Zeilen |
|---|---|---|
| `c042823` | U0 | 0 |
| `5ab4592` | U1 | 0 |
| `1713c1e` | U1-Abnahme | 0 |
| `5c26356` | U2 | 0 |

Die Ursache steht an der Quelle und nicht in einer Vermutung:

```
squash_merge_commit_title:   PR_TITLE
squash_merge_commit_message: PR_BODY
```

**GitHub baut den Squash-Body aus der PR-Beschreibung, nie aus den
Branch-Commits.** Damit ist die Regel in `CLAUDE.md` in sich geschlossen falsch:
sie legt die Zeile in die Branch-Commits *und* hält sie aus dem PR-Body heraus,
„sonst steht sie zweimal" — unter `PR_BODY` steht sie dadurch **null**-mal. Die
Zeile ist seit U0 in jedem Branch-Commit sauber gesetzt und jedes Mal beim Merge
verschwunden.

Das trifft genau, wogegen ADR 0079 geschrieben ist: *„die Historie ist stumm
darüber, wie dieses Repository gebaut wurde."* Sie ist es weiterhin, nur aus
einem anderen Grund als vorher. Rückwirkend ist nichts zu retten — `main` ist
gegen Force-Push gesperrt, dieselbe Lage wie bei den sechzehn
Dependabot-Squashes aus dem U0-Eintrag.

**Vorschlag, nicht ausgeführt:** die Zeile ans Ende des PR-Bodys. Unter
`PR_BODY` landet sie dann genau einmal auf `main`, und die Doppelung, vor der
die Regel warnt, kann gar nicht entstehen. Die Alternative — die Einstellung auf
`COMMIT_MESSAGES` drehen — ersetzte die PR-Beschreibung durch aneinandergehängte
Commit-Nachrichten und wäre der schlechtere Tausch. **Das ist eine Änderung an
`CLAUDE.md` und an ADR 0079s vierter Festlegung, also Tims Entscheidung.**

### Die Null kam zum zweiten Mal vom falschen Pfad

`.ops.lastDeploy` gibt es nicht. `deploys[]`, `incidents[]`, `metrics{}` und
`days[]` liegen auf der **obersten** Ebene der Antwort von
`/api/systems/{slug}`; `jq` machte aus dem fehlenden Pfad brav eine `null`, und
beinahe hätte hier „kein Deploy-Eintrag" gestanden. Dieselbe Falle wie in der
U1-Abnahme, eine Phase später, mit einem anderen Schlüssel.

**Die Lehre von U1 war zu eng formuliert.** Sie hieß „`/api/ops` existiert
nicht". Sie heißt: *vor der Behauptung die Form der Antwort lesen, nicht den
Pfad raten* — `jq -c 'keys'` kostet eine Zeile und hätte beide Male gereicht.

### Was diese Abnahme nicht beweist

`p95Ms 89,3` bei `measuredAt 10:50:39.971Z` — dieselbe Sekunde, in der der neue
Prozess startete. **Das Fenster enthält den Container-Tausch**, also die
mittlere Kategorie aus der H12c-Abnahme. Über die Seite im Ruhezustand sagt
diese Zahl nichts, genau wie bei U1.

## U2 · 25.09.2026 — Posts raus, Log nur mit Posts: der leere Ordner hält den Build an, zweimal

Die 25 KI-geschriebenen Beiträge sind weg (ADR 0079), und Nav-Punkt, SYS.04 und
die Sitemap-Zeile gehen mit ihnen. Das Löschen war der kleinere Teil.

### Der stärkste Fund: „leer" ist ein Zustand, den dieser Build nicht kennt

Zwei Abbrüche, beide **vor** dem ersten Test, beide von Werkzeugen und nicht von
einer Prüfregel — kein `make check`, kein `node --test` und kein Playwright hätte
sie gefunden, weil sie den Build selbst anhalten:

1. **Turbopack, bei leerem Verzeichnis:**
   `Module not found: Can't resolve '../../../../content/posts/' <dynamic> '.mdx'`.
   `app/[lang]/blog/[slug]/page.tsx:145` ist ein Bundler-**Kontext**; einen, der
   auf null Dateien passt, kann er nicht auflösen. Der Kommentar darüber sagt es
   seit H9a selbst — „the bundler compiled every file in the directory" — und
   niemand hatte den Fall, in dem es keine gibt.
2. **Cache Components, danach:** *„all `generateStaticParams` functions must
   return at least one result."* Eine dynamische Route mit leerer Parameterliste
   ist unter Next 16 ein Build-Fehler; die Prüfung, die beweist, dass eine Route
   kein `cookies()` liest, braucht eine Probe, gegen die sie laufen kann.

Beides ist gelöst, wie die versionsgenaue Doku es vorschreibt
(`generate-static-params.md:310-312`): ein Platzhalter-Slug, den die Seite mit
`notFound()` abweist, und eine getrackte `web/content/posts/README.mdx`. Die
README ist kein `.gitkeep`, weil sie vier Gründe tragen muss: Git kennt keine
leeren Verzeichnisse, der Compose-Mount braucht den Pfad, der File-Tracer
kopiert einen Glob ohne Treffer nicht ins Image, und der Kontext oben braucht
eine `.mdx`.

**Gemessen statt angenommen:** `web/.next/standalone/content/posts/README.mdx`
liegt nach `npm run build` wirklich im Standalone-Baum. Ohne sie fehlte das
Verzeichnis dort, `readdirSync` würfe, und die Seite sagte `— NO DATA` —
„das Image wurde ohne seinen Inhalt ausgeliefert" — wo in Wahrheit nichts
stattgefunden hat.

### Gemessen

| Gate | Ergebnis |
|---|---|
| `make check` | grün, 876 Unit-Tests |
| `make e2e`, leeres Verzeichnis | 2210 grün, 0 rot, 338 übersprungen |
| `make e2e`, Korpus zurückgespielt | 2539 grün, 0 rot, 33 übersprungen — das „mit einem Test-Post erscheint alles wieder", mit der vollen Suite statt mit einem Blick |
| `make check-db` | grün, `api/migrations` in 15,3 s |
| lokaler Produktionsserver | Nav dreiteilig, Marker 01·02·03, `/blog` = `ENTRIES 00` + `noindex` ohne `LATEST`-Feld (ADR 0071 §4), `feed.xml` 200 ohne `<item>`, Sitemap ohne `/blog`, `/blog/__no-entries__` = 404 |

Der #32-Test sagt seine Null jetzt aus, wie sein eigener Kopfkommentar es
verlangt: `checked 0 incident(s) against 0 entries in ../../web/content/posts`.
Der kaputte Fall daneben besteht weiter — er baut seine Menge synthetisch, und
damit ist der **Finder** bewiesen, ohne dass es ein Verzeichnis braucht.

### Gefunden

- **Der Reader zählte die README als kaputten Post, und das hielt den Build an.**
  `skipped` löst ein `log("WARN", …)` aus, eine Logzeile ruft `new Date()`, und
  ein `new Date()` im Prerender ist unter Cache Components ein unstabiler Wert:
  die Startseite baute nicht mehr, wegen einer README. `readPosts` nimmt jetzt
  nur noch Dateien in der Slug-Form als Kandidaten — `skipped` heißt „jemand hat
  einen Eintrag geschrieben und niemand sieht ihn", und ein Name, der nie ein
  Eintrag sein konnte, gehört nicht hinein.
- **`postMeta` strippt `deck` und `summary`, den `title` aber nicht.** Der alte
  Sweep behauptete alle drei und war grün, weil kein Titel im Korpus je ein
  Backtick trug — eine Aussage über 25 Dateien, nicht über den Reader. Beim Umzug
  auf Fixtures ging sie rot und hat sich damit selbst erklärt. **Nicht
  repariert:** das änderte, was ein künftiger Titel rendert, und diese Phase
  löscht Beiträge, statt zu ändern, wie einer gelesen wird.
- **Zwei Testblöcke blieben grün, als der Korpus wegfiel, weil sie nullmal
  liefen** — `toc.test.ts:86` und `filter.test.ts:163`. Das ist genau die Form,
  die `010-two-tests-were-green-because-nothing-was-there` beschreibt, gefunden
  an dem Tag, an dem dieser Beitrag gelöscht wurde. Ein dritter, `words.test.ts`,
  ging rot — weil er die README als Beitrag vermaß.
- **Die Galerie konnte ihren Zwei-Zustands-Beweis nicht behalten, und ein
  Fixture durfte das nicht überdecken.** Ein eingespeister Lookup zeichnete den
  auflösenden Zustand wieder — bis `gallery.ops.spec.ts:121` den gezeichneten
  Link wirklich abrief und 200 verlangte. Mit leerem Log antwortet kein
  `/blog/<slug>`, also wäre es „ein Link, der richtig aussieht und 404 gibt"
  gewesen: Invariante 5, an den Server gestellt statt an die Zeichenkette. Die
  Galerie zeigt jetzt den Zustand, in dem die Seite wirklich ist — einen statt
  zwei —, und ihr Slug wird aus dem Verzeichnis **abgeleitet** statt getippt.
  Damit ist die Kopplung aus H9c weg, die im Backlog stand: „die Galerie hängt
  an einem echten Slug".
- **SYS.04 trug mehr, als auf ihr stand.** Vier der sechs Fingerziele auf `/`
  waren ihre (drei Zeilenlinks und `CASE STUDY →`), und die 560er-Kante des
  Sweeps ist ihre allein — `.log-row-link` gibt dort seine Spalten auf. Beide
  Zahlen folgen jetzt dem Log, statt eine Konstante zu sein, die beim nächsten
  Beitrag von Hand nachgezogen werden müsste.
- **Zehn der 66 Orakel-Einträge der Startseite sind `home-log-*`**, und
  `minimumEntries: 66` hätte die 20 roten Tests nicht erklärt: es misst die Länge
  des Orakels, nicht die Seite. `runSheetOracle` nimmt jetzt ein optionales
  Prädikat; das Orakel selbst ist unberührt, weil es aus `docs/design/` erzeugt
  wird.
- **Der Umbau selbst hat ein Bauteil ohne Verbraucher zurückgelassen.**
  `postPaths()` hatte genau einen Aufrufer — die Tabelle in `lib/seo/pages.ts` —,
  und der liest den Korpus jetzt einmal und reicht ihn durch. Übrig blieb eine
  exportierte Funktion, die nur noch in einem Kommentar vorkam: die Form, die
  #292 offenhält. Beim Selbst-Review gefunden, nicht von einer Prüfregel —
  `eslint` sieht einen Export nicht als tot an. Entfernt.
- **#359 ist vom Randfall zum Normalfall geworden.** `/blog/<slug>` ist für jeden
  Slug ein „kein Post", und dieser Fall rendert nur im Browser. Die Ursache steht
  seit H13a hier, aber nicht im Issue. Keine Triage in einer U-Phase — die Zeile
  steht da, damit U3 sie nicht als neu meldet.
- **#193 löst sich mit der Löschung auf** (ein Beitrag zitierte einen deutschen
  ADR als Beleg für einen englischen Leser). Geschlossen wird er in der Triage
  nach U9.
- **Vierzig Kommentarstellen behaupten einen Korpus von vierzehn, fünfzehn oder
  einundzwanzig Beiträgen** — der Stand war 25. Die Drift ist älter als U2;
  nachgezogen wurde nur, was in einer Datei stand, die diese Phase ohnehin
  geöffnet hat.

### Verschoben

- **Der Frontmatter-Wächter über dem echten Verzeichnis existiert nicht mehr**,
  solange das Verzeichnis leer ist. Der Block, der jede Datei parste, ist
  gefallen statt vakuös grün zu bleiben; die Reader-Eigenschaften stehen gegen
  Fixtures. Der Tag, an dem der erste eigene Beitrag entsteht, ist der Tag, an
  dem jemand entscheidet, ob er zurückkommt.
- **Der `title` geht ohne `plainText` durch** (siehe oben). Eine Zeile, eine
  Entscheidung, keine dieser Phase.

## Wo wir stehen — 24.09.2026, U1 abgenommen: `v0.39.0` steht, und die eine `null` kam von mir

`5ab4592` läuft, **`v0.39.0`**. Merge **21:33:52Z**, `publish` 21:33:58Z bis
21:37:30Z, `deploy` 21:52:38Z bis 21:53:08Z, Meldung `report ok 5ab4592 in
1150s`. Uhrzeit mit `date -u` gelesen; 21:53Z liegt **1 h 52 min** vor dem
Dokploy-Fenster.

Der `feat:`-Titel hat getan, was er soll: `v0.38.2` → **`v0.39.0`**, Minor. Der
Squash hat das `(#401)` gesetzt und die eine `Co-Authored-By`-Zeile aus den zwei
Branch-Commits übernommen — genau einmal, wie seit U0 vorgesehen.

> **Nachgezählt am 25.09.2026, und der Satz oben stimmt nicht.** `5ab4592` trägt
> **keine** `Co-Authored-By`-Zeile, so wenig wie `c042823` oder `1713c1e`. Die
> Zeile ist nie angekommen. Der Satz bleibt hier stehen, weil eine stille
> Korrektur dieselbe Falle ein zweites Mal stellt; gemessen und begründet steht
> es in der U2-Abnahme.

Auf der Seite gemessen: Meta-Description, `og:` und `twitter:description`,
JSON-LD `jobTitle` und `WebSite`, RSS-Kanal und alle vier Hero-Zeilen tragen den
neuen Text. Die OG-Karte aus Produktion ist **byteidentisch** mit der lokal vor
dem Merge geprüften — die Karte entsteht zur Bauzeit, und beide Builds stammen
aus demselben Commit.

### Der Fund der Abnahme: eine `null`, die von der falschen Frage kam

`ops.lastDeploy` und `uptime90d` kamen beide als `null` zurück. Beinahe hätte
genau das hier gestanden — und es wäre falsch gewesen: **`/api/ops` gibt es
nicht.** Der Contract führt `/api/systems/{slug}`; die Antwort auf den falschen
Pfad war ein RFC-9457-Problemdokument, und `jq '{lastDeploy, uptime90d}'` macht
aus einem Körper ohne diese Schlüssel brav zwei `null`.

**Invariante 1 sagt, was eine `null` bedeutet — sie sagt nicht, dass jede `null`
aus dem System kommt.** Eine `0` ist als erfundene Zahl leicht zu erkennen; eine
`null` sieht aus wie Ehrlichkeit und kann trotzdem ein Messfehler sein. Vom
richtigen Pfad kamen die Zahlen sofort:

```
p95Ms        137,5 ms   measuredAt 21:53:19Z
errorRate    0
uptime90d    85,45 %
window       91 Tage · 91 days-Einträge · state live · 0 incidents
```

Der Deploy steht als erster Eintrag in `deploys[]`: `sha 5ab4592`,
`durationSec 1150`, `result ok`. Der Vorgänger `c042823` trägt **dieselben
1150 s** — bei einer Spanne von 867 bis 1553 s in den letzten elf Einträgen ist
das auffällig genug, um es einmal notiert zu haben, und zu wenig, um etwas zu
behaupten. Beim nächsten Deploy nachsehen.

### Die p95 misst wieder nicht die Seite

**137,5 ms**, `measuredAt` **21:53:19Z** — elf Sekunden nach dem Ende des
`deploy`-Jobs. Das Fenster enthält den Container-Tausch, also die mittlere
Kategorie aus der H12c-Abnahme. Kein Wert über die Seite im Ruhezustand.

### Was diese Abnahme nicht beweist

**Der Zeuge lief nicht.** Der Merge ist ohne ihn gelaufen, und damit gibt es über
die Sekunden des Container-Tauschs **keine Aussage** — kein Datenpunkt für
**#304**, weder in die eine noch in die andere Richtung. Die acht bezeugten
sauberen Tausche stehen unverändert bei acht.

`durationSec` hat damit in dieser Abnahme **nur eine Uhr**, nämlich die Pipeline
selbst. Die zwanzigste Kerbe an **#242** bleibt die letzte, die zwei unabhängige
Uhren hatte.

### Der letzte nutzersichtbare Rest der alten Rolle

`/about` ist nach U1 die einzige Seite, die noch „Backend and DevOps engineer"
sagt — `aboutLede`, `en.ts:436`. Gemessen, nicht erschlossen: `/`, `/work`,
`/blog` und `/contact` tragen sie nicht mehr. Der Rest gehört U2, U3, U4 und U6;
das vollständige Kriterium hängt an **U6**.

---


## Wo wir stehen — 24.09.2026, Stufe U beginnt: die Rolle, die der Beleg trägt

Die Seite sagt seit dem ersten Tag „Backend & DevOps Engineer". Der Code
darunter ist mit Claude Code entstanden — die Architektur ist erklärbar, das
Schreiben nicht. Und das Training Log trägt 22 Tracks, von denen ein Teil über
die Ableitung „kann ich schreiben" behauptet und ein zweiter Teil gar kein
System hinter sich hat. Beides sind Behauptungen ohne laufenden Beleg, also
genau das, was die eine Regel dieses Repositories verbietet.

**Stufe U korrigiert das in zehn Phasen, und sie kommt vor I, J, K, L und M.**
Nicht weil der Umbau dringender wäre als die Bewegung, sondern weil eine
falsche Rolle mit jeder weiteren Seite mitwächst, die auf ihr aufsetzt.
Hauptbeleg ist `talos-prod`, der Cluster im eigenen Repository. Die
Entscheidung steht in ADR 0079, der Sitzungsplan liegt in `tmp/` und bleibt
dort.

U0 selbst ist reine Doku: das ADR, `CLAUDE.md`, `docs/build-plan.md`, zwei
Kommentarblöcke und dieser Eintrag. Kein `web/`, kein `api/`, kein `contract/`.

### Der stärkste Fund: das Autorenverbot war nie durchsetzbar, und 16-mal gebrochen

`a359188` hat am 17.08.2026 jedes `Co-Authored-By` verboten. Zwei Messungen
gegen den Baum, beide heute:

- **Nichts hat es je geprüft.** `.githooks/commit-msg` liest nur die erste
  Zeile, `check-repo.sh` führt keine Wortlisten, `selftest.sh` hat keinen Fall
  dazu. Die Definition of Done von PR #15 sagt es selbst: *„n/a, this is a rule
  in a document, not code."*
- **Gebrochen wurde es trotzdem, von einer Oberfläche, die uns nicht gehört.**
  **16 der 24 Dependabot-Squashes auf `main` tragen
  `Co-authored-by: dependabot[bot]`** — GitHubs Squash-Dialog hängt sie an, und
  `main` ist gegen Force-Push gesperrt, also ist keine davon korrigierbar.

Das war der Eintrag weiter unten in dieser Datei (08.09., *„Entweder das
Häkchen beim Mergen, oder die Regel benennt die Ausnahme"*) — **erledigt, und
zwar mit der zweiten Möglichkeit.** Ab jetzt trägt ein Commit, an dem Claude
mitgeschrieben hat, genau `Co-Authored-By: Claude Code <noreply@anthropic.com>`:
Werkzeugname, keine Modellversion, keine Session-Zeile. Autor bleibt G1NG4R.

Die einzigen zwei Commits mit einem Claude-Trailer sind übrigens `dce4110` und
`690a835` vom 16./17.08.2026 — beide **vor** der Regel. Dort, wofür sie
geschrieben war, hat sie gehalten, und das war der eigentliche Schaden: die
Historie ist stumm darüber, wie dieses Repository gebaut wurde.

### Gefunden — beim Prüfen des Umbauplans gegen den Baum

- **Die Sessions-Summe in Anhang D stimmte nicht mit ihrer eigenen Spalte.**
  Sie nannte `~82`, die Spalte summiert `90` (bei `E = 6`) bis `92`. Falsch seit
  **vor** Stufe U. Mit zehn Phasen dazu wäre aus `82 + 10 = 92` eine Zahl
  geworden, die nach Fortschreibung aussieht und keine ist — deshalb ist die
  Spalte summiert worden statt die Summe: `~100`, und `:73`, `:75` und die
  Stundenzahl ziehen nach. Die Prozentangabe „rund 18 % schneller" wird `14 %`,
  weil sie aus genau diesen zwei Zahlen abgeleitet ist.
- **„75 Phasen" stand an sechs Stellen, der Plan-Entwurf nannte zwei.** `:3`,
  `:73`, `:75`, `:93`, `:1017` und Anhang D, dazu die Stundenzahl. `:133` bleibt
  bei 75 — die Zeile beschreibt einen Schnitt, der stattgefunden hat, und ist in
  der Vergangenheit richtig.
- **`check-adrs` meldet nach 0079 achtzig Entscheidungen, nicht 79.** Die `0000`
  der Vorlage zählt mit; der Entwurf hatte die Zahl von heute als Zahl von
  morgen notiert. Ein Abnahmekriterium, das eine Zahl nennt, muss sie einmal
  gemessen haben.
- **`check-adrs` durchsucht `tmp/` mit**, obwohl `.gitignore` es fernhält: sein
  `grep -r` kennt nur `node_modules` als Ausnahme. Eine Planungsdatei, die eine
  noch nicht angelegte ADR-Nummer als Literal nennt, macht `make check` rot,
  obwohl im Repository nichts falsch ist. Ob das Werkzeug `tmp/` überspringen
  sollte, ist eine Entscheidung und kein Nachmittag — **Issue-Kandidat, nicht
  nebenbei gebaut.**

### Die sechs Prämissen, die v3 des Umbauplans nicht überlebt haben

Alle sechs am 24.09. gegen den Baum geprüft, alle sechs korrigiert, bevor eine
Zeile Code entstanden ist. Kurzform, damit die Falle nicht in drei Wochen ein
zweites Mal gestellt wird:

1. Die Spec lag im **getrackten** Baum und liegt jetzt in `tmp/`.
2. Die geplante ADR-Nummer war längst vergeben — und `check-adrs` hätte das nie
   gemeldet, weil Regel 1 nur prüft, *ob* eine Nummer existiert.
3. Das Abnahmekriterium „die alte Rolle steht nirgends mehr" war der ersten
   Phase zugeordnet und ist dort nicht erfüllbar; es gehört ans Ende der Kette.
4. Ein Slug aus Stufe B hängt an deutlich mehr Stellen als an den zwei
   Dateien, die der Plan nannte.
5. Der Build-Plan brauchte nicht einen Eingriff, sondern neun.
6. Offen war nie, **ob** die Co-Author-Zeile entsteht, sondern **welche Form**
   sie hat. Die Standardform nennt Modell und Kontextgröße und wechselt pro
   Sitzung; festgelegt ist jetzt der Werkzeugname.

### Verschoben — bewusste Entscheidung

- **Die Triage der Stufe H läuft nach U9, nicht vorher.** Heute stehen **108
  Issues offen**. #381 hat den Tracker am 21.09. zum ersten Mal seit der
  Stufe-F-Triage als Ganzes gelesen und dabei dreizehn Issues gefunden, deren
  Phase längst durch ist — die Aufräumarbeit dahinter ist also bekannt und
  beziffert. Der Umbau hat trotzdem Vorrang, weil jede Seite, die vorher
  entsteht, die falsche Rolle mitträgt. Diese Zeile steht hier, damit die
  nächste Sitzung nicht doch damit anfängt.
  *Ursprungsphase: H13a-Abnahme · verschoben am 24.09.2026 nach U9.*

### Issues, die Stufe U ohnehin berührt

Nicht geschlossen, nur notiert — die Triage kommt nach U9.

| # | Was | Phase |
|---|---|---|
| #384 | der README-Status steht seit 29 Tagen auf Stufe F; Zeile 3 daneben trägt die alte Rolle | U1 |
| #193 | ein Post zitiert einen deutschen ADR als Beleg für einen englischen Leser | U2 — der Post fällt weg |
| #359 | `/blog/kein-post` und `/work/kein-system` rendern nur im Browser | U2 |
| #297 | Rot steht zweimal auf der Case Study | U6 |
| #221 | das Sprachblatt will einen dritten localStorage-Key, Invariante 9 erlaubt zwei | U8 |

---

## U1 · 24.09.2026 — Titel und kurze Texte: der Kommentar zählt seine eigenen Leser falsch

Sieben Dateien, alle Text. Die fünf Rollen-Zeilen aus A11, dazu Headline und
Stack-Zeile des Heros. Kein `api/`, kein `contract/`, keine Migration.

### Der stärkste Fund: zwei Kommentare in `site.ts` zählen zu niedrig, beide

`site.ts` erklärt über beiden Konstanten, **warum** sie dort stehen und nicht am
Ort ihrer Verwendung — und begründet das mit einer Zahl von Lesern. Beide Zahlen
sind zu klein:

- **`SITE_DESCRIPTION` sagte „THREE THINGS READ IT", es sind fünf.** Gezählt:
  `<meta name="description">` im Layout, drei Felder in `lib/seo/pages.ts`
  (`og:description`, `twitter:description`, der OG-Alt-Text), das JSON-LD
  `WebSite`, der RSS-Kanal in `lib/seo/feed.ts` und die Social Card.
- **`jobTitle` sagte „Two things read it", es sind drei.** `PostAuthor.tsx:30`
  druckt `Tim Seil — <jobTitle>` unter jeden Log-Beitrag und stand in keiner
  Aufzählung.

**Das Muster ist dasselbe wie bei jedem toten Verweis der Phase H9c: ein
Kommentar, der eine Menge aufzählt, wird nicht mitgepflegt, wenn die Menge
wächst.** Der Sitzungsplan hatte den ersten Fall selbst gefunden — und beim
Korrigieren selbst zu niedrig gezählt, vier statt fünf. Eine Zahl in einem
Kommentar ist eine Behauptung wie jede andere und wird genauso gemessen.

### Gefunden

- **Die 62-px-Headline nimmt bei 1081 px vier Zeilen, das Blatt erwartet drei.**
  *Intermediate Widths:135* sagt „drei Zeilen brauchen 380"; gemessen ist die
  Hero-Spalte dort **449 px breit** und der Satz steht trotzdem vierzeilig.
  **Nicht von U1 verursacht** — alter und neuer Satz nehmen beide vier Zeilen.
  Blatt-Abweichung ohne Eintrag, Issue-Kandidat für die Triage nach U9.
- **Kein Umbruch dieser Phase kostet eine Zeile.** An allen sieben Prüfbreiten
  gemessen, alter Text gegen neuen im selben DOM: Eyebrow, Headline, Stack-Zeile
  und Verfügbarkeit brechen **identisch** um — 1/2/1/1 bei 1440, 2/2/2/2 bei 390.
  Die Erwartung war „das Eyebrow wird kürzer, der Fall ist entschärft"; gemessen
  ist er unverändert, weil er bei 390 auch vorher schon zweizeilig war (#293).
- **`home.spec.ts:292` trägt die Headline wörtlich** und ist der einzige Test im
  Baum, den eine Textänderung dieser Phase rot macht. A2 hatte `jsonld.test.ts`
  genannt — das geht als einziges der beiden **nicht** rot: sein Literal ist ein
  selbstgebautes Beispiel, das nie gegen `AUTHOR.jobTitle` vergleicht. Es trüge
  den alten Rollensatz sonst als zehnte Fundstelle weiter, die A11 nicht führt.
  Der Wert ist jetzt erkennbar synthetisch und behält sein `&`, denn geprüft
  wird das Escaping des Kaufmanns-Und, nicht der Berufstitel.
- **`words.ts:49` zitierte den Verfügbarkeitssatz falsch** — „open **for**
  backend and infrastructure work" gegen „Open **to** …" im Wörterbuch. Der
  Kommentar war von seiner Quelle weggedriftet, **bevor** die Quelle sich
  geändert hat. Kein `grep` findet so etwas: das Zitat ist über zwei Zeilen
  umgebrochen. Die zweite Stelle derselben Art steht in `Hero.tsx:28`.
- **`README.md:25` steht auf Stufe F** und ist seit U0 zusätzlich über die
  Stufenzahl falsch — der Plan führt vierzehn Stufen, nicht dreizehn. U1 fasst
  die Zeile **nicht** an; sie gehört zu #384 und in die Triage nach U9.
- **`aboutLede` trägt die alte Rolle weiter, und das ist so gewollt.** `/about`
  ist nach U1 die einzige Seite, die noch „Backend and DevOps engineer" sagt —
  U4 räumt sie. Die Seite ist zwischen U1 und U6 in sich uneinheitlich; ADR 0079
  nennt den Preis unter „Was das kostet".

### Nicht fällig gewesen

`make gen` — `web/e2e/oracle/home.gen.json` trägt ausschließlich Geometrie
(`box-width`, `track-count`) und kein Textliteral. Geprüft, nicht vermutet.

---

## Zwischendurch — 23.09.2026: die Welle vom 21.09. als ein PR, und das Ablaufdatum, das genau richtig lag

Fünf Dependabot-PRs (#390–#394), alle fünf grün und `CLEAN`, alle auf derselben
Basis `37ffcc6`, sechs berührte Dateien ohne eine einzige Überschneidung. Sie
sind **nicht einzeln gemergt worden, sondern als einer**: `git cherry-pick` auf
einen Branch, ein Lauf, ein Deploy. Fünf Merges wären fünf volle Läufe gewesen,
und die Welle vom 20.09. hat aufgeschrieben, was dabei passiert, wenn sie zu
eng liegen — eine Concurrency-Gruppe hält einen laufenden und einen wartenden
Lauf, der dritte bricht den wartenden ab.

**Keiner der fünf hat einen `make gen`-Commit gekostet**, und das war vorher
ausrechenbar: `stack.gen.json` trägt `major.minor`, also bleibt
`Loki 3.7.7 → 3.7.8` die Zeile `Loki 3.7`; Go wird aus `api/go.mod` gelesen,
nicht aus dem Dockerfile; `next` und `react` aus `dependencies.*`, und jedes
Mitglied der web-Gruppe ist `devDependency` oder eine reine Lockfile-Bewegung.
`check-contract` hat es bestätigt: kein Drift.

### Drei Zahlen, gemessen statt angenommen

- **Go bewegt sich nicht.** Beide golang-Digests tragen `GOLANG_VERSION=1.26.8`,
  aus dem Config-Blob der Registry gelesen. #392 ist ein Alpine-Rebuild.
- **Das Bundle bewegt sich nicht.** `@next/mdx` ist der MDX-Loader, und #237
  lässt ~4 KB von 150 000. Beide Seiten heute im selben Baum gebaut und nach der
  Methode aus ADR 0050 gemessen: **145 900 B, beide**, acht Dateien, Chunk für
  Chunk dieselben Namen.
- **Der Traefik-Kommentar war falsch, und zwar länger als diese Welle.**
  `compose.lab.yaml` sagte `# traefik v3.7.11`. Aus den OCI-Labels gelesen sind
  **beide** Digests v3.7.13 — der neue und der, der seit #341 auf `main` stand.

### Der Fund: ein Versionskommentar in einer Compose-Datei hat keinen Leser

`check-pins` geht über `.cosign-image` und `tools/*.sh`. Ein `# name vX.Y.Z`
über einem Image-Pin in `compose*.yaml` wird von nichts gelesen — deshalb konnte
die Zeile zwei Wochen falsch stehen, ohne dass ein Lauf rot wurde. Dependabot
bewegt den Digest und lässt den Kommentar liegen; das ist kein Fehler des Bots,
der Kommentar ist unserer. Ob daraus eine Prüfregel wird, ist eine Entscheidung
und kein Nachmittag — **Issue-Kandidat, nicht nebenbei gebaut.**

### Das Ablaufdatum hat getan, wofür es da war

`images` wurde rot, und nicht wegen der Welle: `.trivyignore` trug
CVE-2026-14456 mit `exp:2026-09-23`. Der Eintrag lief an genau diesem Morgen ab,
Trivy meldete wieder 2× HIGH auf openssl im web-Image — das ist das Verhalten,
das der Kopf der Datei bestellt, keine Überraschung.

Der Eintrag hatte am 26.08. aufgeschrieben, warum nicht gebumpt wurde
(`node:24-alpine`, `node:lts-alpine`, `node:24-alpine3.22` trugen alle 3.5.7-r0
oder älter) und was zuerst zu versuchen sei, wenn er rot wird: „bumping the
digest, not extending the date." **Beides war heute richtig.** Aus der
apk-Datenbank der Basisschicht gelesen:

```
bisher gepinnt   d32cdf6   alpine 3.24.1   libcrypto3/libssl3 3.5.7-r0
node:24-alpine   ebfe2f9   alpine 3.24.2   libcrypto3/libssl3 3.5.8-r0
```

Der Rebuild kam **an dem Tag, an dem der Eintrag auslief** — die vier Wochen
waren die richtige Schätzung. `.trivyignore` hält jetzt wieder keinen Eintrag,
und Trivy meldet 0 statt 2.

Das ging als **eigener PR** vor die Welle, nicht als sechster Commit in ihr: der
Wellen-Titel behauptet, keine Version zu bewegen, die die Seite liest, und ein
Basis-Image-Tausch hätte den Satz falsch gemacht. Dazu ist alpine 3.24.1 → 3.24.2
unter `sharp`/`libvips` die einzige Änderung des Tages mit echter
Laufzeitreichweite — und ihr Fehlermodus ist auf einem PR gar nicht abgedeckt,
weil `quickstart` nur auf `main` läuft. Es lief dort grün.

### #354 zum dritten Mal, diesmal vor dem Push

Der erste Titel des Fix-PRs war **73 Zeichen mit ` (#397)`**, um genau eines zu
lang. `tools/check-pr-title.sh` hat es vor dem Öffnen gesagt, nicht die rote CI
danach — das ist der Unterschied zum 08.09. und zum 20.09.

### Der Zeuge, zweimal

Der erste Lauf war **zwei Stunden zu früh** und lief in seine Reißleine: 1800 s,
3600 Anfragen, alle 200 — und trotzdem `✗ this window is not the deploy`. Genau
das ist die Bauart: ein zu früh gestarteter Zeuge wird rot, nicht fälschlich
grün. Nebenbei ist das die bisher längste Ruhezustandsmessung, ohne einen
einzigen Nicht-200 und ohne Abriss.

Der zweite lag richtig: **1568 Anfragen je Pfad, alle 200**, quer durch den
Tausch. Mit dem Fenster von #397 davor (je 380, alle 200) sind das **zwei
saubere Deploy-Fenster an einem Tag** — zwei Stichproben mehr für #304, das
festhält, dass zwei nicht reichen.

### Was offen bleibt

- `up{job="loki"}` nach dem 3.7.8-Tausch ist von außen nicht messbar; der Weg
  liegt im Docker-Netz des Hosts. `quickstart` hat bewiesen, dass das Image von
  Null hochkommt — die Bestätigung auf dem Host ist ein eigener Schritt.
- Der Versionskommentar über einem Compose-Pin hat keinen Leser. Issue-Kandidat.

---

## Zwischendurch — 21.09.2026: der Tracker als Ganzes gelesen, zum ersten Mal seit der F5-Triage

**109 offen, nicht 100.** Die erste Abfrage lief mit `--limit 100` in ihr eigenes
Limit und verschwieg neun Issues — ausgerechnet #5 bis #13, die neun
Design-Korrekturen aus Kapitel 7. Eine Liste, die schweigend abschneidet, ist die
billigste Art, etwas zum zweiten Mal zu finden.

Die Bilanz der 109: **29 sind heute im Repository machbar**, 46 hängen an einer
Phase (21 davon die K1-Korrekturen, die per Bauart erst dort geschlossen werden),
16 brauchen den Host, 15 sind Entscheidungen, 3 brauchen Produktionsmessungen.

### Der stärkste Fund: dreizehn Issues warten auf eine Phase, die schon durch ist

`#35` → G1 · `#66` → F2/F5 · `#183`, `#184` → F3 · `#193`, `#242` → H2 ·
`#224` → G5 · `#230`, `#241` → G7 · `#245` → H4 · `#290` → H5 · `#206` → H8 ·
`#231` → H8/H13. Der älteste ist **24 Tage** über seiner Phase, der jüngste vier.
Elf davon haben eine vollständige Stufen-Triage überstanden — Stufe G schloss am
29.08. —, und keine hat sie gefunden, **weil eine Triage `backlog.md` liest und
diese Einträge längst dort heraus waren**. Sie waren zu Issues befördert worden,
also genau dorthin, wo ein Eintrag sicher sein soll.

Die Lücke ist damit nicht die Backlog-Regel. Sie ist, dass **nichts den Tracker
gegen den Plan liest**: ein Issue, das eine Phase nennt, trägt eine Frist, die
niemand ansieht. Aufgeschrieben als **#381**, ohne Prüfregel — die ist erst
offensichtlich, wenn die dreizehn durch sind, weil ein Drittel sich vermutlich
von selbst schließt.

### Zwei Issues, deren Prämisse sich nicht nur überlebt, sondern umgedreht hat

- **#96, das Platzhalter-Favicon.** `web/public/favicon.svg` hat genau einen
  Commit, `844feca` aus Stufe D1, und der Kommentar darin nennt seinen eigenen
  Nachfolger: „G3 owns the final artwork." G3 ist durch, G4 bis G7 auch, ganz
  Stufe H bis H13a. Das Issue wurde eröffnet, „damit der Platzhalter nicht
  stillschweigend die Antwort wird". Er ist es geworden.
- **#157, `web` erreicht die `api` über einen Namen, den ihr Zwilling nicht
  trägt.** Der Body sagt „Keine Seite liest die API serverseitig" und „ab Stufe G
  schon". Stufe G ist durch: `apiTarget()` in `lib/http/url.ts` gibt serverseitig
  `http://api:8080` zurück, und `lib/api/client.ts:149` hat Aufrufer über
  `systems`, `health`, `training`, `contributions`. Acht saubere Tausche in Folge,
  drei bezeugt, kein einziger 500er — **Beleg, kein Beweis**, und dieselbe Lücke,
  die #304 benennt.

### Drei Reparaturen, jede gegen ihren kaputten Fall gemessen

- **Die Konstantzeit-Prüfung maß die Maschine (#360).** Sie nahm 50 000
  Iterationen fünfmal und behielt die beste. Siebzehn Millisekunden sind viele
  Scheduler-Quanten, also wird neben acht Playwright-Workern **jede** der fünf
  Runden unterbrochen. Nachgemessen auf sechzehn Kernen mit 32 Lastschleifen:
  **fünf Fehlschläge in zwanzig Läufen**, jedes Mal ein anderes Paar. Jetzt misst
  sie Stöße von 256 Iterationen und behält den billigsten — Kontention kann einen
  Stoß nur langsamer machen, nie schneller, also ist das Minimum ein Boden per
  Arithmetik statt per Annahme. **Fünfzig von fünfzig grün** unter derselben Last,
  bei gleichem Preis (256 000 Iterationen je Fall gegen 250 000; 0,55 s gegen
  0,51 s). Die 2x-Schranke bleibt: eine, die eine verdrängte Goroutine fasst,
  fasst auch einen echten Kurzschluss.
- **Der 404-Test griff in den Suspense-Tausch.** Beide Zugriffe warten jetzt mit
  `settled(page, NOT_FOUND_REGIONS)` — die Liste, die `streaming.ts` genau dafür
  hält. Neu als **#382**, weil der Fund einen roten `main` gekostet hat.
- **#376 ist lokal reproduzierbar, und zwar deterministisch.** Das Issue hielt
  fest, der Zeitpunkt der Momentaufnahme auf so einem Übergang sei *nicht
  gemessen*. Jetzt ist er es: gegen den lokalen Produktionsbuild, über den
  `SEE ALSO`-Link von `/imprint` nach `/privacy`, liest die Zeile an **allen
  sieben Breiten** `GET /imprint · http/1.1`. Der Pfad ist keine Messung des
  Browsers, sondern eine Tatsache über das Dokument — er kommt jetzt von der
  Seite, und der Cache ist nach ihm geschlüsselt.

### Das Tor maß eine Zeichenkette, die niemand je sieht (#354)

`tools/check-pr-title.sh` setzt jetzt `<Titel> (#N)` zusammen und gibt das an
denselben `commit-msg`-Hook. **Das Suffix ist so lang wie die Nummer**: fünf
Zeichen bei `(#1)`, sieben bei `(#370)`, weshalb es zusammengesetzt und nicht
angenommen wird. Neun Fälle im Selftest, darunter die zwei Längen, die wirklich
durchgegangen sind — #352 mit 66 Zeichen wurde 73 auf `main`.

### Der Leichenfund auf Port 8731

Ein abgebrochener Lauf ließ einen `python3 -m http.server` auf 8731 stehen. Der
nächste Lauf konnte den Port nicht binden, und **siebzehn** verify- und
witness-Fälle wurden auf einen Schlag rot — keiner nannte den Port. `curl` gibt
bei einer 404 den Exit-Code 0 zurück, also war die Bereitschaftsprüfung mit dem
fremden Server zufrieden und winkte den Block durch, damit er einzeln scheitert.
Sie liest jetzt die `sha` zurück und sagt, wo man nachsieht.

**Ob das die Eins-von-Fünf aus #291 ist, steht nicht fest** — vier saubere Läufe,
dann hat die Jagd den eigenen Baum unter sich wechseln sehen, und vier sind keine
Aussage. Es ist ein Mechanismus, der genau das gemeldete Bild erzeugt, und ab
heute meldet er sich selbst. #291 bleibt offen.

### Gefunden — nebenbei

- **Playwright-Browser fehlten nach dem Dev-Bump.** #374 hat `@playwright/test`
  bewegt, und `chromium_headless_shell-1243` lag nicht im Cache: sieben
  Fehlschläge, die wie ein Testfehler aussehen und ein fehlender Download sind.
  In CI trägt das der Setup-Schritt; lokal trägt es niemand. Keine Prüfregel —
  noch kein Vorfall, nur eine Viertelstunde.
- **`.decision-table`s tote Regel stand nie dauerhaft auf 78.** Sie stand dort für
  fünf Commits und hat seither **elf weitere Zeilennummern** gesehen; heute ist es
  479. Vier Stellen zitierten unverändert `layout.css:78`. Zwei davon sind lebende
  Kommentare und nennen jetzt die Regel; ADR 0055 behält seine 78, weil eine ADR
  festhält, was an einem Tag geschrieben wurde — korrigiert wird im späteren
  Dokument, so wie ADR 0040 es mit ADR 0028 hält.

### Entscheidungen, die anstehen

#186 · #302 · #292 · #353 · #205 · #296 · #323 · #243 · #303 · #35 · #45 · #14 —
je eine Vorlage mit Empfehlung, keine davon nebenbei gebaut.

Offen und ausdrücklich: **#295 wollte die Spalte in `docs/design/INDEX.md`.**
Die Datei sagt über sich selbst, sie sei „die einzige Datei hier, die wir selbst
schreiben"; `CLAUDE.md` sagt „Nichts in `docs/design/` ändern". Die Spalte steht
deshalb in Kapitel 7 des Build-Plans, und `INDEX.md` bleibt unberührt, bis eine
der beiden Regeln gewinnt.

---

## Zwischendurch — 20.09.2026: die Dependabot-Welle vom 14.09., und React steht gar nicht in der `package.json`

Sechs PRs, seit dem 14.09. um 05:17Z offen. Vier grün und `CLEAN`, zwei rot —
und **beide roten aus demselben Grund, den `.github/dependabot.yml` selbst
vorhergesagt hat**: Versionen werden zur `make gen`-Zeit aufgelöst (ADR 0012),
Dependabot kann `make gen` nicht laufen lassen, also fällt jeder Bump, der ein
`major.minor` aus `stack.yaml` bewegt, über `api/internal/seed/stack.gen.json`.

| PR | Bump | Zustand |
|---|---|---|
| #375 | `github/codeql-action` 4.37.9 → 4.38.0, dreimal | grün |
| #372 | `distroless/static` Digest, api-Runtime-Base | grün |
| #371 | `prom/prometheus` v3.13.2 → v3.13.3 | grün |
| #374 | dev: `@redocly/cli`, `typescript-eslint` | grün |
| #370 | `pgx/v5` 5.10.0 → 5.11.0 | rot: `check` + `title` |
| #373 | `react`/`react-dom` 19.2.8 → 19.3.0 | rot: `check`, später ersetzt durch #380 |

`main` hatte seit dem 14.09. keine der betroffenen Dateien angefasst. Kein
einziger echter Konflikt — die Welle lag sechs Tage, weil niemand hinsah, nicht
weil etwas im Weg stand.

**#371 blieb grün, weil ein Patch die Seite nicht bewegt.** `stack.gen.json`
trägt nur `major.minor`; `Prometheus 3.13` bleibt `Prometheus 3.13`. Dieselbe
Zeile in `dependabot.yml` sagt das seit #176 voraus, und es stimmt.

**Die beiden roten sind nur an `check-contract` gescheitert**, und
`check-go`/`check-lint`/`check-web` stehen in `make check` davor. Der Go-Code
kompiliert also mit pgx 5.11, und #373 hatte zusätzlich ein grünes `e2e` —
Playwright gegen die echte Lockfile mit React 19.3.

### #354 zum zweiten Mal, und diesmal ohne Schaden

#370s Titel ist **81 Zeichen**, der Wächter begrenzt auf 72. Weit genug
darüber, dass die sieben Zeichen von ` (#370)`, die niemand misst, keine Rolle
spielen — genau wie am 08.09. Der neue Titel wurde auf 52 gesetzt, damit die
Lücke auch nicht auffällt.

### Der Fund: die React-Version auf der Seite hat kein laufendes System hinter sich

#373 sollte gegen das Bundle-Budget gemessen werden, bevor er durchgeht — #237
stand bei 143 KB von 150 KB, und `make bundle-size` läuft in **keiner** CI.

Erstes Hindernis: **`make bundle-size` ist auf `main` rot**, und zwar an #301 —
`static/chunks/35_l6rwk4aatr.js` trägt Framework- und eigene Module, die
Zuordnung bricht. Die Gesamtzahl entsteht im Skript aber *vor* der Zuordnung,
also wurde sie daneben ausgerechnet: dieselbe Quelle (`<script src>` des
gebauten Dokuments minus Polyfills, `gzip -9`), nur ohne die Aufteilung.

```
next 16.3.4, react 19.2.8   145900 B initial JS von / , 8 Dateien
next 16.3.4, react 19.3.0   145900 B initial JS von / , 8 Dateien
next 16.3.5, react 19.3.0   145900 B initial JS von / , 8 Dateien
```

**Byte-identisch, über drei Kombinationen.** Das ist kein Messfehler, und der
Grund ist der eigentliche Fund:

```
$ grep -o '19\.3\.0-canary[^"]*' web/.next/static/chunks/*.js | ...
  7 × 19.3.0-canary-cbb046ab-20260731     # bei react 19.2.8 in node_modules
```

**Next 16.3.4 liefert sein eigenes React mit.**
`node_modules/next/dist/compiled/react-dom` ist
`19.3.0-canary-cbb046ab-20260731`, und genau dieser String steht in den
ausgelieferten Chunks — auch dann, wenn in `node_modules/react` die 19.2.8
liegt. **16.3.5 liefert dieselbe Canary**, deshalb bewegt auch der Next-Patch
die Zahl nicht. Der App Router zieht die mitgelieferte Kopie, nicht die aus der
`package.json`.

Damit gilt: **`stack.yaml` liest `dependencies.react` aus `web/package.json`,
und das ist eine Deklaration, kein laufendes System.** Die Seite behauptete
„React 19.2", während im Browser eine 19.3-Canary lief. Der Bump macht die
Behauptung zufällig richtiger, nicht nachweislich.

`docs/build-plan.md:169` wusste es schon — „React 19.2 (Canary-Kanal), nicht
selbst pinnen, Next bestimmt". Der Eintrag in `stack.yaml` hat diesen Satz nie
abgebildet. Das ist die eine Regel aus `CLAUDE.md` an ihrer dünnsten Stelle: die
Zahl hat eine Quelldatei, aber kein System, das sie produziert. **Issue-Kandidat
für die nächste Triage**, und keine Reparatur, die in einen Bump-PR gehört.

Nebenbei: die 143 KB aus **#237** sind heute **145,9 KB**. 4100 B bis zum
Budget, und React 19.3 verbraucht davon keines.

### Der Titel-Wächter entscheidet per Rennen, und heute hat er beide Ausgänge gezeigt

`pr-title.yml` hört auf `opened, edited, reopened, synchronize` und hat
`concurrency: pr-title-${{ github.ref }}` mit `cancel-in-progress: true`. Wer
einen Commit pusht und danach den Titel setzt, löst **zwei** Läufe aus — und
wenn beide in dieselbe Sekunde fallen, überlebt einer, und welcher, ist nicht
bestimmt.

```
#370  14:11:03Z  zwei Läufe   → der mit dem ALTEN Titel überlebte, ✗ 81 Zeichen
#380  16:53:38Z  zwei Läufe   → der mit dem NEUEN Titel überlebte, ✓ 57 Zeichen
```

Bei #370 stand damit ein roter Pflicht-Kontext gegen einen Titel, den es nicht
mehr gab. Die Reparatur ist dieselbe wie am 08.09.: Titel ändern und byte-genau
zurück, dann läuft `title` allein und die anderen elf Check-Runs bleiben stehen.
Zwei Sekunden Arbeit, wenn man weiß, wonach man sieht — und eine halbe Stunde
Suche, wenn nicht, weil der rote Lauf einen Titel zitiert, der in der Oberfläche
nirgends mehr steht.

**Die Reihenfolge ist die billige Gegenmaßnahme**: erst pushen, den Lauf
ankommen lassen, dann den Titel setzen. Sie kostet nichts und nimmt dem Rennen
die Gleichzeitigkeit. Aufgeschrieben, weil die Regel sonst beim nächsten Mal neu
gefunden wird — #354 zählt die Zeichen, dieser Eintrag zählt die Ereignisse.

### #373 hat den Merge von #374 nicht überlebt, und das war der bessere Ausgang

Zwei Minuten nach #374 hat Dependabot **#373 geschlossen und als #380 neu
geöffnet** — dieselbe Gruppe, neu aufgelöst gegen das bewegte `main`, jetzt mit
**drei** Updates: `react`, `react-dom` und zusätzlich **`next` 16.3.4 → 16.3.5**.
Genau das, was der Eintrag vom 08.09. für #344 → #351 festgehalten hat, und aus
demselben Grund die bessere Variante: die Lockfile wird neu gebaut, nicht aus
einer veralteten Basis gemergt. Die PR-Nummer überlebt es nicht, die Arbeit auf
dem alten Branch auch nicht.

Der Next-Patch ändert am Seed nichts — `stack.gen.json` trägt `major.minor`,
`Next.js 16.3` bleibt `Next.js 16.3`.

**Was dabei auffiel und bleibt:** `next` steht jetzt auf 16.3.5, `@next/mdx` und
`eslint-config-next` auf 16.3.4. Drei Pakete, die bisher immer dieselbe Zahl
trugen, tragen zwei — weil Dependabots Gruppen sie trennen: das eine ist
production, die beiden anderen development. Keine Prüfregel hält sie zusammen,
und keine hat je eine gebraucht, weil die Gruppen bis heute im Gleichschritt
liefen. Nächsten Montag räumt die Dev-Gruppe es vermutlich selbst ab. Wenn nicht,
ist es eine Zeile in `check-versions.sh` — aber erst dann, denn eine neue
Prüfregel braucht einen Vorfall, und das hier ist noch keiner.

### Zwei Commits auf `main` haben nie einen Lauf bekommen — und das war kein Fehler

Die vier grünen wurden in acht Sekunden gemerged, 14:11:06Z bis 14:11:14Z. Was
daraus wurde:

```
14:11:06  c363e0d  #375  in_progress  →  läuft, deployt
14:11:09  d860968  #372  cancelled    ←  um 14:11:13, ohne je zu starten
14:11:12  799c851  #371  cancelled
14:11:14  a0b439c  #374  pending      →  läuft danach, deployt
```

`ci.yml:69-71` setzt `cancel-in-progress` nur für `pull_request`, und daraus
war hier die Erwartung abgeleitet worden, auf `main` würden sich vier Läufe
hintereinander stellen. **Das tun sie nicht.** Eine Gruppe hält *einen*
laufenden und *einen* wartenden Lauf; kommt ein dritter dazu, wird der wartende
abgebrochen. `cancel-in-progress: false` schützt den laufenden, nicht den in
der Schlange.

Das Ergebnis ist hier richtig — `a0b439c` enthält alle vier Bumps, und was
deployt wird, ist dieser Baum. Aber zwei Dinge folgen daraus, die vorher
niemand aufgeschrieben hatte:

- **Ein Commit auf `main` kann ohne jeden Lauf bleiben.** Kein `check`, kein
  `e2e`, kein Image in der GHCR unter seinem Tag. Wer annimmt, zu jedem
  `main`-Commit gäbe es ein Image, zum Zurückrollen etwa, liegt ab heute falsch.
- **Wäre einer der übersprungenen Commits kaputt gewesen, hätte es der Lauf des
  *nächsten* gemeldet** — und die Ursache läge dann in einem Commit, den der
  rote Lauf nicht nennt.

Wer das nicht will, merged nicht in acht Sekunden, sondern wartet jeden Lauf ab.
Das ist die ganze Gegenmaßnahme, und sie kostet nur Geduld.

### Und ein roter `main`, der keinem Bump gehört

Der Lauf für `a0b439c` fiel mit **`2510 passed, 1 failed`**:

```
[w1024] › e2e/notfound.spec.ts:70 › markup in the address is printed, never executed
  strict mode violation: locator('.nf-fact-path') resolved to 2 elements
```

**Das Repository beschreibt dieses Rennen selbst.** `web/e2e/streaming.ts:127-131`:
seit H10b liegt der Router-Trace der 404 hinter `<Suspense>`, der Fallback
rendert dieselbe Tafel wie die Antwort, „both copies are in the document during
the swap … its count is 2 during the swap and 1 either side". `RouterTrace.tsx:40`
ist die einzige Stelle im Baum, die `.nf-fact-path` erzeugt — zwei Treffer sind
also Fallback und Antwort gleichzeitig.

Dafür hält `streaming.ts` `NOT_FOUND_REGIONS` bereit. **Beide Tests in
`notfound.spec.ts`, Zeile 63 und Zeile 88, greifen trotzdem direkt auf den
Selektor zu**, ohne auf das Ende des Tauschs zu warten. Zeile 88 hat das Rennen
nach 511 ms verloren; Zeile 63 kann es genauso verlieren und hat es nur noch
nicht getan. **Issue-Kandidat**, und die Reparatur ist eine Zeile pro Test, kein
Umbau — das Werkzeug dafür liegt schon in der Datei nebenan.

Kein Zusammenhang mit der Welle: #372 und #371 fassen `web/` nicht an, #374 sind
Dev-Abhängigkeiten, und der Lauf davor (`c363e0d`) war grün bis `deploy`.

Die Folge war aber eine echte: **`deploy` hängt an `e2e`**, also blieb Produktion
auf `c363e0d` stehen, und die Bumps aus #372, #371 und #374 lagen gebaut und
signiert da, ohne ausgeliefert zu sein. Ein Neulauf von `a0b439c` wäre der
falsche Griff gewesen — er hätte den älteren Baum ausgeliefert, während `cfca959`
mit allem drin schon in der Schlange stand.

---

## Wo wir stehen — 20.09.2026, H13a abgenommen: `v0.38.0` steht, und zwei Uhren sagen dasselbe über #242

`7244a12` läuft, **`v0.38.0`**. Merge **11:02:35Z**, Deploy gemeldet 11:16:35Z,
der api-Prozess läuft seit **11:16:50.096Z**. Uhrzeit mit `date -u` gelesen;
11:02Z liegt knapp dreizehn Stunden vor dem Dokploy-Fenster.

Der `feat:`-Titel hat wieder getan, was er soll: `v0.37.0` → **`v0.38.0`**,
Minor. Der Squash hat das `(#378)` gesetzt.

`check-deployed`: **8 Behauptungen, 1 nicht hier gestellt** — die Host-Seite, wie
immer. Beide Image-Digests aus `7244a12` gebaut.

### Der Zeuge stand davor, zum zweiten Mal in Folge

```
/              837 Anfragen   837 × 200
/api/health    837 Anfragen   837 × 200
✓ every answer was 200
```

Vierzehn Minuten am Stück, eine Anfrage pro Sekunde und Pfad, quer über den
Neustart um 11:16:50. **Achter sauberer Tausch in Folge, dritter bezeugter.**
Für **#304** wieder ein Datenpunkt und keine Antwort: in diesem Fenster ging
keine einzige Anfrage verloren. Vier Sekunden tragen keine Probe.

### Zwei unabhängige Uhren, dieselbe Zahl — die 20. Kerbe an #242

`ops.lastDeploy.durationSec` meldet **837 s**. Der Zeuge lief **837 s**. Das ist
kein Zufall und auch kein Fehler: beide messen dasselbe Intervall, vom Merge bis
zum Container-Tausch. Der Tausch selbst dauerte Sekunden — der Zeuge hat ihn
überquert, ohne eine Anfrage zu verlieren.

**Damit ist #242 nicht mehr nur erschlossen.** Neunzehn Kerben lang stand die
Behauptung „`durationSec` misst die Pipeline, nicht den Deploy" auf einer
einzigen Quelle, nämlich der Pipeline selbst. Jetzt sagt eine zweite, von ihr
unabhängige Uhr dieselbe Zahl.

### Die p95 misst wieder nicht die Seite

**180,25 ms**, `measuredAt` gleich `startedAt` — das Fenster enthält den Tausch
*und* 837 Anfragen pro Pfad aus meinem eigenen Zeugen. Das ist die mittlere
Kategorie aus der H12c-Abnahme, und sie ist hier besonders deutlich: der Zeuge
ist in diesem Fenster praktisch der ganze Verkehr.

### Das Tor ist in Produktion zu

Gegen `https://timseil.dev` gemessen, ein Aufruf je Modus:

```
/error-drill/render   404
/error-drill/stream   404
/error-drill/closed   404
```

`compose.yaml` setzt `DEV_ERROR_DRILL` nie, und das Image wird ohne sie gebaut.

### Verschoben aus der H13a-Abnahme

- **#186 in Produktion auslösen** — erledigt am 26.12.2026, ohne Drill: eine
  echte 500 hat den Weg belegt. Der hier notierte Handgriff hätte nicht
  gereicht, `compose.yaml` reicht die Variable nicht an `web` weiter.
- **H13b** — `global-error.tsx`, das zweite Root-Layout als Auslöser, der
  Breiten-Sweep der 500 und der Galerie-Eintrag.

---

## Wo wir stehen — 20.09.2026, H13a gebaut: der Status und die Seite schließen sich aus

Die 500 steht, sie rendert in der echten Chrome, und `onRequestError` hat zum
ersten Mal gefeuert. Gemessen gegen den lokalen Produktionsbuild
(`npm run build && npm run start`, Port 3200) — nicht gegen `next dev`, das sein
eigenes Overlay über jede Fehlergrenze legt. `make check` grün, 874 Unit-Tests,
77 e2e über alle sieben Breiten.

### Der stärkste Fund: Status und gestaltete Seite schließen sich aus

Drei Messungen derselben Route:

| Wo der Wurf landet | Status | Bytes | gestaltete Seite |
|---|---|---|---|
| vor dem ersten Byte | **500** | 21 B Klartext `Internal Server Error` | erscheint **nie** |
| im Suspense-Loch | **200** | echtes Dokument, ~22 700 B, mit Chrome | clientseitig, **in der Chrome** |
| oben im Baum nach leerer Hülle | **200** | `__next_error__`, leerer Body | clientseitig, **ohne** Chrome |

Unter `cacheComponents` liest jede echte Seite ihre Daten in einem Suspense-Loch.
**Zeile zwei ist der Normalfall — jeder echte Renderfehler dieser Site antwortet
200.** Deshalb hat der Drill zwei Modi: einer mit nur einem hätte bewiesen,
welche Hälfte sein Autor zufällig gebaut hat.

Zeile eins ist überhaupt nur erreichbar, weil die Drill-Route ein dynamischer
Parameter ohne gebackenen Wert ist und deshalb vollständig zur Anfragezeit
rendert — derselbe Weg, den `/blog/kein-post` nimmt, und der Grund, warum dessen
404 einen Status trägt.

### Gefunden — aus H13a

- **`onRequestError` hat zum ersten Mal gefeuert — #186 ist erledigt.** Genau
  eine JSON-Zeile, `route_type: "render"`, mit `request_id` und `trace_id`. Seit
  F1b stand der Handler da. Er feuert in *beiden* Formen oben, der Beleg hängt
  also nicht am Statuscode.

- **Die Zeile trug keinen `digest`, die Seite aber schon** — jetzt beide. Ohne
  das wäre die Zahl auf der Seite eine Kennung, die nirgendwohin führt. Next
  setzt `err.digest`, *bevor* der Handler läuft, beide Enden lesen dieselbe
  Eigenschaft desselben Objekts. Dazu kam `render_source`, und die Spalte
  verdient sich sofort: sie unterscheidet den Wiederholversuch
  (`react-server-components-payload`) vom ersten Render.

- **React rendert Fehlergrenzen serverseitig nicht, und das ist nachzählbar.**
  `getDerivedStateFromError` kommt in `react-dom-server.node.production.js`
  **null** mal vor; der einzige Treffer im Entwicklungs-Bundle ist eine Warnung.
  Die gestaltete 500 kann prinzipiell nicht in `response.text()` stehen — ohne
  JavaScript bleibt das Loch leer, und Crawler bekommen sie nie, weil die Grenze
  bei Bot-User-Agents übersprungen wird. **Das ist zugleich die Ursache für
  #359**, die dem Issue seit H10a fehlt.

- **Die 500 erbt die echte Chrome — #358 ist für sie beantwortet.** `error.tsx`
  im Segment rendert als Kind des Root-Layouts: `<header>`, `<footer>`,
  `documentElement.id` **nicht** `__next_error__`, und die Verweise auf PRIVACY
  und IMPRINT sind die echten. ADR 0044 hatte genau das befürchtet. Für die 404
  bleibt #358 offen — sie rendert außerhalb jedes Layouts und kann nichts erben.

- **Die Seite hätte beinahe eine 500 behauptet, die es nicht gab.** Die erste
  Panel-Zeile liest jetzt `web: 200 render failed`, weil sie
  `PerformanceNavigationTiming.responseStatus` misst statt zu erklären. Dafür
  haben `ErrorInput.status` und `.digest` denselben Drei-Zustands-Unterschied
  bekommen: `undefined` heißt „niemand hat gemessen", `null` heißt „nichts hat
  geantwortet".

- **#231: auch die Fehlerseite kann nicht zählen.** `attemptLine(n)` war gebaut
  — nicht die Wartezeit, nicht das Maximum, nur die Klicks dieses Besuchers.
  Dann hat der Browser die Frage beantwortet, die der Unit-Test nicht stellen
  konnte: **React montiert die Grenze beim Retry neu**, `useState` fängt wieder
  bei 1 an, ein `useRef` überlebt das genauso wenig. Was überlebte, wäre eine
  modulweite Variable — wofür dieses Repository gerade mit **#376** bezahlt hat.
  `attemptLine` ist deshalb **wieder entfernt**: ein zweiter Formatierer ohne
  Aufrufer hätte #231 vertieft statt es zu lösen.

- **Die getragene axe-Regel gilt auch hier, und das hat sie verschoben.** Die
  500 erbt die echte Fußzeile, also erbt sie deren offenen Befund: die sieben
  Theme-Swatches sind 11 px für die Maus (#257, mit Datum getragen). Gefunden
  bei **w1024**, an genau einer Breite. Die Liste liegt jetzt in `e2e/axe.ts`
  statt in `a11y.spec.ts` — zwei Kopien einer Liste wären zwei Kopien eines
  **Datums**, und eine davon hätte ihre eigene Erinnerung überlebt. Jeder von
  axe beanstandete Knoten lag in der Fußzeile, keiner auf der neuen Seite.

- **Der Routen-Cache überdauert das Flag, in beide Richtungen.** Die
  unangenehmste Messung der Phase, und sie hätte die Abnahme getäuscht: eine bei
  offenem Tor gerenderte Antwort wird weiter ausgeliefert, nachdem die Variable
  weg ist (`stale-time: 300`) — und eine bei geschlossenem Tor entstandene 404
  wird weiter ausgeliefert, nachdem das Tor auf ist, **während der Render im
  Hintergrund trotzdem wirft und eine ERROR-Zeile schreibt**. Zweimal
  hintereinander stand dadurch ein Ergebnis auf dem Schirm, das nicht zum
  gesetzten Flag gehörte. Für die Produktionsabnahme heißt das: **Container
  austauschen, nicht die Variable wegnehmen.** Steht im Runbook.

- **Die Trefferflächen der 500 sind gemessen, nicht hergeleitet.**
  `layout.css` hebt unter `pointer: coarse` jeden `button` und jeden `a` auf 44 —
  ein Argument, das beide Bedienelemente abdeckt, und Stufe H sagt, dass das
  Argument nicht die Messung ist. Der Block liegt in
  `touch-targets.coarse.spec.ts` statt in einer eigenen Datei, weil die
  Messmaschinerie dort schon steht. Zwei Elemente, beide über 44.

- **`export const dynamic` gibt es nicht mehr.** Die Optionsliste unter
  `03-file-conventions/02-route-segment-config/` kennt `dynamicParams`,
  `instant`, `maxDuration`, `preferredRegion`, `prefetch`, `runtime` — sonst
  nichts. Wer unter `cacheComponents` eine Route vollständig zur Anfragezeit
  rendern will, hat den dynamischen Parameter und sonst nichts.

- **`instant = false` ist eine Falle, keine Lösung.** Der erste Entwurf baute
  durch — aber das Flag erlaubt genau die *leere* Hülle, die dann mit 200
  losfließt, bevor der Wurf passiert. Es liefert die Form ohne Chrome, also das
  schlechteste beider Enden.

- **Cache Components verbietet ein leeres `generateStaticParams`.** Der Drill
  muss einen Modus backen, den er selbst nie benutzt — was gebacken wird, hat
  sein Tor zur Bauzeit entschieden.

- **Eine Funktion, die nur wirft, ist keine JSX-Komponente** (`TS2786`): der
  abgeleitete Rückgabetyp ist `Promise<never>`.

### Verschoben aus H13a

- **`global-error.tsx` und die Fehler des Root-Layouts** — H13b. Dazu das
  zweite Root-Layout als Auslöser, `"drill"` in `RESERVED`, und die
  Theme-Wiederherstellung ohne globale Styles.
- **Der Breiten-Sweep der 500** — H13b. Erwartet werden **drei** Kanten
  (1080 · 900 · 720), weil diese Seite Chrome hat; die 404 hat zwei.
- **Der Galerie-Eintrag** für das Fehlerpanel mit Digest-Zeile — H13b, damit M2
  es ohne API sehen kann.
- **Kein `.sheet.spec.ts`, und das bleibt so.** `docs/design/` enthält kein
  hi-fi-Blatt für eine 500-Seite; `INDEX.md` weist H13 die `State Language` zu,
  und die zeichnet ein Panel, keine Seite — dort ohnehin als „meine Zuordnung,
  nicht die des Plans" gekennzeichnet.
- **Die Produktionsabnahme von #186** — erledigt am 26.12.2026, ohne Drill.
- **Die DE/FR-Fassung der Fehlerseite.** `lib/errors/words.ts` hält ihre fünf
  Sätze englisch, weil eine Client-Komponente sonst die ganze Dictionary ins
  Bundle zöge (die Regel aus `ContactForm.tsx`). Heute kostenlos, ab P6 nicht.

---

## Wo wir stehen — 19.09.2026, H12c abgenommen: `v0.37.0` steht, und der Zeuge stand zum ersten Mal seit vier Phasen davor

`cb8a91e` läuft, **`v0.37.0`**. Merge **19:47:38Z**, Deploy-Job 20:06:07Z →
20:06:34Z (**27 s**), der api-Prozess läuft seit **20:06:48.044Z**. Uhrzeit mit
`date -u` gelesen; 20:06Z liegt gut dreieinhalb Stunden vor dem Dokploy-Fenster.

Der `feat:`-Titel hat wieder getan, was er soll: `v0.36.0` → **`v0.37.0`**,
Minor, und `/api/badge/version` meldet ihn. Der Squash hat das `(#369)` gesetzt.

`check-deployed`: **8 Behauptungen, 1 nicht hier gestellt** — die Host-Seite, wie
immer. Beide Image-Digests aus `cb8a91e` gebaut.

### Der Zeuge stand davor, und das Fenster ist zum ersten Mal vollständig

Dreimal in Folge kam der Merge, bevor `witness.sh` lief — H10b, #363, H12b —, und
jedes Mal war der saubere Tausch nur aus `check-deployed` erschlossen. Diesmal
lief der Zeuge **100 Sekunden vor dem Merge** an, im Modus `--until-restart`, der
genau dafür existiert: er braucht keine Squash-Sha und kann deshalb vorher
starten.

```
/              1281 Anfragen   1281 × 200
/api/health    1281 Anfragen   1281 × 200
✓ every answer was 200
```

Einundzwanzig Minuten am Stück, eine Anfrage pro Sekunde und Pfad, quer über den
Neustart um 20:06:48. **Siebter sauberer Tausch in Folge, und der zweite, der
wirklich bezeugt ist.** Für **#304** ist das ein Datenpunkt und keine Antwort:
in diesem Fenster ist keine einzige Anfrage verlorengegangen. Sieben Sekunden
tragen keine Probe — Anfragen, die länger brauchten als ihr Intervall; der Zeuge
schreibt die Lücke hin, statt sie zu glätten.

### Die stärkste Zeile der Seite zeigt den falschen Pfad — #376

Der Fund der Abnahme, und er sitzt auf der Seite, deren ganzes Argument ist, dass
nichts auf ihr erfunden ist. Wer `/privacy` über den `SEE ALSO`-Verweis vom
Impressum aus erreicht, liest im Readout:

```
direkt geladen        GET /privacy · h2    url /privacy    ok
über /imprint         GET /imprint  · h2   url /privacy    FALSCH
danach neu geladen    GET /privacy · h3    url /privacy    ok
über /about           GET /privacy · h3    url /privacy    ok
zweiter Besuch        GET /imprint  · h2                   FALSCH, unverändert
```

**Es ist nicht „die Seite, von der du kommst"** — von `/about` stimmt die Zeile.
`lib/legal/readout.ts` hält die Lesung in einem modulweiten `live ??= …`, das eine
Client-Navigation überlebt; **das erklärt, warum sie falsch bleibt, nicht warum
sie falsch anfängt.** Ob die Momentaufnahme bei dieser Art Übergang vor dem
Festschreiben der URL genommen wird, ist **nicht gemessen** — und eine plausible
Ursache ist keine gemessene, zum zweiten Mal auf derselben Seite.

Der Nebenbefund steht in derselben Tabelle: dieselbe URL, Minuten auseinander,
einmal `h2` und einmal `h3`. Genau deshalb misst die Zeile das Protokoll, statt
das `HTTP/2` des Blattes zu tippen.

**Warum die Suite grün blieb:** `legal.spec.ts` liest diese Zeile nur nach einem
direkten `goto`. Eine Prüfung, die *über den Link* ankommt, gibt es nicht — und
der Link, den es dafür braucht, ist erst in dieser Phase entstanden.

### Die erste p95 nach einem Deploy misst wieder den Deploy

Zweite Abnahme in Folge, in der diese Zahl beinahe als Regression ins Protokoll
gewandert wäre:

```
20:11:48Z   p95  813,4 ms   errorRate  0,0109     Fenster enthält den Neustart
20:16:48Z   p95  183,1 ms   errorRate  0,0074     danach, mit meinem Prüfverkehr
20:21:48Z   p95   22,9 ms   errorRate  0          danach, ohne ihn
```

Das Fenster der Recording-Rule ist fünf Minuten, der Neustart war um 20:06:48 —
die erste Momentaufnahme liegt also vollständig über dem Tausch. `measuredAt`
gegen `startedAt` halten, sonst meldet man eine Verschlechterung, die es nicht
gibt. Der Vergleichswert aus dem Ruhezustand davor: **9,75 ms**, acht Tage ohne
Deploy und fast ohne Verkehr; der aus H12b: 186,2 ms, also so gut wie derselbe
Wert wie heute.

**Und die dritte Zeile ist die eigentliche Lehre.** Die 183 ms sind keine Aussage
über die Seite, sondern über mich: in diesem Fenster lief mein Abnahme-Verkehr,
Playwright gegen Produktion, zwei Breiten, vier Läufe. Ein Fenster später ist er
weg — und mit ihm die Fehlerrate, die vorher bei 0,0074 stand. **Welche meiner
Anfragen sie erzeugt hat, ist nicht identifiziert**; gemessen ist nur, dass sie
mit meinem Verkehr kommt und geht.

Damit hat diese Abnahme drei p95-Werte, und **keine zwei davon messen dasselbe**:
813 misst einen Containertausch, 183 misst einen Testlauf, 23 misst eine Seite,
auf der gerade fast niemand ist. H12b hat 186,2 gegen 99,5 gestellt und den
Vergleich als „nächsten ehrlichen Blick" notiert — heute zeigt sich, dass beide
Zahlen dieser Reihe Testlauf-Zahlen waren. **Es gibt auf dieser Seite bis jetzt
keine p95, die von echten Besuchern stammt**, und die Reihe im Protokoll sollte
das sagen, statt eine Kurve zu zeichnen.

### Was gegen Produktion geprüft ist

- `/imprint` antwortet **200** über HTTP/2, TTFB **163 ms**, kein `noindex` — weder
  im Kopf noch als Header —, und die Sitemap listet alle drei Sprachrouten.
- `imprint.spec.ts` gegen Produktion gezogen: **18 Tests grün**, bei 1440 und 390.
- Im Browser bei 1440 geklickt statt gelesen: alle vier Sprunglisten-Anker, beide
  `SEE ALSO`-Wege, die Feldliste ohne `ADDRESS`-Zeile, `NOT APPLICABLE` mit vier
  Einträgen, `LAST REVISED 2026-09-19` im `main` — **null Konsolenmeldungen**,
  also auch keine Hydration-Warnung, was G3s Abnahmekriterium bleibt.
- Bei 390 ist die Sprungliste weg, und das ist die Zusage aus `layout.css`.

### `durationSec` meldet 1132 s für einen Deploy, der 27 s gedauert hat

#242, die **neunzehnte** Notiz:

```
H10b   978 zu 30
#363  1084 zu 28
H12a  1109 zu 26
H12b  1035 zu 23
H12c  1132 zu 27
```

**Vorlaufzeit 1109 s** — Merge bis Deploy-Start. Die achte Messung:

```
H9c   2026-09-07  1099 s
H10b  2026-09-09   952 s
#363  2026-09-09  1062 s
H12a  2026-09-10  1096 s
H12b  2026-09-11  1017 s
H12c  2026-09-19  1109 s
```

Der Deckel von 1800 hält. **Und die Vorlaufzeit ist fast vollständig ein Job:**
`e2e` lief 19:47:44 → 20:06:04, also 1100 der 1109 Sekunden. Was #242 über
`durationSec` sagt, gilt hier eine Ebene höher — die Zahl, die wie „Deploy"
aussieht, ist die Testsuite.

### Was diese Abnahme nicht beweist

**Dass die Seite rechtlich vollständig ist.** Sie nennt keine Anschrift, begründet
das und sagt eine auf Anfrage zu — ob das trägt, hängt daran, ob diese Seite als
geschäftsmäßig gilt, und das ist M4 und ein Mensch mit Zulassung. Das Blatt sagt
es selbst: *„Kein Rechtsrat"*.

### Gefunden — aus der H12c-Abnahme

- **#376**, oben. Der Readout nennt den falschen Pfad, wenn man über den Verweis
  ankommt — auf der Seite, die von sich behauptet, nichts zu erfinden.
- **Eine Prüfung, die nur nach `goto` liest, prüft nur den direkten Weg.** Die
  Lehre ist allgemeiner als der Fehler: seit H12c gibt es Wege *zwischen* zwei
  Seiten dieser Site, und keine Zusicherung nimmt einen davon.
- **Der Zeuge funktioniert, wenn man ihn vorher startet** — und das ist keine
  Erkenntnis über das Werkzeug, sondern über den Ablauf. `--until-restart` war
  seit H9b da; gefehlt hat die Reihenfolge, nicht die Funktion.
- **Die p95-Reihe im Protokoll misst nicht die Seite.** Drei Fenster
  hintereinander, drei Größenordnungen: 813 (Tausch), 183 (mein Testlauf), 23
  (Stille). Die Zahlen der letzten Abnahmen gehören alle in die mittlere
  Kategorie. **Eine Reihe, deren Zeilen verschiedene Dinge messen, ist keine
  Reihe** — entweder wird künftig dazugeschrieben, welcher Verkehr im Fenster
  lag, oder die Zahl wird erst gelesen, wenn keiner mehr drin ist.

### Verschoben aus der H12c-Abnahme

- **#376** — der Pfad im Readout. Fix braucht einen Test, der über den Link
  ankommt, sonst bleibt dieselbe Lücke offen.
- **Die DE/FR-Rechtsfassung**, unverändert offen. K-03, vor M6.
- **Die juristische Vollständigkeit** der Rechtsseiten — M4.
- **Die „vier Adresskopien" aus H8a**, unverändert; H12c hat keine fünfte
  angelegt, das Impressum liest `AUTHOR` aus `lib/site.ts`.

---

## Wo wir stehen — 12.09.2026, H12c gebaut: `/imprint` steht, und die Klammer kann den Merge nicht mehr überleben

Die zweite Hälfte von H12. `/imprint` ersetzt den `[SOON]`-Stub aus G3, beide
Rechtsseiten verlinken einander, `/imprint` ist indexierbar — **damit sagt jede
Route in `lib/seo/pages.ts` etwas**, zum ersten Mal seit der Tabelle. ADR 0077.

**Der Kern der Phase ist keine Seite, sondern eine Sperre.** H12b ist mit zwei
Klammern live gegangen, obwohl ein Test sie hielt: `content.test.ts` prüfte, ob
die Menge der erlaubten Klammern *exakt stimmt*, und sie stimmte exakt. Niemand
hatte die Bedingung aufgeschrieben, auf die es ankam — **ob sie inzwischen leer
ist**. `lib/legal/brackets.test.ts` fragt jetzt genau das, über beide Seiten, und
kennt keine Ausnahmeliste. Der Preis steht im ADR und ist gewollt: **die Phase
ist rot, bis die Angaben da sind, die nur ich habe.**

### Gefunden — aus H12c

- **Eine Client-Navigation lässt die verlassene Seite im Dokument stehen,
  versteckt.** Nach dem Klick auf `SEE ALSO` hält `main` zwei `.lg`-Bäume: den
  angezeigten und den, der es war — mitmontiert, damit der Rückweg sofort da
  ist. Gefunden als Strict-Mode-Verstoß über zwei `main h1`, gemessen zwei
  Sekunden nach dem Klick, also nicht flüchtig. Kein Mangel — `display: none`
  nimmt den alten Baum aus dem Accessibility-Baum und aus der Tab-Reihenfolge —
  aber **eine Regel für jeden Test, der von einer Seite auf eine andere klickt:
  ein globaler Selektor trifft danach auch die Seite, die man verlassen hat.**
  Von `/` auf `/privacy` passiert es nicht; zwischen zwei vorgerenderten Seiten
  schon. Warum genau, ist nicht gemessen — **und eine plausible Ursache ist
  keine gemessene**, deshalb steht hier keine.
- **`track-count` misst nichts, wo kein Grid mehr steht.**
  `getComputedStyle().gridTemplateColumns` löst auf einem `display: block` nicht
  auf, sondern gibt den angegebenen Wert zurück — `150px minmax(0px, 1fr)`
  zählt als **drei** Spuren, und die 390-Messung der Feldliste erwartete eine.
  Die Messung fragt jetzt nach `display`. Betrifft nur diesen einen Eintrag; die
  übrigen `track-count`-Messungen stehen alle auf Elementen, die Grids bleiben.
- **Die Linie über `LAST REVISED` hörte auf halber Spalte auf** — auf *beiden*
  Rechtsseiten, seit H12b. Dieselbe Falle, die H12b für `.lg-term-foot` schon
  einmal korrigiert hat: `globals.css` gibt jedem `p` 68ch, und bei Mono 10 sind
  das rund 340 px. **Gefunden durch Ansehen, nicht durch einen Test** — zum
  zweiten Mal auf dieser Seite, und beide Male an derselben Sorte Form, nach der
  keine Zusicherung dieser Seite fragt.
- **Das mobile Artboard zeichnet `/imprint` gar nicht als Seite.** 1c ist ein
  390-Rahmen mit beiden Dokumenten untereinander — Datenschutz zuerst, Impressum
  hinter einer Linie, als `<h2>` in 28 px und ohne Sprungliste. Gebaut sind zwei
  Routen, also ist die Überschrift ein `<h1>` mit dem mobilen Display-Schritt 34.
  Drei der vier 390-Messungen des Orakels hängen an dieser einen Tatsache; sie
  steht als `imprint-drawn-as-a-section` einmal da statt dreimal.
- **Die Sprungliste klebte, solange sie die ganze Spalte war.** Mit zwei
  Nachbarn hätte `position: sticky` gegen einen Wrapper von der Höhe seiner
  eigenen drei Kästen gemessen — also aufgehört zu kleben, ohne dass ein Test
  dieser Seite danach fragt. Jetzt klebt `.lg-aside`. Die Sorte Regression, die
  nur auffällt, wenn man beim Scrollen zusieht.
- **Zwei `contact`-Tests flackern im vollen Lauf bei 390** — „the honeypot
  travels, and it travels empty" und „no counter stands beside the wait". Im
  vollen Lauf (2431 grün, 9,6 min) beide rot, einzeln 31 von 31 grün. Die
  Fehlermeldung ist `validating … 1 invalid`, also ein Feld, das beim Absenden
  noch nicht gefüllt war — ein Rennen unter Last, nicht die Seite. Nicht von
  H12c berührt. **Issue-Kandidat.**

### Verschoben aus H12c

- **Drei Angaben, die dieses Repository nicht herleitet** — **am 19.09. erledigt,
  #368.** Der OVH-Rechtsträger ist eingesetzt (eine Firma, beide Rollen, weil es
  ein Vertrag ist), die Telefonzeile bleibt weg, und die Anschrift wurde nicht
  gefüllt, sondern **entschieden**: keine, mit dem Grund als Satz in 06.01 und
  der Zusage, sie auf Anfrage schriftlich zu geben. ADR 0077 §6.
  **Der eigentliche Fund steckt im Ablauf:** die Sperre war als Erinnerung
  gedacht, eine fehlende Angabe nachzutragen — erzwungen hat sie eine Frage, die
  sonst niemand gestellt hätte, nämlich ob eine Privatanschrift überhaupt auf
  ein Portfolio gehört. Ohne den roten Test wäre die Klammer mitgelaufen, genau
  wie in H12b. **Ein Test, der eine offene Frage sichtbar hält, ist mehr wert
  als einer, der eine Antwort prüft.**
- **Ob die Position ohne Anschrift rechtlich trägt, ist offen** — die
  Impressumspflicht hängt an geschäftsmäßiger Tätigkeit, und ein Portfolio liegt
  nah an der Grenze. Gehört M4, zusammen mit der übrigen Vollständigkeit. Sobald
  über die Seite bezahlte Arbeit angebahnt wird, ist es ein neuer ADR.
- **Die DE/FR-Rechtsfassung**, unverändert offen. K-03, vor M6.
- **Die juristische Vollständigkeit prüft weiterhin keine Maschine.** M4, und
  das Blatt sagt es selbst: *„Kein Rechtsrat"*.
- **Die Kontaktadresse ist nicht ein sechstes Mal abgeschrieben worden** — das
  Impressum liest `AUTHOR` aus `lib/site.ts`. Die „vier Adresskopien"-Aufgabe aus
  H8a wächst damit nicht weiter, bleibt aber offen.

---

## Wo wir stehen — 11.09.2026, H12b abgenommen: `v0.36.0` steht, und die eine gemessene Zeile war in beiden Umgebungen anders als das Blatt

`3ee6662` läuft, **`v0.36.0`**. Merge **21:29:31Z**, Deploy-Job 21:46:28Z →
21:46:51Z (**23 s**), der api-Prozess läuft seit **21:47:05.533Z**. Uhrzeit mit
`date -u` gelesen; 21:46Z liegt zwei Stunden vor dem Dokploy-Fenster 23:45–00:00.

Der `feat:`-Titel hat wieder getan, was er soll: `v0.35.0` → **`v0.36.0`**,
Minor, und `/api/badge/version` meldet ihn. Der Squash hat das `(#366)` gesetzt.

`check-deployed`: **8 Behauptungen, 1 nicht hier gestellt** — die Host-Seite, wie
immer. Beide Image-Digests aus `3ee6662` gebaut.

### Die stärkste Zeile der Seite ist die, die ich nicht abgeschrieben habe

Das Blatt tippt im Readout `GET /privacy HTTP/2 · 200`. Gemessen statt getippt,
liest dieselbe Zeile

```
lokaler Produktionsbuild   GET /privacy · http/1.1
Produktion                 GET /privacy · h3
```

**Das Literal des Blatts wäre in beiden Umgebungen falsch gewesen**, und nur die
Umsetzung in Produktion hat die zweite Hälfte davon gezeigt — lokal hätte man
sich mit „na gut, dann eben http/1.1" zufrieden geben können. Der Statuscode
steht weiterhin nirgends: ein Browser sieht den Status des Dokuments nicht, das
er anzeigt. Für eine Seite, deren ganzes Argument ist, dass nichts auf ihr
erfunden ist, wäre das die auffälligste Stelle gewesen, an der sie es doch tut.

### Die erste p95 nach einem Deploy misst den Deploy

Das ist der zweite Fund der Abnahme, und er wäre beinahe als Regression in
dieses Dokument gewandert:

```
21:52:05Z   p95  347,9 ms   errorRate  0,1233
22:02:05Z   p95  186,2 ms   errorRate  0
```

Der Schnappschuss um 21:52 liegt **fünf Minuten nach dem Neustart um
21:47:05Z**, und das Fenster der Recording-Rule ist fünf Minuten — der Tausch
selbst steckt also noch darin. Zehn Minuten später ist die Fehlerrate null und
die p95 halbiert. Dieselbe Falle wie beim Zeugen, nur in der anderen Währung:
**eine Zahl, deren Fenster über das Ereignis reicht, misst das Ereignis.** Wer
die 347,9 ins Protokoll schreibt, meldet eine Verschlechterung, die es nicht
gibt.

`measuredAt` beantwortet das und steht deshalb in `/api/health`. Es ist kein
Anfragezeitpunkt, sondern der Zeitpunkt des Schnappschusses; wer die Zahl liest,
muss ihn gegen `startedAt` halten. Bei H12a stand p95 auf 99,5 ms — das ist der
Vergleichswert, und 186,2 gegen 99,5 ist der nächste ehrliche Blick wert, nicht
347,9 gegen 99,5.

### Was gegen Produktion geprüft ist

- `/privacy` antwortet **200** über HTTP/2, TTFB **325 ms**, kein `noindex`,
  und die Sitemap listet alle drei Sprachrouten.
- Im Browser: Panel `live`, acht Zeilen, `8 FIELDS · NOTHING ELSE` passt zur
  Zeilenzahl, alle sieben Sprunglisten-Anker lösen auf, `LAST REVISED` steht im
  `main` und nicht in der Fußzeile — **null Konsolenmeldungen**, also auch keine
  Hydration-Warnung, was G3s Abnahmekriterium bleibt.
- Die IP-Zeile steht schon im Server-HTML, vor jedem Skript. Das ist die eine
  Zeile des Panels, die kein Browser beantworten kann, und sie ist damit die
  einzige, die auch ohne einen erscheint.

### `durationSec` meldet 1035 s für einen Deploy, der 23 s gedauert hat

#242, die **achtzehnte** Notiz:

```
H10a  1073 zu 28
H10b   978 zu 30
#363  1084 zu 28
H12a  1109 zu 26
H12b  1035 zu 23
```

**Vorlaufzeit 1017 s** — Merge bis Deploy-Start. Die siebte Messung:

```
H9b   2026-09-06  1461 s
H9c   2026-09-07  1099 s
H10b  2026-09-09   952 s
#363  2026-09-09  1062 s
H12a  2026-09-10  1096 s
H12b  2026-09-11  1017 s
```

Der Deckel von 1800 hält. Und 23 s ist der kürzeste Tausch dieser Reihe.

### Was diese Abnahme nicht beweist

**Dass die Seite stimmt, wenn jemand sie liest, der sie prüfen kann.** Alles
oben ist gemessen: dass jede Zahl aus einer Datei kommt, die sie durchsetzt,
dass kein Satz mehr behauptet, was der Code nicht tut. Was keine Maschine hier
prüft, ist die juristische Vollständigkeit der Pflichtangaben. Das Blatt sagt es
selbst — *„Kein Rechtsrat"* — und M4 ist die Stelle dafür.

**Und zwei Klammern sind mit dem Merge live gegangen.** `[ADDRESS]` in 07.01 und
`[OVH LEGAL ENTITY AND LOCATION]` in 07.06 stehen auf einer öffentlichen,
indexierbaren Seite. Der Test hält die Menge fest, damit sie nur absichtlich
schrumpft — aber kein Test weiß, wann sie leer sein **muss**, und genau das war
die Lücke. **Sofort fällig**, nicht „vor M6".

### Gefunden — aus der H12b-Abnahme

- **Der Zeuge stand wieder nicht davor.** Dasselbe wie bei H10b und #363: der
  Merge kam, bevor `witness.sh` lief. Sechster sauberer Tausch in Folge, aber
  nur aus `check-deployed` erschlossen statt Sekunde für Sekunde mitgeschrieben.
  #304 bekommt diesmal keine Messung. Das ist jetzt dreimal derselbe Grund, und
  der Grund ist der Ablauf: **der Zeuge muss starten, bevor der Merge-Knopf
  gedrückt wird**, nicht danach.
- **Die erste p95 nach einem Tausch ist keine Aussage über die Seite.** Fünf
  Minuten Fenster über einem Neustart, der fünf Minuten her ist. `measuredAt`
  gegen `startedAt` halten, sonst ist die nächste Abnahme eine Regressionsmeldung.
  Verwandt mit dem Zeugen-Fund aus H12a, und dieselbe Lehre: **ein Urteil ist so
  breit wie sein Fenster.**
- **Ein Test kann nur prüfen, was jemand ihm als Bedingung sagt.**
  `content.test.ts` hält die Klammermenge exakt — und ist grün, solange sie
  exakt stimmt, auch wenn sie zwei Einträge hat. Die Bedingung „vor dem Merge
  leer" existiert in keiner Maschine dieses Repositories. Ob sie eine braucht,
  ist eine echte Frage: das wäre eine neue Prüfregel, und CLAUDE.md verlangt
  dafür einen Vorfall. **Der Vorfall ist jetzt passiert.**

### Verschoben aus der H12b-Abnahme

- **H12c** — `/imprint`, der `SEE ALSO`-Verweis in beide Richtungen, `indexable`
  für `/imprint`, das zweite Orakel aus Artboard 1a und der unteren Hälfte von 1c.
  Der eingeschränkte Drittanbieter-Satz aus 07.05 gilt dort für 06.02 genauso.
- **Die DE/FR-Rechtsfassung**, unverändert offen. K-03, vor M6.
- **Eine Prüfung, die Klammern vor dem Merge abweist**, mit dem Vorfall oben als
  Auslöser. Aufgabe, kein Zustand.

---

## Wo wir stehen — 11.09.2026, H12b gebaut: `/privacy` steht, und das Blatt lag an sieben Stellen daneben

Zwei Seiten waren geplant, eine ist gebaut. H12b ist `/privacy` mit dem
Live-Readout, H12c wird `/imprint` mit `NOT APPLICABLE` und dem
`SEE ALSO`-Verweis in beide Richtungen. Der Schnitt ist derselbe, den H9 und H10
gemacht haben, und er hat sich beim Schreiben bestätigt: der Readout allein ist
eine Client-Insel, ein Stylesheet, zwei Token und dreizehn Orakel-Messungen.

**Der Fund der Phase ist die Liste selbst.** Das Blatt ist vom 16.08., der Code
ist weitergegangen, und gegen ihn gelesen stimmen **sieben** Aussagen nicht mehr.
Vier standen als Funde aus H12a im Backlog. Drei sind beim Schreiben dazugekommen,
und zwei davon sind die interessanteren:

- **Die Log-Tabelle listet drei Felder, die der Handler nicht schreibt.** Das
  Blatt führt IP im Klartext, User-Agent und Referrer, alle 14 Tage.
  `middleware/logging.go` schreibt Methode, Pfad (nie die Query), Status, Bytes,
  Dauer, Request- und Trace-ID — und als einziges Adressfeld einen HMAC mit
  **prozesslokalem** Schlüssel, der beim Neustart verschwindet. Die ehrliche
  Fassung ist kürzer und deutlich überzeugender: ein Hash, den niemand
  zurückrechnen kann, und zwei Besuche um einen Neustart herum, die sich nicht
  verbinden lassen.
- **`GET /privacy HTTP/2 · 200` im Readout ist zu drei Vierteln getippt.** Ein
  Browser sieht den Status des Dokuments nicht, das er gerade anzeigt, und die
  Protokollversion ist im Mock geraten. Jetzt gemessen über die Navigation
  Timing API — und der erste Lauf gegen den lokalen Produktionsserver zeigte
  **`http/1.1`**. Auf einer Seite, deren ganzes Argument ist, dass nichts darauf
  erfunden ist, wäre das die schlechteste Stelle für eine Ausnahme gewesen.
- Dazu: `ts404.best` gehört zu H11 und liegt hinter dem Launch. Ein Schlüssel im
  Text, den nichts schreibt, ist Invariante 1 mit umgekehrtem Vorzeichen. Die
  Tabelle in 07.04 hat heute **eine** Zeile.

Die vollständige Tabelle mit Belegstellen steht in **ADR 0076**.

### Was jede Zahl auf der Seite jetzt festhält

`web/lib/legal/content.test.ts` sammelt per Regex jede Dauer aus der Prosa und
hält sie gegen eine Tabelle, die je Zahl die durchsetzende Datei nennt: 14 Tage
gegen `ops/loki/loki.yaml`, 30 Tage und 10 Minuten gegen
`api/internal/contact/policy.go`. **Eine Zahl ohne Quelle ist ein Fehler.** Und
in die Gegenrichtung: eine Quelle, die die Seite nie nennt, auch — sonst
beschreibt die Tabelle irgendwann das Repository statt die Seite.

Dazu `retention.test.ts`, das `policy.go` liest und **auf eine Umformulierung
fällt, nicht nur auf einen neuen Wert**. Das ist die Klammer, die ADR 0075 unter
„Was das kostet" als fehlend benannt hat — ohne neues `make`-Ziel, ohne
aufgetautes `selftest.sh`.

### Gefunden — aus H12b

- **Ein `h1` mit eigener `font-size` schaltet den Display-Schritt ab.** Der erste
  Entwurf nahm die 52px des Blatts; `legal.sweep.spec.ts` wurde in einer Zeile
  rot, weil eine Klasse `h1 { --t-disp-34 }` aus `layout.css` auf Spezifität
  schlägt und der 720er-Schritt damit auf dieser Seite ausfiel. Die Seite nimmt
  jetzt den globalen Schritt. **Der Sweep hat das gefunden, nicht der Blick** —
  und er hätte es auf jeder Seite gefunden, die sich das erlaubt.
- **`globals.css` gibt jedem `p` 68ch, und eine Terminal-Fußzeile ist kein
  Absatz.** Die Trennlinie unter dem Readout hörte auf halber Breite auf und zog
  den Zähler mit. Eine Zeile `max-width: none`. Aufgefallen im Browser, nicht im
  Test — die Sorte Fehler, für die das Ansehen da ist.
- **Ein JS-Timer hätte `reduced-motion.spec.ts` bestanden.** Der Test sucht nach
  CSS-Bewegung. Die grüne Zeile beweist ADR 0074 also nur, solange die Bewegung
  im Stylesheet steht. Steht als Satz im ADR, damit niemand sie falsch liest.
- **`header nav a[aria-current]` ist die falsche Frage.** Die erste Fassung des
  Chrome-Tests fand drei Treffer: das Sprachmenü markiert die aktuelle Sprache,
  und das Mobilmenü trägt seine eigene Kopie der Navigation. Die Frage, die das
  Blatt beantwortet, ist `nav[aria-label="Main"]`.
- **`ts-wipe` stand seit G1 ungenutzt in `globals.css`** und hat hier seinen
  ersten Verbraucher. Eine Clip-Path-Wische ist, was eine Terminalzeile beim
  Schreiben tut. Ein Keyframe weniger als geplant.
- **Eine Tabelle mit `overflow-x: auto` ist bei 390 ein axe-Befund, kein
  Layout-Detail.** `scrollable-region-focusable`, Schweregrad *serious*: eine
  Box, die man nur durch Ziehen erreicht. Ich hatte die `::before`-Kopfzelle
  gezeichnet und den Schalter dazu vergessen, also lief die Formulartabelle in
  07.06 über, statt zu stapeln. **Die volle Suite hat es gefunden, die gezielten
  Läufe nicht** — a11y fegt `ROUTES`, und `/privacy` stand seit G5 darin, ohne
  dass je etwas dort war.
- **Playwright wiederholt eine Zusicherung, aber kein `innerText()`.** Das ist
  der eigentliche Fund, und er hat mich zwei Anläufe gekostet. Drei Tests lasen
  einen **gemessenen** Wert direkt nach `goto` — auf dieser Maschine das
  hydrierte Panel, auf dem CI-Runner `—`, also den Leerzustand. **Neun
  Fehlschläge über sechs Breiten in CI, nachdem die Suite hier grün war.** Der
  Fix ist ein `toHaveAttribute("data-state","live")` davor; die Tests, die
  ohnehin mit `expect` lasen, waren nie betroffen.
- **Und der erste Erklärungsversuch dafür war falsch.** Bei 390 war derselbe
  Test einmal lokal rot, und ich schrieb `nextHopProtocol` als Ursache auf —
  plausibel, ungemessen, und in 261 Versuchen nicht reproduziert. CI hat es
  widerlegt: der gelesene Wert war `—`, also die ganze Messung noch nicht da,
  Protokoll und Pfad zusammen. **Eine plausible Ursache ist keine gemessene.**
  Der Satz steht jetzt als Erinnerung im Test daneben.

### Triagiert — die zwei Issue-Kandidaten aus H12a sind erledigt, nicht offen

- **Die Datenschutztabelle im Systemhandbuch** stand in vier von fünf Zeilen
  falsch, nicht in zwei. Kapitel 30 ist korrigiert und nennt jetzt je Zusage die
  Datei, die sie durchsetzt. Kein Issue.
- **Umami** ist aus dem Handbuch raus und kommt auf der Seite nicht vor —
  `content.test.ts` verbietet das Wort. Kein Issue.

### Verschoben aus H12b

- **H12c** — `/imprint`, der `SEE ALSO`-Verweis in beide Richtungen, `indexable`
  für `/imprint`, das zweite Orakel aus Artboard 1a und der unteren Hälfte von 1c.
- **Zwei Klammern dürfen den Merge nicht überleben.** `[ADDRESS]` und
  `[OVH LEGAL ENTITY AND LOCATION]` sind Angaben, die das Repository nicht
  herleiten kann. `content.test.ts` hält die Menge fest, damit sie nur absichtlich
  schrumpft — aber kein Test weiß, wann sie leer sein muss.
- **Die DE/FR-Rechtsfassung.** `/de` und `/fr` liefern englischen Text mit
  korrektem `textLang`, wie `/about`. Der Konsistenzlauf nennt K-03 Pflicht, das
  Blatt hält es unter „zwei offene Punkte" offen. **Issue-Kandidat**, fällig vor M6.
- **Die Reichweite der Drittanbieter-Aussage ist festgelegt** — auf das, was
  diese Anwendung tut. Gegen die Lage davor geprüft, Ergebnis nicht hier.
  H12c muss denselben Satz in 06.02 des Impressums einschränken.
- **Das Impressum erbt die fünfte Kopie der Kontaktadresse.** `contact@timseil.dev`
  steht jetzt zweimal auf `/privacy`; mit H12c kommen drei weitere dazu. Die
  „vier Adresskopien"-Aufgabe aus H8a wächst damit weiter, unverändert offen.

---

## Wo wir stehen — 10.09.2026, H12a abgenommen: `v0.35.0` steht, und der fünfte saubere Tausch ist der erste, der bezeugt ist

`4471f67` läuft, **`v0.35.0`**. Merge **15:14:50Z**, Deploy-Job 15:33:06Z →
15:33:32Z (**26 s**), der api-Prozess läuft seit **15:33:44.411Z**. Uhrzeit mit
`date -u` gelesen; 15:33Z liegt weit vor dem Dokploy-Fenster 23:45–00:00.

Der `feat:`-Titel hat getan, was er soll: `v0.34.0` → **`v0.35.0`**, Minor, und
`/api/badge/version` meldet ihn. Der Squash hat das `(#364)` gesetzt.

`check-deployed`: **8 Behauptungen, 1 nicht hier gestellt** — die Host-Seite, wie
immer. Beide Image-Digests aus `4471f67` gebaut. `p95 99,5 ms`, `errorRate 0`.

### Der Zeuge stand zum ersten Mal seit H10a davor — und der Tausch war sauber

Das war der Fund der H10b-Abnahme: ein Zeuge, der nach dem Ereignis startet,
bezeugt nichts. Diesmal lief er **zwei Minuten vor dem Merge** an, von 15:12:44Z,
`--until-restart`, zwei Pfade zu einer Anfrage pro Sekunde.

Der Deploy-Job liegt auf den **Sekunden 1223–1249** des Laufs. Auf beiden Pfaden
stehen dort 200er, ohne Ausnahme. **Der Tausch selbst hat keinem Besucher etwas
anderes als eine 200 gezeigt.** Damit sind es fünf saubere Tausche in Folge —
und dieser ist der erste, für den das nicht nur aus `check-deployed` erschlossen,
sondern eine Sekunde nach der anderen mitgeschrieben ist. #304 hat wieder eine
Messung statt einer Lücke.

### Das Urteil des Zeugen ist trotzdem rot, und das ist die zweite Lektion

```
✗ / — 1265 requests, 1259×200, 6×no connection
✗ /api/health — 1265 requests, 1262×200, 3×no connection
✗ this run does not show a clean deploy
```

Sein Urteil gilt für den ganzen Lauf, nicht für das Deploy-Fenster. In
Wanduhrzeit umgerechnet:

| Pfad | Sekunden | Wanduhr | Dauer | Lage |
|---|---|---|---|---|
| `/` | 51–75 | 15:13:34–15:13:58Z | 25 s | **außerhalb** |
| `/api/health` | 51–67 | 15:13:34–15:13:50Z | 17 s | **außerhalb** |
| `/` | 668–673 | 15:23:51–15:23:56Z | 6 s | **außerhalb** |

Der erste Ausfall liegt **76 Sekunden vor dem Merge** — zu einem Zeitpunkt, an
dem noch kein Bild gebaut und kein Container angefasst war. Wer die rote Zeile
ungerechnet liest, meldet einen #304-Fund, den es nicht gibt.

### Der Ausfall im Ruhezustand ist damit größer, als er war

Bisher stand er als „drei Läufe, je eine Sekunde". Hier sind es zwei Cluster,
und der erste dauert **25 Sekunden auf beiden Pfaden gleichzeitig**. Beide Male
`no connection`, also kein 5xx und kein 403 — die Verbindung kam nicht zustande.
Ein CrowdSec-Bann scheidet aus: der antwortet mit 403 und hält vier Stunden.

**Die Ursache ist nicht entschieden.** Zwei Lesarten stehen im Raum, und keine
ist belegt: der Anschluss, von dem aus gemessen wurde, oder das Origin. Die
Sonde könnte es beantworten und tut es nicht — sie lief **15:11:38Z** und danach
erst wieder nach dem Fenster, also liegt im Ausfall keine einzige Stichprobe.
Das ist #180 in einem Satz. Was es entscheiden würde: derselbe Lauf von einem
zweiten Standort, gleichzeitig.

### `durationSec` meldet 1109 s für einen Deploy, der 26 s gedauert hat

#242, die **siebzehnte** Notiz:

```
H9c   1125 zu 30
H10a  1073 zu 28
H10b   978 zu 30
#363  1084 zu 28
H12a  1109 zu 26
```

**Vorlaufzeit 1096 s** — Merge bis Deploy-Start. Die sechste Messung:

```
H9a   2026-09-04   927 s
H9b   2026-09-06  1461 s
H9c   2026-09-07  1099 s
H10b  2026-09-09   952 s
#363  2026-09-09  1062 s
H12a  2026-09-10  1096 s
```

Der Deckel von 1800 hält.

### Was diese Abnahme nicht beweist

**Dass die Schleife löscht.** Sie läuft — der Prozess ist oben, und ein Lauf
ohne Treffer meldet auf DEBUG, also steht nichts im Log, was von außen zu sehen
wäre. Ein Beweis bräuchte eine Zeile, die älter als dreißig Tage ist, und die
älteste im Formular ist neun Tage alt. Das ist keine Lücke der Phase, sondern
eine der Zeit: der erste beobachtbare Lauf fällt in den Oktober. **Bis dahin
steht die Zusage auf dem Test gegen echtes Postgres, nicht auf einer Messung in
Produktion.** Wer das für zu wenig hält, hat einen Punkt — und die Antwort wäre
eine Zeile mit gesetztem `received_at` in einer Wegwerf-Datenbank, was der
`purge_db_test.go` bereits tut.

### Gefunden — aus der H12a-Abnahme

- **Der Ruhezustands-Ausfall ist auf 25 Sekunden gewachsen**, beide Pfade
  gleichzeitig, außerhalb jedes Deploys. **Issue-Kandidat**, und der erste, für
  den es eine Zahl statt eines Eindrucks gibt.
- **Die Sonde hatte im Ausfall keine Stichprobe.** #180 steht seit dem 24.08. da
  und hat hier zum ersten Mal etwas gekostet: die Frage „war die Seite weg oder
  war es mein Anschluss" ist mit den vorhandenen Daten nicht zu beantworten.
- **`witness.sh` urteilt über den Lauf, nicht über das Fenster.** Der Bericht
  nennt Sekundennummern, das Deploy-Fenster nennt Uhrzeiten, und die Umrechnung
  macht von Hand, wer sie nicht vergisst. Ein `--since`/`--until` oder eine
  Fensterspalte im Bericht würde die Falle schließen. #158 sitzt daneben.

### Verschoben aus der H12a-Abnahme

- **H12b** — `/imprint` und `/privacy`, der Live-Readout, die SEO-Freigabe. Der
  Text darf jetzt dreißig Tage nennen, weil eine Schleife sie hält.
- **Die Frist steht ab H12b an zwei Orten**, unverändert offen aus H12a.

---

## Zwischendurch — 09.09.2026: der Doku-Merge tauschte die Container, und #242 bekam seine sechzehnte Kerbe

`#363` gemergt **09:20:31Z**, `fe63e4d`. CI-Lauf `34334154850` vollständig grün —
`check`, `db`, `e2e`, `quickstart`, `publish`, `scan`, beide CodeQL-Läufe und
`deploy`; `retention` und `images` übersprungen wie bei jedem Push. Uhrzeiten mit
`date -u` und aus der API gelesen, nicht geschätzt.

Ein reiner `backlog.md`-PR, und er hat trotzdem beide Images gebaut und die
Container getauscht. Das ist bekannt und bleibt trotzdem der Grund, warum ein
Doku-Merge dieselbe Sorgfalt braucht wie ein Code-Merge.

**Kein Release, und der Grund stand im Titel.** `docs(backlog):` ist kein
`feat:`, also blieb `v0.34.0` stehen; `/api/badge/version` meldet
`v0.34.0-1-gfe63e4d`. Dieselbe Mechanik wie bei H9b.

### `durationSec` meldet 1084 s für einen Deploy, der 28 s gedauert hat

#242, die **sechzehnte** Notiz. Die Form ist unverändert stabil:

```
H9c   1125 zu 30
H10a  1073 zu 28
H10b   978 zu 30
#363  1084 zu 28
```

Der Deploy-Job lief **09:38:13Z → 09:38:41Z**, der api-Prozess läuft seit
**09:38:52.299Z**. Die Zahl misst weiterhin die Pipeline und nicht den Deploy,
und sie steht weiterhin auf der Fallstudie.

**Vorlaufzeit 1062 s** — Merge bis Deploy-Start. Die fünfte Messung:

```
H9a   2026-09-04   927 s
H9b   2026-09-06  1461 s
H9c   2026-09-07  1099 s
H10b  2026-09-09   952 s
#363  2026-09-09  1062 s
```

Der Deckel von 1800 hält.

`check-deployed`: **8 Behauptungen, 1 nicht hier gestellt** — die Host-Seite, wie
immer. Beide Image-Digests aus `fe63e4d` gebaut.

### Und der Zeuge stand wieder nicht davor

`witness.sh` ist nicht gelaufen. Der Fund der H10b-Abnahme — der Zeuge muss
**vor** dem Merge stehen, nicht nach ihm — war zum Zeitpunkt dieses Merges zwar
aufgeschrieben, aber der Merge war eine Entscheidung, keine Abnahme, und niemand
stand bereit. Die vier sauberen Tausche aus H9a–H10a sind damit weiterhin vier;
#304 steht unverändert da. **Beim H12a-Merge ist der Zeuge dran** — das ist die
erste Gelegenheit, bei der der Ablauf es hergibt.

---

## Vorher — 09.09.2026, H12a gebaut: die Seite darf eine Frist nennen, weil jetzt eine Schleife sie hält

H12 ist die Phase, die mit dem übereinstimmen muss, was der Code tut. Beim Lesen
des `Legal`-Blatts gegen den Code stand der Widerspruch sofort da, und er ist
kein Detail:

> Das Blatt: *„Nothing is written to a database here."* (`:244`, und noch einmal
> auf 390 in `:373`)
> Der Code: `INSERT INTO contact_messages (…name, email, message, dwell_ms,
> ip_hash…)` seit H8.

Dazu `00006_contact.sql:87-89`, seit drei Phasen unverändert: *„the retention
purge from L7 … does not exist yet."* Also lag die Datenschutzseite vor drei
schlechten Wegen — keine Frist nennen (schwach unter Art. 5(1)(e)), eine Frist
nennen, die kein Code hält (die Unwahrheit mit Rechtsfolgen aus
`systemhandbuch.md:1181`), oder unbegrenzte Aufbewahrung einräumen.

**Der Job ist deshalb aus L7 vorgezogen.** Er steht vor dem Text, den er trägt.
Zu diesem Zeitpunkt weder gemergt noch gegen Produktion gemessen.

### Was steht

- `00010_contact_retention.sql` — der Index, den `00006` zurückgestellt hatte
- `PurgeContactMessages` in `queries/contact.sql`, `:execrows`
- `contact.Purger` — dieselbe Bauform wie Dispatcher, Aggregator, Refresher,
  Backfill. Ohne Breaker, und der ADR sagt warum
- `retentionWindow = 30 Tage`, `purgeEvery = 1 Stunde`, im Code statt in der
  Umgebung
- Sechster Hintergrundnutzer des Pools, acht Dinge nach dem Drain
- ADR 0075

### Die Zahl, die den Job überhaupt sicher macht

`delivery_status <> 'queued'`. Ohne sie löscht der Purge eine Nachricht, die der
Dispatcher nie ausgeliefert hat — an einen Absender, der ein `202` bekommen hat.
Der Beweis läuft gegen echtes Postgres, gegen `store.New(pool)` statt gegen eine
Abschrift, und als `timseil_app`:

```
TestThePurgeTakesTheSettledAndLeavesTheOwed   PASS
TestThePurgeIsExclusiveAtTheCutoff            PASS
```

**Und beide waren rot, bevor sie grün waren.** Die Query wurde probeweise um den
Statusfilter gekürzt:

```
deleted 3 rows, want 2 (the old sent one and the old failed one)
left behind [d-recent-sent], want [c-old-queued d-recent-sent]
```

Sieben Tests insgesamt, fünf gegen die Schleife und zwei gegen die Anweisung.

### Grün

```
make check-go       ✓ gofmt, vet, test -race · go.mod tidy
make check-lint     ✓ golangci-lint v2.13.2, 0 issues
make check-adrs     ✓ 76 decisions, 76 referenced, none dangling
make check-contract ✓ no codegen drift
make check-db       ✓ (nach zwei Fehlschlägen, siehe unten)
```

### Gefunden — aus H12a

- **`repeat()` gibt es nur für `text`.** `repeat('\x61'::bytea, 32)` existiert
  nicht; für 32 Byte braucht es `decode(repeat('61', 32), 'hex')`. Kostete den
  ersten `check-db`-Lauf.
- **Der Idempotenz-Index macht zwei Zeilen zu einer.**
  `(client_ts, lower(email), message_hash)` — zwei Testzeilen im selben
  Augenblick mit gleicher Adresse und festem Hash sind für diesen Index eine
  Zeile. Jede künftige Vorrichtung, die mehr als eine Nachricht setzt, muss den
  Hash variieren. Steht jetzt als Kommentar an `insertMessage`.
- **`dwell_ms` wird gespeichert, das Blatt sagt das Gegenteil.** `:243`:
  *„a hidden field … and how long you had the form open … neither is stored"* —
  `company` wird verworfen, `dwell_ms` ist eine Spalte. Gehört in den H12b-Text.
- **Zwei Zeilen der Datenschutztabelle im Systemhandbuch stimmen nicht.**
  `systemhandbuch.md:1174-1175` sagt „Access-Logs 14 Tage | Rotation
  konfiguriert" und „Anwendungslogs 7 Tage | Loki-Retention". Loki steht auf
  `retention_period: 336h`, also **14** Tage, nicht 7 — und eine getrennte
  Access-Log-Rotation war im Repository nicht zu finden. Die Seite darf nur die
  Zahl nennen, die wirklich durchgesetzt wird. **Issue-Kandidat.**
- **Das Systemhandbuch führt Umami als Teil der Antwort.** `:1178-1179`:
  „kein CDN, Schriften selbst gehostet, Umami self-hosted" und „Umami cookielos".
  Es gibt kein Umami — `compose.yaml` hat zehn Dienste und keiner zählt Besucher.
  Der Abschnitt 07.03 des Blatts („I count page views with `[ANALYTICS TOOL]`")
  hängt an derselben Annahme und entfällt in H12b zugunsten der stärkeren
  Aussage: es zählt niemand. **Issue-Kandidat.**

### Verschoben aus H12a

- **Die Frist steht ab H12b an zwei Orten** — als Konstante in Go und als Wort
  im englischen Text. Nichts hält sie zusammen. Die Alternative wäre ein Feld im
  öffentlichen Contract, das nur eine Rechtsseite liest; bewusst nicht gebaut,
  im ADR 0075 unter „Was das kostet" benannt. **Aufgabe, kein Zustand.**
- **`make check-db` läuft die volle Suite** und braucht dafür gut zwei Minuten,
  davon 71 s für `internal/store`. Für einen Lauf, der ein Paket prüfen will,
  gibt es kein Ziel — von Hand über `compose.dev.yaml run` gemacht.

---

## Vorher — 09.09.2026, H10b abgenommen: `v0.34.0` steht, und die Abnahme hat einen Knopf gefunden, den das Rig nie sehen konnte

`cee24b6` läuft, **`v0.34.0`**. Merge **04:53:01Z**, Deploy-Job 05:08:53Z →
05:09:23Z (**30 s**), der api-Prozess läuft seit **05:09:33.114Z**. Uhrzeit mit
`date -u` gelesen; 05:08Z liegt weit vor dem Dokploy-Fenster 23:45–00:00.

Der `feat:`-Titel hat wieder getan, was er soll: `v0.33.0` → **`v0.34.0`**,
Minor, und `/api/badge/version` meldet ihn.

`check-deployed`: **8 Behauptungen, 1 nicht hier gestellt** — die Host-Seite, wie
immer. Beide Image-Digests aus `cee24b6` gebaut.

### Der Tausch ist diesmal nicht bezeugt, und das ist eine Lücke im Verfahren

`witness.sh` ist **nicht gelaufen**. Der Merge lag zum Beginn der Abnahme schon
über eine Stunde zurück, der Tausch war vorbei, und ein Zeuge, der nach dem
Ereignis startet, bezeugt nichts. Die vier sauberen Tausche in Folge aus H9a–H10a
sind damit **nicht auf fünf gewachsen**; #304 steht unverändert da, weder
bestätigt noch widerlegt.

Das ist keine Eigenschaft dieser Phase, sondern eine des Ablaufs: der Zeuge muss
**vor** dem Merge stehen, nicht nach ihm. Bisher stand das nirgends.

### Die Phase selbst, gegen Produktion gemessen

Das ist die Zahl, um die es in H10b ging — dass die Bewegung in den Bytes liegt
und nicht in einem Skript:

```
/no-such-address       404  css=3  data-glitch="true"  nf-replay  ✓
/de/no-such-address    404  css=3  ✓
/es/about              404  css=3  ✓
/a/b/c                 404  css=3  ✓
```

Und das Keyframe liegt im ausgelieferten Stylesheet, nicht in einem Bundle:

```
@keyframes nf-glitch{0%{clip-path:inset(0);text-shadow:none;…}}
.nf-display[data-glitch]{animation:nf-glitch var(--d-glitch) steps(2, end)}
@media (prefers-reduced-motion:reduce){.nf-replay{display:none}}
```

Im Browser auf der laufenden Seite, Viewport 1063:

| | |
|---|---|
| `animationName` · `animationDuration` | `nf-glitch` · **`0.28s`** |
| `--d-glitch` | `.28s` — vom Minifier umgeschrieben, gleiche Zahl |
| `.nf-main` | `flex` / `column` — der 1080er-Schalter greift |
| `.nf-routes-list` | **3 Spalten** — nicht mehr das, was gerade passt |
| `.nf-log` · `.nf-display` | 12px · 108px |
| REPLAY geklickt | Knoten getauscht, `nf-glitch` läuft wieder |
| Konsole | der `CANARY` und sonst nichts |

Specs gegen die Seite gezogen, nicht gegen das Rig:

```
notfound.spec       33 grün, 1 übersprungen   (w1440 · w390)
sheet + sweep       30 grün                   inkl. [1080, 720]
reduced-motion      12 grün
```

### Der Fund der Abnahme: ein Pfeil, der 7,81 × 18 groß ist, und nur Produktion hat ihn

`touch-targets.coarse.spec.ts` gegen die Seite gezogen meldet zwei Rote. Einer
ist das Verfahren, einer ist die Seite.

**Die Seite:** `.sys-exit a` — der `→`, der aus einer SYS.02-Zeile in die
Fallstudie führt — misst unter `pointer: coarse`

```
w 7.81   h 18   display: inline   min-width: 44px   min-height: 44px
```

Die Regel **trifft und tut nichts**: `min-width`/`min-height` gelten nicht für
eine nicht-ersetzte Inline-Box. Genau die Falle, die `home.css:207` und
`ui.css:270` je einmal aufgeschrieben haben — dritter Fall, und der erste, den
die Phase, die ihn ausgeliefert hat, nicht selbst gefangen hat. Als **#362**
eröffnet.

**Warum er durchkam:** das Rig fährt einen Produktionsbuild ohne API, SYS.02
steht dort in seinem Ausfallpanel, und die Systemzeile ist gar nicht im
Dokument. Der blinde Fleck, den H6b in einem Satz hat: „a sweep over seven widths
can walk past a component it never sees."

**Das Verfahren:** der zweite Rote ist `the filter chips`, der nach
`/dev/components` geht. Die Galerie ist auf Produktion aus, also misst er null
Chips. Nicht rot, sondern **unlaufbar** — dieselbe Gattung wie die fünf
`home.spec`-Tests aus der H9c-Abnahme.

### `durationSec` meldet 978 s für einen Deploy, der 30 s gedauert hat

#242, die **fünfzehnte** Notiz. Die Form ist stabil, der Fehler auch: H9c 1125
zu 30, H10a 1073 zu 28, jetzt 978 zu 30. Die Zahl misst weiterhin die Pipeline
und nicht den Deploy, und sie steht weiterhin auf der Fallstudie.

**Vorlaufzeit 952 s** — Merge bis Deploy-Start. Die vierte Messung:

```
H9a  2026-09-04   927 s
H9b  2026-09-06  1461 s
H9c  2026-09-07  1099 s
H10b 2026-09-09   952 s
```

Der Deckel von 1800 hält.

### Vier Issues aus dieser Phase, und 108 offen

- **#358** die 404 ohne Chrome, verschoben aus H10a — vom Durchzug jetzt gemessen
- **#359** `/blog/kein-post` und `/work/kein-system` rendern clientseitig
- **#360** der Konstantzeit-Test fällt unter Last durch, nicht unter Angriff
- **#362** der Pfeil mit 7,81 × 18 — der Fund dieser Abnahme

**Als Nächstes:** H12 · Legal, Privacy, Imprint — die Seiten, die mit dem
übereinstimmen müssen, was der Code tut, nicht umgekehrt. H11 ist das
Error-Budget-Spiel und liegt hinter dem Launch.

---

## Vorher — 09.09.2026, H10b gebaut: die Bewegung gehört dem Stylesheet, und der Durchzug hat eine Kante gefunden, die niemand gezeichnet hat

Die vier Stücke, die H10a offen gelassen hat, sind gebaut: Glitch, `REPLAY
GLITCH`, Blatt-Parität, Durchzug. Zu diesem Zeitpunkt weder gemergt noch gegen
Produktion gemessen — beides steht im Abschnitt darüber.

`make check` grün. Gegen den Branch gefahren, nicht gegen `main`.

```
die ganze Suite   2246 grün, 5 übersprungen, 11,7 min
  sheet     28   27 Messungen, 8 abweichend, plus der Deckelungstest
  sweep      2   [1080, 720]
  404      117   sieben Breiten, 2 übersprungen unter 720
  coarse    14   inkl. der 404 zum ersten Mal
  reduced   24   inkl. der 404 zum ersten Mal

make quickstart   ✓ 9 von 9 URLs antworten, 0 Fehlschläge
  aus einem frischen Klon von 070e2bb, Stack aus leerem Volume,
  beide Images gebaut, check-topology grün
```

Beim **ersten** Quickstart-Lauf fiel `internal/middleware` durch — parallel lief
die volle Playwright-Suite. Ruhig gefahren ist er grün. Das ist #360.

### Der Glitch braucht kein JavaScript, und das ist die Entscheidung der Phase

Das Blatt macht in `fire()` fünf Dinge im Skript und ruft es in
`componentDidMount()`. Vier davon fallen weg: `data-glitch` liegt in den Bytes,
die zwei Farbebenen enden im Keyframe, es gibt keinen Aufräum-Timer, und
`globals.css` beantwortet `prefers-reduced-motion` mit dem Universalselektor.
Übrig bleibt der zweite Lauf — `REPLAY GLITCH` — und der ist die einzige
Client-Insel dieser Seite. ADR 0074.

Gemessen, gegen `main` im selben Baum, gzip -9 über alle `<script src>` des
vorgerenderten Dokuments:

```
_not-found.html   176 697 B → 177 439 B    +742 B, 7 Dateien beide Male
en.html           182 829 B → 182 829 B    unverändert — die Route des Gates
```

### Ohne JavaScript nachgemessen, mit `curl` statt mit einem Browser

Der stärkste Beleg der Phase braucht keinen Browser, und deshalb ist er einer:

```
class="nf-display" data-glitch="true"                       ← im Antwortkörper
@keyframes nf-glitch{0%{clip-path:inset(0);…}}              ← im verlinkten CSS
.nf-display[data-glitch]{animation:nf-glitch var(--d-glitch) steps(2, end)}
@media (prefers-reduced-motion:reduce){.nf-replay{display:none}}
```

Attribut und Regel liegen beide in dem, was ein Client bekommt, der nichts
ausführt. Der erste Lauf hängt an keiner Hydration.

Im Browser, bei 1440, angehalten bei t = 60 ms:

```
transform  matrix(1, 0, 0, 1, -3, 1)
clip-path  inset(22% 0px 46%)
shadow     oklab(… / .75)  2px 0    ← --alert
           oklab(… / .55) -2px 0    ← --acc
```

Das sind die Werte von Blattzeile 22 und 432, Stelle für Stelle. Konsole: der
`CANARY` und sonst nichts — keine Hydrationswarnung, kein Fehler.

**Eine Falle für die nächste Messung:** in einem Hintergrund-Tab meldet
`document.visibilityState` `hidden`, Chrome friert die Animation bei
`currentTime = 0` ein, und **`animationstart` feuert nie**. Die Animation
existiert (`playState: "running"`), sie läuft nur nicht. Wer den Glitch über
Ereignisse zählt und dabei nicht im Vordergrund ist, misst eine Null und hält
sie für einen Fund.

### Der Durchzug hat vier Kanten gefunden, die kein Blatt zeichnet

`.nf-routes-list` stand seit H10a auf `repeat(auto-fit, minmax(180px, 1fr))`, mit
einer aufgeschriebenen Begründung, deren Sätze alle stimmen und deren Schluss
nicht trägt. `auto-fit` fließt nicht, es springt:

```
1060 · 860 · 660 · 424
```

Die vierte Zahl ist **424 und nicht 460**, weil die Inhaltsspalte unter 560
aufhört `min(1160, vw − 80)` zu sein. Die Formel wechselt unter der Regel —
deshalb ist das eine Messung und keine Rechnung. Die Spaltenzahl ist jetzt
erklärt: fünf, drei, eine, auf den zwei Kanten, die die Seite ohnehin hat.

### Und eine Kante, die fehlt, weil sie fehlen muss

`NOT_FOUND_SWITCHES` ist `[1080, 720]`. Jede andere Seite hat dort eine 900 mit
denselben drei Schlüsseln — das Chrome. Diese Route kann keines rendern. ADR
0044s Einwand war zweimal aufgeschrieben und ist hier **zum ersten Mal
gemessen**. Als **#358** eröffnet; kommt das Chrome, wächst die Liste um eine
900, und der Durchzug sagt es.

### Gefunden — aus dem Bau von H10b

- **Der Minifier schreibt `280ms` zu `.28s` um.** Der erste Entwurf des
  Token-Tests verglich Text und wurde auf einem korrekten Build rot. Das Token
  liest sich in Entwicklung und Produktion verschieden und bedeutet dasselbe;
  verglichen wird jetzt über `parseMs`, als Zahl.
- **„Die 404 lädt kein JavaScript" war nie wahr.** Sie rendert ihr eigenes
  `<html>`, also lag die React-Laufzeit immer darin — sieben Dateien, auch auf
  `main`. Was H10a wirklich behauptet hat, gilt unverändert: `SYS.404.01` als
  Fläche kostet **zusätzlich** nichts.
- **Das Blatt verlangt drei Typangaben für ein Bauteil.** `600 11px`,
  `600 10.5px` und `500 10px` für `.btn` in einer Reihe. Es widerspricht sich
  selbst, nicht dem Bau; als `one-button-type` im Orakel.
- **Neun Bedienelemente auf der 404 waren nie gegen die 44px gemessen worden.**
  `touch-targets.coarse.spec.ts` ging nach `/` und in die Galerie und sonst
  nirgends — derselbe blinde Fleck, den H6b aufgeschrieben hat. Alle neun halten.
- **`make bundle-size` ist auf `main` rot**, mit #301s Meldung („holds framework
  and our own modules"). Kein Fund dieser Phase, aber ein Werkzeug, das die
  Zahl dieser Phase nicht liefern konnte — deshalb wurde von Hand gemessen.
- **#187 meldet sich in jedem e2e-Lauf**: drei Turbopack-Warnungen zu
  `instrumentation.ts` und der Edge-Runtime. Bestand, nicht neu.
- **`TestTheComparisonCostsTheSameWhateverItIsHanded` fällt unter Last durch.**
  Zweimal rot, während die volle Playwright-Suite mit acht Workern lief — einmal
  mit 2,8× und einmal mit 2,1×, und **beide Male war ein anderes Paar der
  Ausreißer**. Auf einer ruhigen Maschine dann 8 Läufe grün auf dem Branch und 5
  auf `main`. Der Test misst `ConstantTimeTokenEqual` gegen einen 2,0-Deckel;
  ein echter Kurzschluss wäre zwei Größenordnungen, ein Scheduler unter Volllast
  schafft die zwei aber auch. **Kein Go-Code in H10b.** Wer `make quickstart`
  neben einem e2e-Lauf startet, bekommt hier ein rotes Ergebnis, das nichts über
  den Code sagt. Als **#360** eröffnet; verwandt mit #291, aber ein anderer Test.

### Verschoben aus H10b

- **Die Trace-Staffel bleibt ungebaut.** Das Blatt lässt die sieben Logzeilen
  mit 420 ms Vorlauf und 150 ms je Zeile einlaufen. Bewusst außerhalb: der
  Backlog nennt für H10b vier Stücke, und die Staffel gehört sachlich zu I2, wo
  die Bewegungsregeln zentral entschieden werden. **09.09.2026, aus H10b.**
- **Das mobile Artboard setzt Bauteilgrößen, die der Bau nicht nimmt.** Der
  Terminalkopf steht dort auf 8,5px und die Routenliste auf 11px Abstand — für
  beide fehlt eine Stufe bzw. der Abstand liegt neun über der Skala. Nicht im
  Orakel, weil keine Entscheidung dazu aufgeschrieben ist. **09.09.2026.**
- **`/blog/kein-post` und `/work/kein-system`** sind als **#359** eröffnet.

---

## Vorher — 09.09.2026, H10a abgenommen: `v0.33.0` steht, der Tausch war sauber, und die 404 rendert serverseitig

`b4c2cbe` läuft, **`v0.33.0`**. Merge **00:57:59Z**, Deploy-Job 01:15:32Z →
01:16:00Z (**28 s**), der api-Prozess läuft seit **01:16:12.540Z**. Uhrzeit mit
`date -u` gelesen; 01:15Z liegt weit hinter dem Dokploy-Fenster 23:45–00:00.

Der `feat:`-Titel hat getan, was er soll: `v0.32.1` → **`v0.33.0`**, Minor, und
`/api/badge/version` meldet ihn.

### Der Zeuge hat den Tausch gesehen und nichts gefunden

```
/            1054 Anfragen   1054×200
/blog        1054 Anfragen   1054×200
/api/health  1054 Anfragen   1054×200
             ✓ every answer was 200
```

Über 1054 s, davon 7 s ohne Stichprobe. **Der dritte saubere Tausch in Folge** —
#304 wird damit immer unwahrscheinlicher, ist aber nicht widerlegt.

`check-deployed`: **8 Behauptungen, 1 nicht hier gestellt** — die Host-Seite, wie
immer. Beide Image-Digests aus `b4c2cbe` gebaut.

### Die Phase selbst, gegen Produktion gemessen

Das ist die Zahl, um die es in H10a ging — dass die Seite **auf dem Server**
entsteht und nicht erst im Browser:

```
/no-such-address       404  css=3  serverseitig gerendert  ✓
/de/no-such-address    404  css=3  ✓
/es/about              404  css=3  ✓
/a/b/c                 404  css=3  ✓
```

Und der Trace-Streifen trägt beides — die vorgerenderte Hülle sagt ehrlich
nichts, der gestreamte Teil ersetzt es durch die gemessenen Werte:

```
Hülle      REQUESTED  — NO DATA        TRACE  — NO DATA
gestreamt  REQUESTED  /no-such-address  TRACE  1760efb62dece07cb434695b2ce92a20
```

Dazu: fünf Routen gezeichnet, die Logzeile sagt `matching 5 mounted routes`,
`<title>404 — route not resolved</title>`, `noindex` von Next gesetzt, `[SOON]`
auf `SYS.404.01`.

### Gefunden — aus der H10a-Abnahme

- **`durationSec` meldet 1073 s für einen Deploy, der 28 s gedauert hat.**
  #242, die **vierzehnte** Notiz. Die Zahl misst weiterhin die Pipeline und nicht
  den Deploy, und sie steht weiterhin auf der Fallstudie. Bei H9c waren es
  1125 s zu 30 s — die Form ist stabil, der Fehler auch.
- **`make probe` läuft lokal nicht ohne `INTERNAL_PROBE_TOKEN`.** Kein Fund am
  System: die Sonde meldet an `/api/internal/probe`, und der geplante Lauf hat
  das Token. Hier notiert, damit die nächste Abnahme nicht zweimal darüber
  stolpert.

### Verschoben aus der H10a-Abnahme

- **Die 404 trägt kein Chrome.** `SiteHeader` und `SiteFooter` rufen
  `getDictionary()` → `next/root-params`, und `global-not-found` hat keine Route,
  von der ein Parameter zu lesen wäre. `PRIVACY` und `IMPRINT` sind von Hand
  gerendert. ADR 0044s Einwand bleibt gültig. **Braucht ein Issue.**
- **`/blog/kein-post` und `/work/kein-system` rendern clientseitig** — gemessen
  auch auf `main` vor der Phase. Bestehender Mangel, keine Regression.
  **Braucht ein Issue.**
- **Die Hülle ist englisch.** Einmal für die ganze Seite vorgerendert. Kostet
  heute nur den `/de`-Präfix auf fünf Links; ab P6 mehr.
- **`experimental.globalNotFound` ist ein experimentelles Flag.** Bei jedem
  Next-Bump prüfen, ob es noch existiert und die Seite noch serverseitig
  rendert. `e2e/notfound.spec.ts` ist der Wächter — er liest `response.text()`
  statt des DOM, weil Playwright das Skript ausführt.
- **#247 ist geschlossen**, `--t-disp-58` steht in `tokens.css`.
- H10b steht aus: Glitch, `REPLAY GLITCH`, Sheet-Parität, Sweep. Die 404 ist
  bislang die einzige H-Seite ohne `.sheet`- und `.sweep`-Spec.

---

## Vorher — 09.09.2026, H10a gebaut: vier Anläufe, und drei davon rendern die Seite nur im Browser

Die 404 sollte eine `not-found.tsx` sein. Sie ist es nicht geworden, und der
Grund war nur zu sehen, weil jeder Anlauf gegen einen Produktions-Build gemessen
wurde statt gegen die Erwartung. ADR 0073 hat die Tabelle.

**Der Kern:** weil das Wurzel-Layout in einem dynamischen Segment liegt
(ADR 0046), **ist** `app/[lang]/not-found.tsx` die Wurzel-404 — und Next liefert
eine Wurzel-404 durch sein Fehlerdokument aus:

```
/nonsense   404   <html id="__next_error__">
                  Körper: nur <script>
                  Stylesheets im <head>: 0
                  ohne JavaScript: weiße Seite
```

Auf der Route, die diese Anlage häufiger ausliefert als jede andere. Gebaut ist
jetzt `app/global-not-found.tsx` — Nexts eigene Antwort für genau diese Baumform,
hinter `experimental.globalNotFound`.

```
/nonsense        404  css=3  serverseitig gerendert  ✓
/de/nonsense     404  css=3  ✓
/es/about        404  css=3  ✓
/a/b/c           404  css=3  ✓
/                200  unverändert
```

### Gefunden — aus dem Bau von H10a

- **Eine Catch-all-Route überschattet die echten Seiten.** `app/[lang]/[...rest]`,
  das nur `notFound()` ruft, hat `/`, `/work` und `/blog` mit dem 404-Körper unter
  **Status 200** beantwortet. Der teuerste denkbare Fehlschlag, und ohne die
  Messung wäre er grün durchgegangen.
- **`app/layout.tsx` entfernt `lang` aus `next/root-params`.** Ein Root-Parameter
  ist ein Segment *über* dem Wurzel-Layout; zieht man eines ein, hört `[lang]`
  auf, einer zu sein. Der Build sagt `Export lang doesn't exist in target
  module`, und `getDictionary()` hängt daran. Der strukturell sauberste Weg ist
  damit versperrt, solange ADR 0046 gilt.
- **`role="status"` auf einem `<ol>` ersetzt die Listenrolle.** Jedes `<li>`
  verliert seinen Container; aus sieben Logzeilen werden sieben Waisen. Axe hat
  es gefunden, ein Prüfer hätte es nicht. Die Rolle ist gestrichen.
- **Der Seite fehlte ein `<title>`.** Sie umgeht jedes Layout, erbt also auch
  keine Metadaten. Ebenfalls axe.
- **Der Browser kodiert die Adresse, bevor sie ankommt.** `/<img src=x
  onerror=alert(1)>` erreicht die Seite als `/%3Cimg%20…`. Die rohen Bytes
  kommen nur von einem Client, der nicht kodiert — `curl`, ein Scanner. Beide
  Formen sind jetzt geprüft, die rohe im Unit-Test, die kodierte im e2e.
- **`headers()` im Rumpf der Seite ist unter `cacheComponents` ein Build-Fehler.**
  Die Suspense-Grenze ist der vorgesehene Weg, und der Status hält: 404 mit
  Grenze, gemessen.
- **Das e2e-Rig hat noch nie einen Statuscode behauptet.** Bis H10 antwortete
  jede Seite 200 und die Frage kam nicht auf. `notfound.spec.ts` ist die erste
  Datei, die `response.status()` prüft — und die erste, die `response.text()`
  liest statt des DOM, weil Playwright das Skript ausführt und eine nur im
  Browser gerenderte Seite sonst wie eine funktionierende aussieht.
- **#247 ist geschlossen:** `--t-disp-58` ist die vierzehnte Displaystufe, der
  Schalter liegt auf der vorhandenen 720er-Kante.

### Verschoben aus H10a

- **Die 404 trägt kein Chrome.** `SiteHeader` und `SiteFooter` rufen
  `getDictionary()` → `next/root-params`, und hier gibt es keine Route, von der
  ein Parameter zu lesen wäre. `PRIVACY` und `IMPRINT` werden von Hand
  gerendert — eine zweite, kleinere Kopie einer Fußzeilenreihe. ADR 0044s
  Einwand bleibt gültig. **Braucht ein Issue.**
- **Die Hülle ist englisch.** Einmal vorgerendert für die ganze Seite, also kein
  Sprachsegment zu lesen. Kostet heute nur den `/de`-Präfix auf fünf Links, weil
  die Überlagerungen leer sind. **Ab P6 kostet es mehr.**
- **`/blog/kein-post` und `/work/kein-system` rendern clientseitig** — gemessen
  **auch auf `main`, vor dieser Phase**. Bestehender Mangel, keine Regression.
  **Braucht ein Issue.**
- **`experimental.globalNotFound` ist ein experimentelles Flag.** Bei jedem
  Next-Bump prüfen, ob es noch existiert und die Seite noch serverseitig
  rendert. `notfound.spec.ts` ist der Wächter.
- H10b steht aus: Glitch, `REPLAY GLITCH`, Sheet-Parität, Sweep.

---

## Vorher — 07.09.2026, H9c abgenommen: `v0.32.0` steht, und der Zeuge hat 3330 Anfragen ohne einen Fehlversuch gesehen

`d389891` läuft, **`v0.32.0`**. Merge **15:28:13Z**, Deploy-Job 15:46:32Z →
15:47:02Z (30 s), der api-Prozess läuft seit **15:47:15.976Z**. Uhrzeit mit
`date -u` gelesen; 15:46Z liegt weit vor dem Dokploy-Fenster 23:45–00:00.

**Die Lücke aus H9b ist zugeschrieben, nicht geflickt.** Der `feat:`-Titel hat
getan, was die H9b-Abnahme vorhergesagt hat:

```
v0.32.0   getaggt 15:32:06Z
/api/badge/version   v0.32.0     ← vorher v0.31.0-3-g254cd67
```

`check-deployed`: **8 Behauptungen, 1 nicht hier gestellt** — die Host-Seite, wie
immer. Beide Image-Digests aus `d389891` gebaut.

### Der Zeuge hat den Tausch gesehen und nichts gefunden

```
/            1110 Anfragen   1110×200
/blog        1110 Anfragen   1110×200
/api/health  1110 Anfragen   1110×200
             ✓ every answer was 200
```

**3330 Anfragen, kein einziger Nicht-200.** Der Lauf endete, als `/api/health`
`d389891` aus einem **neuen Prozess** meldete — der Tausch ist also bezeugt und
nicht verpasst. Je 8 s pro Pfad tragen keine Stichprobe; das ist die Lücke des
Messgeräts, nicht der Seite.

Damit ist es der **zweite** Lauf in Folge ohne verlorene Verbindung, nach
dreien, die je eine pro Pfad verloren. Der Zustand aus #304 ist heute nicht
aufgetreten.

**Vorlaufzeit 1099 s** — Merge bis Deploy-Start. Die dritte Messung:

```
H9a  2026-09-04   927 s
H9b  2026-09-06  1461 s
H9c  2026-09-07  1099 s
```

Der Deckel von 1800 hält weiter mit dem Faktor, den `witness.sh` seit dieser
Phase ausspricht: 1,23× der längsten Messung. Ich bin mit `WITNESS_MAX_SEC=2400`
gefahren, gebraucht hätte es 1110 — die Vorgabe hätte gereicht.

### Gegen Produktion gemessen, nicht lokal

| | |
|---|---|
| `home.spec` SYS.04, sieben Breiten | **56 grün** — inkl. der Zeile, die den Eintrag wirklich abruft |
| `blog-index` · `blog-post` · `case-study.ops` | **319 grün** |
| Zeilen auf `/` | drei Links, alle **200**, `/de` trägt den Präfix |
| Sitemap | 90 → **93 URLs**, davon **75** Beitragsrouten (25 × 3) |
| Feed | 24 → **25 Einträge**, neuester `025-…` |
| `incidents` in Produktion | weiter `[]` |

### Der Fund der Abnahme: `home.spec` lässt sich gegen Produktion nicht ganz fahren

Der volle Lauf meldet **158 grün und 35 rot**, und die 35 sind fünf Tests über
sieben Breiten — alle fünf in `HOME.01`. Sie behaupten die Ausfallpanels:
`main .st-empty-panel` viermal, jedes mit `— NO DATA` und einer Begründung, die
ihren Endpunkt nennt.

Der Kopfkommentar des Specs sagt selbst, warum das so ist:

> THE RIG RUNS A PRODUCTION BUILD WITH NO API — playwright.config.ts says so —
> so every API-backed section stands in its outage panel, every run.

**Gegen Produktion antwortet die API, also gibt es keine Panels.** Diese fünf
Tests sind dort nicht rot, sondern *unlaufbar* — sie prüfen die Abwesenheit
einer Antwort, und die Abwesenheit ist eine Eigenschaft des Rigs.

Das ist kein Defekt, und es ist auch nichts, was H9c verursacht hat. Es ist eine
**Eigenschaft des Abnahmeverfahrens, die nirgends stand**: die H9a- und
H9b-Abnahmen haben die Blog-Specs gegen die Seite gezogen und `home.spec` nie —
also ist niemand hineingelaufen. Wer es das nächste Mal tut, hält 35 rote Tests
in der Hand und muss von vorn herausfinden, dass sie richtig sind.

**Der SYS.04-Block ist genau der Gegenbeweis dazu** und läuft gegen Produktion
vollständig: seine Quelle ist `content/posts` im Image, nicht die API. Das steht
sogar im selben Kommentar — „SYS.04 IS NOT HERE AT ALL, which is the thing that
changed."

### Die ganze CI kontrolliert, und der rote Lauf auf `main` ist älter als diese Phase

`schedule/ci` vom 07.09. 09:22Z auf `df72a3e` — der wöchentliche Scanner-Lauf,
zwei Jobs rot, **beide bekannte offene Issues und keiner ein Sicherheitsfund**:

```
scan       check-pins-online   syft v1.51.0 → v1.51.1
                               golangci-lint v2.13.1 → v2.13.2     #300, wortgleich
retention  prune-registry      "production runs df72a3e and no version of
                                timseil-api carries sha-df72a3e"   #299, zweites Mal
```

Was im selben Lauf grün war, ist die Frage, auf die es ankommt:

```
✓ govulncheck: nothing reachable
✓ npm audit: nothing high or above in what ships
```

**Zwei neue Fakten zu #299**, die es beim ersten Mal noch nicht gab:

1. Der `push`-Lauf für `df72a3e` war am 06.09. **erfolgreich** und hat also
   veröffentlicht. „Der Deploy hat nie gebaut" scheidet als Erklärung aus.
2. Die Zeile darüber lautet `50 tagged builds, 50 indexes, 1 orphaned build(s)`.
   **Zweimal exakt 50** ist die Gestalt einer Seitengrenze, nicht die eines
   Bestands — und Paginierung ist genau die Hälfte, die #299 offenlässt.

Von hier aus nicht zu entscheiden, wie das Issue es vorhergesagt hat:

```
gh api /users/G1NG4R/packages/container/timseil-api/versions
  403 — You need at least read:packages scope
```

## Gefunden — aus der H9c-Abnahme

- **Ein Abnahmelauf gegen Produktion hat eine Teilmenge, die er nicht fahren
  kann.** Fünf Tests in `home.spec` behaupten die Ausfallpanels, und die gibt es
  nur, weil das Rig ohne API baut. Die Regel dahinter ist allgemeiner als dieser
  Spec: **ein Test, der eine Abwesenheit prüft, prüft die Umgebung mit** — und
  eine Umgebung, die die Abnahme absichtlich austauscht, nimmt ihm seine
  Voraussetzung. Gehört benannt, bevor es jemand als Regression liest.
  *(07.09.2026, H9c-Abnahme)*
- **Zweimal exakt 50 ist keine Zahl, sondern eine Seitengrenze.** Der neue Fakt
  zu #299 oben, als Regel: eine runde Zahl, die zweimal an zwei Stellen
  derselben Ausgabe steht, ist eher die Vorgabe eines Lesers als der Bestand
  eines Regals. Dieselbe Familie wie die Acht aus H9b — nur andersherum, weil
  hier die Zahl das Messgerät verrät statt die Zeichnung.
  *(07.09.2026, H9c-Abnahme)*
- **`durationSec` sagt 1125 s, der Deploy dauerte 30 s.** #242, **dreizehnte
  Notiz**, und wieder auf die Sekunde nachgerechnet: Merge 15:28:13Z →
  `lastDeploy.at` 15:47:00Z sind 1127 s; der Job lief 15:46:32Z → 15:47:02Z.
  *(07.09.2026, H9c-Abnahme)*
- **1110 Anfragen pro Pfad ohne einen einzigen Abbruch, zum zweiten Mal in
  Folge.** Nach drei Läufen, die je eine verloren. Noch kein Schluss, aber die
  Reihe kippt. *(07.09.2026, H9c-Abnahme)*

## Verschoben aus der H9c-Abnahme

- ~~**Der `pr-title / title`-Check ist noch nicht verpflichtend.**~~ — erledigt
  am 07.09., zusammen mit `e2e`, das dieselbe Lücke hatte. Siehe unten.
- ~~**#299 braucht einen Token mit `read:packages`**~~ — brauchte keinen. Der
  OCI-Endpunkt, den `registry.sh` selbst benutzt, ist anonym; die Antwort steht
  im #299-Abschnitt.
- ~~**#300 unverändert.**~~ — beide gehoben, siehe den Pin-Abschnitt.
- **#206 unverändert offen.** `{"accepted":8,"delivered":7,"rate":87.5}` steht
  wie vor drei Tagen.
- **Der falsche Ausfall vom 05.09. steht weiter im Raster.**
- **#292, #293, #303 und #304 unverändert**, keiner davon von dieser Phase
  berührt.

---

## Zwischendurch — 08.09.2026: die Dependabot-Welle, und der Titel-Wächter misst nicht, was auf `main` landet

Sieben offene Dependabot-PRs, alle sieben `BLOCKED` — und **keiner davon wegen
seines Inhalts.** `title` ist seit #348 Pflicht-Kontext, `pr-title.yml` kam mit
#345 um 17:28Z, und alle sieben Branches wurden vor 05:17Z desselben Tages
geschnitten. Ein Pflicht-Kontext, den nie ein Ereignis ausgelöst hat, meldet
nie — die Oberfläche sagt dazu nur `Expected — Waiting for status to be
reported`.

**Der billige Auslöser ist eine Titel-Änderung.** `ci.yml` hört auf
`pull_request` ohne `types:`, also nur `opened, synchronize, reopened`;
`pr-title.yml` hat `edited` dazu. Ein Titel hin und byte-genau zurück lässt
`title` laufen und lässt die elf vorhandenen Check-Runs stehen — Sekunden statt
eines Rebase mit 17 Minuten `e2e`. Dass die Workflow-Datei vom Merge-Ref kommt
und nicht vom Head, ist die Voraussetzung dafür; sie hält.

**Alle sieben sind durch, einzeln gemergt und einzeln deployt.** Jeder gegen
`/api/health` nachgemessen statt gegen die Job-Farbe:

```
#341  49b5f62  traefik-Digest (Labor-Overlay)          deploy 12:42:37Z
#340  abd173a  golang-Digest in api/Dockerfile          deploy 13:45:42Z  (nach Re-Run)
#343  0cbc3e0  next 16.3.4                              deploy 14:24:58Z
#351  d746130  web-development, 6 Updates (ersetzt #344) deploy 15:22:33Z
#274  5406a66  Loki 3.7.7                               deploy 16:12:18Z
#342  e8f1c54  goose 3.28    + stack.gen.json von Hand  deploy 16:38:17Z
#275  52bfbd4  Alloy 1.19.2  + stack.gen.json von Hand  deploy 17:00:38Z
```

Nach jedem Deploy sackt `p95` sichtbar ab und erholt sich — 182 ms, 312 ms
gegen 39–68 ms im Ruhezustand, und `GET /` einmal bei 2,57 s, drei Messungen
später bei 0,26 s. **Das ist der Neustart im Fenster, keine Regression.** Wer
die erste Messung nach einem Deploy für den Zustand hält, meldet sieben
Regressionen an einem Nachmittag.

### Der Fund: der Wächter misst den Titel ohne das Suffix, das der Squash anhängt

`.githooks/commit-msg` begrenzt das Subject auf 72 Zeichen, und `pr-title.yml`
gibt ihm den **PR-Titel**. Auf `main` landet aber `<Titel> (#N)` — sieben
Zeichen, die niemand prüft.

```
#342   85 Zeichen  → rot,   auf main 92
#343   74 Zeichen  → rot,   auf main 81
#344   60 Zeichen  → grün,  auf main 67
#341   47 Zeichen  → grün,  auf main 54  (gemerged)
```

Ein Titel mit 70 Zeichen ist für den Wächter grün und steht mit 77 auf `main`.
Heute ist die Lücke harmlos, weil die zwei roten weit über der Grenze lagen —
ein Titel zwischen 66 und 72 fällt lautlos durch.

### Gefunden

- **Dependabots Titel sind für dieses Repository zu lang.** Zwei von sieben über
  72 Zeichen, beide auf demselben Muster: der Gruppen-Nachsatz `… in /web in the
  web-production group` und der volle Modulpfad
  `github.com/pressly/goose/v3`. `.github/dependabot.yml` hat kein Feld, das
  einen Titel kürzt. Also Handarbeit pro PR — und da der Titel der Commit auf
  `main` wird, ist das Kürzen ohnehin eine Entscheidung und kein Formalismus.
- **Der Squash-Dialog hängt `Co-authored-by: dependabot[bot]` an.** In `49b5f62`
  drin, in `9f97d2c` und `c4368bf` nicht — vier der letzten neun
  Dependabot-Squashes tragen sie. `CLAUDE.md` schließt `Co-Authored-By` aus; die
  Zeile entsteht in GitHubs Oberfläche, nicht im Branch, und `main` ist gegen
  Force-Push gesperrt, also ist sie nicht mehr korrigierbar. Entweder das
  Häkchen beim Mergen, oder die Regel benennt die Ausnahme.
- **Fulcio hat den Deploy von #340 angehalten, und `make sign` hat keinen zweiten Versuch.**
  `publish` Schritt 14, 13:11:44Z: die Signatur des api-Images war durch, die
  SBOM-Attestierung fiel eine Sekunde später mit
  `Post "https://fulcio.sigstore.dev/api/v2/signingCert": read: connection reset by peer`.
  `deploy` hat `needs: [check, db, e2e, publish]`, wurde also übersprungen —
  `main` stand auf `abd173a`, Produktion auf `49b5f62`. Das Gatter hat richtig
  gehalten; der Fund ist, dass **ein TCP-Reset eines fremden Dienstes einen
  Deploy kostet**, weil `tools/sign.sh` `cosign sign` und `cosign attest` genau
  einmal versucht. Ein Re-Run repariert es, aber der ist Handarbeit und muss
  jemandem auffallen. Kandidat für ein Issue: Wiederholung mit Backoff um die
  zwei `cosign`-Aufrufe, oder die bewusste Entscheidung, dass Sigstore-Ausfälle
  von Hand quittiert werden.
- **Ein `rerun --failed` baut neu, und der Digest ist ein anderer.** Erwartet
  war eine zweite Signatur am selben Digest; tatsächlich ging
  `api@sha256:19e19b27…` aus dem ersten Versuch und `api@sha256:8f4be8d0…` aus
  dem Re-Run hervor. Der Build ist nicht bit-reproduzierbar. **Der erste Digest
  liegt damit untagged in GHCR — signiert, aber ohne SBOM-Attestierung**, weil
  genau dazwischen der Reset kam. Kein Sicherheitsproblem (er ist von keinem Tag
  aus erreichbar und trägt eine gültige Signatur dieser Workflow-Identität),
  aber Registry-Müll, den nichts wegräumt und den `registry.sh` nach #299 jetzt
  sehen kann. Zusammen mit dem Punkt darüber: ein fehlgeschlagener `publish`
  hinterlässt immer eine halb beurkundete Schicht.

- **Ein Dependabot-Rebase schreibt den PR-Titel neu, und die Kürzung ist weg.**
  #342 stand nach dem Kürzen auf 47 Zeichen; der Rebase um 15:57Z setzte
  `… in the go group across 1 directory` — **104 Zeichen**, länger als vorher.
  Daraus folgt eine Reihenfolge, die nicht offensichtlich ist: **der Titel wird
  zuletzt gesetzt**, nach dem letzten Eingriff von Dependabot. Ein eigener
  Commit auf den Branch beendet dessen Rebases, ändert den Titel aber nicht —
  also erst pushen, dann den Titel schreiben.
- **`@dependabot rebase` kann einen Gruppen-PR schließen statt ihn zu rebasen.**
  #344 (`web-development`, fünf Updates) wurde auf die Bitte hin mit *"Looks
  like these dependencies are updatable in another way"* geschlossen und
  dreißig Sekunden später als **#351 mit sechs** Updates neu eröffnet — die
  Gruppe war unter ihm neu aufgelöst worden, weil #343 `next` auf `main`
  gehoben hatte. Das ist das bessere Ergebnis, aber es heißt: **die PR-Nummer
  einer Gruppe überlebt einen Rebase nicht**, und wer sie in einer Notiz führt,
  führt eine tote Nummer.
- **Der Grund, den Rebase überhaupt zu erzwingen, hielt der Prüfung stand.**
  GitHub meldete #344 als `MERGEABLE` — die Diffs überschnitten sich nicht,
  `next` lag in `dependencies`, die Gruppe in `devDependencies`. Textuell
  mergebar ist aber nicht dasselbe wie ein stimmiges Lockfile, und die grünen
  Häkchen waren vom 07.09. gegen den alten Baum. Bei `strict: false` merkt das
  nichts. Der Ersatz-PR trug dann sechs statt fünf Updates — die Auflösung war
  also tatsächlich eine andere.
- **Alloy 1.19 liefert, und das ist gegen Loki geprüft.** Zwei Aussagen, zwei
  Belege: der Collector ist hochgekommen und war nach vier Minuten noch oben —
  keine Restart-Schleife —, und in Loki stehen Zeilen mit Zeitstempel **nach
  dem Deploy**. Die zweite Hälfte war nötig, weil die erste sie nicht enthält:
  `/api/health` beantwortet die Frage nicht, denn die Metriken kommen über
  Traefik aus Prometheus, und **Prometheus hängt nicht an Alloy**. Alloys
  einzige Aufgabe in `ops/alloy/config.alloy` ist Docker-Logs → Loki. Ein
  Collector, der läuft und nichts weiterreicht, sieht von außen aus wie einer,
  der arbeitet.
- **`stack.gen.json` blockt #342 und #275** — kein Fund, der Handgriff aus
  `.github/dependabot.yml`. Hier nur notiert, damit die beiden nicht als „rot,
  also abgelehnt" gelesen werden.

---

## Zwischendurch — 07.09.2026: die Gatter sind scharf, und `e2e` hatte dieselbe Lücke

Sieben Pflicht-Kontexte werden neun. Gesetzt über `tools/github-setup.sh` und
nicht in der Oberfläche — der Runbook lässt dafür keinen zweiten Weg zu.

```
vorher   check · db · images · scan · codeql (go) · codeql (javascript-typescript) · CodeQL
nachher  … + e2e + title
```

Vorher und nachher über die API verglichen: **`contexts` ist das Einzige, was
sich bewegt hat.** `strict`, `enforce_admins`, lineare Historie, Force-Push,
Löschen, Conversation-Resolution, `restrictions` — alle identisch geblieben.

### Der Fund: `e2e` fehlte auch, und das war nie entschieden

`title` war die bekannte Lücke. Beim Nachtragen kam heraus, dass **`e2e`
genauso fehlte** — und anders als bei `quickstart` und `deploy`, die beide mit
Grund draußen stehen, stand dazu nirgends etwas.

```
Kontext-Liste zuletzt angefasst   #130
e2e kam in ci.yml an              #269
title kam an                      #345
```

Die Liste ist der einzige Teil der CI, der seit #130 stillstand, während
`ci.yml` den Job dazubekam, der als einziger die Seite **baut und bedient**.
Eine Auslassung, keine Entscheidung — und der Unterschied ist genau der, den
dieses Repository sonst überall aufschreibt.

### Der Name wurde erfragt, nicht abgeleitet

Ein falscher Kontext sperrt `main`, und `enforce_admins` hält auch mich
draußen. Also nicht geraten:

```
gh api repos/…/commits/<sha>/check-runs --jq '.check_runs[].name'
  … db · deploy · e2e · images · publish · quickstart · retention · scan · title
```

**`title`, nicht `pr-title / title`.** Die zusammengesetzte Form ist eine
Anzeige mancher Oberflächen und nicht der Name des Check-Runs — ein Detail, das
zwischen „Gatter" und „gesperrtes `main`" entscheidet.

### Und die Liste ist nicht der Beweis

Der Beweis ist dieser PR. Eine Liste, die dasteht und nichts blockiert, ist ein
falscher Name — also wird `mergeStateStatus` hier gelesen, solange `e2e` läuft.

## Gefunden — beim Scharfstellen

- **Die Liste der Pflicht-Checks altert anders als die CI.** `ci.yml` bekommt
  Jobs, weil jemand sie schreibt; die Liste bekommt Einträge nur, wenn jemand
  daran denkt. Zwei Orte, ein Wissen, und nur einer hat einen Auslöser. Dieselbe
  Form wie #241 — nur dass die veraltete Kopie hier nichts falsch **sagt**,
  sondern etwas nicht **tut**. *(07.09.2026)*
- **Ein Testmerge ist billiger als ein CI-Lauf und beantwortet dieselbe Frage.**
  #348 lag drei Commits hinter `main`, und `strict: false` ist im Repo eine
  begründete Entscheidung. Statt 18 Minuten neu zu fahren: das echte
  Merge-Ergebnis lokal gebaut und `make check` darauf laufen lassen.
  *(07.09.2026)*

---

## Zwischendurch — 07.09.2026, #299 beantwortet: die Registry hatte recht

Das Issue fragte, welche Hälfte falsch ist — „whether the registry really does
not carry that version, or whether the script reads its inventory too shallowly"
— und verlangte, **einmal zu zählen**. Gezählt, und zwar **ohne**
`read:packages`: der OCI-Endpunkt, den `registry.sh` benutzt, ist anonym.

```
GET /v2/g1ng4r/timseil-api/tags/list
  100 Tags   (50 × sha-xxxxxxx  +  50 × sha256-…)
  link: </v2/…/tags/list?last=sha256-a0481c07…&n=0>; rel="next"

GET …?n=1000
  246 Tags   123 × sha-      sha-df72a3e vorhanden, sha-d389891 vorhanden
```

**Das Skript liest zu flach.** GHCR paginiert und sagt es im `Link`-Header;
`registry.sh` las den Rumpf und ließ den Header fallen. Die fehlende Hälfte war
die neuere — deshalb genau der Satz aus dem CI-Lauf.

Und die Zahl, die es verraten hat, war die im Backlog notierte: `50 tagged
builds, 50 indexes`. Zweimal dieselbe runde Zahl ist eine Seitengröße.

### Der Fund daneben: ein Repository, zwei Listungsstrategien

`prune-registry.sh:255-268` — der **Lösch**pfad — paginiert die Packages-API
korrekt, Seite für Seite, bis eine kürzer als 100 ist. Der **Plan**pfad, der
über `registry.sh` geht, tat es nicht.

Der Pfad, der etwas zerstören kann, las vollständig. Der Pfad, der nur berichtet,
nicht. Beide im selben Repository, beide von derselben Hand.

### Und der erste ehrliche Lauf findet sofort die andere Ursache

```
123 tagged builds, 123 indexes, 1 orphaned build(s)
✗ the plan removes 560 of about 583 versions
```

Der Satz „no version of timseil-api carries sha-…" ist weg. Dafür feuert der
Rückstände-Wächter — und **er hat recht**: 123 Builds, behalten werden 10, und
gelöscht wurde noch nie etwas. `GHCR_PRUNE_ENABLED` ist nicht gesetzt,
`GHCR_PRUNE_TOKEN` existiert nicht. Die Aufräumung war nie scharf; das erklärt
die 123.

Sein eigener Kommentar sagte es vorher: „A truncated listing and a large genuine
backlog look identical from here." Die Meldung nannte trotzdem nur die erste
Ursache — richtig geraten, solange die Paginierung fehlte, und ab jetzt die
unwahrscheinlichere. Sie nennt jetzt beide.

**`retention` bleibt damit rot, aus einem anderen und richtigen Grund.** Das ist
Fortschritt und keine Reparatur: das Skript sagt jetzt die Wahrheit.

## Gefunden — aus #299

- **Zwei Wege zu einer Frage, und nur der gefährliche war richtig.** Derselbe
  Baum listet Registry-Versionen an zwei Stellen: der Löschpfad paginiert, der
  Berichtspfad nicht. Wo eine Fähigkeit zweimal gebaut wird, ist die
  sorgfältigere die, hinter der eine Folge steht — und die andere wird still
  falsch. *(07.09.2026, #299)*
- **Ein `Link`-Header ist eine Aussage der Gegenseite über die Vollständigkeit
  der eigenen Antwort.** Ihn zu ignorieren macht aus einer Seite einen Bestand,
  ohne dass irgendwo eine Zahl falsch aussieht. Gilt für jede paginierte API,
  die dieses Projekt noch anfassen wird. *(07.09.2026, #299)*
- **Der Wächter, der zwei Ursachen hat, muss zwei nennen.** Solange die
  Paginierung fehlte, war die eine Ursache immer die richtige — und die Meldung
  wurde zur Diagnose statt zur Frage. *(07.09.2026, #299)*
- **`read:packages` wurde nicht gebraucht.** Das Issue verlangte einen Token; die
  Antwort lag am anonymen Endpunkt, den das Skript selbst benutzt — also an der
  aussagekräftigeren Quelle. Ein Scope, den nichts braucht, wurde nicht
  hinzugefügt. *(07.09.2026, #299)*

## Verschoben aus #299

- **Die 113 überzähligen Builds bleiben liegen.** Sie zu entfernen setzt voraus,
  dass Löschen überhaupt scharf ist — `GHCR_PRUNE_ENABLED` und ein
  `GHCR_PRUNE_TOKEN` mit `delete:packages`. Das ist eine eigene Entscheidung mit
  einem eigenen Geheimnis und gehörte nicht in diesen Zweig.
- **Danach reicht ein Lauf nicht.** Der Wächter lässt höchstens die Hälfte des
  Bestands pro Lauf fallen, also `KEEP_BUILDS` stufenweise senken — 65, 37, 23,
  … — statt den Wächter zu lockern. Gerechnet, nicht geschätzt: 560 von 583
  Versionen wären ein Zug, erlaubt sind 291.

---

## Zwischendurch — 07.09.2026, #300: die zwei Pins, und ein Test, der aufgehört hatte zu prüfen

`syft v1.51.0 → v1.51.1` und `golangci-lint v2.13.1 → v2.13.2`. Seit dem 31.08.
offen, seitdem jeden Montag rot. **Alle vier Pins sind zum ersten Mal seit dann
aktuell.**

```
✓ cosign v3.1.3 is current
✓ gitleaks v8.30.1 is current
✓ syft v1.51.1 is current
✓ golangci-lint v2.13.2 is current
```

Der Lint-Bump kostet nichts: `0 issues` über ganz `api/`, keine neue Regel, die
etwas anzumerken hätte.

### Der Fund: der Selftest hatte den Digest abgeschrieben, den er prüft

`make check` fiel nach dem Bump um, an einer Stelle, die mit syft nichts zu tun
zu haben schien:

```
pins
  ✗ a truncated digest rejected (accepted, should reject)
```

Die Zeile kürzte den Digest **per Literal**:

```sh
sed -i 's/@sha256:678bfa565b60…dfbb0/@sha256:678bfa565b60f747aac0f8e964fe5588a/' tools/sbom.sh
```

Sobald der Pin sich bewegt, greift das `sed` ins Leere, die Datei bleibt gültig,
und der Fall meldet „accepted, should reject". **Der Test hätte still aufgehört
zu prüfen** — gefangen nur, weil er nach der falschen Seite versagt: er
behauptet eine Ablehnung und merkt, dass sie ausbleibt. Wäre er andersherum
geschrieben, wäre er ab heute grün und leer gewesen.

Repariert wertunabhängig statt nachgezogen: gekürzt wird jetzt, was immer für
ein 64-Zeichen-Digest dasteht. Dieselbe Familie wie #241 — zwei Kopien einer
Zahl, und nur eine bewegt sich.

### Und der Digest wird von niemandem gegen seinen Tag geprüft

`check-pins.sh --online` vergleicht **nur den Versions-String** gegen
`tag_name` der Release-API. Ob der `@sha256:` daneben zu genau diesem Tag
gehört, prüft nichts. Ein richtiger Kommentar über einem falschen Digest bliebe
grün.

Deshalb von Hand aufgelöst und gegengeprüft — und die Gegenprobe ist der Beleg,
dass die Methode dieselbe ist, mit der der Pin ursprünglich gesetzt wurde:

```
v1.51.0   sha256:678bfa565b60f747aac0f8e964fe5588a24445b8d0a480e91f6efd70020dfbb0   ← wie in sbom.sh
v1.51.1   sha256:95fe0835e5bebc6f8b1f8acef68d47d63d594ef4c0f25c097ff853b23cbac74c
```

Und `sbom.sh` gegen ein echtes Image gefahren, damit die Zahl nicht nur dasteht:
Docker zog **denselben** Digest und syft v1.51.1 lieferte 22 Pakete.

## Gefunden — aus dem Pin-Bump

- **Ein Test, der einen Wert abschreibt, den er prüft, hört mit dem nächsten
  Bump auf zu prüfen.** Der Fund oben, als Regel. Er ist hier nur aufgefallen,
  weil der Fall eine *Ablehnung* behauptet: ein Fixture, das eine *Annahme*
  behauptet, wäre unter derselben Änderung grün geblieben und leer geworden.
  **Fixtures gehören an die Gestalt gebunden, nicht an den Wert.**
  *(07.09.2026, #300)*
- **`check-pins.sh --online` prüft die Version und nie den Digest.** Der Pin
  besteht aus zwei Teilen, und geprüft wird einer. Keine neue Prüfregel dafür —
  es ist noch nichts passiert, und CLAUDE.md verlangt einen benennbaren Vorfall.
  Aufgeschrieben, damit ein erster Vorfall nicht als Überraschung ankommt.
  *(07.09.2026, #300)*
- **Die verdeckte Kopie in `~/.local/bin` ist mitgewandert**, mit Prüfsumme
  gegen die veröffentlichte Liste. `/usr/bin/golangci-lint` steht weiter auf
  2.12.2 aus dem Arch-Paket und bleibt verdeckt — `pacman` bewegt den falschen
  Pin. *(07.09.2026, #300)*


---

## Vorher — 07.09.2026, H9c gebaut: vier Ablehnungen sind verfallen, und eine war weiter richtig

**Zweig `phase/h9c-dangling-references`.** ADR 0071 hat den Rest von H9 als „die
drei hängenden Verweise" benannt. Sie sind erledigt — zwei als Link, einer als
Ablehnung mit neuem Grund — und dazu #32, der PR-Titel-Wächter und die ehrliche
Zahl in `witness.sh`.

Noch nicht gegen Produktion gemessen — das ist die Abnahme und kommt nach dem
Merge.

### Der Fund der Phase: der Link, den #298 verlangt, wäre eine 404 gewesen

Das Issue ist vier Sätze lang und über seine eigenen Prämissen vollkommen
richtig: bis H9a war ein `<a>` auf `/blog/<slug>` eine 404, danach nicht mehr,
und „nichts wird rot, wenn ein Link möglich wird". Ich war einen Schritt davon
entfernt, genau das zu tun, was dort steht — und habe beim Aussuchen eines Slugs
für die Galerie die Datei nicht gefunden.

```
fixture   incidents.post_slug = '001-fixture-outage'        keine Datei, absichtlich
Galerie   INC-001  011-the-migration-that-locked-the-table   keine Datei
Galerie   INC-002  012-acme-json-and-the-three-am-restart    keine Datei
Produktion  GET /api/systems/timseil-dev  ->  "incidents": []
```

**Kein einziger `post_slug` in diesem Projekt nennt eine Datei, die es gibt.**
Das echte `011-` heißt `a-test-about-the-menu-reported-a-bug-in-the-hero`, das
echte `012-` `the-preview-had-a-shorter-cascade-than-the-page`. Produktion hat an
jedem Tag, an dem die Seite existiert, `incidents: []` geantwortet — die einzige
Fläche, auf der ein Leser diese Auszeichnung je sehen konnte, ist die Galerie,
und dort waren **beide** Einträge falsch.

Ein bedingungsloser Link hätte Invariante 5 in genau der Phase gebrochen, deren
erklärter Zweck sie war. Gebaut ist deshalb die Bedingung: `postFor` löst auf,
und was nicht auflöst, bleibt Text — wie bisher. Die Galerie zeigt jetzt beide
Hälften, und ein Test verlangt **genau einen** Anker zwischen zwei Incidents.

### Und der Pfeil war nie eine Frage des Renderers

`lib/work/log.ts` hielt den `→` zurück, weil `/blog/<slug>` eine 404 war. Das
Blatt sagt aber, die Zeile verbinde „jedes System mit den Posts, die darüber
geschrieben wurden" — der Pfeil öffnet also **keinen Beitrag, sondern eine
gefilterte Liste.** Diese URL gibt es nicht: ADR 0071 §8 hat den Filterzustand
aus der Adresse gehalten, und der Index hat zwei Achsen, `tag` und `q`, von denen
keine ein System ist.

Der Grund erlischt, die Entscheidung bleibt. Das ist die Regel, die der
H9a-Backlog notiert hat — „Der Grund für eine Abwesenheit kann erlöschen, ohne
dass die Abwesenheit falsch wird" — zum ersten Mal **angewandt** statt entdeckt.

```
feed         Grund verfallen, Ablehnung war falsch     -> H9b eingelöst
LogRow       Grund verfallen, Ablehnung war falsch     -> eingelöst
IncidentLog  Grund verfallen, ein neuer lag darunter   -> bedingt
Work-Pfeil   Grund verfallen, ein anderer galt schon   -> bleibt Text
```

Vier Bauteile, die einen Satz zitierten, lasen sich wie vier Fälle einer
Entscheidung. Sie waren vier Entscheidungen, die eine Weile übereinstimmten.

### Zwei Fehler, die erst die gebaute Seite gezeigt hat

**Die Sweep-Sonde las das falsche Element und hätte es nicht gemeldet.** Das
Raster ist auf den Anker gewandert; `.log-row` ist seitdem auf jeder Breite
`list-item`. Der Lauf meldete, der 560er-Schalter finde **nicht mehr statt** — er
fand statt, die Sonde nicht. Dieselbe Familie wie der `grid-template-columns`-Fund
aus H9b: ein Messgerät, das auf ein Bauteil zeigt, das es nicht mehr gibt.

**Die Startseite ging von drei Bedienelementen auf sechs, und der 44px-Test
zählt.** `touch-targets.coarse.spec.ts` behauptet eine Zahl und keine
Untergrenze, genau damit ein Lauf, der nichts misst, nicht grün ist. Die drei
neuen sind **Zeilen** — die Form, die eine 44px-Regel zufällig erfüllt — also
bleibt die Zahl eine Zahl.

**`aria-hidden` nimmt einen Knoten aus dem Barrierefreiheits-Baum und lässt ihn
im Text stehen.** Der erste Entwurf des Namens-Tests verglich den Pfeil gegen
`innerText` und fiel an **sechs von sieben Breiten** um — bei 390 nicht, weil der
Pfeil dort gar nicht gezeichnet wird. `toHaveAccessibleName` liest, was ein Leser
hört; `innerText` liest, was im DOM steht. Zwei Lesungen desselben Knotens, und
der Test wollte die andere.

### Gemessen, nicht geschätzt

| | vorher | ausgeliefert |
|---|---|---|
| Beiträge · vorgerenderte Beitragsrouten | 24 · 72 | **25 · 75** (× 3 Sprachen) |
| Bedienelemente in `main` auf `/` | 3 | **6** |
| Abweichungen im Startseiten-Orakel | 18 | **17** — `no-link-until-h9` in Rente |
| Ablehnungen aus H5c, die noch stehen | 3 | **1**, aus einem anderen Grund |
| `post_slug`, die auf eine Datei zeigen | 0 von 3 | 0 von 3 — **jetzt geprüft** |

| | |
|---|---|
| `npm test` | **788 grün** (7 neu in `lib/case/`, 2 neu in `lib/work/`) |
| e2e gesamt | **2091 grün**, 3 übersprungen |
| `make check` | grün, inkl. `check-tokens`, `check-contract`, `check-tools` |
| `make check-db` | grün, inkl. der zwei neuen `#32`-Tests |
| #32 gegen echtes Postgres | `checked 0 incident(s) against 25 entries` |
| Von Hand am `next start`, Port 3200 | Zeile geklickt, `/de` geprüft, vier Tab-Stopps, Hover in allen vier Deklarationen |

### Der Wächter, der beim eigenen Merge zum ersten Mal urteilt

`.github/workflows/pr-title.yml` schreibt den PR-Titel in eine Datei und lässt
`.githooks/commit-msg` darauf los — dasselbe Programm, das `git commit`
ausführt. Eine Grammatik, eine Datei, und die 72-Zeichen-Regel gratis.

Vier Titel durchgespielt, bevor der Workflow stand:

```
H9b · The log index, and the filter drawn against ten entries   abgewiesen
feat(web): the log rows point at the entries they name          angenommen
Revert "feat(web): something"                                   durchgereicht
feat(web): `$(touch /tmp/pwned-by-a-pr-title)` and a backtick    als Text angenommen
```

Der letzte ist der Grund, warum der Titel über `env` kommt und nie über `${{ }}`
in einem `run:` — die Datei wurde nicht angelegt.

**Und dabei ist ein zweiter, älterer Widerspruch scharf geworden.**
`CONTRIBUTING.md` und `release.sh:29` führen `style` seit E5c als „kein
Release", der Hook kannte es nicht. Folgenlos, solange nur lokale Subjects
gelesen wurden — ab jetzt ein Merge, den niemand abschließen kann. #241, wieder.

## Gefunden — aus H9c

- **Ein Issue, das seine eigene Veralterung vorhersagt, prüft trotzdem nur seine
  eigenen Prämissen.** #298 hat richtig gesagt, wann seine Begründung erlischt,
  und hat nicht gesagt, dass darunter eine zweite liegt. Eine Notiz, die eine
  Bedingung nennt, lädt dazu ein, nur diese Bedingung nachzuschlagen. Dieselbe
  Form wie die `<Activity>`-Warnung aus H9b, von der anderen Seite.
  *(07.09.2026, H9c)*
- **Ein geteilter Grund lässt vier Entscheidungen wie eine aussehen.** Vier
  Bauteile zitierten seit H5c denselben Satz. Als er erlosch, wurden sie nicht
  gleichzeitig falsch — zwei ja, eines bedingt, eines gar nicht. Der Wert davon,
  Gründe statt Regeln aufzuschreiben, zeigt sich genau an dem Tag, an dem ein
  Grund verfällt. *(07.09.2026, H9c)*
- **Ein Selektor, der umzieht, nimmt jede Sonde mit, die auf ihn zeigt.** Das
  Raster ging von `.log-row` auf `.log-row-link`; die Sweep-Sonde blieb stehen
  und meldete einen Schalter, der aufgehört habe zu schalten. Ein Messgerät, das
  auf ein Bauteil zeigt, das es nicht mehr gibt, meldet nicht „ich messe nichts",
  sondern „nichts passiert". *(07.09.2026, H9c)*
- **Eine Ausnahme, die niemand schreiben muss, kann niemand weiter fassen.**
  #32 verlangt „the job has to skip fixtures". `dbtest.FreshSchema` legt
  Migrationen an und sonst nichts, also ist die Fixture-Zeile gar nicht da. Die
  bessere Antwort auf eine Ausnahme ist oft ein Kontext, der sie überflüssig
  macht. *(07.09.2026, H9c)*
- **Ein Check, der heute null Zeilen prüft, muss die Null aussprechen.** Der Seed
  schreibt keine Incidents, Produktion hat keine — der #32-Test ist grün, weil er
  nichts gefunden hat. Er gibt deshalb `checked 0 incident(s)` aus. Dieselbe
  Familie wie H2bs vier Tests; der Unterschied ist, dass diese es sagt.
  *(07.09.2026, H9c)*
- **`aria-hidden` und `innerText` sind zwei Lesungen desselben Knotens.** Der
  Fund oben, als Regel: eine Zusicherung über das, was ein Leser *hört*, muss den
  Namen berechnen lassen (`toHaveAccessibleName`) und darf nicht den Textinhalt
  danach absuchen. Trifft jeden späteren Test über einen Namen mit Dekoration
  darin. *(07.09.2026, H9c)*
- **Das Blatt-Orakel kann keine Abwesenheit ausdrücken.** „Bei 390 steht kein
  Pfeil" ist keine Deklaration an einer Zeile des Blattes, und der Generator
  weist einen Eintrag ab, dessen Zeile die Eigenschaft nicht trägt — zu Recht.
  Solche Lesungen gehören in einen Spec, und der muss sagen, dass er eine Lesung
  ist. *(07.09.2026, H9c)*
- **Ein Kommentar, der auf ein Blatt zeigt, muss das Blatt gelesen haben.** Ob
  der Pfeil bei 390 stehen bleibt, war eine Ableitung („Flex-Spalte, also vierte
  Zeile") — bis ich das 390er-Artboard aufgeschlagen habe. Es zeichnet drei
  gestapelte Zeilen und keinen Pfeil. Die Regel ist im Blatt, nicht im Kopf.
  *(07.09.2026, H9c)*

## Verschoben aus H9c

- **Der neue Check muss in den Branch-Protection-Regeln verlangt werden.** Der
  Workflow läuft ab dem Merge; dass er auch **blockiert**, ist eine Einstellung
  bei GitHub und kein Zustand im Repository. Schritt der Abnahme.
- **Das fehlende `v0.32.0` holt dieser Merge ein.** Der PR-Titel trägt `feat:`,
  also bumpt der Squash auf `v0.32.0` und nimmt den H9b-Commit in seine Notizen
  mit — so, wie die H9b-Abnahme es begründet hat. Ein nachträglicher Tag auf
  `254cd67` bleibt abgelehnt.
- **Die Galerie hängt an einem echten Slug.** `010-two-tests-were-green-because-
  nothing-was-there` ist das Ziel des einen auflösenden Incidents. Wird der
  Eintrag umbenannt, fällt der Link auf 404 — `gallery.ops.spec.ts` ruft die
  Adresse deshalb wirklich ab, statt ihre Form zu prüfen.
- **`make check-db` hängt jetzt an `web/content/posts`.** `compose.dev.yaml`
  mountet das Verzeichnis schreibgeschützt unter denselben Pfad, den es auf einem
  Rechner hat. Ein Umbau des Verzeichnisses macht einen Go-Test rot, und das ist
  gewollt.
- **Der falsche Ausfall vom 05.09. steht weiter im Raster.** Unverändert aus der
  H9b-Abnahme; die Reparatur der Sonden-Grammatik ist ein eigener Faden.
- **`/blog/system/<slug>` ist abgelehnt und nicht vergessen.** ADR 0072 trägt die
  Begründung. Kommt frühestens mit einem Eintrag, der sie braucht.
- **Der Fortschrittsbalken und der aktive Eintrag in der Schiene → I2**,
  unverändert seit H9a.

---

## Vorher — 06.09.2026, H9b abgenommen: grün gemergt, ohne Release, und der Grund stand im PR-Titel

`254cd67` läuft, **und `v0.31.0` ist immer noch das letzte Release.** Merge
**23:49:32Z**, Deploy-Job 00:13:53Z → 00:14:21Z (28 s), der api-Prozess läuft
seit **00:14:33.846Z**. Uhrzeit mit `date -u` gelesen; der Deploy liegt hinter
dem Dokploy-Fenster 23:45–00:00, und um 23:50, als `docker-cleanup` lief, lief
hier `e2e`.

`check-deployed`: **8 Behauptungen, 1 nicht hier gestellt** — die Host-Seite, wie
immer. Beide Image-Digests aus `254cd67` gebaut.

### Der Fund der Abnahme: ein grüner Lauf, der kein Release gemacht hat

Der PR hieß **„H9b · The log index, and the filter drawn against ten entries"**.
Kein Conventional-Commit-Typ. Der Squash-Merge macht den PR-Titel zum Commit auf
`main`, also steht dort jetzt der einzige Commit der letzten zwölf ohne Typ — und
`tools/release.sh` liest genau diesen Typ:

```
tools/release.sh --tag
  · no release due — nothing in these commits asks for one
```

**Die Pipeline hat getan, was ihr gesagt wurde, und blieb grün**, weil „kein
Release fällig" für einen `docs:`-Merge das richtige Ergebnis ist. Drei sichtbare
Folgen:

```
kein v0.32.0-Tag, kein GitHub-Release      letztes bleibt v0.31.0 (H9a)
buildinfo.version nicht gesetzt            #335 baute mit -X …version=v0.31.0
/api/badge/version                         v0.31.0-3-g254cd67   ← öffentlich
```

`CONTRIBUTING.md:54` sagt es wörtlich und ich habe es trotzdem gerissen: „**The
type is a decision, not a formality** — Since E5c the type in that title decides
whether the merge publishes a release."

**Der `commit-msg`-Hook hat den falschen Commit geprüft.** Er hat meinen
`feat(web):`-Subject lokal gelesen und sogar wegen 75 Zeichen abgewiesen — und
genau dieser Commit wird beim Squash weggeworfen. Bewacht wird, was verschwindet;
nichts in `.github/` prüft den Titel, der bleibt.

### Und die Reparatur von gestern war mit einer Zahl begründet, die dieser Deploy überholt hat

`witness.sh` steht seit H9b auf 1800 s, und der Kommentar daneben behauptet,
das sei „twice the observed lead time". Gemessen war das gegen H9a:

```
H9a   Merge 22:52:34Z -> Deploy-Start 23:08:01Z    927 s
H9b   Merge 23:49:32Z -> Deploy-Start 00:13:53Z   1461 s
```

**1800 gegen 1461 sind 1,23× und 339 s Rand, nicht das Doppelte.** Der Deckel
hätte gehalten; die Begründung neben ihm war schon falsch, als sie ausgeliefert
wurde. Die alten 900 s wären um **561 s** zu kurz gewesen — der Zeuge hätte
diesen Tausch also wieder verpasst, und diesmal deutlicher.

Dahinter steht eine Zahl, die ich nicht erkläre, sondern nur notiere: **`e2e`
lief auf `main` 1453 s und auf dem PR 1032 s** — 421 s Unterschied für denselben
Commit.

### Gegen Produktion gemessen, nicht lokal

| | |
|---|---|
| Index- und Beitragsspecs, sieben Breiten | **249 grün**, inkl. Blatt-Orakel und Sweep |
| axe, sieben Breiten | **70 grün** — die 7 fehlenden sind `/dev/components`, das Produktion mit 404 beantwortet |
| geklickt | Chips, Suche, Kombination auf null, Reset und Zeile → Beitrag → Krume, alle **an der echten Seite** durch `blog-index.spec.ts` |
| ohne JavaScript | grün |

`E2E_BASE_URL=https://timseil.dev` mit `reuseExistingServer`; `/healthz` antwortet
200, also hat das Rig gemessen statt gebaut.

### Der Zeuge, im Ruhezustand statt über dem Tausch

**Der Tausch selbst bleibt unbezeugt** — er war zehn Stunden vorbei, als die
Abnahme begann, und ist nicht nachholbar. Was messbar war, ist der Ruhezustand:

```
300 s × 3 Pfade = 900 Anfragen    / · /blog · /api/health
900 × 200, keine verlorene Verbindung
```

Bemerkenswert, weil die H8b- und H9a-Läufe je eine pro Pfad verloren haben. 300 s
sind zu kurz, um daraus etwas über #304 zu schließen; es ist eine Beobachtung und
kein Gegenbeweis.

### Die Flächen, an der Seite nachgezählt

```
/blog      24 Zeilen · 33 Chips · SHOWING 24 OF 24 · kein noindex
/feed.xml  24 <item>          sitemap  90 URLs, /blog gelistet
JSON-LD    /blog eine CollectionPage · /work eine, mit zwei Einträgen —
           „VAT Check API" ohne url, „timseil.dev" mit
Betrieb    2026-09-06 downSec 0, state ok · errorRate 0 · p95 11,5 ms · window 91
Sonde      acht Läufe seit dem Merge, alle grün
```

Sitemap und Feed nennen zum ersten Mal dieselbe Zahl.

## Gefunden — aus der H9b-Abnahme

- **Der Hook prüft den Commit, der weggeworfen wird.** `commit-msg` liest die
  Branch-Commits; der Squash macht den PR-*Titel* zum Commit auf `main`, und den
  liest nichts. Zwei Jahre Konvention haben gehalten, weil ich die Titel bisher
  von Hand richtig geschrieben habe — diesmal habe ich das `## Phase`-Feld der
  Vorlage abgeschrieben. Eine Regel, die nur ein Mensch durchsetzt, ist keine
  Regel, sondern eine Gewohnheit. *(06.09.2026, H9b-Abnahme)*
- **Ein grüner Lauf beweist nicht, dass etwas passiert ist.** `publish` war
  erfolgreich und hat nichts veröffentlicht — völlig korrekt, weil „kein Release
  fällig" ein legitimes Ergebnis ist. Dieselbe Familie wie H2bs vier Tests, die
  grün waren, weil sie nichts gefunden haben. *(06.09.2026, H9b-Abnahme)*
- **Eine Begründung, die eine Messung zitiert, verfällt mit der Messung.** Das
  „twice the observed lead time" in `witness.sh` war beim Schreiben richtig und
  einen Deploy später falsch. Eine Zahl in einem Kommentar braucht das Datum
  ihrer Messung, sonst liest sie sich für immer wie ein Naturgesetz.
  *(06.09.2026, H9b-Abnahme)*
- **1461 s Vorlaufzeit, gegen 927 s eine Phase früher.** 58 % länger, ohne dass
  jemand etwas an der Pipeline geändert hätte. `e2e` auf `main` 1453 s gegen
  1032 s auf dem PR. Nicht erklärt, nur gemessen. *(06.09.2026, H9b-Abnahme)*
- **`durationSec` sagt 1486 s, der Deploy dauerte 28 s.** #242, **zwölfte
  Notiz**, und wieder nachgerechnet. *(06.09.2026, H9b-Abnahme)*
- **900 Anfragen im Ruhezustand ohne einen einzigen Abbruch.** Die bisherigen
  Läufe verloren je eine pro Pfad. Zu kurz für einen Schluss, lang genug für eine
  Notiz. *(06.09.2026, H9b-Abnahme)*

## Verschoben aus der H9b-Abnahme

- **Das fehlende Release wird nicht von Hand nachgeholt.** Ein Tag `v0.32.0` auf
  `254cd67` würde eine Version benennen, die **kein Artefakt kennt**:
  `buildinfo.version` wird beim Bauen per `-X` eingebacken, und das Image ist
  gebaut. Der Badge liefe weiter auf `v0.31.0-3-g254cd67`, bis irgendwann neu
  deployt wird — ein Tag, der dem Ding widerspricht, das er benennt, ist genau
  die Sorte Zahl, die diese Seite sonst ablehnt. Der nächste `feat:`-Merge bumpt
  auf `v0.32.0` und trägt den H9b-Commit in seinen Notizen mit. Die Lücke ist
  eine Zuschreibung, kein Loch.
- ~~**Der Wächter für den PR-Titel ist fällig, und jetzt darf er gebaut werden.**~~
  — erledigt in H9c als `.github/workflows/pr-title.yml`, in der Form, die unten
  beschrieben ist. Die alte Notiz:
  CLAUDE.md verlangt „keine neue Prüfregel ohne einen Fehler, der wirklich
  passiert ist" — den gibt es jetzt, mit Logzeile und Datum. Die Form, die keine
  zweite Kopie der Grammatik anlegt: den PR-Titel in eine Datei schreiben und
  `.githooks/commit-msg` selbst darauf loslassen. Eine Grammatik, eine Datei,
  und die 72-Zeichen-Regel kommt gratis mit. **Nicht in diesem PR** — die
  Abnahme fasst nur `backlog.md` an.
- ~~**`witness.sh` braucht eine ehrlichere Zahl.**~~ — erledigt in H9c: der
  Deckel bleibt 1800, der Kommentar trägt beide Messungen mit Datum und den
  Faktor 1,23.
- ~~**`lib/work/log.test.ts` heißt weiter „all fifteen entries"**~~ — erledigt in
  H9c: der Test liest jetzt `readPosts(POSTS_DIR)` und tippt keine Zahl mehr.
- **Der falsche Ausfall vom 05.09. steht weiter im Raster.** `uptime90d` 77,82 %,
  Badge rot. Er erholt sich mit jeder Sonde; die Reparatur der Sonden-Grammatik
  ist ein eigener Faden und keine Aufgabe dieser Abnahme.

---

## Vorher — 05.09.2026, H9b gebaut: der Filter war gegen zehn erfundene Einträge gezeichnet

**Zweig `phase/h9b-blog-index`.** `/blog` war der letzte `[SOON]`-Stub, der etwas
zu sagen gehabt hätte: seit H9a sind vierundzwanzig Einträge indexierbar, der
Index zu ihnen nicht. Er ist es jetzt, mit Filter, Suche, zwei Leerzuständen —
**und mit dem Feed**, weil der Index für ihn wirbt.

Noch nicht gegen Produktion gemessen — das ist die Abnahme und kommt nach dem
Merge.

### Der Fund der Phase, und die Schwelle, die ihn beinahe zugedeckt hätte

Das Blatt zeichnet acht Tag-Chips über **zehn erfundenen Einträgen**. Es sagt das
selbst — „Titel, Daten, Lesezeiten und Tag-Zähler sind Platzhalter" — und ich
habe die Notiz vor achtzehn Tagen unter „offensichtlich" abgelegt.

```
Einträge            23   (24 mit dem Beitrag dieser Phase)
verschiedene Tags   32
genau einmal        17
```

Mehr als die Hälfte der Tags verengt eine Liste von dreiundzwanzig auf **einen**
Eintrag. Die naheliegende Reparatur ist eine Schwelle, also habe ich sie
gerechnet:

```
>= 2 Beiträge   15 Chips
>= 3 Beiträge    7 Chips   + ALL = 8
>= 4 Beiträge    5 Chips
```

**Acht.** Genau die Zahl des Blattes. Eine Minute lang fühlte sich das wie ein
Fund an — die Acht sei doch nicht willkürlich, es gebe eine Regel darunter.

Es gibt keine. Bei dreißig Einträgen gäbe dieselbe Schwelle neun Chips, bei
sechzig fünfzehn, und die Reihe, die „das Blatt reproduziert", reproduziert es ab
der nächsten Woche nicht mehr. **Die Drei misst nichts** — sie ist die Zahl, die
die Ausgabe an ein Bild angleicht. `lib/work/stacks.ts` hat dieselbe Frage vor
drei Phasen anders beantwortet, und die Antwort steht dort schon: das Vokabular
kommt aus den Daten, damit „a chip that matches nothing is never drawn in the
first place". Alle zweiunddreißig werden gezeichnet.

**Nebenwirkung, die ich mag:** weil jeder Chip aus dem Korpus abgeleitet ist und
seinen Zähler trägt, kann ein Tag allein **nie** null Treffer erzeugen. Das leere
Panel ist nur über die Suche oder eine Kombination erreichbar — und sein Text
sagt das, gegen ein Blatt, das „Zu diesem Tag gibt es noch nichts" schreibt und
damit der `06` neben dem Chip widerspräche.

### Gemessen, nicht geschätzt

| | vorher | ausgeliefert |
|---|---|---|
| Einträge · vorgerenderte Routen | 23 · 69 | **24 · 72** (× 3 Sprachen) |
| verschiedene Tags · Chips | 32 · 33 | 32 · 33 |
| Sitemap-URLs | 84 auf `main` | **90** |
| Feed-Einträge | **0** | **24** |
| indexierbare feste Routen | 4 von 7 | **5 von 7** |

| | |
|---|---|
| `npm test` | **779 grün** (57 neu in `lib/blog/**`) |
| e2e Index (Verhalten · Blatt · Sweep) | **130 grün** über sieben Breiten |
| e2e Galerie (`PostCard`, die zwei Leerzustände) | **42 grün** |
| e2e gesamt | **2056 grün**, 3 übersprungen |
| `make check` | grün, inkl. `check-tokens` und `check-contract` |
| Blatt-Orakel `blog-index` | 22 Messungen, 7 abweichend |

### Vier Fehler, die erst die gebaute Seite gezeigt hat

**Die Kennzahlen-Schiene hatte ich vom Nachbarn kopiert statt vom Blatt
gelesen.** `WorkHeader` zeichnet vier Kacheln nebeneinander, also tat dieser Kopf
es auch — und bei 1440 sind vier Spalten je etwa 105px, schmaler als
`RSS · /feed.xml ↗`. Beide Adresszeilen brachen dreizeilig um. Das Blatt zeichnet
`flex-direction:column`: vier Zeilen voller Breite, Label links, Wert rechts.
**Auf dem Bildschirm gesehen, nicht überlegt.**

**`grid-template-columns` ist keine Sweep-Sonde.** Der erste Entwurf maß die
Spuren der Eintragszeile — und ein berechneter Spurenwert löst `1fr` zu Pixeln
auf, ändert sich also bei *jeder* Breite. Der Lauf meldete **39 Kanten**, wo das
Blatt drei erlaubt. `tools/gen-sheet-oracle.mjs` schreibt genau diese Falle im
Kopf auf: „A computed value cannot be compared with an authored one." Die Sonde
ist jetzt das `display` des Pfeils — die fünfte Spur und sonst nichts.

**Das geteilte Leerpanel trennte zwei Echos mit acht Pixeln.** Auf `/work` sind
das einzelne Wörter (`LIVE`, `GO`); hier sind es Phrasen, und
`TAG: CSS SEARCH: "witness"` liest sich als ein Satz. Repariert in `state.css`
mit einer Linie statt mit einem `·` in `content`: erzeugter Text landet auf
manchen Engines im Barrierefreiheits-Baum und auf anderen nicht.

**Und die `<Activity>`-Falle hat genau dort zugeschlagen, wo sie angekündigt
war.** Der H9a-Backlog nennt „H9b und J1 zuerst". Der erste Entwurf des Specs hat
sich aus der Warnung *herausargumentiert* — Index und Eintrag seien doch zwei
verschiedene Routen, also könne nichts mehrdeutig sein. `main h1` löste beim
ersten Lauf zu **zwei** Elementen auf. Die Regel handelt davon, was montiert
bleibt, nicht davon, zu welcher Route es gehört.

## Gefunden — aus H9b

- **Eine Schwelle, die ein Bild reproduziert, ist keine Messung.** Der Fund oben,
  als Regel: wenn eine abgeleitete Zahl zufällig genau die Zahl einer Zeichnung
  trifft, ist das kein Beleg für die Ableitung, sondern der Moment, in dem ein
  Platzhalter zur Vorgabe wird. *(05.09.2026, H9b)*
- **Eine Warnung im Backlog schützt nicht vor der Falle, wenn man sich aus ihr
  herausargumentieren kann.** Die `<Activity>`-Notiz war präzise und nannte diese
  Phase namentlich; der Ausweg war ein plausibler Sonderfall („zwei verschiedene
  Routen"). Eine Notiz, die eine Bedingung nennt, lädt dazu ein, die Bedingung zu
  widerlegen. Diese hätte eine Regel nennen sollen. *(05.09.2026, H9b)*
- **Ein berechneter Spurenwert ist bei jeder Breite ein anderer.** Gilt für jede
  spätere Sweep-Sonde, nicht nur für diese Seite. Das Orakel-Skript wusste es und
  die Sweep-Sonde nicht — zwei Dateien, ein Wissen, und nur eine trug es.
  *(05.09.2026, H9b)*
- **Eine Seite, die ihren eigenen Inhalt im Image trägt, kann ihre Leerzustände
  nie zeigen.** `/blog` liest vierundzwanzig Dateien und hat damit immer eine
  Liste; die zwei Zustände, die es einem Leser schuldet, sind genau die zwei, die
  es nie erreicht. Ohne die Galerie wäre „Leerzustand zuerst" eine Behauptung
  gewesen — gebaut, begründet, und von nichts gerendert. `gallery.blog.spec.ts`
  prüft dort jetzt, dass `00 ENTRIES` und `— NO DATA` zwei Sätze sind und nicht
  einer. Dieselbe Form wie H2bs vier Tests, die grün waren, weil sie nichts
  gefunden haben. *(05.09.2026, H9b)*
- **`lib/work/log.test.ts` heißt „attributes all fifteen entries to this site"
  und baut sich fünfzehn Fixtures.** Der Korpus hat vierundzwanzig. Der Test ist
  grün und korrekt; sein *Name* ist eine Behauptung über das Repository an einer
  Stelle, die das Repository nicht erreicht — dieselbe Form wie
  `BLOG_POST_NEWEST`. H9c fasst diese Datei ohnehin an. *(05.09.2026, H9b)*
- **Das Leerzustands-Artboard echot einen Filter, den keine Bedienung setzen
  kann.** `TAG: KUBERNETES × · JAHR: 2025 ×` — das Skript des Blattes kennt `tag`
  und `q` und keine Jahresachse. Eine Achse aus einer Zeichnung zu erfinden ist
  die Form, die #292 offenhält. *(05.09.2026, H9b)*
- **Der Grund für eine Abwesenheit kann erlöschen, ohne dass die Abwesenheit
  falsch wird.** `lib/seo/jsonld.ts` führte `SearchAction` unter „there is no
  site search until H9". Es gibt jetzt eine Suche — und sie hat keine Query-URL,
  weil die Achsen in `searchParams` die Route dynamisch machten. Der Kommentar
  musste geändert werden, die Entscheidung nicht. *(05.09.2026, H9b)*
- **Ein Unit-Lauf von vier meldete einen Fehlschlag, den drei Wiederholungen
  nicht reproduziert haben.** Kein Testname notiert, kein Muster gefunden.
  Aufgeschrieben, damit ein zweites Vorkommen kein erstes ist — dieselbe Form wie
  #291. *(05.09.2026, H9b)*

## Verschoben aus H9b

- **`WITNESS_MAX_SEC` steht jetzt auf 1800, und zwar in `witness.sh` selbst.**
  Der H9a-Backlog sagt „Ab H9b wird er auf 1800 gesetzt", und ein Deckel, den
  man pro Lauf setzen muss, ist ein Deckel, den man beim übernächsten Mal
  vergisst. 927 s gemessene Vorlaufzeit gegen 900 s Vorgabe; 1800 ist das
  Doppelte der Messung und damit ein Geländer statt einer zweiten Schätzung.
  Damit ist die Notiz erledigt und nicht verschoben.
- **H9c ist kürzer geworden.** Der Feed war dort eingeplant und ist hier
  erledigt, weil der Index einen `SUBSCRIBE`-Block zeichnet und für einen leeren
  Kanal geworben hätte. **Offen bleiben die drei Verweise:** `LogRow` →
  `/blog/<slug>`, `IncidentLog` (#298), der Pfeil in `lib/work/log.ts` — samt
  dem Testnamen oben.
- **Der Jahres-Trenner ist heute unsichtbar.** Alle vierundzwanzig Einträge sind
  von 2026, also zeichnet die Seite genau eine Überschrift. Die Gruppierung ist
  gebaut und ihre Wirkung nur im Unit-Test zu sehen, bis der Log ein Jahr alt
  wird. Kein Fehler, aber auch keine Fläche, die eine Abnahme prüfen kann.
- **Pagination, Serien-Marker und Jahres-Filter sind nicht gebaut.** Gründe
  einzeln in ADR 0071 §8. Die Pagination kommt mit dem Eintrag, der sie braucht.
- **Der Fortschrittsbalken und der aktive Eintrag in der Schiene → I2**,
  unverändert aus H9a.
- **#293 zum sechsten Mal.** Das 390er-Artboard kürzt den Dek und zeichnet die
  Überschrift als `<h2>`. Eine Fassung der Worte, ein `<h1>`, und die Stufe fällt
  bei 720 — als `one-copy-of-the-words` im Orakel.
- **Die zweiunddreißig Chips sind eine Wand, und das ist die bewusste Seite des
  Tauschs.** Am Schreibtisch brechen sie über vier Zeilen um, auf dem Telefon
  scrollen sie. Wenn der Korpus das unbenutzbar macht, ist die Antwort eine
  gemessene Grenze und keine getippte Drei.

---

## Vorher — 05.09.2026: die erste rote Kachel, und die Seite war die ganze Zeit oben

Das Raster hat heute seinen ersten Ausfall gezeichnet — `2026-09-05`,
`state: outage`, `downSec: 16348` (4 h 32 min 28 s) — und `uptime90d` ist von
100 % auf **77,37 %** gefallen. Das ist `188 / 243`, und beide Zahlen sind
nachzählbar: 188 gelungene Sondenläufe seit dem 23.08. gegen 55 nachgespielte
Fehlprüfungen.

**Niemand hatte einen Ausfall.** Die Sonde hat um 01:10:23Z eine Anfrage
gestellt, `403` bekommen und `down` geschrieben — die einzige Vokabel, die sie
für eine Abweisung hat. `uptime-log.txt` ist dabei zum ersten Mal überhaupt
entstanden, 13 Tage nach der ersten Messung, genau wie entworfen.

### Die Messung, die es entschieden hat

Der Router-Zähler und der Service-Zähler des Proxys sehen fast gleich aus und
sind es nicht: was ein Router *trifft*, und was ein Service *ausliefert*. Eine
Anfrage, die dazwischen von einer Middleware abgewiesen wird, steht im ersten
und nie im zweiten.

```
traefik_router_requests_total{router="timseil-web@docker", code="403"}
  01:10:15Z   3499
  01:10:30Z   3500      ← die Anfrage der Sonde
```

Service-Zähler in derselben Minute: nichts. Loki zwischen 01:08 und 01:13:
keine Zeile aus dem web-Container. Beide Container liefen zu dem Zeitpunkt seit
18 Stunden gesund, der letzte Deploy war um 00:02:30 fertig. Die Anfrage ist nie
bei uns angekommen — sie wurde davor abgewiesen. **Ergebnis der Analyse in
`backlog.local.md`, nicht hier.**

Der Beitrag dazu ist geschrieben:
`web/content/posts/023-the-witness-that-was-turned-away.mdx`, Branch
`docs/the-witness-that-was-turned-away`. Nicht gepusht.

## Gefunden — 05.09.2026

- **Die Sonde kann eine Abweisung nicht von einer Abwesenheit unterscheiden.**
  `probe.sh` bildet jeden Nicht-200 auf einen Grund und jeden Grund auf `down`
  ab. Für die *Report*-Seite macht dasselbe Skript die Unterscheidung schon —
  ein `401`/`400` dort ist ausdrücklich kein Ausfall, „a typo in a secret must
  not colour a public grid red". An der Vordertür ist dieselbe Überlegung nie
  angewandt worden. Ein `403` am Eingang ist eine Aussage über den *Klienten*,
  nicht über den Host. **Vorsicht bei der Reparatur:** „403 heißt schreibe
  nichts" ist eine Zeile davon entfernt, einen echten Ausfall zu verschweigen,
  an dem Tag, an dem die Tür wirklich allen vor der Nase zugeht.
  *(05.09.2026)*
- **Der Replay macht aus der Kadenzlücke eine Dauer.** Die Grammatik ist zwei
  Zeilen pro Ausfall, alles dazwischen wird rekonstruiert — tragfähig bei einer
  Sonde alle fünf Minuten, und heute lief sie **sechsmal**. Aus einer einzigen
  abgewiesenen Anfrage wurden 55 Fehlprüfungen, 16 348 s und 23 Punkte
  Verfügbarkeit. Die Dauer auf der öffentlichen Seite misst nicht die Seite,
  sondern **wie lange die Sonde geschlafen hat**. Zweite Hälfte von #180: die
  Arithmetik ist repariert, die Grammatik nicht. *(05.09.2026)*
- **Router-Zähler gegen Service-Zähler ist das Werkzeug für „wer hat
  geantwortet".** Trennt abgewiesen von bedient ohne Zugriff auf den Host, und
  hat hier in zwei Abfragen entschieden, was drei Vermutungen nicht konnten.
  Gehört ins Runbook. *(05.09.2026)*
- **`timseil-web@docker` in 24 h: 876 × `404` und 50 × `500`.** Bei 9 067 × `200`.
  Beide Zahlen hat niemand bestellt und niemand erklärt — eigener Faden, nicht
  Teil dieses Ausfalls. *(05.09.2026)*
- **Grafana liest unser Loki und unser Prometheus von außen.** `graf.bas.lu`
  trägt vier Datenquellen, zwei davon unsere; damit ist die Nachschau in einem
  Vorfall ohne Host-Zugang möglich. Das ist der Lesepfad, der diesen Fund
  überhaupt möglich gemacht hat. *(05.09.2026)*

## Verschoben aus dem 05.09.2026

- **Keine Kerbe.** Eine Kerbe braucht `cause`, `fix` und `post_slug`; die Ursache
  steht, die Reparatur nicht. Der Beitrag ist geschrieben, die
  `incidents`-Zeile wartet auf die Reparatur.
- **Die Zeile im Log bleibt stehen.** Das Protokoll sagt, was die Sonde gesehen
  hat. Aufräumen wäre eine Lüge in genau der Datei, die nicht sterben und nicht
  aufgeräumt werden soll.

---

## Vorher — 04.09.2026, H9a abgenommen: die Route steht, und der Zeuge kam achtzehn Sekunden zu kurz

`56400fc` läuft, `v0.31.0`. Merge **22:52:34Z**, Deploy-Job 23:08:01Z → 23:08:29Z
(28 s), der api-Prozess läuft seit **23:08:38.955Z**. Uhrzeit mit `date -u`
gelesen; 23:08 liegt vor dem Dokploy-Fenster 23:45–00:00.

`check-deployed`: **8 Behauptungen, 1 nicht hier gestellt** — die Host-Seite, wie
immer. Beide Image-Digests aus `56400fc` gebaut.

### Die Zahl der Phase ist ein Paar, und die erste Hälfte ist nicht wiederholbar

```
22:53:33Z   sha 2fc680a   /blog/001-…  →  404
23:09:36Z   sha 56400fc   /blog/001-…  →  200, 65 871 B
```

**Die 404 war zwanzig Minuten lang messbar und ist es nie wieder.** Vor dem
Tausch gab es die Route nicht; nachher liefert dieselbe Adresse eine Seite aus
einem Container, der die Dateien mitbringt. Alle **22 Einträge 200**, in `/`,
`/de` und `/fr`; `/en/…` gibt 308 auf die kanonische Form. `EDIT ON GITHUB` und
`RUNS IN` lösen beide auf 200 auf.

### Der Fund der Abnahme: der Vorgabe-Deckel des Zeugen ist kleiner als die Pipeline

Gestartet **39 s nach dem Merge** — besser als H8b mit 50 s, und trotzdem zu spät:

```
Zeuge gibt auf   23:08:11Z   (898 s, Grenze 900)
Deploy-Job endet 23:08:29Z
Merge → Deploy-Start: 927 s
```

Er sagt es selbst: „900s elapsed and sha 56400fc never answered — **this window is
not the deploy**." **Der Tausch ist diese Runde nicht bezeugt.** Das ist kein
Messfehler und keine Delle, sondern eine Grenze, die überholt ist: seit `e2e` auf
dem kritischen Pfad steht (endete 23:07:57, der Deploy startet vier Sekunden
später; `quickstart` 23:04:34), liegt die Vorlaufzeit **über** den 900 s.

`witness.sh` nennt den Wert selbst „a guard rail on the instrument, not a
measurement of the system" und bietet `WITNESS_MAX_SEC` an. **Ab H9b wird er auf
1800 gesetzt.** Aufgeschrieben statt beim nächsten Mal neu entdeckt.

### Was der Zeuge hat, in Wanduhrzeit gerechnet

Vier verlorene Verbindungen, eine pro Pfad, über 898 s bei 844 Anfragen je Pfad:

```
/api/health  22:54:32Z · /work 22:55:37Z · / 22:56:51Z · /blog/001-… 23:03:41Z
```

**Alle vier bis vierzehn Minuten vor dem Tausch**, also im Ruhezustand — dieselbe
Familie wie die Notiz aus H8b und #304, nicht der Tausch. Die Sekunden sind
umgerechnet und nicht geschätzt; ohne das läse sich der rote Lauf wie ein
Deploy-Fund.

### Gegen Produktion gemessen, nicht lokal

| | |
|---|---|
| Beitragsspecs + Blatt-Orakel, 1440 · 390 | **59 grün**, inkl. Lauf über alle 22 Einträge |
| axe, 7 Breiten | **70 grün** — die 7 fehlenden sind `/dev/components`, das Produktion mit 404 beantwortet |
| ohne JavaScript | grün |
| geklickt | TOC-Anker landet die Überschrift bei `top: 96px` — das ist die `scroll-margin`, nicht Zufall; Krume und Folge-Links gefahren |

`E2E_BASE_URL=https://timseil.dev` mit `reuseExistingServer` — das Rig baut dann
keinen eigenen Server, sondern misst die Seite. Der Weg, den die Notiz zum Rig
vermisst hat.

### Die maschinenlesbaren Flächen

```
sitemap   81 URLs · 66 Einträge (22 × 3) · 69 mit lastmod
          022 → 2026-09-04   001 → 2026-08-23   je das published des Eintrags
feed      der leere Kanal, unverändert
/blog     LOG [SOON], unverändert
Einträge  kein noindex
```

Feed und Stub sind so gewollt: H9b flippt den einen, H9c füllt den anderen.

### Ein Fehlalarm, und er war meiner

Der erste Blick auf die Sitemap zeigte `lastmod=NONE` an beiden geprüften
Einträgen. Es war meine Regex — das `<lastmod>` steht **hinter** dem
`xhtml:link`-Block, und mein Fenster war 400 Zeichen zu kurz. 69 von 81 URLs
tragen eines. Dieselbe Familie wie der `jq`-Fehler aus H8c: **das Messgerät stand
im Verdachtsfall nicht mit auf der Liste.**

## Gefunden — aus der H9a-Abnahme

- **`WITNESS_MAX_SEC` muss ab jetzt gesetzt werden.** 900 s Vorgabe gegen 927 s
  Vorlaufzeit. Der Deckel war richtig, als die Pipeline kürzer war; `e2e` hat ihn
  überholt, und niemand hat es gemerkt, weil bis H9a jeder Zeuge zufällig gepasst
  hat. *(04.09.2026, H9a-Abnahme)*
- **`durationSec` sagt 948 s, der Deploy dauerte 28 s.** #242, **elfte Notiz**,
  und wieder auf die Sekunde nachgerechnet. Merge 22:52:34Z → `lastDeploy.at`
  23:08:25Z sind 951 s; der Job lief 23:08:01Z → 23:08:29Z.
  *(04.09.2026, H9a-Abnahme)*
- **Ein Abnahmelauf gegen Produktion ist billiger als gedacht.**
  `E2E_BASE_URL` plus `reuseExistingServer` heißt: dieselben Specs, dieselbe
  Geometrie, aber an der echten Seite und ohne lokalen Bau. 59 + 70 grün in
  zusammen 1,6 Minuten. *(04.09.2026, H9a-Abnahme)*

## Verschoben aus der H9a-Abnahme

- **#192 schließt der Merge nicht** — die Messung liegt jetzt vor, und das
  Häkchen wird von Hand gesetzt, so wie es im PR steht.
- **Der Tausch selbst bleibt für H9a unbezeugt.** Nicht nachholbar: er ist
  vorbei. Was nachholbar ist, ist die Einstellung für das nächste Mal.
- **#206 unverändert offen.** `{"accepted":8,"delivered":7,"rate":87.5}` steht
  wie gestern. Eine Nachricht ist angenommen und nie ausgeliefert worden, und
  von hier aus lässt sie sich nicht diagnostizieren.
- **Wo wird die Zustellbarkeit gezeichnet?** Weiter offen, Stufe-H-Triage.

---

## Vorher — 04.09.2026, H9a gebaut: der Renderer steht, und er hat sofort etwas gefunden

**Zweig `phase/h9a-post-renderer`.** ADR 0002 hat vor achtzehn Tagen MDX im
Repository entschieden, und **kein Paket davon war installiert**. Einundzwanzig
Beiträge lagen seit dem 23.08. da; gelesen hat sie bis heute nur `git`.

Noch nicht gegen Produktion gemessen — das ist die Abnahme und kommt nach dem
Merge.

### Der Fund der Phase stand seit zwölf Tagen auf der Startseite

Ein `deck` und fünf `summary` schreiben Inline-Code mit Backticks. Frontmatter
erreicht `remark` nie — `remark-frontmatter` entfernt den Block vor dem Parsen,
und `lib/content/posts.ts` liest ihn als Text. Also hat eine Auszeichnung dort
keinen Renderer und hätte auch nie zufällig einen bekommen.

```
My design sheet draws a rate-limit line as `retry in 6s · 1/3`.
```

**Genau so, mit den Zeichen, seit H5c auf `/`.** Nicht subtil — nur ohne
Vergleich: in einer dreizeiligen Liste zwischen Titeln und Daten lesen sich
Backticks als Interpunktion. Neun Minuten nachdem dieselbe Zeile ein zweites Mal
gezeichnet wurde, war es offensichtlich. Repariert wird es **beim Lesen**, an
einer Stelle, damit die drei Flächen (Startseite, Beitrag, ab H9c der Feed) sich
nicht widersprechen können; ein Test liest alle Dateien und weist die nächste
Auszeichnung ab.

### Null Client-Bytes, und zwar nachgemessen statt behauptet

Der Bau auf `main` und der Bau auf diesem Zweig fordern **exakt dieselben
Skripte**:

```
main   183 024 B gzip über alle <script src> von /en.html
h9a    183 024 B — Datei für Datei identisch, gleiche Chunk-Hashes
```

Die Beitragsseite fordert dieselbe Liste und nichts eigenes. `@next/mdx`
kompiliert zur Bauzeit; die Seite hat keine Insel.

**Nebenbei bestätigt: `tools/bundle-size.sh` scheitert auf `main` genauso** —
`static/chunks/35_….js` trägt `next/link` neben unseren sieben Inseln, was #301
beschreibt. Der Zweig hat daran nichts geändert; derselbe Chunk-Hash auf beiden
Bäumen.

### Was #192 verlangt hat, und was die Regel dafür war

„The frontmatter of every post is validated by the thing that renders it."
Erledigt — und die Regel, die es entschieden hat, ist älter als die Frage:
**jedes Feld, das gezeichnet wird, ist Pflicht.** `tags` und `summary` werden
gezeichnet, also sind sie Pflicht. `updated` **nicht**, gegen ein Blatt, das ihn
als Pflicht führt: kein Beitrag ist je geändert worden, und ein Datum aus der
Bauuhr oder aus einer Hand ist #284 ein zweites Mal.

### #246 kostet keine Schriftweite

h4–h6 setzen die Leiter in die Body-Stufen fort — 16,5 · 15 · 13, Display-Face,
Gewicht 500. `app/fonts.ts` hielt seit #239 die Tür für Chakra Petch 400 an genau
dieser Stelle offen; sie bleibt zu, **9 728 B bleiben gespart.**

### Der kaputte Fall, vorgeführt

Neun neue Fälle in `posts.test.ts`, und der, für den der Leser existiert:

```
--- FAIL: is skipped for a missing tag list
--- FAIL: is skipped for a summary whose block is empty
--- FAIL: refuses the same tag twice
```

Ein halb gelesener Tag wird ein Chip-Schlüssel, ein `data`-Attribut und eine
Seite eines Vergleichs — und findet sich danach selbst nicht wieder.

### Gemessen, nicht geschätzt

Der Bestand war 21 Beiträge, als die Phase begann; sie liefert ihren eigenen als
`022` mit aus. Beide Zahlen stehen da, weil die Messungen unten teils vor und
teils nach ihm gemacht wurden.

| | vor `022` | ausgeliefert |
|---|---|---|
| Beiträge · vorgerenderte Routen | 21 · 63 | **22 · 66** (× 3 Sprachen) |
| Code-Blöcke · mit Sprache | 79 · 37 | 81 · 37 |
| Überschriften (alle h2) | 117 | 123 |
| verschiedene Tags | 31 | 32 |

| | |
|---|---|
| e2e am Beitrag | 24 grün bei 1440 und 390, inkl. dem Lauf über alle 22 Einträge |
| Orakel `blog-post` | 35 grün, 34 Messungen, 13 abweichend |
| axe über alle Routen × 7 Breiten | 77 grün |
| `npm test` | 709 grün |
| `make check` | grün |

### Zwei Zahlen des Blattes, die sich widersprechen

**700px Spalte gegen „Lesemaß 68 Zeichen".** Im Rig lösen 68ch bei 16,5px Geist
zu **748px** auf. Die Spalte gewinnt, eine Zeile trägt rund **64 Zeichen statt
68** — schmaler als die Angabe, nie breiter, und jetzt eine Zahl statt einer
Annahme.

**Und der Consistency Check ist an dieser Stelle veraltet.** K-08 führt für den
Blog Post „H1 50px, mobil 30 — beide außerhalb der Skala". Das Blatt zeichnet in
Zeile 73 `52px` und in Zeile 274 `34px`; beide sind Stufen. Dieselbe Familie wie
#295.

## Gefunden — aus H9a

- **Ein String ist nicht falsch, bis ihn etwas ein zweites Mal zeichnet.** Der
  Backtick-Fund oben, als Regel: eine Zahl oder ein Text, der einmal angezeigt
  wird, hat keinen falsch aussehenden Zustand — er hat ein Aussehen. Erst zwei
  Darstellungen erzeugen einen *Widerspruch*, und ein Widerspruch ist sichtbar.
  Dieselbe Begründung wie die zweite Uhr in H8b. *(04.09.2026, H9a)*
- **`@next/mdx` war nie installiert, achtzehn Tage nach der Entscheidung.** ADR
  0002 ist seit dem 17.08. angenommen. Eine angenommene Entscheidung und eine
  ausgeführte sind zwei Zustände, und nichts in diesem Repository unterscheidet
  sie. *(04.09.2026, H9a)*
- **Zwei Titel überschreiten die 58 Zeichen des Blattes** (68 und 63). Sie sind
  veröffentlicht; die Regel kam nach ihnen. Die Zahl wird gemessen und
  festgehalten, damit ein **dritter** eine Entscheidung ist und keine Drift.
  *(04.09.2026, H9a)*
- **`<Activity>` macht jeden Selektor mehrdeutig, sobald ein Test navigiert.**
  `next.config.ts` schreibt es seit G4 auf — „Navigation keeps up to three routes
  mounted and merely hidden" — und `blog-post.spec.ts` ist der erste Test dieser
  Seite, der von einer Instanz einer Route zu einer anderen Instanz **derselben**
  Route geht. Danach löst `.post-neighbour` zu **vier** Elementen auf: zwei vor
  dem Leser, zwei dahinter. Gemessen, nicht vermutet („Received: 4"). Die
  Kettenprüfung hängt seitdem an `:visible`. Trifft jeden späteren Test mit
  interner Navigation — H9b und J1 zuerst. *(04.09.2026, H9a)*
- **Eine Konstante, die „der neueste Eintrag" heißt, war innerhalb eines PRs
  falsch.** `BLOG_POST_NEWEST` nannte `021-…`, und dieselbe Phase liefert `022-…`
  aus. Ersetzt durch einen Lauf über die Kette, der mehr behauptet: der Log ist
  **eine** ununterbrochene Kette und genau ihre zwei Enden sind leer.
  *(04.09.2026, H9a)*
- **Und ein Warten, das schon erfüllt war, ist kein Warten.** Die erste Fassung
  des Laufs wartete nach dem Klick auf `main h1` — das auf der Seite, die sie
  gerade verlässt, ebenfalls existiert. Der Lauf bewegte sich nie und die
  Zyklus-Sperre schlug im zweiten Schritt zu. Jetzt wartet er auf die URL.
  *(04.09.2026, H9a)*
- **`CONTRIBUTING.md` erlaubt `style:`, der commit-msg-Hook nicht.** Die
  Typ-Tabelle im Beitragsleitfaden führt `style:` unter „no release at all"; der
  Hook kennt `feat fix chore docs refactor test perf build ci revert` und weist
  es ab. Gefunden beim Nachbessern des CodeQL-Befunds zu #335. Dieselbe Form wie
  #241 — zwei Kopien einer Liste, eine davon veraltet. *(04.09.2026, H9a)*
- **`github-slugger` ist ein Paket, das dem Baum nichts hinzufügt.** `rehype-slug`
  bringt es ohnehin mit; es wird deklariert statt aus dem Hoist geliehen, aus dem
  Grund, den `next.config.ts` über `outputFileTracingIncludes` aufschreibt.
  *(04.09.2026, H9a)*

## Verschoben aus H9a

- **Der Feed ist ab jetzt aus einem Grund leer, den es nicht mehr gibt — H9c.**
  `lib/seo/feed.ts` begründet den leeren Kanal so: „`/blog/<slug>` does not exist
  until H9 builds the MDX renderer. A feed with six items would therefore ship
  six `<link>` elements pointing at six 404s." Diese Bedingung ist seit dieser
  Phase falsch. Die Sitemap führt 21 Einträge, der Feed null — **eine Phase lang
  widersprechen sich zwei maschinenlesbare Flächen dieser Seite.** Bewusst
  gezahlt und hier datiert, damit H9c einen benannten Grund hat und keine
  Aufgabe. Dasselbe gilt für die `s-maxage`-Notiz: ein Jahr auf einem Dokument,
  das sich mit jedem Beitrag ändert.
- **Der Fortschrittsbalken unter der Nav → I2.** Scroll-gekoppelte Bewegung samt
  `@supports`-Kapselung und Firefox-Rückfall gehört dorthin, nicht in eine
  Seitenphase. Gilt auch für den aktiven Eintrag in der Inhaltsschiene.
- **`POSTMORTEM`-Kasten, `MEASURE`-Tabelle, Terminal-Aufnahme: nicht gebaut.**
  Kein Beitrag benutzt sie. Sie kommen mit dem Beitrag, der sie braucht — ein
  Bauteil ohne Verbraucher ist die Form, die #292 offenhält.
- **Kein Serien-Marker**, weil es keine Serie und keinen Schlüssel dafür gibt.
- **Kein `COPY`-Knopf und keine zwei Töne im Code.** ADR 0070 §3 trägt beides.
- **Das Aufklapp-Panel für CONTENTS bei 390** — entweder eine Insel oder ein
  `<details>`, dessen Zustand der Breite nicht folgen kann. Als `no-toc-panel`
  in `layout.css` begründet.
- **#192 wird nicht vom Merge geschlossen**, sondern nach der Abnahme von Hand:
  `Measured in #192`. **#246** dagegen schließt der Merge — die Abnahme ist der
  Diff, die Regel steht in `globals.css` und der Beitrag benutzt sie.
- **Die Bausteine-Tafel widerspricht dem Handoff-README.** Das Blatt rechnet
  „7 PFLICHT · 9 OPTIONAL", `docs/design/README.md:157` sagt „5 Pflicht- und 7
  optionale Blöcke". Dieselbe Form wie #241; zu triagieren.
- **Das Blatt-Skript wählt einen Tag, `docs/design/README.md:610` führt ein
  `Set`.** Single-select gegen Mehrfachauswahl im Index — **zu entscheiden in
  H9b**, und das Blatt-Skript ist die ausgeführte Fassung.

---

## Vorher — 04.09.2026, H8c abgenommen: die Zahl steht, und sie steht unter dem Ziel

`05db1f8` läuft, `v0.30.0`. Merge **18:25:30Z**, Pipeline-Lauf ab 18:25:34Z,
Deploy-Job 18:38:14Z → 18:38:43Z, `lastDeploy.at` **18:38:39Z**, der api-Prozess
läuft seit **18:38:53.807Z**. Uhrzeit mit `date -u` gelesen; 18:38 UTC liegt weit
vom Dokploy-Fenster 23:45–00:00.

### Der Fund der Abnahme: 87,5 %, beim allerersten Blick

```
{"accepted":8,"delivered":7,"rate":87.5,"windowDays":30}
```

**Das Ziel ist > 99 %.** Acht Nachrichten in dreißig Tagen, sieben zugestellt —
**eine wurde angenommen und nie ausgeliefert.** Genau der Fehlerfall, für den
dieser SLI gebaut wurde, und er stand schon da, bevor die Zahl zum ersten Mal
gelesen wurde. Über drei Abrufe hinweg stabil.

Es ist kein Messfehler und keine Delle: eine Nachricht in Flug wäre nach
höchstens dreißig Minuten entschieden, und es ist seit Stunden nichts eingereicht
worden. Die Zeile steht also auf `failed` oder hängt.

**Diagnostiziert ist sie nicht, und von hier aus geht das auch nicht.** Die
Abfrage steht in `docs/runbooks/api.md` („Das Formular antwortet 502", die
Tabelle darunter); sie braucht die Datenbank, und das Panel ist nicht im
Internet. Das ist der nächste Handgriff und keine Frage mehr, sondern eine
Aufgabe.

### Vorher und nachher, am selben Endpunkt

```
vor dem Tausch   ops hat 7 Schlüssel — deliverability FEHLT
nach dem Tausch  ops hat 8 Schlüssel — deliverability ist ein Objekt
```

Der Unterschied ist der ganze Zweck der Phase, und er ist von außen sichtbar.

### Der Tausch war sauber

Zeuge ab **18:25:55Z, 25 Sekunden nach dem Merge**, bis `05db1f8` aus einem neuen
Prozess antwortete plus 30 s:

```
/            1–770   200      770 Anfragen, 770 × 200
/api/health  1–770   200      770 Anfragen, 770 × 200
✓ every answer was 200
```

**Kein Loch.** Zwei Pfade, davon einer unter `/api/*` — die Kante aus der
H8b-Abnahme (zwei `/api`-Pfade stehen auf dem Token-Bucket-Limit und erfinden
429er) ist damit umgangen, nicht nur gemieden.

### 8 Behauptungen, eine nicht von hier

`make check-deployed`: `/api/health` 200 · `/` 200 · läuft `05db1f8` · meldet den
eigenen Deploy · beide Images auf Digest aufgelöst · beide aus `05db1f8` gebaut ·
Bau- und Laufzeit konsistent. Die neunte — ob die laufenden Container **diese
Bytes** sind — kann nur der Host sehen.

### CI, vollständig grün

`check` · `db` · `e2e` · `images` · `scan` · `codeql (go)` ·
`codeql (javascript-typescript)` am PR; auf `main` zusätzlich `publish`,
`quickstart` und `deploy`. **`scan` und `quickstart` sind grün** — beide waren
nach H8b an der npm-Registry-Störung rot, und #332 hat den Unterschied zwischen
„gefunden" und „konnte nicht fragen" repariert. Hier ist er zum ersten Mal gegen
einen gesunden Lauf bestätigt.

## Gefunden — aus der H8c-Abnahme

- **Die Zustellbarkeit steht bei 87,5 % und das Ziel ist 99 %.** Eine von acht
  Nachrichten ist angenommen und nie ausgeliefert worden. Der SLI hat bei seiner
  ersten Messung genau das gefunden, wofür er gebaut wurde. Die Diagnose
  (`docs/runbooks/api.md`) braucht die Datenbank und steht aus.
  *(04.09.2026, H8c-Abnahme)*
- **`502` steht im Nenner, und die Doku behauptet das Gegenteil.** Ich habe in
  `docs/slo.md` geschrieben: „Ein `502` kommt nicht vor. […] Diese Zahl misst,
  was **nach** einer `202` passiert." **Das ist falsch.**
  `contact.go` schreibt die Zeile in `h.store(...)`, **bevor** gesendet wird —
  scheitert der Versand im Anfrageweg, bekommt der Absender einen `502` und die
  Zeile steht trotzdem in der Tabelle und damit im Nenner. Dieselbe falsche
  Aussage steht in der Contract-Beschreibung von `accepted` („answered with a
  `202` and written down"). Der Nenner ist in Wahrheit **jede gespeicherte
  Einsendung**, `202` und `502` gleichermaßen — was als Maß verteidigbar ist,
  aber nicht das, was dasteht. **Mein Fehler, ausgeliefert.**
  *(04.09.2026, H8c-Abnahme)*
- **`ops.measuredAt` deckt die Zustellbarkeit nicht ab, und nichts sagt das.**
  Der Zeitstempel gehört der `Metrics`-Hälfte von `OpsSummary` und trägt den
  Prometheus-Moment; die Zustellbarkeit wird bei jeder Anfrage frisch gezählt und
  ist immer aktuell. Beide stehen jetzt im selben `ops`-Objekt, und „When these
  values were taken" liest sich, als gälte es für alle. *(04.09.2026, H8c-Abnahme)*
- **Der Zeuge hat sein Budget fast aufgebraucht.** 900 s Budget, der Tausch kam
  bei 770 s. Bei einem Lauf, der wie dieser zwölf Minuten in `e2e` steht, ist
  `--until-sha` mit dem Standardbudget knapp. *(04.09.2026, H8c-Abnahme)*
- **Zum zweiten Mal hat mein eigenes `jq` einen Fund erfunden.** Erst beim
  Bau (`deliverability: null`), dann noch einmal in der Abnahme bei
  `measuredAt`. Beide Male dasselbe: ein Kürzel in `{...}` läuft gegen die
  Wurzel, nicht gegen `.ops`. Der rohe Rumpf war beide Male richtig.
  *(04.09.2026, H8c-Abnahme)*

## Verschoben aus der H8c-Abnahme

- **`ops.lastDeploy.durationSec` sagt 785 s, der Deploy dauerte 25 s.** Lauf-Start
  18:25:34Z → `lastDeploy.at` 18:38:39Z sind exakt 785 s; der Deploy-Job lief
  18:38:14Z → 18:38:43Z. **#242, zehnte Notiz**, und diesmal auf die Sekunde
  nachgerechnet statt geschätzt.
- **Der `--panel`-Zweig von `check-deployed.sh` → zum dreizehnten Mal offen.**
- **Wo wird die Zustellbarkeit gezeichnet?** Unverändert offen, Stufe-H-Triage.
- **#206 bleibt offen, bis die 87,5 % erklärt sind.** Der PR sagte
  `Measured in #206`, die Messung liegt jetzt vor — aber sie wirft eine Frage
  auf, statt eine zu schließen. Erst die Diagnose, dann das Häkchen.

---

## Vorher — 04.09.2026, H8c gebaut: die fünfte Zahl, und der Nenner, der neben sie gehört

**Zweig `phase/h8c-deliverability`.** Issue #206, fällig mit H8 und von H8a und
H8b nicht angefasst, weil beide Web-Phasen waren. Die Zustellbarkeit war seit F5
der eine SLI mit einer Definition, einer Datenquelle und keinem Weg aus der
Datenbank. Jetzt hat sie beides, was #206 verlangt hat: die Abfrage und ein Feld
im Contract.

Noch nicht gegen Produktion gemessen — das ist die Abnahme und kommt nach dem
Merge.

### Die Entscheidung der Phase war der Ort, nicht die Abfrage

#206 hat sich selbst als „a contract decision" bezeichnet, und das war richtig.
`Metrics` ist pro System, hängt an `state='live'` und fährt in jedem `System`
mit. Die Zustellbarkeit ist site-global, betrifft eine Warteschlange, hat ein
anderes Fenster — und es gibt **ein** Kontaktformular. Als `Metrics`-Feld trüge
jedes andere System ein `null`, das „nicht zutreffend" heißt statt „nicht
gemessen", also eine zweite Bedeutung für `null`.

Sie steht deshalb in `OpsSummary`, neben `systemsLive` und `lastDeploy`, und im
Handler **außerhalb** des `live`-Gatters. ADR 0069 trägt das mit drei weiteren
Entscheidungen.

### Fünf Zustände am laufenden Endpunkt, ab einer Datenbank von Null

`make dev-reset`, Stack hoch, dann `/api/health` → `.ops.deliverability` nach
jedem Schritt:

```
Datenbank von Null, nie eine Nachricht   {"accepted":0,"delivered":0,"rate":null}
eine angenommen, noch queued             {"accepted":1,"delivered":0,"rate":0}
und sie geht raus                        {"accepted":1,"delivered":1,"rate":100}
der Dispatcher gibt eine zweite auf      {"accepted":2,"delivered":1,"rate":50}
dieser Fehlschlag ist 31 Tage alt        {"accepted":1,"delivered":1,"rate":100}
```

**Zeile 1 und Zeile 2 sind Invariante 1, nebeneinander.** `null` heißt, es gab
nichts zu teilen; `0` heißt, es gab etwas und nichts davon kam an. Ein Formular,
das noch niemand benutzt hat, ist kein Formular, das Nachrichten verliert — und
`0,00 %` am einzigen Konversionspunkt wäre die lauteste erfundene Zahl, die
diese Seite drucken kann.

**Zeile 4 ist der Fehlerfall, für den es diesen SLI gibt:** eine Nachricht, die
mit `202` quittiert und nie ausgeliefert wurde. Ohne diese Zahl bemerkt sie
niemand. **Zeile 5 ist die Fenstergrenze** — derselbe Fehlschlag, um einen Tag
zu alt, verschwindet aus beiden Zählwerten.

### Ein Messfehler dieser Runde, und er war meiner

Der erste Blick auf den Endpunkt nach `dev-reset` zeigte
`"deliverability": null`, und das sah nach einem echten Fund aus. Es war mein
`jq`: in `{ops: {uptime90d, …, deliverability}}` laufen die inneren Kürzel gegen
die **Wurzel** und nicht gegen `.ops`, also kamen alle als `null` zurück. Auf
einer frischen Datenbank sind die drei Metriken tatsächlich `null`, weshalb das
Bild stimmig aussah. Der rohe Rumpf war die ganze Zeit richtig. Dieselbe Familie
wie die Messfehler aus G4 und G5: **das Messgerät stand im Verdachtsfall nicht
mit auf der Liste.**

### Der stärkste Fund: der Generator hat die Nullbarkeit zweimal falsch geraten

Geplant war der `NULL`-Zweig in SQL, wie ihn `InsertMetricSnapshot` für die
Verfügbarkeit hält. Als `CASE` geschrieben tippt sqlc die Spalte
`interface{}` — und mit einem äußeren `::double precision`, der das reparieren
sollte, tippt es sie als **nicht-nullbares `float64`**. Das ist die schlechtere
der beiden Fassungen: der Scan bräche auf genau der leeren Datenbank, also dem
einen Fall, für den der Zweig existiert, und zwar erst zur Laufzeit.

Beide Zählwerte sind `NOT NULL` und werden exakt abgeleitet. SQL liefert also
die Zählwerte, `internal/health` bildet den Quotienten, und der `NULL`-Zweig ist
ein `if`, den ein Test ohne Postgres erreicht. Aufgeschrieben in der Abfrage
selbst, damit die Abweichung von `metrics.sql` nicht wie Nachlässigkeit aussieht.

### Der kaputte Fall, vorgeführt

`TestAMessageOlderThanTheWindowIsOutsideBothCounts` gegen eine absichtlich um
365 Tage verbreiterte Abfrage:

```
--- FAIL: TestAMessageOlderThanTheWindowIsOutsideBothCounts
    accepted = 2, want 1 — the 31-day-old row is outside a 30-day window
```

Die Fenstergrenze ist die einzige Behauptung dieser Abfrage, die ein Stub nicht
prüfen kann, und sie ist die, die eine Quote sonst still über die ganze
Geschichte rechnen ließe.

### Was `make check` gefunden hat und der Plan nicht

Zwei Test-Fixtures in `web/` bauen eine Antwort von `/api/health`. Das Feld ist
`required`, also war die eine typisierte davon nach `make gen` rot. Der Plan
hatte „keine Web-Änderung außer `schema.d.ts`" behauptet; das war eine Zeile
daneben. Beide tragen jetzt den leeren Fall — `rate: null` bei null
angenommenen —, und **nichts in `web/` liest das Feld**.

## Gefunden — aus H8c

- **Der Nenner geht mit an die Öffentlichkeit.** `/api/health` ist öffentlich,
  also sagt `accepted` einem Fremden, wie viele Menschen in dreißig Tagen
  geschrieben haben. Heute einstellig. Bewusst gezahlt: eine Quote ohne ihren
  Nenner ist #208 ein zweites Mal, und es ist eine Zahl über den Betrieb dieser
  Seite, keine über die Härtung dieses Hosts. Steht als Preis in ADR 0069.
  *(04.09.2026, H8c)*
- **Eine Nachricht in Flug drückt die Quote, bis zu dreißig Minuten lang.** Der
  letzte Versuch des Dispatchers liegt bei 0 · 2 · 6 · 14 · 30. Bei
  einstelligem Nenner sind das zweistellige Prozentpunkte. Die Richtung ist
  gewollt — eine klemmende Warteschlange soll sichtbar sein, solange sie
  klemmt — aber wer die Quote ohne `accepted` daneben liest, liest sie falsch.
  *(04.09.2026, H8c)*
- **`docs/slo.md` sagte „Drei davon erreichen die Seite […] Zwei nicht", und
  beide Hälften stimmten nach dieser Phase nicht mehr.** Eine Zahl kann die API
  erreichen, ohne die Seite zu erreichen; dieses Dokument hatte für den
  Unterschied keine Worte. Es hat jetzt welche. *(04.09.2026, H8c)*
- **Die Tabelle im Observability-Runbook hatte eine Zeile „keine Regel" und
  brauchte eine zweite.** Wer die Recording Rule für die Zustellbarkeit sucht,
  sucht etwas, das es nicht gibt. *(04.09.2026, H8c)*

## Verschoben aus H8c

- **Wo wird die Zustellbarkeit gezeichnet?** Sie steht in `/api/health` und auf
  keiner Seite. `docs/design/INDEX.md` hat kein Blatt dafür, und ADR 0052 legt
  die Kachelreihe der Fallstudie auf fünf fest — eine sechste wäre eine
  Entwurfsentscheidung ohne Blatt. **Zu entscheiden bei der Stufe-H-Triage**,
  nicht still im Vorbeigehen. Steht auch in `docs/slo.md` unter „Was hier nicht
  steht".
- **Ein Dashboard-Panel für die Zustellbarkeit → F9**, wo die anderen vier schon
  liegen. `CLAUDE.md` verlangt zu jeder Metrik eins; ihre Quelle ist Postgres und
  keine Recording Rule, also kann `check-rule-names.sh` sie nicht prüfen. Als
  Zeile in `docs/slo.md` geführt, damit es kein Versprechen bleibt.
- **Kein Index auf `received_at`.** `00006_contact.sql`s eigene Regel: der Index
  kommt mit dem Job, nicht davor. `accepted` in eben dieser Antwort ist das
  Instrument, das sagen wird, wann der Scan einen verdient hat.
- **#206 wird nicht vom Merge geschlossen.** `CONTRIBUTING.md` lässt `Closes`
  nur zu, wenn der Merge selbst die Abnahme ist. Hier ist die Abnahme eine
  Messung gegen Produktion danach, also `Measured in #206` und von Hand
  schließen.

---

## Vorher — 04.09.2026, H8b abgenommen: 10 von 10, und die Dauer, die zweimal gemessen wurde

`2b3dce0` läuft. Merge 06:37:27Z, Deploy 06:56:36Z, Container laufen seit
**06:56:53.094Z** (api) und **06:56:58.999Z** (web). Uhrzeit mit `date -u`
gelesen; 06:56 UTC liegt weit vom Dokploy-Fenster 23:45–00:00.

### Die Zahl der Phase steht jetzt auf der Seite — und eine zweite Messung bestätigt sie

Eine echte Einsendung durch das gebaute Formular, im Browser, über den ganzen Weg:

```
202 accepted   msg_01M1NKKB0G9ASJ7Y   07:02:17 UTC
Antwortdauer   856 ms        ← was die Seite druckt
                853 ms        ← PerformanceResourceTiming.duration des Browsers
Protokoll      h3
dwellMs        3003 gezeichnet · 3003 im Protokoll · 3003 gesendet
Text im Feld   225 Zeichen, unverändert
```

**Die drei Millisekunden Differenz sind der eigene Messweg der Seite**, und die
Übereinstimmung ist das Ergebnis: H8a musste die Dauer von Hand messen, um der
eigenen `202` zu glauben — jetzt druckt die Seite sie, und eine unabhängige
Uhr im selben Browser bestätigt die gedruckte Zahl. 856 ms sind ein SMTP-Umlauf,
keine stille Verwerfung (ADR 0021 §2).

Und `dwellMs` steht dreimal identisch da — Zeichnung, Protokoll, gesendeter
Rumpf. Das ist die Reparatur aus dieser Sitzung, gegen Produktion gehalten.

### Der Tausch war sauber, und die zwei Löcher lagen acht Minuten davor

Zeuge ab **06:38:17Z, 50 Sekunden nach dem Merge** — das Fenster, das H7b
verpasst hat. Vier Pfade, 1139 Sekunden:

```
/                    1139 Anfragen   1139 × 200
/contact             1139 Anfragen   1138 × 200, 1 × keine Verbindung
/api/health          1139 Anfragen   1137 × 200, 1 × keine Verbindung, 1 × 429
/api/systems         1139 Anfragen   1091 × 200, 48 × 429

✗ this run does not show a clean deploy
```

**Die Sekunden ausgerechnet, nicht geschätzt.** `/contact` fällt bei Sekunde 635
= **06:48:51Z**, `/api/health` bei 679 = **06:49:35Z**. Der api-Container startet
06:56:53Z. Die beiden Ausfälle liegen also **8:02 und 7:18 vor dem Tausch**,
mitten im Ruhezustand — und in den Sekunden des Tauschs (~1117–1123) antworten
alle vier Pfade mit 200.

**Vierzehnte Stichprobe an #304, und eine saubere.** Zum **vierten** Mal sah die
Schlusszeile des Zeugen beim ersten Lesen wie ein Fund aus.

**Die 48 × 429 sind das Instrument, nicht die Seite.** Der Zeuge schickt eine
Anfrage je Sekunde und Pfad; zwei der vier Pfade sind `/api/*`, also genau
2 Anfragen/s gegen `RATE_LIMIT_RPM=120` — das sind exakt 2/s. Der Lauf steht
damit auf der Kante des Token-Buckets, und ein Lauf über 1139 s findet sie.
H8a lief 748 s und blieb knapp darunter. **Das ist ein Fund über den Zeugen.**

### Der Abstand api → web ist eine Eigenschaft, zum vierten Mal

5,9 s in H5c, 5,99 s im H7b-Nachtrag, 5,936 s in H8a, **5,904 s** hier.

### 10 von 10 Behauptungen

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**. Die neunte und
zehnte über die Panel-API wie seit H2b — die laufenden Container tragen exakt die
veröffentlichten Digests. **Der Weg steht in `backlog.local.md`, nicht hier.**

`check-deployed.sh` kennt diesen Weg zum **zwölften** Mal nicht.

### Die Geometrie an allen sieben Prüfbreiten, gegen Produktion

```
Breite  client  h1     Spalten  Spur  Formular  Feld  Überlauf  h1n  Honigtopf
 1440    1440   52px      2      520     560    560       0      1    -9999
 1081    1081   52px      2      520     401    401       0      1    -9999
 1079    1079   52px      1      999     640    640       0      1    -9999
 1024    1024   52px      1      944     640    640       0      1    -9999
  899     899   52px      1      819     640    640       0      1    -9999
  719     719   34px      1        0     639    639       0      1    -9999
  390     390   34px      1        0     346    346       0      1    -9999
```

Byte für Byte dieselbe Tabelle wie in H8a — **bis auf die Spur bei 719 und 390,
die jetzt 0 ist.** Das ist der neue Schalter, und er sitzt beidseitig: 1080 nimmt
der Spur die Spalte, 720 nimmt ihr die Zeichnung.

### Die sechs Zustände, gegen Produktion

Im Ruhezustand an allen sieben Breiten: `REST`, Punkt `dash`, Ton `dim`. Unter
720 steht das Panel gar nicht da — `data-log` fehlt, und ein leerer Rahmen unter
dem Button wäre ein Bauteil, das ankündigt, nichts zu sagen zu haben.

Die Statuszeile mit Antwort (bei 390, Antwort simuliert — eine echte Sendung für
eine Stilfrage wäre das falsche Budget):

```
Panel     sichtbar, Rahmen nur links (1px links, 0px oben)
JSON      weg · Bytes weg · TX weg
Zustand   ACCEPTED · Punkt solid · Ton acc
```

### Was die Seite über sich sagt

```
/ · /de · /fr · /about · /work · /work/timseil-dev
/contact · /de/contact · /fr/contact · /blog · /privacy · /imprint   alle 200
/en/contact         308 → /contact
/contact            kein robots-Meta · canonical https://timseil.dev/contact
sitemap.xml         15 Einträge
JSON-LD             Person + ContactPage
Konsole             leer — CANARY gesetzt und wiedergefunden
ohne Skript         Überschrift, Adresse, Datenhinweis da; Spur „waiting for
                    input", Bytes `—`, Zustand REST — bei 1440 und bei 390
```

### `ops.lastDeploy.durationSec` sagt 1149 s, der Tausch dauerte Sekunden

Zum neunten Mal notiert, #242.

## Gefunden — der Scanner, der nicht fragen konnte

Nach dem H8b-Merge wurde der `main`-Lauf rot, in `scan` und `quickstart`. Beide
hatten **eine** Ursache, und keine lag im Code: `registry.npmjs.org` beantwortete
den Bulk-Advisories-Endpunkt etwa eine Stunde lang nicht.

- **`check-vuln.sh` konnte „gefunden" nicht von „konnte nicht fragen"
  unterscheiden.** `npm audit` endet aus beiden Gründen ungleich null, das
  Skript hatte zwei Zweige für drei Fälle und druckte den lautesten Satz, den es
  besitzt: *„a high or critical advisory in a shipped dependency"*. **Es gab
  keinen.** Derselbe Befehl meldet mit genug Zeit `found 0 vulnerabilities` über
  alle 472 Abhängigkeiten. Der Beleg für die richtige Lesart stand zwei Zeilen
  darunter in der eigenen Ausgabe. Die devDependency-Notiz hat im selben Lauf
  ebenso falsch gemeldet. *(04.09.2026)*
- **Und das Werkzeug stand in keinem Test** — und hatte keinen Seam, mit dem man
  einen bauen könnte. So kommt ein Sicherheitswerkzeug dazu, einen ganzen
  Vormittag lang etwas Falsches zu behaupten. *(04.09.2026)*
- **`quickstart` fiel an derselben Wurzel und meldete es korrekt.** Der
  `image-web`-Build hängt bei `RUN npm ci`, also existiert das lokale Image
  nicht, wenn `check-topology` danach fragt — `require-images` prüft
  `docker image inspect`, nicht GHCR. Dort ist nichts zu reparieren; die
  Verwechslung „Image fehlt" statt „npm kam nicht durch" kostet aber beim
  nächsten Mal wieder eine halbe Stunde. *(04.09.2026)*
- **Ein rotes `scan` hält keinen Deploy auf.** `deploy` hängt an
  `[check, db, e2e, publish]`. Das ist so gewollt — die Absicherung sitzt am PR,
  wo `scan` ein Pflicht-Kontext ist — war aber nirgends aufgeschrieben.
  *(04.09.2026)*

**Repariert in #332:** drei Ausgänge statt zwei, nach ADR 0054. Der
Unterscheider ist, ob ein *Bericht* zurückkam (`auditReportVersion`), nicht
welcher Exit-Code — gemessen gegen die echte Störung und gegen eine tote
Registry. Das Tor bleibt rot, nur der Satz wird wahr, und die Datei bekommt
ihren ersten Test.

## Gefunden — aus der H8b-Abnahme

- **Auf dem Telefon stehen vier Zeilen, wo das Blatt zwei zeichnet.** Unter 720
  bleiben die beiden `>`-Zeilen der Seite sichtbar; das Artboard `1c` zeichnet
  nur die Antwort. Die zwei Zeilen sind ehrlich und kurz, aber es ist eine
  **zweite** Abweichung vom Blatt an dieser Stelle, und ADR 0068 §5 schreibt nur
  die erste auf (das Zustandswort). Entweder werden sie unter 720 ausgeblendet
  oder die Abweichung wird aufgeschrieben — offen, und ich habe es nicht still
  entschieden. *(04.09.2026, H8b-Abnahme)*
- **Der Zeuge steht auf der Kante des Token-Buckets.** Vier Pfade, davon zwei
  unter `/api/*`, sind 2 Anfragen/s gegen ein Limit von exakt 2/s. Jeder Lauf,
  der lang genug ist, erzeugt 429 — und die stehen dann in der Schlusszeile
  neben echten Löchern. Das Instrument braucht entweder weniger `/api`-Pfade
  oder eine Ausnahme. *(04.09.2026, H8b-Abnahme)*
- **Die gedruckte Dauer ist gegen eine zweite Uhr geprüft.** 856 ms auf der
  Seite, 853 ms in `PerformanceResourceTiming`. Damit ist nicht nur der Versand
  belegt, sondern auch die Zahl, die ihn belegt. *(04.09.2026, H8b-Abnahme)*
- **Zum vierten Mal sah die Schlusszeile des Zeugen wie ein Fund aus.** 116 s bei
  `3db7baf`, sieben Minuten bei `a813cca`, zehneinhalb bei `89d4062`, jetzt acht.
  *(04.09.2026, H8b-Abnahme)*

## Verschoben aus der H8b-Abnahme

- **Der `--panel`-Zweig von `check-deployed.sh` → zum zwölften Mal offen.**
- **`ops.lastDeploy.durationSec` misst die Pipeline → #242, neunte Notiz.**
- **Der Nachlauf des Zeugen gehört an den web-Container.** Vierte Notiz.
- **Die Zustellung im Postfach ist nicht von hier bestätigt.** Die Antwortdauer
  beweist den SMTP-Umlauf, nicht die Ankunft. Die Quittung ist
  `msg_01M1NKKB0G9ASJ7Y`.

---

## Vorher — 04.09.2026, H8b gebaut: der Zähler, den niemand belegen kann

**Zweig `phase/h8b-contact-states`.** Die vier Lücken aus der H8a-Abnahme sind zu:
die sechs Zustände sprechen die Zustandssprache, das TX-Panel schreibt mit, die
Spur wird auf dem Telefon zu zwei Zeilen, und die Seite hält die Wartezeit,
statt sie zu beschreiben.

**Gegen Produktion ist nichts davon gemessen.** Alle Zahlen unten stammen vom
lokalen Produktionsbuild. `make check` grün, `make e2e` über alle sieben
Prüfbreiten plus Blatt-Orakel: **282 grün, 0 rot**, das Orakel ohne Drift.

### Der stärkste Fund: ein `429` hat zwei Absender, und beide schreiben dasselbe

Das Blatt zeichnet `versuch 1/3 · retry in 6s`. Der Zähler sah nach der leichten
Hälfte aus — die API lässt drei Sendungen je zehn Minuten zu, und
`CountRecentContactMessages` zählt **Zeilen in `contact_messages`**, nicht
Anfragen. Was die Abfrage zählt, ist damit genau das, wofür diese Seite eine
Quittung bekommt. Zählbar, ohne zu fragen.

Dann die zweite Frage: **wo wird der `429` geschrieben?** An zwei Stellen. Vor
jeder `/api/*`-Route steht ein Token-Bucket (`middleware/ratelimit.go`), und
`Except` nimmt nur `/healthz` und `/readyz` aus — `/api/contact` also nicht. Der
Kontakt-Boden ist der zweite. Beide gehen durch `httpx.WriteRateLimitProblem`:
gleicher `type`, gleicher `title`, `detail` unterscheidet sich nur in der
Sekundenzahl.

**Ein `2/3` unter diesem Statuscode benennt, welcher der beiden abgelehnt hat,
und das steht in der Antwort nicht.** In der Praxis fast nie falsch — ein Mensch
am Formular trifft den Boden und nie den Bucket, der sechzig Anfragen am Stück
braucht — aber nicht belegbar, und gedruckt in Monospace direkt unter dem Code,
wo es wie seine Erklärung liest.

Gedruckt wird deshalb nur die Wartezeit, und die Seite **hält** sie: der Button
ist gesperrt, solange sie läuft, und wird von derselben Sekunde freigegeben, die
die Zeile aus dem Protokoll nimmt. Eine Zahl, die zum Warten auffordert, neben
einem Bedienelement, das nicht warten lässt, ist eine Zahl, die die Oberfläche
selbst nicht glaubt.

`waitLine()` liegt jetzt neben `retryLine()` in `lib/state/retry.ts`.
**`retryLine()` hat weiter keinen Aufrufer außerhalb der Galerie** — #231 bleibt
offen, mit einer Messung statt einer Vermutung.

Als `021-the-counter-i-could-not-prove.mdx` aufgeschrieben.

### Der zweite Fund kam vom Bedienen, nicht vom Lesen

Drei Felder per Skript in sieben Millisekunden gefüllt, gesendet — und das
Protokoll schrieb **`dwell 7ms`** unter eine Anfrage, die 3000 trug.

Die Ursache ist eine Grenze, die ADR 0067 absichtlich gezogen hat: die
gezeichnete Anfrage ist der **Stand des letzten Tastendrucks**, weil eine
mitlaufende Anzeige eine Sekunde pro Re-Render für eine Zahl kostet, die niemand
abliest. Das Protokoll ist aber kein Entwurf, sondern ein **Abfahrtsprotokoll**,
und was abfährt, wird beim Absenden frisch gemessen. Es las die falsche der
beiden Zahlen.

**Durch Lesen war das nicht zu finden** — wer das Formular wie ein Mensch
ausfüllt, wartet den Boden ohnehin ab, und dann stimmen die beiden Zahlen fast
überein. Der e2e-Test hält jetzt die gedruckte Zahl gegen die **gesendete**,
nicht gegen den Boden.

### Und der dritte Fund stand zwei Zeilen daneben

Mit der Reparatur oben zeigte das Panel `"dwellMs": 6` im gezeichneten Rumpf und
`dwell 7255ms` im Protokoll darunter — **dasselbe Feld, zwei Zeilen auseinander,
zwei Zahlen.** Gesendet wurde 7255.

Das ist kein neuer Fehler, sondern ein alter, der erst jetzt zu sehen ist:
ADR 0067 führt ihn unter „Was das kostet" (*„Der Trace ist der Stand des letzten
Tastendrucks"*), und bis H8b zeigte nichts auf der Seite die gesendete Zahl, an
der man es hätte merken können. Der Kopfkommentar von `TxTrace` sagt aber, das
Panel **sei** die Anfrage und nicht ihre Zeichnung.

Die Zeichnung wechselt jetzt in dem Moment auf den gesendeten Rumpf, in dem er
abfährt. Der Grund von ADR 0067 bleibt unangetastet — beim Tippen tickt nichts —
und nach dem Absenden beschreibt alles auf dem Bildschirm dieselbe Sendung.

### Drei Behauptungen des Blatts, die der Browser nicht beobachtet hat

`> spam checks … ok` (die Prüfung läuft in der API), `> handing to provider …`
(die Seite sieht nie einen Provider), `kopie an dich unterwegs` (ADR 0067 §7).
Das Protokoll schreibt stattdessen, was es gesehen hat:

```
> honeypot empty · dwell 3247ms
> POST /api/contact
< 202 accepted · 1120ms
  msg_01M1MGN4V2DX7ZPP · 14:22:07 UTC
```

`accepted`, nie `delivered`. Und **`1120ms` ist der Grund, warum es das
Protokoll überhaupt gibt**: ADR 0021 §2 macht Erfolg und stille Verwerfung über
den Statuscode ununterscheidbar, die Dauer nicht. Die H8a-Abnahme musste sie von
Hand messen; jetzt steht sie auf der Seite.

### Das „Sitzungs-Protokoll" ist keins, und das ist eine Lesart-Korrektur

Der Handoff-Eintrag las sich wie eine Historie vergangener Sendungen. Im
Laufzeit-Skript des Blatts setzt `send()` **`log: []` bei jedem Aufruf** — es
gibt dort keine Historie, keine Überschrift, keinen Speicher. Der einzige
Hinweis auf Aufbewahrung, `3 EINTRÄGE LOKAL`, ist von ADR 0067 §7 gestrichen und
verlangte einen dritten localStorage-Key, den Invariante 9 nicht hat. Gebaut ist
das Protokoll **einer** Übertragung.

### Der eine Alert-Moment wurde vorher nie ausgegeben

Bis H8b waren beide Verweigerungen amber; die Seite hat das Rot, das ihr das
Blatt zugesteht, nie benutzt. Jetzt wird es genau einmal ausgegeben — und dafür
zerfällt der `400` in zwei Zustände: **mit Feldern `REJECTED`** (das Rot trägt
`.field-error`, seit G7), **ohne Felder `FAILED`**. ADR 0067 §5 hatte die Sätze
schon getrennt, die Töne nicht.

### `readOnly` hatte keine einzige Regel

„Felder gesperrt, nicht ausgegraut" war seit H8a ein Satz ohne Zeile: das
Formular setzte `readOnly`, und kein Stylesheet zeichnete es. Der eine Zustand,
in dem ein Besucher am ehesten wissen will, ob sein Text noch seiner ist, sah aus
wie der davor.

### Die Insel wächst um 1 475 Byte

| | H8a | H8b | |
|---|---|---|---|
| `/contact`, eigene Insel gzip | 4 873 | **6 348** | +1 475 |
| `/work`, eigene Insel | 1 635 | 1 626 | Vergleichswert |

Gemessen wie in H8a: die Client-Chunks der Route ohne die von `/`, einzeln
gzip'd. Dass `/work` auf 9 Byte trifft, ist die Kalibrierung der Methode.

**Das ist eng.** ADR 0050 ließ 6 725 Byte für sechs Bauteile; `/contact` allein
belegt jetzt 6 348 davon. Terminal (J1/J2), 404-Spiel (H10) und
Contribution-Graph liegen auf anderen Routen, und **dass das Gate das nicht
sieht, ist #320 und #301 von der anderen Seite** — `bundle-size.sh` misst `/`
und lehnt dort seit H3 ohnehin ab (#301: „holds framework and our own modules").
Ein sauberer Baseline-Lauf gegen `main` kam nicht zustande: Turbopack lehnt in
einem Worktree den `node_modules`-Symlink ab („points out of the filesystem
root"). Die Aussage stützt sich deshalb auf #301 plus den unveränderten
Komponentengraph von `/`, nicht auf einen Vergleichslauf.

Nachgemessen und **nicht** eingetreten: `stripControl` zieht `lib/scrub.ts`
nicht mit — die Literale der übrigen Exporte stehen in keinem Client-Chunk.

### Der vierte Fund kam aus der CI, nicht von hier

`retry in 201s` bei einem `Retry-After: 200`. Die Frist lag in Millisekunden, die
Uhr, die eine Komponente lesen darf, liefert ganze Sekunden — den **Anfang** der
laufenden Sekunde — und `ceil()` machte daraus eine Sekunde zu viel.

**Von sieben Prüfbreiten fiel genau eine (w1081).** Lokal war derselbe Test
grün, weil die Sekundengrenze anders lag. Die Arithmetik liegt jetzt in
`lib/state/retry.ts` unter `node --test`, wo sie nicht mehr davon abhängt, wann
ein Browser gestartet wurde.

Der Fehler zeigte in die sichere Richtung — zu lange warten — und war trotzdem
eine erfundene Zahl auf der Fläche, deren Zweck Genauigkeit ist.

## Gefunden — aus H8b

- **Zwei Begrenzer, ein Dokument.** Token-Bucket und Kontakt-Boden schreiben
  ihren `429` durch dieselbe Funktion. Jede Zahl, die neben diesem Statuscode
  seinen Grund benennt, ist unbelegbar. *(04.09.2026, H8b)*
- **Das Protokoll las den Entwurf statt der Abfahrt.** `dwell 7ms` unter einer
  Anfrage mit 3000. Zwei Zahlen, die dieselbe Größe heißen, und die Grenze
  zwischen ihnen ist eine Entscheidung aus ADR 0067. *(04.09.2026, H8b)*
- **Und dieselbe Grenze machte das Panel sich selbst widersprechen.** `"dwellMs":
  6` in der Zeichnung, `dwell 7255ms` im Protokoll darunter. Der Fehler ist so
  alt wie H8a; sichtbar wurde er erst, als etwas die gesendete Zahl danebenstellte.
  **Beide Funde kamen vom Bedienen, keiner vom Lesen** — und beide liegen in der
  Zahl, um die diese ganze Seite gebaut ist. *(04.09.2026, H8b)*
- **Das „Sitzungs-Protokoll" des Blatts ist eine Sendung, keine Sitzung.**
  Nachgelesen im Skript, nicht aus dem Namen geschlossen. *(04.09.2026, H8b)*
- **Der Alert-Moment war nie ausgegeben.** Beide Verweigerungen amber, seit H8a.
  *(04.09.2026, H8b)*
- **Ein zeitabhängiger e2e-Test ist an sieben Breiten sieben Stichproben.** Die
  201 fiel nur bei w1081; lokal an allen sieben grün. Die Lehre ist nicht „mehr
  Toleranz im Test", sondern: Arithmetik gehört unter `node --test`, wo keine
  Sekundengrenze mitwürfelt. *(04.09.2026, H8b, aus der CI)*
- **`layout.css` ist zu ~50 % deutsch kommentiert**, jede andere Stilvorlage
  englisch. `CLAUDE.md` sagt Englisch. Drift, kein Beschluss — der neue Block
  ist englisch. *(04.09.2026, H8b)*

## Verschoben aus H8b

- **#231 bleibt offen**, jetzt mit gemessenem Grund: `retryLine()` bekommt hier
  keinen Aufrufer, weil der Zähler nicht belegbar ist. H13 ist der nächste
  Kandidat, falls die Fehlerseite wirklich pollt.
- **#206 (Zustellbarkeit als SLI) bleibt offen.** „Fällig mit H8" ist erreicht
  und nicht eingelöst: das Issue verlangt eine Contract-Entscheidung und eine
  SQL-Abfrage in der API, H8b ist eine Web-Phase. Die Fälligkeit ist jetzt
  überschritten und das gehört beim nächsten Triage entschieden.
- **#301/#320 blockieren die Budget-Messung.** Solange `bundle-size.sh` `/`
  misst und dort ablehnt, wird jede Insel dieser Site von Hand gemessen.
- **Der Scan-Balken des Blatts ist nicht gebaut** — 1,1 s ist eine Dauer, die
  `tokens.css` nicht hat, und das Blatt sagt an derselben Stelle „kein Spinner".

---

## Vorher — 03.09.2026, H8a abgenommen: 10 von 10, und die erste Nachricht durch das eigene Formular

`89d4062` läuft. Merge 20:36:44Z, Deploy-Job 20:49:02Z–20:49:35Z (**33 s**),
Container laufen seit **20:49:37.89Z** (api) und **20:49:43.83Z** (web).
Uhrzeit mit `date -u` gelesen; 20:49 UTC liegt weit vom Dokploy-Fenster
23:45–00:00.

**`/contact` ist die vierte vollständige Seite dieser Site und die erste, von
der aus ein Browser die API anspricht.** Der Backlog hat „Anfragen des Browsers
an /api: 0" fünf Stufen lang mitgezählt; die Zahl ist jetzt eine andere.

### Der Tausch war sauber, und die rote Sekunde lag zehn Minuten davor

Zeuge ab 20:37:24Z, **40 Sekunden nach dem Merge** und 11:38 vor dem
Deploy-Job. Vier Pfade, und `/contact` ist zum ersten Mal selbst einer davon:

```
/                    748 Anfragen   747 × 200, 1 × keine Verbindung
/contact             748 Anfragen   748 × 200
/api/health          748 Anfragen   748 × 200
/api/systems         748 Anfragen   748 × 200

✗ this run does not show a clean deploy
```

**Die Sekunde ausgerechnet, nicht geschätzt.** Der Ausfall liegt bei Sekunde 61,
das ist **20:38:24Z**. Der Deploy-Job ist Sekunde **699 bis 732**, und die liegen
vollständig in `65–748 · 200`. Der Ausfall liegt damit **zehn Minuten und
achtunddreißig Sekunden vor dem Tausch**, mitten im Ruhezustand.

**Der Tausch selbst war also sauber, über alle vier Pfade** — die dreizehnte
Stichprobe an #304, und eine saubere.

**Und es ist das dritte Mal, dass das Urteil des Instruments zu breit war.**
Nach `3db7baf` (116 s davor) und `a813cca` (sieben Minuten davor) ist das der
dritte Lauf, dessen Schlusszeile beim ersten Lesen wie ein Fund aussah. Drei
Pfade haben in derselben Sekunde 200 geantwortet; wäre der Ursprung weg gewesen,
wären alle vier ausgefallen. Eine Stichprobe, kein Urteil (ADR 0056).

### 10 von 10 Behauptungen

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**, beide Images
per Digest aus `89d4062`. Die neunte und zehnte über die Panel-API wie in H2b,
H3, H4, H5a–c, H6a, H6b, H7a und H7b — die laufenden Container tragen exakt die
veröffentlichten Digests. **Der Weg steht in `backlog.local.md`, nicht hier.**

`check-deployed.sh` kennt diesen Weg zum **elften** Mal nicht.

### Die Nachricht ist wirklich rausgegangen, und die Antwortdauer beweist es

Die Prüfung, die vor dem Merge nicht möglich war: eine Einsendung durch das
gebaute Formular, im Browser, über den ganzen Weg — Origin-Kopf, Traefik,
api-Container, OVH.

```
202 accepted   msg_01M1MGN4V2DX7ZPP
Antwortdauer   1 120 ms
Protokoll      h3
Text im Feld   232 Zeichen, unverändert
Felder         readOnly während des Sendens, nicht disabled
```

**Ein `202` allein beweist nichts** — ADR 0021 §2 beantwortet Honeypot und
Dwell-Unterschreitung mit derselben wohlgeformten Quittung. Was es beweist, ist
die **Dauer**: eine still verworfene Einsendung schließt vor Datenbank und SMTP
kurz und kehrt in Millisekunden um. 1 120 ms sind ein SMTP-Umlauf.

### Das Blatt zeichnet HTTP/2, und es ist h3

`nextHopProtocol` der Anfrage sagt **h3**. Die Spur zeichnet deshalb gar keine
Protokollversion, und die Begründung dafür war „die Seite kann es zum Zeitpunkt
des Renderns nicht wissen" — grundsätzlich richtig und, wie sich zeigt, auch
tatsächlich nötig: die Zeile des Blatts wäre auf der einen Fläche falsch
gewesen, deren ganzer Zweck Genauigkeit ist.

### Die Geometrie an allen sieben Prüfbreiten, gegen Produktion

`getBoundingClientRect` am ausgelieferten Build, `clientWidth` je Zeile
mitgemessen statt der Rückmeldung geglaubt:

```
Breite  client  h1     Spalten  Spur  Formular  Feld  Überlauf  h1n  Honigtopf
 1440    1440   52px      2      520     560    560       0      1    -9999
 1081    1081   52px      2      520     401    401       0      1    -9999
 1079    1079   52px      1      999     640    640       0      1    -9999
 1024    1024   52px      1      944     640    640       0      1    -9999
  899     899   52px      1      819     640    640       0      1    -9999
  719     719   34px      1      639     639    639       0      1    -9999
  390     390   34px      1      346     346    346       0      1    -9999
```

Byte für Byte dieselbe Tabelle wie am lokalen Build. Beide Schalter sitzen
beidseitig: 1080 nimmt der Spur ihre Spalte, 720 setzt die Anzeigestufe auf 34.
Überlauf null, genau eine `<h1>`, der Honigtopf an jeder Breite außerhalb der
Leinwand.

### Die Zusicherung, die diese Phase trägt — zum ersten Mal gegen Produktion

```
javaScriptEnabled: false          1440                390
  Überschrift                     Open a channel.     Open a channel.
  Adresse                         mailto:contact@…    mailto:contact@…
  Datenhinweis                    sichtbar            sichtbar
  TX-Spur                         waiting for input   waiting for input
  Bytes                           —                   —
```

Ohne Skript gibt es kein Formular, und die Seite tut auch nicht so. Die Spur
zeichnet keine Anfrage mit genullter Uhr, sondern sagt, dass sie wartet; der
Byte-Zähler sagt `—` statt `0`.

### Was die Seite über sich sagt

```
/ · /de · /fr · /about · /work · /work/timseil-dev
/contact · /de/contact · /fr/contact · /blog · /privacy · /imprint   alle 200
/en/contact         308 → /contact
/contact            kein robots-Meta · canonical https://timseil.dev/contact
sitemap.xml         15 Einträge (von 12)
JSON-LD             Person + ContactPage
Klammern            keine
Fußzeile            short, wie CHR.01 es für diese Seite sagt
Konsole             leer — CANARY gesetzt und wiedergefunden
```

### `ops.lastDeploy.durationSec` sagt 766 s, der Job lief 33 s

Zum achten Mal notiert, #242.

## Gefunden — aus der H8a-Abnahme

- **Die Antwortdauer unterscheidet, was der Statuscode absichtlich nicht
  unterscheidet.** ADR 0021 §2 macht Honeypot und Dwell-Unterschreitung
  ununterscheidbar von Erfolg — für einen Absender. Von außen bleibt eine Zahl:
  eine verworfene Einsendung kehrt in Millisekunden um, eine zugestellte braucht
  einen SMTP-Umlauf. **Das ist der einzige Weg, ein `202` von hier aus zu
  prüfen**, und er stand in keiner Anleitung. *(03.09.2026, H8a-Abnahme)*
- **Die Abweichung war nicht nur grundsätzlich richtig, sondern faktisch nötig.**
  Die Spur zeichnet keine Protokollversion, weil die Seite sie beim Rendern
  nicht kennen kann. Gemessen ist es **h3**, nicht das `HTTP/2` des Blatts. Ein
  Argument aus Prinzip, das die Messung nachträglich bestätigt.
  *(03.09.2026, H8a-Abnahme)*
- **Zum dritten Mal sah die Schlusszeile des Zeugen wie ein Fund aus.** 116 s bei
  `3db7baf`, sieben Minuten bei `a813cca`, jetzt zehneinhalb. Dreimal dieselbe
  Umrechnung, dreimal dasselbe Ergebnis — das ist kein Zufall mehr, sondern ein
  Instrument, das seinen eigenen Zeitraum nicht kennt. *(03.09.2026, H8a-Abnahme)*
- **Der Abstand api → web ist eine Eigenschaft, keine Beobachtung.** 5,9 s in
  H5c, 5,99 s im H7b-Nachtrag, 5,936 s hier. Drei Messungen über drei Tausche.
  *(03.09.2026, H8a-Abnahme)*

## Verschoben aus der H8a-Abnahme

- **Der `--panel`-Zweig von `check-deployed.sh` → zum elften Mal offen.**
- **`ops.lastDeploy.durationSec` misst die Pipeline → #242, achte Notiz.**
- **Der Nachlauf des Zeugen gehört an den web-Container.** Der Lauf endete 7,1 s
  nach webs Start; alle drei bekannten Löcher lagen in `web`. Dritte Notiz.
- **Die Zustellung im Postfach ist nicht von hier bestätigt.** Die Antwortdauer
  beweist den SMTP-Umlauf, nicht die Ankunft. Die Quittung ist
  `msg_01M1MGN4V2DX7ZPP`.

**Als Nächstes war:** H8b — gebaut, siehe oben.

---

## Vorher — 03.09.2026, H8a gebaut: die Seite, die als Erste fragt

**Zweig `phase/h8a-contact`.** `/contact` ist die vierte vollständige Seite und
die erste, von der aus ein **Browser** dieser Site die API anspricht.
`lib/http/url.ts` hält den Zweig seit G4 offen und nennt H8 beim Namen; der
Backlog zählt seit fünf Stufen „Anfragen des Browsers an /api: 0".

**Gegen Produktion ist nichts davon gemessen.** Alle Zahlen unten stammen vom
lokalen Produktionsbuild.

### Die Zahl der Phase: ein Formular kostet 4 873 Byte

| | `/` | `/about` | `/work` | `/contact` |
|---|---|---|---|---|
| gesamt, gzip | 143 580 | 143 580 | 145 215 | **148 453** |
| Dateien | 7 | 7 | 8 | **8** |
| eigene Insel | — | 0 | 1 635 | **4 873** |

Dreimal die Filterinsel von `/work` und das größte Stück Client-Code, das diese
Site hat. ADR 0050 ließ 6 725 Byte für sechs Bauteile; drei davon liegen auf
anderen Routen, und **dass das Gate das nicht sieht, ist #320 von der anderen
Seite gelesen**.

`resolvePath`, `buildQuery`, `upstreamUrl` und `API_INTERNAL_URL` kommen im
ausgelieferten Chunk **nicht** vor — der Schnitt zwischen `client.ts` und
`post.ts` hat sich also bezahlt gemacht, nachgemessen statt gehofft.

### Der stärkste Fund: eine Millisekunde, die eine Nachricht verschluckt hätte

ADR 0021 §2 beantwortet alles unter 3 000 ms mit einem `202`, das nirgends
hinführt. Das Formular wartet deshalb die Differenz ab, bevor es sendet — und
genau das ging schief:

```
setTimeout(2957)  weckt bei 2956,8
Ablesung          2999,7
Math.floor        2999          ← unter der Schwelle
```

Etwa jeder dritte e2e-Lauf. Zu früh aufzuwachen ist eine Eigenschaft von
Timern; die Reparatur ist, **nach dem Aufwachen erneut zu messen**, nicht dem
Schlaf zu trauen. Aufrunden wäre die naheliegende Reparatur gewesen und wäre
genau die erfundene Zahl, gegen die der ganze Rest gebaut ist.

Als `020-the-millisecond-that-would-have-vanished.mdx` aufgeschrieben.

### Drei weitere Funde derselben Sitzung, alle vier in der Fehlerbehandlung

- **Ein `disabled`-Feld nimmt keinen Fokus.** Der Sprung auf das erste
  Fehlerfeld nach einem `400` tat nichts — lautlos, in dem Zweig, der da ist,
  um zu helfen. Das Blatt wollte ohnehin `readOnly`: „felder gesperrt, nicht
  ausgegraut".
- **Ein `400` hat zwei Bedeutungen.** Mit Feldern, wenn ein Feld falsch ist;
  ohne Felder, wenn der Origin abgelehnt wird (`writeError`, ausdrücklich). Die
  Seite hatte einen Satz für beides, und der zeigte auf Felder, die alle
  stimmten.

- **Eine Fehlermeldung nannte eine Ursache, die die Seite nicht kennt.** „No
  answer within eight seconds" stand auch dann da, wenn die Verbindung nach
  einer Millisekunde abgelehnt wurde — und auch bei einem `404` von etwas, das
  nicht unsere API ist. Die Seite weiß, dass nichts zurückkam; warum, weiß sie
  nicht. Ein unbekannter Status wird jetzt **gedruckt** statt beschrieben, was
  die Anweisung des Blatts für diesen Zustand ist: „wie in einem Log, nicht wie
  in einer Entschuldigung."

**Keiner der vier war durch Lesen zu finden.** Alle vier liegen im Fehlerpfad,
keiner ist im Glücksfall sichtbar.

### Die Geometrie an allen sieben Prüfbreiten, am gebauten Build

```
Breite  client  h1     Spalten  Spur  Formular  Feld  Überlauf  h1n  Honigtopf
 1440    1440   52px      2      520     560     560      0      1    -9999
 1081    1081   52px      2      520     401     401      0      1    -9999
 1079    1079   52px      1      999     640     640      0      1    -9999
 1024    1024   52px      1      944     640     640      0      1    -9999
  899     899   52px      1      819     640     640      0      1    -9999
  719     719   34px      1      639     639     639      0      1    -9999
  390     390   34px      1      346     346     346      0      1    -9999
```

Beide Schalter sitzen beidseitig: 1080 nimmt der Spur ihre Spalte, 720 setzt die
Anzeigestufe auf 34. Überlauf null, genau eine `<h1>`, der Honigtopf an jeder
Breite außerhalb der Leinwand.

### Die fünf Antworten, gegen den echten Handler gefahren

`compose.dev.yaml`, `MAIL_TRANSPORT=log`:

```
202  {"id":"msg_01M1MC99PFBQMRBJ","ok":true}
400  invalidParams: name, email        — in der Reihenfolge des Formulars
400  fremder Origin, invalidParams leer
429  Retry-After: 200                   — gemessen, nicht pauschal
```

**Die 200 sind der Fund an der Antwort.** ADR 0021 §3 leitet die Wartezeit aus
`min(received_at)` ab; eine Seite, die pauschal zehn Minuten druckte, läge für
jeden falsch, der vor neun Minuten geschrieben hat. Die Seite druckt die Zahl der
API.

### Lokal gemessen

```
make check   grün
npm test     624    (von 615)
e2e          contact.spec 133 grün · contact.sheet 37 grün · axe 70 grün
Orakel       22 Messungen /contact, 8 abweichend
```

## Gefunden — aus H8a

- **Eine `ch`-Kappe kann keine Orakelzahl sein.** `getComputedStyle` liefert
  einen benutzten Wert, also Pixel, und die Pixel hängen an der geladenen
  Schrift: **529,152 im Browser mit Chakra Petch, 512 im Playwright-Rig** — 17
  Pixel für eine Deklaration, die niemand geändert hat. Die beiden Kappen des
  Blatts stehen deshalb nicht im Orakel; wofür sie da sind, steht in
  `contact.spec.ts`. *(03.09.2026, H8a)*
- **Eine Klasse schlägt eine Media Query, und das Blatt hat es gemerkt.**
  `.contact-headline` hielt 52px auf dem Telefon, wo das Artboard 34 zeichnet —
  `layout.css` setzt die Stufe über einen nackten `h1`-Selektor. `:where()` ist
  die Antwort und steht seit H1 in `case.css`. **Das Orakel hat es gefunden, ein
  Blick auf die Seite nicht.** *(03.09.2026, H8a)*
- **Der Honigtopf war dekorativ, bis er zurückgelesen wurde.** `buildBody`
  schickte `company: ""` fest verdrahtet. Eine Falle, deren Wert nie vom Feld
  kommt, fängt niemanden: der einzige Einsender, den sie fangen könnte, ist der,
  der das versteckte Feld ausfüllt — und dessen Sendung sähe sauber aus.
  *(03.09.2026, H8a)*
- **Ein Zeilenumbruch in einem Block-Element ist unsichtbar und verdoppelt sich
  beim Kopieren.** Die Spur trug ein `\n` je Zeile; auf dem Schirm fiel es weg
  (ein Browser verwirft den Umbruch am Ende einer Block-Box), in jedem
  `innerText`, jeder Auswahl und jedem Test stand es doppelt. Die Leerzeile
  bekommt ihre Höhe jetzt aus zwei Tokens. *(03.09.2026, H8a)*
- **Ein Kommentar über fremden Code ist eine Behauptung.** In `post.ts` stand,
  die API vergleiche `content-type` strikt und ein `; charset=utf-8` werde
  abgelehnt. `isJSON` schneidet am Semikolon. Nachgesehen statt geglaubt — und
  es war mein eigener Kommentar, drei Stunden alt. *(03.09.2026, H8a)*
- **Die Adresse steht viermal im Repository** — `FooterLead`, `MobileMenu`,
  `lib/about/content.ts`, `lib/site.ts` —, und das erste, was der e2e-Lauf tat,
  war über die falsche zu stolpern: `.first()` traf die versteckte `.menu-mail`
  im Kopf. Diese Phase hat keine fünfte gemacht und die vier nicht angefasst.
  *(03.09.2026, H8a)*

## Verschoben aus H8a

- **`make bundle-size` bricht ab → #301**, und zwar am Chrome-Chunk mit den
  sieben Kopfbauteilen plus `next/dist/client/app-dir/link.js`. Nichts aus H8
  liegt darin; nachgesehen, nicht angenommen. Das Gate misst deshalb gerade
  **gar nichts**, was mehr ist als „es misst eine Route" — an #301 vermerkt.
- **Die vier Adresskopien → eigene Aufgabe.** Eine Seitenphase, die das Chrome
  anfasst, ist eine Seitenphase, die `chrome.test.ts` bricht.
- **Ohne JavaScript gibt es kein Formular → M2.** #244 zählt bereits einen
  Platzhalter ohne Skript; das hier ist der zweite Eintrag und der größere.
- **Der Datenhinweis am Formular → H12 und L7.** `/privacy` ist bis H12 eine
  Schale, und L7 muss einhalten, was der Satz am Formular verspricht.
- **`CORS_ALLOWED_ORIGINS` gegen die laufende Umgebung geprüft, Ergebnis nicht
  hier.** Ein Browser schickt bei einem POST einen `Origin`; steht er nicht auf
  der Liste, ist jede Einsendung ein `400` **ohne Feldangabe** — von außen
  ununterscheidbar von einem kaputten Formular. Bis H8 war die Liste nie im
  Anfrageweg, weil `curl` keinen Origin schickt und der Handler Anfragen ohne
  Origin durchlässt (ADR 0021 §9).

  Die Prüfung braucht keine Zugangsdaten und keinen Merge: die Origin-Prüfung
  läuft **vor** der Validierung, also sagt die Form der `400`-Antwort, welche
  der beiden zugeschlagen hat — mit `invalidParams` war der Origin durch, ohne
  nicht. Ein absichtlich ungültiger Rumpf schreibt dabei keine Zeile und sendet
  keine Mail. Eine Kontrollprobe mit fremdem Origin gehört dazu, sonst ist ein
  `400` mit Feldern auch mit abgeschalteter Prüfung erklärbar. **Gelaufen am
  03.09.2026, beide Proben; das Ergebnis steht in `backlog.local.md`.**

  Kostet zwei der drei Sendungen für zehn Minuten — jeder Versuch zählt mit,
  auch ein abgewiesener.

---

## Nachtrag zur H7b-Abnahme — der Zeuge kam nach, und er hat etwas gefunden

Die Abnahme unten sagt, der Zeuge über den Tausch von `c070a85` fehle und die
zwölfte Stichprobe komme vom Tausch des Abnahme-PRs. Sie ist gekommen, und sie
ist die schärfste bisher.

`69e0ef9`, Merge 18:36:49Z. Zeuge ab **18:36:53Z** — vier Sekunden nach dem
Merge, vier Pfade, zwei `web`, zwei `api`:

```
/                619 Anfragen   618 × 200, 1 × 503
/about           619 Anfragen   618 × 200, 1 × 503
/api/health      619 Anfragen   619 × 200
/api/systems     619 Anfragen   619 × 200
```

**Beide web-Pfade in derselben Sekunde, beide api-Pfade sauber.** Genau dafür
gibt es die Aufteilung seit H5c: wäre der Ursprung weg gewesen oder das Netz,
wären alle vier ausgefallen.

### Wo die Sekunde liegt — zum ersten Mal an einem Container festgemacht

Container-Startzeiten aus der Panel-API, die Zeugen-Sekunden dagegen gerechnet:

```
Deploy-Job (Actions)   18:46:21Z → 18:46:46Z     Sekunde 569 … 594
api gestartet          18:46:58.043Z            Sekunde 606
web gestartet          18:47:04.034Z            Sekunde 612   (+5,99 s nach api)
503 auf / und /about   18:47:10Z                Sekunde 618   (+6,0 s nach web)
Zeuge endet            18:47:11Z                Sekunde 619   (+7,0 s nach web)
```

Das Loch liegt **sechs Sekunden nach dem Start des web-Containers**. 503 heißt,
dass Traefik in dieser Sekunde kein gesundes Backend für web hatte — der alte
war weg, der neue noch nicht bereit. Der überlappende Start (ADR 0035)
überlappt für web also nicht genug.

**Der Abstand api → web ist 5,99 s** und bestätigt die 5,9 s aus der
H5c-Abnahme fast auf die Hundertstel. Die „rund zwanzig Sekunden" der
ursprünglichen H5c-Notiz waren aus Anfragenummern hergeleitet und sind damit
zum zweiten Mal widerlegt.

**Zwölf Tausche gemessen, drei mit Loch.** Der erste, bei dem die Sekunde einem
einzelnen Container zugeordnet werden kann statt nur einem Zeitraum. An #304
geschrieben.

### Was die Messung nicht sagt, und die Aufgabe daraus

**Der Zeuge endet 7,0 s nach dem web-Start.** `--until-sha` stoppt am neuen
**api**-Prozess plus Nachlauf, und web kommt danach. Die Einschränkung steht
seit H5c und ist hier zum ersten Mal in Zahlen sichtbar: das Fenster deckt den
*Anfang* von webs Startphase ab, nicht ihr Ende. Ob nach 18:47:11Z noch eine
Sekunde rot war, weiß ich nicht.

**Aufgabe:** der Nachlauf gehört an den **web**-Container, nicht an den
api-Prozess. Abnahmekriterium: der Zeuge läuft nachweislich über den Start
beider Container hinaus. Solange das nicht so ist, misst er systematisch genau
den Container nicht zu Ende, der alle drei bekannten Löcher erzeugt hat.

## Wo wir stehen — 03.09.2026, H7b abgenommen: 10 von 10, und ein Zeuge, der fehlt

`c070a85` läuft. Merge 14:08:47Z, Deploy-Job 14:18:21Z–14:18:56Z (**35 s**),
Container laufen seit **14:19:01.26173723Z**. Uhrzeit mit `date -u` gelesen.

**Damit ist H7 fertig, und `/about` die dritte Seite dieser Site, auf der ein
Leser etwas tun kann.**

### Was diese Abnahme nicht hat, und warum sie es nicht nachholt

**Der Zeuge über den Tausch von `c070a85` fehlt.** Er lag 14:18:21Z–14:18:56Z;
die Sitzung war zu dem Zeitpunkt unterbrochen, und als sie weiterlief, war es
18:13Z. Ein Zeuge misst Sekunde für Sekunde, *während* getauscht wird — vier
Stunden später gibt es dafür keine Daten, und eine Messung von jetzt sagte nur,
dass die Seite läuft, nicht dass der Tausch sauber war.

**Nicht nachgeholt, sondern verschoben.** Der Abnahme-PR ist selbst ein Deploy —
auch ein reiner `backlog.md`-Merge baut Images und tauscht die Container. Für
#304 lautet die Frage „lässt ein Tausch eine Anfrage fallen", nicht „lässt
*dieser* Tausch"; der Tausch dieses PRs ist also eine vollwertige zwölfte
Stichprobe. Verloren ist nur, dass der gemessene Tausch nicht der ist, der die
Rail zuerst live gebracht hat.

### 10 von 10 Behauptungen

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**, beide Images
per Digest aus `c070a85`. Die neunte und zehnte über die Panel-API wie in H2b,
H3, H4, H5a–c, H6a, H6b und H7a — die laufenden Container tragen exakt die
veröffentlichten Digests. **Der Weg steht in `backlog.local.md`, nicht hier.**

`check-deployed.sh` kennt diesen Weg zum **zehnten** Mal nicht.

### Die Geometrie an allen sieben Prüfbreiten, gegen Produktion

`getBoundingClientRect` am ausgelieferten Build, `clientWidth` je Zeile
mitgemessen statt der Rückmeldung geglaubt:

```
Breite  client  h1    hero  Karte Kachel Prinz  Rail    Item  Kappen Füll%  Panel Über h1 Köpfe
 1440    1440   62px  grid   480     4     2   quer     193     1    91,7     2    0   1  1111
 1081    1081   62px  grid   480     4     2   quer     167     2    91,7     2    0   1  1111
 1079    1079   62px  flex   999     4     2   quer     167     2    91,7     1    0   1  1111
 1024    1024   62px  flex   944     4     2   quer     157     2    91,7     1    0   1  1111
  899     899   62px  flex   819     2     1   quer     137     2    91,7     1    0   1  1111
  719     719   34px  flex   639     2     1   senkr.   619     1    91,7     1    0   1  1111
  390     390   34px  flex   346     2     1   senkr.   326     1    91,7     1    0   1  1111
```

**Alle drei Schalter sitzen beidseitig:** 1080 nimmt dem Hero die zweite Spalte
und dem Panel seine, 900 halbiert Kachel- und Prinzipienraster, 720 stellt die
Rail auf und setzt die Anzeigestufe auf 34. Überlauf null, genau eine `<h1>`,
alle vier Abschnittsköpfe einzeilig, höchstens zwei Zeilen je
Rail-Beschriftung, solange sie quer steht.

### Die Rail bedient, nicht gelesen — an beiden gezeichneten Breiten

Identisch bei 1440 und 390:

```
Ruhe          NOW   Platform work                  Füllung 91,7 %
Klick 03      03    First service in public        41,7 %
→             04    Go, and the container habit    58,3 %
→             05    Own infrastructure             75 %    SHIPPED 02 timseil.dev
←             04    Go, and the container habit    58,3 %
↓             05    Own infrastructure             75 %
← auf 01      NOW   Platform work                  91,7 %  ← läuft um
Tab           verlässt die Gruppe — ein Tabstopp für sechs Stationen
SHIPPED →     /work/timseil-dev
```

Die Füllung trifft `(index + 0.5) / 6` auf die Nachkommastelle, in beiden Lagen
der Rail. **Und das Umlaufen ist gegen Produktion bestätigt** — die Abweichung
vom Blatt, das klemmt.

### Die Zusicherung, die diese Phase trägt — zum ersten Mal gegen Produktion

```
javaScriptEnabled: false          1440              390
  Ruhe                            Platform work     Platform work
  Klick auf 05                    Own infrastructure Own infrastructure
  ←                               Go, and the …     Go, and the …
```

ADR 0066 tauscht das Skript des Blatts gegen eine Radiogruppe und behauptet
dafür zwei Dinge: null Byte und ein Bedienelement, das ohne Skript funktioniert.
Das erste war lokal gemessen, das zweite im Rig grün — **gegen Produktion ist es
hier zum ersten Mal gelaufen.**

### Was die Seite über sich sagt

```
/ · /de · /fr · /about · /de/about · /fr/about · /work · /work/timseil-dev   alle 200
/about              kein robots-Meta · canonical https://timseil.dev/about
sitemap.xml         12 Einträge
JSON-LD             ProfilePage · https://timseil.dev/about
Klammern            keine außer [SOON]
Rail-Marken         01 02 03 04 05 NOW
Belegzellen         1 von 6
Leerzustände        1 — SYS.05.04, geschuldet an K2
```

### `ops.lastDeploy.durationSec` sagt 601 s, der Job lief 35 s

Zum siebten Mal notiert, #242.

## Gefunden — aus der H7b-Abnahme

- **Ein Zeuge ist die einzige Messung dieser Abnahme, die eine Verfallszeit
  hat.** Geometrie, Klicks, Digests und die No-JS-Zusicherung lassen sich vier
  Stunden später genauso nehmen; der Tausch nicht. Wenn eine Sitzung
  unterbrochen wird, ist das die eine Zahl, die weg ist — und der einzige Ausweg
  ist, sie an den nächsten Tausch zu hängen statt sie zu erfinden.
  *(03.09.2026, H7b-Abnahme)*
- **Ein Doku-PR ist kein Verlegenheits-Deploy, sondern ein brauchbarer.** Dass
  auch ein reiner `backlog.md`-Merge die Container tauscht, stand bisher als
  Warnung im Gedächtnis. Hier ist es das Gegenteil: die Stichprobe, die dieser
  Abnahme fehlt, holt der eigene Abnahme-PR nach. *(03.09.2026, H7b-Abnahme)*
- **Die Füllung trifft die Arithmetik in beiden Lagen der Rail.** 41,7 · 58,3 ·
  75 · 91,7 quer wie senkrecht — das ist die Zusicherung, dass `--fill` wirklich
  eine Distanz und keine Breite ist, und sie ist nur gegen eine gedrehte Rail
  überhaupt prüfbar. *(03.09.2026, H7b-Abnahme)*

## Verschoben aus der H7b-Abnahme

- **Der `--panel`-Zweig von `check-deployed.sh` → zum zehnten Mal offen.**
- **`ops.lastDeploy.durationSec` misst die Pipeline → #242, siebte Notiz.**
- **Die zwölfte Stichprobe an #304** kommt vom Tausch dieses PRs und wird als
  Nachtrag geschrieben — sie fährt mit dem nächsten Bau-PR mit, damit kein
  zusätzlicher Deploy entsteht.

---

## Wo wir stehen — 03.09.2026, H7b gebaut: die Rail läuft, und sie kostet null Byte

**Zweig `phase/h7b-trajectory`.** Sechs Stationen, Tastatur, Fülllinie,
Detail-Panel. Damit ist H7 fertig und `/about` die dritte Seite dieser Site, auf
der ein Leser etwas *tun* kann.

**Gegen Produktion ist nichts davon gemessen.** Alle Zahlen unten stammen vom
lokalen Produktionsbuild.

### Die Zahl der Phase: der interaktive Moment kostet nichts

| | `/` | `/work` | `/about` |
|---|---|---|---|
| gesamt, gzip | 143 856 B | 145 482 B | **143 856 B** |
| Dateien | 7 | 8 | **7** |

**Byte-gleich mit der Startseite, mit gebauter Rail.** `/work`s Insel kostet zum
Vergleich 1 626 B. Die Rail ist eine **Radiogruppe**: ← → ↑ ↓, ein Tabstopp für
sechs Stationen, Klick über `<label for>`, Zustand über `:checked`. ADR 0066.

### Der stärkste Fund: die Zusicherung, die ein Skript nicht bestehen kann

Nicht die Bytes sind das Argument, sondern #244 — unter `cacheComponents` bleibt
ein Stream-Platzhalter ohne JavaScript stehen. Es gibt also **schon ein** Ding
auf dieser Site, das ohne Skript nicht funktioniert. Ein handgeschriebener
Tastatur-Handler hätte das zweite daraus gemacht, auf der Seite, deren ganzes
Argument ist, dass sie nur sagt, was sie belegen kann.

```ts
test("the rail works with JavaScript turned off", …)
  javaScriptEnabled: false
  klicken  → Panel wechselt
  ← →      → Panel wechselt
```

Als `019-the-arrow-keys-i-did-not-write.mdx` aufgeschrieben.

### Der zweite Fund: `.tag` wurde seit G1 genannt und nie gezeichnet

`layout.css` führt die Klasse seit G1 in der 44px-Regel. `chrome.css` trägt seit
G3 `.menu-section .tag { letter-spacing: .06em; font-weight: 400 }` — einen
**Modifikator für eine Basis, die es nicht gab**. Vier Stufen lang hat er nichts
modifiziert.

Das erste Bauteil, das ein `.tag` rendert, ist das Panel dieser Phase, und es
hat drei Tags als eine Zeile Fließtext gezeichnet. **Dieselbe Form wie H6as Fund
an `.work-row`:** ein Wert in einem Stylesheet ist keine Entscheidung, nur weil
er in einem Stylesheet steht — eine Klasse, die in zwei Regeln *genannt* und in
keiner *gezeichnet* wird, hat nichts, wogegen sie falsch sein könnte. `ui.css`
zeichnet sie jetzt.

### Der dritte Fund: die Pfeile laufen um, das Blatt klemmt

Das Blatt-Skript klemmt (`Math.max(0, Math.min(TL.length - 1, i))`), eine native
Radiogruppe **läuft um**, und das WAI-ARIA-Muster schreibt das Umlaufen vor.

**Gefunden durch Drücken, nicht durch Lesen** — und die erste Messung hat aus dem
richtigen Grund das Falsche gesagt: sechs Tastendrücke in einer
Sechser-Gruppe landen wieder am Ausgangspunkt, ein Umlauf sieht also exakt aus
wie eine Klemmung, bis man mitzählt. Das Umlaufen bleibt; Klemmen hieße, dem
Browser die Tasten wieder abzunehmen.

### Die Beschriftung ist die Position, weil es keine Daten gibt

`seed.sql` erklärt zwei Systeme, keines mit Datum; `caseStudyPaths()` liefert
einen Pfad. Eine Zeitleiste behauptet **wann** und **in welcher Reihenfolge** —
das erste ist nicht belegbar, das zweite ist der Zweck des Bauteils. Also
`01`–`05 · NOW`, die Notation, die diese Seite ohnehin spricht.

**Die Kollision mit den Systemnummern wird durch die Form aufgelöst:** eine
nackte Zahl ist eine Station, eine Zahl **mit Namen** ist ein System
(`02 timseil.dev`). Ein Test hält das auseinander. K2 tauscht Ordinale gegen
Jahre, indem es eine Datei ändert.

### Der Schalter der Rail ist 720, bisektiert

```
eine Beschriftung nimmt drei Zeilen   bis einschließlich 715
zwei oder weniger                     ab 716
```

720 ist der nächste erklärte Schalter darüber, also wird keine Breite unter dem
Minimum gezeichnet — und es ist der Schalter, den die Seite ohnehin nimmt (K-08,
62 → 34), das Telefon bekommt also **eine** Formänderung statt zweier. Die
zweite Kreuzung liegt bei 1148, wo Beschriftungen überhaupt aufhören
umzubrechen; das ist kein Minimum, sondern eine Vorliebe, und ein Schalter dafür
wäre der fünfte.

### Gemessen am gebauten Build

```
Breite  client  Rail    Item   Kappen  Füllung  Panel-Spalten  Überlauf
 1440    1440   quer     193     1        91,7        2            0
 1081    1081   quer     167     2        91,7        2            0
 1079    1079   quer     167     2        91,7        1            0
 1024    1024   quer     157     2        91,7        1            0
  899     899   quer     137     2        91,7        1            0
  720     720   quer     107     2        91,7        1            0
  719     719   senkr.   619     1        91,7        1            0
  560     560   senkr.   460     1        91,7        1            0
  390     390   senkr.   326     1        91,7        1            0
```

Der Schalter sitzt beidseitig, die Füllung steht in beiden Lagen auf 91,7 %
(= `NOW`), Überlauf null.

### Was vom Blatt abweicht, und warum

- **Kein Klemmen an den Enden** — siehe oben, ADR 0066 §4.
- **Keine Jahre** — ADR 0066 §5.
- **`[LANGUAGE]` und `AWS` gestrichen.** Das erste ist eine Klammer. Das zweite
  nennt eine Cloud, die in diesem Repository nicht vorkommt — diese Site läuft
  auf einem VPS bei OVH, ADR 0008. Das ist `4 containers` in klein.
- **Fünf von sechs Panels haben keine Prosa.** Die Bodys des Blatts sind
  geklammerte deutsche Briefings. Die eine Station, für die dieses Repository
  geradesteht, ist die Seite selbst — und ihre Belegzeile ist ein Link.
- **Der Panel-Zweispalter nimmt `.cs-prob`s Paar ganz** (380px, gap 80) statt
  einer siebten Geometrie für sechzehn Pixel. Im Orakel als
  `one-panel-geometry`.
- **Die Füllung ist Arithmetik**, `(index + 0.5) / 6`, statt
  `getBoundingClientRect()` bei jedem `paint()`.

### Lokal gemessen

```
make check   grün
npm test     580    (von 569)
e2e          1 462 grün, 3 übersprungen, 0 rot   (von 1 359)
Orakel       61 Messungen /about (von 42), 25 abweichend — weiter kein `on:`
Bündel       /about byte-gleich mit /
```

Der Handstart lief auf 3200, und zwischen Änderung und Lauf lag kein
`npm run build` — die Lehre vom Vormittag.

## Gefunden — aus H7b

- **Die Frage war die falsche, und sie stand in einem ADR.** ADR 0064 hat H7 die
  Insel zugewiesen und dabei nach Analogie entschieden. Die Frage, die die
  Analogie gerettet hätte, ist enger: *gibt es ein Formularelement, das diesen
  Zustand schon hält?* Für eine gefilterte Liste gibt es keins; für „eines von
  sechs" gibt es eins, und es ist älter als jedes Rahmenwerk hier.
  *(03.09.2026, H7b)*
- **Ein Umlauf sieht aus wie eine Klemmung, bis man mitzählt.** Sechs
  Tastendrücke in einer Sechser-Gruppe landen wieder am Ausgangspunkt. Der erste
  Test war grün aus dem falschen Grund. Verhalten wird gedrückt, nicht gelesen.
  *(03.09.2026, H7b)*
- **`track-count` auf einem `display:none`-Element liest den spezifizierten
  statt den benutzten Wert.** `minmax(0, 1fr) 380px` zählt als drei Spuren statt
  zwei, weil die Box nie gelayoutet wurde. Fünf der sechs Panels sind
  ausgeblendet. *(03.09.2026, H7b)*
- **Und die Reparatur dafür geht nur an einer der beiden Stellen.** Das Orakel
  misst über einen **Locator**, dort greift `:visible`. Der Sweep misst über
  `page.evaluate`, dort landet der Selektor in `document.querySelector` — und
  `:visible` ist ein Playwright-Selektor, kein CSS. Er wirft. Das ist die Falle,
  die `gallery.work.spec.ts` für `:has()` und `:text-is()` aufgeschrieben hat,
  zum dritten Mal und zum ersten Mal von der anderen Seite. Der Sweep nennt das
  Panel jetzt über `:nth-child(6)` — die Station, auf der die Rail ruht, und im
  Sweep klickt nichts. *(03.09.2026, H7b)*
- **Der Geschwister-Kombinator reicht nur vorwärts, und das entscheidet, welcher
  Zustand der Default ist.** Die Labels *vor* dem gewählten sind nicht
  benennbar, also ist „past" keine Regel, sondern das, was ein Label ist, wenn
  niemand es benannt hat. *(03.09.2026, H7b)*
- **Eine Klasse in zwei Regeln und in keinem Bauteil ist eine Behauptung.**
  `.tag` seit G1 in der 44px-Regel, seit G3 mit einem Modifikator, nie
  gezeichnet. *(03.09.2026, H7b)*
- **Eine Eigenschaft mit Übergang direkt nach dem Zustandswechsel zu messen,
  misst ein Einzelbild der Animation.** Das Panel wechselt über `display`, also
  sofort; die Fülllinie läuft über `--d-wipe`. Dreimal an einem Tag darauf
  hereingefallen — zweimal von Hand, einmal in einem Test, der 46,5 % las auf
  dem Weg von 91,7 nach 41,7 und das eine falsche Zahl nannte. Die Messung ist
  der Wert, auf dem die Eigenschaft **zur Ruhe kommt**: `expect.poll`, nicht
  `evaluate`. *(03.09.2026, H7b)*
- **Ein Test, der eine Anzahl zusichert, geht rot, wenn die Phase ihre Arbeit
  tut — und das ist der Sinn.** „Zwei Abschnitte sind Schalen" stimmte in H7a
  und stimmt seit dieser Phase nicht mehr, weil SYS.05.01 gebaut ist. Die Zahl
  musste mitwandern, und sie hat sich selbst dazu aufgefordert.
  *(03.09.2026, H7b)*

## Verschoben aus H7b

- **Fünf Stationsabsätze und der OFF-SYSTEM-Satz → K2.** Alle sechs stehen als
  Schale mit Begründung da.
- **Echte Jahreszahlen statt Ordinale → K2**, und es ist eine Zeile in
  `lib/about/trajectory.ts`.
- **Der Galerie-Eintrag weicht in beiden Zustandsnamen vom Inventar ab.** „jahr
  aktiv" nennt eine Sache, die es nicht gibt; „tastatur ← →" ist gebaut und ist
  kein Bauteil-Zustand, weil die Pfeile dem Browser gehören. Als `note` notiert,
  die Transkription unangetastet.
- **`.menu-section .tag` war doppelt tot und ist gelöscht.** Nachgesehen statt
  vermutet: `MobileMenu.tsx` sagt im eigenen Kommentar, dass der `[SOON]`-Tag
  neben der Überschrift **in G5** verschwunden ist, und `.tag` kam in genau
  einem Stück Markup dieser Site vor — dem Panel dieser Phase. Der Modifikator
  hat also einen Zustand modifiziert, den es nicht gab, an einem Element, das
  nicht mehr gerendert wird. Eine Regel, die niemand erreichen kann, ist kein
  Ersatzteil (H3s Argument beim Löschen von `.cs-hero`).

---

## Wo wir stehen — 03.09.2026, H7a abgenommen: 10 von 10, und ein Loch außerhalb des Tauschs

`a813cca` läuft. Merge 11:57:11Z, Deploy-Job 12:06:30Z–12:07:04Z (**34 s**),
Container laufen seit **12:07:14.01216702Z**. Uhrzeit mit `date -u` gelesen;
12:07 UTC liegt weit vom Dokploy-Fenster 23:45–00:00 UTC.

**`/about` ist die dritte vollständige Seite dieser Site** und die erste, die von
der Person handelt statt vom System.

### Der Zeuge hat etwas gefunden, und es war nicht der Tausch

Zeuge ab 11:58:37Z, also **86 Sekunden nach dem Merge** und 7:53 vor dem
Deploy-Job. Vier Pfade, zwei `web`, zwei `api`:

```
/                    530 Anfragen   530 × 200
/about               530 Anfragen   529 × 200, 1 × keine Verbindung
/api/health          530 Anfragen   530 × 200
/api/systems         530 Anfragen   530 × 200

✗ this run does not show a clean deploy
```

**Die Sekunde ausgerechnet, nicht geschätzt.** Der Ausfall liegt bei Sekunde 55,
das ist **11:59:31Z**; Sekunden 56–58 tragen keine Stichprobe, ab 59 wieder alle
200. Der Deploy-Job ist Sekunde **474 bis 508**. Der Ausfall liegt damit **sieben
Minuten vor dem Tausch**, mitten im Ruhezustand, und die Deploy-Sekunden liegen
vollständig in `59–530 · 200`.

**Der Tausch selbst war also sauber, über alle vier Pfade.** Das ist die elfte
Stichprobe an #304, und sie ist eine saubere.

**Und das Urteil des Instruments ist zu breit.** `witness.sh` schreibt „this run
does not show a clean deploy", sobald irgendeine Sekunde des Fensters nicht
200 war — es kennt den Deploy-Zeitraum nicht und kann deshalb nicht zwischen
„der Tausch hat etwas fallen lassen" und „irgendwann liefen 530 Sekunden lang
2 120 Anfragen und eine hat es nicht geschafft" unterscheiden. Beim ersten
Lesen sah das nach einem Fund an #304 aus und war einer über den Zeugen.

**Was der Ausfall war, weiß ich nicht, und die Notiz sagt das.** Drei Pfade
haben in derselben Sekunde 200 geantwortet; wäre der Ursprung weg gewesen,
wären alle vier ausgefallen. Das zeigt eher auf die eine Verbindung als auf den
Dienst. Eine Stichprobe, kein Urteil (ADR 0056).

### 10 von 10 Behauptungen

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**, beide Images
per Digest aus `a813cca`. Die neunte und zehnte über die Panel-API wie in H2b,
H3, H4, H5a, H5b, H5c, H6a und H6b — die laufenden Container tragen exakt die
veröffentlichten Digests. **Der Weg steht in `backlog.local.md`, nicht hier.**

`check-deployed.sh` kennt diesen Weg zum **neunten** Mal nicht. Der
`--panel`-Zweig bleibt die Reparatur und bleibt ungebaut.

### Geklickt, nicht nur gelesen — an beiden gezeichneten Breiten

```
/ · /de · /fr · /about · /de/about · /fr/about · /work · /work/timseil-dev   alle 200
/about                   kein robots-Meta — indizierbar
                         canonical https://timseil.dev/about
sitemap.xml              12 Einträge (von 9), /about in allen drei Sprachen
JSON-LD                  ProfilePage · url absolut · mainEntity → …/#person
Klammern im Dokument     keine
Leerzustände             2, beide mit Grund
Regionen                 TRAJECTORY · WHAT I RUN · HOW I WORK · OFF-SYSTEM

1440   READ THE CASE STUDY →  /work/timseil-dev  "This site is the system it describes."
 390   READ THE CASE STUDY →  /work/timseil-dev  "This site is the system it describes."
```

### Die Geometrie an allen sieben Prüfbreiten, gegen Produktion

`getBoundingClientRect` am ausgelieferten Build, `clientWidth` je Zeile
mitgemessen statt der Rückmeldung geglaubt:

```
Breite  client  h1    hero   Karte  Kacheln  Prinzipien  Körper  Spalte  Überlauf  Köpfe
 1440    1440   62px  grid    480      4          2        494    1160       0     1111
 1081    1081   62px  grid    480      4          2        415    1001       0     1111
 1079    1079   62px  flex    999      4          2        414     999       0     1111
 1024    1024   62px  flex    944      4          2        386     944       0     1111
  899     899   62px  flex    819      2          1        520     819       0     1111
  719     719   34px  flex    639      2          1        520     639       0     1111
  390     390   34px  flex    346      2          1        300     346       0     1111
```

**Beide eigenen Schalter sitzen beidseitig** (1080 nimmt dem Hero die zweite
Spalte, 900 halbiert beide Raster), Überlauf null an jeder Breite, genau eine
`<h1>`, und **jeder der vier Abschnittsköpfe einzeilig an jeder Breite** — die
Spalte `Köpfe` ist die Zeilenzahl der vier Titel.

### Die Reparatur an der Startseite steht in Produktion

Der Fund aus H7a war nicht nur meiner: `SYS.01 TRAINING LOG` brach von 560 bis
744 zweizeilig, seit H4. Gegen Produktion, an der Breite, die vorher brach:

```
Breite   TRAINING LOG   SELECTED WORK   UPLINK   LOG   Überlauf
  745         1               1            1       1       0
  744         1               1            1       1       0
  719         1               1            1       1       0
  560         1               1            1       1       0
```

Und der große Hero-Punkt steht weiter auf `/` und auf keiner zweiten Seite.

### `ops.lastDeploy.durationSec` sagt 587 s, der Job lief 34 s

Zum sechsten Mal notiert, #242. Der Wert misst die Pipeline und nicht den Deploy.

## Gefunden — aus der H7a-Abnahme

- **Das Urteil des Zeugen ist breiter als seine Daten.** `witness.sh` kennt das
  Deploy-Fenster nicht und nennt jeden Lauf mit einer roten Sekunde „not a clean
  deploy". Hier lag die rote Sekunde sieben Minuten davor. Die Zeitrechnung
  gehört zur Auswertung, nicht zum Instrument — aber wer nur die letzte Zeile
  liest, hat einen Fund an #304, den es nicht gibt. *(03.09.2026, H7a-Abnahme)*
- **Ein Ausfall auf einem von vier gleichzeitigen Pfaden ist kein Ausfall des
  Dienstes.** Drei Pfade antworteten in derselben Sekunde 200. Das ist die eine
  Aussage, die die Vier-Pfad-Aufteilung aus H5c möglich macht und die eine
  einzelne Messreihe nie treffen könnte. *(03.09.2026, H7a-Abnahme)*
- **`--until-sha` braucht `/api/health` in derselben Pfadliste.** Vier getrennte
  Zeugen mit je einem Pfad brechen sofort ab („waiting for a deploy reads
  /api/health, which is not in the paths"). Ein Lauf mit vier `--path`, nicht
  vier Läufe. Hat beim Start dreißig Sekunden gekostet.
  *(03.09.2026, H7a-Abnahme)*
- **`pkill -f <muster>` trifft die eigene Shell, wenn das Muster im eigenen
  Kommando steht.** Zweimal an einem Tag: einmal an `next start -p 3200`, einmal
  an `witness.sh`. Über die PID gehen, nicht über das Muster.
  *(03.09.2026, H7a-Abnahme)*

## Nachtrag zur H5c-Abnahme — drei Phasen überfällig, und heute zum zweiten Mal

Steht seit dem 02.09. als Kommentar an **#304** und sonst nirgends; sollte mit
dem H6-Bau-PR mitfahren und ist dabei liegengeblieben. Zwei Korrekturen an dem,
was hier über die H5c-Abnahme steht:

1. **Der Zeuge über `3db7baf` hat „kein sauberer Tausch" gemeldet, und das war
   falsch.** Aus den Container-Startzeiten des Panels: api 10:57:14.851Z, web
   10:57:20.751Z, Zeuge bis ~10:57:32Z — **beide Container im Fenster**, alle
   vier Pfade 200 durch den Tausch. Der eine Fehlschlag
   (`/api/contributions`, „no connection") lag **116 Sekunden davor**, gefolgt
   von drei Sekunden ohne Stichprobe: die Signatur einer hängenden eigenen
   Anfrage.
2. **Die „rund zwanzig Sekunden" zwischen api- und web-Tausch waren aus
   Anfragenummern hergeleitet, nicht gemessen.** Der gemessene Abstand bei
   `3db7baf` ist **5,9 s**.

**Und das ist genau der Fund von heute, ein zweites Mal.** Derselbe Fehlschluss,
dieselbe Ursache: die letzte Zeile des Zeugen ist ein Urteil über ein Fenster,
das er nicht kennt, und ein Fehlschlag *irgendwo* im Lauf liest sich darin wie
ein Fehlschlag *im Tausch*. Zweimal hat es einen Fund an #304 vorgetäuscht, den
es nicht gab — und beide Male hat erst das Umrechnen der Sekunde in Wanduhrzeit
das aufgelöst. Solange `witness.sh` das Deploy-Fenster nicht kennt, gehört diese
Rechnung in jede Abnahme.

**Dazu die Einschränkung, die bestehen bleibt:** `--until-sha` stoppt am neuen
**api**-Prozess plus kurzem Nachlauf, und der Container, der beide bekannten
Löcher erzeugt hat, ist `web` und kommt danach. Bei `3db7baf` reichten 12 s
Nachlauf; garantiert ist das nicht. Heute lag der Deploy vollständig im Fenster
(Sekunde 474–508 von 530), also trägt dieser Lauf die Einschränkung nicht — aber
die nächste Abnahme muss sie wieder prüfen statt annehmen.

## Verschoben aus der H7a-Abnahme

- **Der `--panel`-Zweig von `check-deployed.sh` → zum neunten Mal offen.** Die
  Aufgabe steht seit G3 hier, der Weg in `backlog.local.md`.
- **`ops.lastDeploy.durationSec` misst die Pipeline → #242, sechste Notiz.**
- **`witness.sh` kennt das Deploy-Fenster nicht → Aufgabe notiert.** Das
  Abnahmekriterium: der Zeuge nennt in seinem Urteil, ob eine rote Sekunde
  innerhalb oder außerhalb des Tauschs lag, statt jeden Lauf mit einer roten
  Sekunde „not a clean deploy" zu nennen. Zweimal hat diese Zeile einen Fund an
  #304 vorgetäuscht, den es nicht gab.

---

## Wo wir stehen — 03.09.2026, H7a gebaut: `/about` liest nichts, und das ist die Zahl

**Zweig `phase/h7a-about`.** Hero, Operator-Karte, `WHAT I RUN`, `HOW I WORK`
und die zwei Schalen. Der `[SOON]`-Stub aus G3 ist gelöscht, `lib/seo/pages.ts`
führt die Route als `indexable: true`, und `app/sitemap.ts` hat sie ohne eine
Zeile Änderung aufgenommen — **12 Einträge statt 9**.

**Die Rail ist H7b.** Der Schnitt liegt an der Bedien-Grenze wie bei H6a/H6b.

**Gegen Produktion ist nichts davon gemessen.** Alle Zahlen unten stammen vom
lokalen Produktionsbuild. Zeuge, Abnahme und `check-deployed` kommen nach dem
Merge.

### Die Zahl der Phase: die Seite kostet null Byte

| | `/` | `/work` | `/about` |
|---|---|---|---|
| gesamt, gzip | 143 856 B | 145 482 B | **143 856 B** |
| Dateien | 7 | 8 | **7** |

**Byte-gleich mit der Startseite**, im selben Build und mit ADR 0064s Methode
von Hand gemessen. H7b hat damit das ganze verbliebene Budget für die Rail.

### Der stärkste Fund: der Abschnitt, der belegen soll, hat drei Mal behauptet

Die Entwurfsnotiz zu `SYS.05.02` ist der Grund, warum es den Abschnitt gibt —
„belegt die Positionierung, statt sie zu behaupten". Gegen das Repository
gehalten trugen drei seiner vier Aussagen nichts:

```
SERVICES · 4 containers        compose.yaml definiert zehn Dienste
WATCH · nightly dump,
        restore has been tested Sicherung ist L6, Restore-Drill L6 und M5
ONE VPS · [SPEC]                die Klammer will die Größe dieses Hosts
```

**Und die Korrektur zur zweiten ist Schweigen, nicht `[SOON]`.** Eine Kachel mit
„backups [SOON]" sagte auf einer öffentlichen Seite, dass dieser Host noch nicht
gesichert ist — genau der Satz, den CLAUDE.md von jeder Außenfläche fernhält.
Die Kachel nennt jetzt, was gemessen wird; der Rest steht nicht hier. Als
`018-the-section-that-was-supposed-to-prove.mdx` aufgeschrieben.

### Der zweite Fund: fünf Systeme im Blatt, zwei im Seed

Die Rail des Blatts schreibt in ihre `shipped`-Spalte `01 VAT Check API`,
`02 Relay · 03 Feedhound`, `04 timseil.dev`, `05 Foundry`. `seed.sql` kennt
**zwei** Systeme, und die Nummern der beiden stimmen mit dem Blatt nicht
überein — `01 vat-check` ist `queued`, `02 timseil-dev` ist `live`.
`caseStudyPaths()` liefert genau einen Pfad. Für H7a hieß das: `SYS.05.04`
verliert die Zeile `NEXT UP — 05 Foundry`. Für H7b heißt es: genau **eine**
Station trägt eine Belegzeile, und sie ist ein Link.

### Der dritte Fund: ein Test aus H3 hat den Punkt im Hero abgefangen

`e2e/home.spec.ts` sichert seit H3 zu, dass der große Punkt der Startseite
gehört — und beweist es, indem er nach `/about` geht. Bis zu dieser Phase war
das ein Stub, also konnte die Zeile nur über ein Stylesheet rot werden. Das
About-Blatt zeichnet denselben Punkt, ich habe ihn gebaut, und der erste volle
Lauf war rot.

Nachgelesen: der Konsistenz-Check führt **genau dieses Artboard** als K-14 —
„Statuspunkt ONLINE nur auf Startseite und About" — und löst ihn andersherum
auf: „Punkt in der Meta-Leiste jeder Seite, **groß im Hero nur auf der
Startseite**", `BEHOBEN`. Das Blatt ist die Zeichnung *vor* der Korrektur.
Verloren geht nichts: der Punkt trug `.st-dot` ohne `data-dot`, war also ein
Kreis ohne Behauptung (ADR 0058 §2).

### Der vierte Fund: die Startseite bricht seit H4 einen Abschnittstitel

`SYS.05.02` hat ein siebenwortiges Meta, und bei 390 wurde `WHAT I RUN` von 94px
auf 84 gedrückt und brach zweizeilig. Bisektiert: bricht bis 418, eine Zeile ab
419. Für sich genommen wäre der Schalter 560 gewesen.

Beim Nachmessen fiel derselbe Fehler **auf `/`** an:

```
/     SYS.01 TRAINING LOG    bricht 560 … 744    eine Zeile ab 745
```

**185 Pixel Fensterbreite, in Produktion seit H4.** Niemand hat es gesehen, weil
kein Test die Zeilenzahl eines Kopfes liest — bricht ein Titel um, bewegt sich
sonst nichts in der Zeile. Der Schalter ist deshalb **900**, nicht 720: 720
ließe vierundzwanzig Pixel stehen, in denen der Kopf der Startseite unter seinem
Minimum gezeichnet wird. Beide Seiten haben jetzt eine Zusicherung darüber.

Nach der Reparatur an neun Breiten gemessen (die sieben plus 560 und 559):
**jeder Kopf beider Seiten einzeilig, Überlauf null.**

### Der fünfte Fund: elf Klammern, und die Wache muss zweistufig sein

Das About-Blatt ist das platzhalterdichteste des Handoffs. `placeholders()`
prüft die Konstanten, `e2e/about.spec.ts` prüft das ausgelieferte Dokument —
eine Konstante, die niemand rendert, ist nicht der Fehlerfall, um den es geht.
`[SOON]` ist **namentlich** ausgenommen, nicht der Form nach.

### Der 900er-Schalter ist gerechnet und dann gemessen

Das Blatt zeichnet vier Kacheln bei 1440 und zwei bei 390 und sagt nichts über
das Dazwischen. Gerechnet: eine Kachel braucht bei drei Zeilen ihrer längsten
Detailzeile rund 194px, vier davon plus drei Abstände sind ein 916px-Fenster;
bei 899 wäre sie 190px breit. Das Prinzipien-Raster hätte für sich bei 720
tauschen dürfen und tauscht trotzdem bei 900 — 180px, in denen die Seite
gleichzeitig vier Kacheln und ein Prinzip breit ist, sind eine Zerrissenheit,
die niemand bestellt hat.

Gemessen am gebauten Produktionsbuild, `clientWidth` je Zeile mitgelesen:

```
Breite  client  h1    hero   Karte  Kachelraster  Prinzipraster  Überlauf  h1
 1440    1440   62px  grid    480        4              2            0      1
 1081    1081   62px  grid    480        4              2            0      1
 1079    1079   62px  flex    999        4              2            0      1
 1024    1024   62px  flex    944        4              2            0      1
  899     899   62px  flex    819        2              1            0      1
  719     719   34px  flex    639        2              1            0      1
  390     390   34px  flex    346        2              1            0      1
```

**Beide Schalter sitzen beidseitig**, kein Bauteil ist an einer Breite geclippt
(`scrollWidth > clientWidth` an keinem Element unter `main`), und die
Kachel-Detailzeile läuft über 2 bis 4 Zeilen.

### Das Orakel dieser Seite trägt keinen einzigen `on:`

43 Messungen, 16 abweichend, **alle auf `/about` selbst** — zum ersten Mal seit
H3. `/work` muss 24 von 36 in die Galerie verlegen, weil das Rig keine API hat;
diese Seite liest nichts, also ist die Seite im Rig die Seite in Produktion.
`runSheetOracle` bekommt aus demselben Grund kein `ready` mehr — das Feld ist
seit dieser Phase optional, und die Abwesenheit ist eine Aussage.

### Lokal gemessen

```
make check   grün
npm test     569    (von 550)
e2e          1 359 grün, 3 übersprungen, 0 rot   (von 1 244)
Orakel       42 Messungen /about, 16 abweichend, kein einziger `on:`
```

Der Handstart lief auf 3200; Port 3100 gehört dem Rig — und diesmal war die
Lehre eine neue: **während ein Rig läuft, darf kein `npm run build` laufen.**
Ein Rebuild tauscht ihm `.next` unter den Füßen weg; der Lauf davor hatte 223
Fehlschläge, die nichts über den Code sagten.

## Gefunden — aus H7a

- **Die honest correction zu einer falschen Aussage über einen Host ist
  Schweigen, nicht `[SOON]`.** Fünf Stufen lang war „eine Abwesenheit sagt sich
  an und nennt die Phase" die richtige Voreinstellung. Sie ist keine universelle:
  die Ausnahme ist nicht „heikel" im vagen Sinn, sondern genau — *gibt das
  Benennen dieser Abwesenheit jemandem eine Richtung?* *(03.09.2026, H7a)*
- **Ein Blatt kann in einer Notiz den Maßstab nennen, den es zwei Zeilen weiter
  reißt.** „Belegt statt behauptet" und `4 containers` stehen vier Kacheln
  auseinander, von derselben Hand, und zum Zeitpunkt des Zeichnens konnte es
  niemand merken. *(03.09.2026, H7a)*
- **Eine Wache auf Konstanten ist nicht dieselbe Wache wie eine auf dem
  Dokument.** Eine Konstante, die niemand rendert, ist harmlos; eine Klammer,
  die in Markup zurückkommt, sieht keine Konstanten-Prüfung. Beide, oder keine.
  *(03.09.2026, H7a)*
- **`innerText` auf einem `<script>` ist immer leer, und `JSON.parse` sagt es
  nicht.** Der erste JSON-LD-Test lief dreißig Sekunden in einen Timeout, weil
  der Block gar nicht im `<head>` steht: React hebt nur Skripte hoch, die es
  deduplizieren kann, und dieses trägt `dangerouslySetInnerHTML`.
  *(03.09.2026, H7a)*
- **Ein relativer Pfad und eine absolute URL sind dieselbe Form.** `aboutLd`
  lieferte zuerst `"url": "/about"`. Next löst einen relativen Canonical gegen
  `metadataBase` auf; ein JSON-LD-Dokument löst niemand auf. Der Compiler kann
  das nicht sehen — gefunden am gerenderten Block. *(03.09.2026, H7a)*
- **`moved()` gibt alphabetisch zurück, nicht in Prüfreihenfolge.** Zehn Minuten
  an einem Sweep-Test, der inhaltlich grün war. *(03.09.2026, H7a)*
- **Ein Test, der zu einer anderen Seite geht, wird an dem Tag scharf, an dem
  diese Seite existiert.** Die `.hero-dot`-Zusicherung aus H3 lief zwei Stufen
  lang gegen einen Stub und konnte nur über ein Stylesheet fehlschlagen. Kaum
  war `/about` eine Seite, hat sie gemessen, wofür sie geschrieben war. Ein
  Grep über Klassennamen hätte das nie gefunden. *(03.09.2026, H7a)*
- **Das Orakel kann keine Abwesenheit ausdrücken.** Jede Messart wirft auf einen
  Selektor, der nichts trifft; „und dieses Element steht hier nicht" hat keine
  Form. Solche Aussagen gehören in den Seiten-Spec, und im Orakel steht an ihrer
  Stelle ein Kommentar, der sagt, wo sie stattdessen lebt. *(03.09.2026, H7a)*
- **Ein Fehler, der nichts anderes bewegt, wird von keinem Sweep gefunden.**
  Bricht ein Abschnittstitel um, ändert sich kein Schalter, kein Überlauf und
  keine Kante — der Fund lebte 185 Pixel breit und zwei Stufen lang in
  Produktion. Der Sweep misst, *wo* sich etwas ändert, nie *ob* es gut aussieht.
  *(03.09.2026, H7a)*
- **`npm run build` während ein Playwright-Rig läuft macht den Lauf wertlos.**
  Das Rig serviert aus `.next`; ein Rebuild tauscht ihm den Boden unter den
  Füßen weg, und die 223 Fehlschläge danach sagen nichts über den Code.
  *(03.09.2026, H7a)*
- **Zwei Playwright-Läufe gleichzeitig teilen sich stillschweigend Port 3100.**
  Der zweite übernimmt den Server des ersten und stirbt mit
  `ERR_CONNECTION_REFUSED`, sobald der erste abräumt. Die Notiz stand schon da;
  diesmal war es kein Handstart, sondern ein zweiter Rig-Lauf.
  *(03.09.2026, H7a)*

## Verschoben aus H7a

- **Der eine menschliche Satz in `SYS.05.04` → K2.** Steht als Schale mit
  Begründung da. Braucht zwei Sätze, die niemand ableiten kann.
- **Die Jahreszahlen der Trajectory-Rail → H7b, mit derselben Einschränkung.**
  Struktur voll, Prosa nur wo belegt.
- **`SERVICES` nennt keine Zahl, und eine abgeleitete wäre besser.**
  `gen-compose-excerpt.mjs` zitiert genau einen Dienst, absichtlich. Ein
  Dienst-Zähler wäre Werkzeug in einer Inhaltsphase; die Aufgabe ist notiert,
  das Abnahmekriterium ist „die Kachel nennt eine Zahl, die `make gen` schreibt".
- **Der `--panel`-Zweig von `check-deployed.sh` → zum neunten Mal offen.**

---

## Wo wir stehen — 02.09.2026, H6b abgenommen: 10 von 10, und 3 600 saubere Antworten

`6f203e0` läuft. Merge 21:53:19Z, Deploy-Job 22:01:40Z–22:02:13Z (**33 s**),
Container laufen seit **22:02:23.381591772Z**. Uhrzeit mit `date -u` gelesen;
22:02 UTC liegt weit vom Dokploy-Fenster 23:45–00:00 UTC.

**Damit ist H6 fertig, und `/work` ist die erste Seite dieser Site, auf der ein
Leser etwas tun kann statt nur zu lesen.**

### Der breiteste Zeugenlauf, den es hier gegeben hat — und ohne Loch

Zeuge ab 21:54:03Z, also **44 Sekunden nach dem Merge** und 7:37 vor dem
Deploy-Job. Vier Pfade, zwei `web`, zwei `api`:

```
/                    900 Anfragen   900 × 200
/work                900 Anfragen   900 × 200
/api/health          900 Anfragen   900 × 200
/api/systems         900 Anfragen   900 × 200

✓ every answer was 200
```

**3 600 Anfragen über 900 Sekunden**, 11 der 900 Sekunden ohne Stichprobe. Der
bisherige Rekord war der H4-Abnahmelauf mit 1 950; dieser ist fast doppelt so
breit und der zweite in Folge ohne Fund.

**Was das über #304 sagt und was nicht.** Zehn Tausche, zwei mit Loch. Dieser
war sauber über die längste Messung bisher — und „kein Loch gesehen" ist
weiterhin nicht „kein Loch". Als **fünfte** Stichprobe an #304, mit derselben
Einschränkung wie die vier davor, nur mit einem breiteren Fenster.

### 10 von 10 Behauptungen

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**, beide Images
per Digest aus `6f203e0`. Die neunte und zehnte über die Panel-API wie in H2b,
H3, H4, H5a, H5b, H5c und H6a — die laufenden Container tragen exakt die
veröffentlichten Digests. **Der Weg steht in `backlog.local.md`, nicht hier.**

`check-deployed.sh` kennt diesen Weg zum **achten** Mal nicht. Der
`--panel`-Zweig bleibt die Reparatur und bleibt ungebaut.

### Geklickt, nicht nur gelesen — an beiden gezeichneten Breiten

```
/ · /de · /fr · /work · /de/work · /fr/work · /work/timseil-dev · /contact   alle 200
/work                    kein robots-Meta — indizierbar
sitemap.xml              9 Einträge, /work in allen drei Sprachen
/api/systems             200 + 304 auf If-None-Match   s-maxage=300, swr=1800
/api/health              200 + 304 auf If-None-Match   s-maxage=60,  swr=600
```

Der Filter, an 1440 **und** 390, jeweils mit echten Klicks:

```
Ruhe          SHOWING 02 OF 02   VAT Check API · timseil.dev   ALL 02 · ANY gesetzt
LIVE          SHOWING 01 OF 02   timseil.dev
LIVE+PYTHON   SHOWING 00 OF 02   NO SYSTEMS MATCH THIS COMBINATION   LIVE · Python
RESET         SHOWING 02 OF 02   beide Achsen zurück auf ALL · ANY
Tastatur      QUEUED fokussiert, Enter → SHOWING 01 OF 02, VAT Check API
```

**Beide Breiten antworten identisch**, und die Tastatur führt genauso weit wie
der Zeiger — die Entscheidung gegen die `<span onClick>` des Blatts, gegen
Produktion nachgemessen.

### Die Geometrie an allen sieben Prüfbreiten, gegen Produktion

`getBoundingClientRect` am ausgelieferten Build, `clientWidth` je Zeile
mitgemessen statt der Rückmeldung geglaubt:

```
Breite  client  Spalten  Chips  wrap  verborgener Scroll  Zähler   Liste  Überlauf
 1440    1440      2       20   wrap          0            1160    1160      0
 1081    1081      2       20   wrap          0            1001    1001      0
 1079    1079      2       20   wrap          0             999     999      0
 1024    1024      2       20   wrap          0             944     944      0
  899     899      1       20   wrap          0             819     819      0
  719     719      1       20   wrap          0             639     639      0
  390     390      1       20   wrap          0             346     346      0
```

**Der 900er-Schalter sitzt, beidseitig geprüft** (1024 zwei Spalten, 899 eine),
und es ist kein fünfter dazugekommen. **Zwanzig Chips bei jeder Breite,
umgebrochen, verborgener Scroll null** — die Entscheidung gegen den Swipe des
390er-Artboards steht damit gemessen da und nicht nur begründet.

### Die Zähler-Linie ist jetzt so breit wie die Liste

```
Breite    Zähler   Liste
 1440      1160    1160
  390       346     346
```

Vor dieser Phase war sie an jeder Breite 367px — `p { max-width: 68ch }` bei
9px Mono. **Gleich an allen sieben Breiten**, also ist die Reparatur keine
Zahl, die zufällig einmal passt.

### Die Betriebszahl steht, und #290 steht daneben

```
/api/systems   02 timseil.dev   live   uptime90d=100   measuredAt=2026-09-02T22:07:23.384Z
/work          UPTIME · 91 D    100.00%
```

100 % über 91 Tage, bei einer Sonde, die seit gut zehn Tagen läuft — der
Listen-Endpunkt sendet kein `days[]`, also kann diese Zeile keine Abdeckung
zeigen. Zum zweiten Mal an #290 geschrieben, unverändert.

## Gefunden — aus der H6b-Abnahme

- **Ein Zeuge, der 44 Sekunden nach dem Merge startet, misst den ganzen Deploy
  statt eines Ausschnitts.** H6a lag 6:49 vor dem Deploy-Job und maß 462
  Sekunden; dieser lag 7:37 davor und maß 900. Der Unterschied ist nicht
  Sorgfalt, sondern Reihenfolge: erst starten, dann alles andere prüfen.
  *(02.09.2026, H6b-Abnahme)*
- **Eine Reparatur, die an sieben Breiten dieselbe Zahl liefert, ist eine
  Reparatur; an einer wäre sie ein Zufall.** Zähler und Liste sind an allen
  sieben gleich breit. *(02.09.2026, H6b-Abnahme)*
- **Das Lab hat den Tausch nicht messen können, weil sein Traefik im falschen
  Netz hing.** `503 no available server`, während alle Container `healthy`
  meldeten — das ist #207, und es kostet jedes Mal die Zeit, bis man es
  wiedererkennt. Aufgabe: der Lab-Traefik gehört ins selbe Netz wie api und web,
  ohne dass jemand das von Hand nachreicht. *(02.09.2026, H6b-Abnahme)*

## Verschoben aus der H6b-Abnahme

- **Der `--panel`-Zweig von `check-deployed.sh` → zum achten Mal offen.** Die
  Aufgabe steht seit G3 hier, der Weg in `backlog.local.md`.

---

## Wo wir stehen — 02.09.2026, H6b gebaut: der Filter läuft und kostet 1 635 B

**Zweig `phase/h6b-work-filters`.** Zwei Chip-Reihen, der mitlaufende Zähler und
das Panel für die Kombination, die nichts trifft. Damit ist H6 fertig und
`/work` die zweite Seite dieser Site, auf der ein Leser etwas *tun* kann.

**Gegen Produktion ist nichts davon gemessen.** Alle Zahlen unten stammen vom
lokalen Produktionsbuild. Zeuge, Abnahme und `check-deployed` kommen nach dem
Merge.

### Die Zahl der Phase: die Liste hat die Client-Grenze nie überquert

| | vorher (`a8e1a9c`) | nachher |
|---|---|---|
| `/` gesamt, gzip | 143 580 B, 7 Dateien | **143 580 B, 7 Dateien** |
| `/work` gesamt, gzip | 143 580 B, 7 Dateien | 145 215 B, 8 Dateien |
| die Insel | — | **1 635 B** |

Die Zeilen kommen als **fertig gerenderte Knoten** in die Insel, nicht als
Daten. `WorkRow`, `WorkPreview`, `StatusDot`, `NoData` und `SourceLine` stehen
deshalb nicht im Client-Manifest der Route — nachgesehen, nicht gehofft. Der
Leitfaden im Bild dieser Next-Version sagt die Ausnahme ausdrücklich: was als
`children` **oder als anderes Prop** hereingereicht wird, ist gerendertes
Ergebnis und kein Import. ADR 0064.

Von den 6 725 B Luft im eigenen Budget (ADR 0050) sind damit **24 % weg**, und
zwölf Seiten stehen noch aus.

### Der stärkste Fund: die Linie unter dem Zähler war ein Drittel breit

`.work-count` ist ein `<p>`, und `globals.css` deckelt jedes `p` bei 68ch —
richtig für Fließtext. Bei 9px Mono sind 68ch **367px**, und die Zeile trägt
einen `border-block-end`. Diese Linie stand seit H6a unter einer 968px-Spalte.

Gefunden, weil H6b **direkt darüber** eine Regel über die volle Breite gezogen
hat. Vorher sah sie aus wie eine Entscheidung. Als `017-the-filter-that-never-
crossed-the-boundary.mdx` aufgeschrieben.

### Der zweite Fund: ein leeres Panel gab der API die Schuld für ihre Antwort

`WorkList` verzweigte auf `entries.length === 0` und schrieb dann „that endpoint
did not answer this request". Antwortet `/api/systems` mit `{"systems": []}`,
liest die Kachelreihe `00 SYSTEMS` und der Zähler `SHOWING 00 OF 00` — beides
Messungen — über einem Panel, das behauptet, es habe keine Antwort gegeben.
**Drei Aussagen über eine Antwort, und das Panel war die falsche.**

Genau die Form, die H6a vier Elemente weiter oben in den Kacheln gefunden und
mit `listed()` beantwortet hat. Die Wache wurde geschrieben, an zwei Stellen
gelesen — und die dritte zählte weiter Zeilen. **Eine Wache ist keine
Entscheidung, sondern eine, an die man sich erinnern muss.** `workListNone` ist
jetzt der zweite Satz.

### Der dritte Fund: die Chips waren nie an einem Finger gemessen worden

`touch-targets.coarse.spec.ts` besucht ausschließlich `/`. `.chip` steht seit G1
in der 44px-Regel von `layout.css` und hatte bis heute keinen Zeichner — das
erste Bedienelement dieser Site, das weder Chrome noch Startseite ist, wäre also
ungemessen durchgelaufen, während die Datei grün blieb. Dieselbe Klasse wie der
Sweep, der in H6a an `.sys-row` vorbeigelaufen ist. Jetzt gemessen: 20 Chips,
alle ≥ 44px bei `pointer: coarse`.

### Was vom Blatt abweicht, und warum

- **Kein `×` am gesetzten Chip** und **kein durchgestrichener 0-Treffer-Chip**.
  Beides zeichnet die `FILTER CHIP`-Zeile der State-Language-Matrix, und beides
  gilt für ein *festes* Vokabular. Die Stack-Chips sind aus der Antwort
  abgeleitet, also ist ein einzelner Chip nie leer; leer ist eine Eigenschaft
  der **Kombination**, und die trägt das Panel. ADR 0064.
- **Chips sind `<button>`**, das Blatt zeichnet `<span onClick>` ohne `role`,
  ohne `tabindex` und ohne eine einzige Tastaturnotiz. State Language erlaubt
  keine Ausnahme.
- **Die Reihen brechen um, sie scrollen nicht.** Das 390er-Artboard legt beide
  in einen Swipe mit `scrollbar-width: none`. Es zeichnet sechs getippte
  Stack-Chips; diese Reihe zeichnet **fünfzehn abgeleitete**. Im Orakel als
  `chips-wrap` festgehalten, mit #294 als Grund.
- **Kein fünfter Schalter.** Der Block kippt bei 900, wo `.work-row` schon zur
  Karte wird.

### Lokal gemessen

```
make check   grün
npm test     550   (von 533)
e2e          1244 grün, 3 übersprungen, 0 rot   (von 1134)
Orakel       36 Messungen /work (von 25), alle 11 neuen in der Galerie
390          Chips umgebrochen, kein verborgener Scroll, Überlauf 0
```

Port 3100 gehört dem Rig; der Handstart lief auf 3200.

## Gefunden — aus H6b

- **Eine Wache ist keine Entscheidung, sondern eine, an die man sich erinnern
  muss.** `listed()` entstand in H6a genau für „die API hat geantwortet und es
  gibt keine" gegen „es kam nichts". Zwei Leser bekamen sie, der dritte zählte
  weiter Zeilen und log deshalb. Wo eine Unterscheidung eine Funktion bekommt,
  muss die *alte* Bedingung verschwinden, nicht nur die neue dazukommen.
  *(02.09.2026, H6b)*
- **Ein Fehler kann eine Phase lang sichtbar und trotzdem unlesbar sein.** Die
  367px-Linie unter dem Zähler sah aus wie Absicht, bis eine Regel über die
  volle Breite danebenstand. Nicht das Hinsehen hat gefehlt, sondern der
  Vergleich. *(02.09.2026, H6b)*
- **Eine globale Leseregel trifft auch das, was kein Satz ist.** `p { max-width:
  68ch }` ist für Fließtext richtig und für eine Label-Zeile falsch. Wer eine
  Regel an ein *Element* hängt statt an eine *Rolle*, bekommt sie irgendwann auf
  etwas, das die Rolle nicht hat. *(02.09.2026, H6b)*
- **Eine Prüfdatei, die nur eine Route besucht, wächst nicht mit der Site.**
  `touch-targets.coarse.spec.ts` ging fünfmal nach `/`. Die 44px-Regel nennt
  `.chip` seit G1; das erste gezeichnete `.chip` wäre ungemessen geblieben.
  *(02.09.2026, H6b)*
- **`make bundle-size` misst eine Route und die Site hat sieben.** Das Werkzeug
  liest `en.html` und das Client-Manifest von `app/[lang]/page`. Eine Insel auf
  `/work` ist darin unsichtbar — es meldet wahrheitsgemäß und nutzlos „keine
  Änderung". Von Hand mit derselben Methode gemessen. *(02.09.2026, H6b)*
- **`make bundle-size` bricht auf `main` ohnehin ab.** Der H3-Chunk hält
  Rahmenwerk und eigenen Code, das Skript verweigert die Zuordnung statt zu
  raten. Das ist #301, und es heißt: die Gesamtzahl bleibt messbar, die
  Aufteilung nicht — solange #301 offen ist, ist das eigene Budget nicht
  ablesbar. *(02.09.2026, H6b)*
- **`.next/dev` gehört `root` und blockiert jeden `rm -rf .next`.** Der
  Dev-Container legt es als root an; danach scheitert `make bundle-size` mit
  einer Wand aus „Permission denied" und meldet „npm run build failed". Dreimal
  notiert, diesmal mit dem Ausweg: über einen Container derselben Herkunft
  löschen, nicht mit `sudo`. *(02.09.2026, H6b)*
- **`EmptyState.filters` hat in H6b seinen ersten Konsumenten bekommen, und die
  Chips stehen ohne Trenner nebeneinander.** „LIVE Python" liest sich als zwei
  Wörter, nicht als zwei Filter. State Language zeichnet sie als Chips mit `×`.
  Gemessen, nicht geändert — das Bauteil ist G6s, und eine Umgestaltung ohne
  zweiten Konsumenten wäre geraten. *(02.09.2026, H6b)*

## Verschoben aus H6b

- **`bundle-size.sh` kennt nur eine Route → Issue.** Die Aufgabe: das Skript
  nimmt eine Route entgegen und liest deren Dokument und Client-Manifest.
  Abnahmekriterium: die Insel auf `/work` erscheint in seiner Ausgabe. Braucht
  eine Antwort auf „ein Budget je Route oder eines für alle" und hängt an #301,
  das die Aufteilung heute verweigert.
- **Kein JSON-LD auf `/work` → weiter offen.** H6a hat es notiert, H6b hat es
  nicht angefasst. `CollectionPage`/`ItemList` bleibt die naheliegende Form.
- **Der Filterzustand steht nicht in der URL → so entschieden, mit Verfallsdatum.**
  ADR 0064 §3. Bei zwei Systemen ist ein teilbarer Filter nichts wert und die
  vorgerenderte Schale etwas; bei zehn dreht sich das um. Die Notiz existiert,
  damit die Frage dann einmal gestellt wird statt zweimal.
- **Der Sweep sieht das Filterfeld nicht.** `work.sweep.spec.ts` läuft gegen
  `/work`, und dort steht ohne API kein Chip. Der 900er-Wechsel ist stattdessen
  in `gallery.work.spec.ts` an beiden Seiten geprüft (899 und 1024). Notiert,
  weil die Sweep-Datei den Anschein erweckt, sie decke die Seite ganz ab.

---

## Wo wir stehen — 02.09.2026, H6a abgenommen: 10 von 10, und der Tausch war sauber

`7d3f1c5` läuft. Merge 15:12:22Z, Deploy-Job 15:19:57Z–15:20:35Z (**38 s**),
Container laufen seit **15:20:42.633819639Z**. Uhrzeit mit `date -u` gelesen;
15:20 UTC liegt weit vom Dokploy-Fenster 23:45–00:00 UTC.

**`/work` ist die zweite vollständige Seite dieser Site** und die erste
indizierbare, die keine Fallstudie ist.

### Der Tausch hatte kein Loch — über vier Pfade

Zeuge ab 15:13:08Z, also **6:49 vor dem Deploy-Job**, über die Aufteilung, die
H5c als Lehre hinterlassen hat — zwei Pfade `web`, zwei Pfade `api`:

```
/                    462 Anfragen   462 × 200
/work                462 Anfragen   462 × 200
/api/health          462 Anfragen   462 × 200
/api/systems         462 Anfragen   462 × 200

✓ every answer was 200
```

**1 848 Anfragen über 462 Sekunden**, 7 der 462 Sekunden ohne Stichprobe. Der
breiteste Lauf, den es bisher gab, bleibt der H4-Abnahme-Lauf mit 1 950
Anfragen; dieser ist der zweitbreiteste und der erste mit vier Pfaden **ohne**
Fund.

**Was das über #304 sagt und was nicht.** Neun Tausche, zwei mit Loch. Dieser
war sauber, und „kein Loch gesehen" ist weiter nicht „kein Loch" — bei 7
ungemessenen Sekunden von 462 ist die Aussage genau so breit wie die Messung.
Als vierte Stichprobe an #304, mit derselben Einschränkung wie die drei davor.

### 10 von 10 Behauptungen

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**, beide Images
per Digest aus `7d3f1c5`. Die neunte und zehnte über die Panel-API wie in H2b,
H3, H4, H5a, H5b und H5c — die laufenden Container tragen exakt die
veröffentlichten Digests. **Der Weg steht in `backlog.local.md`, nicht hier.**

`check-deployed.sh` kennt diesen Weg zum **siebten** Mal nicht. Der
`--panel`-Zweig bleibt die Reparatur und bleibt ungebaut.

### Die Seite geklickt, an beiden gezeichneten Breiten

```
/ · /de · /fr · /work · /de/work · /fr/work · /work/timseil-dev    alle 200
/work                    kein robots-Meta — indizierbar
sitemap.xml              9 Einträge (von 6), /work in allen drei Sprachen,
                         ohne eine Zeile Codeänderung
/api/systems             200 + 304 auf If-None-Match   s-maxage=300, swr=1800
/api/health              200 + 304 auf If-None-Match   s-maxage=60,  swr=600
```

**Geklickt, nicht nur gelesen**, an 1440 und 390, jeweils mit `waitForURL`:

```
Kopf WORK        → /work                 h1 "Selected work"
Zeile 02 →       → /work/timseil-dev     h1 "This site is the system it describes."
                   aria "Read the case study: timseil.dev"   ·  1 Ausgang in der Liste
TRAINING LOG →   → /
Kontaktsatz →    → /contact
```

Bei 390 liegt die Navigation hinter dem 44px-Knopf; die drei Ausgänge der Seite
selbst wurden dort genauso geklickt.

### Die Geometrie an allen sieben Prüfbreiten, gegen Produktion

`getBoundingClientRect` am ausgelieferten Build, `clientWidth` je Zeile
mitgemessen statt der Rückmeldung geglaubt:

```
Breite  client  h1    Kopf   Zeile  Vorschau  Zeile   Namensspalte  Einzug  Überlauf
 1440    1440   52px  grid   grid   block     1160        588         74       0
 1081    1081   52px  grid   grid   block     1001        429         74       0
 1079    1079   52px  block  grid   none       999        583         74       0
 1024    1024   52px  block  grid   none       944        528         74       0
  899     899   52px  block  flex   none       819        803          8       0
  719     719   34px  block  flex   none       639        623          8       0
  390     390   34px  block  flex   none       346        330          8       0
```

**Alle drei Schalter sitzen, wo sie sollen**, beidseitig geprüft: 1080 nimmt dem
Kopf die zweite Spalte und der Zeile die Vorschau, 900 macht aus der Zeile eine
Karte, 720 setzt die Anzeigestufe auf 34. **Überlauf null an jeder Breite.**

Der Einzug von 8px unter 900 ist die eigene Polsterung der Zeile — die
gemessene Bestätigung, dass die zentrierten Karten weg sind.

### Zum ersten Mal trägt die Work-Zeile eine echte Zahl

```
/api/systems   02 timseil.dev   live   uptime90d=100   measuredAt=2026-09-02T15:25:42.635Z
/work          UPTIME · 91 D    100.00%
```

Lokal war jede Messung `null`. Die Seite druckt, was die API antwortet — und
damit steht **#290 jetzt auf einer zweiten Fläche**: `uptime90d` trägt keine
Abdeckungszahl, und anders als die Fallstudie *kann* diese Zeile keine zeigen —
der Listen-Endpunkt sendet kein `days[]`, also gibt es hier nichts, woraus
`coverage()` eine Abdeckung rechnen könnte. 100 % über 91 Tage, bei einer Sonde,
die seit gut zehn Tagen läuft. An #290 geschrieben.

### `ops.lastDeploy.durationSec` sagt 486 s, der Job lief 38 s

Zum fünften Mal notiert, #242. Der Wert misst die Pipeline und nicht den Deploy.

## Gefunden — aus der H6a-Abnahme

- **Nach einer Navigation im Browser stehen zwei `<h1>` im Dokument, und das ist
  richtig so.** Unter Cache Components hält Next die zuletzt besuchte Route über
  `<Activity>` montiert; der Hero der Startseite steht nach dem Klick auf WORK
  weiter in demselben `<main>`. Die Vorfahrenkette gemessen: `div.hero` trägt
  `display: none`, also ist der alte Titel weder sichtbar noch im
  Accessibility-Baum. **Die Lehre ist die Zusicherung, nicht der Befund:** „genau
  eine `<h1>`" gilt nach einem frischen Laden und nach einer Navigation nur
  gefiltert auf sichtbar. `e2e/work.spec.ts` lädt frisch und ist damit richtig —
  aber wer die Zeile liest, hält sie für allgemeiner, als sie ist.
  *(02.09.2026, H6a-Abnahme)*
- **`newPage({ viewportSize })` gibt es nicht, und Playwright meldet es nicht.**
  Der erste Messlauf gegen Produktion hat für 1440 und 390 identische Zahlen
  geliefert — beide liefen im Standardfenster. Aufgefallen, weil `h1` bei 390
  52px las statt 34. Seitdem wird `clientWidth` in jeder Zeile mitgemessen; eine
  Breite, die man nicht misst, ist eine Breite, die man annimmt. Dieselbe Klasse
  wie die Fenstergrößen-Notiz aus der H5b-Abnahme. *(02.09.2026, H6a-Abnahme)*
- **Der vierte Pfad hat diesmal nichts gefunden, und er bleibt trotzdem.** Die
  Aufteilung zwei `web` / zwei `api` hat in H5c die Frage nach dem fallenden
  Container beantwortet. Ein Instrument, das einmal etwas gefunden hat und beim
  nächsten Mal schweigt, hat nicht aufgehört zu messen. *(02.09.2026,
  H6a-Abnahme)*

---

## Wo wir stehen — 02.09.2026, H6a gebaut: `/work` ist eine Seite, kein Stub mehr

**Zweig `phase/h6a-work-index`.** `/work` zeichnet Kopf, Statistikleiste,
Zählzeile, Systemliste, Legende und den Weg zum Kontakt. Der `[SOON]`-Stub aus
G3 ist gelöscht, `lib/seo/pages.ts` führt die Route als `indexable: true`, und
`app/sitemap.ts` hat sie ohne eine Zeile Änderung aufgenommen — das ist der
ganze Zweck der einen Tabelle.

**Die Filterreihen sind nicht drin.** Der Schnitt liegt an der Client-Grenze:
H6a ist die Seite und kostet das Bundle null Byte, H6b bringt `FilterChip`, die
Insel, den Leerzustand bei null Treffern und die Messung gegen #237.

### Der stärkste Fund: der Schalter, den ich geerbt hatte, war nie eine Messung

`layout.css` führt seit G1 `@media (max-width: 559px) { .work-row, .log-row }`.
`.log-row` hat H5c gemessen; `.work-row` hatte nie einen Zeichner, also hatte die
Zahl nie etwas, wogegen sie hätte falsch sein können.

Gemessen am gebauten Produktionsbuild, in der Galerie, weil das Rig keine API
hat und auf `/work` deshalb keine Zeile im Dokument steht:

```
Breite   Namensspalte
   899        403px
   719        223px
   560         64px
```

Fünf feste Spuren und vier Abstände sind **400px Rahmen bei jeder Breite**; das
Intermediate-Widths-Register nennt das Inhaltsminimum dieser Zeile mit **300**
und sagt, was es setzt („die Stack-Zeile ist die längste"). Das Kreuzen liegt
damit bei einem 780px-Viewport. **Der Schalter ist 900** — der erste der vier
darüber; 720 ließe sechzig Pixel stehen, in denen die Zeile unter ihrem eigenen
Minimum gezeichnet wird, und das ist der Zustand, den H5a für `.sys-row` in
denselben Worten abgelehnt hat. Kein fünfter Wert.

Als `016-the-breakpoint-i-inherited-was-never-a-measurement.mdx` aufgeschrieben.

### Der zweite Fund: die Startseite zeichnet auf dem Telefon zentrierte Karten

Beim Messen desselben Umbruchs mitgefallen, und es ist **kein Fund an meinem
Code**: `.sys-row` steht seit H5a auf `/` und trägt aus `home.css`
`align-items: center`. Im Raster richtet das fünf Zellen gegen eine hohe aus; im
Stapel dreht sich die Querachse und dieselbe Deklaration zentriert **jede Zeile
der Karte**.

```
390   Zeile links 22px   ·   Name links 128px
```

**Zwei Phasen unbemerkt, und der Grund ist die Lehre.** Das e2e-Rig fährt einen
Produktionsbuild **ohne API**: auf `/` rendert die Systemliste ein Ausfallpanel,
`.sys-row` steht dort also in keinem Dokument, und der Sweep über sieben Breiten
ist an einem Bauteil vorbeigelaufen, das er nie gesehen hat. In Produktion gibt
es eine API. Beide Zeilen bekommen jetzt `align-items: stretch` im Stapel, und
`gallery.work.spec.ts` prüft die Ausrichtung unter dem Schalter.

### Der dritte Fund: vier Kacheln behaupteten eine Messung, die niemand gemacht hatte

Ohne API las die Statistikleiste `00 SYSTEMS · 00 LIVE · 00 IN BUILD ·
00 QUEUED`, während die Zählzeile darunter `— NO DATA` las. Zwei Behauptungen
über dieselbe Antwort, und die Kacheln waren die, die logen: `00` heißt „die API
hat geantwortet und es gibt keine". Beim ersten Öffnen der gebauten Seite
gesehen. `listed()` ist jetzt die eine Wache, die beide lesen.

**Und die Absenz ist eine Kachel, nicht vier.** Vier Wiederholungen von
`— NO DATA` sind vier Aussagen für eine Tatsache — und passen nicht: der
Platzhalter ist 130px umbruchfreies Mono, ein Viertel einer 346px-Spalte ist 76.
Bei 390 hat das Dokument 49px über die Fensterbreite hinausgeragt.

### Der vierte Fund: die Galerie hatte wieder eine kürzere Kaskade als die Seite

`app/dev/layout.tsx` führt die Stylesheets der Site selbst. `work.css` fehlte,
also war `.work-row` dort `display: list-item` statt `grid`: keine Vorschau,
keine wachsende Namensspalte, und jede Zahl, die ich dort genommen hätte, wäre
eine Zahl über eine Seite gewesen, die es nicht gibt. **Genau der Vorfall aus
`012-the-preview-had-a-shorter-cascade-than-the-page.mdx`**, ein zweites Mal, in
derselben Datei, mit derselben Regel darüber.

### #289 geschlossen, und drei Prüfungen sind dafür rot geworden

`in_build` hat ein Wort: `IN BUILD`, mit QUEUEDs Ton und QUEUEDs Strich. Beide
Zustände sind unmessbar — der Contract garantiert `null` in jedem Metrikfeld für
alles, was nicht `live` ist — also lässt `DOT_ANSWER` beiden genau eine Füllung,
und das Wort ist, was sie trennt. Ein fünfter Ton hätte Töne und Zustände auf
eins zu eins zugetrieben, was `words.test.ts` seit G6 verweigert. ADR 0063.

Die drei, die rot gingen, waren alle drei dafür geschrieben:

| Prüfung | Was sie sagte |
|---|---|
| `registry.test.ts` | „if a ninth key is ever added, this is what says so" |
| `systems.test.ts` | `in_build` liest `— NO DATA` und erfindet nichts |
| `gallery.systems.spec.ts` | die Zustandsspalte der dritten Fixture-Zeile |

**Das Blatt malt BUILD in `#B9C6D4`** — das ist `--ink-3`, eine *Text*-Farbe, im
Blatt wie ein Signal benutzt. Notiert, nicht befolgt (ADR 0055).

### #314 entschieden, statt weitergereicht

ADR 0002 und `docs/design/README.md` schreiben `systemId`, die fünfzehn Dateien
schrieben `system`. **`docs/design/` ist read-only**, also konnte von den drei
Namen genau einer umziehen: der Bestand. Fünfzehn Frontmatter-Schlüssel
umbenannt, und `lib/content/posts.ts` liest den Schlüssel jetzt — was die
Bedingung des Issues war („und etwas liest ihn").

**#192 bekommt einen Nachtrag:** H9 erbt damit *zwei* Leser dieses vorläufigen
Schemas statt einem. Steht im Kopf von `posts.ts`, damit die Phase, die das
Schema ändert, weiß, wo sie suchen muss.

### Die Betriebszahl: zwei von drei werden nicht gebaut

Die Blattnotiz bestellt „Uptime bei LIVE, letzter Commit bei BUILD, Spec-Zustand
bei QUEUED". **Commit und Spec-Zustand gibt es im Contract nicht** — und das
Blatt widerspricht sich selbst: beide gezeichneten Nicht-LIVE-Zeilen tragen
`— NO DATA`. Gebaut ist: `live` bekommt `UPTIME · 91 D`, alles andere bekommt
**keine Zelle** statt eines Gedankenstrichs (ADR 0055s Schnitt, zum dritten Mal).

Die 91 ist **nicht** `OPS_WINDOW_CASE`. Die ist das Fenster, das diese Site vom
Detail-Endpunkt *anfordert*; `/api/systems` nimmt keinen Parameter, also ist die
91 hier eine Eigenschaft des Feldes, festgelegt in dessen eigener Beschreibung.
Gleich aus Übereinstimmung, nicht aus Identität.

### Lokal gemessen

```
make check   grün
npm test     533   (von 474)
e2e          1134 grün, 3 übersprungen, 0 rot   (von 931, H5cs Stand)
Orakel       25 Messungen /work, 9 abweichend — 13 davon mit `on: /dev/components`
```

**Der Galerie-Anteil des Orakels ist der höchste der drei Seiten**, und das ist
eine Tatsache über die Seite: `/work` listet, was ein Endpunkt antwortet, und im
Rig gibt es keinen. H5cs dreizehn Ergänzungen trugen keinen einzigen, weil
SYS.04 Dateien aus dem Repository liest.

Port 3100 war vor jedem Lauf frei — die H5c-Lehre. Der Handstart lief auf 3200.

### Was diese Phase nicht behauptet

**Gegen Produktion ist nichts davon gemessen.** Alle Zahlen stammen vom lokalen
Produktionsbuild. Zeuge, Abnahme und `check-deployed` kommen nach dem Merge.

**Die Seite ist nicht im Container geprüft.** H5c hat das getan und einen Grund
dafür gehabt (ein Verzeichnis, das nur gelesen wird); diese Phase fügt keinen
neuen Lesepfad hinzu — `postsOrNull` liest dasselbe Verzeichnis wie SYS.04 — und
der Container-Lauf gehört damit in die Abnahme statt hierher.

## Gefunden — aus H6a

- **Ein Wert in einem Stylesheet ist keine Messung, nur weil er in einem
  Stylesheet steht.** Die 560 für `.work-row` stand seit G1 in der Datei, deren
  ganzer Zweck es ist, erfundene Bauteilwerte zu verhindern. Sie war trotzdem
  geraten, weil es zur Zeit des Ratens nichts zu raten gab. Das Anzeichen war
  nicht, dass sie falsch aussah — es war, dass nie etwas darunter gerendert hat.
  *(02.09.2026, H6a)*
- **Ein Sweep über sieben Breiten kann an einem Bauteil vorbeilaufen, das er nie
  sieht.** `.sys-row` steht im Rig in keinem Dokument, weil es dort keine API
  gibt; die zentrierten Karten bei 390 sind zwei Phasen lang durch einen grünen
  Lauf gegangen. Wo ein Bauteil nur in der Galerie existiert, muss die
  Geometrie auch dort geprüft werden — nicht nur der Text. *(02.09.2026, H6a)*
- **`app/dev/layout.tsx` ist zum zweiten Mal die Datei, die eine Kaskade
  verkürzt hat.** Die Regel steht seit H4 im Kopf derselben Datei. Sie zu lesen
  hätte gereicht; gefunden hat es die Messung. *(02.09.2026, H6a)*
- **Das Blatt bestellt in einer Notiz drei Zahlen und zeichnet zwei davon als
  `— NO DATA`.** Wo Notiz und Zeichnung auseinandergehen, ist die Zeichnung die
  Messung. *(02.09.2026, H6a)*
- **Die Stack-Chips des Blatts hätten zu drei toten Bedienelementen geführt.**
  `TYPESCRIPT` steht in keinem der beiden Stacks, `POSTGRES` heißt
  `PostgreSQL 18.6`. Abgeleitet statt abgeschrieben — mit einer Zusicherung, dass
  kein Chip ins Leere trifft. Gilt für H6b. *(02.09.2026, H6a)*
- **Bei zwei Systemen wählt jeder Stack-Chip eine Zeile aus, statt zu filtern.**
  Gemessen, nicht behoben: der Bauplan streicht nur den `source`-Filter, und die
  Form ist bei zehn Systemen richtig. Notiert, damit die Zahl nicht als Erfolg
  gelesen wird. *(02.09.2026, H6a)*

## Verschoben aus H6a

- **`FilterChip`, die Insel und der 0-Treffer-Leerzustand → H6b.** Mit der
  Bundle-Messung gegen #237: 6 725 B für sechs Bauteile, und dies ist das erste
  Client-Bauteil der Stufe H.
- **Zähler und Leerzustand fehlen im 390er-Artboard → H6b entwirft sie.** Beide
  erklären, warum eine Liste kurz ist, und beide kosten eine Zeile.
- **Kein JSON-LD auf `/work` → offen.** `/` trägt `Person` und `WebSite`, weil
  die sechs Stubs `noindex` waren. `/work` ist die erste indizierbare Seite, die
  keine Fallstudie ist; ein `CollectionPage`/`ItemList` wäre die naheliegende
  Form. Nicht gebaut und nicht begründet abgelehnt — also offen.
- **`/work` bekommt kein `lastModified` in der Sitemap → so entschieden.** Es
  gibt keine Inhaltsquelle dafür, und `new Date()` wäre eine erfundene Zahl. Der
  Kopf von `sitemap.ts` sagt das bereits.
- **Der `[PREVIEW]`-Rahmen bekommt seinen Inhalt in K2 → so gebaut.** Als Fläche
  gezeichnet, nicht als Bild (ADR 0058), damit der 1080er-Schalter einen
  Zeichner hat. K2 tauscht den Inhalt, nicht die Spalte.

---

## Wo wir stehen — 02.09.2026, H5c abgenommen: 10 von 10, und der Tausch hatte ein Loch

`34196ae` / `v0.23.0` läuft. Merge 08:40:01Z, Deploy-Job 08:46:35Z–08:47:01Z
(26 s), neuer API-Prozess **08:47:13.505Z**. Uhrzeit mit `date -u` gelesen;
08:47 UTC liegt weit vom Dokploy-Fenster 23:45–00:00 UTC.

**Damit ist H5 fertig — und die Startseite ist die erste vollständige Seite
dieser Site.** Vier Marker, vier gefüllte Abschnitte, ein Fuß, kein `[SOON]` mehr
in einer Sektion.

### Der Tausch hatte ein Loch, und es ist das erste seit H3

Zeuge ab 08:41:23Z, also **5:12 vor dem Deploy-Job**, über vier Pfade:

```
/                    372 Anfragen   371 × 200   1 × 503
/work/timseil-dev    372 Anfragen   371 × 200   1 × 503
/api/health          372 Anfragen   372 × 200
/api/contributions   372 Anfragen   372 × 200

✗ dieser Lauf zeigt keinen sauberen Tausch
```

1 488 Anfragen über 372 Sekunden, 4 der 372 Sekunden ohne Stichprobe.

**Der vierte Pfad war der Grund, ihn aufzunehmen, und der dritte hat die Frage
beantwortet, die seit H3 offen war.** Die zwei Pfade, die gefallen sind, werden
beide von `web` bedient; die zwei, die gehalten haben, beide von `api`. Der
H3-Fund war „der `web`-Tausch und nichts sonst" — geschlossen aus einer
Zeitangabe, mit einem Pfad und einem Health-Check. Hier fällt die Trennung
**innerhalb eines Laufes** genau auf die Container-Grenze.

Drei Dinge, die zwei Pfade nicht hätten sagen können:

1. **Es ist `web`.** Gemessen, nicht erschlossen.
2. **Beide Web-Pfade fielen in derselben Sekunde.** Nicht eine Anfrage
   irgendwo, sondern ein *Moment* ohne bereites Backend, gleichzeitig auf zwei
   Routen. Das ist eine Eigenschaft des Backends, nicht einer Route.
3. **Es war eine 503, das H3-Loch war „keine Verbindung".** Ein Unterschied mit
   Folgen: eine 503 heißt, Traefik war da und hatte nichts Gesundes; eine
   abgewiesene Verbindung heißt, es lauschte nichts. Sind beide dieselbe Ursache,
   hat der Proxy sie zweimal verschieden behandelt — sind sie es nicht, sind es
   zwei Fehler.

**Die zwei Container tauschen unabhängig, mit Abstand.** `/api/health` meldet den
neuen API-Prozess um 08:47:13.505Z und hat nie geblinzelt; die Web-503 liegen
rund zwanzig Sekunden später.

Als dritte Stichprobe an **#304** geschrieben, mit der Tabelle aller Läufe. Acht
Tausche, zwei mit Loch, und die zwei sehen einander nicht ähnlich.

**Was diese Abnahme deshalb nicht behauptet:** dass der Tausch sauber war. Er war
es nicht, es ist aufgeschrieben, und die Ursache ist weiter unbekannt — zwei
Stichproben können eine Wettlaufsituation im Proxy nicht von einer im Tausch
unterscheiden, und drei auch nicht.

### 10 von 10 Behauptungen

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**, beide Images
per Digest aus `34196ae`. Die neunte und zehnte über die Panel-API wie in H2b,
H3, H4, H5a und H5b — die laufenden Container tragen exakt die veröffentlichten
Digests. **Der Weg steht in `backlog.local.md`, nicht hier.**

`check-deployed.sh` kennt diesen Weg zum **sechsten** Mal nicht. Der
`--panel`-Zweig bleibt die Reparatur und bleibt ungebaut.

### Die Seite geklickt, an beiden gezeichneten Breiten

```
/ · /de · /fr             200   SYS.01 SYS.02 SYS.03 SYS.04, aufsteigend, alle drei
/work/timseil-dev         200
/api/contributions        200   + 304 auf If-None-Match   s-maxage=3600, swr=7200
/api/systems/…?window=30  200   + 304 auf If-None-Match   s-maxage=300,  swr=1800

1440   Zeile 1160 = 110 + 1008, grid   ·  Bio 560px  ·  Überlauf 0
 390   Zeile  346, gestapelt (flex)    ·  Bio 346px  ·  Überlauf 0
beide  3 Zeilen · Daten absteigend 2026-09-02 · 2026-09-01 · 2026-09-01
       LATEST 03 · SOURCE: content/posts
       CASE STUDY →  (ohne die 02, die aus /api/systems käme)
       0 Links in den Zeilen · 1 Link in der Sektion · 3 Bedienelemente in main
       kein [PORTRAIT] · 0 Bilder in main · 0 × [SOON] in einer Sektion
```

**Geklickt, nicht nur gelesen:** der Kopf-Link landet an **beiden** Breiten auf
`/work/timseil-dev` mit der Überschrift „This site is the system it describes.",
und `ABOUT →` auf `/about`. Beide mit `waitForURL` statt `networkidle` — die
H5b-Abnahme-Lehre.

**Und der Tiebreak steht gegen Produktion.** Die drei Daten sind `2026-09-02`,
`2026-09-01`, `2026-09-01`: der Beitrag dieser Phase steht oben, und darunter
stehen zwei Beiträge desselben Tages in der Reihenfolge ihrer Nummern. Das ist
der Beleg für die Sache, für die es in diesem Rig keinen Test geben kann — die
Sortierung allein nach Datum hätte diese beiden vertauschen dürfen.

### `ops.lastDeploy.durationSec` sagt 414 s, der Job lief 26 s

Zum vierten Mal notiert, #242. Der Wert misst die Pipeline und nicht den Deploy.

## Gefunden — aus der H5c-Abnahme

- **Der `web`-Container ist der, der fällt — jetzt gemessen statt erschlossen.**
  Oben beschrieben, an #304 geschrieben. Die Lehre für die nächste Abnahme: vier
  Pfade behalten, zwei davon `web` und zwei `api`, denn genau diese Aufteilung
  hat die Frage beantwortet. *(02.09.2026, H5c-Abnahme)*
- **Eine 503 und eine abgewiesene Verbindung sind nicht dasselbe Loch.** Der
  H3-Fund und dieser sehen in der Zusammenfassung gleich aus („ein Loch") und
  sind es auf der Leitung nicht. Eine Tabelle, die nur „Löcher" zählt, verliert
  genau die Unterscheidung, die die Ursache eingrenzt. *(02.09.2026,
  H5c-Abnahme)*
- **Die Datums-Spalte ist bei 390 nicht 70px breit, sondern 60.** Lokal 70,
  gegen Produktion 60 — die Spalte ist unterhalb von 560 ein Flex-Kind und damit
  inhaltsbreit, also ist keine der beiden Zahlen zugesichert. Notiert, weil eine
  Messung, die zweimal verschieden ausfällt, keine Regression ist, sondern eine
  Zahl ohne Regel dahinter. *(02.09.2026, H5c-Abnahme)*

---

## Wo wir stehen — 02.09.2026, H5c gebaut: die Startseite ist vollständig

**Branch `phase/h5c-homepage-log-and-footer`, nicht gepusht.** `/` zeichnet
`SYS.04 LOG` — die drei neuesten Beiträge aus `web/content/posts/`, mit Datum,
Titel und Deck — und darunter den Fuß-Block mit Bio und `ABOUT →`. Vier Marker,
vier gefüllte Abschnitte, keine Schale mehr.

**Der erste Commit des Branches ist `44ae7f4`**, der Nachtrag zur H5b-Abnahme.
Er fährt mit, wie der H4-Nachtrag mit `fb3330b` mitgefahren ist; ein dritter
Doku-PR hätte einen dritten Container-Tausch für zwei Absätze gekostet.

### Keine API-Arbeit, und diesmal auch keine, die es hätte geben können

`contract/openapi.yaml` führt 13 Operationen, alle implementiert. **Ein
Posts-Endpunkt ist keine Lücke, sondern ADR 0002s Entscheidung:** die Beiträge
sind MDX im Repository. Der Log liest sie von dort — vierzehn Dateien, drei von
sechs Frontmatter-Schlüsseln, kein `gray-matter`, keine neue Abhängigkeit.
**#192 bleibt unberührt:** H5c liest das Schema, H9 entscheidet es.

### Der stärkste Fund: ein grüner Lauf gegen einen Server, den ich selbst gestartet hatte

**`npx playwright test` meldete 633 bestanden, 0 rot — und hatte einen Build
geprüft, den es nie gebaut hat.** `playwright.config.ts` baut und startet seinen
eigenen Server auf Port **3100** und setzt dabei `DEV_GALLERY=1`; es setzt
außerdem `reuseExistingServer: !CI`. Eine Stunde vorher hatte ich von Hand einen
Produktionsserver auf 3100 gestartet, um mir die Seite anzusehen. Jeder Lauf
danach hat meinen benutzt.

Damit war `/dev/components` ein 404, und **rund ein Viertel dieser Suite misst
dort** statt auf den echten Seiten — die Bauteile der API-Abschnitte existieren
im Rig nur in der Galerie. Diese Specs sind nicht rot geworden, sie sind gar
nicht gelaufen.

```
mit meinem Server    633 bestanden, 3 übersprungen, 0 rot   8,1 min
Port frei            931 bestanden, 3 übersprungen, 0 rot   4,1 min
                     ---
                     298 Zusicherungen, die nie liefen
```

**Aufgefallen ist es an einer Zahl im Notizblock, die zwei Phasen alt war.** Der
letzte notierte e2e-Stand ist H5as `765`; H5b hat `make check`, `npm test` und
das Orakel aufgeschrieben und diesen einen vergessen. 633 sah nach zu wenig aus,
und das war der ganze Alarm. Aufgeschrieben als
`015-the-run-was-green-and-it-reused-my-own-server.mdx`.

**Keine neue Prüfregel dafür.** Der Auslöser ist ein Port, den ich ohne
Nachdenken getippt habe, und eine Regel, die einen fremden Server abweist, wäre
ein Werkzeug gegen genau einen Vorfall. Was bleibt, ist die Zahl im Notizblock —
diesmal absichtlich statt aus Versehen.

### Der zweite Fund: die Reparatur, die nichts repariert — beide Wege gemessen

`lib/content/posts.ts` liest ein Verzeichnis mit `readdirSync`/`readFileSync`,
und **`output: "standalone"` kopiert, was der Modulgraph erreicht.** Ein
`readFileSync` ist kein Import, also bekam `next.config.ts` einen
`outputFileTracingIncludes`-Eintrag — und der Kommentar darüber behauptete, das
sei diesmal die Reparatur und nicht bloß eine Deklaration.

**Ohne den Eintrag gebaut liegen alle vierzehn Dateien trotzdem im Baum** — und
nur dieses Verzeichnis: `content/case-studies` und `content/generated` fehlen
dort, weil sie importiert und damit gebündelt statt kopiert werden. Der Tracer
folgt also dem *Lesen*. Das ist etwas, das dieser Bundler tut, und nichts, das
diesem Repository zugesichert ist — die Zeile bleibt deshalb, mit dem ehrlichen
Kommentar statt dem falschen. **Dieselbe Bewegung, die G4 für `tokens.css`
schon gemacht hat**, und ich habe sie beim Schreiben nicht wiedererkannt,
sondern erst beim Messen.

### Der dritte Fund: das Datum ist keine totale Ordnung

**Vier der vierzehn Beiträge tragen `published: 2026-09-01`.** Eine Sortierung
allein nach dem Datum überlässt die Reihenfolge der drei gezeigten Zeilen dem,
was `readdirSync` zurückgibt: zwei Builds, zwei Seiten, keine Änderung dazwischen.
Der Tiebreak ist der Slug, dessen drei Ziffern sagen, was nach was geschrieben
wurde. Gefunden beim Ansehen der Daten, nicht beim Lesen des Schemas.

### Der vierte Fund: zwei Tests wären grün geworden, weil nichts mehr da ist

`sections.test.ts` lief über die Schalen: jede muss eine Begründung haben, jede
muss eine spätere Phase nennen. **Mit SYS.04 gefüllt gibt es keine Schale mehr**,
beide Schleifen laufen null Mal und beide melden grün — dieselbe Form wie
`010-two-tests-were-green-because-nothing-was-there.mdx`, nur aus der anderen
Richtung: nicht „noch nichts da", sondern „nichts mehr da". Ersetzt durch die
Tatsache, die sie bewacht haben: *keine Sektion ist mehr eine Schale.* Kommt eine
zurück, geht die Zeile rot und die beiden Zusicherungen stehen im Kommentar
darüber.

### Vier Entscheidungen, und drei davon weichen vom Blatt ab

| Frage | Gebaut | Grund |
|---|---|---|
| Zeile verlinkt? | **nein**, kein `→`, kein Hover, kein Tab-Stop | `/blog/<slug>` ist bis H9 ein 404. Invariante 5, wie `IncidentLog` und `feed.ts` |
| `SYSTEM 02 · CASE STUDY →` | **`CASE STUDY →`** | Die `02` kommt aus `/api/systems`, das dieser Abschnitt nicht liest |
| `LATEST 03 · PLACEHOLDER TOPICS` | **`LATEST 03 · SOURCE: content/posts`** | Die 03 ist gezählt; „PLACEHOLDER TOPICS" ist eine Notiz an den Entwickler und würde ausgeliefert |
| `[PORTRAIT]` 92×92 | **entfällt** | ADR 0055 §3, Bilder sind K2 |

Alles in ADR 0062.

### Der Kopf bei 390: gewickelt, nicht gequetscht und nicht gekürzt

**Gemessen wie gebaut war `CASE STUDY →` auf 58px zusammengedrückt und brach
über zwei Zeilen, mitten durch die Unterstreichung.** Das Blatt löst das, indem
es `LATEST 03 · SOURCE` auf dem Telefon **weglässt** — eine zweite, kürzere
Wortfassung für eine Breite, also #293, das diese Seite jetzt dreimal abgelehnt
hat. Eine Deklaration (`flex-wrap: wrap`) gibt beiden rechten Teilen eine eigene
Zeile in eigener Größe: nachgemessen 73×10 und 201×9, keiner umgebrochen, der
Kopf 51px statt 35. Nichts weggelassen, nichts umgeschrieben.

### Die Zeile selbst, an allen sieben Prüfbreiten gemessen

`getBoundingClientRect` am gebauten Produktionsbuild, nicht am Stylesheet
gelesen — die H5b-Lehre:

```
        Spalte    Zeile   Datum   Text     Form   Überlauf
1440      1160     1160     110    1008     grid      0
1081      1001     1001     110     849     grid      0
1079       999      999     110     847     grid      0
1024       944      944     110     792     grid      0
 899       819      819     110     667     grid      0
 719       639      639     110     487     grid      0
 390       346      346      70     346     flex      0
```

**Die vierte Sweep-Kante ist damit zum ersten Mal sichtbar.** `layout.css`
deklariert den 560er-Schalter seit G1 für `.work-row`, `.sys-row` und
`.log-row`; H3 sagte, er werde mit H5 auftauchen, H5a fand die Begründung falsch
(`.sys-row` löst bei 1080 auf, und im Rig gibt es ohnehin keine Zeilen ohne API).
`.log-row` ist die einzige Zeile dieser Seite, die keine API braucht — also steht
sie in jedem Lauf da, und `HOME_SWITCHES` hat jetzt vier Einträge.

### Lokal gemessen

```
make check   grün
npm test     474   (von 449)
e2e          931 grün, 3 übersprungen, 0 rot   (von 765, H5as Stand)
Orakel       66 Messungen Startseite (von 53), 18 abweichend — die dreizehn
             neuen tragen als erste seit H3 KEIN `on: '/dev/components'`
Bundle       143 580 B über 7 Dateien — Byte für Byte wie nach H3, H4, H5a, H5b
```

**Das Byte ist zum vierten Mal der Punkt.** Kein `'use client'` unter
`components/home/`, und `make bundle-size` läuft auf dieser Maschine weiter nicht
(`rm -rf .next` gegen root-eigenes `.next/dev`) — von Hand aus derselben Liste
gezählt, wie in H3, H4 und H5a. Das Skript stirbt davor ohnehin an #301.

### Im Container geprüft, nicht nur im Build

Der Fund, den diese Phase **nicht** hatte, ist der, gegen den sie gebaut wurde:
ein Image ohne seinen eigenen Inhalt wäre nur dort sichtbar. Also nachgesehen —
`docker build` aus `web/Dockerfile`, Container gestartet, `/` gelesen:

```
/app/content/posts        14 Dateien
/                         LATEST 03 · SOURCE: content/posts
                          3 Zeilen, 014 · 013 · 012
```

**Vierzehn und nicht fünfzehn, und das ist das Datum der Messung.** Der
Container-Lauf liegt vor dem Schreiben von `015`; der Beitrag dieser Phase ist
danach dazugekommen. Nachgezählt statt fortgeschrieben — die gebaute Seite zeigt
seitdem `015 · 014 · 013`, und das ist die lokale Messung, nicht die im Image.

### Was diese Phase nicht behauptet

**Gegen Produktion ist nichts davon gemessen.** Alle Zahlen oben stammen vom
lokalen Produktionsbuild und aus einem lokal gebauten Image. Der Zeuge, die
Abnahme und `check-deployed` kommen nach dem Merge.

## Gefunden — aus H5c

- **`reuseExistingServer` plus ein Default-Port macht jeden lokalen e2e-Lauf zu
  einer Wette darauf, was gerade auf 3100 lauscht.** Oben beschrieben. Kein
  Werkzeug dagegen, aber der e2e-Stand steht ab jetzt neben `npm test` und dem
  Bundle im Notizblock. *(02.09.2026, H5c)*
- **`declarationsOn` in `gen-sheet-oracle.mjs` liest nur das ERSTE
  `style`-Attribut einer Zeile.** Das Blatt setzt Titel und Deck der Log-Zeile in
  zwei Spans auf **eine** Zeile (242), also ist das Deck bei 1440 nicht
  zitierbar. Umgangen (bei 390 zitiert, wo jeder Teil seine eigene Zeile hat),
  nicht repariert: einen Extraktor für einen Eintrag zu ändern wäre eine neue
  Regel ohne Vorfall. *(02.09.2026, H5c)*
- **Die Rundungstabelle des `Foundations`-Blatts und die gelieferte Regel sagen
  Verschiedenes.** Das Blatt rundet `11.5 → 12`; `half-pixel` im Orakel sagt
  „every mono size rounds DOWN to the nearest step", also `11.5 → 11`. Gebaut ist
  die gelieferte Regel — ADR 0055: widersprechen sich Blatt und ausgeliefertes
  Stylesheet, hat das Stylesheet recht. Notiert, weil H6 und H9 dieselbe Tabelle
  lesen werden. *(02.09.2026, H5c)*
- **`lib/log.ts` und ein geplantes `lib/home/log.ts` hätten denselben
  Basisnamen getragen.** Umbenannt zu `lib/home/posts.ts`, bevor es entstand —
  dieselbe Paarung wie `lib/api/systems.ts` / `lib/home/systems.ts`.
  *(02.09.2026, H5c)*
- **ADR 0002 schreibt den Frontmatter-Schlüssel `systemId`, die fünfzehn Dateien
  schreiben `system`.** Auch `docs/design/README.md` schreibt `post.systemId`.
  Eine Abweichung zwischen Entscheidung und Bestand, die H9 sonst erbt. H5c liest
  den Schlüssel nicht und hat sie deshalb nur gefunden, nicht entschieden.
  *(02.09.2026, H5c)*
- **Der Kommentar in `api/migrations/00004_operations.sql` verspricht einen
  CI-Job, den es nicht gibt** — „checking that the file exists is a CI job (stage
  E)". `#32` ist offen und ist genau dieser Job. Der Slug-Constraint ist jetzt
  ein zweites Mal abgeschrieben, in `lib/content/posts.ts`, damit der Leser keine
  Datei annimmt, die kein Vorfall zitieren könnte. *(02.09.2026, H5c)*

## Verschoben aus H5c

- **`LogRow` bekommt keinen Registry-Eintrag → bewusst so.**
  `lib/gallery/registry.ts` ist die Abschrift des Handoff-Inventars, dessen
  sechzehn Namen für den Blog `PostCard` führen; ein `origin` für „von uns
  erfunden, nicht im Blatt" gibt es nicht, und einen anzulegen wäre eine
  Änderung an der Bedeutung der Liste. Die drei Zustände, die `/` nicht zeigen
  kann, stehen trotzdem in der Galerie — ohne Zeile in der Registry.
  *(02.09.2026, H5c)*
- **`.work-row` hat weiter eine 560er-Regel ohne Zeichner → offen bis H6.**
  `.log-row` hat ihre jetzt gemessen; die andere Hälfte derselben Regel wartet
  weiter. *(02.09.2026, H5c)*
- **Der Fuß-Block hat keine zweite Spalte → wartet auf K2.** Ohne Porträt ist
  `.bio` einspaltig; ob daraus wieder das gezeichnete Paar wird, entscheidet die
  Phase, die ein Bild hat. *(02.09.2026, H5c)*
- **`homeSys04Empty` ist nur in der Galerie erreichbar → so gebaut.** Ein
  Repository mit null Beiträgen ist der Zustand, in dem dieser Log angefangen
  hat; der Satz ist für den Tag geschrieben, an dem er wieder eintritt.
  *(02.09.2026, H5c)*

---

## Wo wir stehen — 01.09.2026, H5b abgenommen: 10 von 10, gegen Produktion

`f05ad28` / `v0.22.0` läuft. Merge 21:35:55Z, Deploy-Job 21:42:09Z–21:42:37Z
(28 s), neuer Prozess **21:42:48.535Z**. Uhrzeit mit `date -u` gelesen; 21:42 UTC
liegt weit vom Dokploy-Fenster 23:45–00:00 UTC.

**H5 ist damit zu zwei Dritteln fertig, nicht fertig.** `SYS.04` steht weiter als
`[SOON]` auf der Seite — H5c.

### Der Tausch hatte kein Loch

Zeuge ab 21:36:42Z, also **5:27 vor dem Deploy-Job**, über drei Pfade:

```
/                   384 Anfragen   384 × 200
/api/health         384 Anfragen   384 × 200
/work/timseil-dev   384 Anfragen   384 × 200

✓ every answer was 200
```

1 152 Anfragen über 384 Sekunden, **5 der 384 Sekunden ohne Stichprobe**. Der
Tausch um 21:42:48 liegt im Fenster. Die Einschränkung bleibt die aus H3, H4 und
H5a: „kein Loch gesehen" ist nicht „kein Loch" — der breiteste Lauf, den es
gibt, ist weiter der H4-Abnahme-Lauf mit 1 950 Anfragen.

### 10 von 10 Behauptungen

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**, beide Images
per Digest aus `f05ad28`. Die neunte und zehnte über die Panel-API wie in H2b,
H3, H4 und H5a — die laufenden Container tragen exakt die veröffentlichten
Digests. **Der Weg steht in `backlog.local.md`, nicht hier.**

`check-deployed.sh` kennt diesen Weg zum **fünften** Mal nicht. Der
`--panel`-Zweig bleibt die Reparatur und bleibt ungebaut.

### Die Seite geklickt, an beiden gezeichneten Breiten

```
/ · /de · /fr             200   SYS.01 SYS.02 SYS.03 SYS.04, aufsteigend, alle drei
/work/timseil-dev         200
/api/contributions        200   + 304 auf If-None-Match
/api/systems/…?window=30  200   + 304 auf If-None-Match

1440   Graph 951px · Zelle 15,0 · Streifen 1 Reihe  · Überlauf 0
 390   Graph 346px · Zelle  5,5 · Streifen 2 Reihen · Überlauf 0
beide  53 Spalten · 7 Reihen · 367 Zellen · alle fünf Stufen l0–l4 gezeichnet
       30 Streifenzellen · nodata 20 · ok 10 · 0 Vorfälle
       0 Bedienelemente in der ganzen Sektion — reine Anzeige, wie das Blatt sagt
       role="img" mit einem Namen statt 367 · ein [SOON] übrig (SYS.04)
       genau eine .trn, eine .sys, eine .upl — der Tausch ist sauber
```

**Geklickt, nicht nur gelesen:** der Pfeil aus SYS.02 landet an **beiden**
Breiten auf `/work/timseil-dev`, Überschrift „This site is the system it
describes.".

**Und der Cache-Schlüssel steht jetzt gegen Produktion:** dieselbe Sitzung zeigt
`30` Zellen auf `/` und `91` auf der Fallstudie („OPERATION · 91 days (13 weeks)
· ONE CELL IS ONE DAY"). Das ist der Beleg für die Sache, für die es in diesem
Rig keinen Test geben kann.

Die beiden `cacheLife`-Profile sind zum ersten Mal gegen Produktion bestätigt
statt gegen das Dokument: `s-maxage=3600, stale-while-revalidate=7200` am
Kalender, `300/1800` am Streifen — genau die Zahlen, die `next.config.ts` von
Hand aus dem Contract abgelesen hat.

### Nachtrag — der Deploy des Abnahme-PRs selbst

**Der Abschnitt oben beschreibt den Tausch von `f05ad28`. Der Merge der Abnahme
(`d76c8cd`, #312) hat dann die breitere Messung geliefert**, und weil sie
dieselbe Behauptung besser stützt, steht sie hier statt in einem dritten
Doku-PR, der einen dritten Container-Tausch gekostet hätte. Das ist die
Entscheidung, die die H4-Abnahme schon einmal getroffen hat.

```
Merge          22:11:51Z
Deploy         22:17:06Z → 22:17:34Z   28 s
neuer Prozess  22:17:48.419Z           v0.22.0-1-gd76c8cd
Zeuge ab       22:12:47Z, VIER Pfade

/                    316 Anfragen   316 × 200
/api/health          316 Anfragen   316 × 200
/work/timseil-dev    316 Anfragen   316 × 200
/api/contributions   316 Anfragen   316 × 200

✓ every answer was 200
```

**1 264 Anfragen, sieben der 317 Sekunden ohne Stichprobe.** Der vierte Pfad ist
neu und der Grund, ihn aufzunehmen, ist diese Phase: `/api/contributions` ist
der Endpunkt, den H5b angeschlossen hat, und er hat seinen ersten
Container-Tausch ohne eine Antwort überstanden, die keine 200 war.

Die zehnte Behauptung ein zweites Mal gestellt, gegen `d76c8cd`; der Weg steht
in `backlog.local.md`.

**Zum Vergleich der bisherigen Läufe**, weil die Breite die einzige Eigenschaft
ist, die diese Messung besser oder schlechter macht:

| Lauf | Anfragen | Fenster | Pfade | Löcher |
|---|---|---|---|---|
| H3 | 269 | 269 s | 1 | **eines** |
| H4-Bau | 180 | 60 s | 2 | keins |
| H4-Abnahme | 1 950 | 650 s | 3 | keins |
| H5a | 999 | 333 s | 3 | keins |
| H5b-Bau | 1 152 | 384 s | 3 | keins |
| H5b-Abnahme | 1 264 | 317 s | **4** | keins |

Der H3-Lauf ist der einzige, der je eines gefunden hat, und er ist der
schmalste. Das ist kein Widerspruch, sondern die Erinnerung daran, warum „kein
Loch gesehen" nicht „kein Loch" heißt.

### Der Fund der Abnahme: mein Messgerät hat einen Defekt gemeldet, den es selbst hatte

Mein erster Klick-Lauf meldete **„der Pfeil landet auf `/`"**. Er tut es nicht.
Das Skript las `page.url()` und die Überschrift, bevor die Navigation
abgeschlossen war — `waitForLoadState("networkidle")` kam zurück, während die
Seite noch die alte war. Nachgemessen mit `waitForURL` gegen das Ziel: korrekt,
an beiden Breiten.

**Das ist die dritte Abnahme in Folge, in der das Werkzeug der Verdächtige war,
und jedes Mal eine Ebene tiefer.** H4: der Browser führte die `$RC`-Skripte
nicht aus. H5a: `curl -I` fragte mit HEAD, wo der Besucher GET schickt. Hier:
die Messung stand vor dem Ereignis, das sie messen sollte.

Der gemeinsame Nenner ist keiner über Browser oder Methoden, sondern über
**Reihenfolge**: eine Messung ist erst dann eine, wenn feststeht, dass sie nach
dem steht, was sie behauptet zu sehen. Der Zeuge oben hat genau diese Eigenschaft
eingebaut — er hört auf einen `sha` und einen neuen Prozess, nicht auf eine Uhr.
Mein Klick-Lauf hatte sie nicht.

**Beinahe hätte ich es als Fund der Seite aufgeschrieben.** Das ist der teure
Teil: ein Defekt im Messgerät, der als Defekt im Gemessenen notiert wird,
kostet die nächste Session eine Suche an einer Stelle, an der nichts ist.

### `ops.lastDeploy.durationSec` sagt 394 s, der Job lief 28 s

#242, **siebte Sichtung**. Die Reihe ist jetzt 284/22 · 309/31 · 669/31 ·
342/31 · 394/28. Das Issue trägt „decide with H2", und H2 ist seit vier Phasen
abgenommen.

### Der Konflikt, der angekündigt war

H5b lag in zwei PRs: #310 die H5a-Abnahme, #311 der Bau. Beide PR-Texte sagten
vorher, dass #310 zuerst gehen muss und #311 danach einen Konflikt in
`backlog.md` hat. Beides ist eingetreten, und der Konflikt war genau der
angekündigte: **eine Datei, zwei Einfügungen an demselben `---`, keine
gemeinsame Zeile.** Rebase, aufgelöst, `--force-with-lease`, CI in allen neun
Jobs wieder grün.

**Der Preis ist damit gemessen statt geschätzt**, und er ist klein: ein Rebase
über eine Doku-Kollision. Die Alternative wäre gewesen, eine Abnahme unter einem
`feat`-Commit zu verstecken.

## Gefunden — aus der H5b-Abnahme

- **Ein Playwright-Klick ohne `waitForURL` misst die Seite vor der Navigation.**
  Oben beschrieben. `waitForLoadState("networkidle")` nach einem `click()` ist
  kein Navigationsbeleg; `Promise.all([waitForURL(…), click()])` ist einer.
  *(01.09.2026, H5b-Abnahme)*
- **Der Kalender ist zwischen zwei Messungen desselben Tages von 652 auf 656
  gewachsen**, bei gleichbleibenden 53 Wochen und 367 Tagen. Nichts daran ist
  falsch — es ist die erste Zahl auf dieser Seite, die sich ohne Deploy bewegt,
  und `cacheAgeSec` ist der Grund, aus dem sie das darf. *(01.09.2026,
  H5b-Abnahme)*
- **Der Streifen zeigt in Produktion nur zwei der vier Zustände** (20 × nodata,
  10 × ok). `degraded` und `outage` stehen ausschließlich in der Galerie, und
  das ist die einzige Stelle, an der sie je gezeichnet wurden. Wenn der erste
  echte Ausfall kommt, ist das die erste Gelegenheit, sie auf der Seite zu
  sehen. *(01.09.2026, H5b-Abnahme)*

---

## Wo wir stehen — 01.09.2026, H5b gebaut: SYS.03 trägt zwei Blöcke

**Branch `phase/h5b-homepage-uplink`, offen als #311, CI grün.** `/` zeichnet
den Contribution-Graphen aus `/api/contributions` und darunter, unter einer
Linie, den 30-Tage-Betriebsstreifen aus `/api/systems/{slug}?window=30`. Die
Abschnitts-Meta liest `TWO BLOCKS · EACH NAMES ITS SOURCE`, und beide tun es.

**Der H5a-Abnahme-Commit lag unter der Bauarbeit und ist herausgelöst worden.**
Er gehört in seinen eigenen Doku-PR, wie `docs/h4-acceptance` es für H4 getan
hat: `0301342` ging als #310 zuerst und liegt seit 20:51:46Z als `517d621` auf
`main` — der Abschnitt darunter. Beide PR-Beschreibungen haben den Konflikt
angekündigt, den das kostet, und es war genau einer: zwei Einfügungen an
demselben `---`, eine Datei, keine gemeinsame Zeile. **Der Preis ist bekannt und
klein, und die Alternative wäre gewesen, eine Abnahme unter einem `feat` zu
verstecken.**

**Die vier Dinge, die die H5a-Abnahme unter „Als Nächstes" vorhergesagt hat,
sind die vier, die gebaut wurden** — Query-Strings im Transport, das Fenster im
Cache-Schlüssel, `contributionsCached` mit eigenem Profil, `SITE_SYSTEM_SLUG` in
`lib/site.ts`. Der Abschnitt steht jetzt direkt darunter und lässt sich
gegenlesen. Was die Vorhersage **nicht** hatte, ist der Fund dieser Phase; der
stand in keiner Zeile davon.

### H5 ist damit zu zwei Dritteln fertig

`SYS.04` steht weiter als `[SOON]` — H5c. Die Schalen-Prüfung in `home.spec.ts`
zählt jetzt **fünf** Panels statt vier, und die fünfte ist die Aussage: SYS.03
liest zwei Endpunkte und fällt je Block einzeln aus.

### Gegen zwei laufende APIs gemessen, nicht gegen ein Dokument

Vor der ersten Zeile Code beide Endpunkte gelesen, Methode **GET** (nicht `-I`
— die H5a-Lehre):

```
GET /api/contributions                  200  17 218 B  s-maxage=3600, swr=7200
   652 Beiträge · cacheAgeSec 1357 · 53 Wochen · 367 Tage
   erste Woche 7 (So 2025-08-31) · letzte 3
   Stufen l0 322 · l1 26 · l2 12 · l3 4 · l4 3
GET /api/systems/timseil-dev?window=30  200  window=30 · days=30
   nodata 20 · ok 10 · incidents 0
GET …?window=91                         200
GET …?window=45                         400   kein stiller Rückfall
```

Vier Dinge, die das entschieden hat und die kein Dokument sagt: der Graph ist
**53 Spalten**, nicht 13; „LAST 365 DAYS" des Blattes sind **367**; alle fünf
Stufen kommen vor, `--l0`…`--l4` bekommen also ihren ersten Zeichner *und* alle
fünf werden gezeichnet; und der Streifen ist heute zu zwei Dritteln leer, was
das richtige Bild ist und kein Fehler.

### Der stärkste Fund: achtzig Pixel, die nie meine waren

**Der Graph wurde 80px schmaler gezeichnet als die Spalte, in der er steht.**
Ein `<figure>` trägt `margin: 1em 40px` aus dem Browser-Stylesheet; ich hatte
`margin-block-end` gesetzt und die andere Hälfte stehenlassen. `.ops-figure`
eine Datei weiter schreibt `margin: … 0 …` und räumt dieselben zwei Ränder ab,
ohne es je erwähnen zu müssen — genau deshalb ist es beim Kopieren des Musters
nicht aufgefallen.

**Bei 1440 sah nichts falsch aus**: der Deckel erlaubte 951px und der Container
bot 1080, also bekam der Graph seine 951 und die fehlenden 80 waren unsichtbar.
Der Defekt zeigt sich nur, wo der Deckel nicht mehr greift, und am schlimmsten
bei der Breite, auf die ich am wenigsten geschaut hätte: **2,1px Zelle bei 390.**

Die zweite Hälfte desselben Defekts: nach der Randreparatur waren es 3,6px statt
der gerechneten 5,5. **52 Abstände à 3px sind 156px** — auf 346px Telefon fast
die halbe Zeile. Der Abstand muss mit der Zelle schrumpfen, im 5:1 des Blattes.

Danach, am gebauten Produktionsbuild mit laufender API:

```
1440   951px  Zelle 15,0      1024   944px  Zelle 14,9      719  639px  10,1
1081   951px  Zelle 15,0       899   819px  Zelle 12,9      390  346px   5,5
Überlauf an allen sieben Prüfbreiten: 0 · kein Querscrollen
```

**Kein Test in diesem Rig hätte es finden können, und die Galerie auch nicht** —
sie rahmt ihre Bauteile selbst. Gefunden hat es `getBoundingClientRect` auf der
echten Seite, dieselbe Methode wie H5as Null-Pixel-Spalte. Ein Screenshot nicht:
2,1px und 15px sehen beide aus wie „ein Contribution-Graph".

### Die Lehre, eine Ebene unter der Reparatur

Ich habe ein Layout aus zwei gemessenen Zahlen abgeleitet — der Spaltenzahl der
Antwort und der Inhaltsbreite des Stylesheets — und nie geprüft, ob die zweite
die ist, die mein Element **bekommt**. Nur die erste war eine Messung; die
zweite war eine Lesung. Sie stimmte über das Stylesheet und nicht über das
Element. **Jeder Layout-Fund dieser Site hatte bisher diese Form: eine Zahl, die
irgendwo wahr ist, irgendwo anders benutzt.**

### Das Fenster im Cache-Schlüssel — und der Test, den es dafür nicht gibt

`systemCached(slug, window)`, ohne Default, beide Aufrufstellen schreiben ihr
Fenster hin. `readers.ts` hat aus dem in seinem Kopf genannten Grund keinen
Unit-Test und das e2e-Rig hat keine API, **also hat der wahrscheinlichste Fehler
dieser Phase keinen Test.** Von Hand gemessen, eine Sitzung, beide
Reihenfolgen:

```
/                 30 Zellen
/work/timseil-dev 91 Zellen — "OPERATION · 91 days (13 weeks) · ONE CELL IS ONE DAY"
/  noch einmal    30 Zellen
```

### Lokal gemessen

```
make check   grün
npm test     449   (von 416)
Orakel       53 Messungen Startseite (von 40), 13 abweichend — alle dreizehn
             in der Galerie, weil auf `/` ohne API keine Zelle im Dokument ist
```

**Für den Graphen brauchte die Messung Daten.** Der lokale `GITHUB_TOKEN`
antwortet 401, also bleibt der Kalender kalt und der Endpunkt 502 — das ist der
Leerzustand, und er wurde so auch angesehen. Für den gefüllten wurde die
Produktionsantwort einmal von Hand in `contributions_cache` geschrieben; die
Zahlen oben sind daher die echten.

## Gefunden — aus H5b

- **`<figure>` trägt `margin: 1em 40px`, und das kostete 80px.** Oben
  beschrieben. `.upl-ops` hatte denselben Fehler und wurde mitrepariert.
  *(01.09.2026, H5b)*
- **`next start` und `node .next/standalone/server.js` antworten auf `/`
  verschieden.** Der Standalone-Server liefert `308` mit
  `x-middleware-rewrite: …/en` und `location: /`, also eine Schleife; `next start`
  liefert `200`. Das Rig benutzt `next start`, Produktion den Standalone-Server —
  und Produktion antwortet `200`. Nicht verfolgt, weil der Container es nicht
  zeigt; notiert, weil eine lokale Messung am falschen der beiden Server eine
  Stunde kosten kann. *(01.09.2026, H5b)*
- **`make bundle-size` scheitert weiterhin nach einem `make dev`** — `rm -rf
  .next` gegen ein root-eigenes `.next/dev`. Zweite Sichtung, umgangen und nicht
  repariert. *(01.09.2026, H5b)*
- **Die Meta-Wörter dieser Seite sind kein Dictionary-Eintrag**, und
  `training.ts` sagt warum („der Grund, aus dem keine Zahl auf dieser Seite je
  ein Dictionary-Schlüssel war"). `TWO BLOCKS · EACH NAMES ITS SOURCE`,
  `CONTRIBUTIONS`, `LESS`/`MORE` stehen deshalb im Bauteil. Nur die zwei
  Ausfall-Sätze sind Prosa und liegen in `en.ts`. *(01.09.2026, H5b)*
- **`--l0` heißt im Kommentar „l0 ist Text".** Der Wert ist `--ink` bei 5 %,
  also die leere Stufe — der Kommentar meint die Herkunft und liest sich wie
  eine Rolle. Nicht geändert, weil `tokens.css` ohne Ansage nicht angefasst
  wird. *(01.09.2026, H5b)*

## Verschoben aus H5b

- **`.deploy-strip` in `layout.css:127` bleibt verwaist → offen.** Die Zeile ist
  zweideutig: der Nachbarkommentar spricht vom Betriebsraster, das
  `Operation Grid`-Blatt kennt daneben aber einen eigenen „Deploy-Streifen auf
  die letzten zehn". Weder adoptiert noch gelöscht. *(01.09.2026, H5b)*
- **`csOperation`, `csDays`, `csOneCellOneDay` tragen ein `cs`-Präfix und
  bedienen jetzt zwei Seiten → offen.** Wiederverwendet statt kopiert, was
  richtig ist; das Präfix ist damit ungenau. Umbenennen ist eine eigene,
  langweilige Änderung. *(01.09.2026, H5b)*
- **`SITE_SYSTEM_SLUG` steht als Konstante im Web und als Env-Variable in der
  API, und nichts hält sie zusammen → offen.** Aufgeschrieben in `lib/site.ts`
  statt weggenommen; der Ausfall ist ein 404 und damit ein `— NO DATA`, also
  eine wahre Aussage. *(01.09.2026, H5b)*
- **Der Graph ist bei 390 fünfeinhalb Pixel pro Zelle → bewusst so.** Das ist
  Dichte und keine Liste; wer einen einzelnen Tag ablesen will, kann es dort
  nicht. Der Name der Figur trägt die Aussage. In ADR 0061 als Preis benannt.
  *(01.09.2026, H5b)*

---

## Wo wir stehen — 01.09.2026, H5a abgenommen: 10 von 10, gegen Produktion

`fb3330b` / `v0.21.0` läuft. Merge 18:52:28Z, Deploy-Job 18:57:45Z–18:58:16Z,
neuer Prozess **18:58:01.797Z**. Uhrzeit mit `date -u` gelesen; 18:58 UTC liegt
weit vom Dokploy-Fenster 23:45–00:00 UTC.

**H5 ist damit zu einem Drittel fertig, nicht fertig.** `SYS.03` und `SYS.04`
stehen weiter als `[SOON]` auf der Seite — H5b und H5c.

### Der Tausch hatte kein Loch

Zeuge ab 18:53:07Z, also **4:38 vor dem Deploy-Job**, über drei Pfade:

```
/                   333 Anfragen   333 × 200
/api/health         333 Anfragen   333 × 200
/work/timseil-dev   333 Anfragen   333 × 200

✓ every answer was 200
```

999 Anfragen über 333 Sekunden, **6 der 333 Sekunden ohne Stichprobe**. Der
Tausch um 18:58:01 liegt im Fenster. Die Einschränkung bleibt die aus H3 und H4:
„kein Loch gesehen" ist nicht „kein Loch" — der breitere H4-Lauf maß 1 950
Anfragen, dieser 999.

### 10 von 10 Behauptungen

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**, beide Images
per Digest aus `fb3330b`. Die neunte und zehnte über die Panel-API wie in H2b,
H3 und H4 — die laufenden Container tragen exakt die veröffentlichten Digests.
**Der Weg steht in `backlog.local.md`, nicht hier.**

`check-deployed.sh` kennt diesen Weg zum vierten Mal nicht. Der `--panel`-Zweig
bleibt die Reparatur und bleibt ungebaut.

### Die Seite geklickt, an beiden gezeichneten Breiten

```
/ · /de · /fr             200    SYS.01 SYS.02 SYS.03 SYS.04, aufsteigend
/work/timseil-dev         200
/api/systems              200    + 304 auf If-None-Match
/api/training · /api/docs 200

1440   Raster · Belegzeile 378px · Höhen 76/119 · Überlauf 0
 390   Karte  · Belegzeile 330px · Höhen 173/265 · Überlauf 0
beide  02 SYSTEMS · SOURCE: /api/systems — die 02 aus der Antwort
       QUEUED ohne Pfeil · LIVE mit Pfeil · genau 1 Link in den Zeilen
       genau eine `.trn` und eine `.sys` im Dokument — der Tausch ist sauber
```

**Geklickt, nicht nur gelesen:** der Pfeil landet auf `/work/timseil-dev`,
Überschrift „This site is the system it describes." Die `queued`-Zeile trägt
**0** Bedienelemente — kein ausgegrauter Pfeil, wie ADR 0060 §2 es entschieden
hat.

`/api/systems` liefert `s-maxage=300, stale-while-revalidate=1800` — genau die
Zahlen, die das `systemList`-Profil von Hand aus dem Contract abgelesen hat.
Zum ersten Mal gegen Produktion bestätigt statt gegen das Dokument.

### Der Fund der Abnahme: GET und HEAD antworten verschieden

```
http://timseil.dev/        GET 301   HEAD 308
https://www.timseil.dev/   GET 301   HEAD 308
```

Dreimal gemessen, beide Hostnamen, stabil. **Das korrigiert den H4-Fund, statt
ihn zu bestätigen:** dort stand „das Runbook schreibt 301, Produktion antwortet
308". Produktion antwortet 301 — auf GET, also auf das, was ein Browser tut. Die
308 kam aus `curl -I`, und ich hatte HEAD für eine billigere Art gehalten,
dieselbe Frage zu stellen.

RFC 9110 §9.3.2 sagt, HEAD sei identisch zu GET bis auf den Körper. Zwei
Statuscodes für eine Weiterleitung sind das nicht. Beide sind permanent, also
merkt es kein Besucher — aber jedes Werkzeug, das mit HEAD misst, bekommt eine
andere Antwort als jedes, das mit GET misst, und genau das ist in H4 passiert.

**Die Lehre ist die der H4-Abnahme, eine Ebene tiefer:** dort war der Browser
das ungeeignete Werkzeug, hier die Methode. Ein Messwert ohne die Methode, mit
der er entstand, ist kein Messwert.

### `ops.lastDeploy.durationSec` sagt 342 s, der Job lief 31 s

#242, **sechste Sichtung**. Die Reihe ist jetzt 284/22 · 309/31 · 669/31 · 342/31.
Das Issue trägt „decide with H2", und H2 ist seit drei Phasen abgenommen.

## Als Nächstes — H5b, und was dafür schon entschieden ist

**Der ausführliche Plan liegt außerhalb des Repositories**, unter
`~/.claude/plans/erstelle-einen-professionellen-und-cached-wren.md`. Er trägt
alle drei Phasen. Was eine frische Session braucht, steht hier, damit sie nichts
zweimal herleitet:

**Blätter:** `Homepage` (Zeilen 194–230 Desktop, 402–421 Mobil) und
`Operation Grid`. Nur diese beiden.

**Keine API-Arbeit.** `/api/contributions` und `/api/systems/{slug}?window=30`
sind in Contract, Go und SQL fertig. Gemessen, nicht vermutet.

**Vier Dinge, die H5b bauen muss:**

1. **Query-Strings im Transport.** `resolvePath` in `lib/http/url.ts` wirft heute
   auf jeden Schlüssel, den das Template nicht kennt, und `url.test.ts:140` hält
   das fest. Die Reparatur ist eine **zweite Option** (`buildQuery` +
   `GetOptions.search`), nicht ein gelockerter Pfad — der SSRF-Schutz des
   Pfadsegments bleibt unangetastet.
2. **`systemCached(slug, window)`** — das Fenster **muss** in den Cache-Schlüssel,
   sonst liefern Fallstudie (91) und Startseite (30) sich gegenseitig die falsche
   Antwort. Das ist der wahrscheinlichste Fehler dieser Phase.
3. **`contributionsCached()`** plus `cacheLife`-Profil `contributions`
   (3600/3600/7200, aus `CacheControlHour` des Contracts abzulesen). **Drei
   Zustände, nicht zwei:** kalter `502` („GitHub hat nie geantwortet") ist eine
   andere Aussage als ein alter Cache mit `cacheAgeSec` — der zeigt die Zahl
   **mit ihrem Alter**.
4. **`SITE_SYSTEM_SLUG` in `web/lib/site.ts`**, nicht als Env-Variable; die Datei
   führt das Argument selbst. Die API hält denselben Wert in `config.go`, und
   nichts prüft, dass beide übereinstimmen — aufschreiben, nicht wegnehmen.

**Blattkorrekturen, die H5b treffen wird:**

- Das Blatt schreibt `SOURCE /api/health` am Betriebsstreifen. Das ist der
  Health-Container von vor ADR 0005; richtig ist
  `/api/systems/{slug}?window=30`. **Neue design-correction — Issue anlegen.**
- `ZWEI BLÖCKE · JEDER NENNT SEINE QUELLE` und beide Streifen-Bildunterschriften
  sind deutsch im Artboard. Dritte Instanz von #295.
- `[PLACEHOLDER DATA]` am Graph entfällt beim API-Anschluss (INDEX-Tabelle).
- Blatt gegen Blatt: die Startseite sagt „ab 30 Tagen wächst er auf 90", das
  `Operation Grid` sagt „91, nicht 90". Der Startseiten-Streifen ist einreihig
  und hängt nicht am Sieben-Raster — 30 bleibt 30, die 91 gehört der Fallstudie.

**`--l0`…`--l4` liegen seit G1 in allen sieben Paletten und haben keinen
Zeichner.** Der Contribution-Graph ist ihr erster. `case.css:706` erklärt, warum
das Betriebsraster sie *nicht* geborgt hat.

**Nicht wiederverwenden:** `components/case/OpsGrid.tsx` ist ein
Sieben-Reihen-Raster mit Kerben-Links. Der Streifen ist einreihig und reine
Anzeige. Geteilt wird `opsGrid()` aus `lib/api/systems.ts` — die Funktion ist
fensterunabhängig.

**Was H5a gelernt hat und H5b sofort anwenden sollte:**

- **Das Rig hat keine API**, also steht auf `/` keine gestreamte Zeile im
  Dokument — auch die Überlaufprüfung sieht sie nicht. Jede Messung an einem
  API-gestützten Bauteil gehört in die Galerie, und die Vorlage dort trägt die
  **echten** Daten, nicht handliche.
- **Gegen den lokalen Produktionsbuild mit laufender API messen**, bevor der PR
  aufgeht. Die zwei größten Funde aus H5a waren dort und nirgends sonst sichtbar.
- **Die 560er-Kartenregel ist keine Zusicherung.** Ihre Herleitung rechnet mit
  gleich breiten Spalten; `.log-row` ist zweispaltig und muss eigens gemessen
  werden.
- **Methode zum Messwert dazuschreiben.** GET und HEAD antworten auf dieser Site
  verschieden, und genau daran ist die H4-Notiz gescheitert.

## Gefunden — aus der H5a-Abnahme

- **GET 301 / HEAD 308 auf beiden Weiterleitungen.** Oben beschrieben. Kein
  Besucher merkt es; jedes HEAD-Messwerkzeug schon. *(01.09.2026, H5a-Abnahme)*
- **Der H4-Eintrag „Runbook schreibt 301, Produktion 308" war eine
  Methoden-Verwechslung** und ist hiermit korrigiert, nicht bestätigt.
  *(01.09.2026, H5a-Abnahme)*
- **`/work` ist von der Startseite verschwunden, seit SYS.02 antwortet.** Der
  Ausgang steht nur im Leerzustand — so entschieden, weil die Zeilen selbst der
  Weg sind. Die Kopfnavigation trägt ihn weiter. Notiert, weil H6 den Work-Index
  baut und die Frage dann anders aussieht. *(01.09.2026, H5a-Abnahme)*

---

## Wo wir stehen — 01.09.2026, H5a gebaut: SYS.02 trägt beide Systeme

**Branch `phase/h5-homepage-systems-and-footer`, nicht gepusht.** `/` listet
`01 VAT CHECK API` und `02 TIMSEIL.DEV` aus `/api/systems`, jede Zeile mit
Nummer, Name, Kurztext, Stack, Quelle, Zustandswort und — nur wo es eine
Fallstudie gibt — einem Pfeil hinein. Die Kopfzeile liest
`02 SYSTEMS · SOURCE: /api/systems`, und die 02 ist `rows.length`.

### H5 ist in drei Phasen geschnitten

~35 Dateien, drei Datenquellen, ein „fertig wenn", das nicht in einen Satz
passt — beide Prüffragen aus dem Phasenzuschnitt sagen aufteilen, und ADR 0055
hat H2 aus demselben Grund geteilt. Der Schnitt folgt der Abschnittsfolge, weil
die Seite nach jedem Merge ausgeliefert wird: **H5a** SYS.02, **H5b** SYS.03
(Graph + 30-Tage-Streifen), **H5c** SYS.04 und der Fuß.

**Keine API- und keine DB-Arbeit in ganz H5.** Gemessen, nicht geschätzt:
`/api/systems`, `/api/systems/{slug}?window=30` und `/api/contributions` sind
alle drei in Contract, Go und SQL fertig. Die Lücke liegt vollständig in `web/`.

### Lokal gemessen, gegen Produktion noch nicht

```
make check   grün
npm test     416   (von 389)
e2e          765 grün, 3 übersprungen, 0 rot   (von 671)
Orakel       40 Messungen Startseite (von 30), 10 abweichend — alle zehn neuen
             stehen in der Galerie, weil auf `/` ohne API keine Zeile im Dokument ist
Bundle       143 580 B über 7 Dateien — Byte für Byte wie nach H3 und H4
```

**Das Byte ist zum dritten Mal der Punkt.** Kein `'use client'` unter
`components/home/`, der Hover liegt in CSS, und die Zahl hat sich über drei
Phasen um null bewegt.

### Der stärkste Fund: die Spalte, die es im Prüfstand nicht gibt

**Bei 1440 war die Belegzeile der zweiten Systemzeile 0 Pixel breit.** Das Blatt
gibt der Stack-Spalte `auto` und zeichnet fünf Einträge; `stack.yaml` antwortet
**elf**, `auto` ist max-content, und max-content von elf Einträgen sind 618px.
Die nimmt sich die Spalte vom `1fr` daneben — der Satz, für den die Zeile
existiert, wurde gar nicht gezeichnet, und die Zeile stand **334px gegen 76** der
Zeile darüber. Das ist dieselbe Form wie H4s 200px-Modulkarte und H3s
348px-Terminal — keine Zeile mit viel drin, eine, die nicht geladen hat. **Anders
als dort habe ich sie diesmal nicht gesehen, sondern gerechnet:** die Zahl kam
aus `getBoundingClientRect`, nicht aus einem Screenshot. Ein 0px-Kasten ist
nichts, was ein Blick meldet; er sieht aus wie eine Zeile mit langem Stack.

Gedeckelt auf die Breite, die die Namensspalte ohnehin hat. Danach bei 1440
378px Belegzeile und 119px Zeilenhöhe — **und das war die halbe Reparatur.**

**Der Test, den ich dafür schrieb, war falsch, und er hat den größeren Fund
gemacht.** Ich prüfte auf „Belegzeile > 200px" und bekam Rot bei 1024, 899 und
719. Nachgemessen über das ganze Band:

```
1440  Belegzeile 378  Stack 240  Höhen  76/119    ok
1024  Belegzeile 162  Stack 240  Höhen  76/119    eng
 899  Belegzeile  37  Stack 240  Höhen  76/295    kaputt
 719  Belegzeile   0  Stack  97  Höhen 105/334    kaputt
 560  Belegzeile   0  Stack   0  Höhen 205/579    kaputt, Zeile 54px zu breit
```

Sechs Spalten tragen **526px, die nicht schrumpfen** — 52 + 240 Name + 240 Stack
+ 108 Zustand + 26 Pfeil, dazu fünf 20px-Abstände. Unter 1080 geht das nicht auf,
und bei 560 läuft die Zeile aus ihrem Kasten heraus. Die Kartenregel für
`.work-row, .sys-row, .log-row` steht bei 560 — für diese Zeile viel zu spät.

`.sys-row` löst sich jetzt bei **1080** auf, dem Schalter, den jeder andere
Mehrspalter dieser Site benutzt. `layout.css` verlangt genau das: „EIN SCHALTER
FÜR ALLE ZWEISPALTER … Kein Bauteil bekommt seinen eigenen Wert." Kein neuer
Wert, und die Karte behält alle sechs Zellen — `.work-row` lässt am selben
Schalter ihre Vorschau weg, was für Dekoration richtig ist und hier falsch wäre.

Gemessen danach, über dasselbe Band: Überlauf 0 an jeder Breite, Belegzeile
zwischen 218 und 491px, Zeilenhöhen 76/119 im Raster und 173/265 als Karte.

**Kein Test in diesem Rig hätte das finden können**, und das ist der Punkt: ohne
API steht auf `/` keine einzige Zeile im Dokument — auch die Überlaufprüfung der
Seite sieht sie nicht. Gefunden hat es eine Messung gegen den lokalen
Produktionsbuild mit laufender API. Die Galerie-Vorlage trägt jetzt den echten
elfteiligen Stack, und drei Tests halten den Fall.

### Der zweite Fund: die Blattfarbe der Systemnummer ist keine Textfarbe

Das Blatt zeichnet die `01`/`02` in `rgba(0,229,255,.55)`. Genau dieser Wert
liegt als `--acc-edge` in `tokens.css` — und über `--bg` gerechnet sind das
**4,37:1**. WCAG AA verlangt 4,5, und `tokens.css` schreibt neben `--dim` selbst
„5,41 — Untergrenze für Text". Die Farbe ist für Kanten gedacht und ich habe sie
als Text gesetzt, weil das Blatt sie so zeichnet.

**Gefunden hat es axe auf `/dev/components`, an allen sieben Breiten — nicht auf
`/`.** Dort antwortet im Rig keine API, SYS.02 ist ein Ausfall-Panel, und keine
einzige Zeile steht im Dokument. Das ist H4s Entscheidung, die Galerie unter axe
zu stellen, die sich eine Phase später bezahlt macht.

### Der dritte Fund: ein Feld, das seinen Leser verloren hat

`SysSection` rendert `WORK →` im Leerzustand. Ich habe das Bauteil ersetzt und
den Link nicht mitgenommen — `exit` in `sections.ts` stand danach da und niemand
las es mehr. **Gefunden von `touch-targets.coarse`, das zählt statt zu prüfen:**
zwei bedienbare Elemente in `main` erwartet, eines gefunden. Der Test, der die
Sache benennt statt sie zu zählen, ist jetzt in `home.spec.ts` nachgezogen.

Das ist dieselbe Familie wie H4s Modulkarten ohne Ecken, aus der anderen
Richtung: dort Werte ohne Zeichner, hier ein Zeichner ohne Wert. Beim
Diff-Lesen habe ich es **nicht** gesehen.

### Was beim Diff-Lesen doch aufgefallen ist

- **`data-system-state` war ein Attribut ohne Regel.** Bei `SkillRow` hat es
  einen Zeichner (`--st-track`), hier nicht — entfernt.
- **`systemsMeta` druckte `00 SYSTEMS` für eine kaputte Antwort.** `00` ist eine
  Messung: sie sagt, die API habe geantwortet und es gebe keine. Eine Antwort
  ohne lesbare Liste hat das nicht gesagt. Jetzt drei Fälle statt zwei.
- **Ich hatte `pad` ein zweites Mal geschrieben**, statt es zu teilen — genau
  H4s `finiteNumber`-Fund. Und die beiden Kopien waren bereits auseinander:
  eine klammerte eine negative Zahl ab, die andere nicht. Zusammengeführt als
  `padTwo` in `values.ts`, mit Test.

### Die vierte Sweep-Kante zieht um, und H3s Grund war falsch

H3 notierte, 560 fehle „bis H5 SYS.02 und SYS.04 füllt". SYS.02 ist gefüllt und
`.sys-row` erscheint auf `/` trotzdem nie — **weil das Rig keine API hat.** Eine
Liste ohne Antwort rendert ein Panel, keine Zeilen; die Fallstudie ist davon nur
verschont, weil ihre fünf Kacheln `— NO DATA` zeichnen und stehen bleiben. Die
Kante wird jetzt in `gallery.systems.spec.ts` gemessen, wo die Zeilen existieren.

`HOME_SWITCHES` auf vier zu setzen hätte nicht „ein Schalter fehlt" gemeldet,
sondern „in diesem Rig gibt es keine API".

## Gefunden — aus H5a

- **`--acc-edge` steht weiter als Textfarbe in `chrome.css`** (`.menu-link
  .index`, seit G3, 10px). Axe sieht es nicht, weil das mobile Menü geschlossen
  ist. Dieselbe 4,37:1 wie oben, an einer Stelle, die kein Test öffnet.
  *(01.09.2026, H5a)*
- **`check-tokens` liest `#289` in JSX-Text als Farbe.** `strip_comments` räumt
  Kommentare weg, Fließtext in einer Komponente nicht — eine Issue-Nummer in
  einem gerenderten Absatz ist damit eine dreistellige Hex-Farbe. Umgangen
  („issue 289"), nicht repariert; eine Prüfregel zu ändern braucht einen
  Vorfall, und ein umgeschriebener Satz ist keiner. *(01.09.2026, H5a)*
- **Die Herleitung der 560 in `layout.css` rechnet mit gleich breiten Spalten.**
  „Sechs Rasterspalten ergäben 60px" gilt für eine Zeile, die ihre Breite
  verteilen darf; `.sys-row` verteilt nichts. Die Zahl ist für die Zeilen, für
  die sie geschrieben wurde, richtig — und keine Zusicherung für die nächste.
  Der Kopf der Datei sagt das jetzt, und H5c (`.log-row`) sowie H6 (`.work-row`)
  müssen ihre eigenen Zeilen dagegen messen statt die 560 zu erben.
  *(01.09.2026, H5a)*
- **`make bundle-size` läuft nach einem `make dev` auf dieser Maschine nicht.**
  Das Skript beginnt mit `rm -rf .next`, und der Dev-Container hinterlässt
  `.next/dev` mit root als Eigentümer. Umgangen (von Hand gemessen, aus
  derselben Liste, die das Skript aufbaut), nicht repariert. *(01.09.2026, H5a)*
- **Die Phase fasst 29 Dateien an, geplant waren 13.** Der Plan hat die Test-
  und Orakel-Hälfte einer UI-Phase um mehr als das Doppelte unterschätzt. Für
  H5b und H5c gilt die gemessene Zahl, nicht die geschätzte.
  *(01.09.2026, H5a)*
- **Das Blatt zeichnet zwei Links pro Zeile** — `CASE STUDY →` in der
  Stack-Spalte und `→` in der letzten, beide auf dieselbe Seite. Gebaut ist
  einer; zwei Tab-Stopps auf ein Ziel sind die Falle, die `OpsGrid` in H2b
  abgelehnt hat. Blattabweichung, in ADR 0060. *(01.09.2026, H5a)*
- **Die Kopfzeile nennt ihre Quelle, das Blatt verlangt das nicht.** Dort steht
  nur `02 SYSTEMS`; `SOURCE: /api/…` zeichnet es allein an SYS.01. Zugefügt,
  weil der gelöschte Satz dieses Abschnitts genau das behauptet hat („read from
  the API rather than written here") und HOME.01 es eine Sektion weiter zur
  Regel macht. Zusatz zum Blatt, keine Abweichung von einem gezeichneten Wert —
  das Orakel misst Deklarationen und sieht ihn deshalb nicht. *(01.09.2026, H5a)*
- **Der Post trug eine Zahl, die ich nicht gemessen hatte** — „fünf kurze Wörter
  sind etwa 190px" war aus den 188px der Nachbarzeile geschlossen, die vier
  Einträge hat. Beim Nachzählen vor dem Schreiben gefunden und durch die
  gemessene Zahl ersetzt. Dieselbe Klasse wie H2bs „drei hohle Tests", die zwei
  waren. *(01.09.2026, H5a)*
- **`CaseStudy` hat ein Feld mehr, und H6 erbt es.** `blurb` ist einzeilig, weil
  `lead` vier Sätze für einen Hero sind. Der Work Index zeichnet dieselbe Zeile.
  *(01.09.2026, H5a)*

## Verschoben aus H5a

- **`/api/systems` und `/api/systems/{slug}` teilen einen Cache-Tag → offen.**
  Der Detail-Eintrag trägt zusätzlich einen Schlüssel, die Liste keinen. Ob ein
  Deploy, der ein System ändert, wirklich immer beide betrifft, ist angenommen
  und nicht gemessen. *(01.09.2026, H5a)*
- **`SITE_SYSTEM_SLUG` steht auf beiden Seiten und nichts hält sie zusammen →
  H5b.** Die API hat ihn in `config.go`, das Web braucht ihn für den
  30-Tage-Streifen. *(01.09.2026, H5a)*

---

## Wo wir stehen — 01.09.2026, H4 abgenommen: gegen Produktion gemessen

`50ed96d` läuft. Der Merge war 11:36:46Z, der Deploy-Job 11:41:30Z–11:42:01Z,
der neue `web`-Prozess meldet sich um **11:41:46.653Z**. Uhrzeit mit `date -u`
gelesen, nicht geschätzt; 11:41 UTC liegt weit vom Dokploy-Fenster
23:45–00:00 UTC.

### Der Tausch hatte kein Loch

Zeuge ab 11:41:24Z, also 22 Sekunden vor dem Start des Deploy-Jobs:

```
/            60 Anfragen   60 × 200
/api/health  60 Anfragen   60 × 200

✓ every answer was 200
```

**Die Einschränkung nennt der Zeuge selbst: drei der sechzig Sekunden tragen
keine Stichprobe.** Ein Loch von unter einer Sekunde könnte in einer davon
liegen. Der H3-Lauf maß 269 Anfragen über 269 Sekunden und fand dort eine
Lücke; dieser Lauf ist kürzer, weil `--until-sha` dreißig Sekunden nach dem
Fund abbricht. **„Kein Loch gesehen" ist nicht „kein Loch."**

Ein erster Zeuge lief 11:37:47Z–11:41:20Z und wurde ersetzt, weil sein
900-Sekunden-Fenster vor dem Deploy ausgelaufen wäre. Er sah in seinen dreieinhalb
Minuten nur 200er.

### 10 von 10 Behauptungen

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**, beide Images
per Digest aus `50ed96d`. Die neunte und zehnte über die Panel-API wie in H2b
und H3 — die laufenden Container tragen exakt die veröffentlichten Digests.
**Der Weg steht in `backlog.local.md`, nicht hier.**

`check-deployed.sh` kennt diesen Weg zum dritten Mal nicht. Der `--panel`-Zweig
bleibt die Reparatur und bleibt ungebaut.

### Die Seite geklickt, an beiden gezeichneten Breiten

```
/ · /de · /fr             200    SYS.01 SYS.02 SYS.03 SYS.04, aufsteigend
/work/timseil-dev         200
/api/training             200
/api/docs                 200
www → https               308    (das Runbook schreibt 301 — siehe Gefunden)
http → https              308
/.well-known/acme-...     404    der ACME-Router gewinnt, das Zertifikat erneuert sich

1440   22 Zeilen · 5 Karten · 6 Spuren · 3 Karten pro Reihe · Überlauf 0
 390   22 Zeilen · 5 Karten · 2 Spuren · 1 Karte pro Reihe  · Überlauf 0
beide  13 × APPLIED · 9 × QUEUED · Belegzeile Deckkraft 1 ohne Hover
Meta   SELF-TRACKED · 22 TRACKS · EVIDENCE: 01 SYSTEM · SOURCE: /api/training
```

**Beide Breiten diesmal auch angesehen, nicht nur gemessen** — Screenshots aus
Produktion bei 1440 und 390. Damit ist der offene Punkt aus der Baunotiz
erledigt: 390 ist gesehen.

### Der Fund der Abnahme: mein Browser ist kein gültiger Zeuge

**In meinem Chrome bleibt der Suspense-Tausch auf `/` aus** — sichtbar ist der
Fallback (`— NO DATA`, leeres Panel), die 22 Zeilen liegen in `<div hidden>`.
Es trifft beide Grenzen der Seite, auch die aus H3, die seit einer Woche läuft.
Ich hatte das in der Baunotiz als **Dev-Server-Artefakt** notiert. Das war
falsch: es passiert in Produktion genauso.

Die Messung, die es entscheidet, ist der Rohtext:

```
versteckte Divs (S:n)   4
$RC-Tauschskripte       4
.trn-Sektionen          2
trn-row im Nutzlast     22
```

**Der Server liefert zu jedem versteckten Block sein Tauschskript.** Die Antwort
ist vollständig; ein Browser, der die Skripte ausführt, tauscht. Playwright
tut es — 671 Zusicherungen im Rig und der Produktionslauf oben, beide mit genau
einer `.trn` im Dokument. Mein interaktives Chrome tut es nicht, und warum es
das nicht tut, ist **nicht** beantwortet.

Die Lehre ist die der H3-Fehlmessung, eine Ebene höher: **ein Blick ist kein
Beleg, wenn das Werkzeug, mit dem man blickt, selbst der Defekt sein kann.**
Erst der Vergleich zweier Browser gegen dieselben Bytes hat die Frage
entschieden — und die entscheidende Zahl stand im `curl`, nicht im Fenster.

### Nachtrag — der Deploy des Abnahme-PRs selbst

**Dieser Abschnitt beschreibt den Tausch von `50ed96d`. Der Merge der Abnahme
(`a30e7f3`, #307) hat dann die breitere Messung geliefert**, und weil sie
dieselbe Behauptung besser stützt, steht sie hier statt in einem dritten
Doku-PR, der einen dritten Container-Tausch gekostet hätte.

```
Deploy         12:09:23Z → 12:09:54Z   31 s
neuer Prozess  12:10:03.691Z
Zeuge ab       11:59:26Z, drei Pfade

/                   650 Anfragen   650 × 200
/api/health         650 Anfragen   650 × 200
/work/timseil-dev   650 Anfragen   650 × 200

✓ every answer was 200
```

**1 950 Anfragen, sechs der 650 Sekunden ohne Stichprobe.** Zum Vergleich: der
Lauf oben maß 180 Anfragen mit 3 von 60 Sekunden ohne Probe, der H3-Lauf 269
Anfragen über 269 Sekunden — und der fand ein Loch. Dieser ist die breiteste
Messung, die bisher gemacht wurde, und er findet keins. Die zehnte Behauptung
ebenfalls ein zweites Mal gestellt, gegen `a30e7f3`; der Weg steht in
`backlog.local.md`.

Zwei Zahlen aus demselben Lauf, beide klein, beide notiert:

- **`e2e` brauchte 10m34s gegen 3m54s im PR-Lauf, bei identischem Code.** Grün,
  aber die Streuung ist unerklärt. `make e2e` baut seinen Produktionsserver
  selbst; ein kalter Runner ist die naheliegende, nicht die belegte Erklärung.
- **`ops.lastDeploy.durationSec` sagt 669 s, der Job lief 31 s.** #242, vierte
  Sichtung. Die Reihe ist jetzt 284/22 (H3), 309/31 und 669/31 — die Zahl misst
  die Pipeline, und der Abstand wächst mit der Pipeline, nicht mit dem Tausch.

## Gefunden — aus der H4-Abnahme

- **Die Abschnitts-Kopfzeile ist bei 390 gequetscht.** `.sec` ist ein Flex mit
  `margin-inline-start: auto` auf der Meta; bei 390 bricht der Titel auf zwei
  Zeilen und die Meta drängt sich dreizeilig daneben. Das Blatt setzt sie mobil
  unter den Titel und kürzt sie dort — wir tragen eine Textfassung, also ist sie
  länger. Betrifft `.sec` und damit auch die Fallstudie, gehört deshalb nicht in
  eine Phase, die nur die Startseite anfasst. *(01.09.2026, H4-Abnahme)*
- **Mein Browser führt die `$RC`-Tauschskripte nicht aus.** Ursache offen. Es
  betrifft jede gestreamte Seite dieser Site und macht meinen interaktiven
  Browser als Abnahme-Werkzeug für Suspense-Grenzen unbrauchbar, bis es
  beantwortet ist. Der Produktionslauf über Playwright ist der Ersatz.
  *(01.09.2026, H4-Abnahme)*
- **Das Runbook schreibt `301` für `www` und `http`, Produktion antwortet
  `308`.** Beides ist ein permanenter Redirect, die Zeile in Teil 4 stimmt
  trotzdem nicht mehr. *(01.09.2026, H4-Abnahme)*
- **`ops.lastDeploy.durationSec` sagt 309 s, der Deploy-Job lief 31 s.** #242,
  dritte Sichtung. Bei H3 waren es 284 s gegen 22 s. *(01.09.2026, H4-Abnahme)*

---

## Wo wir stehen — 01.09.2026, H4 gebaut: SYS.01 trägt seine Belege

**Branch `phase/h4-homepage-training-log`, nicht gepusht.** `/` zeigt 22 Tracks
in fünf Modulkarten, jede Zeile mit Zustandswort, Balken und Belegzeile, darunter
die Skala. Die Kopfzeile liest `SELF-TRACKED · 22 TRACKS · EVIDENCE: 01 SYSTEM ·
SOURCE: /api/training`, und jede dieser Zahlen kommt aus der Antwort.

### Lokal gemessen, gegen Produktion noch nicht

```
make check   grün
npm test     389   (von 364)
e2e          671 grün, 3 übersprungen, 0 rot   (von 599)
Orakel       30 Messungen Startseite (von 21), 7 abweichend
Bundle       143 580 B über 7 Dateien — Byte für Byte wie nach H3
```

**Das Byte ist wieder der Punkt.** Kein `'use client'` unter `components/home/`,
der Hover liegt in CSS, und die Zahl hat sich gegenüber H3 um null bewegt.

`bundle-size.sh` verweigert weiterhin die Klassifizierung (#301) — die
Gesamtzahl ist wie in H3 von Hand gemessen, aus derselben Liste, die das Skript
selbst aufbaut.

### Der stärkste Fund: die Galerie rendert unter einer kürzeren Kaskade als die Seite

`app/dev/layout.tsx` schreibt sich seit G7 selbst die Regel auf — *„a preview
that renders under a shorter cascade than the page is a preview of something
else"* — und lud `home.css` nicht, weil bis H4 nichts daraus in der Galerie
stand. Gefunden nicht beim Lesen, sondern weil eine Orakel-Messung
`display: block` von einem Grid ablas: `layout.css` war da (die Spaltenregel kam
an), `home.css` nicht (`display: grid` fehlte). **Der Kommentar war seit einer
Stufe richtig und hatte niemanden, der ihn brechen konnte.**

Zwei Funde hängen daran: dass das Rig ohne API läuft und SYS.01 dort das
Ausfall-Panel ist — also sechs der neun neuen Blatt-Messungen und die ganze
Zustands-Prüfung in die Galerie mussten (H2bs Fund, eine Seite weiter) —, und
dass die Galerie, einmal unter axe gestellt, mit einem eigenen `document-title`
ankam. Schwerwiegend, seit G7 da, nie angesehen.

### Am Bild gefunden, nicht am Quelltext

**In Serverreihenfolge steht `03 DATA` mit drei Tracks neben `04 DEVOPS` mit
sechs.** Gestreckt sind das 200 px leere Karte, und im Screenshot liest sich das
wie die 348 px Terminal-Körper in H3: nicht als Karte mit wenig darin, sondern
als eine, die nicht geladen hat. Das Blatt löst es durch Umsortieren
(`01 · 02 · 04 · 03 · 05`); wir behalten die Reihenfolge, weil auf dieser Seite
die Nummer die Reihenfolge ist, und geben jeder Karte ihre eigene Höhe.
`align-items: start`, eine Deklaration.

**Und der Pfeil klebte am Präfix.** `SHIPPED IN→ 02 TIMSEIL-DEV`: JSX setzt
zwischen zwei benachbarte Elemente kein Leerzeichen. Im Markup ist nichts
falsch, im Screenshot sofort.

### Was diese Abnahme nicht behauptet

**Bei 1440 gesehen, bei 390 nicht — und die Begründung dazwischen war zweimal
falsch.** Ich hatte behauptet, das Fenster komme auf dieser Maschine nicht über
1048 px (H3 sagte, es komme nicht darunter). Beides war dieselbe Fehlmessung:
`resize_window` meldet Erfolg und der Tiling-WM ignoriert es, der Bildschirm ist
2560 px breit, und die zweite Session bekam einfach ein 1425-px-Fenster
zugeteilt. **Der Rückmeldung geglaubt, statt `clientWidth` zu lesen** — genau
die Klasse Fehler, gegen die diese Seite gebaut ist, in meiner eigenen Messung.

Bei 1425 gesehen: drei Karten pro Reihe, sechs Spalten, Meta rechts bündig,
`03 DATA` (277 px) neben `04 DEVOPS` (446 px) in eigener Höhe, kein Überlauf.
**Das ist die 1440-Fassung**, weil der Content-Column `min(1160, vw − 80)` ist
und ab 1240 px konstant 1160 bleibt — nachgemessen, nicht gerechnet.

**390 bleibt ungesehen.** Die Breite ist im Rig belegt (`w390`, `coarse-390`),
im Browser nicht herstellbar.

**Die Dev-Server-Hängerei ist nicht erklärt.** Unter `make dev` blieb der
Streaming-Tausch mehrfach aus: beide Grenzen der Seite behielten ihren Fallback,
der echte Inhalt lag in `<div hidden>`, keine Konsolenmeldung. Es trifft auch die
H3-Insel, die seit einer Woche grün ist, und im Produktionsbuild passiert es
nicht — 670 e2e-Zusicherungen über sieben Breiten. Als Dev-Artefakt notiert und
**nicht weiterverfolgt**; die halbe Stunde aus H3 war die Warnung.

**Und einmal war ich selbst die Fehlmessung.** Der erste Blick zeigte zwei
`.trn` im Dokument und ich hielt den Tausch für kaputt — es war das Fenster
zwischen Fallback und Ersatz, das `streaming.ts` seit #279 in seinem Kopf
beschreibt. Dreimal dieselbe Familie, jetzt viermal.

### #245 gemessen — die ETag-Ersparnis am großen Körper

Gegen den laufenden Dev-Stack, beide Endpunkte, mit und ohne `If-None-Match`:

```
/api/health     264 B Körper + 295 B Kopf   →  304: 188 B Kopf, 0 B Körper
/api/training  2719 B Körper + 304 B Kopf   →  304: 188 B Kopf, 0 B Körper
```

Der große Körper ist das Zehnfache, die Ersparnis 2 835 B statt 371 B — 94 %
statt 66 %. **Und dieser Seite bringt sie nichts:** `/api/training` wird nie vom
Browser geholt, sondern einmal je Cache-Fenster vom Web-Container, und ein
gecachter Leser hat keinen Ort, einen Validator zwischen zwei Füllungen zu
halten (`readers.ts` sagt, warum). Die Ersparnis ist real für die öffentliche
API — Badge-Routen, jeder, der sie abruft —, nicht für die Auslieferung der
Seite. ADR 0009s Satz „das ETag ist die Ersparnis, die tatsächlich auf der
Leitung ankommt" braucht damit eine zweite Hälfte, keine Streichung. **#245 ist
gemessen; geschlossen wird er von dir.**

## Verschoben aus H4

- **Die Belegzeile kürzt bei mehreren Systemen nicht → H5/H6.** Das Mobil-Artboard
  zeichnet `RUNS IN → 02 · 03 · 04`, wo Desktop die Namen ausschreibt. Mit einem
  System sind beide Fassungen identisch, also gibt es heute nichts zu kürzen und
  keine Regel, die man an etwas prüfen könnte. Gehört zu #293 (zweite,
  kürzere Textfassung). *(01.09.2026, H4)*
- **`SYS.02` verlinkt nicht zurück → H5.** Das Blatt notiert es unter „Try next":
  welche Tracks laufen in diesem Projekt. Es braucht die Systemliste, die H5
  baut. *(01.09.2026, H4)*
- **Der `core`-Glow ist nicht gebaut → wenn das zweite System live geht.**
  `box-shadow: 0 0 6px rgba(0,229,255,.4)` ist die einzige Blattfarbe ohne
  Token, und kein Track ist `core`, solange es ein System gibt. Ein Token für
  eine unsichtbare Zeile wäre die falsche Reihenfolge. *(01.09.2026, H4)*
- ~~**Der Blick bei 390 steht aus.**~~ **Erledigt in der Abnahme**: gegen
  Produktion angesehen, eine Karte pro Reihe, Belegzeilen ohne Hover lesbar,
  Überlauf 0. Die Kopfzeile ist dabei als eigener Fund aufgefallen.
  *(01.09.2026, H4)*
- **`.trn-mod` hat keinen Eintrag im Inventar → offen.** `ModuleCard` steht in
  keinem Blatt; das Inventar kennt nur `SkillRow`. Gebaut ist sie trotzdem, weil
  eine Karte ohne Bauteil eine Karte in der Seite wäre. *(01.09.2026, H4)*

## Gefunden

- **Das Blatt schreibt für `learning` zwei Präfixe.** `TOUCHED IN → 02 RELAY
  (TOKEN SIGNING)` und `RUNNING IN → 04 TIMSEIL.DEV (UPTIME MONITOR)`, derselbe
  Zustand, dieselbe Spalte. `RUNNING IN` ist gewählt: `TOUCHED IN` sagt etwas
  über den *Anteil* des Systems, den der Track ausmacht, und den trägt keine
  Spalte. Design-Korrektur. *(01.09.2026, H4)*
- **Das Blatt zeichnet neun Zeilen `LEARNING`, die API sagt `QUEUED`.** ADR 0018
  §4 hat das entschieden und ausdrücklich aufgeschrieben, „damit die Zahl nicht
  in H4 ein drittes Mal auftaucht" — hier ist die Bestätigung, dass sie es nicht
  getan hat. *(01.09.2026, H4)*
- **`Evidence` trägt einen Slug, das Blatt zeigt einen Namen.** `02 TIMSEIL-DEV`
  gegen `02 TIMSEIL.DEV`, ein Zeichen. Der Slug ist, was `/work/timseil-dev`
  benutzt; den Punkt zu erfinden hieße, Slugs im Browser über einen zweiten
  Endpunkt auf Namen abzubilden, für Interpunktion. *(01.09.2026, H4)*
- **Die Kopfzeile des Blattes will `UPDATED [DATE]`, und es gibt keine Spalte
  dafür.** `generatedAt` ist die Uhrzeit der Antwort, nicht der Stand des
  Inhalts — `training.go` füllt es nach der ETag-Berechnung. Gestrichen; der
  Trainings-Log hat keinen Inhaltsstand, und ob er einen bekommen soll, ist eine
  Entscheidung und kein Rendering. *(01.09.2026, H4)*
- **`registry.ts` schuldete `ContributionGraph` an H4.** Er gehört zu SYS.03,
  also H5. Korrigiert; die `where`-Spalte („hero") bleibt, sie ist die
  Transkription eines Blattes, das älter als HOME.01 ist. *(01.09.2026, H4)*
- **Die Modulkarten hatten eine Stunde lang keine Ecken.** `home.css` setzt
  `--mark-color` und `--mark-len` auf `.trn-mod`, das Bauteil trug die Klasse
  `marks` nicht, die daraus die acht Gradienten zeichnet — Werte ohne Zeichner.
  Gefunden beim Selbst-Lesen des Diffs, nicht von einem Test: die Kartengeometrie
  hatte fünf Messungen und keine über die Ecken. Jetzt hat sie eine.
  *(01.09.2026, H4)*
- **`trainingMeta` hatte `finiteNumber` neu geschrieben statt importiert** — genau
  der Fehler, gegen den `lib/api/values.ts` angelegt wurde („zwei Kopien einer so
  kleinen Prüfung sind der Weg, auf dem die Kopien anfangen sich zu
  widersprechen"). Ebenfalls beim Diff-Lesen. *(01.09.2026, H4)*
- **Kein Test hält die `cacheLife`-Profile gegen den Contract.** Die API hält
  ihre vier Direktiven gegen das ausgelieferte Dokument
  (`TestCacheDirectivesMatchTheContract`), `next.config.ts` liest dieselben
  Zahlen von Hand ab — jetzt an drei Stellen. *(01.09.2026, H4)*

## Idee

- **Ein `align-items`-Blick pro Karten-Raster.** Zweimal in zwei Phasen war eine
  gestreckte Box der Fund, der nur im Screenshot sichtbar war (348 px Terminal,
  200 px Modulkarte). Keine Prüfregel — dafür fehlt der Vorfall, der sich
  benennen ließe —, aber eine Frage, die beim nächsten Raster gestellt wird.
  *(01.09.2026, H4)*

---

## Wo wir stehen — 01.09.2026, Triage nach H3: fünf Phasen eingeräumt

**Sechzehn Issues angelegt, vier Kommentare an bestehende, drei bewusst
verworfen, der Rest erledigt.** Die drei Tabellen am Dateiende waren seit der
G-Triage leer, während H1a, H1b, H2a, H2b und H3 sie gefüllt hätten — der
Notizblock war die eine Hälfte des Gedächtnisses und stand seit fünf Phasen
offen.

Das ist nicht das Ende der Stufe H — die geht bis H13. Es ist das Nachholen
einer Triage, die fällig war, weil ein Notizblock, den niemand einräumt, Dinge
ein zweites Mal finden lässt.

### Angelegt

| # | Woher | Was |
|---|---|---|
| #289 | H1a | `in_build` hat kein Zustandswort — fällig mit H6 |
| #290 | H1a | `uptime90d` ohne Abdeckungszahl, `Metrics.measuredDays` — fällig mit H5 |
| #291 | H1b | `selftest` flackert an `witness.sh`, einer von fünf |
| #292 | H2a | `.decision-table` hat keinen Konsumenten und kann so keinen bekommen |
| #293 | H2a | Das Mobil-Artboard führt eine zweite, kürzere Textfassung |
| #294 | H2a | Der Anfrageweg swipt bei 390 und versteckt vier Fünftel |
| #295 | H2a | Zwei Blattkorrekturen sind UI-Text, und die Korrekturtabelle sagt es nicht |
| #296 | H2a | Der Deploy-Gate prüft die Anwendung, nicht die Beobachtungsdienste |
| #297 | H2b | Rot steht ab dem ersten Ausfall zweimal auf der Fallstudie — M2 |
| #298 | H2b | Der Post-Mortem-Eintrag ist ein Name, kein Link — H9 |
| #299 | H2b | `prune-registry` hat die Bestandsaufnahme verweigert, niemand hat nachgezählt |
| #300 | H2b | Zwei Pins hinter der Welt, und kein Ökosystem hebt sie |
| #301 | H3 | `--st-dot` ist eine Größe und liegt außerhalb `tokens.css` |
| #302 | H3 | `bundle-size.sh` kann einen gemischten Chunk nicht zuordnen — ADR 0050 |
| #303 | H3 | Das 88px-Seitenraster ist Chrome, und die Chrome zeichnet es nicht |
| #304 | H3 | Ein Container-Tausch verliert manchmal eine Anfrage |

### Kommentiert, nicht geschlossen — der Tracker gehört dir

**#242** hat seine Phase überlebt: „decide with H2", H2 ist abgenommen, die
Entscheidung ist nicht gefallen. Vierte und fünfte Bestätigung dazu (284 s gegen
einen 22-s-Job). **#243** ist zweimal beantwortet und die Reparatur zweimal nicht
gebaut. **#257** ist in H3 erledigt — Vorschlag schließen. **#237** hat eine neue
Zahl: 143 580 B, ein Byte weniger als vor der Seite.

### Bewusst verworfen, mit Begründung

- **`scrollWidth` 417 gegen `clientWidth` 390 im coarse-Projekt.** Die Fallstudie
  meldet dieselben Zahlen wie die Startseite, also ist es die Viewport-Emulation
  des Rigs und kein Inhalt. Die Überlauf-Prüfung sitzt deshalb in den
  Breiten-Projekten mit feinem Zeiger, wo die Zahlen sauber sind. Kein Produkt-
  Fehler, kein Issue.
- **`.sec` trägt im Blatt 38px, gebaut sind 34.** Das ist kein offener Punkt,
  sondern eine eingetragene Orakel-Abweichung mit Grund — die Klasse
  `spacing-scale`. Ein Issue daneben wäre eine zweite Buchführung über dieselbe
  Entscheidung.
- **Die zwei Acht-Pixel-Abweichungen aus H2b.** H3 hat den Fall beantwortet, statt
  ihn zu dehnen: der Text von `spacing-scale` sagt jetzt acht und nennt die
  Stelle, an der die Linie gezogen wurde, und drei neue Klassen tragen den Rest.

### Erledigt

`.cs-hero` (H3 entfernt, nach drei Verschiebungen) · `settled()` wartet auf alle
Regionen (#279, und H3 hat die Blatt-Prüfung nachgezogen) · das Sitemap-Datum
(#282) · die Abnahme-Praxis gegen den lokalen Produktionsbuild (seit H2b gelebt,
in H3 wieder) · die Galerie im Testlauf (benannt statt bemerkt) · `.deploy-strip`
und die zwei Bildplatzhalter (H5 bzw. K2 zugeordnet) · die sieben Verschiebungen
aus H3 (jede mit Phase).

### Was die Triage selbst ergeben hat

**Der zweite Zeugenlauf war sauber, und das ändert einen Fund.** Nach `0ad050f`
hatte `/` eine Anfrage ohne Verbindung; nach `5be5180`, vierzig Minuten später,
242 von 242 auf beiden Pfaden. Ein Lauf hätte „der Tausch hat ein Loch" gesagt,
zwei sagen „manchmal". Das ist ADR 0056 von der anderen Seite, und #304 ist
entsprechend als Messaufgabe formuliert und nicht als Reparatur.

**Zwei Pins sind seit dem 31.08. unverändert hinten.** Der Fund war nicht
verfallen, er war nur nicht aufgeschrieben, wo jemand ihn wiederfindet.

---

## Vorher — 01.09.2026, H3 abgenommen: die Startseite steht, und der Tausch war nicht sauber

**#287 gemergt, `0ad050f` in Produktion.** `/` trägt Hero, Terminal-Rahmen und
die vier Marker. Die Entwicklungs-Schale aus F1b ist weg — auch aus dem
Dokploy-Runbook, das sie wörtlich zitiert hat.

### Der Zeuge stand vor dem Tausch, und er hat etwas gefunden

```
05:55:46Z  merge 0ad050f (#287)      06:00:09Z  deploy-Job startet
05:56:33Z  Zeuge gestartet           06:00:31Z  deploy-Job fertig, 22 s
                                     06:00:48Z  neuer web-Prozess
```

269 Sekunden, eine Anfrage pro Sekunde und Pfad:

```
/            269 Anfragen   268 × 200   1 × keine Verbindung
/api/health  269 Anfragen   269 × 200

✗ dieser Lauf zeigt keinen sauberen Deploy
```

**Der Ausfall liegt bei Anfrage 250**, also etwa 06:00:43Z, und die nächste
Antwort kommt bei 254. Der Container meldet sich als hochgekommen um
**06:00:48.417Z** — die beiden Messungen decken sich, und damit ist das Loch der
Tausch des `web`-Containers und nichts anderes. `api` blieb durchgehend oben,
weil sein Container in diesem Fenster nicht angefasst wurde.

**Das ist kleiner als der Vorfall, für den `witness.sh` gebaut wurde** — der
Rollback-Drill vom 22.08. maß rund zehn Sekunden 404 —, aber es ist nicht null,
und der Zeuge sagt es beim Namen statt es zu runden. Die Frage, ob ein
Container-Tausch ohne Loch möglich ist (zweite Instanz, `start-first`), gehört
zu #143 und ist nicht in dieser Phase zu beantworten. **Aufgabe notiert, Zustand
gehört nicht hierher.**

### 10 von 10 Behauptungen

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**, beide Images
per Digest aus `0ad050f`. Die neunte und zehnte über die Panel-API, wie in H2b:
die laufenden Container tragen exakt die veröffentlichten Digests. **Der Weg
steht in `backlog.local.md`, nicht hier.**

`check-deployed.sh` kennt diesen Weg weiterhin nicht — der `--panel`-Zweig aus
der H2b-Notiz ist nach wie vor die Reparatur und nach wie vor nicht gebaut.

### Die Seite live, geklickt statt gelesen

```
/ · /de · /fr        200    SYS.01 SYS.02 SYS.03 SYS.04, aufsteigend
api-Zeile            ● LIVE  (im Rohtext stehen Platzhalter und Antwort, sichtbar ist die Antwort)
Sitemap              6 URLs — Startseite und Fallstudie, je drei Sprachen
Unterressourcen      15, davon 0 nicht 200
WORK → aus SYS.02    landet auf /work
bei 1048 px          .hero ist kein Grid mehr, Überlauf 0, H1 62, kein Menüknopf
```

Der 1080-Schalter ist damit **an der Seite** belegt und nicht nur im Rig.

### Was diese Abnahme nicht behauptet

**Bei 390 wurde in Produktion nicht geklickt.** Das Fenster ließ sich hier nicht
unter 1048 px verkleinern. Die schmalen Breiten sind gegen denselben Build im Rig
gemessen — 592 Zusicherungen über zehn Projekte, das coarse-Projekt eingeschlossen
—, und der Digest belegt, dass es dieselben Bytes sind. Aber gesehen habe ich es
dort nicht.

**Eine halbe Stunde ging an eine Fehlmessung.** `querySelectorAll(".term")`
liefert nach dem Streaming-Tausch zwei Treffer, und ich habe den falschen für den
sichtbaren gehalten und daraus geschlossen, die Seite zeige dauerhaft
`— NO DATA`. Die Fallstudie zeigt dieselben zwei Treffer und rendert seit zwei
Tagen korrekt; ein Screenshot hat es in einem Zug beantwortet. **Die Lehre ist
die des Zeugen, eine Ebene höher: eine Zusicherung über den DOM ist kein Ersatz
für einen Blick, wenn die Frage lautet, was ein Besucher sieht.**

**`ops.lastDeploy.durationSec` sagt 284 s, der `deploy`-Job lief 22 s.** Das ist
#242, unverändert offen und jetzt zum zweiten Mal sichtbar: die Zahl misst die
Pipeline, nicht den Tausch.

---

## Vorher — 01.09.2026, H3 gebaut: die Startseite hat einen Inhalt

**Branch `phase/h3-homepage-hero`, zwölf Commits, nicht gepusht.** `/` trägt
Hero, Verfügbarkeits-Zeile, Terminal-Platzhalter und die vier Marker `SYS.01`
bis `SYS.04`. Die Entwicklungs-Schale aus F1b ist weg.

### Lokal gemessen, gegen Produktion noch nicht

```
make check   grün
npm test     354   (von 347)
e2e          592 grün, 3 übersprungen, 0 rot   (von 479)
Orakel       zwei Dateien: 50 Messungen Fallstudie · 21 Startseite, 6 abweichend
Bundle       143 580 B — ein Byte WENIGER als H2b
```

Das Byte ist der Punkt: die ganze Seite bringt **kein Client-Bauteil** mit.
Kein `'use client'` unter `components/home/`, keine Abhängigkeit, und der
einzige Aufruf an die API steht in einer Server Component.

Die drei Übersprungenen sind einer: die Nav-Prüfung „kein Eintrag ist die
aktuelle Seite" unterhalb von 900, wo die Desktop-Nav gar nicht gerendert wird.
Sie sagt das im Testnamen.

**Was noch aussteht:** die Abnahme gegen Produktion als eigener PR — Zeuge vor
dem Tausch, `check-deployed`, Seite geklickt statt gelesen, `QUICKSTART_ORIGIN`
auf den Branch, Uhrzeit mit `date -u`. Und **nur** die Ansprüche, die von außen
kommen müssen; das Rig läuft gegen den lokalen Produktionsbuild.

### Der stärkste Fund: ein Test über das Menü hat einen Fehler im Hero gemeldet

`mobile-menu.coarse.spec.ts` fiel deterministisch, drei Läufe von drei, in einem
Commit, der die Chrome nicht angefasst hat. Gegen `main` gegengeprüft: dort grün.

Die Kette hat vier Glieder. `.st` trägt `white-space: nowrap` — richtig für ein
Zustandswort, und der Hero hat einen ganzen Satz in dieselbe Box gestellt. Bei
390 konnte er nicht umbrechen, also lief die Seite waagerecht über. Ein
waagerechter Überlauf verbreitert unter Mobil-Emulation den Layout-Viewport, der
modale Dialog ist `width: 100%`, und der Schließen-Knopf landete bei x = 391 in
einem 390px-Fenster.

```
BEFORE  clientWidth 390   innerWidth 485   canScroll true
AFTER   close.x 390.98    bar.width 485
```

Reparatur: zwei Deklarationen. Der Fund ist aber nicht die Reparatur, sondern
**wo die Zusicherung sitzt**. Die, die rot wurde, war drei Bauteile von der
Ursache entfernt und zeigte auf das Menü. Wäre das Signal schwächer gewesen —
einer von fünf statt drei von drei —, hätte die ehrliche Lesart „der Menü-Test
ist unzuverlässig" gelautet, und sie wäre falsch gewesen. `home.spec.ts` hat
jetzt die Zusicherung, die die Ursache benennt: `scrollWidth <= clientWidth`, an
allen sieben Breiten. Nimmt man die Reparatur zurück, wird sie bei 390 rot und
bleibt bei 1440 grün — genau die Form, die der Fehler hatte. Post 011, ADR 0058.

**Und der Grund, warum es nie vorher passiert ist:** `chrome.css` beschreibt den
Nachbarfall seit G3 in einem Kommentar — die Sperre fordert die Breite einer
klassischen Bildlaufleiste zurück, „unsichtbar dort, wo das Menü lebt", weil
Touch-Leisten Overlays ohne Breite sind. Im Rig sind sie es nicht, und bis H3
war `/` zu kurz zum Scrollen. **Die Startseite ist die erste Seite, die diese
Bedingung überhaupt herstellt.** Der Kommentar war nicht falsch über das, was er
prüfen konnte.

### Am Bild gefunden, nicht am Quelltext

**Die 348 px des Blattes für den Terminal-Körper sind gebaut und wieder
entfernt worden.** Die Begründung fürs Behalten war `.st-wait`s eigene Regel —
eine Wartefläche hält die Höhe, die die Antwort brauchen wird. Sie trägt nicht:
`.st-wait` hält zwei Sekunden, dieser Rahmen steht vier Phasen. Im Screenshot
sind 348 px leerer Kasten kein wartendes Bauteil, sondern eine Fläche, die
aussieht, als sei sie nicht geladen.

**Und `.st-word` erbt seine Type.** In der Meta-Leiste richtig, wo der Block
ringsum die Größe setzt; in einem Absatz nicht — `AVAILABLE` stand in der
Textschrift bei 15px, wo das Blatt Mono 11 zeichnet. Gefunden beim **Schreiben**
des Orakel-Eintrags für Zeile 74.

**Der Ausgang aus dem Leerzustand war 50,86 × 15.** `layout.css` hebt jedes `a`
unter `pointer: coarse` auf 44 × 44, und `min-height` gilt nicht für eine
nicht-ersetzte Inline-Box. Die Regel war da, hat das Element getroffen und nichts
getan. Das ist K-27 von der anderen Seite: dort fehlte die Deklaration und der
Grep sah sie nicht, hier ist sie da und die Box nimmt sie nicht an. **Ein Grep
hätte einen Durchgang gemeldet.**

### Drei Entscheidungen, die sonst wiederkommen — ADR 0058

1. **Ein Bauteil einer späteren Stufe wird als Fläche gebaut, nicht als
   abgeschaltetes Bedienelement.** Kein `<input>`, kein Prompt, keine
   Boot-Zeilen — die acht des Blattes sind vier erfundene Zahlen. Die Frage
   kommt in H5, H6, H10 und J1 wieder.
2. **Der große Punkt im Hero ist Dekoration.** K-14 verlangt ihn,
   `words.test.ts` verbietet ihn („gives a dot to every state that makes a
   claim, and to no other" — niemand misst, ob ich verfügbar bin). Aufgelöst
   über die Naht, die `state.css` ohnehin zieht: `.st-dot` ist Geometrie,
   `data-dot` ist die Behauptung. `MARKS` bleibt unberührt.
3. **Die korrelierte Insel zieht um, statt zu sterben.** Sie ist jetzt die
   `api`-Zeile des Terminal-Rahmens — „simulierte Oberfläche, echte Daten" ist
   die Definition, die der Bauplan für J1 aufschreibt.

### `spacing-scale` hat seinen Text korrigiert bekommen, nicht seine Reichweite

Die Klasse behauptete wörtlich „The largest single difference is 4px". H2b hatte
sie längst auf acht gedehnt, und das Hero-Padding liegt zwölf daneben. Der Satz
wäre still falsch geworden — dieselbe Klasse wie #284. Jetzt sagt er acht und
nennt die Stelle, an der die Linie gezogen wurde; `hero-rhythm`, `mono-scale`
und `placeholder-height` tragen, was er nicht mehr trägt.

---

## Verschoben aus H3 — eingeräumt in der Triage nach H3

- **`cvHint` pro Route → J2.** Das Blatt will auf `/` `CV → TERMINAL cv` statt
  `CV → TERMINAL ON / : cv`. **Beide Fassungen behaupten bis J1 ein Terminal,
  das Eingaben annimmt** — die heutige Langfassung genauso. Kürzen kostete eine
  zweite Client-Insel (`usePathname`) und machte die Zeile nicht wahrer; mobil
  verlangt das Blatt zusätzlich `CV → cv.pdf`, und die PDF liefert K2. Die ganze
  Zeile gehört dorthin, wo `cv`, die PDF und das read-only-Terminal
  zusammenliegen. *(01.09.2026, H3)*
- **Mobil-Schublade des Terminals → J2.** Das Blatt zeichnet bei 390
  `▸ TS://TERMINAL — TAP TO OPEN — DOCKS AS DRAWER`. In H3 öffnet sie nichts.
  Gebaut ist stattdessen dasselbe Panel, das bei 720 seinen Körper verliert: ein
  Bauteil statt zweier, kein neuer Schalter. *(01.09.2026, H3)*
- **Ambient-Punktraster → I3.** Der Bauplan führt es dort, das Blatt stellt es
  selbst hinter `<sc-if ambientOn>`. Dazu drei harte Gründe: `tn-drift 90s` wäre
  eine Dauer und `rgba(0,229,255,.5)` eine Farbe außerhalb `tokens.css`
  (Invariante 8), und `left:-140px; right:-140px` reißen ab 1240 abwärts 100 px
  Überhang pro Seite auf — das Artboard hat `overflow:hidden`, die Seite nicht.
  Ohne die Ebene braucht H3 **null neue Tokens**. *(01.09.2026, H3)*
- **`data-decode` / Scramble der Headline → I1.** Mit der Falle, die I1 selbst
  notiert: der dekodierte Text muss der Komponente gehören, die ihn anzeigt. H3
  rendert den Endzustand, und der ist der Ruhezustand. *(01.09.2026, H3)*
- **Vierte Sweep-Kante auf `/` → H5.** 560 bewegt auf der Startseite nichts;
  `.sys-row` und `.log-row` kommen mit SYS.02 und SYS.04. `HOME_SWITCHES` ist
  `[1080, 900, 720]` und sagt im Kommentar, welche Phase die vierte bringt.
  *(01.09.2026, H3)*
- **Sektions-Metas mit Zahlen → H4 / H5.** `22 TRACKS`, `02 SYSTEMS`,
  `LATEST 03`, `SOURCE: /api/training`, `UPDATED [DATE]`. Zahlen, die diese
  Phase nicht hat; H2a hat die Regel schon geschrieben. *(01.09.2026, H3)*
- **Das 88px-Seitenraster → offen, vermutlich G3-Nachzug.** Die Blätter zeichnen
  es hinter jeder Seite, nicht nur hinter der Startseite. Es ist Chrome, G3 hat
  es ausgelassen, und `--grid` hat seit G1 einen Token und keinen Konsumenten.
  Nicht in H3 gebaut, weil es alle zehn Seiten ändert. *(01.09.2026, H3)*

## Gefunden

- **`bundle-size.sh` verweigert die Klassifizierung, und es hat den Fall
  vorhergesagt.** Der Kommentar sagt seit G7: „Stage H can produce one by
  putting a page component next to a framework import; better loud here than a
  quietly wrong total." Genau das ist eingetreten: ein Chunk hält jetzt
  `next/link` **und** unsere sieben Client-Bauteile der Chrome. Ursache ist
  benannt und nicht vermutet — eine Server Component, die `<Link>` rendert,
  macht `next/link` zu einem Client-Reference-Eintrag *dieser Seite*, und
  Turbopack legt ihn zu den vorhandenen. Die Fallstudie tut dasselbe seit H1
  (`CaseCrumb`, `NextSystem`); das Werkzeug misst nur `/`, deshalb fällt es erst
  jetzt auf. **Nicht umgangen und das Markup nicht danach geformt** — ein
  Produkt nach einem Messwerkzeug zu biegen ist die falsche Richtung. Die
  Gesamtzahl ist von Hand gemessen (143 580 B über 7 Dateien), weil sie von der
  Klassifizierung nicht abhängt. Zu entscheiden gehört sie zu ADR 0050: wie wird
  ein gemischter Chunk zugeordnet, wenn Turbopack ihn so legt? *(01.09.2026, H3)*
- **Die Blatt-Prüfung wartete auf eine von fünf Suspense-Grenzen.**
  `case-study.sheet.spec.ts` prüfte `.cs-crumb` auf `toHaveCount(1)` inline,
  während `streaming.ts` seit #279 alle fünf hält — dieselbe Familie, das dritte
  Mal. Repariert beim Parametrisieren von `settled()`. *(01.09.2026, H3)*
- **Beide Routen melden bei 390 im coarse-Projekt `scrollWidth` 417 gegen
  `clientWidth` 390** — die Fallstudie genauso wie die Startseite, also
  Emulation des Rigs und nicht Inhalt. Von keinem Test je gefragt. Die
  Überlauf-Prüfung sitzt deshalb in den Breiten-Projekten mit feinem Zeiger.
  *(01.09.2026, H3)*
- **`--st-dot: 7px` steht in `state.css`, nicht in `tokens.css`.** Invariante 8
  sagt, keine Größe außerhalb `tokens.css`. Bestandsaufnahme aus G6, nicht von
  H3 verursacht — der Hero-Punkt reicht die Variable durch, statt eine zweite 7
  zu schreiben. Kandidat für die H-Triage. *(01.09.2026, H3)*
- **Ein Inline-Style schlägt jede Media Query.** Die `gap`-Regel für die
  Theme-Felder war korrekt und wurde nie angewendet, weil `gap` als
  `style={{...}}` auf dem Element stand. Der Test sagte 19 mit der Regel im
  Stylesheet. Der Basiswert liegt jetzt in `chrome.css`. Beantwortet **#257**
  über die Abstands-Ausnahme in WCAG 2.5.8, ohne etwas umzuzeichnen.
  *(01.09.2026, H3)*
- **`.cs-hero` ist entfernt.** Dreimal verschoben (H1a, H2a, H2b). H3 baut den
  letzten Hero dieser Seite, und der ist `.hero` — es gibt keinen Kandidaten
  mehr für eine dritte Hero-Geometrie. Der Sweep bleibt bei 79 Zusicherungen,
  was belegt, dass die Regel wirklich keinen Konsumenten hatte.
  *(01.09.2026, H3)*
- **Ohne Konsumenten, benannt statt bemerkt:** `.terminal-input`
  (`layout.css`, J2) · `.sys-row`, `.log-row` (H5) · `.deploy-strip` (H5,
  unverändert aus H2b) · `.decision-table` (Issue-Kandidat, unverändert aus
  H2a). *(01.09.2026, H3)*
- **#242 hat seine Phase überlebt.** „decide with H2" — H2 ist abgenommen, die
  Entscheidung ist nicht gefallen. *(01.09.2026, H3)*
- **Die H-Triage steht weiter aus.** Die drei Tabellen am Dateiende sind seit
  der G-Triage leer, während H1a bis H3 jetzt fünf Session-Abschnitte gefüllt
  haben. Genau die Lage, vor der diese Datei im Kopf warnt.
  *(01.09.2026, H3)*

---

## Vorher — 31.08.2026, H2b abgenommen: 10 von 10, zum ersten Mal seit Stufe F

**#285 gemergt, `761f357` / `v0.18.0` in Produktion.** `/work/timseil-dev` trägt
`.01` bis `.05`. Die Fallstudie ist vollständig.

### Der Deploy war die Abnahme, und der Zeuge lief vorher

```
20:39:44Z  merge 761f357 (#285)       20:44:06Z  deploy ok, 259 s
20:40:28Z  Zeuge gestartet            20:44:25Z  neuer Prozess, v0.18.0
```

Der Zeuge stand **vier Minuten vor dem Tausch** und lief 252 s durch:

```
/            252 Anfragen   252 × 200
/api/health  252 Anfragen   252 × 200
```

Kein Besucher hat in diesem Fenster einen Fehler gesehen.

### Die neunte und zehnte Behauptung — #243 ist beantwortet

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**, beide Images
per Digest aus `761f357`.

Und dann doch: **die neunte und zehnte Behauptung sind gestellt worden.** Nicht
über `--host` — das braucht `docker` auf der Maschine, und der Weg dorthin ist
seit #140 zu —, sondern über die Panel-API, die für F3 schon benutzt wurde. Die
laufenden Container tragen beide den **veröffentlichten Digest**.

```
10 von 10 Behauptungen
```

Zum ersten Mal seit Stufe F. Damit ist belegt, was der Klon nur folgern kann:
die laufenden Container sind die Bytes, die die Pipeline gebaut, gescannt und
signiert hat. **Der Weg steht in `backlog.local.md`, nicht hier.**

Die Antwort auf #243 ist damit kein „jede Stufe statt jede Phase", sondern:
`check-deployed.sh` kennt genau einen Weg zu dieser Behauptung, und der ist von
hier aus versperrt. Deshalb wurde sie fünfmal ausgelassen. Ein zweiter Zweig im
Werkzeug wäre die Reparatur — Aufgabe unten, Zustand lokal.

### Die Seite live, an drei Breiten geklickt

```
/work/timseil-dev        200    sec-01 … sec-05
/de/work/timseil-dev     200    dieselben fünf
/fr/work/timseil-dev     200    dieselben fünf

91 Zellen · 82 nodata · 9 ok · 13 Spalten · 7 Stufen · 4 Spuren · 2 Ergebnisplatten
Rhythmus  96/96/96/96 bei 1440, 1024 und 390      Überlauf  0
stale     keine der neun Zeichenketten            4xx/5xx-Unterressourcen  0
```

Der API-Querschnitt zur selben Zeit, damit die Seite gegen ihre Quelle steht:

```
state live · window 91 · stack 11 · days 91 (82 nodata, 9 ok)
incidents 0 · deploys 83 · uptime 100 · p95 46,8 ms · errorRate 0
Pipeline-Median 249 s
```

**Die Kachel heißt jetzt `PIPELINE · MEDIAN`**, und 249 s ist genau das: der
ganze Lauf, Wartezeit inklusive. #242 bleibt offen — die Hälfte, die diese Phase
schließen konnte, war die Beschriftung.

### Ohne JavaScript — #244 bekommt eine Region dazu, und sie fällt ehrlich aus

Gemessen gegen Produktion, mit und ohne JS:

```
mit JS    91 Zellen sichtbar   „OPERATION · 91 days (13 weeks) …"
ohne JS    0 Zellen sichtbar   „OPERATION · — NO DATA"
```

Der Platzhalter bleibt stehen, wie #244 es beschreibt. **Kein falscher Wert, nur
ein fehlender** — die Kopfzeile sagt den Platzhalter und nicht „0 days
(0 weeks)", was die erste erfundene Zahl auf einer Seite gegen erfundene Zahlen
gewesen wäre. Pipeline (7 Stufen) und Ergebnis (2 Platten) stehen ohne JS
vollständig da, weil sie außerhalb der Suspense-Grenze liegen.

### Was diese Abnahme nicht behauptet

**Die Kerbe ist in Produktion nicht auslösbar.** `incidents: []`, also hat das
Raster null Tab-Stopps und der Vorfall-Log zeigt seinen Leerzustand. Dass ein
Klick funktioniert, ist gegen die **Galerie** gemessen und nicht gegen die
Fallstudie — dort gibt es nichts zu klicken, und das ist der ehrliche Zustand.

---

## Vorher — 31.08.2026, H2b gebaut: die Seite ist vollständig

**Branch `phase/h2b-case-study-operations`, sechs Commits, nicht gepusht.**
`/work/timseil-dev` trägt `.01` bis `.05`. Der Schnitt aus ADR 0055 ist zu, das
Abbruchkriterium unten hat nicht gegriffen.

### Lokal gemessen, gegen Produktion noch nicht

```
make check   grün
npm test     347   (von 327)
e2e          479 grün, 0 rot, zehn Projekte
Orakel       50 Messungen, 13 abweichend   (von 39 / 9)
Bundle       143 581 B — Byte für Byte wie H2a
```

Am gebauten Bild an allen sieben Breiten: **kein waagerechter Überlauf**,
Rhythmus **96/96/96/96** und keine Lücke null, 91 Zellen in 13 Spalten zu 15 px.
Geklickt: eine Kerbe landet auf `#inc-001`, genau ein `:target`.

**Was noch aussteht:** die Abnahme gegen Produktion als eigener PR — Zeuge vor
dem Tausch, `check-deployed`, Seite geklickt statt gelesen, `QUICKSTART_ORIGIN`
auf den Branch, Uhrzeit mit `date -u`.

### Der stärkste Fund: zwei Tests waren grün, weil nichts da war

Das Rig fährt einen Produktions-Build **ohne API** — genau die Bedingung, unter
der die Leerzustände geprüft werden. Also ist das Raster leer, und zwei
Zusicherungen über Zellen liefen null Mal und waren grün.

**Die dritte fiel durch, und der Unterschied war eine Zeile.** Sie begann mit
`expect(shape.nodata).not.toBeNull()` — nicht aus Umsicht, sondern weil der Wert
nullable zurückkam und der Typprüfer eine Wache wollte. Das Experiment hat sich
selbst gefahren: dieselbe Datei, dieselbe leere Seite, innerhalb einer Stunde
geschrieben, und genau die eine mit der Anwesenheitsprüfung wurde rot.

Der Ort, an dem diese Zustände existieren, war schon da: die **Galerie** aus G7
zeichnet jedes Bauteil ohne API. Alle drei Tests sind dorthin umgezogen, das Rig
öffnet die Route mit `DEV_GALLERY=1`. Post 010, ADR 0057 §4.

### Am Bild gefunden, nicht am Quelltext — zwei Stück

- **Der `selected`-Zustand war unsichtbar.** Die erste `:target`-Regel verschob
  drei Ränder von 10 % Stahl auf 35 % Cyan. Eine echte Änderung im Stylesheet,
  die jeder Test *der Regel* gefunden hätte — nebeneinander gestellt sah man
  keinen Unterschied. Jetzt ein `outline`, wie das Blatt selbst auswählt, und der
  Test vergleicht **zwei Einträge** statt eine Deklaration zu prüfen.
- **Die Pipeline war bei 390 ein Absatz.** `border-inline-end` je Kasten teilt
  die Zeile bei 1440 und gar nichts bei einer Spalte. Jetzt 1 px `gap` über der
  Containerlinie — teilt in beide Richtungen, bei jeder Spaltenzahl. Das
  Mobil-Artboard bestätigt die Absicht mit `border-bottom` je Stufe.

### Eine Zahl in meinem eigenen Text war falsch

Der erste Entwurf von Post und ADR sagte **drei** hohle Tests. Der Lauf sagt
zwei: `a day without a measurement is never a filled cell` stand unter den
Fehlschlägen, nicht unter den grünen. Gefunden beim Nachzählen vor dem
Veröffentlichen, korrigiert in Post, ADR und beiden Commit-Nachrichten — nichts
war gepusht.

Das ist dieselbe Fehlerklasse, über die der Post handelt, eine Ebene höher: eine
Zahl, die plausibel war und die niemand nachgezählt hatte.

### Zwei Regeln, die H2b bestätigt hat

- **`.deploy-strip` bekommt weiterhin keinen Konsumenten.** Dritte Anwendung der
  H1a-Regel, diesmal mit dem Ergebnis, dass die Regel *keinem* Abschnitt
  zugewiesen wird: das Blatt zeichnet den Balken unter SYS.03 der Startseite,
  nicht in `.04` der Vorlage. Gehört zu H5.
- **`.decision-table` und `.cs-hero` bleiben ohne Konsumenten.** Unverändert
  offen aus H1a/H2a.

---

## Vorher — 31.08.2026, H2b begonnen: der Schnittpunkt, bevor er gebraucht wird

**Branch `phase/h2b-case-study-operations`.** `.04 OPERATIONS` und `.05 RESULT`,
wie ADR 0055 die Phase geschnitten hat.

### Das Abbruchkriterium steht hier, weil es hinterher eine Rechtfertigung wäre

Die Phase fasst **22 Code-Dateien plus 4 Dokumente** an — gezählt, nicht
geschätzt. Das liegt über der Richtgröße von ~15 aus dem Phasenzuschnitt, und
der Bauplan beantwortet den Widerspruch selbst: „Der Maßstab ist **Kopplung**,
nicht Anzahl." `.05` fasst fünf derselben Dateien an wie `.04` — `types.ts`,
`timseil-dev.ts`, `en.ts`, `page.tsx`, `case.css` —, und „beide Phasen fassen
dieselben Dateien an" ist die linke Spalte derselben Tabelle: **zusammenlegen**.

Bleibt der Auslöser, den der Bauplan wirklich nennt: „Läuft Claude Code mitten
in einer Phase in die Kompaktierung, war sie zu groß — teil sie und notier es."

> **Abbruch, wenn eins davon eintritt:**
> 1. Kontext-Kompaktierung mitten in der Phase, **oder**
> 2. ein Bauteil stellt sich als `'use client'`-pflichtig heraus.
>
> Dann geht `.04` allein als PR raus, `.05` wird **H2c**. Der Schnitt liegt
> wieder dort, wo die Seite nach dem Merge vollständig ist: `01 02 03 04` ist
> eine Seite, `01 02 03 05` wäre eine mit einem Loch — dasselbe Argument, mit
> dem ADR 0055 zwischen `.03` und `.04` geschnitten hat.

Warum das vorher dasteht und nicht nachher: ein Abbruchkriterium, das erst
formuliert wird, wenn der Abbruch schon passiert ist, ist keine Entscheidung
mehr, sondern eine Beschreibung. Dieselbe Klasse wie die Sondenkadenz und der
`-race`-Fund, die drei Tage als Issue dastanden und trotzdem als „neu" gemeldet
wurden — der Notizblock hilft nur, wenn er **vor** dem Bedarf beschrieben ist.

### Was diese Phase nicht anfasst

Kein Go, kein SQL, keine Migration: `/api/systems/{slug}` liefert `window`,
`days[]`, `incidents[]` und `deploys[]` seit Stufe C. H2b ist Frontend.

---

## Vorher — 31.08.2026, eine Stichprobe, aus der niemand etwas schließen kann

**Branch `fix/a-refusal-during-the-swap-is-not-a-verdict`.** Der `deploy`-Job von
`499d284` (#281) ist rot, und die Seite war zu keiner Sekunde unten.

### Was gemessen wurde, bevor irgendetwas geglaubt wurde

```
14:38:07.559  dokploy accepted the deploy
14:38:07.949  /api/health answered 403      ← erste Stichprobe, 0,39 s später
14:38:36.474  der neue Prozess kam hoch     ← 28 s nachdem der Gate aufgab
```

`check-deployed` danach: **8 Ansprüche, 1 von hier nicht stellbar**, Produktion
auf `499d284`, beide Routen 200. Der Deploy hat funktioniert; nur seine
Bestätigung wurde abgewiesen.

### Der Fund

**#271 hat zwei Dinge getan, und nur eines war die Reparatur.** Das Urteil —
kein Rollback, keine Zeile in `deploys`, Exit 2 — war es. Der Sofort-Abbruch bei
einer Abweisung war die Zugabe, begründet mit „eine Abweisung ist kein
hochkommender Container".

Dieses Argument hat jetzt sein Gegenbeispiel — aber nicht das, das ich zuerst
aufgeschrieben hatte. **Der Lauf sagt über die Abweisung fast nichts**, weil es
genau eine Stichprobe gibt: ob der 403 zwei Sekunden galt oder zwei Minuten,
steht nirgends. Der `--started`-Aufruf **vor** dem Deploy kam ebenfalls leer
zurück, was gegen die bequeme Lesart „das war nur das Tauschfenster" spricht; er
verschluckt aber jeden Fehler, also trägt auch das nichts.

**Das ist der Punkt.** Ein Werkzeug, das nach einer Stichprobe aufgibt, erzeugt
einen Datenpunkt, aus dem niemand etwas schließen kann — der Gate nicht und ein
Mensch hinterher auch nicht. Zwanzig Stichproben hätten die Frage beantwortet,
die dieser Lauf offenlässt. Das Budget ist das Instrument dafür, und es wurde
nicht benutzt.

**Repariert:** eine Abweisung beendet die Schleife nicht mehr. Sie wird gemerkt,
das Budget läuft weiter, das Urteil fällt am Ende. Antwortet die Anwendung
vorher korrekt, ist das ein Durchgang; wird am Ende immer noch abgewiesen, ist
es Exit 2 wie bisher. `deploy-gate.sh` bleibt unberührt. ADR 0056.

**Vorgeführt statt behauptet**, gegen eine Attrappe, die 403 antwortet, bis eine
Markierung erscheint — die Form, die ein Deploy haben *kann*:

```
alt   ✗ exit 2 nach 0,4 s
neu   ! /api/health answered 403 — waiting it out
      ✓ /api/health 200 · status ok · sha 1234abc
      ✓ / 200                                        exit 0 nach 6 s
```

Dazu: mit 20 s Budget und `timeout 1` beweist Exit 124, dass noch gesampelt
wird. Fünf Verify-Zusicherungen statt drei, und die 503-Gegenprüfung steht
unverändert — ein Ausfall bleibt ein Ausfall.

**Der Preis** sind die sechzig Sekunden, die #271 gespart hat, im Fall einer
dauerhaften Abweisung. Der Tausch ist richtig herum: ein Komfortgewinn, der
Fehlschläge erfindet, ist keiner.

### Was diese Runde nicht behauptet

**Die Ursache der Abweisung ist nicht hier.** Sie liegt vor der Anwendung, ist
Host-Zustand und steht in den privaten Notizen — dort gegen den Vorfall vom
30.08. gehalten, der dieselbe Signatur hatte.

**`ops.lastDeploy` nennt weiter `e4bc8d8`.** Die Zeile wurde absichtlich nicht
geschrieben; die Seite untertreibt damit ihren letzten Deploy, bis der nächste
durchgeht.

**`check-deployed` meldete „the site reports that deploy itself" trotzdem grün**
— über den Datensatz des vorigen Deploys. Das ist #243, heute zum zweiten Mal
sichtbar und weiter offen.

### Und eine Regel, gegen die ich selbst verstoßen habe

Die private Notiz vom 30.08. schließt mit einer Anweisung an die **nächste**
Abnahme: die Browser-Suite gegen den lokalen Produktionsbuild fahren, gegen
Produktion nur, was die Abnahme wirklich braucht. Ich habe heute die volle Suite
(349 Zusicherungen) gegen Produktion gefahren. Der zeitliche Abstand zum 403
beträgt 53 Minuten und ist damit deutlich größer als am 30.08. — die Korrelation
ist schwächer und bleibt unbewiesen. Die Anweisung stand trotzdem da, und ich
habe sie nicht gelesen. Sie steht als Idee seit dem 30.08. im Abschnitt unten
und gehört ab jetzt in den Ablauf, nicht in eine Ideenliste.

---

## Vorher — 31.08.2026, H2a abgenommen: die Klasse hieß Architektur und war Build

**#280 gemergt, `e4bc8d8` / `v0.17.0` in Produktion.** `/work/timseil-dev` trägt
`.01 .02 .03` — Problem, Architecture, Build. `.04 OPERATIONS` und `.05 RESULT`
sind H2b.

### Gegen Produktion abgenommen, 31.08.2026

Der Deploy nach dem Merge war die Abnahme, und er lief ohne Abweisung durch:

```
13:36:01Z  merge e4bc8d8 (#280)      13:40:24Z  deploy ok, 260 s
13:37:21Z  images gebaut             13:40:37Z  neuer Prozess, v0.17.0
```

**Der Zeuge war vor dem Tausch gestartet**, nicht danach:

```
/            32 Anfragen   32 × 200
/api/health  32 Anfragen   32 × 200
```

Kein Besucher hat in diesem Fenster einen Fehler gesehen.

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar.** Beide Images
per Digest aus `e4bc8d8`. `ops.lastDeploy` ist `{e4bc8d8, 13:40:24Z, 260 s, ok}`
— von Hand nachgelesen, nicht dem Werkzeug geglaubt.

**Die Seite live**, und das ist die Zeile, um die es dieser Phase ging:

```
/work/timseil-dev        200     drei Abschnitte, sec-01 sec-02 sec-03
/de/work/timseil-dev     200     dieselben drei
/fr/work/timseil-dev     200     dieselben drei

5 Stationen · 5 Spuren · 4 Entscheidungen · 4 Phasen · 10 Compose-Zeilen
Rhythmus  96 / 96 / 96 px bei 1440 und bei 390      Überlauf  0
stale     keine der sechs Zeichenketten
```

**Der Compose-Block stimmt Zeile für Zeile mit `compose-api.gen.json`** — die
Behauptung „nobody typed this block" ist damit nicht nur lokal geprüft, sondern
an dem Dokument, das ein Fremder abruft.

**Geklickt, nicht gelesen.** Das Rig gegen `https://timseil.dev`: **349/349**
über zehn Projekte — das neue `case-study.arch.spec.ts` an allen sieben Breiten,
dazu axe, Trefferflächen, Blattvergleich und der Layout-Sweep.

Der API-Querschnitt zur selben Zeit, damit die Seite gegen ihre Quelle steht:

```
state live · window 91 · stack 11 · days 91 (82 nodata, 9 ok)
incidents 0 · deploys 80 · uptime 100 · p95 5,3 ms · errorRate 0
```

### Was diese Abnahme nicht behauptet

**Die 260 s sind eine Pipeline-Dauer alter Lesart.** #242 definiert das Feld in
H2b um — die Wartezeit in der Actions-Queue fliegt raus. Hier steht die Zahl als
**Vorher-Wert mit ihrem Vorbehalt**; neben dem umdefinierten Feld notiert wäre
dieselbe Zahl irreführend.

**Der Sitemap behauptet ein falsches Änderungsdatum.** Der Fund dieser Abnahme,
unten unter „Gefunden", und die Korrektur ist ein eigener PR — ein
`docs(backlog):`-Commit, der den Sitemap verändert, trüge einen falschen Typ im
Titel.

### Der Schnitt, und warum er zwischen 03 und 04 liegt

H2 braucht drei Blätter und rund fünfunddreißig Dateien; der Bauplan teilt an
genau dieser Stelle selbst. Der Schnitt liegt aber nicht dort, wo „statisch
gegen gemessen" ihn hinlegen würde (`.02 .03 .05` gegen `.04`), sondern nach
`.03`: die Seite geht nach jedem Merge live, und `01 02 03 05` wäre für die
Dauer eines PRs eine Seite mit einem Loch.

### Der stärkste Fund: zwei der veralteten Blattstellen sind UI-Text

Die Korrekturtabelle in `docs/design/INDEX.md` führt „ohne Prometheus" als
Blattfakt. Beim Bauen stellte sich heraus, **wo** er steht: `Case Study 02`
liefert ihn als englischen Fließtext der Seite — „No metrics stack for one host
and three services." — und als Entscheidungszeile „Rejected: Prometheus and
Grafana — two more containers to patch for one host." Das sind keine
Annotationen an ein Bild, das sind Sätze, die veröffentlicht worden wären.

Der Unterschied ist wichtig genug für eine Regel: **eine Korrekturtabelle sagt,
dass ein Blatt falsch liegt, nicht ob die falsche Stelle eine Notiz oder eine
Zeile Copy ist.** Bei einer Notiz kostet das Übersehen nichts. Bei Copy
veröffentlicht es eine Falschaussage über den eigenen Stack, auf der Seite,
deren ganzes Argument ist, dass sie das nicht tut.

### `.cs-arch` ist die Build-Zeile, und der Name sagt das Gegenteil

`layout.css:39` trägt seit G1 `minmax(0,1fr) 420px · gap 60 · align-items:start`
ohne Aufrufer. Im `Case Study Template` steht diese Kombination **genau einmal**
— in `04.03 BUILD`, um den Compose-Block und die Phasenliste. Der
Architektur-Abschnitt hat gar keine zweispaltige Zeile.

Zweite Anwendung der H1a-Regel, und diesmal gegen einen Klassennamen statt gegen
ein Blatt: **widersprechen sich Entwurf und ausgeliefertes Stylesheet, hat das
Stylesheet recht.** ADR 0055.

### Am Bild gefunden, nicht am Quelltext — vier Stück

- **Die Phasenliste setzte ein Wort pro Zeile.** Der Zähler ist ein drittes
  Rasterelement, also landete der Fließtext in der 18-px-Ordinalspalte. Im Code
  unsichtbar, im ersten Screenshot sofort.
- **Der Compose-Block schnitt seine wichtigste Zeile ab.** `overflow-x: auto`
  versteckte das Ende der `image`-Zeile hinter einem Rollbalken. Jetzt `pre-wrap`.
- **Die Entscheidungstabelle las sich auf 390 als kaputt.** Seitlich scrollend,
  Zeilen so hoch wie ihre höchste Zelle: zwei magere Spalten mit 180 px Nichts
  dazwischen. Jetzt Karten — was das Mobil-Artboard ohnehin sagt („Tabelle wird
  zu Karten").

- **Die Seite hatte überhaupt keinen Abschnittsrhythmus**, und ein Abschnitt
  war der Grund, warum es niemand sah. H1 lieferte `.01` allein aus, mit den
  96 px von `.cs-metrics` darüber — die Lücke, die als „Abstand vor dem
  Abschnitt" las, war der Abstand *nach* der Kachelzeile. Mit `.02` und `.03`
  darunter: **0 px zwischen den Abschnitten und 0 px vor der Fußzeile.**
  Gemessen, nicht gesehen — fehlender Abstand fällt im Bild weit weniger auf als
  falscher. Jetzt `.cs-section`, 96 px, und eine Zusicherung, die prüft, dass
  alle Lücken gleich und keine null ist.

Alle vier hätte kein Typecheck, kein Lint und kein Unit-Test gefunden — und die
letzte auch kein Screenshot. Die Playwright-Regeln, die jetzt danebenstehen,
finden sie beim nächsten Mal.

### Gemessen, nicht geschätzt

Gegen `a063785` in einem zweiten Worktree gebaut, **beide auf Next 16.3.3**:

```
                main (a063785)        phase/h2a
  framework     134 403 B, 6 Dateien  134 403 B, 6 Dateien
  our code        9 178 B, 1 Datei      9 178 B, 1 Datei
  total         143 581 B             143 581 B
```

**Null Byte, Byte für Byte gleich.** Zwei Abschnitte, vier Bauteile, kein
Client-Bauteil, kein neuer Upstream-Aufruf, kein zusätzlicher Suspense-Rand —
`.02` und `.03` lesen nichts Gemessenes und werden ganz vorgerendert.

*Die erste Messung dieser Phase lief noch gegen Next 16.3.2 und nannte
143 579 B. Die zwei Byte Unterschied sind der Versionssprung, nicht diese
Phase — und das ist jetzt gemessen statt vermutet, weil die Grundlinie auf
derselben Next-Fassung neu gebaut wurde.*

`make check` grün · `npm test` **324** (von 318) · Blatt-Orakel **39 Messungen,
9 abweichend** (von 26).

**e2e: 1047 grün, 0 rot** — die volle Suite dreimal (`--repeat-each=3`) über
zehn Projekte, gegen einen Produktions-Build **ohne API auf 8080**. Das ist
genau die Bedingung, unter der das Tauschfenster auf volle zwei Sekunden
aufgeht und `settled()` am 31.08. zweimal auf `main` rot ging.

### Der kaputte Fall, vorgeführt statt behauptet

Drei Mutationen, jede von genau einem Test gefangen:

| Mutation | Wer sie fing |
|---|---|
| Einrückung aus dem Compose-Renderer entfernt | „the compose block is the generated excerpt, line for line" |
| Signal-Rand der eigenen Stationen entfernt | „the accent marks exactly the owned ones" |
| `.dt-label { display: none }` → `block` | „exactly one source of column labels is showing" |

Die stärkste Zusicherung ist die erste: `make gen` schneidet den Auszug aus
`compose.yaml` und `make check-contract` prüft die Prüfsumme — aber dass die
**gerenderte** Fassung dieselbe ist, prüfte bis jetzt nichts.

### Auf `main` rebased, und dabei einen eigenen Fehler gefunden

Der Branch lag drei Commits hinter `main` — Next 16.3.2 → 16.3.3, die
Dependabot-Welle, und **#279, der `settled()`-Fix**. Beim Rebase kam heraus,
dass `case-study.arch.spec.ts` eine Kopie der Fassung **vor** dem Fix trug: sie
wartete nur auf die Brotkrume.

**Sie hätte nie rot werden können.** `.02` und `.03` hängen hinter keiner
Suspense-Grenze, werden also nie doppelt gerendert — die kaputte Wartebedingung
wäre durch jeden Review und jeden Lauf gekommen und von H2b ein drittes Mal
kopiert worden. Ein lokaler Helfer wird kopiert; dafür sind lokale Helfer da.

`STREAMED_REGIONS` und `settled()` liegen jetzt in `e2e/streaming.ts`, beide
Specs importieren sie, und der Kommentar aus #279 ist **wortgleich**
mitgezogen — die Belege darin (zwei Läufe auf `main`, erst `.spec`, dann
`.ops-tiles`, `retries: 0`) sind der Teil, der verhindert, dass es ein viertes
Mal gelernt wird.

### Offen aus dieser Runde

- **`.decision-table` in `layout.css:78` hat weiter keinen Konsumenten.** Die
  Regel setzt ein Raster aus `<div>`s voraus; ein solches Raster bricht nur mit
  `display: contents` auf den Zeilen um, und das nimmt Browser samt Rollen aus
  dem Accessibility-Baum. Die Tabelle bleibt eine Tabelle. Kandidat für ein
  Issue: Regel entfernen oder begründet stehen lassen.
- **`.cs-hero` hat immer noch keinen Konsumenten.** H2a brauchte die zweite
  Hero-Fassung nicht; die Frage aus der H1a-Notiz bleibt offen.
- **Zwei Abweichungen vom Mobil-Artboard**, beide im Orakel mit Grund: der
  Anfrageweg stapelt statt zu swipen, die Nebenspuren werden unter 560
  einspaltig. Ursache der zweiten ist, dass das Blatt **zwei Textfassungen**
  führt und `content/case-studies` eine.

## Gefunden

- **`check-deployed.sh` kennt genau einen Weg zur neunten Behauptung, und der
  ist von hier aus zu.** `--host` setzt `docker` auf der Maschine voraus; ein
  zweiter Zweig über die Panel-API würde denselben Digest-Vergleich von hier
  aus stellbar machen — er bräuchte einen Schlüssel und Container-Namen, die
  beide nicht aus dem Repository kommen, und das ist die eigentliche
  Entwurfsfrage. **Gegen Produktion geprüft, Weg und Ergebnis nicht hier.**
  Antwortet #243. *(31.08.2026, H2b-Abnahme)*
- **Rot steht ab dem ersten Ausfall zweimal auf der Fallstudie.** Die Vorlage
  notiert „Ein Alert-Moment: die rote Zeile im Hero", das `Operation Grid`-Blatt
  verlangt „Rot nur für einen echten Ausfall". Mit `incidents: []` gilt die erste
  Regel heute **durch Arithmetik statt durch Konstruktion**. Beim ersten Vorfall
  stehen zwei rote Stellen auf der Seite. Entwurfsfrage, keine Überraschung —
  Issue-Kandidat für M2. *(31.08.2026, H2b)*
- **Zwei Orakel-Abweichungen sind acht Pixel groß.** `spacing-scale` deckte
  bisher höchstens vier ab; der Abstand zwischen den Ergebnisspalten ist 72 statt
  80. Der Grund steht, aber die Klasse dehnt sich, und irgendwann ist sie eine
  Sammelentschuldigung statt einer Entscheidung. *(31.08.2026, H2b)*
- **Der Post-Mortem-Eintrag ist ein Name, kein Link.** `postSlug` zeigt auf
  `content/posts`, und H9 baut erst den Renderer. Ein `<a>` heute wäre ein 404 —
  Invariante 5. Bei H9 mitziehen, sonst bleibt es stehen. *(31.08.2026, H2b)*
- **Die Galerie ist jetzt Teil des Testlaufs.** `DEV_GALLERY=1` in
  `playwright.config.ts`. Keine Sicherheitsentscheidung — `visibility.ts` sagt
  selbst, dass die Fahne keine Grenze ist —, aber eine Route mehr, die ein Lauf
  offen hält. Benannt statt bemerkt. *(31.08.2026, H2b)*
- **Der Sitemap nennt ein Änderungsdatum, das nicht stimmt.**
  `content/case-studies/timseil-dev.ts` trägt `updatedAt: "2026-08-30"`, und H2a
  hat der Seite am **31.08.** zwei ganze Abschnitte hinzugefügt, ohne das Datum
  zu bewegen. Live nachgesehen: alle drei Sprachfassungen melden
  `lastmod 2026-08-30T00:00:00.000Z`. Das Feld ist in seiner eigenen Datei als
  „the page's real modification date for sitemap.ts" dokumentiert — es ist also
  eine Behauptung der Seite nach außen, und sie ist falsch. Genau ein Konsument
  (`app/sitemap.ts:59`); `lib/seo/pages.test.ts:73` prüft nur das Format, nicht
  den Wert, und hätte es deshalb nie gemerkt. Korrektur als eigener PR.
  *(31.08.2026, H2a-Abnahme)*
- **#284 — das Datum wird von Hand gepflegt, und das ist die eigentliche
  Frage.** Jede Phase, die Copy dieser Seite anfasst, muss daran denken —
  dieselbe Klasse Fehler, die Kapitel 12.3 für Versionsnummern mit „nobody
  types a value into a page again" abgeräumt hat. Der Kopfkommentar der Datei
  begründet, warum dort kein `new Date()` steht (es würde bei jedem
  Dependency-Bump wandern); die andere Hälfte — woher das Datum dann kommt, wenn
  nicht aus dem Kopf des Autors — steht nirgends. Als **#284** angelegt, mit
  dem Abnahmekriterium: ein PR, der die Prosa einer Fallstudie ändert und
  `updatedAt` stehen lässt, wird von CI abgewiesen — vorgeführt, nicht
  behauptet. *(31.08.2026, H2a-Abnahme)*

- **Zwei Blattkorrekturen stehen in der UI-Copy, nicht in einer Annotation.**
  `Case Study 02` liefert „No metrics stack for one host and three services." und
  „Rejected: Prometheus and Grafana" als englischen Seitentext. Die
  Korrekturtabelle in `INDEX.md` führt den Fakt, sagt aber nicht, dass die Stelle
  ausgeliefert würde. Kandidat für ein Design-Correction-Issue neben #79–#83, und
  für eine Spalte „Notiz oder Copy" in der Korrekturtabelle. *(31.08.2026, H2a)*
- **Das Mobil-Artboard führt eine zweite, kürzere Textfassung** für die
  Nebenspuren und lässt POST-MORTEM auf dem Telefon ganz weg. Wir führen eine
  Fassung. Entweder das Blatt bekommt hier eine Korrektur, oder der Entwurf
  bekommt kürzere Sätze für beide Breiten. *(31.08.2026, H2a)*
- **Der Anfrageweg swipt im Blatt bei 390** und stapelt bei uns ab 1080.
  Design-Correction-Kandidat: 898 px Inhalt hinter 346 px Bildschirm gegen die
  Regel „Kein Bauteil bekommt seinen eigenen Wert". *(31.08.2026, H2a)*
- **Die zwei Bildplatzhalter des Blattes (`[TERMINAL CAPTURE]`, `[UI CAPTURE]`)
  sind nicht gebaut.** Bilder sind K2; H2a lässt die Stellen weg statt sie zu
  erfinden. Zuordnung hiermit notiert. *(31.08.2026, H2a)*
- **Zwei Pins sind hinter der Welt, und kein Ökosystem hebt sie.** Der geplante
  Lauf vom 31.08., 10:53 UTC (`schedule/ci`, 33384431612) meldet in
  `check-pins-online`: `syft` steht auf v1.51.0, oben ist v1.51.1
  (`tools/sbom.sh`); `golangci-lint` steht auf v2.13.1, oben ist v2.13.2
  (`.golangci-lint-version`). Genau der Fall, für den die Prüfung existiert —
  Dependabot fasst beide nicht an. Beim golangci-lint-Pin daran denken, dass
  die gepinnte Fassung lokal in `~/.local/bin` liegt und mitgezogen werden
  muss. *(31.08.2026, Dependabot-Welle)*
- **`prune-registry` hat die Abnahme verweigert, und die Ursache ist offen.**
  Derselbe geplante Lauf: „production runs b0c54f9 and no version of
  timseil-api carries sha-b0c54f9 — the inventory is wrong", danach Abbruch
  ohne eine einzige Löschung. Die Schutzregel hat also getan, was sie soll.
  Ob die Registry den Stand wirklich nicht führt oder die Bestandsaufnahme des
  Skripts zu kurz liest, ist von einem Arbeitsplatz ohne `read:packages` nicht
  zu entscheiden — die Abfrage antwortet dort 403. Aufgabe: mit einem Token
  mit `read:packages` einmal nachzählen und die Frage beantworten, bevor der
  nächste geplante Lauf sie erneut stellt. *(31.08.2026, Dependabot-Welle)*
- **`settled()` wartet auf eine von vier Suspense-Grenzen und wird benutzt, als
  wartete es auf alle vier.** `case-study.spec.ts:60` prüft `.cs-crumb` auf
  `toHaveCount(1)` und läuft als `beforeEach`. Der Kopfkommentar der Datei hat
  das Problem bereits einmal diagnostiziert — „the upstream call spends its full
  two-second budget before the replacement can render, and every assertion made
  before that saw two of everything" — und genau eine Region abgesichert.
  `page.tsx` hat aber **vier** unabhängige `<Suspense>`-Löcher (`.cs-crumb`,
  `.cs-eyebrow`, `.spec`, `.ops-tiles`), jedes mit eigenem Zwei-Sekunden-Budget.
  Die Brotkrume kann fertig getauscht sein, während Rail und Kacheln noch
  doppelt im DOM stehen.
  **Belegt, nicht vermutet:** am 31.08. auf `main` zweimal hintereinander rot,
  beim ersten Lauf `.spec` (Zeile 128), beim Re-Run `.ops-tiles` (Zeile 155) —
  zwei verschiedene Tests, dieselbe Familie, 258 andere grün. `retries: 0` ist
  Absicht, also würfelt jeder Lauf neu.
  **Der Fix steht in derselben Datei schon da:** der Test „nothing is left over
  from the streaming" (Zeile 182) zählt bereits alle vier Selektoren. `settled()`
  müsste dieselbe Liste nehmen statt nur `.cs-crumb`.
  **Das ist teuer, nicht nur unschön:** `deploy` hängt an `needs: e2e`, also hat
  dieser Flake zweimal einen fertigen, signierten Build nicht ausgeliefert.
  Dass die API im Rig gar nicht antwortet (`health unavailable: 0`), ist dabei
  **kein** Fehler — das Rig fährt einen lokalen Produktions-Build ohne API, und
  die NO-DATA-Fassung ist der Fall, den es messen soll. Es ist nur der Zustand,
  der jedes Tauschfenster auf volle zwei Sekunden aufzieht.
  **Repariert:** `fix/settled-waits-on-every-boundary`, `e42077f`
  — `STREAMED_REGIONS` als eine Definition, `settled()` zählt alle vier. Lokal
  gegen die ursächliche Bedingung gemessen (keine API auf 8080):
  `--repeat-each=3` über alle sieben Breiten, 252 grün, volle Suite 259.
  Gepusht und als **#279** gemergt (`95336bb` auf `main`); GitHub hat den
  Branch danach gelöscht. *(31.08.2026, Dependabot-Welle)*
- **Der Deploy-Gate prüft die Anwendung, nicht die Beobachtungsdienste.**
  `tools/verify-deploy.sh` kennt fünf Bedingungen, und alle fünf hängen an
  `/api/health` und `/`. `loki`, `alloy` und `prometheus` stehen in keiner — ein
  Bump von `compose.yaml`, der einen von ihnen nicht hochkommen lässt, deployt
  grün und fällt erst beim nächsten leeren Log-Query auf. Aufgefallen an der
  Dependabot-Welle vom 31.08. (#274, loki 3.7.6 → 3.7.7). Zu entscheiden:
  gehören sie zu den Bedingungen des Gates, oder ist das bewusst Sache von
  `make check-observability` und des Dashboards? *(31.08.2026, H2a)*

---

## Vorher — 30.08.2026, der Verify hat einen dritten Ausgang, und der Deploy hat ihn abgenommen

**#271 gemergt, `6c728db` in Produktion, `report ok … 258s`.** Der Befund von
21:28 ist repariert, und zwar an beiden Stellen, an denen er zugeschlagen hat.
Produktion und `main` stehen wieder gleich; #270 ist mit rausgegangen.

### Was jetzt gilt

`tools/verify-deploy.sh` kennt drei Ausgänge: `0` live, `1` die Anwendung wurde
erreicht und war es nicht, **`2` die Antwort kam nicht von der Anwendung**. Bei
`401`, `403`, `451` und `429` bricht es bei der ersten Abweisung ab statt sechzig
Sekunden weiterzufragen — gemessen: 0 s statt 60. `500` und der
Verbindungsfehler bleiben in der Warte-Bahn, das ist der Fall, für den das Budget
gebaut wurde.

**Der Contract trägt die Regel, nicht die Erfahrung.** `/api/health` kennt laut
`contract/openapi.yaml` 200, 304, 429 und 500, und jeder Fehler dieses Dienstes
ist ein RFC-9457-Dokument — ein 401, 403 oder 451 dort ist bauartbedingt nicht
unsere Antwort.

`tools/deploy-gate.sh` liest den Code an **beiden** Verify-Aufrufen:

| Lage | Was passiert |
|---|---|
| Verify → 2 | kein Rollback, **keine Zeile in `deploys`**, Exit 1 |
| Verify → 1, Rollback, dann 2 | kein Report, und **nicht** „the site is down" |
| sonst | wie bisher |

Die fehlende Zeile ist Absicht: `ok` und `rollback` wären beide eine Behauptung,
die niemand gemessen hat. ADR 0054.

### Zwei Korrekturen am Plan, beide nachgemessen

- **`/api/health` kann 429 antworten** — er steht im Contract, und der
  Rate-Limiter deckt die Route ab (`chain_test.go:349`). Er endet die Schleife
  trotzdem, bekommt aber eine eigene Meldung statt „not this application's
  answer".
- **`chmod 000` erzeugt keinen 403, sondern 404.** `python3 -m http.server`
  bildet jeden `OSError` beim Öffnen auf `NOT_FOUND` ab. Die Attrappe im
  `selftest` liest den Code stattdessen aus dem Pfad — ein Server für jede Lage.

### Der kaputte Fall, und wie er vorgeführt wurde

Neun Zusicherungen: drei am echten Verify gegen einen echten Server
(403 · 429 · 503), sechs an den fünf Verzweigungen des Gates in einem Sandkasten,
in dem der echte Gate neben Attrappen für seine drei Geschwister steht — das ist
die Naht `here=$(dirname "$0")`, und sie kostet keine sechzig Sekunden.

Drei Mutationen haben belegt, dass sie greifen. **Eine davon war zu schwach und
hat es dabei selbst gezeigt:** sie suchte „the verify was refused", und der
Wortlaut steht auch in der Meldung des Rollback-Pfads — also blieb sie grün, als
die Verzweigung entfernt wurde, die sie bewachen sollte. Sie hängt jetzt an einer
Formulierung, die nur die erste Verzweigung hat.

### Gegen Produktion abgenommen, 30.08.2026

Der Deploy nach dem Merge war die Abnahme, und er lief ohne Abweisung durch:

```
22:42:07Z  merge 6c728db          22:46:29Z  ✓ sha-6c728db is live
verify: ✓ /api/health 200 · status ok · sha 6c728db
        ✓ a new process, up since 22:46:21.220711262Z
        ✓ / 200
report ok 6c728db in 258s         ✓ 204
```

**Der Verify sagte beim ersten Sample ja** — kein 403, keine Wiederholung, kein
Rollback. Der dritte Ausgang wurde also nicht gebraucht; dass er da ist, ist
trotzdem der Punkt.

`make check-deployed`: **8 Ansprüche, 1 von hier nicht stellbar**, beide Images
per Digest, `v0.16.1`. Die Zeile „the site reports that deploy itself" stimmt
diesmal — von Hand nachgelesen, nicht dem Werkzeug geglaubt: `ops.lastDeploy` ist
`{sha 6c728db, at 22:46:28Z, 258s, ok}`. Der Fund von gestern (#243, `sha` wird
nicht gelesen) bleibt davon unberührt offen.

### Der Zeuge — und diesmal war er vor dem Merge gestartet

```
/            233 Anfragen   233 × 200
/api/health  233 Anfragen   233 × 200
```

Über den Containerwechsel hinweg, eine Anfrage je Sekunde je Pfad, bis 30 s nach
dem neuen Prozess. **Kein Besucher hat in diesem Fenster einen Fehler gesehen.**
Das ist die Gegenmessung, die am 30.08. um 21:28 gefehlt hat — nicht weil sie
nicht möglich gewesen wäre, sondern weil niemand sie gemacht hatte, bevor das
Werkzeug „the site is down" schrieb.

### Offen

Nichts aus dieser Reparatur. `check-deployed` (#243) und die Ursache des 403
selbst bleiben, wo sie stehen — letztere in den privaten Notizen.

---

## Vorher — 30.08.2026, der Gate hat einen guten Deploy zurückgerollt

**Die Seite war zu keiner Sekunde unten.** Der `deploy`-Job von `28a2c63` ist
rot, hat den Deploy zurückgerollt und „the site is down" ins Log geschrieben —
und beide Schlüsse waren falsch.

### Was das Log sagt und was gleichzeitig gemessen wurde

```
21:28:07  verify: waiting up to 60s for sha 28a2c63
21:29:07  ✗ 60s elapsed and the deploy did not come up
          last seen: /api/health answered 403
21:29:07  rollback → sha-3479024
21:30:09  ✗ 60s elapsed … last seen: 403
          ✗ THE ROLLBACK DID NOT COME UP EITHER — the site is down
```

Im selben Fenster, von hier aus gemessen:

```
~21:28:5x   deployt: 28a2c63
            /  200 · /work/timseil-dev  200 · /de/…  200 · /work/vat-check  404
```

**Der Deploy war oben.** Der Gate hat ihn weggeräumt, weil *er* ihn nicht sehen
konnte, und der Rollback lief ebenfalls sauber durch, während der Gate ihn für
gescheitert erklärte. Um 21:37 antwortet die Seite auf allen Wegen 200,
`status ok`, uptime 100, p95 17,9 ms.

### Der Befund: ein Nicht-200 ist kein Beleg für einen Ausfall

`tools/verify-deploy.sh:151-153`:

```sh
else
  last="/api/health answered ${code:-nothing}"
fi
```

**Jeder Statuscode, der nicht 200 ist, landet im selben Topf** und wird sechzig
Sekunden lang wiederholt, bevor das Skript „did not come up" sagt. Ein 502 und
ein 403 sind darin nicht zu unterscheiden — und sie bedeuten Gegenteiliges:

| | |
|---|---|
| `000` · `502` · `503` | die Anwendung antwortet nicht — der Deploy ist wirklich nicht oben |
| **`403`** | **jemand vor der Anwendung weist genau diesen Aufrufer ab** — über die Anwendung sagt das nichts |

Auf einen 403 hin zurückzurollen ist die falsche Richtung: der Rollback fragt
denselben Aufrufer noch einmal, bekommt dieselbe Antwort, und das Werkzeug
schließt daraus auf einen Totalausfall. Zwei Deploys, zwei Fehlurteile, aus einem
Statuscode, den niemand gelesen hat.

**Dieselbe Klasse wie der `check-deployed`-Fund von vorhin** — ein Anspruch, der
mehr behauptet, als sein Beleg trägt. Nur kostet dieser einen guten Deploy und
schreibt einen Ausfall in ein Log, das später jemand als Beleg liest.

### Zustand

| | |
|---|---|
| Seite | oben, `3479024`, alles 200, kein Datenverlust |
| `main` | `28a2c63`, **ein Commit voraus** |
| Nicht deployt | #270 — reiner Doku-PR, nichts Sichtbares fehlt |

**Fertig, wenn:** `verify-deploy` einen 403 als eigene Lage behandelt und nicht
als Ausfall — abbrechen mit einer Meldung, die sagt, dass die Antwort nicht von
der Anwendung kam, statt einen laufenden Deploy zurückzurollen. Und der Gate
rollt nur zurück, wenn er die Anwendung wirklich erreicht hat.

**Warum die Ursache des 403 hier nicht steht:** sie ist der Ist-Stand einer
Sicherheitsfrage dieses Hosts. Sie ist untersucht und in den privaten Notizen
festgehalten; hier steht die Aufgabe.

---

## Vorher — 30.08.2026, H1b abgenommen, und die Abnahme hat den Prüfer geprüft

**`3479024`, Merge 20:52 → Deploy fertig 21:00:07Z, 242 s, ok.** Stufe H1 ist
damit vollständig: Seite gebaut, deployt, gegen Produktion abgenommen und
mechanisch gegen den Entwurf abgesichert.

### Der Fund ist diesmal am Prüfwerkzeug

`make check-deployed` meldete acht Ansprüche grün, und einer davon war es aus
dem falschen Grund:

```
  ✓ the site reports that deploy itself: ok, 290s, 2026-08-30T18:52:18Z
```

**Das ist der vorige Deploy.** Sekunden später aus derselben Antwort gelesen:

```json
"lastDeploy": { "at": "2026-08-30T21:00:07Z", "durationSec": 242, "sha": "3479024" }
```

290 s / 18:52 gegen 242 s / 21:00 — der Anspruch hat den Datensatz von #268
gedruckt und für den von #269 gehalten. Die Ursache steht in
`tools/check-deployed.sh:220-222`: gelesen werden `result`, `durationSec` und
`at`. **`sha` steht im selben Objekt und wird nicht gelesen.**

Der Wortlaut behauptet dabei genau das, was nicht geprüft wird — *„the site
reports **that deploy itself**"*. Ein Rennen macht es sichtbar: der Container
läuft, `/api/health.sha` ist schon der neue, und der Deploy-Bericht landet erst
danach. Wer in diesem Fenster misst, bekommt einen grünen Haken über einen
fremden Datensatz.

**Die Reparatur ist ein Vergleich**, und die Zeile darunter wüsste dann auch, ob
sie warten muss. Verwandt mit #243 — dieselbe Datei, dieselbe Klasse: ein
Anspruch, den niemand nachgerechnet hat. **Nicht in dieser Phase repariert**,
`check-deployed` gehört E4b; hier steht der Befund mit seinem Beleg.

### Gegen Produktion abgenommen, 30.08.2026

```
sha 3479024 · v0.16.0-2-g3479024      lastDeploy ok, 242 s, 21:00:07Z
check-deployed  8 Ansprüche, 1 von hier nicht stellbar, beide Images per Digest

e2e gegen https://timseil.dev     259/259     davon sheet + sweep 31/31
```

**Der Durchzug hält unter echten Inhalten.** Lokal misst er einen
Produktionsbuild ohne API — alle Kacheln leer, kürzeste mögliche Seite. Gegen
Produktion misst er dieselbe Seite mit fünf Zahlen, elf Stack-Einträgen und
einem längeren Fließtext, und die Kanten sind dieselben vier: **1080 · 900 ·
720 · 560**. Die Rasterarithmetik hängt nicht am Inhalt.

### Die sichtbare Hälfte, an den drei Breiten nachgemessen

H1b war kein reiner Test-PR — die Constraints-Reparatur ändert das Bild:

```
1440px  flex · JetBrains Mono 11px · rgb(198,209,219)   Platte 380 × 251
1024px  grid · JetBrains Mono 11px · rgb(198,209,219)   Platte 944 × 142
 390px  flex · JetBrains Mono 11px · rgb(198,209,219)   Platte 346 × 251
```

Platte statt nackter Liste, Mono statt Geist, Ink-2 statt Steel, 16px-Spalte für
die Ordinale, keine Haarlinien — und zweispaltig genau zwischen 1080 und 720.
Angesehen, nicht nur gemessen.

### Die Laufzeit über vier CI-Läufe

```
        e2e     check
kalt    2:36    3:50
warm    2:21    3:20
warm    1:50    2:55
warm    2:24    3:38
```

**`e2e` war in keinem Lauf der langsamste Job.** Das PR-Feedback bleibt bei
`check`; der Browser-Cache hat den Download aus der Zahl genommen, und die
vorbereitete Teilung nach Projekten wird nicht gebraucht.

### Was diese Abnahme nicht behauptet

**Der Vergleich sieht weiter keine Farbe.** Geometrie und Typografie, nicht
Malfehler.

**Er deckt eine Seite.** H3 hängt die Startseite an, H6 den Work Index.

**`check-deployed` ist nicht repariert**, nur nachgewiesen.

---

## Idee

- **Abnahmen gegen den lokalen Produktionsbuild fahren**, gegen Produktion nur
  das, was die Abnahme wirklich braucht. Eine Browser-Suite mehrfach gegen
  Produktion zu ziehen ist Verkehr, auf den eine Schutzschicht reagieren darf; ob
  das am 30.08.2026 mitgespielt hat, ist unbewiesen und steht als Verdacht in den
  privaten Notizen. Die Werkzeuglücke ist davon unabhängig und ist zu.
  *(30.08.2026, E4b)*

## Gefunden

- **`check-deployed` liest `ops.lastDeploy.sha` nicht**, obwohl der Anspruch
  „that deploy itself" es behauptet — am 30.08.2026 grün über den Datensatz des
  vorigen Deploys. Ein Vergleich repariert es; die Zeile wüsste dann auch, wann
  sie warten muss. Verwandt mit #243, gehört E4b. *(30.08.2026, H1b-Abnahme)*

---

## Vorher — 30.08.2026, H1b gebaut, und ein Satz im Blatt hat sechs Funde gemacht

**Die Prüfung, die der Bauplan „vor H1 einmalig einrichten" nennt, steht** — in
einer anderen Form als er sie beschreibt, und beide Abweichungen sind
entschieden und begründet. ADR 0053.

### Der Satz, den ich viermal gelesen und dreimal übergangen habe

Im Prüfprotokoll von `Intermediate Widths`, unter der Tabelle:

> Zwischen diesen Breiten wird zusätzlich einmal langsam durchgezogen — von 1440
> bis 390 am Fenstergriff. **Was dabei springt, ohne in dieser Tabelle zu stehen,
> ist ein Fehler.**

Das beschreibt eine Prüfung, die ein Mensch einmal macht, schlecht, und dann nie
wieder. Ein Browser macht sie in vier Sekunden: Fingerabdruck aus neun rein
diskreten Werten, alle 20 px abgetastet, jede gefundene Kante **binär auf das
Pixel eingegrenzt**. Die Kanten müssen `[1080, 900, 720, 560]` sein und sonst
nichts.

### Der erste Lauf war grün, also war er nichts wert

Drei Mutationen:

| | |
|---|---|
| fünfte Media Query bei 1000 | **rot** — Kante bei 1000 gemeldet |
| Kopfhöhen-Schalter entfernt | **rot** — 900 bewegt den Kopf nicht mehr |
| `.rail` überall `static` | **grün** ← der Fund |

**Die dritte ist der eigentliche Fund.** Die Sticky-Rail ganz zu löschen ließ die
Kantenliste unberührt, weil vier andere Bauteile bei 1080 weiter schalten. Der
Durchzug fragt **wo** sich etwas ändert, nicht **was**. Dagegen steht jetzt eine
zweite Tabelle — je Schalter, welche Schlüssel sich bewegen müssen. Sie hat die
Mutation gefangen und mich gleich mit: ich hatte für 720 drei Bauteile
aufgeschrieben, der Browser fand vier. Das vierte war eine Regel, die ich in H1a
selbst geschrieben und vergessen hatte.

### Sechs Abweichungen in einem Bauteil, plus eine bei 1024

Der Blattvergleich lief mit 19 Messungen. Achtzehn grün, eine rot:

```
docs/design/Case Study Template.dc.html:113
  says `grid-template-columns: 16px 1fr`
Expected: "16px"   Received: "26px"
```

Es gibt keinen Grund für 26. Ich habe es nicht gegen 16 entschieden, ich habe nie
nachgesehen. Danach das ganze Bauteil gegen seine drei Blattzeilen gehalten:

| Blatt | Gebaut |
|---|---|
| Platte mit Rahmen und `22px 24px` (110) | keine Platte |
| Ordinalspalte `16px`, `gap:10px` (113) | `26px`, `gap:12px` |
| Mono 11,5/1.55 (112) | Geist 13 |
| Zeilenabstand als `gap:13px` (112) | `padding-block` |
| **keine Linien zwischen den Zeilen** | Haarlinien, erfunden |
| Ink-2 (112) | Steel |
| bei 1024 zweispaltig (Widths 457) | einspaltig bei jeder Breite |

Alle sieben repariert, alle sieben als Einträge im Orakel — damit sie nicht
zurückdriften.

### Das Review hat gefunden, was die Prüfung nicht gefunden hat

**Der Diff gegen `main` gelesen, wie der Bauplan es verlangt** („Code Review auch
solo"), und dabei zwei Dinge gefunden, die alle 258 Zusicherungen durchgelassen
haben:

**1 · Die Zweispalter reichten bis 390 hinunter.** Ich hatte das 1024er-Blatt
gelesen und daraus `max-width: 1079` gemacht. Das mobile Blatt zeichnet die
Constraints **einspaltig** (Template 398) — und ich hatte es nicht aufgeschlagen.
Untere Grenze ist jetzt der 720er-Schalter, und die Begründung stand längst im
Kopf von `layout.css`: „Tabellen einspaltig (zweite Spalte bliebe unter 300)".

**Das Orakel hat den Fall nicht gefangen, weil ich ihn nicht eingetragen hatte.**
Ein Vergleich prüft, was seine Karte nennt. Er findet keine Abweichung an einer
Stelle, nach der niemand gefragt hat — und das ist die Grenze dieser ganzen
Bauart, in einem Satz. Der mobile Eintrag steht jetzt drin.

**2 · Und der Fingerabdruck war an einer Stelle blind.**
`grid-template-columns` behält seinen berechneten Wert auf einem Kasten, der
kein Grid mehr ist. `.cs-constraints` deklariert `1fr 1fr` in einer
`max-width: 1079`-Query und wird bei 720 wieder `flex` — die Spurliste las
darunter weiter `1fr 1fr`, und der Schalter sah aus, als bewege er nichts. Der
Abdruck liest jetzt erst `display`. **Gefunden hat es der Test selbst**, weil die
Reparatur aus Fund 1 ihn rot machte und nicht das war, was ich erwartet hatte.

Beide nachgemutiert: Constraints unter 720 zweispaltig lassen → rot; die
Rail-Mutation von vorhin → weiter rot.

### Was dabei nebenbei korrigiert wurde

**1024 hat sehr wohl eine Zeichnung.** `case-study.spec.ts` behauptet im Kopf,
„fünf der sieben Breiten" hätten keine — das war ein Artboard zu wenig.
`Intermediate Widths` zeichnet die Fallstudie ein drittes Mal bei 1024
(`data-screen-label="Fallstudie 1024"`), und das ist genau der Rahmen mit den
Annotationen zum einspaltigen Umbau. Ohne Zeichnung sind **vier** Breiten:
1081 · 1079 · 899 · 719.

### Gemessen

```
e2e              228 → 259 Zusicherungen        make check grün
Generator        26 Messungen, 6 abweichend, 4 Abweisungen vorgeführt
Durchzug         Kanten 1080 · 900 · 720 · 560, binär auf das Pixel
sheet + sweep    31 Zusicherungen in 11 s
```

Die vier Abweisungen des Generators, vorgeführt statt behauptet: die Karte
behauptet `1fr 420px`, wo die Zeile `1fr 400px` sagt → Abbruch mit beiden Werten;
eine Eigenschaft, die die Zeile nicht trägt → Abbruch mit der Liste, die sie
trägt; eine Abweichung ohne niedergeschriebenen Grund → Abbruch; eine Zeile, die
es nicht gibt → Abbruch.

### Was diese Runde nicht behauptet

**Der Vergleich sieht keine Farbe.** Er misst Geometrie und Typografie; ein
falsch eingefärbtes Bauteil mit richtigen Maßen kommt durch. Dagegen stehen
`check-tokens`, die Zustandssprache und M2.

**Die CI-Laufzeit ist gemessen, und sie war unter meiner Schätzung.** Ich hatte
3:30–4:30 erwartet und damit gerechnet, dass `e2e` der neue kritische Pfad wird.
Erster Lauf, PR #269, **kalter Browser-Cache**:

```
  e2e     2:36        check   3:50
  images  2:10        db      1:55
  codeql  1:03 / 1:09 scan    0:29
```

**`e2e` ist nicht der langsamste Job.** Das PR-Feedback bleibt bei `check` und
damit bei 3:50 — siebzig Sekunden unter E1s Kriterium, und die zweite Zahl
kommt noch herunter, weil dieser Lauf den Chromium erst geladen hat. Die
vorbereitete Teilung nach Projekten wird nicht gebraucht.

**Der Vergleich deckt eine Seite.** Die Startseite hängt H3 an, den Work Index
H6. Generator und Projekt bleiben, jede Phase bringt ihr Blatt mit.

---

## Gefunden

- **`.sec` trägt im Blatt `margin-bottom:38px`**, gebaut ist `--s-34`. 38 liegt
  auf keiner Stufe der Skala; als `spacing-scale`-Abweichung eingetragen. Fällt
  die Skala je auf, ist das der Ort. *(30.08.2026, H1b)*
- **Der Fingerabdruck deckt neun Werte.** Was nicht darin steht, kann still
  aufhören zu schalten — `.cs-note`, `.tile`, die Fußzeile. Erweitern, wenn eine
  H-Phase ein Bauteil bringt, das an einem Schalter hängt. *(30.08.2026, H1b)*
- **`selftest` flackert an `witness.sh`, einmal in fünf Läufen.** „the witness
  accepts a window in which the process restarted (rejected, should accept)",
  einmal rot, danach viermal grün — bei einer Änderung, die nur `backlog.md`
  angefasst hat, also nicht meine. Der Fall ist ein Rennen: ein
  `( sleep 3; schreib )` im Hintergrund gegen `WITNESS_MAX_SEC=20`, und die
  Maschine trug in dem Moment einen Playwright-Lauf. **Nicht repariert, weil ich
  nur die Häufigkeit habe und nicht den Mechanismus** — eine Reparatur nach
  Gefühl an einem Test, der Zeit misst, macht ihn ruhiger und nicht richtiger.
  Kommt es wieder, ist der erste Verdacht `WITNESS_TAIL_SEC=1` gegen eine
  belastete Uhr. Verwandt mit #145, aber die andere Richtung: dort grün aus dem
  falschen Grund, hier rot ohne Grund. *(30.08.2026, H1b)*

---

## Vorher — 30.08.2026, H1a in Produktion, und die Seite war nie leer

**`62cefdb` / `v0.16.0`, Merge 18:23:34Z → Deploy fertig 18:27:55Z, 258 s, ok.**
`make check-deployed`: acht Ansprüche, einer nicht von hier zu stellen. Beide
Images aus `62cefdb`, gegen den Digest geprüft, nicht gegen den Tag.

### Die Abnahme hat das Gegenteil dessen gezeigt, wofür die Seite gebaut ist

Der ganze Entwurf dreht sich um den Leerzustand — fünf Kacheln `— NO DATA` und
eine Amber-Notiz, die erklärt warum. **In Produktion trägt jede Kachel eine
Zahl**, seit dem ersten Aufruf:

```
UPTIME · 91 D   P95      ERROR RATE   DEPLOY · MEDIAN   INCIDENTS
   100.00 %     68.1 MS     0.00 %        246 S             0
   8 of 91 days measured
```

Der Grund ist kein Fehler, sondern die Reihenfolge der Stufen: F5 hat die
Snapshot-Schleife gebaut, die Seite misst sich seit dem 27.08. selbst. Der
Leerzustand ist **der Zustand einer frischen Datenbank**, nicht der von
`timseil.dev` — und `make dev-reset` zeigt ihn jederzeit.

**Die Amber-Notiz ist folgerichtig weg**, und das ist die Zusicherung, die dabei
am meisten wert war: sie steht nur, solange höchstens eine Kachel eine Zahl
trägt. Eine Bildunterschrift, die einen vergangenen Zustand beschreibt, wäre
neben einer gemessenen Zahl gelesen worden wie eine Warnung über sie.

### #208 hat eine echte Zahl bekommen

`100.00 %` steht über `8 of 91 days measured`. Genau die Angabe, die
`docs/slo.md` seit F5 als Text führt und die niemand erreicht hat, der nur auf
die Seite sieht. Gegengeprüft gegen die API im selben Lauf: `window 91`,
`measured 8` — die Seite rechnet nicht, sie zählt.

### Gegen Produktion abgenommen, 30.08.2026

```
status ok · sha 62cefdb · v0.16.0        uptime90d 100 · p95 68,12 ms · errorRate 0

/work/timseil-dev            200     /work/vat-check      404
/de/work/timseil-dev         200     /work/nope           404
/fr/work/timseil-dev         200     /work/UPPER          404
/en/work/timseil-dev         308     /work/..%2fetc       404

api  systemNo 02 · state live · window 91 · stack 11 · days 91 · measured 8
     incidents 0 · deploys 71 · metrics alle vier gesetzt

sitemap   6 locs (/ · /de · /fr · dreimal die Fallstudie), lastmod 2026-08-30
canonical https://timseil.dev/work/timseil-dev        noindex  nein
stale     kein „React Router", kein „PostgreSQL 16"

/ · /de · /fr · /about · /blog · /contact · /privacy · /imprint   200
/healthz · /robots.txt · /feed.xml · /og.png                      200
```

**Geklickt, nicht gelesen.** Das Rig gegen `https://timseil.dev`:
`e2e/case-study.spec.ts` **84/84** über sieben Breiten, dazu axe und
`prefers-reduced-motion` über alle acht Routen **133/133**. Die Rail klebt bei
1081 und ist bei 1079 gelöst, die Kacheln brechen 5 → 3 → 2, die Brotkrume
navigiert, und nach dem Streaming steht von jedem der vier Bereiche genau einer
im Dokument.

**Der 1024er-Umbau steht auch im Bild**, gegen die laufende Seite angesehen: die
Spec-Rail wird zweispaltig statt vierzeilig und der Corner-Bracket schrumpft auf
die Marke oben links — die Annotation des Blattes, wortgleich umgesetzt.

### Was diese Abnahme nicht behauptet

**`DEPLOY · MEDIAN 246 S` über 71 Deploys ist eine Pipeline-Dauer**, nicht die
Dauer eines Deploys — #242, fällig mit H2. Die Kachel druckt, was die API
sendet, und ADR 0052 benennt den Vorbehalt.

**Der Leerzustand ist in Produktion nicht mehr beobachtbar** und war es nie. Er
ist lokal gegen einen frischen Seed abgenommen, und `e2e/case-study.spec.ts`
sichert ihn als Regel statt als Bild zu — deshalb läuft dieselbe Datei gegen die
leere und gegen die volle Seite grün.

**Der Blattvergleich fehlt weiter.** H1b.

---

## Vorher — 30.08.2026, H1a gebaut, und die Blätter waren sich uneinig

**Die erste Inhaltsseite steht.** `/work/timseil-dev`, gebaut aus
`GET /api/systems/{slug}`, und sie zeigt an fünf Stellen `— NO DATA`, weil das
der Zustand ist. Drei seit Stufe G vertagte Entscheidungen sind gefallen:
**#240**, **#208**, **#75**. ADR 0052.

### Der stärkste Fund: die Antwort lag seit sieben Phasen im Stylesheet

`Case Study Template` zeichnet **drei** Metrik-Kacheln, `Case Study 02` zeichnet
**fünf**. Beide Blätter gehören H1, beide sind read-only, und keins ist falsch.

Entschieden hat es nicht ein Quellenrang, sondern `web/styles/layout.css` — in G1
wortgleich aus dem Handoff kopiert und seitdem ausgeliefert:

```css
@media (max-width: 719px) { .ops-tiles { grid-template-columns: repeat(3, minmax(0,1fr)) } }
@media (max-width: 559px) { .ops-tiles { grid-template-columns: repeat(2, minmax(0,1fr)) } }
```

**Fünf → drei → zwei.** Diese zwei Regeln hatten bis zu dieser Phase **keinen
einzigen Konsumenten**, und für eine Dreierreihe sind sie unerreichbar: drei
Spalten auf drei Spalten ist kein Umbruch. Dazu das Register in
`Intermediate Widths` (`5 × 1fr`, 120px je Kachel gerechnet für `— NO DATA`) und
`Consistency Check` K-29. Drei Quellen gegen eine, und die vierte war
ausführbar.

**Die Regel, die daraus folgt und die vorher nicht dastand:** widersprechen sich
zwei Blätter, such das, das ausgeliefert wird. Ein Canvas ist ein Bild einer
Absicht; eine Datei unter `docs/design/code/` ist dieselbe Absicht so
geschrieben, dass ein Browser sie ausführt — und ausführbare Absicht trägt ein
Detail, das ein Bild nicht hat.

### Was der Bau gefunden hat und keine Messung vorher

**Die Route baut ohne `generateStaticParams` gar nicht.** Fünfmal
`usePathname() in a Client Component outside of <Suspense>` plus
`uncached or runtime data during prerendering`. Ohne die Liste baut Next eine
Schale für das Segment `[slug]` selbst, und der Kopf hat keinen Pfad zu lesen.
Zwei Ursachen, zwei Reparaturen: die Slug-Liste aus dem Inhaltsregister, und
vier `<Suspense>`-Grenzen um alles, was `connection()` erreicht.

**Eine gestreamte Seite trägt Fallback und Ersetzung gleichzeitig — und das gilt
für alle vier Bereiche, nicht für einen.** Zuerst bei 390 an der Brotkrume rot
gegangen und dort lokal repariert; **beim ersten Lauf ohne erreichbare API dann
an `.spec`, `.cs-eyebrow` und `.ops-tiles` gleich mit**. Kein Fehler — React
liefert die Ersetzung in einem `<div hidden>` nach und tauscht per Skript.

**Warum es der Lauf ohne API war, ist der eigentliche Punkt:** mit antwortender
API ist das Fenster Millisekunden breit und alle Tests waren grün. Ohne sie ist
es die vollen zwei Sekunden des Zeitbudgets. Ein Test, der grün ist, weil die
Antwort schnell war, prüft die Geschwindigkeit und nicht die Seite.

Jede Prüfung wartet jetzt auf denselben Satz — genau eine Brotkrume —, und
dieselbe Zeile ist die Zusicherung: bliebe eine Kopie stehen, wäre das die Form
von #256.

**Der erste E2E-Entwurf war ein Test über mein Terminal.** Er behauptete fünf
Gedankenstriche und ging rot, weil `reuseExistingServer` meinen Server mit
laufender API aufgriff. Jetzt sichert die Datei **Regeln** zu: eine Kachel ist
genau dann gestrichelt, wenn sie keine Zahl trägt.

**`UPTIME — NO DATA — NO DATA`.** Am laufenden Bild gesehen: ohne Antwort war die
Abdeckungszeile selbst ein Gedankenstrich, zwei untereinander. Jetzt trägt die
Kachel ohne bekanntes Fenster gar keine zweite Zeile — und heißt `UPTIME` statt
`UPTIME · 91 D`, weil 91 der Vorgabewert des Contracts ist und niemand ihn
gesagt hat.

### Gemessen, nicht geschätzt

Bundle, gegen `cbdd9f0` in einem zweiten Worktree gebaut:

```
                main (cbdd9f0)        phase/h1a
  framework     134 097 B, 5 Dateien  134 401 B, 6 Dateien
  our code        9 178 B, 1 Datei      9 178 B, 1 Datei
  total         143 275 B             143 579 B
```

**Die Seite kostet null Byte eigenen Code** — sie bringt kein Client-Bauteil mit,
und #237s Rechnung hält. Der Rahmen bewegt sich um **304 B** und zerfällt in
sechs statt fünf Chunks; das ist Turbopacks Aufteilung, und weiter zuzuordnen
wäre geraten.

E2E: **221 Zusicherungen** über acht Projekte statt 130, axe auf der neuen Route
an allen sieben Breiten grün. `npm test`: 318.

**Vier Suspense-Grenzen sind eine Anfrage, und das ist jetzt gemessen statt
kommentiert.** Produktionsbuild ohne erreichbare API, drei Seitenaufrufe:

```
  /work/timseil-dev   ttfb 9-10 ms   total 2,03 s
  /about              ttfb 8-12 ms   total 2,02 s
  Logzeilen:  3 x /api/systems/{slug}   (nicht 12)
```

`systemCached` wirft im Fehlerfall, speichert also nichts — und trotzdem teilen
sich die vier Grenzen **einen** Upstream-Aufruf je Aufruf der Seite. Die 2,03 s
sind das Zeitbudget des Clients, nicht die Zahl der Grenzen: `/about` mit einer
einzigen Grenze braucht dieselben zwei Sekunden. Der Zeitpunkt des ersten Bytes
zeigt, dass die Schale wirklich statisch ist.

Generator-Abweisungen vorgeführt statt behauptet: Dienst umbenannt →
`✗ compose.yaml has no service api`; `depends_on` im `api`-Block entfernt →
`✗ service api has no depends_on`; `service_healthy` → `service_started` bewegt
die Prüfsumme (`d6204a8d…` → `8789198c…`).

### Was diese Runde nicht behauptet

**Der Blattvergleich fehlt weiter.** Er ist H1b, zusammen mit den Baselines für
die fünf nicht zeichenbaren Breiten und der CI-Verdrahtung von `make e2e`.

**Die Seite ist nicht gegen Produktion abgenommen.** Alles oben ist lokal gegen
einen Produktionsbuild gemessen, teils mit und teils ohne API.

**`DEPLOY · MEDIAN` zeigt eine Zahl, deren Bedeutung offen ist** — #242, fällig
mit H2. Die Kachel druckt, was die API sendet, und ADR 0052 benennt es.

---

## Gefunden

- **`in_build` hat kein Zustandswort**, und H1 hat keins erfunden. Die
  Zustandssprache kennt acht Einträge, `IN BUILD` steht auf dem Work-Index-Blatt
  — H6 gibt ihm Ton, Punktform und Wörterbuchschlüssel. Bis dahin `null`.
  Auslöser für ein Issue in der H-Triage. *(30.08.2026, H1a)*
- **Badge und Fußzeile führen `uptime90d` weiter ohne Abdeckung**, und dort gibt
  es kein `days[]`. Contract-Feld (`Metrics.measuredDays`), das
  `/api/health`, `OpsSummary` und drei Badge-Routen mitträfe — **fällig mit H5**,
  wo die Startseite die Zahl ein zweites Mal zeigt. *(30.08.2026, H1a)*
- **Die README-Entscheidungstabelle endet weiter bei ADR 0029**, jetzt fehlen
  dreiundzwanzig. 0052 allein nachzutragen hätte die Lücke absichtlich aussehen
  lassen; das ist #205. *(30.08.2026, H1a)*
- **`.cs-hero` hat weiter keinen Konsumenten.** `layout.css` trägt zwei
  Hero-Geometrien — 420px mit `align-items: end` (Case Study 02) und 400px mit
  `start` (Vorlage). H1 baut die Vorlage. Zusammenzuführen ist es, wenn H2 die
  zweite Fassung braucht. *(30.08.2026, H1a)*

---

## Vorher — 30.08.2026, sechs PRs durch, und ein Rücklauf, den es nicht gibt

`21706c4 · c6b2f16 · 7b89a15 · ff9e076 · 84dbb3f · 9cd4f87` — #256, #181, #182,
#144, #236, #180. Mit den neun aus der Triage sind das **fünfzehn Issues**, und
die offene Liste steht bei 92 statt 105.

### Der Rücklauf war meine Erfindung, und die Messung hat sie kassiert

Ich habe dreimal geschrieben, die Historie sei nach #180 falsch und brauche einen
Lauf über die 91 Tage — im Backlog, im PR-Text und im Gespräch. **Gemessen gegen
Produktion, nach dem Deploy:**

```
91 Zellen   83 nodata · 8 ok · 0 degraded · 0 outage
Zellen mit downSec > 0:  0
```

**Es hat nie einen Ausfall gegeben.** `down_sec` ist überall null, und null ist
es unter beiden Arithmetiken. Es gab nichts nachzurechnen, und ich hätte das vor
dem ersten Vorschlag messen können statt danach — die Abfrage ist ein `curl`.

**Die Abnahme ist deshalb das Gegenteil dessen, was geplant war:** das Raster
darf sich *nicht* bewegen. Vor und nach dem Deploy dieselben 83/8/0, und
`measuredAt` liegt hinter dem Deploy, die Schleife läuft also mit dem neuen Code.
Wäre eine Zelle gewandert, hätte die neue Arithmetik dort etwas getan, wo sie
nichts zu tun hat.

**Der eigentliche Beweis steht aus und lässt sich nicht herstellen.** Ob eine
Dauer richtig gerechnet wird, zeigt der erste echte Ausfall. Einen zu erzeugen,
damit ein Haken grün wird, ist die falsche Richtung — das sagen #190 und #191
seit F4, und M1 ist der Ort, an dem es ehrlich zusammenkommt.

### Was aus #182 herausgefallen ist

93 Alarme wurden 6, und die sechs sind zum ersten Mal sichtbar statt unter 87
Zeilen Rauschen. Der `critical` darunter — `go/email-injection` im Mail-Pfad —
**ist als Fehlalarm belegt**: Header-Prüfung vor dem Encoding, Body als Base64,
also strukturell unfähig einen Header zu tragen. Die fünf `go/log-injection` hat
niemand angesehen. #264.

### Was heute gemessen wurde und nicht geschätzt

- `-race` kostet auf `main` **33 s** (3m30s gegen 2m57s), lokal 6 → 8 s. Ich
  hatte „knapp eine Minute" geschätzt; das war zu hoch.
- `durationSec` meldete über vier Deploys **238 · 270 · 263 · —** Sekunden, jedes
  Mal weit über dem `deploy`-Job. Dritte und vierte Bestätigung für #242.
- Chakra Petch 400 raus: **89 752 B statt 99 480 B** beim ersten Besuch.

---

## Vorher — 30.08.2026, der Tracker ist einmal ganz gelesen worden

**105 offene Issues, jedes gegen `main` gehalten.** Der Notizblock war seit der
G-Triage leer, also war der Tracker der ganze Zustand — und als Ganzes war er nie
geprüft. Ergebnis: **neun waren erledigt und niemand hatte sie zugemacht**, und
eine der neun war seit zwei Merges repariert.

### Neun geschlossen, und zwei davon anders als sie gestellt waren

| | Warum |
|---|---|
| #235 | in `639e39d` repariert, PR #250 trug kein `Closes` |
| #67 | `tools/check-probe-cadence.sh` läuft in `make check` |
| #115 | ADR 0039 hat es entschieden, F2 hat es gebaut |
| #102 | `ops/prometheus/prometheus.yml` scrapet `timseil-traefik:8082` |
| #94 | in F1b repariert — `web/app/healthz/route.ts` |
| #84 | **Prämisse tot:** `traefik_build_info` existiert nicht, gegen zwei Versionen gemessen |
| #90 | beide Hälften: Push im `publish`-Job, Aufbewahrung in `prune-registry.sh` gemessen |
| #68 | Auslöser trifft nicht zu — `Retry` hat zwei Aufrufer |
| #30 | CI fährt `make check-db` gegen echtes Postgres, bewusst über Compose statt `services:` |

**#30 und #84 sind anders zu als gefragt**, und das steht im Schließkommentar.
Sonst liest der nächste eine erledigte Aufgabe, die so nie erledigt wurde.

### #180 ist repariert, und der Fehler war größer als die Zahl

`down_sec` war fehlgeschlagene Checks **mal** `ProbeInterval`. Die Sonde lief mit
etwa einem Siebtel ihrer erklärten Kadenz, also war jede Ausfalldauer auf dem
öffentlichen Raster um denselben Faktor zu klein — **und zwar zu unseren
Gunsten.** Jetzt trägt eine fehlgeschlagene Prüfung die Lücke bis zur nächsten
Prüfung desselben Tages, und `down_sec` ist die Summe dieser Lücken. ADR 0051.

**Der Fall, der den Entwurf umgeworfen hat, kam beim Schreiben des Tests.** Die
erste Fassung klemmte eine Spanne auf die Tagesgrenze. Das ergibt für eine
einzige fehlgeschlagene Prüfung um 00:00 an einem sonst ungemessenen Tag
**86 400 Sekunden Ausfall in einer Zelle, deren `checks_total` auf 1 steht** —
ein voller Tag, hergeleitet aus einem Blick. Die Spanne fällt jetzt weg statt
geklemmt zu werden, und die Zelle sagt `degraded` ohne Dauer. Das ist die wahre
Aussage, und #208 ist die Frage, die Abdeckung daneben zu zeigen.

### Die Fixture konnte den Fund nicht fangen, und das musste erst auffallen

Die Incident-Fixture sondiert alle 30 Minuten und ihr Roll-up wurde mit 1800
parametrisiert — **alte und neue Arithmetik liefern für sie dieselben Zahlen.**
3600 am Ausfalltag, 1800 am degradierten, beide unverändert. Diese
Übereinstimmung ist der Beleg dafür, dass die neue Form INC-001 trifft, und
zugleich der Grund, warum diese Tests eine Regression nicht fangen könnten.

Der Property-Test war schlimmer: er **zog** die Kadenz als Query-Parameter und
schrieb die Zeilen immer im Minutenabstand. Tausend Fälle, und keiner konnte eine
gefahrene Kadenz von einer erklärten unterscheiden. Jetzt ist die gezogene Zahl
der Abstand der Zeilen selbst.

Mutationstest zum Schluss: die Konstante zurückgesetzt, **zehn Tests rot**, der
Kopf davon mit `down_sec is 300, want 2100`.

### Ein Test wurde durch die Änderung genauer, ohne dass jemand ihn anfasste

`TestALateBackfillMovesTheDayItBelongsTo` schreibt eine fehlgeschlagene Prüfung
auf `:15`, während die Fixture auf der halben Stunde sondiert. Erwartet waren
1800. Richtig sind **900** — die Prüfung um 04:15 wird von der um 04:30
geschlossen. Die alte Anweisung multiplizierte sie mit einem erklärten Intervall
und sagte dreißig Minuten, egal wo die Zeile im Tag lag.

### Gemessen, weil der Kommentar es behauptet hat

52 416 Zeilen über 182 Tage, dieselbe Form, die die Datei schon zitiert:

```
                          ein Tag        182 Tage    Index-Suchen   Sort
ohne Fensterfunktion       0,36 ms         420 ms        182         nein
mit lead()                 0,72 ms         518 ms        182         nein
```

`WindowAgg` sitzt direkt auf dem Index Scan — `ops_checks_unique_observation`
liefert den Tag bereits nach `observed_at` sortiert. Der Alltagsfall verdoppelt
sich und bleibt unter einer Millisekunde, alle fünf Minuten.

### Was diese Runde nicht behauptet

**Die Historie ist noch falsch.** Der Roll-up liest jeden berührten Tag neu, aber
alte Tage fallen nicht mehr in den `lookback`. Ein einmaliger Rücklauf über das
Fenster gehört in die Abnahme, und bis dahin trägt das Raster für alte Zellen die
alte Zahl.

**Der Replay ist einen Schritt kürzer geworden.** Fünf Instanten sind vier
Lücken, weil die Erholung keine Zeile ist (ADR 0038). Exakt würde es wieder,
indem sie eine wird — das ändert ADR 0038 und war nicht diese Aufgabe.

**Die Historie ist noch nicht nachgerechnet.** Der Rücklauf über das Fenster
gehört zur Abnahme dieser Änderung und steht als Erstes an.

### Der Tracker ist gegen die Veröffentlichungsregel gelesen worden

**Das ist der teuerste Fund der Runde, und er stand in keinem Issue, sondern
über allen.** CLAUDE.md verbietet den Ist-Stand einer Sicherheitsfrage dieses
Hosts in allem, was nach außen geht — Issues ausdrücklich eingeschlossen. Vier
Issues aus D3 taten genau das. Das Repository ist öffentlich.

**Vier neu gestellt, vier gelöscht.** #252 bis #255 tragen die Aufgabe und ihr
Abnahmekriterium; der Zustand steht in den privaten Notizen. Die Originale sind
weg, nicht überschrieben — **einen Issue-Text zu ersetzen entfernt ihn nicht**,
GitHub zeigt die Bearbeitungshistorie jedem Leser eines öffentlichen
Repositories. Das ist der Teil, den man beim ersten Hinsehen falsch macht.

Vor dem Löschen geprüft: **kein einziger Verweis** auf die vier, weder im
Repository noch in einem ADR, einem Runbook oder einer anderen Issue. Der Preis,
den diese Entscheidung zu kosten schien, war null.

Die neuen Texte sind gegen die Klasse gegrept, die sie nicht enthalten dürfen —
Pfade, Modi, Ports, Namen von Komponenten. Kein Treffer.

**Was das für die Zukunft ändert:** die Frage vor jedem Backlog-Eintrag —
*nützt das jemandem, der diese Maschine angreifen will?* — gilt wörtlich auch
für jede Issue, und niemand hat sie beim Anlegen gestellt. Sie gehört an
dieselbe Stelle wie beim Notizblock: vor das Schreiben, nicht danach.

## Vorher — 30.08.2026, das Rig hat beim ersten Lauf zwei Funde gemacht

**Das H1-Tor steht, und es hat sofort etwas gefunden, das niemand vermutet hat.**
`make e2e` ist kein `printf` mehr: 130 Zusicherungen über acht Projekte in
1,1 Minuten, Playwright plus axe-core, Chromium.

### #256 — der geschlossene Dialog lag über jeder Seite

`.menu` setzte `display: flex` in der Grundregel. Ein `<dialog>` ohne `open`
bekommt vom Browser `display: none`; das zu überschreiben ließ das
**geschlossene** Menü bei `inset: 0` über dem ganzen Viewport liegen, `z-index`
90, `opacity: 0`. **Ein Element mit Deckkraft null nimmt weiterhin Zeiger-
Ereignisse entgegen.**

```
Breite  geschlossener Dialog  Element in der Seitenmitte  Klick auf WORK
1440    display:flex          div.menu-body               BLOCKIERT
...     dasselbe an allen sieben Breiten
```

Derselbe Klick mit `dialog.menu:not([open]){display:none}` navigiert nach
`/work`. **Die Ursache ist isoliert, nicht erschlossen.** Und sie stand auf der
laufenden Seite — im ausgelieferten Stylesheet von `timseil.dev` nachgelesen.

**Warum es niemand gemerkt hat, ist der eigentliche Fund.** Jede Abnahme bisher
hat Statuscodes, Header und den Inhalt des ausgelieferten Stylesheets gemessen.
**Nichts hat je auf irgendetwas geklickt.** Genau darüber ist #236 geschrieben
worden, und es war das Erste, was aufgeschlagen ist.

`transition: display allow-discrete` stand schon in der Datei — die Reparatur
kostet die Ausblend-Animation deshalb nichts. Die Grundregel auf `flex` zu
setzen hatte den Mechanismus ausgehebelt, für den sie geschrieben war.

### #257 — 11 px für die Maus, 44 px für den Finger

axe fand `target-size` auf jeder Route: die sieben Theme-Plättchen sind
**11 × 11 px bei 8 px Abstand**. Unter `pointer: coarse` sind es **44 × 44** —
`layout.css:92` tut genau das, was CLAUDE.md verlangt.

**Die Lücke ist keine fehlende Regel, sondern eine Regel, die einen Schritt vor
dem Standard aufhört, den sie sonst übertrifft.** WCAG 2.2 AA 2.5.8 kennt keine
Zeiger-Ausnahme und will 24 px; die Abstands-Ausnahme rettet den Fall nicht, weil
sie 24 px zwischen den Mittelpunkten braucht und hier 19 liegen. Zu entscheiden
in M6, und es ist eine Entwurfsfrage, keine CSS-Zeile.

Bis dahin trägt `e2e/a11y.spec.ts` die Regel als benannte Ausnahme **mit Datum** —
dieselbe Form, die `check-vuln` für eine getragene CVE benutzt. Läuft das Datum
ab, wird die Suite von allein rot.

### Zwei Tests waren erst falsch, und beide Male war ich es

**Der Kanarienvogel.** Ein `<dialog>` ohne Stylesheet bekommt `display: none` zu
und `display: block` offen — vom Browser, umsonst. Das sieht einem bestandenen
Ergebnis zum Verwechseln ähnlich, und eine Seite ohne CSS hätte die halbe Datei
grün gemacht. Der Test liest jetzt `--d-glow` als Kanarienvogel — **und
vergleicht die Dauer, nicht die Schreibweise**, weil die erste Fassung `160ms`
festnagelte und gegen einen Build rot ging, der dasselbe als `.16s` ausliefert.

**Die Uhr.** Ich habe `header .clock` verlangt und bei 899, 719 und 390 rot
bekommen — zu Recht: unter der Umschaltbreite ist der Header 52 px aus Wortmarke
und Menüknopf, und die Uhr sitzt in der Fußzeile und im Menü. Der Test war
falsch, nicht das Chrome.

### Gegen Produktion abgenommen, 30.08.2026

`21706c4` / `v0.15.2`, und die Abnahme ist geklickt statt gelesen:

```
Breite  geschl. Dialog  Fläche  Mitte der Seite   Handlung
1440    none            0       div.foot-meta     header link → /work
1081    none            0       div.foot-meta     header link → /work
1079    none            0       div.foot-meta     header link → /work
1024    none            0       div.foot-meta     header link → /work
 899    none            0       footer.foot       menu button → dialog[open]
 719    none            0       span.foot-cell    menu button → dialog[open]
 390    none            0       div.foot-lead     menu button → dialog[open]
```

Dazu die volle Menü-Strecke gegen die laufende Seite, 11 von 11: Sperre auf und
zu, Escape nativ ohne hinterlassene Sperre, ein Link im Menü, Zurück und
Vorwärts, und die Trefferflächen.

**Die drei Zahlen, die dabei nebenbei anfielen:** `durationSec` meldete 238 s,
dann 270 s, dann 263 s — dreimal derselbe Abstand zum tatsächlichen `deploy`-Job.
Kein neuer Fund, aber die dritte Bestätigung für #242.

### Was der Lauf noch beweist

`hasTouch: true` liefert wirklich `pointer: coarse` und `hover: none` —
**gemessen, bevor irgendetwas darauf gebaut wurde.** Der Zeiger ist eine eigene
Dimension und keine Folge der Breite; ein schmales Desktop-Fenster ist kein
Telefon.

Das Rig läuft gegen einen **Produktions-Build**. `next dev` hydriert seit #235
wieder, aber `cacheComponents` hält Routen nur in Produktion montiert — die
`<Activity>`-Frage lässt sich einem Entwicklungsserver nicht stellen.

### Was diese Runde nicht behauptet

**Das Rig hängt nicht in CI.** Es lädt einen Browser und baut die Anwendung; die
Verdrahtung ist eine Entscheidung über Runner-Zeit und gehört zu H1, wo der
Blattvergleich ihr etwas zu verdienen gibt.

**Der Blattvergleich fehlt.** Der Bauplan will Playwright gegen `make design`;
solange Stufe H keine Seite gebaut hat, gäbe es nichts zu vergleichen.

**axe ist nicht M2.** Es findet einen Bruchteil dessen, was ein Audit findet.

## Vorher — 29.08.2026, das Budget hat eine Vorschrift und zwei Zahlen

**#237 ist nicht repariert worden, weil nichts kaputt war — es ist ausgerechnet
worden.** `tools/bundle-size.sh` und ADR 0050; das CI-Gate bleibt bei L8.

```
make bundle-size          gegen d70927b
  framework     134097 B  5 files — watched, never budgeted
  our code        9178 B  1 file
  ✓ our code   9178 B of 15903 B (6725 B left)
  ✓ total      143275 B of 150000 B (6725 B left)
```

### Der Bauplan sagte, wie hoch — nicht, wie zu messen

Zeile 1339 nennt „Initial JS < 150 KB gzip" und ist die einzige Stelle, die die
Zahl führt. Welche Route, welches gzip, ob das `noModule`-Polyfill zählt: nichts
davon stand irgendwo. Eine Zahl ohne Messvorschrift ist in CI ein Streit, kein
Gate. Die Vorschrift steht jetzt in ADR 0050 und ist als Datei ausführbar.

### Eine Seite kostet nichts — meine eigene Behauptung war falsch

Der erste Entwurf von #237 sagte „Stufe H baut dreizehn Seiten hinein". **Stimmt
nicht.** Die sechs Chunks sind für alle sieben Routen **identisch** — Layout-Chrome,
kein Seiten-Code. Eine Seite kostet null, solange sie kein neues Client-Bauteil
mitbringt. Der Issue ist korrigiert.

**Die richtige Zahl ist dafür unangenehmer.** 134 097 B sind Rahmen. Es bleiben
**6 725 B** für Terminal (J1/J2), 404-Spiel (H10), Contribution-Graph (H4),
Filter-Chips (H6), Trajectory-Rail (H7) und Kontaktformular (H8) — sechs deutlich
reichere Bauteile in zwei Dritteln dessen, was sieben einfache gekostet haben.
Das ist eine Schätzung und steht als solche im ADR; wenn Stufe H zeigt, dass es
nicht reicht, ist das ein Fund mit Zahlen und wird dort neu entschieden.

### Warum zwei Zahlen, und der Beleg dafür

Eine gemeinsame Grenze ist in beide Richtungen blind: sie geht rot für ein
Next-Release, das niemand hier geschrieben hat, und bleibt grün, während unser
Anteil sich verdoppelt, solange der Rahmen gerade schrumpft.

**Vorgeführt statt behauptet:** mit `BUDGET_OWN` testweise auf 9 000 meldet das
Werkzeug `✗ our code 9178 B of 9000 B` und **gleichzeitig**
`✓ total 143275 B of 150000 B`, Exit 1. Die Summe hätte den Fall nicht gefunden.

Die 15 903 sind einmal aus `150 000 − 134 097` gerechnet und **fest**, nicht bei
jedem Lauf neu abgeleitet — sonst ließe ein Next-Update unser Budget still
wachsen oder schrumpfen, also genau die Kopplung, die der Schnitt beseitigt.

### Der Fund am Werkzeug selbst

Der erste Lauf war rot: `✗ static/chunks/0wbgcnm4we8z7.js is in no manifest`.
Der Grund war nicht Next, sondern mein `sed`: der Routenschlüssel im Manifest
heißt `["/[lang]/page"]`, und seine eigenen eckigen Klammern schlagen das
naheliegende Muster. Geschnitten wird jetzt an der ersten `{`. **Ein Werkzeug,
dessen erster Lauf grün ist, hat man nicht geprüft** — dieser war rot, und zwar
aus dem richtigen Grund.

### Was #35 davon hat

Der React Compiler kostet 1 945 B gzip auf dem Initial-Bundle. Gegen die Summe
sind das 1,3 %; **gegen unseren eigenen Anteil 21 %.** Der Issue bleibt offen und
hat ab jetzt eine ablesbare Auslöseschwelle statt einer Handmessung.

### Was diese Runde nicht behauptet

**Das Gate läuft nicht in CI.** Das ist L8, unverändert; ADR 0050 entscheidet die
Zahlen und die Methode, nicht den Verdrahtungsort. `make bundle-size` hängt
bewusst nicht in `make check` — es baut, und `check` baut nicht.

**Der Rahmen bekommt keine eigene Grenze.** Er wird gedruckt, damit ein Sprung
auffällt. Eine dritte Zahl wäre ein zweites Signal für dieselbe Sache, und für
eine neue Regel fehlt der Fund, der sie erzwingt.

---

## Vorher — 29.08.2026, G7 in Produktion, Stufe G abgeschlossen

**Die Seite hat zum ersten Mal einen Ort, an dem sie sich selbst ansieht.**
`/dev/components` zeigt jedes Bauteil in jedem dokumentierten Zustand — und die
erste Handlung der Phase war, das Abnahmekriterium nachzuzählen.

### Abgenommen gegen Produktion, 29.08.2026

```
status ok · sha d70927b · v0.15.0
Merge 21:34:01Z → Deploy fertig 21:37:54Z    233 s, ok, Pipeline success
ops                           uptime90d 100 · p95 72,5 ms · errorRate 0

/ · /de · /fr · /about        200      feed · robots · sitemap · healthz  200
/dev/components               404      /en/dev/components  308 → 404
Metaleiste                    st-word 6 · st-dot 6 · data-tone 6
Galerie-Markup auf /          0 Treffer für „Component gallery", gal-, st-burst
```

**Die Abnahme dieser Phase ist kurz, und das ist die Phase, nicht die Abnahme.**
G7 ist die erste, deren Hauptartefakt in Produktion absichtlich unsichtbar ist.
Gegen `https://timseil.dev` sind genau zwei Dinge zu prüfen — dass die Galerie
404 gibt und dass die bestehenden Seiten sich nicht bewegt haben. Beides steht
oben. Alles andere ist am lokalen Produktionsbild gemessen und im Abschnitt
darunter belegt.

### Zwei Dinge, die nur das ausgelieferte Stylesheet zeigt

Das Stylesheet heißt jetzt `3svzn18n_d2z_.css` und misst **31 547 B**, gegen
31 154 B in G6 — **393 Byte mehr**. Was in diesen 393 Byte steckt und was nicht,
ist die eigentliche Abnahme der Entscheidung, `ui.css` und `gallery.css` nur vom
Galerie-Layout laden zu lassen:

| Gesucht | Treffer | |
|---|---|---|
| `ts-glitch` · `st-burst` | je **2** | Keyframe und Regel, bei jedem Besucher |
| `ts-pulse` | 2 | unverändert seit G6 |
| `gal-part` · `.btn` · `.tile` · `.field-input` · `.sec-id` | **0** | Galerie und die vier Basisbauteile sind **nicht** dabei |

**Die Nullen sind der Beleg, nicht die Zusage.** `ui.css` und `gallery.css`
erreichen die öffentliche Seite nicht — gemessen an den Bytes, die ein Besucher
wirklich bekommt, statt an einem Kommentar im Dateikopf.

**Die 393 Byte sind der Burst, und er ist für keinen Besucher auslösbar.** Das
Keyframe liegt in `state.css`, weil dort die Zustandssprache liegt, und
`state.css` lädt jede Seite. In Produktion wechselt kein Zustand, während jemand
hinsieht — der Burst ist also heute 393 Byte, die niemand sehen kann. Das ist
vertretbar und wird trotzdem hier gezählt, weil #237 gerade festgehalten hat,
dass vom Budget rund 7 KB übrig sind: die Sorte Byte, die man einzeln nicht
bemerkt und in Stufe H dreizehnmal ausgibt.

### Die Zahl im Abnahmekriterium stimmt nicht: es sind 16, nicht 15

`SYS.00.04.04` des Handoff-Blattes hat **14 Zeilen und 16 Namen**; zwei Zeilen
führen je zwei Bauteile (`SpecRail · PostCard`, `TopNav · StatusDot`). Die **15**
steht ausschließlich im Bauplan (Zeile 1218) und ist von dort in diesen Backlog
gewandert. **Kein Blatt nennt sie.**

Dieselbe Sorte wie „vier Bauteile ohne Aufrufer" aus der G6-Abnahme — es waren
fünf. Eine Zahl über den eigenen Bestand, aus dem Kopf geschrieben statt gezählt.
Das Register in `lib/gallery/registry.ts` trägt jetzt die sechzehn Namen wörtlich,
`inventoryProgress()` zählt sie, und `registry.test.ts` hält sie **als Liste**
gegen das Blatt statt als Ganzzahl — wer sie ändert, muss einer Liste
widersprechen und nicht einer Zahl, die man für gerundet halten könnte.

**Der Bauplan ist deine Datei.** Ob dort 15 in 16 korrigiert wird, entscheidest
du; hier steht die Zählung.

Gemessen am lokal gebauten Produktionsbild:

```
Riegel        /            200        /dev/components   404   (normaler Bau)
              /            200        /dev/components   200   (DEV_GALLERY=1)
Zustände      8 Wörter · 4 Füllungen  solid 2 · ring 3 · barred 1 · dash 15
              barred und dash sind zum ersten Mal zu sehen
Puls          2 Zellen, 2.6s          nur wo die Füllung solid ist
Burst         1 Wechsel → 1 Burst     ts-glitch 0.28s steps(2)
              +120 ms → 0             Zustand wechselt trotzdem
              +700 ms → 1             die 600-ms-Sperre, von außen gesehen
              reduced-motion          keine Zwischenstufe, Endwert steht sofort
Paletten      7 Farben                Wort, Füllung und Puls in allen sieben gleich
Breiten       1440…390                kein Überlauf, Zellzahlen stabil
Register      16 Namen                4 gebaut, 11 QUEUED mit schuldender Phase,
                                      TopNav gebaut ohne Beispiel (mit Grund)
```

### Der Burst war nirgends zu sehen, und das hat den Plan geändert

G6 hat die Animation mit der Begründung verschoben, G7 bringe „Auslöser **und**
Betrachter". Der Auslöser kam; der Betrachter fehlte:

- **`next dev` hydriert nicht** — der offene Fund seit G4. Im selben Server gegen
  `/` gegengeprüft: die Uhr steht auf `--:--:--`. **Damit ist er eingegrenzt: es
  liegt nicht am `[lang]`-Baum.** Die Galerie hat ein eigenes Root-Layout und
  verhält sich genauso.
- Der Produktionsbau antwortet auf der Route 404.

Der Plan dieser Phase hatte eine Env-Variable ausdrücklich abgelehnt — „ein
Schalter für einen Lauf, den niemand geschrieben hat". Die Messung hat die
Begründung widerlegt: der Lauf war die Abnahme von #230, fällig in dieser Phase.
`DEV_GALLERY=1` baut die Galerie in ein Produktionsbild, das hydriert; sie
akzeptiert **genau `1`**, damit ein `DEV_GALLERY=0` nicht das Gegenteil tut, und
`compose.yaml` setzt sie nie. Keine Sicherheitsgrenze und gibt nicht vor, eine zu
sein — wer Env setzen kann, besitzt den Container.

### Drei Dinge, die erst der Bau gezeigt hat

**Eine Seite außerhalb `[lang]` ändert den Typ von `lang()`.** `next/root-params`
gibt `string | undefined` zurück, sobald **eine** Route draußen liegt; der Bau
brach in `dictionaries.ts`. `isLocale` nimmt jetzt `unknown` statt `string`.
Alle bisherigen Nachbarn dort draußen (`healthz`, `feed.xml`, `og.png`, …) sind
Route Handler — die Galerie ist die erste **Seite**, und damit die erste, die ein
zweites Root-Layout braucht.

**`"dev"` musste in `RESERVED`.** Sonst schreibt `rewriteTarget()` die Adresse auf
`/en/dev/components` um: ein 404, dessen Ursache zwei Dateien entfernt liegt.
Belegt — ohne die Zeile wird `routes.test.ts` rot.

**Die Handoff-Fassung von `Field` kann keine Server-Komponente sein.** Sie
erzeugt ihre IDs mit `useId()`, und ein Hook macht das Bauteil client-only — also
JavaScript für Markup ohne Verhalten, ausgerechnet auf der Seite (H8), wo das Feld
in Mehrzahl steht. `name` ist jetzt Pflicht, die IDs kommen daher. Das ist der
Fund der Klasse, die ADR 0043 für diese Dateien angekündigt hat, und er ist
kleiner als der bei `ThemeSwitch`. Nebenbei ist ein Farbliteral gefallen:
`rgba(0,229,255,.4)` war Cyan in allen sieben Paletten, jetzt `--acc-line`.

### Die Laufweiten sind gezählt, und die Antwort ist kleiner als die Frage

| Wert | Vorkommen | Wo |
|---|---|---|
| `var(--ls-label)` | 7 | tokenisiert |
| `.1em` | 7 | **alle sieben in `chrome.css`** |
| `var(--ls-head)` | 5 | tokenisiert |
| `.12em` | 3 | `chrome.css` (1), `ui.css` (2) |
| `.06em` | 2 | beide in `chrome.css` |
| `.20em` · `.13em` · `.04em` · `.02em` | je 1 | Einzelfälle |

**Nur `.12em` überschreitet überhaupt eine Dateigrenze.** Der häufigste Literal
gehört vollständig einer Datei und ist damit deren lokale Konstante, kein Token.
`tokens.css` ist unberührt — ein Token dort anzulegen entscheidest du, und die
Zählung bereitet das vor, statt es zu ersetzen. Damit ist Punkt (4) des offenen
G2-Fundes beantwortet, ohne dass eine Zeile geraten wurde.

### #35 ist gegen die volle Galerie nachgemessen — und die Prämisse kippt weiter

Je drei Läufe, `rm -rf .next` davor, `next.config.ts` danach per SHA als
unverändert belegt, beide Arme in Produktionsform gebaut:

| | Bauzeit | JS in `.next/static/chunks` |
|---|---|---|
| **mit** Compiler | 21 457 · 21 588 · 22 165 ms | 598 576 B |
| **ohne** Compiler | 18 613 · 19 142 · 18 096 ms | 592 918 B |

Rund **3,0 s Bauzeit und 5 658 B JS**. In G2 waren es 510 B, in G3 rund 2 600 B.
Auf das Initial-Bundle von `/` und in gzip — die Zahl, gegen die L8 budgetiert —
sind es **1 945 B**; siehe den Abschnitt darunter.
Der Issue begründet das Behalten mit „adds no runtime weight to the bundle", und
die Zahl entfernt sich mit jeder Phase weiter davon. Zahlen an den Issue,
**nicht von mir geschlossen** — der Tracker gehört dir.

### Das Initial-Bundle steht bei 143 KB gzip, und das Budget ist 150

Nachgemessen, um #35 gegen die richtige Zahl zu stellen statt gegen rohe Bytes.
Methode: jedes `<script src>` im vorgerenderten `/`-Dokument **ohne** das
`noModule`-Polyfill (das lädt ein moderner Browser nie), jede Datei **einzeln**
gzippt — so trägt es die Leitung. Erst zusammenhängen und dann einmal gzippen
komprimiert über Dateigrenzen und schmeichelt der Summe um rund 2 KB.

| | roh | gzip |
|---|---|---|
| mit Compiler | 479 812 B | **143 101 B** |
| ohne Compiler | 475 443 B | **141 156 B** |
| Differenz | 4 369 B | **1 945 B** |

L8 budgetiert **Initial JS < 150 KB gzip**. Die Seite liegt damit heute bei
**143 KB — rund 7 KB Luft**, und `web/` hat noch **keine einzige Inhaltsseite**.
Stufe H baut dreizehn davon, Stufe J das Terminal.

**Das ist der eigentliche Fund dieser Messung, nicht die Compiler-Zahl.** Die
1 945 B des Compilers sind 1,3 % des Budgets — aber **22 % der verbliebenen
Luft**. Die knappe Größe ist nicht das Budget, es ist der Rest davon.

Kein Alarm und keine Handlung in dieser Phase: die Zahl gehört zu L8, und ein
Budget, das erst dort in CI läuft, wird nicht in G7 nachgezogen. Aber sie sollte
**vor H1** bekannt sein und nicht in L8 als Überraschung auftauchen — wer dreizehn
Seiten gegen 7 KB Luft baut, will das vorher wissen. **Next 16 mit Turbopack
druckt keine „First Load JS"-Spalte mehr**, also gibt es keine Zahl von Next
selbst, gegen die man das halten könnte; die Methode oben ist die verfügbare.

### Zwei Messfehler dieser Runde, und beide waren meine

**Ein `cd web` in einem Verzeichnis, das schon `web` war.** Die erste
#35-Messung schaltete den Compiler nie ab: `cd web && python3 …` brach am `cd` ab,
die „ohne"-Läufe liefen also **mit**. Verraten hat es die Byte-Zahl — in beiden
Armen exakt gleich. Wieder dieselbe Lehre wie in G4, G5 und G6: **erst nachweisen,
dass die Messung misst, was sie zu messen glaubt.** Eine Zahl, die sich nicht
bewegt, wo sie sich bewegen müsste, ist ein Befund über den Aufbau, nicht über
die Sache.

**`self.__next_f` aus einer Browser-Erweiterung ist kein Beleg.** Inhaltsskripte
laufen in einer isolierten Welt; was Seitenskripte an `window` hängen, ist dort
nicht sichtbar. Beide Zähler meldeten `0`, während die Seite einwandfrei
hydrierte. **Der Beleg für Hydration ist das DOM** — eine Uhr, die tickt, ein
Klick, der etwas ändert. Ich hätte daraus beinahe geschlossen, die Nutzlast fehle.

### Was die Abnahme nicht behauptet

**Nichts davon ist gegen Produktion gemessen, und das ist diesmal keine Lücke.**
G7 ist die erste Phase, deren Hauptartefakt in Produktion absichtlich nicht zu
sehen ist. Gegen `https://timseil.dev` prüfbar sind genau zwei Dinge: dass
`/dev/components` dort **404** liefert, und dass die bestehenden Seiten sich nicht
bewegt haben. Alles andere ist am lokalen Produktionsbild gemessen.

**Die Bauteile liegen trotz 404 im Image.** `grep -rl "Component gallery"
.next/server` findet sie nach einem Bau ohne Schalter in einem SSR-Chunk. Kein
Besucher lädt den Chunk, weil keine Route ihn anfordert — aber „nicht im Image"
wäre eine Behauptung über Bytes, die niemand angesehen hat.

**`prefers-reduced-motion` ist nicht in einem Browser mit der Einstellung
gemessen.** Die CSS-Hälfte ist aus dem ausgelieferten Stylesheet zitiert, die
JS-Hälfte mit überschriebenem `matchMedia` belegt. Ein echter Lauf gehört an
dieselbe Stelle wie der 44px-Beleg: **Playwright vor H1.**

**Elf der sechzehn Bauteile sind nicht zu sehen, sondern angekündigt.** Sie
stehen als `QUEUED` mit der Phase, die sie schuldet — die Galerie sagt über sich
selbst, was die Seite über ihre Systeme sagt.

**`--host` ist nicht gefahren.** Wie in G3 bis G6.

**Als Nächstes:** die **Triage der Stufe G** — sie ist die letzte Phase dieser
Stufe. Jeder Eintrag hier bekommt Issue, verworfen mit Begründung, oder erledigt.
Danach der Playwright-Aufbau vor H1, an dem vier Schulden hängen: der Dev-Modus,
der 44px-Beleg, die `<Activity>`-Messung und `prefers-reduced-motion`.

---

## Vorher — 29.08.2026, G6 in Produktion

**Zum ersten Mal sagt die Seite einen Zustand zweimal.** Ein Wort und eine Form,
und die Farbe kommt erst danach — was heißt, dass die Metaleiste jetzt ein
drittes Wort hat und `— NO DATA` ein Bauteil ist statt zweier Zeichenketten.

Gemessen an `https://timseil.dev`:

```
status ok · sha 46eb852 · v0.14.0
Merge 18:54:14Z → Deploy fertig 18:58:33Z    259 s, ok, Pipeline 33269493541
check-deployed                8 Behauptungen, 1 nicht von hier stellbar
ops                           uptime90d 100 · p95 20,5 ms · errorRate 0

Zustandszellen  / · /de · /fr   je 3      ONLINE · ONLINE · LIVE
                /about          2         die Startseitenzeile fehlt dort
Punkt           6 px in Fußzeile und Menüstreifen, 7 px auf der Seite
Puls            ts-pulse 2.6s              --d-pulse, erstmals gelesen seit G1
Stylesheet      3rf1jyfbzgp5s.css  31 154 B   byte-gleich mit dem lokalen Image
                vier Füllungen überleben den Minifier, --d-pulse bleibt Variable
.foot-dot       0 Treffer                  die alte Regel ist fort

Sieben Paletten ONLINE, Wort und Füllung und Puls unverändert
                #00E5FF · #CBA6F7 · #FFB74A · #2EE6A6 · #7AA2F7 · #7C2FD4 · #076678
Graustufen      BUILD 46eb852 · ● ONLINE · UPTIME 100.00% · api ● LIVE  lesbar

Hydration       4 Ladevorgänge, 4 Kanarienvögel, 0 Treffer, ein <main>
```

### Sieben Paletten sind der bessere Beleg als Graustufen

Das Abnahmekriterium lautet „jeder Zustand hat ein zweites Merkmal neben der
Farbe", und Graustufen prüfen davon nur die halbe Aussage: dass die Information
**ohne** Farbe ankommt. Der Fall, den ein Besucher wirklich herstellt, ist ein
anderer — er schaltet ein Theme um, und dann ist die Farbe nicht weg, sondern
**eine völlig andere**.

Über die sieben Paletten wandert ONLINE durch sieben Farben, von Cyan über
Mauve und Amber bis zu einem Petrol auf hellem Grund, und Wort, Füllung und Puls
sind in allen sieben identisch. Am lokalen Rig kam die Gegenprobe dazu, die
Produktion nicht liefern kann: unter `amber` wandert DEGRADED per Token auf Mint
(`rgb(255,176,0)` → `rgb(127,209,174)`), weil der Akzent dieser Palette selbst
Amber ist — und der Ring blieb ein Ring.

### Der Fund aus G4 ist zu, und er war zwei Zeilen groß

`FooterHealth.online: boolean \| null` hatte drei Darstellungen und zwei
erreichbare Werte. `degraded` wurde als **ONLINE** gezeigt, weil die Leiste kein
drittes Wort hatte; `OFFLINE` stand im Code für eine Antwort, die `/api/health`
nicht bilden kann. Beides ist fort, und was an seine Stelle trat, ist ein Wort
statt eines Booleschen.

**Herstellbar, nicht erfunden:** `api/internal/health/health.go` antwortet
`degraded`, wenn das eigene System nicht `live` ist. Mit
`SITE_SYSTEM_SLUG=no-such-system` am lokalen Rig sagte die Zeile auf `/` nach
zehn Sekunden DEGRADED, Fußzeile und Menüstreifen nach zwanzig — die Differenz
ist `healthCached` mit `revalidate: 60`, und wer nach fünf Sekunden misst, misst
den Cache und hält ihn für einen Defekt.

### Der Puls ist Schmuck, und das ist eine Entscheidung, keine Nachlässigkeit

`globals.css` schaltet unter `prefers-reduced-motion: reduce` **jede** Animation
ab. Ein pulsierender Punkt ist damit für einen Teil der Besucher nicht ein
schwächeres Merkmal, sondern gar keines. Er darf deshalb nur dort stehen, wo die
Füllung den Zustand schon trennt, und `lib/state/words.test.ts` weist alles
andere ab — zusammen mit der Regel, die ohne Test leise verrutscht: **die
Füllung muss zur Klasse der Antwort passen**, niemand darf einem ungemessenen
Zustand die Füllung eines gemessenen geben. Invariante 1 als Unit-Test.

`tokens.css` und `globals.css` sind unverändert. Der gefärbte Puls entsteht,
indem der Punkt `--acc-pulse` und `--acc-pulse-2` lokal neu setzt und damit das
Keyframe des Designers auf seinen eigenen Ton ausrichtet — die Datei, deren Kopf
sagt, dass kein Wert in ihr unserer ist, hat kein Zeichen verloren.

### Zwei Messfehler dieser Runde, und beide waren meine

**`grep -c` zählt Zeilen, keine Vorkommen, und ausgeliefertes HTML ist eine
Zeile.** Mit gestoppter API meldete `grep -c 'st-nodata-text'` die Zahl `2`,
während im Dokument acht standen — vier Platzhalter und vier gestreamte Werte.
Zwei Minuten lang sah es aus, als rendere die Hälfte der Zellen ihren
Ruhezustand nicht. Das ist die vierte aus derselben Familie wie die drei
G4-Fallen und die G5-Falle mit dem angehängten Schrägstrich, und die Lehre ist
wieder eine Reihenfolge: **erst nachweisen, dass die Messung misst, was sie zu
messen glaubt.**

**Und der Befehl, den ich dagegen in den Runbook geschrieben habe, war selbst
ungeprüft.** `grep -o '<span class="st" [^>]*>.*\?</span></span>'` lieferte auf
diesem Rechner das Richtige, weil GNU grep `.*\?` faul behandelte. In BRE ist
das nicht definiert; greedy gelesen zöge das Muster vom ersten Zustand bis zum
letzten `</span></span>` des Dokuments und lieferte **eine** Zeile statt drei.
Ersetzt durch ein Muster ohne `.*`, das zwei Elemente gar nicht überspannen
kann, und verbatim gegen die laufende Seite belegt. **Eine Anleitung, die nie
ausgeführt wurde, ist eine Vermutung mit Syntaxhervorhebung.**

### Die Zahl „vier Bauteile ohne Aufrufer" stimmte nicht

Es sind **fünf**. `StateWord` — das Wort ohne Punkt, für eine Tabellenspalte,
die den Zustand schon in der Überschrift führt — steht in derselben Datei wie
`StatusDot` und ist beim Zählen durchgerutscht; die Vier stand so in ADR 0048,
im PR-Text von **#228** und im ersten Entwurf dieses Abschnitts. Gefunden beim
Nachzählen mit `grep`, nicht beim dritten Lesen des eigenen Satzes.

**Der Fehler ist klein und die Sorte ist es nicht:** eine Zahl über den eigenen
Code, aus dem Kopf geschrieben statt gezählt, in einem Repository, dessen erste
Regel „keine erfundenen Zahlen" heißt. ADR 0048 ist in diesem PR korrigiert;
der PR-Text von #228 ist gemergt und bleibt stehen, mit der Korrektur hier.

### Was die Abnahme nicht behauptet

**DEGRADED und `— NO DATA` sind gegen das lokale Rig belegt, nicht gegen
Produktion.** Beide dort herzustellen hieße, den laufenden Host zu verbiegen —
`SITE_SYSTEM_SLUG` umzustellen oder die API zu stoppen. Was Produktion zeigt,
ist ONLINE und LIVE; die anderen zwei Zustände sind an einem Produktionsbau mit
demselben Stylesheet gemessen, und das Stylesheet ist byte-gleich.

**Zwei der vier Punkt-Füllungen hat noch nie jemand gesehen.** `barred`
(OFFLINE) kann `/api/health` nicht auslösen, `dash` (QUEUED) hat keinen
Aufrufer. Belegt sind sie durch `words.test.ts` und dadurch, dass sie den
Minifier überlebt haben — nicht durch ein Bild. Erster Betrachter: G7s Galerie.

**`prefers-reduced-motion` ist nicht in einem Browser mit der Einstellung
gemessen.** Die Regel steht seit G1 in `globals.css` als `animation: none
!important` auf dem Universalselektor und ist damit stärker als jede Regel
dieser Phase; belegt ist sie durch die Kaskade, nicht durch einen Lauf. Gehört
an dieselbe Stelle wie der 44px-Beleg und die Tastaturbedienung: **Playwright
vor H1.**

**`--host` ist nicht gefahren.** Dass die laufenden Container **diese** Bytes
sind, sieht nur der VPS. Acht Behauptungen von hier, die neunte nicht.

**Ein Browser, ein Rechner, eine Breite.** Die sieben Prüfbreiten sind am
lokalen Produktionsbau über einen Iframe fester Breite gemessen — 390 bis 1440,
Zelle 50 px, kein Overflow —, nicht gegen Produktion.

**Als Nächstes:** G7 — Komponenten-Galerie unter `/dev/components`, nur in
Development, jedes Bauteil × jeder Zustand. **Sie ist der erste Betrachter von
fünf Bauteilen, die G6 gebaut hat und keine Seite rendert** (`EmptyState`,
`ErrorPanel`, `LoadingLines`, `DegradedNotice`, `StateWord`), und der erste Ort,
an dem ein Zustandswechsel von Hand auslösbar ist — also die Phase, in der der
Glitch-Burst aus `lib/state/burst.ts` seine Animation bekommt. Abgenommen ist
G7, wenn alle 15 Bauteile des Handoff-Inventars mit allen dokumentierten
Zuständen sichtbar sind; aus diesem Inventar stehen heute **zwei**, `ThemeSwitch`
aus G2 und `StatusDot` aus G3 und G6.

---

## Vorher — 29.08.2026, G5 in Produktion

**Die Seite spricht zum ersten Mal mit Maschinen, und sie sagt dabei weniger,
als sie könnte.** Vier Adressen, die kein Besucher aufruft, dazu ein Ausweis im
Kopf der Startseite — und drei Stellen, an denen bewusst nichts steht: kein
`lastModified` in der Sitemap, kein Eintrag im Feed, kein `SearchAction` im
Graphen.

**Diese Abnahme misst zwei Merges.** G5 ist in zwei Hälften gebaut worden, G5a
(`4ae69c4`, `v0.12.0`, 13:58 UTC) und G5b (`cc15115`, `v0.13.0`, 15:51 UTC), und
das Abnahmekriterium des Bauplans umfasst beide. G5a hat deshalb keinen eigenen
Abnahme-PR bekommen; seine Zahlen stehen hier, zwei Stunden später als die des
Merges. Gemessen an `https://timseil.dev`:

```
status ok · sha cc15115 · v0.13.0
Merge 15:51:07Z → Deploy fertig 15:54:55Z    224 s, ok, Pipeline 33261367801
check-deployed                8 Behauptungen, 1 nicht von hier stellbar

robots.txt      65 B      Allow: / · Sitemap: …/sitemap.xml
sitemap.xml     1 201 B   3 <url>, 3 x-default        / · /de · /fr
feed.xml        427 B     0 <item>                    application/rss+xml
og.png          52 585 B  1200 × 630                  byte-gleich mit Build und Image
ld+json auf /   1 Element                             kein rohes < im Text

html lang       / en · /de de · /fr fr                die Route trägt sie
main lang       / keins · /de en · /fr en             „KEINE HALBEN SEITEN", in den Bytes
alternate       4 hrefLang + der Feed-Link            auf jeder der 21 Adressen
canonical       / → timseil.dev · /de/about → …/de/about
/en             308 → /        /en/about  308 → /about
/es /english    404                                   eine Sprache ist ein Segment
/about/         308 → /about                          angehängter Schrägstrich
noindex         / indexierbar in allen drei Sprachen  21 Adressen einzeln geprüft
                die sechs Stubs noindex in allen drei

Umschalter      /de/about → EN → /about               html de→en, main en→keins
                Tastatur: 3× ↓ → lang-option-2, Enter → /fr/about
                drei Client-Navigationen, 0 Fehler, 0 Hydration-Warnungen

Schema-Validator  0 ERRORS, 0 WARNINGS                author und publisher über @id
Rich-Results      Crawl ok · „Keine Elemente erkannt"  siehe unten
/api/health       s-maxage=60 · ETag · 372 B → 304/0 B  G4s Zahlen, unverändert
```

### Der Rich-Results-Test kann über dieses Markup nichts sagen, und das ist die Antwort

Der Bauplan schreibt in Zeile 1212 „JSON-LD (`Person`, `WebSite`)" und
„Rich-Results-Test grün" in denselben Satz. Beides zusammen geht nicht. Der Test
meldet ausschließlich Typen, die in der Suche ein *Rich Result* erzeugen —
`Article`, `FAQPage`, `BreadcrumbList`, `Product` und den Rest dieser Liste.
`Person` und `WebSite` stehen nicht darauf; sie speisen Knowledge Panel und
Sitelinks. Der Test hat über sie nichts zu sagen und sagt es: **Crawl
erfolgreich, „Keine Elemente erkannt", keine Fehler, keine Warnungen.** Die
Anzeige nannte 18:13:37 in ihrer eigenen Zeitzone, CEST, also 16:13 UTC.

Grün zu bekommen ginge nur, indem man einen Typ hinzufügt, den diese Seite nicht
hat — erfundenes Markup, um eine Prüfung zu bestehen, und damit genau das, wogegen
die erste Regel dieses Repositories geschrieben ist.

**Das Werkzeug für diese zwei Typen ist der Schema Markup Validator, und der
sagt 0 Fehler, 0 Warnungen.** Der stärkere Teil seiner Ausgabe ist nicht die
Null: `author` und `publisher` standen als `{"@id": …/#person}` im Dokument, und
er hat sie zum Person-Knoten **aufgelöst** und ausgeschrieben. Dass ein
`@graph` mit zwei Knoten, die sich über eine Kennung nennen, von einem fremden
Parser richtig zusammengesetzt wird, ist aus dem Quelltext nicht ablesbar. Nur
aus dem Verhalten.

Als **#224** angelegt, Meilenstein M6 — nicht als Korrektur des Bauplans in
diesem PR. Ein Kriterium nachträglich an sein Ergebnis anzupassen ist keine
Abnahme.

### Der Feed trägt ein Jahr, das niemand geschrieben hat

```
cache-control: s-maxage=31536000
x-nextjs-cache: HIT
```

`app/feed.xml/route.ts` begründet in Zeile 18 ausführlich, warum keine
Cache-Politik erfunden wird: „**NO `Cache-Control` EITHER.** There is no CDN in
front of this origin (ADR 0006)." Die ausgelieferten Bytes widerlegen den Satz.
Next setzt den Header selbst, wenn ein vorgerenderter Route Handler keinen setzt.

Heute ohne Wirkung — ohne CDN adressiert `s-maxage` keinen Leser. Ab H9 stünde
ein Jahr auf einem Dokument, das sich mit jedem Post ändert.

**Die drei Nachbarn sagen etwas anderes.** `robots.txt`, `sitemap.xml` und
`og.png` liefern alle `public, max-age=0, must-revalidate`; Next behandelt
Metadata-Routen anders als einen selbstgeschriebenen Handler. Der Feed bekommt
denselben Header — abgeleitet von den drei Flächen daneben, nicht gewählt, wie
ADR 0045 es für ein Cache-Fenster verlangt. Eigener `fix(web):`-PR, weil eine
Abnahme seit G1 genau eine Datei anfasst.

**Nachgetragen, gegen Produktion gemessen:** #226 ist seit `0fc863e` (`v0.13.1`,
Deploy 16:54:28Z) draußen, und die vier Flächen antworten dort jetzt alle
`public, max-age=0, must-revalidate`. Der Beleg fehlte dieser Abnahme, als sie
geschrieben wurde — sie kannte nur einen lokalen Produktionsbuild.

**Der Fund gehört dieser Abnahme und keiner Prüfung.** `make check` liest keine
Header, und `next build` auch nicht. Sichtbar wird so etwas erst, wenn jemand
die Antwort einer laufenden Maschine ansieht — und das ist die einzige Sorte
Beleg, die dieses Projekt gelten lässt.

### G5a wird hier zum ersten Mal gemessen, zwei Stunden nach seinem Merge

Der Umschalter ist das zweite Kriterium des Bauplans, und er ist der Teil, den
nur ein Browser zeigen kann: im ausgelieferten HTML steht `lang-option` **null
Mal**, die Optionen entstehen erst beim Öffnen. Von `/de/about` aus, mit dem
Kanarienvogel davor:

```
Ausgangslage   /de/about · html lang="de" · main lang="en" · canonical /de/about
Klick auf EN   /about    · html lang="en" · main lang=keins  · canonical /about
Tastatur       3× ArrowDown → aria-activedescendant lang-option-2, Enter
               /fr/about · html lang="fr" · main lang="en" · canonical /fr/about
```

`main lang` ist dabei die ganze Regel in einem Attribut. Auf `/de` und `/fr`
steht `lang="en"` am Block, weil die Wörterbücher leer sind; auf `/about`
verschwindet es, weil Route und Text dieselbe Sprache haben. „KEINE HALBEN
SEITEN" ist damit nicht erklärt, sondern nachzählbar.

**Und die Metadaten wandern bei der Client-Navigation mit** — nach dem Sprung
nach `/about` standen die vier `hrefLang`-Links **und** der Feed-Link neu im
Kopf, auf die neue Adresse gestellt. Das war keine geplante Messung; es fiel
beim Ablesen an und ist der Beleg dafür, dass `seoFor()` auch den Weg über den
Router überlebt.

Drei Client-Navigationen, **null Fehler und null Hydration-Warnungen** — und der
Kanarienvogel war vorher da, sonst bewiese die leere Konsole nur, dass niemand
zugehört hat.

### Eine Messung dieser Abnahme war zuerst falsch, und es war dieselbe Falle wie in G4

Die `noindex`-Verteilung über sieben Routen × drei Sprachen habe ich mit einem
angehängten Schrägstrich abgefragt — `/about/` statt `/about`. Alle einundzwanzig
Adressen meldeten `index`, auch die sechs Stubs, die seit G5a `noindex` tragen.
Zwei Minuten lang sah es nach einem Defekt in `lib/seo/pages.ts` aus.

Es waren Weiterleitungen. Ein angehängter Schrägstrich beantwortet Next mit
`308` auf die kanonische Form; `curl` ohne `-L` bekommt einen leeren Körper, und
ein `grep` nach `content="noindex"` findet in einem leeren Körper nichts. Ohne
Schrägstrich gemessen: `/` in allen drei Sprachen indexierbar, die sechs Stubs
in allen drei `noindex` — **genau drei indexierbare Adressen, genau drei
`<loc>` in der Sitemap.** Die Gegenprobe schließt.

Das ist die vierte aus derselben Familie wie die drei G4-Fallen, und die Lehre
ist wieder dieselbe Reihenfolge: **erst nachweisen, dass die Messung den
Zustand hat, den sie annimmt, dann messen.** Der Zusatz aus dieser Runde ist
klein und übertragbar: *eine Antwort ohne Körper enthält nie das, was man
sucht* — ein `grep -c` darauf gibt `0` und sieht aus wie eine Aussage über den
Inhalt.

Als fünfte Falle in `docs/runbooks/web.md` steht bereits die Schreibweise
`hrefLang`: ein `grep hreflang` über den Kopf findet nichts, und ich bin beim
Bauen von G5b hineingelaufen, obwohl die Warnung seit G5a im Backlog stand. Sie
stand im Abschnitt über die Sprachrouten und gesucht wurde im Abschnitt über die
SEO-Flächen. Sie steht jetzt in beiden.

### Was die Abnahme nicht behauptet

**Der Umschalter ist auf einem Browser auf einem Rechner geprüft.** Chromium,
Desktop-Breite, ein Zeigegerät. Der 44px-Beleg und die Tastaturbedienung auf
`pointer: coarse` gehören an dieselbe Stelle wie in G3 und G4 — Playwright mit
`hasTouch`, vor H1.

**`--host` ist nicht gefahren, und zum vierten Mal in Folge.** Dass die
laufenden Container **diese** Bytes sind, kann nur der VPS sehen;
`check-deployed` sagt es selbst und nennt den Befehl. Acht Behauptungen von
hier, die neunte nicht — derselbe Satz steht in G3, G4 und G5, und in Stufe F
stand noch „10 von 10". Beim Nebeneinanderlegen der beiden Abnahmetexte
aufgefallen und als eigener Fund unten notiert: eine Gewohnheit hat aufgehört,
ohne dass jemand sie beendet hat.

**Der Feed hat null Einträge, also ist der Eintrags-Renderer in Produktion nie
gelaufen.** Maskierung und RFC-822-Datum sind unter `node --test` belegt und
sonst nirgends. Der erste echte Titel kommt in H9, und das ist die Messung, die
zählt.

**Das OG-Bild hat kein soziales Netz je abgeholt.** Gemessen ist, dass die
Adresse ein PNG in 1200 × 630 liefert und dass `og:image` mit Breite, Höhe und
Alt-Text im Kopf steht. Ob eine Vorschau daraus entsteht, sagt erst ein Dienst,
der sie baut.

**Und keine der drei Sprachen ist übersetzt.** `/de` und `/fr` liefern
englischen Text und sagen es am Blockelement. Was hier gemessen ist, ist der
Mechanismus, nicht der Inhalt; P6 füllt ihn.

**Als Nächstes:** G6 — Zustandssprache. Die Bauteile aus STATE.05 zentral:
Leerzustände, Fehlerpanels, DEGRADED, `— NO DATA`, Retry-Zähler, `StatusDot`
mit 2,6 s Puls. Abgenommen ist es, wenn **jeder Zustand ein zweites Merkmal
neben der Farbe** hat. **Zwei Sachen** nimmt G6 aus dieser Phase mit. Die erste
ist ein Bauteil, das schon existiert und noch keinen Namen hat: `— NO DATA`
steht seit G4 als Zeichenkette in `app/[lang]/page.tsx` und seit G5 zusätzlich
in der Fußzeile — G6 ist die Phase, in der daraus eines wird. Die zweite ist
eine Grenze, die G5b gezogen hat und die dort bleiben soll: **eine `.tsx` läuft
unter `node --test` nicht**, weil Node kein JSX transformiert. Jede
Verzweigung, die G6 baut, gehört deshalb nach `web/lib/`, und das Bauteil
darüber ist Markup plus ein Aufruf — die Regel aus ADR 0044, in G5b zum ersten
Mal als Preis benannt statt als Vorsatz.

---

## Vorher — 28.08.2026, G4 in Produktion

**Die Seite liest zum ersten Mal ihre eigene API.** Die drei Zellen der Fußzeile
tragen Zahlen statt `— NO DATA`, und keine davon steht im Quelltext.
`sha-040bc37`, Merge 22:42:46 UTC, Deploy 22:47:08 UTC, 259 s, `ok`, vorher
`sha-810394a`, Version `v0.11.0`. Gemessen an `https://timseil.dev`:

```
status ok · sha 040bc37 · v0.11.0
BUILD · ONLINE · UPTIME       040bc37 · ONLINE · 100.00%   drei Zellen, drei Messungen
uptime90d / p95Ms / errorRate 100 / 42.55 / 0              measuredAt 22:47:23.989Z
— NO DATA in den Bytes        6 auf /, 4 auf /about        die Hülle, vor dem Stream
Hydration-Warnungen           0             9 Ladevorgänge, 7 Routen, Kanarienvogel vorher
Fremd-Origins im Anfrageweg   []            12 Anfragen, alle same-origin
Anfragen des Browsers an /api 0             der Client-Zweig hat bis H8 keinen Aufrufer
ETag                          372 B → 0 B   auf einer 304
Cache-Control                 public, s-maxage=60, stale-while-revalidate=600
Stylesheet                    26 729 B      byte-gleich mit G3 — G4 bringt kein CSS
Uhren                         3, `--:--:--` in den Bytes, tickend im Browser
Zwillings-Fenster             22:47:17 → 22:47:39, 36 Anfragen, 36 × 200
check-deployed                8 Behauptungen, 1 nicht von hier stellbar
```

### Die Fußzeile zeigt den SHA der API, nicht den der Seite — und der Rollout hat es vorgeführt

Zweiundzwanzig Sekunden lang, von 22:47:17 bis 22:47:39, lieferte der **neue**
web-Container die Zelle `BUILD 810394a` — den SHA der **alten** API. Das ist
kein Defekt, sondern die Bauart: `BUILD` kommt aus `Health.sha`, und während des
überlappenden Starts (ADR 0035) redet das neue web mit dem api-Zwilling, der
noch der alte ist. Invariante 1 lässt keine andere Wahl — die einzige gemessene
Quelle ist die API, und der SHA des eigenen Bündels wäre über `NEXT_PUBLIC_` zu
holen, was `eslint.config.mjs` versperrt und ADR 0044 ausdrücklich als den
„ehrlich aussehenden Abkürzungsweg" verwirft.

**Das Labor konnte das nicht zeigen.** Dort tragen beide Container immer
denselben Tag; erst ein echter Deploy stellt web und api kurz auf zwei
verschiedene Stände. Offen bleibt, ob die Zelle das sagen sollte — heute heißt
`BUILD` „der Build, der geantwortet hat", und für zweiundzwanzig Sekunden ist
das ein anderer als der, der die Seite gerendert hat.

### 36 Anfragen, 36 × 200 — und #157 hat seine Zahl gegen Produktion

Der Issue sagte voraus, ab Stufe G mache jeder Deploy aus dem Rollout-Fenster
„a burst of 500s". Eine Anfrage alle drei Sekunden quer durch den Deploy:
**sechsunddreißig Anfragen, sechsunddreißig Mal 200.** Keine 5xx, keine 404.
Genau **eine** Anfrage, 22:47:21, verlor die korrelierte Zeile auf `/` und zeigte
dort `— NO DATA`.

Der Grund ist der Entwurf dieser Phase: `lib/api/client.ts` wirft nie, also wird
aus dem Fenster kein Anwendungsfehler, sondern ein fehlender Wert. Die drei
Kandidaten des Issues sind damit entschieden — **akzeptiert und gemessen**, wie
E5b das Label-Limit akzeptiert und gemessen hat. Das Labor hatte 2 von 56
gesagt; Produktion sagt 1 von 36, und beide Male bei einem Beobachtungsraster,
das gröber ist als das Fenster.

### Der Kanarienvogel steht wieder vorn, und diesmal misst er neun Ladevorgänge

Null Hydration-Warnungen über sieben Routen, plus eine Client-Navigation, die
`<Activity>` benutzt — die Navigationsform, die Cache Components neu einführt.
Die Konsole trug am Ende genau zwei Zeilen, und beide hatte ich selbst
abgesetzt. Nach der Client-Navigation standen die drei Zellen unverändert da:
Kopf und Fußzeile leben im Root-Layout, also fasst Activity sie nicht an.

**Der Stream ist dabei die eigentliche Neuerung, und er ist in den Bytes
nachzählbar.** Auf `/` stehen sechs `— NO DATA` — drei Fußzeilen-Zellen, das
Wort in der Menü-Zeile und die zwei Zeilen der Entwicklungs-Hülle — und
*daneben*, in einem `<div hidden>` am Dokumentende, die echten Werte. Der
Platzhalter ist keine Ladeanzeige, sondern die Ruhelage dieser Leiste; genau
deshalb kostet Streaming hier keine Gestaltung.

### Drei Zahlen dieser Phase waren zuerst falsch, und das ist der teuerste Teil

Ein `grep`, das beim ersten Treffer aufhörte, fand immer den Platzhalter statt
des gestreamten Werts — zwei Minuten „der Cache hält den Fehlschlag fest", und
es war nichts. Ein `docker compose stop` scheiterte an fehlendem `IMAGE_TAG`,
dessen Fehlermeldung ich nach `/dev/null` geschickt hatte; fünfzehn Minuten
„mit gestoppter API" liefen gegen eine laufende. Und zehn Seitenaufrufe
erzeugten zehn API-Anfragen, woraus ich schloss, `use cache` greife nicht — es
war der korrelierte Leser, der auf `/` genau einmal pro Besucher fragt und das
auch soll. Sauber isoliert auf `/about`: **zehn Aufrufe, null API-Anfragen.**

Ein Commit mit falscher Begründung stand bereits geschrieben, bevor der dritte
Fehler auffiel; er ist ersetzt. Die Lehre ist eine Reihenfolge, und sie steht
jetzt als drei Mess-Fallen in `docs/runbooks/web.md`: **erst nachweisen, dass
der Aufbau den Zustand hat, den die Messung annimmt, dann messen** — und die
Fehlerausgabe eines Kommandos, dessen Wirkung man gleich behauptet, nie
unterdrücken.

Ein vierter Fall gehört dazu, und er hätte teuer werden können: das Rate-Limit
der API ist 120/min **pro Client**, und am API-Ende ist der ganze web-Container
ein Client. Seit G4 ist jede beobachtete Seitenanfrage auch eine gezählte. Zwei
Zeugen parallel liegen genau auf dem Limit; ein daraus entstehendes `429` hätte
sich als Deploy-Fenster gelesen.

### Was die Abnahme nicht behauptet

**Keine Span-Ansicht.** Es gibt keinen OTel-Exporter und keinen Tempo-Dienst;
`traceparent` ist auf beiden Seiten handgeschrieben und landet nur als
`trace_id` in Logzeilen. „Ein Trace zeigt den ganzen Weg" ist deshalb als
Log-Korrelation erbracht und **nur** als solche: eine Anfrage, eine `trace_id`,
je eine Zeile in web und api. F6 zieht das SDK ein, F8 macht es sichtbar.

**Die zweite Abnahme des Bauplans ist erbracht — von diesem Doku-Merge, nicht
erst von G5.** „Cache-Invalidierung beim Deploy getestet" heißt: ein Deploy
ersetzt eine veraltete Zahl durch eine neue. Beim Deploy von `040bc37` konnte
das nicht eintreten, weil die vorige Fassung gar keine gecachte Zahl hatte —
also stand hier zunächst, der erste Deploy, der es zeigen kann, sei der von G5.
**Der Merge dieser Abnahme war er schon.** Eine Anfrage alle drei Sekunden auf
`/about`, quer durch den Deploy von `55f8849`:

```
00:02:36 … 00:05:16   BUILD 040bc37    die gecachte Zahl der vorigen Fassung
00:05:19              — NO DATA        ein leerer Cache, in flagranti
00:05:25              BUILD 55f8849    die neue Zahl
```

**48 Anfragen, 48 × 200. Neun Sekunden** vom letzten alten Wert zum ersten
neuen, und dazwischen genau eine Anfrage mit `— NO DATA`. Das ist der Beleg,
und zwar der stärkere von zwei möglichen: der Cache lieferte nicht etwa
sechzig Sekunden lang weiter `040bc37`, sondern war leer — genau das, was
`compose.yaml:583` mit tmpfs beabsichtigt. Niemand hat `revalidateTag`
gerufen; der Container ist gestorben und hat den Cache mitgenommen.

**Keine Cache-Zählung gegen Produktion.** Dass zehn Aufrufe null API-Anfragen
erzeugen, ist im Labor gemessen, wo die Logs der API lesbar sind. Von außen ist
das nicht zählbar.

**Kein Besucher ohne JavaScript.** Die gestreamten Werte kommen in einem
`<div hidden>` und werden per Inline-Skript an ihren Platz gesetzt; ohne
JavaScript bleibt der Platzhalter stehen. Kein falscher Wert, ein fehlender —
mit M2 als Termin.

**Und das Menü unter `<Activity>` ist ein Argument, keine Messung.** Es kann
nicht im versteckten Teilbaum landen, weil `app/layout.tsx` den Kopf als
Geschwister von `{children}` rendert. Der Beleg gehört an dieselbe Stelle wie
der 44px-Beleg aus G3: Playwright mit `hasTouch`, vor H1.

**Als Nächstes:** G5 — `/de` und `/fr` als Routen, `hreflang`, `<html lang>`,
ein funktionsfähiger Umschalter mit **nur EN befüllt**, dazu `sitemap.ts`,
`robots.ts`, RSS, OG über `next/og` und JSON-LD. Abgenommen ist es, wenn der
Rich-Results-Test grün ist und der Umschalter auch mit leeren Sprachen
funktioniert. **Eine Sache** nimmt G5 aus dieser Phase mit — die Invalidierung
war die zweite und ist seit `eb8ff36` gemessen: die Hülle ist vorgerendert und
soll es bleiben. `headers()` im Root-Layout nähme jede Seite aus dem statischen
Pass (ADR 0043), und `<html lang>` ist genau die Stelle, an der ein Wert aus
einer Anfrage in das Wurzelelement will. Der Ausweg ist derselbe wie beim Theme:
die Route trägt die Sprache, nicht der Header.

---

## Vorher — 28.08.2026, G3 in Produktion

**Die Seite hat ihr Gerüst.** Kopf, Menü und Fußzeile stehen auf jeder Seite
gleich, die Uhr läuft, und die Fußzeile trägt zwei Fassungen nach Einsatzplan.
`sha-1656fd4`, Merge 18:22:30 UTC, Deploy 18:26:15 UTC, 222 s, `ok`, vorher
`sha-93dcf81`. `make check-deployed` stellt acht Behauptungen und benennt die
neunte, die es von hier aus nicht stellen kann. Gemessen an
`https://timseil.dev`, im Browser:

```
status ok · sha 1656fd4 · v0.10.0
Hydration-Warnungen             0             14 Ladevorgänge, 7 Routen, Kanarienvogel vorher
--:--:-- im ausgelieferten HTML  3            auf jeder Route, alle drei Uhren
Fremd-Origins im Anfrageweg     []            ein Ziel im Dokument, github.com, aber kein Request
Requests an gstatic/googleapis   0
woff2                            5 Dateien, 99 480 B, alle same-origin
Stylesheet                       26 729 B     vorher 17 513 — das Chrome kostet 9 216
prefers-color-scheme             0 Regeln
Kopfhöhe                        66 / 52       1440·1081·1079·1024 / 899·719·390
Ziele unter 44 px                0 von 20     coarse erzwungen, matchMedia sagt fine
Uhren                            3, gleich    ein Intervall, 18:57:09 → :10
— NO DATA in der Meta-Leiste     3 von 3      BUILD · ONLINE · UPTIME, Punkt ohne Puls
Umschalter                       Fußzeile 1, Menü 0
Konsole                          leer
```

### `--:--:--` im ausgelieferten HTML ist der bessere Beleg als eine leere Konsole

Das Abnahmekriterium des Bauplans für G3 ist eine Abwesenheit: **null**
Hydration-Warnungen. Vierzehn Ladevorgänge über sieben Routen, die Hälfte kalt,
die Hälfte mit gesetztem `ts.theme`, liefern sie — und ein `console.error`
davor beweist, dass der Kanal überhaupt spricht. Trotzdem ist das der
schwächere der beiden Belege. Ein leerer Kanal und ein stummer sehen gleich
aus, und **diese Abnahme hat selbst zwei stumme produziert**: das
`close`-Ereignis eines `<dialog>` erreicht die Erfassung nicht, auch nicht bei
einem nackten Kontroll-Dialog, und `requestAnimationFrame` steht in einem
verborgenen Tab still. Beide Male fehlte nichts, beide Male schwieg die Liste.

Der stärkere Beleg ist eine **Anwesenheit**. Im ausgelieferten HTML stehen
dreimal die acht Zeichen `--:--:--`, auf jeder Route, und ein Fremder holt sie
mit einem `curl` — ohne Browser, ohne Konsole und ohne mir zu glauben. Das ist
der Server-Snapshot. Weil `getServerSnapshot` **immer** den Platzhalter liefert,
liest der Hydrations-Render dieselben acht Zeichen: es gibt keinen zweiten Baum,
über den React sich beschweren könnte. Die Warnung bleibt nicht aus, sie ist
bauartbedingt unmöglich — `suppressHydrationWarning` steht auf dem einen `<span>`
und ließe sich löschen, ohne dass sich etwas ändert.

### Der offene G2-Fund hat einen Punkt weniger, und G3 hat ihn nebenbei geschlossen

Der Fünf-Lücken-Eintrag aus G2 führte unter (2) `accSoft`: das Blatt zählt es zu
den 20 Theme-Variablen, `tokens.css` hatte kein Äquivalent, „→ G6/H". Der Punkt
ist zu, seit `1656fd4` läuft — und nicht, weil jemand die Lücke abgearbeitet
hätte. Das Chrome-Blatt zeichnet **sechs** Alphas des Akzents für vier getönte
Flächen, auf dunklem Grund nicht unterscheidbar; sie zusammenzufassen brauchte
genau dieses Token, und so entstanden `--acc-soft` und `--acc-edge` (ADR 0044).
**Vier Lücken sind offen, fünf standen bis heute in der Tabelle.** Ein
Notizblock, an den nur angehängt wird, wirbt weiter für Arbeit, die getan ist.

### Der Fund über `instrumentation.ts` war schon gefunden, und der Tracker sagt es seit Stufe F

Die drei `Ecmascript file had an error` auf `instrumentation.ts:70,78,79` sind
gemessen und richtig — und sie stehen als **#187** im Tracker, seit Stufe F. Ich
habe sie trotzdem als frischen Fund in diesen Notizblock geschrieben, samt der
offenen Frage, „ob Turbopack hier etwas Echtes meldet oder ob die Meldung nur
Lärm ist". **#187 beantwortet sie seit D1:** Next kompiliert die Datei zusätzlich
für die Edge-Runtime, die diese Anwendung nicht hat, und warnt dort über
`process.on`; der Ausweg wäre die Teilung in eine Node- und eine Edge-Hälfte,
bewusst bis F11 zurückgestellt, mit Abnahmekriterium.

Die Regel dagegen steht in `CLAUDE.md`, und ihr Auslöser ist die F5-Abnahme:
**„Wer nur den Notizblock liest, findet Dinge ein zweites Mal und meldet sie als
neu."** Die Regel war da, die zweite Hälfte des Gedächtnisses habe ich nicht
gelesen. Die Zeile zeigt jetzt auf #187 und bleibt stehen — dass es ein zweites
Mal passiert ist, ist die Information.

Beim Nachlesen fiel die Gegenrichtung auf, und sie ist der teurere Fall:
**#94 trägt den Meilenstein G4 und beschreibt eine Reparatur, die es seit dem
23.08. gibt.** Der Notizblock und der Tracker driften in beide Richtungen, und
nur einer von beiden wird am Ende jeder Stufe triagiert.

### Was die Abnahme nicht behauptet

**Keinen Mobil-Erfolg.** `pointer: coarse` lässt sich in einem gezogenen
Desktop-Fenster nicht emulieren; `matchMedia` bleibt `fine`, gleich wie schmal
das Fenster ist. Gemessen ist deshalb nicht, dass ein Gerät die Query trifft,
sondern dass die Regel für **jedes** Ziel wirklich 44px erzeugt: den
coarse-Block ohne seine Media Query injiziert, dann alle zwanzig Ziele
nachgemessen, keins darunter. Genau dort kann sie still versagen, weil
`min-height` auf ein nicht-ersetztes Inline-Element nicht wirkt. Der Beleg für
die Query selbst kommt mit Playwright und `hasTouch`, vor H1.

**Keinen Dev-Durchgang gegen Produktion.** Die elf Ladevorgänge mit lesbaren
Meldungen und StrictModes doppeltem Aufruf sind lokal gemessen und bleiben lokal
aufgeschrieben. Produktion hat keinen Dev-Modus.

**Und keine Zahl aus dem Quelltext.** `aria-current` erscheint auf `/privacy`
dreimal in den ausgelieferten Bytes und **null**mal im DOM — die RSC-Nutzlast
trägt das Markup ein zweites Mal. Jede Zählung hier kommt aus
`querySelectorAll`; die einzige Ausnahme ist `--:--:--`, und nur weil das eine
Behauptung über die Bytes selbst ist.

### Was die Abnahme gefunden hat

**Das Chrome ist das teuerste Stylesheet der Seite.** Ausgeliefert werden
26 729 Byte CSS, in G2 waren es 17 513 — **9 216 Byte für ein Bauteil**, also
mehr als die Hälfte dessen, was vorher insgesamt da war. Kein Defekt, aber die
Zahl gehört in den Blick, bevor G6 und G7 zwanzig weitere Bauteile bringen.

**Zum ersten Mal steht ein fremder Origin im Dokument.** `FooterLead` verlinkt
`github.com/G1NG4R`. Im Anfrageweg ist er nicht — die Liste der Origins, die der
Browser wirklich holt, hat weiterhin genau einen Eintrag —, aber die G2-Zeile
„Fremd-Origins `[]`" hätte ab jetzt zwei Dinge bedeuten können, und eine Zahl,
die zwei Dinge bedeuten kann, ist keine Messung mehr. Sie steht deshalb mit
ihrem Zusatz da.

**Und die eine Hälfte des G2-Schriftfundes stimmt nicht mehr.** Die Zeile sagt,
Turbopack liefere „im `<head>` kein `<link rel="preload" as="font">`" —
nachgemessen an der laufenden Seite stehen dort **fünf**, und es sind genau die
fünf Dateien, die ein lateinischer Text holt. Die andere Hälfte steht: im
ausgelieferten Stylesheet kommen `size-adjust`, `ascent-override` und
`descent-override` **null**mal vor, der metrisch angepasste Ersatzschnitt fehlt
also wirklich — und das ist der CLS-Teil des Fundes, der zu L8 gehört.

**Als Nächstes:** G4 — API-Client aus den generierten Typen, serverseitig
`http://api:8080`, clientseitig `/api`, die Request-ID durchgereicht; dazu Next 16
Cache Components: die Hülle vorgerendert, die Metriken über `use cache` mit Tags,
und der Deploy invalidiert. Abgenommen ist es, wenn **ein Trace den ganzen Weg
zeigt** und die Invalidierung beim Deploy **getestet** ist, nicht behauptet. Die
Naht liegt schon: `FooterMeta` nimmt `build`, `uptime` und `online` und lässt sie
auf `null` — `— NO DATA` ist der Zustand, den man bekommt, wenn man nichts sagt,
und G4 füllt drei Props, statt eine Fußzeile umzubauen. Der Weg dorthin ist
`/api/health`, wo `version` bereits liegt. Und ADR 0044 hat eine Warnung
hinterlegt, die G4 zuerst liest: **Kopf und Fußzeile nicht in `use cache`
wickeln** — ein `usePathname()` in einer gecachten Grenze friert die Antwort
einer Route ein und serviert sie allen.

---

## Vorher — 28.08.2026, G2 in Produktion

**Die Seite hat ihre Schrift und ihre sieben Paletten.** Chakra Petch, Geist und
JetBrains Mono liegen self-hosted im Image, das Theme steht vor dem ersten Paint,
und ein Klick färbt die Seite um. `sha-aefa8fe`, Merge 12:18:47 UTC, Deploy
12:22:52 UTC, 268 s, `ok`, vorher `sha-3d55bb2`. Gemessen an
`https://timseil.dev`, im Browser:

```
status ok · sha aefa8fe · v0.9.0
Fremd-Origins im Anfrageweg          []        keine, nicht nur keine von Google
Requests an gstatic/googleapis        0
woff2                                 5 Dateien, 99 480 B, alle same-origin
h1                                    Chakra Petch 62px
ohne gespeicherte Wahl                kein data-theme · rgb(10,14,20) · dark
prefers-color-scheme im Stylesheet    0 Regeln
Konsole                               leer
```

### `0 Regeln` ist der bessere Beleg als ein Blick auf einen Bildschirm

Die Entscheidung vom 28.08. — ohne gespeicherte Wahl immer Terminal Noir — hätte
man auch bestätigen können, indem man auf einen dunklen Laptop schaut und nickt.
Der Zweig, der Gruvbox Light lieferte, ist stattdessen **aus dem Stylesheet
verschwunden**: null Vorkommen von `prefers-color-scheme` in den ausgelieferten
17 513 Byte. Die Voreinstellung hängt damit nachweisbar nicht mehr am System,
statt auf einem Rechner nur zufällig richtig auszusehen.

Derselbe Griff hat eine Falle des Entwurfs mitgenommen. Terminal Noir hat keine
ID — es *ist* die Abwesenheit von `data-theme` —, und der Umschalter löscht das
Attribut für ihn. Solange der Media-Zweig existierte, landete ein Klick auf
„Terminal Noir" auf einem hellen Rechner in Gruvbox Light: **der Knopf tat das
Gegenteil seiner Beschriftung.** Die Entscheidung und der Entwurfsfehler hatten
dieselbe Reparatur.

### Der offene Fund aus G1 ist zu, und er hatte einen Zwilling

Link-Unterstrich, `::selection` und die zwei Puls-Schatten standen als
`rgba(0,229,255,…)` da und blieben in sechs von sieben Paletten cyan. Sie sind
jetzt vier abgeleitete Tokens, `color-mix(in srgb, var(--acc) N%, transparent)`
— eine Definition statt vier Werte × sieben Paletten. **Nachgemessen an der
laufenden Seite** mit `ts.theme=amber`: `rgb(12,10,7)` als Fläche, und der
Unterstrich trägt `srgb 1 .718 .29 / .35`, also den Amber-Akzent.

Der Zwilling saß eine Ebene tiefer und wäre ohne den Umschalter nie aufgefallen:
`--glow` stand nur in `:root`, und **nur die zwei hellen Paletten überschrieben
es**. In Mocha, Amber, Phosphor und Tokyo leuchtete also weiter Cyan neben einem
violetten, orangen oder grünen Akzent. `check-tokens.sh` konnte das nie sehen —
`tokens.css` ist die eine Datei, die es nicht liest. Danach ist die benannte
Ausnahme `ACCENT_LITERAL` aus dem Prüfskript gelöscht: eine Ausnahme für etwas,
das es nicht mehr gibt, erlaubt genau das Literal wieder, das gerade beseitigt
wurde.

### Was die Abnahme nicht behauptet

**Die dritte Abnahme des Bauplans, „CSP blockt das Snippet nicht", ist bis L4
trivial erfüllt und wird hier nicht als Häkchen geführt.** `web` setzt heute
keinen der L4-Header. G2 hat das Snippet nonce-*fähig* geschrieben —
`ThemeScript` nimmt die Prop, niemand übergibt sie —, und der Beleg entsteht in
L4. Eine trivial erfüllte Abnahme grün zu melden ist dieselbe Sorte Zahl, gegen
die Invariante 1 steht.

Der Grund für die Reihenfolge steht in ADR 0043 und ist ein Satz, den L4 und G4
beide brauchen: **ein Anti-Flash-Skript und eine vollständig vorgerenderte
HTML-Hülle schließen sich aus, sobald die CSP nonce-basiert ist.** Ein Nonce
heißt `headers()` im Root-Layout, und das nimmt jede Seite aus dem statischen
Pass — genau die Hülle, die G4 vorrendern will.

### Zwei Dinge, die erst CI beweisen konnte

`check-lint` war lokal rot und ist es immer noch: die Installation hier ist
v2.12.2, der Pin sagt v2.13.1. In CI steht `✓ golangci-lint v2.13.1`. **Eine rote
Lampe, die von der eigenen Umgebung kommt, ist keine rote Lampe** — aber sie
kostet jedes Mal die Minute, in der man das nachprüft.

Und die Standalone-Falle ist zum ersten Mal mit echten Font-Dateien geprüft
worden: `✓ .next/static and public are in the web image`. Im Image liegen 23
`.woff2` (252 192 B, alle `unicode-range`-Schnitte); ein lateinischer Text holt
fünf davon. Die anderen achtzehn kosten Plattenplatz und keine Bandbreite.

### Was die Abnahme gefunden hat

**Der aktive Schwatch des Umschalters ist in den zwei hellen Paletten
unsichtbar** — und zwar genau der aktive. Gemessen: Fläche, Rahmen und
Seitenhintergrund alle `rgb(239,241,245)`, Kontrast **1.00**. Ich hatte das als
offene Entwurfsfrage notiert; das war falsch. Der Bauplan sagt in Anhang B
„aktiv = volle Deckkraft **und Akzentrahmen**", `docs/design/README.md`
sagt „den Rahmen in **Akzentfarbe**" — nur der Code-Ausschnitt des Handoffs
schreibt die Schwatch-Farbe, und ich hatte den Ausschnitt höher gewichtet als
die zwei Sätze. `INDEX.md` sagt, wer gewinnt: der Bauplan. Mit `var(--acc)`
steigt der Kontrast auf **5.78** (Latte) und **5.82** (Gruvbox Light).
Eigener `fix/`-Branch, weil es ein Defekt auf der laufenden Seite ist.

**Als Nächstes:** G3 — Kopf (66/52 px, Logo, vier Einträge, `EN ▾`, Uhr), Fußzeile
in zwei Fassungen, mobiles Vollbild-Menü. Die Klassenhaken dafür stehen seit G1
ungenutzt in `layout.css`: `.nav-desktop`, `.nav-button`, `.foot-meta`,
`.sys-pin`, und der Kopf schaltet bei **900**, nicht bei 1080. Der Umschalter
zieht aus `page.tsx` in die Fußzeile, wohin er gehört. Die Uhr bringt ihre eigene
Hydration-Falle mit, und die Abnahme ist **null** Hydration-Warnungen.

---

## Vorher — 28.08.2026, G1 in Produktion

**Die Seite hat ihre Werte.** `web/styles/` trägt `tokens.css`, `globals.css` und
`layout.css` aus dem Handoff, Tailwind 4.3 zeichnet ausschließlich daraus.
`sha-68b2ae5`, Deploy um 06:01:19 UTC, 222 s, `ok`. Gemessen an
`https://timseil.dev`:

```
body       rgb(10,14,20) auf --ink-2      .col        1160px
h1         62px                            oklch       0 Vorkommen
[data-theme]-Blöcke im Stylesheet: 6 + der prefers-color-scheme-Zweig
```

**Die Default-Palette ist nicht abgestellt, sondern gelöscht.**
`@theme { --*: initial }` räumt 288 `--color-*`-Werte über 28 Namen weg, dazu die
erzeugende Abstandsskala und fünf Breakpoints; was danach steht, ist der Bestand
aus `tokens.css`. Das tragende Wort ist `inline`: die Utility bekommt
`var(--bg)`, nicht `#0A0E14` — sonst frören alle Utilities auf Terminal Noir ein
und der Umschalter aus G2 färbte nur handgeschriebenes CSS um.

### Die Abnahme hat zwei Hälften, und keine ist der Test der anderen

`styles/tailwind.test.ts` kompiliert das Stylesheet: `bg-blue-500`, `p-5`,
`rounded-lg`, `md:flex` erzeugen keine Regel, `bg-bg` löst auf `var(--bg)` auf.
Ohne `--*: initial` fallen drei der vier Tests um — nachgemessen, damit sie nicht
aus Versehen grün sind.

`tools/check-tokens.sh` liest stattdessen den Quelltext, **weil keine
Theme-Einstellung `bg-[#ff0000]` verhindern kann.** Neun Selftest-Fälle, in
`make check` und damit in CI: das Protokoll des Laufs auf `main` trägt
`✓ a hex outside tokens.css rejected`.

### Der stärkste Fund kam aus einer Abnahme, die ich zuerst falsch gefahren habe

`make quickstart` klonte im ersten Anlauf **`main` statt des Branches** —
`QUICKSTART_ORIGIN` war nicht gesetzt, also holte `git clone` die veröffentlichte
Fassung. Die Abnahme „von Null durchgelaufen" war damit über den falschen Baum,
und sie stand schon als grün gemeldet da.

Richtig gefahren fiel sie durch: acht API-URLs grün, `http://localhost:3000`
mit 500 und `Cannot find module '@tailwindcss/postcss'` — während `npm ls` im
Container das Paket zeigte. **Zwei Schichten:**

1. `node_modules` ist ein anonymes Volume, `.next` ein benanntes. `up --build`
   fasst keines an; die neue Abhängigkeit erreicht das Image und nie den
   Container.
2. Der erste gescheiterte Start kompiliert sich in `.next` hinein. Deshalb liest
   sich `--renew-anon-volumes` wie ein Fehlschlag: mit erneuerten anonymen
   Volumes weiter 500, nach `docker volume rm …_web-next` sofort 200.

`make dev` stempelt jetzt die Prüfsumme des Lockfiles und weist einen Start ab,
der sie bewegt hat. Bestätigt auf einem fremden Rechner: der `quickstart`-Job
auf `main` ist grün, alle neun URLs.

**Die Lehre ist nicht die Reparatur, sondern die Reihenfolge.** Eine Abnahme, die
den falschen Baum prüft, ist nicht „fast richtig" — sie ist eine erfundene Zahl
mit einem Häkchen daneben. Dieselbe Form wie die F5-Lehre: ich hatte gemeldet,
bevor ich nachgesehen hatte, woher der Beleg kommt.

### Was G1 gefunden und nicht repariert hat

`globals.css` malt Link-Unterstrich, `::selection` und den Puls-Schein mit
`rgba(0,229,255,…)` — dem Akzent von Terminal Noir, ausgeschrieben. Gemessen: die
Linkfarbe folgt dem Theme (`#00E5FF` → Latte `#7C2FD4` → Phosphor `#2EE6A6`), der
Unterstrich bleibt in allen sieben Paletten cyan.

### Zwei Entscheidungen, getroffen am 28.08.2026

- **Ohne gespeicherte Wahl startet die Seite immer in Terminal Noir**, auch bei
  `prefers-color-scheme: light`. Hell erreicht man über den Umschalter aus G2.
  Anlass: ein heller Rechner zeigte Gruvbox Light als ersten Eindruck, und die
  verbindliche Fassung soll die sein, die zuerst zu sehen ist. Gehört in den ADR
  von G2, nicht hierher — hier steht nur, dass sie gefallen ist.
- **Die vier Akzent-Literale werden in G2 repariert**, nicht später: der
  Umschalter macht aus dem Fund einen sichtbaren Fehler.

**Als Nächstes:** G2 — Fonts über `next/font/google`, das Anti-Flash-Snippet
(nonce-fähig geschrieben; die CSP selbst gehört zu L4, Bauplan Zeile 1325) und
der Theme-Weg mit `ts.theme` als einem der beiden erlaubten localStorage-Keys.

---

## Vorher — 27.08.2026, F5 gegen Produktion abgenommen

**Die Seite misst sich selbst.** `metric_snapshots` trägt seit heute Zeilen, die
kein Mensch eingesetzt hat, und der Uptime-Badge bewegt sich zum ersten Mal.
`sha-0f41f81`, gemessen um 18:51:53 UTC:

```
uptime90d   100          p95Ms       24.25
errorRate   0            measuredAt  2026-08-27T18:51:53.505Z
badge       "100.00%"    brightgreen
```

Die `0` bei `errorRate` ist der `or … * 0`-Zweig aus F3, in Produktion bis in
die Spalte durchgezogen: **gemessen, nicht leer.** Gegenprobe um 19:00 UTC, ein
Tick weiter, `measuredAt 18:56:53.499Z` — die Schleife tickt.

### Das Abnahmekriterium hat sich selbst vorgeführt, und niemand hat es gestellt

Die vier Logzeilen der ersten zwanzig Minuten, **gekürzt auf Zeitstempel,
Zustand und Werte** — die Zeilen selbst sind JSON, und aus der ersten ist die
Adresse des DNS-Servers entfernt, weil sie Host-Zustand ist:

```
18:36:53  not measured      dial tcp: lookup timseil-prometheus on <…>: server misbehaving
18:41:53  nothing measured
18:46:53  written           p95_ms 197.5   error_rate 0
18:51:53  written           p95_ms  24.25  error_rate 0
```

*(Dass hier „gekürzt" steht, ist die Lehre aus dieser Phase: im ersten Anlauf
stand in dieser Datei ein Ausschnitt, den so kein Lauf produziert hatte, als
„mechanisch nachgeprüft" ausgegeben. Ein zurechtgeschnittener Beleg ist in
Ordnung, solange der Schnitt dabeisteht.)*

**Der erste Lauf ist im DNS gescheitert.** Die Schleife läuft absichtlich sofort
beim Start (ADR 0019 §8: ein Prozess, der öfter neu startet als der Tick, misst
sonst nie) — und traf den Alias `timseil-prometheus`, während der
Prometheus-Container gerade neu erzeugt wurde. Beide waren dreizehn Minuten alt,
als wir nachsahen; sie sind gemeinsam hochgekommen.

Was daraufhin passierte, ist wörtlich das Abnahmekriterium aus Bauplan Zeile
1174: kein Absturz, keine erfundene Null, **keine Zeile geschrieben**, eine
WARN-Zeile, geheilt beim nächsten Tick. Der zweite Lauf sagt ehrlich `nothing
measured` — das Fünf-Minuten-Fenster war wirklich leer, der Deploy-Verkehr von
18:36:24 lag knapp davor. Erst der dritte hatte Verkehr.

**Das Labor konnte diesen Fall nicht erzeugen.** `make check-snapshots` stoppt
Prometheus absichtlich; hier ist er von selbst kurz nicht auflösbar gewesen, an
einer Stelle, an die niemand gedacht hatte. Eine Abnahme, die den Fehlerfall
provoziert, prüft die Reaktion. Diese hier hat sie *beobachtet*.

**Für F10 ist das eine Vorgabe:** jeder Deploy erzeugt diese WARN-Zeile. Ein
Alarm auf `not measured` würde bei jedem Deploy feuern — er gehört an die
Burn-Rate, nicht an einen Pager.

### Die Zahl, die stimmt und zu stark klingt

`uptime90d` steht auf **100**, und das Raster daneben sagt: **5 × `ok`, 86 ×
`nodata`** von 91 Zellen.

Arithmetisch ist die 100 richtig — ein Tag ohne Messung trägt zu keiner der
beiden Summen bei, das ist Invariante 6, und die Alternative (ihn als Ausfall
zählen) wäre die schlimmere Lüge. Rhetorisch trägt sie zu dick auf: der Badge
sagt „100.00 %" über 91 Tage, und gemessen wurden fünf. **Dieselbe Form wie der
Bucket-Fund aus F3** — die Zahl stimmt und behauptet mehr, als sie weiß.
Aufgeschrieben in `docs/slo.md`, nicht weggerechnet.

### Und der Grund dafür ist gemessen worden

Die externe Sonde läuft mit **einem Zehntel ihres Takts**. Über die letzten 100
Läufe, 81,4 Stunden, 24.08. bis 27.08.:

```
konfiguriert (3-58/5)   12 Läufe/h
tatsächlich              1,23 Läufe/h   =  10 %
Abstände                 min 13 · median 36 · max 660 Minuten
Abstände unter 6 min     0 von 99
```

**Der konfigurierte Fünf-Minuten-Takt ist kein einziges Mal erreicht worden.**
GitHub verwirft geplante Läufe unter Last; der Workflow-Kommentar ahnt es
(„GitHub's cron queue").

**Korrigiert bei der Triage am selben Tag:** hier stand „gemessen hatte es
niemand", und das war falsch. Am 24.08. war es schon gemessen und als
[#180](https://github.com/G1NG4R/timseil-dev/issues/180) eingetragen — 41 Läufe
in 23,66 h, 14 %, echtes Intervall 35 Minuten, mitsamt derselben
`down_sec`-Folge und demselben Faktor. Ich hatte `backlog.md` gelesen, wie
CLAUDE.md es verlangt, und **nie in den Issue-Tracker gesehen** — die andere
Hälfte desselben Gedächtnisses, und genau die, in die eine Triage einräumt.

Was von der heutigen Messung bleibt, ist eine **zweite, größere Stichprobe, die
zeigt, dass es schlechter geworden ist**: 10 statt 14 %, dazu ein Extremwert von
elf Stunden und die Zeile, die es am schärfsten sagt — 0 von 99 Abständen unter
sechs Minuten. Als Kommentar an #180 angehängt, nicht als zweites Issue.

**Als Nächstes:** Stufe F triagieren (F6–F11 liegen hinter dem Launch) und die
Sondenkadenz entscheiden.

---

## Vorher — 27.08.2026, F5 gebaut und im Labor abgenommen

**Die Seite hat ihre drei Zahlen — jetzt wirklich auf der Seite.** Seit B2 gibt
es `metric_snapshots`, seit F3 rechnen die Regeln, und dazwischen lag nichts.
`internal/snapshots` schließt die Lücke: alle fünf Minuten eine Instant-Query,
eine Zeile nach Postgres, und am Verhalten des Lesepfads änderte sich nichts.
Im Labor über den Proxy abgefragt, den Weg eines Besuchers:

```
"ops": { "uptime90d": 99.65277777777779,
         "p95Ms": 63.88418079096048,
         "errorRate": 0,
         "measuredAt": "2026-08-27T17:48:38.452Z" }
```

**Zwei der drei Zahlen sind gemessen, die dritte nicht — und das gehört hierhin
und nicht achtzig Zeilen weiter unten.** `p95Ms` und `errorRate` stammen aus
Prometheus, das k6-Last durch denselben Proxy gesehen hat. `uptime90d` **kann**
im Labor nicht gemessen sein: es kommt aus `ops_days`, dort füllt die externe
Sonde, und die hat ein Labor nie geprüft. Für diese eine Abfrage habe ich zwei
`ops_days`-Zeilen von Hand eingesetzt (574 von 576 Prüfungen), nachgerechnet
(`574/576·100 = 99.65277777777779`, auf die letzte Stelle) und danach wieder
gelöscht. Der Weg ist damit belegt, der Wert nicht — den belegt erst Produktion.

Die `0` in der dritten Zeile ist dagegen gemessen und nicht leer — der
`or … * 0`-Zweig aus F3, jetzt bis in die Spalte durchgezogen.

### Der stärkste Fund — und er stand seit F3 als Vertrag im Runbook

**`uptime90d` kann nicht aus Prometheus kommen. Nicht „sollte nicht" — kann
nicht.** Das Mapping, das F3 aufgeschrieben und ADR 0040 §4 unterschrieben hat,
lautete `timseil:service:availability_5m → Metrics.uptime90d, von F5 über 91
Tage aggregiert`. Dieser Prometheus hält **sieben Tage**
(`--storage.tsdb.retention.time=7d`, seit F2, aus gutem Grund: dieselbe Platte
wie Postgres). Eine 91-Tage-Frage ist an eine 7-Tage-Datenbank nicht zu stellen.

Das Unangenehme daran ist nicht der Fehler, sondern seine Form. **Beide Zahlen
waren einzeln richtig und beide standen aufgeschrieben** — die Retention in
`compose.yaml` mit Begründung, das Fenster im Contract mit Begründung. Es gab
keinen Ort, an dem sie nebeneinander standen. Geschrieben hat ihn **eine** Phase,
in zwei Dokumenten — und die nächste hat ihn geglaubt: der Plan für F5 trug das
Mapping als Tatsache, bis die Retention nachgerechnet war. Ein Vertrag, den zwei
Dokumente tragen und eine zweite Phase übernimmt, ist keine Prüfung.

Und die Antwort wäre mit unendlicher Aufbewahrung dieselbe: `availability_5m`
ist **Request**-Verfügbarkeit und blind für den Ausfall, in dem gar nichts
ankam — in dem ist dieser Prometheus selbst tot, er teilt sich den Host.
ADR 0040 §4 hat genau das schon geschrieben und die Entscheidung offen an F5
gegeben. `uptime90d` kommt jetzt aus `ops_days`, also aus der externen Sonde aus
F4, gerechnet in SQL. ADR 0041 §1.

### Die Zeile, die nicht geschrieben wird

Das Abnahmekriterium der Phase ist ein Satz über einen toten Messteil: *„die
Seite zeigt weiter den letzten gültigen Wert mit Alter, statt zu brechen oder
eine Null zu erfinden"*. Er hängt an einer einzigen Entscheidung.

`00005_metrics.sql` **erlaubt** eine Zeile mit drei `NULL` und erklärt sogar,
was sie bedeutete. `LatestMetrics` liest aber `ORDER BY measured_at DESC LIMIT
1` — eine frische Leerzeile wäre die jüngste Messung und verdrängte die letzte
gültige Zahl von der Seite. Die Abnahme wäre grün gewesen (nichts bricht, keine
Null erfunden) und die Seite hätte trotzdem `— NO DATA` gezeigt, während ein
echter Wert danebenlag.

Also: **eine Zeile entsteht nur, wenn mindestens einer der beiden
Prometheus-Werte gemessen wurde.** Fällt Prometheus aus, wird gar nichts
geschrieben — auch nicht die Verfügbarkeit, die aus `ops_days` vorläge. ADR 0041
§5. Mechanisch nachgeprüft, `make check-snapshots`:

```
observability
  ✓ the site serves its own measurement — uptime90d=null p95Ms=63.25757575757572 errorRate=0 at 2026-08-27T17:47:43.318Z   (uptime90d comes from ops_days; a lab has no external probe)
  ✓ prometheus stopped
  ✓ the api starts and answers without prometheus
  ✓ the same values, the same measuredAt — the page ages instead of going blank
  ✓ the failed run is in the log (0 → 1)
  ✓ prometheus back up
  ✓ tools/check-observability.sh --snapshots
```

`uptime90d=null` ist hier richtig und nicht dasselbe wie oben: dieser Lauf hat
keine Zeilen von Hand bekommen. Das Skript sagt den Grund selbst dazu, statt
einen Haken zu setzen, den jemand deuten muss.

### Zwei Regelsätze statt einer Wahl in Go

Der Contract hat je ein `p95Ms` und ein `errorRate`, Traefik liefert zwei
Dienste. Wo aus zwei Zahlen eine wird, entscheidet, was die Zahl **bedeutet**:
das Maximum in Go wäre eine obere Schranke und für eine Quote nicht „Anteil der
5xx an allen Anfragen", was der Contract wörtlich sagt; nur `web` zu lesen
verschwiege einen 500 aus der eigenen API. `slis.yml` bekommt deshalb zwei
`timseil:site:*`-Regeln, die über die **Anfragen** summieren statt über die
Dienste. Die drei aus F3 bleiben unverändert — sie tragen das `service`-Label,
nach dem F9 schneidet und F10 alarmiert. ADR 0041 §2.

Nebeneffekt, und er war die zweite offene Stelle aus ADR 0040: **die Zuordnung
Service → System-Slug ist damit der Regex in der Regel.** In Go steht keine
Tabelle, die zwei Traefik-Namen auf einen Slug abbildet.

### Was das Labor nicht beweisen konnte

`uptime90d` ist im Labor `null`, und das ist richtig: dort hat nie eine externe
Sonde gemessen. Bewiesen ist deshalb der **Weg**, nicht der Wert — die
Arithmetik gegen echtes Postgres (acht `//go:build db`-Tests, darunter der
Zaunpfahl bei Tag 90 gegen Tag 91 und die gemessene Null gegen die fehlende),
und die Strecke bis auf die Seite mit den beiden Zeilen von oben.

**Offen: die Abnahme gegen Produktion.** Dort trägt `ops_days` echte
Sondenmessungen, und erst dort bewegt sich der Uptime-Badge zum ersten Mal.

### Was sonst noch dabei herausfiel

- **`docs/slo.md`** ist ab jetzt die verbindliche Fassung der SLOs — mit der
  Abfrage hinter jedem SLI, dem Fenster, und dem, was jeder *nicht* sehen kann.
  Anhang A und Handbuch-Kapitel 28 verweisen darauf.
- **Zwei Sätze im Runbook waren falsch**, beide seit F3, beide unten in
  „Gefunden".
- **`tools/check-rule-names.sh`** hält die **zwei** Namen, die der Go-Code
  abfragt, gegen `slis.yml` — und seit der Kontrolle auch die Gegenrichtung, auf
  `timseil:site:*` beschränkt: eine Site-Regel, die niemand liest, ist derselbe
  Defekt von hinten. Die drei per-Dienst-Regeln bleiben ausgenommen, sie warten
  auf F9 und F10. Zweites Gate dieser Form nach `check-probe-cadence.sh`, und
  der Auslöser stand auch hier vorher fest: ADR 0040 §4 hat einen Preis auf ein
  Umbenennen gesetzt, bevor jemand umbenannt hat.

### Und der zweitstärkste Fund war die Kontrolle selbst

**Vor dem Push lief ein zweiter Durchgang über den fertigen Diff, und er hat
einundzwanzig Sachen gefunden** — kein einziger Laufzeitfehler, aber zwei echte
Codefehler und, unangenehmer, mehrere falsche Sätze *über* richtigen Code. Die
drei, die weh tun:

1. **Im Backlog stand ein `check-snapshots`-Ausschnitt, den es so nie gab.**
   Gerundet (`p95Ms=48.70`), zwei Zeilen weggelassen, die Fußnote des Skripts
   entfernt — als „mechanisch nachgeprüft" ausgegeben. Ein von Hand geglätteter
   Beleg in einer Datei, deren erster Absatz sagt, dass jede Behauptung an einen
   Beleg gebunden ist. Ersetzt durch die wörtliche Ausgabe zweier Läufe.
2. **Die WARN-Zeile für einen unmöglichen Wert konnte den Wert nicht drucken.**
   `slog` marshalliert `float64` über `encoding/json`, und das lehnt `±Inf` ab —
   herausgekommen wäre `"value":"!ERROR:json: unsupported value: +Inf"`. Genau
   die eine Zahl, für die die Zeile existiert. Der Test daneben prüfte nur den
   Zustand und lief grün darüber hinweg. Beides repariert; der neue Test fällt
   gegen den alten Code, nachgestellt.
3. **`--snapshots` konnte beim zweiten Lauf hintereinander leer grün werden.**
   `docker compose restart` behält das Log, also erfüllte die Zeile des ersten
   Laufs die Prüfung des zweiten. Jetzt wird gezählt statt gesucht — die Ausgabe
   oben zeigt `(0 → 1)`, der Lauf direkt danach `(1 → 2)`.

Dazu ein Wettlauf im selben Skript, der im schlimmsten Fall **den Fehler
gemeldet hätte, den diese Phase verhindert**: `force_run` wartete darauf, dass
`/api/health` antwortet, nicht darauf, dass der Lauf fertig ist. Fiel das INSERT
zwischen die beiden Messungen, meldete das Skript „a failed run wrote a row and
pushed the last good measurement off the page". Jetzt wartet es auf die Logzeile
der Schleife.

Der Rest waren Zahlen und Verweise: „a month ago" für drei Tage, „zwei Phasen"
für zwei Dokumente aus einer, „neun Zeilen auseinander" für zweiundzwanzig,
0,17 Prozentpunkte statt 0,16, `Loki` statt der TSDB, und ein ADR über 91 Tage,
dessen **Dateiname `neunzig` sagte**.

**Die Lehre ist dieselbe wie der Hauptfund, eine Etage höher:** Der Text über
eine Messung driftet leichter als die Messung. Und niemand prüft ihn — es gibt
kein `make check` für einen Absatz.

### Und CI fand zwei weitere, die beide Durchgänge nicht sehen konnten

**Der lokale Linter kann hier seit Go 1.26 nicht mehr urteilen** — v2.12.2
stürzt beim Laden ab, gepinnt ist v2.13.1. Drei Runden lang hieß „`make check`
grün außer `check-lint`" deshalb *ungeprüft*, nicht *in Ordnung*. CI hat den
Unterschied bezahlt:

1. **ST1005**, an einem Fehlertext, der mit `Get "http://…` beginnt — die
   wörtliche Ausgabe von `http.Client`. Repariert nicht mit `//nolint`, sondern
   mit dem echten Typ: `&url.Error{Op: "Get", …}`. Das ist ohnehin genauer, weil
   `errors.Is` und `errors.As` sich dann verhalten wie in Produktion.
2. **Ein Wettlauf in meinem eigenen Test.** `TestTheFirstRunHappensBeforeTheFirstTick`
   wartete darauf, dass die Zeile in der Datenbank steht, und las dann das Log —
   `runOnce` schreibt aber erst die Zeile und protokolliert danach. Auf dem
   Laptop einen Tag lang grün, in CI rot. Jetzt wartet **jeder** Test dieser
   Datei auf die Logzeile, mit der ein Lauf endet, statt auf einen Zwischenstand
   plus 20 ms Schlaf. 200 Durchläufe und `-race` grün.

Der zweite ist der unangenehmere: **ein Test, der auf das falsche Ereignis
wartet, ist kein Test, sondern eine Wette** — und er hat genau die Phase
beschädigt, die davon handelt, dass eine Zahl an einen Beleg gebunden sein muss.

**Als Nächstes:** F5 gegen Produktion abnehmen, dann Stufe F triagieren — F6–F11
liegen hinter dem Launch.

---

## Vorher — 26.08.2026, F3 abgenommen: Labor und Host

**Seit heute hat die Seite ihre drei Zahlen — als Regel, noch nicht auf der
Seite.** `Metrics.p95Ms`, `Metrics.errorRate` und `Metrics.uptime90d` haben ab
jetzt je eine Recording Rule über `traefik_service_*`, und die Namen sind ein
Vertrag mit F5. Sechs Scrape-Jobs statt drei, alle mit Daten:

```
✓ all scrape jobs up — 6 jobs: alloy loki node postgres prometheus traefik
✓ timseil:request_duration_seconds:p95_5m → api=0.0975  web=0.0983
✓ timseil:requests:error_ratio_5m         → api=0       web=0
✓ timseil:service:availability_5m         → api=1       web=1
```

Die Null in der zweiten Zeile ist der Punkt: sie ist **gemessen**, nicht leer.
Der `or … * 0`-Zweig ist genau dafür da, und ohne ihn wäre „keine Fehler" als
„nicht gemessen" auf der Seite gelandet.

**Die Vorbedingung ist gelöst, auf beiden Seiten.** Nicht wir gehen ins
`dokploy-network`, Traefik kommt zu uns ins `observability-network` — unter dem
Alias `timseil-traefik`, den `prometheus.yml` scrapt. Im Labor bewiesen
(`job=traefik` up, 135 Serien) und auf dem Host angehängt.

**Die offene Haltbarkeitsfrage ist beantwortet, und die Antwort ist genauer als
die Befürchtung.** Der Proxy ist ein einfacher Container, kein Swarm-Dienst. Die
Anbindung **übersteht einen `docker restart`** — sie steht in der Container-Config
des Daemons, nicht im Startbefehl. Was sie nicht übersteht, ist ein Neuerzeugen
des Containers, also ein Dokploy-Upgrade. Die Lektion vom 24.08. war ein
*Redeploy*, kein Neustart; die Unterscheidung ist der ganze Unterschied.
Betriebsfest, nicht upgradefest — **der Relay-Fallback aus ADR 0040 bleibt
ungebaut.**

### Der stärkste Fund — und er hat die Abnahme bestanden

**Das Abnahmekriterium war erfüllt und die Zahl trotzdem keine Messung.**
Verlangt war „ein p95, der zu einem k6-Lauf passt": Regel 98 ms, k6 75 ms,
gleiche Größenordnung. Was stutzig machte, war die Richtung — Traefik misst
*weniger* als k6 und lag trotzdem höher.

Traefiks Standard-Buckets sind `0.1, 0.3, 1.2, 5.0` Sekunden. **7582 von 7896
Anfragen lagen im ersten Bucket.** `histogram_quantile` interpoliert dann linear
zwischen 0 und 100 ms — die Zahl ist Arithmetik auf einer Bucket-Kante, und
keine einzelne Anfrage wurde je mit irgendeiner Dauer beobachtet, nur mit
„unter 100".

Das ist Invariante 1 in dem einen Kostüm, das sie nicht erkennt: **kein
fehlender Wert, der sich als vorhanden ausgibt, sondern ein vorhandener, den
keine Beobachtung stützt.** Jeder Wächter im Repo sucht nach dem ersten Fall.

Repariert mit Prometheus' eigenen Default-Buckets, in `compose.lab.yaml` und im
Runbook für die statische Konfiguration des Hosts. Die Abnahme danach, 6 Minuten
Last damit das 5-Minuten-Fenster voll ist, 14 156 Anfragen, 0 % Fehler:

```
k6    http_req_duration p(95)                    72,54 ms
Regel timseil:request_duration_seconds:p95_5m    74,62 ms
```

**Zwei Millisekunden, und die Richtung ist erklärbar** — Traefik misst weniger
als k6 und liegt trotzdem darüber, weil innerhalb des Buckets interpoliert wird.
Der Fehler wohnt an den Bucket-Kanten, und die belastbare Aussage lautet „auf
einen Bucket genau", nicht „72 ms".

**Derselbe Fehler steht eine Etage tiefer noch da, bewusst:** `/api/health`
antwortet in ein bis zwei Millisekunden, liegt damit im untersten Bucket, und
die Regel liefert `0,00475` — wieder eine Interpolation. Traefik nimmt eine
Bucket-Liste, nicht eine je Dienst; die Zahl der Seite ist die des Proxys über
die Seite. Aufgeschrieben statt repariert. Ausgeschrieben in Beitrag 005.

### Und gegen Produktion, am 26.08.

**Der Fund gilt auch dort — und ist dort inzwischen repariert.** Traefik hängt
im `observability-network`, Alias `timseil-traefik`, angehängt ohne Neustart.
Vorher: Voreinstellung `0.1, 0.3, 1.2, 5.0` und **177 von 181** Beobachtungen im
ersten Bucket. Nachher, mit derselben Liste wie im Labor:

```
le=0.005  0     le=0.05   21     ← 19 Beobachtungen in (0.01, 0.025]
le=0.01   0     le=0.075  22     ←  2 in (0.025, 0.05]
le=0.025  19    le=0.1    22     ←  1 in (0.05, 0.075]
```

p95 jetzt 48,4 ms, interpoliert zwischen 0.025 und 0.05 — **immer noch eine
Interpolation**, aber über ein 25-ms-Band mit Beobachtungen auf beiden Seiten
statt über ein 100-ms-Band mit einer Untergrenze von 0. Vorher war das Ergebnis
eine Funktion der Bucket-Wahl, jetzt bewegt es sich mit der Latenz.

**Was diese Zahl nicht ist:** n = 22, alles `code=200 GET`, in Sekunden erzeugt.
Das ist „Auflösung bestätigt", keine Latenz-Baseline — die ergibt sich erst aus
Stunden echtem Verkehr.

**Die Haltbarkeitsfrage ist beantwortet.** `docker restart dokploy-traefik`, und
`observability-network` steht danach unverändert in der Netzliste, belegt an
einer frischen `StartedAt`. Betriebsfest, nicht upgradefest — der Relay-Fallback
aus ADR 0040 bleibt ungebaut.

### Abgenommen gegen Produktion, 26.08.2026, 19:56 UTC

**Sechs Jobs, alle `1`** — `prometheus alloy loki traefik node postgres`. Acht
Container laufen, die zwei neuen Exporter inklusive.

Und die Abnahme selbst, beide Richtungen der Invariante in einer Abfrage:

```
timseil-web@docker    p95 0.0246   error_ratio 0     availability 1
timseil-api@docker    p95 NaN      error_ratio NaN   availability NaN
```

**`web` ist gemessen und liefert eine echte Null** — der `or … * 0`-Zweig
greift. **`api` ist nicht gemessen und liefert `NaN`**, weil die Anfragen nur
auf `/` gingen; die Regel erfindet dafür keine Null. Genau der Unterschied, den
Invariante 1 verlangt, gegen Produktion statt gegen das Labor.

Davor stand dieselbe Abfrage dreimal auf `NaN` — der letzte Verkehr war der
Deploy-Verify, das 5-Minuten-Fenster war leer. Auch das ist die richtige
Antwort, und der Übergang `NaN → 0` ist der eigentliche Beweis.

### Zwei Dinge, die der Deploy nebenbei gelehrt hat

**Der Merge löst die Pipeline sofort aus.** „Command-Feld nach dem Merge" war
die falsche Reihenfolge — das Feld gehört zwischen den grünen PR-Lauf und den
Merge. Der `deploy`-Job scheiterte deshalb einmal mit *„the panel does not run
the rollout this repository defines"*, und das ist die Sperre bei der Arbeit:
sie hielt an, **bevor** irgendetwas lief, die Seite blieb auf dem alten Build.
Kostet einen Wiederholungslauf.

**„Deploy grün" und „die Dienste laufen" sind zwei Aussagen**, und die erste
Messung danach zeigte `node-exporter` und `postgres-exporter` als fehlend, dazu
die Zwillinge noch am Leben. Kein Fehler — die Abfrage fiel mitten in den
Rollout, `deploy.sh` verifiziert nur api und web, Schritt 4 und 5 laufen danach
weiter. Eine Minute später war alles da. **Der Reflex, den ersten Blick zu
melden, wäre der F2-Fehler mit umgekehrtem Vorzeichen gewesen.**

**Als Nächstes: F5** — SLO-Definition und die PromQL-Snapshots nach Postgres.
Erst dort verlassen die drei Zahlen Prometheus und erreichen die Seite;
`Metrics.*` steht bis dahin weiter auf `null`, und das ist so geplant.

---

## Vorher — 24.08.2026, F2 gegen Produktion abgenommen

**Der Stack läuft auf dem Host, und die Abnahme lief in Grafana statt in einem
Skript.** Beide Hälften:

```
up  →  job="prometheus"  job="alloy"  job="loki"      alle 1
{service="api"}  →  JSON-Zeilen mit level, msg, trace_id
```

**Was die zweite Hälfte nebenbei beweist, und es ist mehr als F2 versprochen
hat.** Die angezeigte Zeit `21:58:54.513` (CEST) und das Feld
`"time": "2026-08-24T19:58:54.513388797Z"` sind dieselbe Zeit — **der
gespeicherte Zeitstempel ist der aus der Zeile**, nicht der des Ingests, und
zwar in Produktion statt gegen eine Vorrichtung. Die Nanosekunden aus Go stehen
unversehrt darin. Das war der offene Punkt aus F1a, und er ist damit zweimal
belegt.

Sichtbar sind außerdem die drei Hintergrundschleifen mit ihrer Korrelation —
`contact dispatch`, `ops roll-up`, `contributions refresh`, jede mit `trace_id`.
F1s Arbeit, zum ersten Mal von außen gelesen statt behauptet.

**`job="crowdsec"` steht nicht dabei**, und das ist der eigentliche Beleg dieser
Session: die Datasource hängt über den Alias an *unserem* Prometheus. Ohne den
Alias hätte genau dort der Nachbar geantwortet.

### Was diese Abnahme gekostet hat — vier Fehler, alle im Aufgeschriebenen

Nicht einer davon war im Gebauten. Alle vier standen in Dokumenten, die
behaupteten, was gilt, und die niemand ausgeführt hatte:

1. **Der Rollout startete die drei Dienste nie.** Grün, ausgeliefert, nicht
   gelaufen. Eigener Eintrag unten, dazu `tools/check-rollout.sh`.
2. **`up{stack="timseil"}` kann nie etwas liefern** — `external_labels` hängen
   nur an Daten, die den Server verlassen.
3. **Der Config-Beleg widersprach seinem eigenen Fließtext** (zwei `sha256sum`).
4. **Die Abnahme hätte die eigenen Rollout-Zwillinge als fremd gemeldet.**

Die Gemeinsamkeit ist benennbar: **jede dieser Zeilen war geschrieben und nie
ausgeführt worden.** Der 5-GB-Lauf war gemessen, die Grenzen waren gemessen —
aber der Weg von „gemergt" zu „läuft und wird gelesen" bestand aus Sätzen. Das
ist die Lehre dieser Stufe, und sie gehört in den Beitrag zu F2.

---

## Vorher — 23.08.2026, F2 gebaut

**Seit heute hebt etwas die Zeilen auf, und die Grenze darauf ist gemessen.**
Drei Container mehr: `prometheus`, `loki`, `alloy` — keiner davon mit einem
`depends_on` in seine Richtung, weil die Seite weiterläuft, wenn alle drei weg
sind.

```
✓ prometheus scrapes itself, alloy and loki — all up
✓ loki holds alloy api db loki prometheus web
✓ api: the stored timestamp is the one in the line (2026-08-23T18:51:43.363325483Z)
✓ web: the stored timestamp is the one in the line (2026-08-23T18:51:43.398Z)
```

**Der offene Punkt aus F1a ist damit geschlossen** — Nanosekunden aus Go,
Millisekunden aus Node, beide mit *ihrer eigenen* Zeit in Loki statt mit der des
Ingests. Gemessen gegen die echten Produzenten, nicht gegen eine Vorrichtung.

### Der Fund, und er ist eine Korrektur am eigenen Plan

**Loki hat keine größenbasierte Retention.** Bauplan Kapitel 10 und ADR 0007
verlangen beide eine „Compactor-Grenze ~5 GB" — die Einstellung existiert nicht.
Lokis Retention ist ausschließlich zeitbasiert. Prometheus hat
`--storage.tsdb.retention.size`, Loki hat keine Entsprechung, und eine Zeile in
unserer Konfiguration, die so täte, wäre ein Limit, das durchgesetzt *aussieht*.

Die Decke ist deshalb eine **Rate**, kein Volumen: `per_stream_rate_limit` gegen
den Amoklauf, `ingestion_rate_mb` gegen denselben Flood über mehrere Streams,
die 14 Tage für den Dauerbetrieb. Der Bauplan bleibt unverändert (ADR 0027 §2);
korrigiert wird ADR 0039 und das Runbook, also das, was behauptet, was **gilt**.

### Der zweite Fund kam erst durch die Abnahme, und er hat den Entwurf geändert

Der erste 5-GB-Lauf war **grün und trotzdem falsch**:

| | nur das Loki-Limit | mit Limit an beiden Enden |
|---|---|---|
| `loki-data` | 2 MB | 6 MB |
| **`alloy-data`** | **76 MB** | **3 MB** |
| von Alloy gelesen | 645 022 Zeilen | 1 182 325 |
| an Loki gesendet | 2 379 | 11 606 |
| im Collector verworfen | 0 | 1 162 520 |

Loki hielt seine Grenze und wuchs um 2 MB — der Rückstau lag danach im
Write-Ahead-Log des Collectors, achtunddreißigmal so groß wie der Speicher, den
die Grenze geschützt hatte, **auf derselben Platte wie Postgres**. Ein
Rate-Limit am Ziel entfernt keinen Druck, es verschiebt ihn. Also steht dieselbe
Decke jetzt auch an der Quelle (`stage.limit`, 500 Zeilen/s je `service`,
verwerfend). Beide Zahlen bewegen sich zusammen, und beide Dateien sagen das im
Kommentar.

**Was die Abnahme nicht beweist**, und es steht bewusst hier statt als Haken:
Rate × Retention sind keine 5 GB. Der über Tage gehaltene Flood wächst weiter —
kein Loki-Schalter schließt das, der Wächter dafür ist der Disk-Alarm bei 70 %
aus **F10**.

### Ein dritter Fund, klein und übertragbar

`discovery.docker` liefert **ein** Ziel je Container, nicht eins je
Container-Netz-Paar. Die Regel, die Duplikate von api und web verhindern sollte,
behielt nur Ziele im `*_default`-Netz — und ließ damit genau die Container
durch, die **ein** Netz haben. Vier von sechs Diensten fehlten, der Stack war
grün, Loki halb leer. Die Regel ist weg; die Messung steht als Kommentar in
`ops/alloy/config.alloy`. Ein Duplikat, das man nicht gemessen hat, ist ein
Duplikat, gegen das man keinen Filter schreiben sollte.

**Der Socket ist die eine Ausnahme dieses Repositories**, und sie ist eng: ein
Dienst, ein literaler Pfad, `:ro` erzwungen, drei Selbsttests. Read-only macht
ihn enger, nicht sicher — ADR 0039 §3 sagt das, statt es zu umschreiben.

**Gegen den Host geprüft ist noch nichts.** Der 5-GB-Lauf lief lokal gegen
dieselbe Datei, die dort laufen wird; auf dem Host folgt ein Hash-Vergleich der
geladenen Konfiguration, keine zweite Messung.

**Die drei Fragen an den bestehenden Prometheus sind beantwortet, das Ergebnis
steht nicht hier.** Ausgang, soweit er die Aufgabe betrifft: die Vorbedingung
für den Host-Teil ist erfüllt, es wird nichts doppelt gescrapt, und dabei sind
drei Punkte aufgefallen, die nicht F2 sind und nicht hierher gehören.

**Als Nächstes: ein Alias, dann der Host-Teil von F2** (Netz anlegen, Grafana
anhängen, zwei Datasources, Config-Hash), dann F3, F5.

---

## Vorher — 23.08.2026, F2 ist entblockt

**Gegen [#147](https://github.com/G1NG4R/timseil-dev/issues/147) gemessen, das
Ergebnis steht nicht hier.** Es ist Ist-Stand dieses Hosts und liegt in der
lokalen Datei; öffentlich gehört die Aufgabe und ihr Ausgang, nicht der Zustand.

**Der Ausgang, in drei Sätzen:**

1. **Die Grenzen aus ADR 0027 halten.** `db`, `api` und `web` liegen alle weit
   unter ihrem Limit — nachgetragen als §3a dort, mitsamt dem, was die Messung
   *nicht* beweist: sie war Leerlauf, die Gegenprobe unter Last gehört zu L8.
2. **RAM und Platte sind kein Engpass.** Das war die Sorge, mit der #147
   aufgemacht hat, und beide Antworten sind entspannt genug für F2.
3. **Punkt 1 von #147 ist beantwortet: es gibt eine bestehende Grafana.**

**Damit ist die Entwurfsfrage entschieden, die der Bauplan offengelassen hatte.**
Er sagt an einer Stelle „Prometheus und Loki im selben Dokploy-Stack" und an
anderer „bestehende Grafana-Instanz einbinden. **F2 macht beides:** eigener
Prometheus, eigener Loki, Alloy als Collector im eigenen Stack — die bestehende
Grafana als Oberfläche, mit unseren Datasources.

Der Grund ist ADR 0027s eigene Haltung: **eine Grenze, die wir behaupten, muss
von uns durchgesetzt werden.** F2s Abnahmekriterium ist „ein künstlich erzeugtes
5-GB-Log löst das Limit aus, statt die Platte zu füllen" — das prüft nur etwas,
wenn das Limit in unserer Konfiguration steht und nicht in der eines fremden
Stacks auf derselben Maschine.

**Der Bauplan wird dabei nicht angefasst.** Kapitel 10 trägt drei Zahlen, die die
Messung widerlegt; sie bleiben stehen. ADR 0027 §2 sagt warum: „den Plan an die
Umsetzung anzupassen löscht die Spur dessen, was sich geändert hat." Korrigiert
wird das Dokument, das behauptet, was **gilt** — nicht das, was **geplant war**.

**Als Nächstes: F2a** — der Stack läuft. Dann F2b (die Grenzen sind bewiesen),
F3, F5.

---

## Vorher — 23.08.2026, F4 abgenommen

**F4 ist gemergt und in Produktion belegt.** [#169](https://github.com/G1NG4R/timseil-dev/pull/169),
`dbea559`, Release **`v0.4.0`**, Deploy `ok … 249 s`, gemeldet 14:40:48 UTC.

**`INTERNAL_PROBE_TOKEN` ist bewiesen** — die erste Benutzung überhaupt, seit
E5c als offener Punkt geführt. Der Lauf sagt beides in einer Zeile:

```
probe up https://timseil.dev 489ms
```

`up` heißt hier `GET /` → 200 **und** `POST /api/internal/probe` → 204. Ein
falscher Token hätte den Lauf mit „misconfiguration, not an outage" rot beendet
und **nichts** geschrieben.

**Die Sonde läuft von selbst.** Erster geplanter Lauf 14:56:27 UTC,
`event: schedule`, ohne dass jemand ihn angestoßen hat. **Belegt ist damit das
Anlaufen, nicht die Kadenz** — dazu unten ein offener Punkt, denn die Kadenz ist
der Faktor in `down_sec`.

**Der Beleg steht auf der Seite und ist von außen nachzählbar:**

```
GET https://timseil.dev/api/systems/timseil-dev
vorher :  byState = {"nodata": 91}
nachher:  byState = {"nodata": 90, "ok": 1}
          days[-1] = {"d":"2026-08-23","state":"ok","downSec":0}
```

90 + 1 = 91. Invariante 7 hält.

**`make check-deployed --host`: 10 von 10 Behauptungen**, darunter die zwei, die
nur der Host machen kann — die laufenden Container **sind** die veröffentlichten
Digests, für api und für web.

**Die Zeitreihe auf dem Host, und sie sagt mehr als „grün":**

```
14:40:59  uptime backfill  no log yet     ← Lauf beim Start
14:45:59  ops roll-up      days: 0
14:47:58  ← Sondenzeile (workflow_dispatch)
14:50:59  ops roll-up      days: 1        ← das Raster kippt
14:55:59  uptime backfill  no log yet     ← exakt 15 min nach dem ersten
14:56:34  ← Sondenzeile (schedule)
```

Die 15-Minuten-Kadenz aus `policy.go` ist damit gegen die Uhr belegt, nicht gegen
den Code. `ops_checks` trägt **2 Zeilen, beide `origin = probe`**, keine
`backfill` — richtig, es gab keinen Ausfall. Dass `ops_days.checks_total` bei der
Messung auf **1** stand, ist kein Fehler: der Roll-up lief 14:55:59, die zweite
Zeile kam 14:56:34. Das Raster darf bis zu fünf Minuten hinter den Daten liegen,
`aggregateEvery` ist genau dafür auf `ProbeInterval` gesetzt.

---

### **Tag 1 von 91 ist der 23.08.2026**

Das ist die Zahl, die diese Phase eigentlich liefert. Ab hier ist jede Zelle im
Betriebsraster gemessen. Der Bauplan (Zeile 1481) verlangt **≥ 7 Tage vor
Launch** — frühestes ehrliches Launch-Datum für das Raster: **30.08.2026.**

---

**Was nicht abgenommen ist, und es steht bewusst hier statt als Haken:**

- **Die Backfill-Hälfte.** Sie braucht einen echten Ausfall. Bewiesen gegen einen
  echten Postgres und gegen die Datei, die `probe.sh` selbst geschrieben hat —
  Produktionsbeweis liegt auf **M1**.
- **`source_ref`.** Entsteht erst bei einer Wiedereinspielung, also mit demselben
  Ausfall.
- **Der Uptime-Badge bewegt sich nicht.** `uptime90d` ist weiter `null`, er liest
  `metric_snapshots` — das baut **F5**.

**Als Nächstes: die Messung vor F2** ([#147](https://github.com/G1NG4R/timseil-dev/issues/147)),
dann F2, F3, F5.

---

## Vorher — 23.08.2026, F4 gebaut

**Seit heute misst etwas von außen, und das Raster hat seine erste gemessene
Zelle.** Gegen den Dev-Stack, durch einen Traefik-Ersatz, damit `/` und
`/api/*` unter einer Adresse liegen wie in Produktion:

```
probe up http://127.0.0.1:18090 38ms
{"level":"INFO","msg":"ops roll-up","days":1}

 day        | state | checks_total | checks_up | down_sec
 2026-08-23 | ok    |            1 |         1 |        0
```

`days: 0` stand dort seit C7. Das war richtig — der Endpoint nahm Rohdaten an,
und niemand rief ihn. Jetzt ruft alle fünf Minuten jemand an.

**Der Leser hat den echten Branch erreicht, ohne dass irgendetwas gepusht war:**

```
{"level":"INFO","msg":"uptime backfill","state":"no log yet"}
```

Das ist ein 404 von `raw.githubusercontent.com` auf `ops-data/uptime-log.txt`,
unauthentifiziert, als Normalzustand behandelt. Ein Host, der seit F4 nicht weg
war, hat kein Ausfallprotokoll.

**Was gebaut ist**, in fünf Commits: `api/internal/uptime` (Grammatik,
Expansion, Leser), `BackfillOpsChecks`, `tools/probe.sh`,
`.github/workflows/probe.yml`, `tools/check-probe-cadence.sh`. Dazu ADR 0038,
zwei Runbooks, `UPTIME_TRANSPORT` und der Log-Beitrag 002.

**Die fünf Entscheidungen stehen in ADR 0038**, drei davon abweichend vom
Bauplan oder darüber hinaus: kein SMTP aus dem Workflow (der rote Lauf ist der
Alarm, F10 baut den richtigen Pfad), `GITHUB_TOKEN` mit Job-Scope statt eines
langlebigen PAT, und „`401` ist kein Ausfall, sondern unser Tippfehler".

**Ein zweiter Fund kam erst beim letzten Prüflauf.** `make check-db` fährt mit
`-count=1`, `make check` nicht — und unter `-count=1` waren **meine eigenen**
Tests flakig: `waitFor` wartete auf ein Signal, das die Schleife *vor* der
Logzeile setzt, also las die Zusicherung manchmal ein leeres Log. Der Testcache
hatte das in `make check` verdeckt. Repariert, indem die Naht wegfiel: die
Zusicherungen fahren `runOnce` jetzt synchron, und die Schleife selbst hat
**einen** Test für ihre **eine** Eigenschaft (Start-Lauf, Tick, Stop). Danach die
Suite unter `-race` — das fand den Eintrag zu `internal/contact` unten.

**Der stärkste Fund ist klein und übertragbar.** `time.Parse` akzeptiert einen
Sekundenbruchteil **auch dann, wenn das Layout keinen nennt** — dokumentiert,
und die einzige Stelle, an der die Funktion großzügig ist. `09:15:00.123Z`
parste sauber und formatierte sich zu `09:15:00Z` zurück: eine Schreibweise, die
die Grammatik zu verbieten behauptet, still akzeptiert und gerundet. Die Regel
ist jetzt der Rundlauf selbst, `at.Format(layout) != feld`. Ein Formatstring
beschreibt, was man akzeptieren *will*; die Menge dessen, was ein Parser
akzeptiert, ist meistens größer.

**Was noch fehlt** — beides ist eine Aufgabe für dich, nicht für mich:

1. **`INTERNAL_PROBE_TOKEN` als Repository-Secret.** Muss **vor** dem Merge
   stehen: sobald `probe.yml` auf `main` liegt, läuft die Sonde alle fünf
   Minuten, und ohne Token läuft sie rot. Klickweg in
   `docs/runbooks/github.md`, Abschnitt „Der `probe`-Workflow".
2. **`ops-data` ist lokal einen Commit voraus** (`ec86c83`, der Branch-README
   erklärt jetzt das Dateiformat). Eigener Push, nicht Teil des PR.

**Als Nächstes: F2** — Alloy, Prometheus, Loki. Die offene Vorbedingung dazu
steht weiter unten ([#147](https://github.com/G1NG4R/timseil-dev/issues/147)).

---

## Vorher — 23.08.2026, Stufe F1 abgenommen

**F1 ist gemergt und in Produktion belegt.** [#167](https://github.com/G1NG4R/timseil-dev/pull/167),
`1f56a8c`, Release **`v0.3.0`** (Tagger G1NG4R, kein Bot), Deploy `ok … 245 s`,
gemeldet 11:56:41 UTC.

**Der Beleg steht auf der Seite selbst**, und er ist besser als jeder Log-Grep,
weil ein Fremder ihn nachvollziehen kann:

```
GET https://timseil.dev/  → 200,  x-request-id: d7ae967a…
<dl><dt>api</dt><dd>ok</dd><dt>version</dt><dd>v0.3.0</dd></dl>
```

Diese Zeichenkette ist durch die ganze Kette gelaufen — `proxy.ts` prägt die ID,
`serverFetch` trägt sie zur API, `/api/health` antwortet, der Render zeigt sie.
Und sie nennt die Release-Nummer **dieses** Merges. Dazu: `/healthz` trägt
**keine** `x-request-id` (der `matcher` schließt ihn aus, Traefik fragt ihn
einmal pro Sekunde und pro Backend), und zwei Anfragen bekommen zwei
verschiedene IDs.

**`make check-deployed --host`: 10 von 10 Behauptungen.**

| | |
|---|---|
| head of main | `1f56a8c`, 11:52:33 UTC |
| api-Image | `sha256:b52f3eb79598a96a2d3933c1020bd66de4990f491e22bc4e6f82a80cf9b1ee1a` |
| web-Image | `sha256:10f7142993738c699fbd2caa0b259fda4685a4c8c194c07bd1b4642483877de4` |
| gebaut / läuft seit | 11:53:45 / 11:56:51 UTC |

**Die zwei, die nur der Host machen kann, sind darunter:** die laufenden
Container **sind** die veröffentlichten Digests, für api und für web. Vom Klon
aus sind acht davon grün und die neunte heißt `– not asked here` — geführt wurde
sie auf dem VPS mit

```sh
cd ~/timseil-dev && git pull && sh tools/check-deployed.sh --host
```

Damit ist die Kette vom Commit bis zu den Bytes auf der Maschine geschlossen,
und **auch die Produktionsabnahme von F1a ist nachgeholt** — sie fehlte seit dem
Morgen des 23.08. und stand als Schuld in diesem Abschnitt.

**Als Nächstes: F4, nicht F2** — und die Abweichung von der Bauplan-Reihenfolge
ist bewusst. F4 ist die einzige Phase der Stufe, deren Wert vom **Startdatum**
abhängt: das 91-Tage-Betriebsraster braucht Historie, und Historie lässt sich
nicht nachbauen. Prometheus und Loki halten 7 und 14 Tage — dort kostet ein
späterer Start nichts Dauerhaftes. Dazu hat F4 keine offene Vorbedingung, F2
schon ([#147](https://github.com/G1NG4R/timseil-dev/issues/147): der Host trägt
mehr als diesen Stack), F4 benutzt als Einziges das noch unbelegte
`INTERNAL_PROBE_TOKEN`, und es ist die einzige F-Phase, die etwas erzeugt, das
auf der Seite sichtbar wird. „Im Zweifel Inhalt."

---

## Vorher — 23.08.2026, F1b gebaut

**Eine Anfrage an `/` hinterlässt jetzt eine Zeile in beiden Containern, und
eine ID findet beide.** Gemessen gegen den Dev-Stack, mit einem von außen
vorgegebenen `traceparent`:

```
{"msg":"request","path":"/api/health","status":200,
 "request_id":"eff2c10b…","trace_id":"d2ad2aad…"}                        ← api
{"msg":"upstream request","path":"/api/health","status":200,"duration_ms":88,
 "upstream_request_id":"eff2c10b…","request_id":"dc51add8…","trace_id":"d2ad2aad…"}  ← web
```

`upstream_request_id` **ist** die `request_id` der API-Zeile. Das ist die
Brücke: die API übernimmt eine eingehende `X-Request-Id` nur vom
vertrauenswürdigen Peer, also wird die von web gesendete nicht ihre — web
schreibt deshalb auf, welche es war. Der Wortlaut des Bauplans gilt damit in
einem Sprung, über `trace_id` in keinem.

**Der Fund der Phase steckte nicht im neuen Code, sondern im alten.**
`Scrub("peer 2001:db8:: is gone")` gab in der API seine Eingabe zurück:
`matchAddr` übersprang jeden Kandidaten, der auf einen Doppelpunkt endet, als
Satzzeichen — und `::` ist Syntax. Jede IPv6-Adresse, die auf ihrem Nulllauf
endet, stand seit F1a im Log eines Dienstes, dessen Datenschutzseite keine
verspricht.

**Warum der Fuzzer das nicht finden konnte, ist der übertragbare Teil.**
`FuzzScrubRemovesEveryAddressItCanSee` rescannt mit `addressesIn`, und das ruft
denselben `matchAddr` — die Eigenschaft lautet also „der Filter sieht keine
Adresse mehr, **die er sehen kann**". Ein Kandidat, den der Matcher nie ansieht,
ist einer, nach dem die Eigenschaft nie fragt. Der Web-Test rescannt stattdessen
mit `net.isIP` über jeden Teilstring und teilt keine Zeile mit dem Matcher; er
hat `bA::` in dreitausend Zufallseingaben erzeugt. Beide Seiten tragen die
Reparatur, das Korpus einen Eintrag mehr, und die zwei Rescans bleiben
**absichtlich verschieden**.

**Daraus wurde eine zweite Entscheidung.** `lib/scrub.ts` rief anfangs
`net.isIP` — dasselbe wie der Test. Rausgeflogen ist es aus einem Bauzwang
(Next übersetzt `instrumentation.ts` auch für die Edge-Runtime, wo `node:net`
nicht lädt), und der Umweg war mehr wert als der ruhige Build: seitdem ist
`isIP` ein **unabhängiges Orakel**. Gemessen über sechs Millionen erzeugte
Token: **0 verpasste** von 35 401 Adressen, **0 über-redigiert**. Der erste Lauf
stand bei 0 verpasst und **12 906** über-redigiert — alle eine Zone-Regel, die
nach `%` alles durchließ; die letzten zwei waren `0.0.0.0::`, wo eine
eingebettete IPv4 nicht das Ende der Adresse ist.

**Die PII-Gegenprobe, gegen den echten Fehlerwert im laufenden Container:**

```
raw   : fetch failed: connect ECONNREFUSED 127.0.0.1:9999
logged: fetch failed: connect ECONNREFUSED redacted-ip
```

**0 Treffer** für das Container-Subnetz im gesamten Log beider Container. Das
ist der Fall, für den der Scrubber in web überhaupt existiert — ADR 0035 hat
`api` in Schritt 3 jedes Rollouts kurz weg, ohne Filter schriebe also jeder
Rollout die Adressen mit.

**Der kaputte Fall der Seite:** `api` gestoppt, `/` abgerufen → **HTTP 200**,
`— NO DATA` in beiden Feldern, Web-Zeile mit `status: 0` unter derselben
`trace_id`, kein Absturz. `serverFetch` wirft nie.

**Zahlen der Phase:** `web/` hatte 195 Zeilen Handcode und **null Tests**; jetzt
99 Tests auf `node --test`, ohne neue Abhängigkeit. Der 2 700-Zeichen-Lauf, der
in Go sieben Sekunden kostete, braucht hier 37 ms; die reine Doppelpunkt-Variante
48 ms.

**`v0.2.0` steht auf origin und zeigt auf `26ffaf7`** — den F1a-Merge. Die
Produktionsabnahme von F1a gehört noch hierher nachgetragen, sobald
`make check-deployed --host` gegen sie gelaufen ist; die Zahlen dieser Phase
oben sind Dev-Stack, nicht Produktion.

**Als Nächstes: F2** — Alloy, Prometheus, Loki. Zwei Zeilen unten warten darauf.

---

## Vorher — 23.08.2026, F1a abgenommen

**Jede Zeile der API trägt jetzt `request_id` und `trace_id`, und keine trägt
PII.** Gemessen gegen den laufenden Dev-Stack, nicht gegen Tests:

```
{"level":"WARN","msg":"internal endpoint refused a request","path":"/api/internal/probe",
 "request_id":"c1ae68…","trace_id":"c6526a…"}
{"level":"INFO","msg":"request","method":"POST","status":401,
 "request_id":"c1ae68…","trace_id":"c6526a…"}
```

Handler-Zeile und Access-Zeile unter einer ID — vorher trug nur die zweite eine.
Ein eingehender `traceparent` von außen wurde übernommen (`4bf92f…4736`), die
eingehende `X-Request-Id` nicht: die Unterscheidung ist ADR 0037.

**Der Fund, der die Phase getragen hat, war fremder Text, nicht ein Feld.**
`mail/smtp.go` verpackt die Antwort des Relays in einen Fehler, `contact` loggt
ihn — und eine SMTP-Ablehnung lautet `550 5.1.1 <jemand@example.com>: …`. Über
dem Aufruf stand bereits *„never the address. F1's PII rule."* Die Absicht war
richtig, die Zeile leckte trotzdem. Zwei weitere Stellen kamen beim Durchsehen
dazu: `mail/log.go` schrieb die **komplette Nachricht** (`envelope`), und
`ratelimit.go` schrieb `r.RemoteAddr` im Klartext. Beide sind an der Call-Site
repariert, nicht im Filter — ein Filter hätte in `envelope` die Adresse
redigiert und Name und Text stehen lassen.

Gegenprobe: Kontaktformular mit Name, Adresse und Merksatz abgeschickt,
**0 Treffer** für alle drei im gesamten Container-Log.

**Sechs Fehler sind beim Bauen entstanden. Einen hat das Lesen gefunden, fünf
haben Maschinen gefunden — und der wichtigste war nicht der, den ich gesucht
habe.**

Vom ersten Lauf gegen den Stack:

1. `"message_id":"redacted-email"`. Eine RFC-5322-Message-ID **ist**
   adressförmig, der Filter hat folgerichtig das Feld gefressen, für das die
   Zeile existiert. Genau eine Ausnahme nach Schlüssel, und sie ist eine Aussage
   über den Wert, nicht über den Namen.

Vom Fuzzer, in dieser Reihenfolge:

2. `[redacted-email]` mit Klammern **beendete** den Domain-Scan und ließ das
   Davorstehende wie eine gültige Domain aussehen.
3. Zwei getrennte Durchläufe (erst E-Mails, dann IPs) störten einander:
   `a@b.tld@c.tld` ließ die zweite Domain stehen, und bei `0@::0.XA` **baute**
   die IP-Redaktion eine E-Mail, die es nicht gab. Jetzt ein Durchlauf — was er
   schreibt, wird nie wieder gelesen.
4. **Ein echtes Leck:** bei `::0.::0` blieb das erste `::0` stehen, weil nur der
   *maximale* Lauf probiert wurde. Und der Lauf-Anfang-Test, der das linear
   halten sollte, war derselbe Fehler noch einmal: bei `::0X%::0` beginnt der
   zweite Lauf bei `%`, `%::0` parst nicht, das `::0` darin wurde nie probiert.
5. **Der wichtigste, und er ist kein Leck, sondern eine Zeitbombe in der
   Gegenmaßnahme selbst.** Ein Lauf aus 2 700 Doppelpunkten und Ziffern brauchte
   **sieben Sekunden** im Logger — und `r.URL.Path` ist nicht längenbegrenzt. Der
   Filter, der das Log schützen soll, wäre der Weg gewesen, den Dienst
   anzuhalten. Ein Kandidat ist jetzt auf 64 Zeichen begrenzt, und der Pfad in
   der Access-Zeile auf 256 — dieselbe Antwort, die `internal/contact` einer
   Origin seit C6 gibt.

Dazu die Erkenntnis, dass **Idempotenz keine erreichbare Eigenschaft ist**: der
Marker ist entweder aus Domain-Zeichen gebaut und wird Teil einer Domain, oder
er ist es nicht und beendet eine — beide Formen sind Duale. Geprüft wird
seitdem, was tatsächlich versprochen ist: *was der Filter erkennt, entfernt er.*

Keiner dieser fünf wäre in einem Review aufgefallen. Das ist der Grund, warum
`traceparent.Parse` und `Scrub` je einen Fuzz-Test tragen und das Korpus der
widerlegenden Eingaben im Repository liegt.

**Kosten, gemessen statt behauptet:** die Zeile, die jede Anfrage schreibt,
kostet **104 ns und null Allokationen**; eine Zeile mit einer echten
Relay-Ablehnung 6,9 µs.

**Zahlen der Phase:** 48 Call-Sites auf `…Context` umgestellt, 13 handgesetzte
`request_id`-Attribute entfernt (`slog` dedupliziert nicht — zwei gleiche
Schlüssel in einem Objekt sind gültiges JSON, dessen Bedeutung vom Parser
abhängt). `internal/reqid` und `middleware/requestid.go` **unverändert**, wie es
der Kopfkommentar von `reqid.go` seit C1 versprochen hatte.

**Als Nächstes: F1b** — Web-Logger in derselben Form, `proxy.ts`, `serverFetch`,
und der Beweis über beide Container.

---

## Vorher — 23.08.2026, der erste Text vor der ersten Seite

**Zwei Entscheidungen, beide gegen die Reihenfolge des Bauplans, beide bewusst.**

1. **Der erste Log-Beitrag ist geschrieben, bevor es einen Renderer gibt** —
   `web/content/posts/001-zero-downtime-measured-not-claimed.mdx`, englisch,
   über Stufe E: der 404-Trichter, die drei Messungen, der Zweizeiler, der in
   beiden Hälften falsch war, und die Grenze, die benannt statt wegoptimiert
   wurde. Gerendert wird er in H9; bis dahin ist er Text im Repository, den
   keine Prüfung anfasst. Grund: die Zahlen verfallen nicht, die Erinnerung
   daran, **warum** jede so aussieht, schon.
2. **Eine Fallstudie, viele Beiträge.** Die Fallstudie (H1/H2) ist eine Seite
   pro System; eine zweite gibt es mit einem zweiten System (P7), nicht mit
   einer neuen Stufe. Die Stufen-Tiefe gehört nach `web/content/posts/`. Damit
   ist der E-Beitrag der CI/CD-Beitrag und nicht Kapitel 1 von sechs.

**`CLAUDE.md` hat einen Abschnitt `Maß halten`** — fünf Regeln mit Auslöser
statt gutem Vorsatz, gegen das Verhältnis, das die Zählung an diesem Tag gezeigt
hat: 9.544 Zeilen in `tools/`, `Makefile` und `ci.yml`, 36 ADRs, `ci.yml` zu
59 % Kommentar — und `web/` eine Seite ohne Inhalt. `selftest.sh` und
`check-compose.sh` sind damit eingefroren: Reparaturen ja, neue Regeln nur nach
einem Vorfall, den man benennen kann.

**An der Reihenfolge danach ändert das nichts: als Nächstes F1.**

---

## Vorher — 22.08.2026, Stufe E ist fertig

**E5c ist abgenommen, und damit die ganze Stufe E.** `v0.1.0` steht.

```
/               422 requests, 422×200
/api/health     422 requests, 422×200

  ✓ every answer was 200
```

Zeuge 22:01:12–22:08:14 UTC, **vor** dem Merge gestartet, quer über den Deploy
von `99281cf` (`report ok … 233 s`).

| Geprüft | Ergebnis |
|---|---|
| Tag auf origin | `refs/tags/v0.1.0`, annotiert, auf `99281cf` |
| GitHub-Release | 22:06:06, Changelog aus den Commits |
| Tagger | **G1NG4R** — kein Bot, kein Werkzeugname |
| `/api/health` · `/api/badge/version` | `v0.1.0` statt einer Kurz-SHA |

**Der erste Versuch ist rot geworden, und an der richtigen Stelle.** `git tag -a`
verlangt einen Tagger, ein Runner hat keinen: `fatal: empty ident name`. Der
Schritt liegt **vor** `make images`, also war nichts gebaut, nichts gepusht,
nichts signiert — nachgesehen statt angenommen: Produktion unverändert, **0**
Tags auf origin, kein Release. Die Reihenfolge, um die E5c gebaut wurde, hat bei
ihrer ersten Berührung mit der Wirklichkeit gehalten.

**Damit sind drei der vier heute rotierten Werte bewiesen** — `GITHUB_TOKEN`
(der Refresher hat GitHub erreicht), `SMTP_PASSWORD` (die Mail kam an),
`INTERNAL_DEPLOY_TOKEN` (dieser Deploy-Report). `INTERNAL_PROBE_TOKEN` erst mit
F4, dort wird er benutzt.

**Die E4-Abnahme ist nachgeholt, und sie fehlte wirklich.**
`tools/check-deployed.sh --host` stand seit E4b als Kriterium im Bauplan, im
Handbuch und in ADR 0034 — ausgeführt hatte es niemand. Am 22.08.2026 gegen
`b4bd8fa`: **10 von 10 Behauptungen**, darunter die zwei, die nur der Host
machen kann — die laufenden Container **sind** die veröffentlichten Digests.
Vorher waren acht davon vom Klon aus grün und die neunte hieß `– not asked here`.

**Als Nächstes: Stufe F**, und sie beginnt mit F1 (strukturierte Logs und
Korrelation). Die Datenbank-Rotation liegt weiter auf L5, mit Auslöser statt
Datum in der lokalen Datei.

---

## Vorher — 22.08.2026, E5b abgenommen

**Die Abnahme ist erfüllt, gegen Produktion.** 20:07:44–20:13:16 UTC,
`make witness --until-restart`, **vor** dem Merge gestartet, von außen über den
öffentlichen Namen:

```
/               333 requests, 333×200
/api/health     333 requests, 333×200

  ✓ every answer was 200
```

Der Deploy darin: `8e4e444`, `report ok … 222s`. Ein echter Tausch —
`verify-deploy` sah einen Prozess von `20:11:34.485`, `/api/health` nennt
danach `20:11:55.656`. Zwei Container haben nacheinander bedient.

**Damit ist die Kette von E5b in Produktion belegt** und nicht nur im Labor:
zwei Schattendienste tragen die Router, während `api` und `web` neu angelegt
werden; die vier Schritte laufen in Dokploys Command-Feld; `SHUTDOWN_DELAY` und
der Traefik-Healthcheck nehmen das Backend aus dem Pool, bevor seine Adresse
verschwindet.

**Was dabei zweimal schiefgegangen ist, steht unten unter „Gefunden" und bleibt
stehen:** der erste Produktions-Deploy hat die Abnahme verfehlt, und die Grenze,
die dabei sichtbar wurde, ist benannt statt weggebaut (ADR 0035).

**Für die Fallstudie:** BUILD + DEPLOY = **222 s**, und der Satz daneben lautet
nicht „Zero-Downtime", sondern „kein Besucher sieht einen Fehler, solange ein
Deploy die Routing-Labels nicht anfasst". Beide Zahlen sind gemessen.

**Die Stufe ist triagiert** und der Abschnitt „Gefunden" ist leer — 15 Zeilen →
9 erledigt, 2 als Issue ([#157](https://github.com/G1NG4R/timseil-dev/issues/157),
[#158](https://github.com/G1NG4R/timseil-dev/issues/158)), 3 bewusst verworfen,
1 als Regel in `CONTRIBUTING.md`. Der Durchgang steht unten.

**E5c ist gebaut und wartet auf seinen Merge.** Nicht mit `release-please`: es
arbeitet über einen Release-PR, und ein PR vom eingebauten `GITHUB_TOKEN` löst
keine `pull_request`-Workflows aus — kein einziger der sieben erforderlichen
Kontexte meldet, und mit `enforce_admins: true` ist so ein PR **nicht mergebar**.
Die Auswege wären eine GitHub-App oder ein PAT, also ein weiteres Dauer-Geheimnis
mit `contents: write`, vier Tage nach dem Token-Vorfall.

Stattdessen `tools/release.sh`: Tag und GitHub-Release aus den Conventional
Commits, gesetzt von `publish` selbst — **vor** dem Build, damit das Image des
Release-Commits nicht die vorherige Version trägt, und **veröffentlicht als
letzte Handlung**, wenn das Artefakt signiert ist. Keine `CHANGELOG.md`, kein
`v1.2.3` am Image, Start bei `v0.1.0`. ADR 0036.

**Die Abnahme ist der Merge selbst:** er muss `v0.1.0` erzeugen, und
`/api/health` muss danach diese Nummer nennen statt einer Kurz-SHA.

---

## Vorher — der erste Produktions-Deploy von E5b

**E5b ist gemergt** ([#154](https://github.com/G1NG4R/timseil-dev/pull/154),
`153eb80`), **und die Abnahme ist verfehlt.** Gemessen, 19:19 UTC, von außen:
10×`404` auf `/api/health`, 1× auf `/`. Gegen die E5a-Grundlinie (19 s, 16×`404`
je Pfad) eine Halbierung — und die Abnahme zählt jede Antwort, die nicht 200 ist.

**Nicht die Kette hat versagt.** `verify-deploy` sah den Zwilling um
`19:19:19.364`, `/api/health` nennt danach einen anderen Prozess
(`19:19:34.596`). Traefiks Log nennt den Grund: der alte Container und sein
Zwilling beschreiben denselben Router unter demselben Namen **verschieden**, weil
dieser Deploy acht Traefik-Labels geändert hat — und Traefik verwirft dann beide.

**Daraus ist eine gemessene Grenze geworden statt einer Behauptung:** ein Deploy,
der nur das Image tauscht, ist sauber (drei Laborläufe, `100×200` je Pfad); einer,
der ein Routing-Label ändert, kostet einen Trichter. ADR 0035 nennt sie und sagt,
warum sie nicht weggebaut wird.

**Repariert wurde ein zweiter Fall**, der heute nicht zugeschlagen hat:
`timseil-www` und `timseil-retry` waren allein an `web` definiert, während der
api-Router sie nannte — fällt web aus und api nicht, antwortet `/api` 404 bei
lauter gesunden Containern. Beide stehen jetzt an beiden Diensten,
`make check-compose` hält es.

**Was aussteht:** die Abnahme ist der nächste Deploy **ohne** Label-Änderung.
Zeuge vorher starten. #143 und #65 bleiben bis dahin offen.

---

## Vorher — E5b im Labor fertig

**Der Trichter ist zu, im Labor.** Drei Läufe, `110 requests, 110×200` auf `/`
und auf `/api/health`, kein Ausschlag. Grundlinie auf derselben Anlage:
13×`404` auf `/`, 8×`404` auf `/api/health`. Die Zahlen und wie sie zustande
kamen: `docs/runbooks/compose.md`, „Was am 22.08.2026 danach gemessen wurde".

**Wie es zugeht:** zwei Schattendienste (`compose.rollout.yaml`) tragen die
Router, während `api` und `web` neu angelegt werden; die vier Schritte stehen in
`tools/rollout.sh` und laufen auf dem Host in Dokploys Command-Feld, weil
`sanitizeCommand` nur `docker compose`-Glieder in einer Kette zulässt. Dazu zwei
Pausen mit einem Leser — `SHUTDOWN_DELAY` (#65) und, in `web`,
`NEXT_MANUAL_SIG_HANDLE` plus `/healthz`, gelesen von einem
`loadbalancer.healthcheck`. ADR 0035.

**Was noch aussteht:** das Command-Feld im Panel setzen (Runbook 2.3) und die
**Produktionsmessung** — Zeuge **vor** dem Merge starten,
`make witness WITNESS_UNTIL="--until-restart"`. Erst die schließt #143 und #65.

---

## Vorher — nach E5a

**E5a ist gemergt**, in zwei Teilen: [#152](https://github.com/G1NG4R/timseil-dev/pull/152)
(`9dbeae4`) bringt den Zeugen und das Labor, [#153](https://github.com/G1NG4R/timseil-dev/pull/153)
(`6f262e3`) repariert ihn. Produktion läuft `6f262e3`, Deploy 249 s, `ok`.

**Der Trichter ist gegen Produktion gemessen** — 19 Sekunden, 16×404 je Pfad,
keine einzige 5xx. Die Zahlen und die Kreuzprobe gegen die Pipeline stehen
weiter unten unter „Die Produktionsmessung von E5a".

**Das Labor trägt die Reparatur, bevor sie Produktion kostet.** `make rolling-lab`
plus `make witness` reproduziert den Trichter lokal. Dort ist auch gemessen, dass
der Zweizeiler aus dem Bauplan in beiden Hälften falsch ist und welche Folge
stattdessen trägt — `docs/runbooks/compose.md`, Abschnitt „Das rollende Labor".

**Was E5b vorfindet:** die Ausgangszahl in Produktion, die korrigierte
Drei-Schritt-Folge aus dem Labor, und einen Rest-Ausschlag je Dienst, an dem
`SHUTDOWN_DELAY` ([#65](https://github.com/G1NG4R/timseil-dev/issues/65))
bemessen wird. Offen und noch nicht entschieden ist, **wie die Folge den Host
erreicht** — Dokploy besitzt den Deploy (ADR 0033 §2), und der Pipeline-Schlüssel
kann einen Port forwarden und kein Kommando.

---

### Vorher — nach E4b

**E4b ist gemergt** ([#142](https://github.com/G1NG4R/timseil-dev/pull/142), `ae39e04`)
**und hat sich selbst deployt.** Produktion läuft `ae39e04`, `report ok … 226s`,
`make check-deployed` grün.

**Der Rollback ist provoziert** — 13:53 UTC, gegen die echte Produktion.
Deployt `sha-581f5c0`, verifiziert gegen einen Commit, den nie jemand gebaut
hat. Die sechzig Sekunden liefen ab, der Rollback griff, Exit 1, 84 s, keine
Zeile in `deploys`. Bauplan Zeile 1127 ist damit erfüllt. Transkript im
Dokploy-Runbook, Begründung in ADR 0034.

**Der erste Versuch war grün nach drei Sekunden**, und das war der wertvollste
Teil des Tages: nicht der Drill war falsch, sondern der Verify hatte eine Lücke.
Repariert als fünfte Bedingung.

**Gemessen beim ersten Merge mit `needs: [check, db, publish]`:** `db` war 77 s
vor dem Start des Deploys fertig, `check` 57 s, `publish` 3 s. Die neue
Abhängigkeit kostet **null** — jetzt an diesem Graphen gemessen statt aus E4a
übernommen.

---

**Triage nach E5c, 22.08.2026.** Vier Funde, **alle vier in der Stufe
erledigt**, keiner als Issue. Der Abschnitt bleibt leer.

- **`release-please` ist an diesem Repository nicht benutzbar.** Es arbeitet über
  einen Release-PR, und ein PR vom eingebauten `GITHUB_TOKEN` löst keine
  `pull_request`-Workflows aus — kein erforderlicher Kontext meldet, mit
  `enforce_admins: true` ist er nicht mergebar. Steht als Kontext in ADR 0036;
  kein Ticket, weil es nichts zu tun gibt, sondern etwas zu wissen.
- **`git tag -a` braucht einen Tagger, ein Runner hat keinen.** Lokal unsichtbar,
  weil diese Maschine eine Identität hat. Erledigt: der Tag übernimmt den Autor
  des Commits, den er benennt, und der Selbsttest schiebt `GIT_CONFIG_GLOBAL`
  und `GIT_CONFIG_SYSTEM` beiseite, damit er den Fall auch sieht.
- **Eine laufende Bewertung verschluckte den höheren Sprung.** Ein frühes `fix:`
  nagelte die Antwort auf `patch` fest, ein späteres `feat:` änderte nichts —
  ein Release, das untertreibt, was drinsteckt. Erledigt, drei Flags und eine
  Entscheidung am Ende.
- **`--publish` las den Tag neu, den `--tag` gerade gesetzt hatte.** Der Bereich
  wäre leer gewesen, der Text des allerersten Releases also blank. Erledigt: der
  Bereich ist ein Argument statt einer globalen Variablen.

Die letzten drei hat der Selbsttest gefunden, nicht das Lesen.

**Triage nach E5b, 22.08.2026.** 15 Zeilen unter „Gefunden" →
**9 erledigt**, **2 als Issue**, **3 bewusst verworfen**, **1 als Regel
aufgeschrieben**. Der Abschnitt ist leer.

**Die zwei neuen Issues:**

| Issue | Was |
|---|---|
| [#157](https://github.com/G1NG4R/timseil-dev/issues/157) | `web` erreicht die API über einen Namen, den sein Zwilling nicht mitdeckt — kostenlos bis Stufe G, danach 500er statt 404er |
| [#158](https://github.com/G1NG4R/timseil-dev/issues/158) | `witness.sh` begründet mit einem Backend und misst seit E5b zwei |

**Bewusst verworfen, mit Begründung:**

- **Ein Deploy, der ein Traefik-Label ändert, verliert den Router.** In
  Produktion gemessen und im Labor reproduziert. Wegzubauen nur, indem die
  Router-Labels `compose.yaml` verlassen — `extends` kann geerbte Labels
  überschreiben, aber nicht entfernen. Der Preis steht nicht gegen den Nutzen,
  Label-Änderungen sind selten, und die Grenze ist in ADR 0035 als **gemessen**
  benannt statt als Randnotiz. Neu aufmachen, wenn sie häufiger wird.
- **Traefiks Docker-Provider registriert `serversTransports`-Labels nicht.** Eine
  Eigenschaft von Traefik, keine Aufgabe. Sie ist gemessen, der Weg darüber ist
  verworfen, und die Umgehung — das Backend verlässt den Pool, bevor seine
  Adresse verschwindet — ist die bessere Lösung, nicht die zweitbeste.
- **19 s gegen 9 s.** Der Mechanismus, der die Zahl erzeugt hat, war
  wahrscheinlich der zweite Deploy-Weg; der ist abgeschaltet. Die Zahl beschreibt
  damit nichts mehr, was noch erreichbar wäre, und ein Ticket dafür wäre eine
  Absichtserklärung. Die Kette 9 s · 19 s · 10 s · 0 steht im Verlauf, falls sie
  je wieder gebraucht wird.

**Als Regel aufgeschrieben statt als Ticket:** `Closes #N` schließt beim Merge,
und die Abnahmen dieses Projekts werden danach gemessen. Steht jetzt in
`CONTRIBUTING.md` unter „Branches and commits", mit dem Vorfall als Begründung.

**Neun erledigt**, darunter die drei, an denen die Stufe hing: der Zweizeiler
aus dem Bauplan ist ersetzt, der Rest-Ausschlag hat mit `SHUTDOWN_DELAY` eine
gemessene Zahl, und die Middleware-Kopplung ist zu — je mit einer Prüfung, die
den kaputten Fall beweist.

**Triage nach E4b, 22.08.2026.** 27 Zeilen unter „Gefunden" →
**13 erledigt**, **7 als Issue**, **6 an bestehende Issues oder bewusst
verworfen**, **1 lokal**. Der Abschnitt ist leer.

**Die sieben neuen Issues:**

| Issue | Was |
|---|---|
| [#143](https://github.com/G1NG4R/timseil-dev/issues/143) | Jeder Container-Wechsel liefert zehn Sekunden `404` — beim Drill gemessen, trifft jeden Merge |
| [#144](https://github.com/G1NG4R/timseil-dev/issues/144) | `internal/buildinfo` hat keine Testdatei — und drei Prüfungen lesen aus ihm |
| [#145](https://github.com/G1NG4R/timseil-dev/issues/145) | ~200 alte `rejects` im Selftest können aus dem falschen Grund grün sein |
| [#146](https://github.com/G1NG4R/timseil-dev/issues/146) | „nur 22, 80, 443" stimmt nicht — Regel oder Host muss sich bewegen, vor L3 |
| [#147](https://github.com/G1NG4R/timseil-dev/issues/147) | Der Host trägt mehr als diesen Stack, F2 und ADR 0027 planen anders |
| [#148](https://github.com/G1NG4R/timseil-dev/issues/148) | Dokploy heben, bevor L3 das Panel schließt |
| [#149](https://github.com/G1NG4R/timseil-dev/issues/149) | Ein GHCR-Paket zu verknüpfen hat keinen Klickweg |

**Bewusst verworfen, mit Begründung:**

- **Zwei sachlich falsche Kommentare in `ci.yml`** (aus #112). Die Instanzen sind
  korrigiert. Als *Klasse* — Kommentare driften von dem weg, was sie beschreiben
  — ist es unbegrenzt und kein Issue: `check-adrs`, `check-readme`, `check-env`
  und `check-stack` greifen genau die Fälle, die maschinell prüfbar sind, und
  für den Rest ist ein Ticket eine Absichtserklärung.
- **`gh` kann die GHCR-Versionen nicht lesen.** Umgangen über die Registry-API
  mit anonymem Pull-Token, und die Umgehung ist besser als die direkte Lösung:
  sie misst, was ein Fremder sieht. Preis: Tags ja, Datum und Größe je Version
  nein. `tools/registry.sh` trägt es.
- **227 s stammen aus einem Wiederholungslauf** und **eine zweite Signatur auf
  demselben Digest.** Beides war Kontext, kein Fund. Die zweite Zeile hat sich
  in E4b sogar als falsch herausgestellt — es waren zwei *verschiedene* Digests,
  und daraus wurde die Waise, an der die Aufbewahrungsregel hängt.

**An bestehende Issues gegeben:** die Rotation aus
[#109](https://github.com/G1NG4R/timseil-dev/issues/109) als Kommentar dort;
[#139](https://github.com/G1NG4R/timseil-dev/issues/139) und
[#140](https://github.com/G1NG4R/timseil-dev/issues/140) trugen schon ihre
Zeilen.

**Eine Zeile ist lokal geworden**, nicht öffentlich: die laufende Panel-Version.
Bei einem Panel, das noch von außen erreichbar ist, ist sie eine Wegbeschreibung
zu den passenden Advisories. Öffentlich steht die Aufgabe (#148), der Stand in
`backlog.local.md`. Beim selben Durchgang ist aufgefallen, dass der öffentliche
Backlog die anderen Dienste der Maschine **namentlich** nannte — das ist
korrigiert, aber es steht auf `main` und damit in der Historie; ob das einen
Rewrite rechtfertigt, ist lokal notiert und noch offen.

**Offen, ohne Issue, weil es Ablauf und kein Fund ist:** die Aufbewahrung ist
unscharf. `retention` druckt montags den Plan und löscht nichts. Zwei Wochen
Trockenläufe, dann ein Beweis gegen ein Wegwerf-Paket, dann
`GHCR_PRUNE_ENABLED`. Der Lösch-Pfad ist bis heute **nie ausgeführt worden**.

Vorherige Triage: nach E2, 21.08.2026 — 15 Zeilen → 11 in der Stufe erledigt,
2 als Kommentar an bestehende Issues, 1 bewusst verworfen, 1 als Abnahme offen.

---

## Die Produktionsmessung von E5a — 22.08.2026, 17:17 UTC

Nachgeholt beim Merge von [#153](https://github.com/G1NG4R/timseil-dev/pull/153),
mit `make witness WITNESS_UNTIL="--until-restart"`, **vor** dem Merge gestartet.
Eine Anfrage je Sekunde auf `/` und `/api/health`, von außen über den
öffentlichen Namen, 317 Anfragen je Pfad.

| | `/` | `/api/health` |
|---|---|---|
| `200` | 301 | 299 |
| `404` | **16** | **16** |
| keine Verbindung | — | 2 |
| Sekunden ohne Stichprobe | 8 | 8 |

**Das Fenster: 17:17:44 bis 17:18:02 UTC — neunzehn Sekunden.** Es liegt um den
Moment, in dem der neue Prozess oben war (17:17:51,85), und endet elf Sekunden
danach. Merge 17:13:54, Deploy gemeldet 17:18:06 mit 249 s.

Damit ist der Bauplan-Satz belegt und die Zahl gemessen statt geschätzt: **keine
5xx im Fenster, sondern 404** — die Abnahme, die 5xx zählt, hätte diesen Deploy
durchgewinkt.

Der erste Versuch derselben Messung ging daneben: dreieinhalb Minuten nach dem
Merge gestartet, alles `200`, kein Deploy darin. Das ist repariert (#153) und
der Grund, warum `--until-restart` existiert.

---

## Triage nach Stufe F2 — 24.08.2026

**Der Notizblock ist geleert.** Zwanzig Einträge, jeder einzeln zugeordnet:

| | |
|---|---|
| **Issue** | 15 — [#180](https://github.com/G1NG4R/timseil-dev/issues/180)–[#194](https://github.com/G1NG4R/timseil-dev/issues/194) |
| **erledigt** | 1 — der Netz-Alias, mit #172 gemergt, nur der Status war offen geblieben |
| **bewusst verworfen** | 4 |

Die vier verworfenen, mit dem Grund, damit sie nicht als Vergessene
wiederkommen:

- **Kein eigener ADR für E3.** Die Regel dieser Stufe lebt in den
  Kopfkommentaren von `tools/sign.sh` und `verify-supply-chain.sh`. Der Bruch
  mit „ein ADR pro Phase" war bewusst und ist dort benannt; ein ADR über einen
  fehlenden ADR wäre genau die Sorte Werkzeug, vor der „Maß halten" warnt.
- **Sechs Schritte stehen zweimal in `ci.yml`.** Der bezahlte Preis dafür, dass
  derselbe Job baut, prüft, scannt und veröffentlicht — sonst wäre das signierte
  Artefakt nicht das geprüfte (ADR 0026). Wird die Datei unübersichtlich, ist
  ein gemeinsames `make`-Ziel der Weg, keine Reusable Workflow.
- **Kein dauerhafter Testaufbau für `tools/probe.sh`.** Die sechs kaputten Fälle
  sind einmal gefahren und im Commit benannt; laufend geprüft wird die Datei,
  die dabei entstand. Ein Harness wäre Werkzeug, das Werkzeug prüft.
  Wiederaufnehmen, wenn ein zweiter Fund in diesem Skript auftaucht.
- **Der Ausfall-Alarm bleibt ein roter Lauf, kein eigener Mailpfad.** ADR 0038
  sagt warum: das Mail-Passwort läge als Secret in einem Job, der alle fünf
  Minuten auf fremden Runnern läuft, für ein öffentliches Repository. F10 fängt
  beides mit dem Dead Man's Switch — das ist eine Bauplan-Phase und braucht
  keinen Zettel.

**Der stärkste Fund dieser Stufe** ist [#180](https://github.com/G1NG4R/timseil-dev/issues/180):
die Sonde läuft mit einem Siebtel ihrer behaupteten Kadenz, und `down_sec` wird
aus Anzahl **mal Konstante** gebildet. Jede Ausfalldauer auf der Seite wäre
damit rund siebenmal zu klein — Invariante 1 in Betriebskleidung.

---

## Triage — Stufe F (Launch-Pfad), 27.08.2026

F1–F5 sind gebaut und gegen Produktion abgenommen; F6–F11 liegen hinter dem
Launch. Damit ist der Auslöser erreicht, den CLAUDE.md nennt: **Issue, bewusst
verworfen mit Begründung, oder erledigt — und der Notizblock wird geleert.**

Zwanzig Zeilen unter „Gefunden", vier unter „Idee". Fünfzehn waren erledigt und
sind in ADRs, Beiträgen und Commits belegt; sie brauchen hier keine Zeile mehr.
Die übrigen neun:

### Zu Issues geworden

| Fund | Wohin |
|---|---|
| Sondenkadenz bei 10 %, `down_sec` untertreibt um Faktor 7 | **[#180](https://github.com/G1NG4R/timseil-dev/issues/180)** — existierte seit 24.08.; die größere Stichprobe hängt als Kommentar dran |
| Wettlauf in `internal/contact/dispatch_test.go`, kein `-race` in der Pipeline | **[#181](https://github.com/G1NG4R/timseil-dev/issues/181)** — existierte seit 24.08.; F5 hat ihn unabhängig wiedergefunden |
| README-Entscheidungstabelle endet bei ADR 0029 | **[#205](https://github.com/G1NG4R/timseil-dev/issues/205)** |
| Zustellbarkeit ist der einzige SLI ohne Messung, es fehlt ein Contract-Feld | **[#206](https://github.com/G1NG4R/timseil-dev/issues/206)** — fällig mit H8 |
| Traefik-Anbindung übersteht kein Neuerzeugen des Containers | **[#207](https://github.com/G1NG4R/timseil-dev/issues/207)** |
| `uptime90d` sagt nicht, über wie viel gemessenes Fenster es spricht | **[#208](https://github.com/G1NG4R/timseil-dev/issues/208)** — fällig mit H1 |

### Bewusst verworfen, mit Begründung

**Der Seiten-p95 enthält den Verkehr der eigenen Sonde.** Ausschließen ginge nur
über eine zweite Bucket-Liste je Dienst, und Traefik nimmt eine Liste, nicht eine
je Dienst. Die Verzerrung steht in `docs/slo.md` und in ADR 0041 unter „Was das
kostet". **Aufschreiben ist hier die vollständige Antwort**, nicht der billige
Ausweg: die Zahl ist nicht falsch, sie ist ein p95 über einen Anfragemix, und der
Mix gehört danebengeschrieben.

**`Stop()` ist bei vier Schleifen sequenziell idempotent, nebenläufig nicht.**
Kann nicht auslösen: `cmd/api` erreicht die Methode auf zwei Wegen, die einander
ausschließen — scheitert der Listener, wird `serve()` nie erreicht. Vier
Geschwisterpakete für einen unmöglichen Fall anzufassen ist genau das, wovor
„Maß halten" warnt, und der Diff sähe ohne Anlass aus. **Was stattdessen
passiert ist:** der Kommentar an `snapshots.Stop()` behauptete mit „idempotent"
mehr, als der Code hält, und sagt jetzt, *warum* es sicher ist — damit ein
künftiger dritter Aufrufer die Bedingung liest, statt sie zu erben.

**Das `selftest`-Flackern an `registry.sh`** („rejected, but not for 'usage'",
25.08.). In allen Läufen seit dem 25.08. nicht wiedergekehrt, das Skript direkt
aufgerufen dreimal deterministisch. Verworfen als nicht reproduzierbar; taucht es
wieder auf, ist die Kopiererei ins Temp-Verzeichnis der erste Verdacht — und
dann mit zwei Vorkommen statt einem.

### Dabei aufgefallen: zwei überfällige Issues

`#183` („decide it in F3") und `#184` („due with F3") warten auf eine Phase, die
am 26.08. abgenommen wurde. **#184 nennt drei Hintergrundschleifen; es sind
inzwischen fünf** — F4 und F5 haben je eine dazugelegt, und F5 hat dem Label
einen konkreten Leser gegeben: `docs/runbooks/api.md` schickt einen Operator zum
`grep` nach `"msg":"metric snapshot"`. Das ist ein Label-Selektor, der als
Textsuche in einem Runbook steht. Als Kommentar an #184 vermerkt.

### Die Lehre dieser Triage

**Ich habe zwei Funde als neu gemeldet, die seit drei Tagen als #180 und #181
dastanden.** `backlog.md` hatte ich gelesen, wie es die Regel verlangt; den
Issue-Tracker nicht. Der Notizblock ist die eine Hälfte des Gedächtnisses, der
Tracker die andere — und die Triage räumt genau von der einen in die andere.
Wer nur den Notizblock liest, findet zuverlässig Dinge ein zweites Mal und nennt
sie neu. CLAUDE.md hat dafür jetzt eine Zeile, mit diesem Vorfall als Auslöser.

---

## Verschoben — bewusste Entscheidung

| Datum | Aus Phase | Was | Status |
|---|---|---|---|

*Leer seit der Triage nach H3, 01.09.2026.*

## Gefunden — Bug oder Unklarheit

Vorherige Triage: **nach H3, 01.09.2026** — sechzehn Issues, vier Kommentare,
drei bewusst verworfen. Sie steht oben, nicht unten: sie ist die jüngste.

| Datum | Aus Phase | Was | Status |
|---|---|---|---|

*Leer seit der Triage nach H3, 01.09.2026.*

## Idee — noch nicht entschieden

| Datum | Aus Phase | Was | Status |
|---|---|---|---|

*Leer seit der Triage nach H3, 01.09.2026.*

---

## Triage der Stufe G — 29.08.2026

Stufe G ist mit G7 abgeschlossen. **39 nicht erledigte Einträge** standen im
Notizblock; jeder hat genau eins bekommen — Issue, verworfen mit Begründung, oder
erledigt. Der Tracker wurde mitgelesen, wie es seit der F5-Abnahme in `CLAUDE.md`
steht, damit nichts ein zweites Mal als neu gefunden wird.

### Neu angelegt — 14 Issues

| # | Was | Fällig |
|---|---|---|
| **#235** | `next dev` hydriert nicht, und es liegt nicht am `[lang]`-Baum | vor H1 |
| **#236** | Drei Messungen warten auf ein Playwright-Rig: 44 px, `<Activity>`, `prefers-reduced-motion` | vor H1 |
| **#237** | Initial JS bei 143 KB von 150 KB Budget, bevor eine Seite existiert | L8 |
| **#238** | Turbopack liefert keinen metrischen Ersatzschnitt — die CLS-Hälfte | L8 |
| **#239** | Chakra Petch 400 ist womöglich ein Schnitt, den kein Blatt benutzt | L8 |
| **#240** | Drei Chrome-Fragen, die Stufe G für H1 offengelassen hat | H1 |
| **#241** | Das G7-Kriterium sagt fünfzehn, das Blatt hat sechzehn Namen | Doku |
| **#242** | `durationSec` misst den Pipeline-Lauf, nicht den Deploy | H2 |
| **#243** | Die neunte Behauptung von `check-deployed` wird nicht mehr gestellt | Kadenz entscheiden |
| **#244** | Ohne JavaScript bleiben drei Zellen `— NO DATA` | M2 |
| **#245** | ETag-Ersparnis neu messen, wenn die größeren Endpunkte hängen | H4 |
| **#246** | h4–h6 sind unspezifiziert | H9 |
| **#247** | Die mobile 404-Stufe 58 px hat weder Token noch Media Query | H10 |
| **#248** | Mocha `--dim` trägt Tokyo Nights Wert, das Blatt misst einen anderen | K1 |

### An bestehende Issues gehängt statt neu angelegt

- **#90** — der `unknown blob`-Push und der Hinweistext, der woandershin zeigt.
- **#158** — der Zeuge kostet seit G4 API-Budget; zwei parallel liegen am Limit.
- **#205** — die Zahl im Issue stimmt nicht mehr: nicht zwölf fehlende ADRs,
  sondern **zwanzig**.
- **#187** — die drei `Ecmascript file had an error` sind dort seit D1 erklärt;
  der G3-Fund war eine Dublette und ist als solche vermerkt.

### Verworfen, mit Begründung — 4

- **Die Uhr driftet** (G3). `setInterval(1000)` verliert auf einem beschäftigten
  Tab gelegentlich eine Sekunde. Ein sich selbst nachstellendes `setTimeout` liefe
  ruhiger — aber das Blatt schreibt `setInterval`, und die Änderung wäre eine
  Entwurfsentscheidung, keine Reparatur.
- **Die Scroll-Sperre verschiebt den Inhalt um 15 px** (G3). Sichtbar nur in einem
  auf unter 900 gezogenen Desktop-Fenster: das Menü existiert nur dort, und
  Touch-Balken sind Overlays ohne Breite. Der Ausgleich wäre JavaScript, das die
  Breite misst — und genau dessen Fehlerfall („die Seite lässt sich nie wieder
  scrollen") ist der Grund, warum die Sperre in CSS liegt.
- **`check-topology` fiel einmal mit `migrate` exit 1** (G1). Zweimal nicht
  wiedergekehrt, Ursache unbekannt, Logs waren beim Suchen schon abgeräumt. Kommt
  es wieder, ist der erste Griff, die Logs des `migrate`-Containers zu sichern,
  **bevor** irgendetwas abgeräumt wird.
- **`check-adrs` durchsucht auch `web/.next/`** (G5a). Ein Treffer von dort kann
  nie eine Quelle sein und erzeugt eine Meldung, die niemand reparieren kann.
  `selftest.sh` und die Prüfregeln sind eingefroren, und ein Vorfall ist das noch
  nicht — die Regel dafür steht in `CLAUDE.md`.

### Erledigt — der Rest

Zwölf Einträge sind durch G6 und G7 selbst erledigt: die vier Bauteile ohne
Aufrufer haben ihren Betrachter, `DEGRADED` hat sein Wort, der Burst seine
Bewegung, die zwei ungesehenen Füllungen ihr Bild, und die Laufweiten ihre
Zählung — **nur `.12em` überschreitet eine Dateigrenze**, alles andere ist die
lokale Konstante genau einer Datei, was auch die sechs Chrome-Schriftgrößen
beantwortet. Die Regel für die drei nicht abgebildeten Vertragsvokabulare steht
in ADR 0048, das leere Feed in ADR 0047 mit #192 daneben.

Drei Einträge waren Empfehlungen an den Tracker und sind als Kommentar mit Beleg
dort gelandet: **#230** (erfüllt, Vorschlag schließen), **#94** und **#157**
(beide gemessen, Vorschlag schließen). **Geschlossen wurde keiner — der Tracker
gehört dir.**

### Zwei Dinge, die die Triage selbst ergeben hat

**Die ADR-Decke der Stufe ist vollständig.** 0042 bis 0049, einer pro Phase (G5
hat zwei, weil i18n und die maschinenlesbaren Flächen zwei Entscheidungen sind).
Keine nicht-offensichtliche Entscheidung ohne ADR gefunden.

**Der Runbook hat eine dritte Falle bekommen.** Das `close`-Ereignis eines
`<dialog>` ist aus der Browser-Erweiterung nicht beobachtbar — dieselbe Familie
wie die isolierte Welt aus G7: das Werkzeug misst nicht überall, wo es hinsieht.
Sie stand nur im Notizblock und hätte das Leeren nicht überlebt.

