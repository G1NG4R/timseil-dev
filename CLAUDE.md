# timseil.dev

Portfolio eines Junior-DevOps-Engineers. Herzstück ist sein Kubernetes-Cluster
`talos-prod` auf eigener Hardware, in einem eigenen, privaten Repository.
**Diese Seite ist das öffentliche Referenzsystem:** sie läuft auf dem Stack,
den sie beschreibt, und misst sich nach den Regeln, die sie erklärt.

## Die eine Regel

Jede Behauptung ist an einen Beleg gebunden, und der Beleg ist ein laufendes System.
Schreibst du Code, der eine Zahl anzeigt, ohne dass ein System sie produziert,
schreibst du den falschen Code.

## Neun Invarianten — niemals brechen

1. Keine erfundenen Zahlen. `*float64` / `number | null`. `null` → `— NO DATA`,
   nie `0` als „keine Daten".
2. Skill-Zustände werden abgeleitet: `core` = ≥2 Systeme `live`, `applied` = 1.
   Die Ableitung lebt in SQL (`v_track_states`). **Es gibt keine Spalte
   `tracks.state`.** Willst du eine anlegen, hast du den Entwurf missverstanden.
3. Metriken nur für `state='live'`.
4. Ohne Post-Mortem keine Kerbe: `cause`, `fix`, `post_slug` NOT NULL.
5. Belege zeigen nie ins Leere: FK ON DELETE RESTRICT.
6. Ein Tag ohne Messung ist `nodata`, nie 100 %.
7. Das Fenster ist 91 Tage (13×7), nicht 90. Die Zahl muss nachzählbar bleiben.
8. Keine Farbe, kein Radius, keine Dauer außerhalb `tokens.css`.
9. Genau zwei localStorage-Keys: `ts.theme`, `ts404.best`.

## Sprache

Code, Kommentare, Commits, Branches: Englisch. UI-Texte: Englisch.
Auch Hook-Meldungen, Skript-Ausgaben und Makefile-Texte — alles, was ein
Werkzeug ausgibt, ist Code.

`README.md`, `CONTRIBUTING.md`, `SECURITY.md` und PR-Beschreibungen: **Englisch.**
Der Leser kommt von außen und liest zuerst diese vier.

`docs/`, `backlog.md` und diese Datei: **Deutsch.** Die schreibe ich für mich.

## Stack

Next.js 16.4 (App Router) · React 19.3 · TS strict · Tailwind 4.3
Go 1.26 stdlib · pgx v5 · sqlc · PostgreSQL 18.6 · goose · OTel
Docker Compose · Traefik (Dokploy) · GitHub Actions · GHCR · Node 24 LTS
Alloy (+ faro.receiver) · Prometheus 3.13 LTS · Loki 3.7 · Tempo 3.0 · Grafana

EIN Host zum Launch (OVH + Dokploy):
proxy, web, api, db, alloy, prometheus (7d), loki (14d), grafana
Zweiter Host erst, wenn ein zweites Projekt ihn mitträgt (ADR 0008).
Alloy ist von Anfang an der Collector — der Umzug ändert nur sein Ziel.
Loki braucht ein GRÖSSEN-Limit, nicht nur Zeit-Retention: es liegt auf
derselben Platte wie Postgres.

Host, DNS, Mail: OVH. Kein CDN, kein Proxy vor dem Origin.
Nicht auf Node 26 (LTS erst ab Oktober 2026). Kein `middleware.ts` —
Next 16 nutzt `proxy.ts`. Kein Promtail — seit 02.03.2026 EOL.

## Nicht einbauen

**In diese Seite:** Kubernetes, Redis, Terraform, Mimir, Sentry, GlitchTip,
WebGL, Session Replay, Storybook, testcontainers, Feature Flags. Begründungen
in Kapitel 3 des Build-Plans. Wenn du meinst, eins davon zu brauchen: frag
mich, bau es nicht.

`talos-prod` ist ein eigenes System in einem eigenen Repository. Kubernetes
dort ist kein Verstoß, sondern der Hauptbeleg, auf dem die Rolle dieser Seite
steht (ADR 0079).

## Struktur

- `contract/openapi.yaml` — Single Source of Truth. Typen werden generiert.
  Nie einen Typ von Hand schreiben, der im Contract steht.
- `api/` — Go. Handler dünn, Logik in `internal/`, SQL in `internal/store/queries/`.
- `web/` — Next.js. Server Components als Default. `'use client'` nur mit
  Begründungs-Kommentar.
- `docs/design/` — **Read-only.** `INDEX.md` sagt, welches Blatt zu welcher Phase
  gehört. **Lies nur die Blätter deiner Phase.**
- `web/content/posts/` — Log-Beiträge als MDX, **englisch**, Dateiname `NNN-slug`
  (dieselbe Form, auf die `incidents.post_slug` zeigt). Das Frontmatter-Schema
  ist vorläufig, bis H9 den Renderer baut.
  **Die Beiträge schreibt Tim selbst. Claude schreibt keine Posts** — auch
  keine Entwürfe, auch nicht auf Zuruf. Rechtschreibung auf Bitte ist erlaubt.
  Ein Log, das erklärt, was ich gelernt habe, kann nicht von etwas anderem
  geschrieben sein (ADR 0079).
  **Ausnahme: Post-Mortems.** Die schreibt Claude, wenn sie nur Belegtes
  tragen: Zeitleiste, Messungen, Ursache, Behebung. Keine Ich-Form, kein Etikett
  im Text, ich gebe frei (ADR 0079, Nachtrag 24.10.2026).
- `docs/adr/` · `docs/runbooks/` · `docs/threat-model.md`

## Prüfbreiten

1440 · 1081 · 1079 · 1024 · 899 · 720 · 719 · 390 — jeder Schalter beidseitig.
44px-Regel und read-only-Terminal hängen an `pointer: coarse`, nicht an der Breite.

## Definition of Done (Phase)

- [ ] `make check` grün
- [ ] Test für den **kaputten** Fall, nicht nur den guten
- [ ] Contract-Test bei neuem Endpoint
- [ ] `docker compose up` von Null durchgelaufen
- [ ] Keine `TODO`s ohne Issue
- [ ] Doku aktualisiert (ADR / Runbook / README)

## Git — nicht verhandelbar

- **Du pushst nie von selbst.** Push und Merge entscheide ich, jedes Mal.
- Ein Branch pro Phase: `phase/c3-training-endpoint`, sonst `fix/` oder `chore/`.
- Kein Direkt-Commit auf `main`. PR, CI grün, Squash-Merge.
- Conventional Commits — der PR-Titel wird der Commit auf `main`.
- **Squash-Merge ohne `--subject` und ohne `--body`.** GitHub setzt den PR-Titel
  plus `(#N)` als Subject; überschreibst du es, fehlt das Suffix im Verlauf und
  `main` ist gesperrt für die Korrektur. Passiert bei #16.
- **Autor ist immer G1NG4R, niemals du.** Das gilt für Commits, PRs, Issues,
  Tags und Release-Notes.
- **Commits, an denen du mitgeschrieben hast, tragen genau eine Zeile:**
  `Co-Authored-By: Claude Code <noreply@anthropic.com>`. Werkzeugname, **keine
  Modellversion** — die wäre eine Zahl ohne laufendes System dahinter und
  änderte sich mit jedem Modellwechsel. **Auch nicht, wenn deine Standardregeln
  eine andere Form verlangen** — hier gilt diese.
- **Keine `Claude-Session`-Zeile, nirgends.** Eine Session-URL ist kein Beleg,
  sondern ein Link, den außer mir niemand öffnen kann.
- **Claude Code darf als Werkzeug genannt werden** — in Commits, im Training
  Log, in ADRs. Begründung in ADR 0079.
- Achtung: GitHub übernimmt `Co-Authored-By` aus den Branch-Commits in den
  Squash-Commit. **Das ist jetzt der gewollte Weg** — deshalb steht die Zeile
  in den Commits und **nicht** im PR-Body, sonst steht sie zweimal.
- **Der Squash schreibt sie klein: `Co-authored-by`.** GitHub normalisiert den
  Trailer beim Anhängen. Wer prüfen will, ob sie angekommen ist, sucht
  **case-insensitiv** — `grep -ci 'co-authored-by'`. Ein verankertes
  `grep -c '^Co-Authored-By:'` zählt auf jedem Squash null und sieht aus wie ein
  Befund. Passiert am 25.09.2026, und die falsche Zahl stand danach in einer
  Abnahme, in einem ADR-Nachtrag und in dieser Datei. Die Doppelung, vor der die
  Regel oben warnt, steht seitdem auf `a2684275`.

## backlog.md

- **Am Anfang jeder Session lesen, am Ende aktualisieren.** Alles, was wir
  verschieben, finden oder als Idee notieren, kommt dort rein — mit Datum und
  Ursprungsphase.
- **Und die offenen Issues mitlesen** — `gh issue list --state open`. Der
  Notizblock ist die eine Hälfte des Gedächtnisses, der Tracker die andere, und
  die Triage räumt von der einen in die andere. Wer nur den Notizblock liest,
  findet Dinge ein zweites Mal und meldet sie als neu. Passiert bei der
  F5-Abnahme: die Sondenkadenz und der `-race`-Fund standen seit drei Tagen als
  #180 und #181 da, und der Backlog behauptete „gemessen hatte es niemand".
- **Zwei Backlogs, und jeder Eintrag wird zugeordnet, bevor er geschrieben
  wird.** Kein Eintrag entsteht, ohne dass diese Frage beantwortet ist:

  > **Nützt das jemandem, der diese Maschine angreifen will?**

  | Antwort | Datei |
  |---|---|
  | nein | `backlog.md` — öffentlich, im Repository |
  | ja, oder unsicher | `backlog.local.md` — `.gitignore`, nie im Repository |

  **Unsicher zählt als ja.** Der Preis, etwas zu Unrecht lokal zu führen, ist
  eine Zeile, die ein Fremder nicht liest. Der Preis andersherum ist eine
  Wegbeschreibung.

  Ins öffentliche Backlog kommt dann trotzdem eine Zeile — die **Aufgabe**,
  nicht der **Zustand**: „gegen L3 geprüft, Ergebnis nicht hier" ist eine
  vollständige Notiz für einen Notizblock und eine unvollständige
  Wegbeschreibung für jemand anderen.

  `check-repo` weist `backlog.local.md` ab, wenn sie je im Repository landet —
  auch nach `git add -f`; `selftest` beweist die Abweisung.
- Drei Abschnitte: Verschoben · Gefunden · Idee.
- Der Backlog ist ein Notizblock, kein Ticketsystem. Am Ende jeder Stufe wird
  triagiert: Issue, bewusst verworfen (mit Begründung), oder erledigt — und
  der Backlog geleert.

## Maß halten

Gezählt am 23.08.2026, nach Stufe E: 9.544 Zeilen in `tools/`, `Makefile` und
`ci.yml` zusammen, 36 ADRs plus Vorlage, `ci.yml` zu 59 % Kommentar,
`compose.yaml` zu 62 % — und `web/` ist **eine Seite ohne Inhalt**. Die
Maschine ist der Beleg, aber sie ist nicht das Produkt. Die Regeln hier haben
deshalb alle einen **Auslöser** statt eines guten Vorsatzes:

- **Ein ADR pro Phase, nicht vier.** Ein ADR ist für eine Entscheidung, die
  sonst ein zweites Mal geführt wird. Alles andere ist ein Kommentar.
- **Keine neue Prüfregel ohne einen Fehler, der wirklich passiert ist.**
  `selftest.sh` und `check-compose.sh` sind eingefroren: Reparaturen jederzeit,
  neue Regeln nur mit einem Vorfall, den man benennen kann.
- **Kommentare erklären das Warum, nicht das Was.** Ist der Kopfkommentar länger
  als die Datei unter ihm, gehört er in ein ADR — oder er ist das Anzeichen,
  dass die Datei zu clever ist.
- **Vor jedem Werkzeug: sieht das jemand?** Werkzeug, das nur Werkzeug prüft,
  wird gegen die Zeit abgewogen, die es dem Inhalt wegnimmt. Im Zweifel Inhalt.
- **Jede Stufe schreibt ihren stärksten Fund auf, solange er frisch ist** —
  in `backlog.md` unter *Gefunden*. Log-Beiträge schreibt nur Tim, außer Post-Mortems (ADR 0079).
  Die Zahlen verfallen nicht, die Erinnerung daran, *warum* jede so aussieht,
  schon.

## Was du nicht tun sollst

- **Nie den Ist-Stand einer Sicherheitsfrage dieses Hosts veröffentlichen.**
  Die Regel gilt nicht nur für `backlog.md`, sondern für alles, was nach außen
  geht: README, ADRs, Runbooks, Commit-Nachrichten, PR-Beschreibungen, Issues.
  Adressen, Ports, Kennungen, welche Härtung noch aussteht. Beschreibe die
  **Arbeit und ihr Abnahmekriterium**, nie die offene Flanke. Der Ist-Stand
  gehört in `backlog.local.md`. Passiert in E4a — drei Zeilen, korrigiert
  bevor irgendetwas gepusht war.
- Keine Abhängigkeit ohne Rückfrage. Bundle-Budget ist eng.
- Nichts in `docs/design/` ändern.
- Keinen Wert in `tokens.css` ändern, außer ich sage es explizit.
- Kein `any`. Passt ein Typ nicht, ist der Contract falsch.
- Keine Zahl in die UI, die nicht aus der API kommt.
- **Kein `build:` in `compose.yaml`** — nur `image: ghcr.io/...:${IMAGE_TAG}`.
  Gebaut wird in GitHub Actions, nie auf dem VPS. `compose.dev.yaml` darf `build:`.
- **Kein Deploy in Dokploy zwischen 23:45 und 00:00 UTC** (= 01:45–02:00 CEST).
  Dokploys `docker-cleanup` läuft um 23:50 UTC mit
  `docker system prune --all --force`; sein Wrapper `dockerSafeExec` wartet bis
  zu 300 s auf einen ruhenden Docker und startet dann trotzdem. Volumes sind
  dabei sicher, gestoppte Container und nicht referenzierte Images nicht.
  **Uhrzeit messen, nicht schätzen** — `date -u`, jedes Mal. Eine geschätzte
  Uhrzeit ist eine erfundene Zahl.

## Sicherheitsregeln — nicht verhandelbar

- **Keine Traefik-Labels und keine `ports:` für prometheus, loki, alloy, db.**
  Nur `expose:` im Docker-Netz. Von außen erreichbar sind 22, 80, 443 — sonst nichts.
- **Kein Secret im Image.** Keine Build-Args für Geheimnisse, nur Runtime-Env.
- **Nichts Geheimes hinter `NEXT_PUBLIC_`** — der Präfix schickt es an den Browser.
- **Keine Stacktraces in Produktionsantworten.** RFC 9457, Details ins Log.
- **Keine URL aus Nutzereingabe in ausgehende Requests** (SSRF).
  `next/image` mit enger `remotePatterns`-Liste.
- **CRLF in Mail-Feldern hart ablehnen** — Header-Injection macht das Formular
  zum Spam-Relay auf unserer Domain. Mail als Plaintext, nie HTML.
- **`permissions:` in jedem Workflow explizit**, Default `contents: read`.
  Fremde Actions auf Commit-SHA pinnen, nie auf Tags.
- **Postgres:** `timseil_migrate` für DDL, `timseil_app` nur DML. Kein Superuser
  zur Laufzeit.
- **Terminal ist ein Befehlsregister, keine Shell.** Kein `eval`, kein
  `new Function()`, keine Eingabe in URLs oder Pfaden. Ausgabe ist `{text, tone}`,
  nie HTML. Eingabe ≤ 200 Zeichen, Buffer ≤ 500 Zeilen.
- Keine Metrik einbauen ohne Dashboard-Panel und ggf. Alert dazu.
