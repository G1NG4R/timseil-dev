# Runbook — der Web-Container

Was `web` protokolliert, was es absichtlich nicht protokolliert, wie man eine
Anfrage über beide Container verfolgt, wo seit G2 die Schriften und das Theme
sitzen, und wie man seit G5 die Sprachrouten und die maschinenlesbaren Flächen
nachmisst. Stand: G5b.

Für die API-Seite: [`api.md`](api.md). Für den Stack als Ganzes:
[`compose.md`](compose.md).

---

## Die Zeile

Dieselbe Form wie die der API, weil eine Abfrage beide Container lesen soll:
`time`, `level`, `msg`, dann die Attribute, dann `request_id` und `trace_id` an
der Wurzel des Objekts.

```
{"time":"2026-08-23T11:30:23.070Z","level":"INFO","msg":"upstream request",
 "method":"GET","path":"/api/health","status":200,"duration_ms":88,
 "upstream_request_id":"eff2c10b…","request_id":"dc51add8…","trace_id":"d2ad2aad…"}
```

`level` ist groß geschrieben wie bei `slog`. Der einzige ehrliche Unterschied:
Go schreibt RFC 3339 mit Nanosekunden, Node mit Millisekunden. Beides ist RFC
3339; **ab F2 muss die Alloy-Pipeline beide Präzisionen als Timestamp
durchbekommen.**

**Eine Zeile ohne Anfrage trägt die zwei Felder gar nicht** — nicht leer. Ein
leeres `request_id` ist in Loki ein Wert, den danach jede Abfrage ausschließen
muss.

## Was geschrieben wird

| `msg` | wann | Stufe |
|---|---|---|
| `upstream request` | jeder Aufruf an die API, der eine Antwort bekommt | INFO |
| `upstream request failed` | jeder Aufruf ohne Antwort — Timeout, Verbindung verweigert, DNS | ERROR |
| `upstream request has no correlation` | `serverFetch` aus einem Pfad, den `proxy.ts` nicht abdeckt | WARN |
| `request failed` | ein Fehler, den web nicht selbst gefangen hat (`onRequestError`) | ERROR |
| `shutdown requested, readiness is now 503` · `leaving` | SIGTERM | INFO |

## Was **nicht** geschrieben wird, und warum

**Keine Access-Zeile.** `proxy.ts` läuft, **bevor** die Antwort existiert, kennt
also weder Status noch Dauer — die zwei Felder, für die die Access-Zeile der API
existiert. Eine Zeile ohne sie verdoppelt Traefiks Log und sagt weniger. web
protokolliert, was web *tut*.

**Keine Adressen, keine Formularinhalte.** Der Filter sitzt in `lib/scrub.ts`,
direkt vor dem Writer, und er ist für **fremden** Text da. Der Fall, für den er
in web existiert:

```
raw   : fetch failed: connect ECONNREFUSED 127.0.0.1:9999
logged: fetch failed: connect ECONNREFUSED redacted-ip
```

ADR 0035 sagt, dass `api` in Schritt 3 jedes Rollouts kurz weg ist — ohne den
Filter schriebe **jeder Rollout** die Container-Adressen ins Log.

**Nichts von `/healthz`.** Der Pfad steht außerhalb des `matcher` in `proxy.ts`;
Traefik fragt ihn einmal pro Sekunde und pro Backend.

## Die zwei IDs

| | `X-Request-Id` | `traceparent` |
|---|---|---|
| eingehend | **nie übernommen** | übernommen, wenn er parst, und als Kind fortgesetzt |
| in der Antwort | ja | nein |
| wozu | was ein Besucher zitiert | was die zwei Container verbindet |

web steht über Traefik am offenen Netz und kennt keinen vertrauenswürdigen Peer,
also prägt es die Request-ID immer selbst — eine übernommene wäre ein Name, den
ein Fremder für seine eigene Anfrage in unserem Log wählt. ADR 0037.

**Der Schlüssel über die Dienstgrenze ist `trace_id`.** Die API übernimmt eine
eingehende `X-Request-Id` nur vom vertrauenswürdigen Peer, und
`TRUSTED_PROXY_CIDRS` ist im Dev-Stack absichtlich leer. Die von web gesendete ID
wird also **nicht** die der API — deshalb trägt die Web-Zeile
`upstream_request_id`: die ID, unter der die API dieselbe Anfrage abgelegt hat.

## Eine Anfrage über beide Container verfolgen

```sh
# 1 — eine echte Seitenanfrage, ID aus der Antwort
id=$(curl -sS -D- -o /dev/null http://127.0.0.1:3000/ | tr -d '\r' \
       | sed -n 's/^X-Request-Id: //Ip')

# 2 — die Web-Zeile dazu, und die Trace-ID daraus
docker compose -f compose.dev.yaml logs --no-log-prefix web | grep "$id"
trace=$(docker compose -f compose.dev.yaml logs --no-log-prefix web | grep "$id" \
          | sed -n 's/.*"trace_id":"\([0-9a-f]\{32\}\)".*/\1/p' | head -1)

# 3 — dieselbe Trace-ID in BEIDEN Containern
docker compose -f compose.dev.yaml logs --no-log-prefix web api | grep "$trace"
```

Kein `jq` — auf einem frischen Klon nicht garantiert.

Einen Trace von außen **vorgeben** geht auch, und das ist der schnellere Test:

```sh
TP="00-$(openssl rand -hex 16)-$(openssl rand -hex 8)-01"
curl -sS -H "traceparent: $TP" -o /dev/null http://127.0.0.1:3000/
docker compose -f compose.dev.yaml logs --no-log-prefix web api \
  | grep "$(printf '%s' "$TP" | cut -d- -f2)"
```

## Der kaputte Fall

```sh
docker compose -f compose.dev.yaml stop api
curl -sS http://127.0.0.1:3000/
```

Erwartet: die Seite antwortet **200** und zeigt `— NO DATA`, die Web-Zeile trägt
`status: 0` mit derselben `trace_id`, und nichts stürzt ab. `lib/api/client.ts`
wirft nie — die Antwort der Seite ist in beiden Fällen dieselbe, und ein Wurf
hieße nur, dass jeder Aufrufer denselben `try`/`catch` schreiben muss, um zum
selben `— NO DATA` zu kommen.

**Die Fußzeile widerspricht dem, und zwar richtig.** Sie zeigt weiter
`BUILD <sha> · ONLINE`, solange die zwischengespeicherte Antwort gilt. Die Zelle
sagt „diese Antwort kam von der API", nicht „die API lebt jetzt" (ADR 0045).
Wie lange, steht unten.

## Die Zahlen der Fußzeile messen — zwei Fallen

Die drei Zellen sind seit G4 eine gestreamte Insel. Wer sie mit `grep` über die
Antwort zählt, zählt zweimal falsch:

1. **Die RSC-Nutzlast trägt das Markup ein zweites Mal.** Sie steht in
   `<script>`-Tags. Ein `grep` über die rohen Bytes zählt zwei Dokumente.
2. **Der Platzhalter steht in Dokumentreihenfolge VOR dem Wert.** React liefert
   den gestreamten Inhalt in einem `<div hidden id="S:n">` am Ende des `<body>`
   nach. Ein Muster, das beim ersten Treffer aufhört, findet immer `— NO DATA` —
   auch dann, wenn die Zahl längst da ist. Genau dieser Messfehler hat in der
   G4-Abnahme zwei Minuten lang einen Defekt vorgetäuscht, den es nicht gab.

Also Skripte entfernen und **beide** Vorkommen ansehen:

```sh
curl -sS http://127.0.0.1:3000/ | python3 -c "
import sys, re
h = re.sub(r'<script\b.*?</script>', '', sys.stdin.read(), flags=re.S)
t = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', h))
print(re.findall(r'BUILD [a-z0-9]+|BUILD —|ONLINE|OFFLINE|UPTIME [—0-9.%]+', t))
"
```

Erwartet mit laufender API: der Platzhalter **und** der Wert, in dieser
Reihenfolge. Nur der Platzhalter heißt, dass die Insel nicht aufgelöst hat.

3. **Ein `docker compose`-Aufruf gegen den Lab-Stack ohne `IMAGE_TAG` bricht ab,
   bevor er irgendetwas tut.** `compose.yaml` verlangt die Variable mit einer
   Fehlermeldung statt eines Vorgabewerts. Wer die Ausgabe nach `/dev/null`
   schickt — etwa bei einem `stop api`, dessen Wirkung er gleich messen will —
   misst gegen einen Dienst, der nie gestoppt wurde. Passiert in der G4-Abnahme,
   fünfzehn Minuten lang. Der Aufruf ist:

   ```sh
   export IMAGE_TAG=$(make -s image-tag) CONTRIBUTIONS_TRANSPORT=off
   docker compose -f compose.yaml -f compose.rollout.yaml -f compose.lab.yaml stop api
   docker ps -a --filter name=timseil-api-1 --format '{{.Status}}'   # nachsehen
   ```

**Ein Screenshot schlägt beides.** Was der Browser wirklich zeigt, steht weder
in den Bytes noch in einer DOM-Abfrage aus der Browser-Erweiterung heraus — die
hat in der G4-Abnahme dreimal `— NO DATA` gemeldet, während auf dem Bild die
Zahl stand. Dieselbe Klasse Fund wie das nicht beobachtbare `close`-Ereignis
aus G3: leere oder alte Werte aus diesem Weg beweisen nichts.

## Wie lange die Fußzeile eine tote API für lebendig hält

`next.config.ts` gibt dem Profil `health` die Zahlen aus dem `Cache-Control` des
Contracts (ADR 0009): `revalidate: 60`, `expire: 600`.

**Gemessen, nicht aus dem Profil abgelesen** (G4, `/about`, API nachweislich
gestoppt): der Wert steht noch **52 Sekunden**, dann `— NO DATA`. Der Eintrag war
beim Stoppen rund acht Sekunden alt, es ist also das `revalidate`-Fenster, das
den Ausschlag gibt. `expire: 600` erzeugt **keine** Gnadenfrist — sobald
aufgefrischt werden muss und das fehlschlägt, wirft `healthCached`, und die
Zelle sagt wieder nichts. Wer die Zahl neu braucht, misst sie:

```sh
export IMAGE_TAG=$(make -s image-tag) CONTRIBUTIONS_TRANSPORT=off
docker compose -f compose.yaml -f compose.rollout.yaml -f compose.lab.yaml stop api
docker ps -a --filter name=timseil-api-1 --format '{{.Status}}'   # wirklich aus?

start=$(date +%s)
while :; do
  v=$(curl -sS http://127.0.0.1:8080/about | grep -o 'BUILD [0-9a-f]\{6,\}' | head -1)
  echo "+$(( $(date +%s) - start ))s ${v:-GONE}"
  [ -z "$v" ] && break
  sleep 10
done
```

**Nicht `/`.** Diese Route rendert zusätzlich den korrelierten Leser, der pro
Besucher fragt — jede Zählung über Anfragen an die API misst dort ihn und nicht
den Cache.

## `Cannot find module` — jede Seite 500, das Paket ist aber da

Gemessen in G1, beim ersten neuen Web-Paket seit es den Dev-Stack gibt.

```
web-1 | Error: Cannot find module '@tailwindcss/postcss'
web-1 |  GET / 500 in 41ms
```

```sh
docker compose -f compose.dev.yaml exec web npm ls @tailwindcss/postcss
# web@0.1.0 /app
# `-- @tailwindcss/postcss@4.3.3        ← liegt da. Trotzdem 500.
```

**Zwei Schichten, und die zweite ist der Grund, warum die naheliegende Reparatur
wie ein Fehlschlag aussieht.**

1. `node_modules` ist ein anonymes Volume (damit der Bind-Mount es nicht
   verdeckt), `.next` ein benanntes. `docker compose up --build` fasst keines
   von beiden an — anonyme Volumes übernimmt Compose in den neuen Container,
   benannte bleiben ohnehin. Die neue Abhängigkeit erreicht also das **Image**
   und nie den **Container**.
2. Der erste gescheiterte Start kompiliert sich in `.next` hinein. Danach wirft
   der Cache weiter, auch wenn `node_modules` längst stimmt — deshalb ändert
   `--renew-anon-volumes` **allein** nichts, und man sucht an der falschen
   Stelle weiter.

```sh
make dev-reset && make dev      # räumt beide Schichten, die DB wird neu geseedet
```

**`make dev` weist den Fall seit G1 vorher ab.** Es merkt sich die Prüfsumme von
`web/package-lock.json` in `.make/dev-lockfile.sha256` und hält an, wenn sie sich
seit dem letzten Start bewegt hat. Der Stempel liegt im Arbeitsverzeichnis, nicht
im Volume: **ein frischer Klon neben einem alten Volume ist damit nicht gedeckt**
— dieselbe Meldung, dieselbe Reparatur.

## Die zwei Healthchecks

| | Pfad | Intervall | Frage |
|---|---|---|---|
| Docker (`web/Dockerfile`) | `/healthz` | 5 s | läuft die Anwendung? — was `docker compose up --wait` wissen muss |
| Traefik (`compose.yaml`) | `/healthz` | 1 s | soll dieser Container Verkehr bekommen? |

**Seit F1b auf demselben Pfad**, und der Grund steht in beiden Dateien: `/`
fetcht seit F1b die API, und ADR 0035 hat `api` in Schritt 3 eines Rollouts kurz
weg. Ein Docker-Check, der rendert, machte die Gesundheit von `web` von `api`
abhängig — `--wait` wartete dann auf einen Container, der nichts reparieren kann.
Aufgegeben ist damit „beweist, dass React rendert".

## Umgebungsvariablen

| Variable | Wirkung |
|---|---|
| `API_INTERNAL_URL` | wie web die API erreicht, serverseitig. Der Browser benutzt sie nie — er ruft `/api`. |
| `LOG_LEVEL` | `debug · info · warn · error`. **Die Variable der API**, nicht eine zweite mit `WEB_` davor: ein Regler mit einer Bedeutung, wie `SHUTDOWN_DELAY`. Ein unbekannter Wert fällt hier auf `info` zurück, wo die API sich weigert zu starten und den Wert nennt. |
| `SHUTDOWN_DELAY` | die Pause zwischen „schick mir nichts mehr" und „der Socket geht zu". Siehe `compose.md`. |

Kein `NEXT_PUBLIC_*`. Der Präfix schickt den Wert in den Browser; `check-env.sh`
und eine ESLint-Regel halten beide Hälften.

## Schriften und Theme

Seit G2. Beides ist im Betrieb unauffällig und genau deshalb hier aufgeschrieben
— wer nachsehen will, ob es noch stimmt, hat sonst keinen Anhaltspunkt.

### Die Schnitte liegen im Image, nicht bei Google

`next/font/google` lädt die drei Familien **zur Buildzeit** herunter und legt
sie unter `.next/static/media/*.woff2`. Zur Laufzeit geht kein Request an
fonts.gstatic.com — das ist ein Abnahmekriterium der Phase und die Bedingung
dafür, dass die Datenschutzseite stimmt, wenn sie sagt, dass keine dritte Partei
im Anfrageweg steht (ADR 0006).

**Die Standalone-Falle greift hier.** `.next/standalone` enthält `.next/static`
nicht; die zweite `COPY`-Zeile in `web/Dockerfile` trägt die Schriften ins
Image. Fehlt sie, rendert die Seite in `system-ui` und niemand bekommt einen
Fehler zu sehen.

```sh
# 1 — im Build: kommt irgendwo eine Google-Adresse vor?
cd web && npm run build
grep -rl 'fonts\.gstatic\.com\|fonts\.googleapis\.com' .next/static .next/standalone
#   nichts = richtig. Treffer unter .next/dev/ sind Dev-Artefakte und gehen
#   nicht ins Image.

# 2 — was ein lateinischer Text wirklich holt: die fünf Dateien mit `.p.` im Namen
ls -l .next/static/media/*.p.*.woff2
#   Chakra Petch 400/500/600, Geist variabel, JetBrains Mono variabel
#   zusammen rund 97 KB (gemessen 99 480 B, 28.08.2026)

# 3 — im Browser gegengeprüft, weil ein Grep nicht beweist, was das Netz tut
#   performance.getEntriesByType('resource').filter(e => /gstatic|googleapis/.test(e.name))   → []
#   performance.getEntriesByType('resource').filter(e => /\.woff2$/.test(e.name))            → alle same-origin
```

Die 23 Dateien im Verzeichnis sind kein Fehler: Google liefert je Familie
mehrere `unicode-range`-Schnitte, der Browser holt nur den, den der Text
braucht.

### Das Theme steht vor dem ersten Paint

Die Wahl liegt in `localStorage["ts.theme"]` — einer der zwei Schlüssel, die
Invariante 9 erlaubt; eine ESLint-Regel hält die Zahl. Gesetzt wird das Attribut
von einem Inline-Script im `<head>` (`lib/theme.ts` → `components/ThemeScript.tsx`),
bevor irgendetwas gezeichnet wird.

**Ohne gespeicherte Wahl ist die Seite Terminal Noir**, auch auf einem hellen
Rechner. Das ist eine Entscheidung, kein Versehen — ADR 0043.

```sh
# Steht das Script im ausgelieferten HTML, und ohne async/defer?
curl -s https://timseil.dev/ | grep -o '<script>[^<]*ts\.theme[^<]*</script>'
```

Es steht **hinter** dem Stylesheet-Link, und das ist richtig so: ein klassisches
Inline-Script ist parser-blockierend und wartet auf ausstehende Stylesheets, der
erste Paint wartet auf dasselbe. Steht es dort mit `async` oder `defer`, ist das
ein Fehler — dann flackert die Seite.

Fehlersuche, wenn ein Besucher „das Theme springt beim Laden" meldet:

| Beobachtung | Ursache |
|---|---|
| kurz dunkel, dann hell | das Script läuft nicht — im HTML nachsehen, ob es da ist |
| bleibt immer Noir | `localStorage` ist blockiert (Private Mode). Der `try` fängt es, die Erinnerung fehlt — kein Defekt |
| Theme wechselt, Unterstrich bleibt cyan | ein Akzent-Literal ist zurückgekommen. `make check-tokens` |
| helle Palette, dunkle Scrollleiste | `color-scheme` fehlt im `[data-theme]`-Block |

## Tests

`npm test` in `web/` läuft `node --test` über `lib/**/*.test.ts` — keine
zusätzliche Abhängigkeit, Node liest TypeScript direkt. Zwei Regeln, die dabei
gelten und die man beim nächsten Modul wieder braucht:

- **Alles unter Test importiert relativ und mit `.ts`-Endung** und zieht nichts
  aus `next/*`. Node löst weder den `@/`-Alias auf noch endungslose Pfade.
- **`net.isIP` ist im Test das Orakel, nicht die Implementierung.**
  `lib/scrub.ts` parst selbst. Solange beide Seiten dieselbe Funktion riefen,
  wurde nur die Suchstrategie geprüft — und genau in dieser Lücke saß der Fehler,
  den F1b in der API gefunden hat.

- **Ein `.tsx` läuft nicht unter `node --test`.** Node 24 entfernt TS-Typen,
  transformiert aber kein JSX, und eine DOM-Bibliothek wäre eine neue
  Abhängigkeit. Deshalb liegt seit G3 jede Verzweigung des Chromes als Funktion
  in `lib/` und jedes Bauteil ist Markup plus ein Aufruf. Die Regel ist eine
  Disziplin, keine erzwungene Schranke — sie gilt, bis Playwright vor H1 kommt.

## Das Chrome abnehmen — Hydration und 44 × 44

Die Abnahme von G3 ist **null Hydration-Warnungen in der Konsole**. Das ist
nichts, was `make check` sehen kann, und nichts, was ein einzelner Seitenaufruf
beweist. Der Ablauf:

```bash
cd web && npm run build && PORT=3100 npm run start   # Produktion
cd web && PORT=3101 npm run dev                       # Dev, unminifiziert
```

Beide Modi fahren, sie scheitern verschieden: Produktion zeigt die echte Hülle
mit minifizierten Meldungen, Dev die lesbare Differenz und StrictModes doppelten
Aufruf.

**Zuerst den Kanarienvogel.** Ein `console.error('CANARY')` absetzen und
nachsehen, dass er in der Konsolenerfassung ankommt. Eine leere Konsole ist ohne
diesen Schritt keine Aussage, sondern nur ein stiller Kanal — derselbe Grund, aus
dem `clock.test.ts` seinen `TZ=UTC`-Lauf neben den Kathmandu-Lauf stellt.

**Dann mindestens ein Dutzend Ladevorgänge**, über mehrere Routen, einmal kalt
ohne `localStorage` und einmal mit `ts.theme` gesetzt. Wäre der Uhren-Store
falsch, ist der Unterschied ein **Rennen**: er erscheint nur, wenn eine
Sekundengrenze zwischen Server-Render und Hydration fällt. Ein Aufruf trifft das
selten, zwölf meistens.

Bestanden ist kein Eintrag auf:

```
/hydrat|did not match|Text content does not match|server-rendered HTML|getSnapshot should be cached/i
```

Der letzte ausdrücklich mit dabei — er ist eine *Warnung*, kein Fehler, und die
Form, die `useSyncExternalStore` einführt, sobald `clockSnapshot` aufhört, ein
Primitiv zu liefern.

Im selben Durchgang mitprüfen: genau ein `<main>`, und ein `Tab` aus dem
Kaltstart landet auf `.skip`.

### Breiten messen, nicht schätzen

Das Fenster zu ziehen ist unzuverlässig (hier meldete `resize_window` Erfolg und
`window.outerWidth` blieb 0). Ein Iframe fester Breite wertet dieselben Media
Queries gegen seinen eigenen Viewport und ist reproduzierbar:

```js
frame.style.width = "899px";  // dann 900, dann die übrigen fünf
getComputedStyle(d.querySelector(".head")).height   // 52 bzw. 66
```

Erwartet: **66** bei 1440 · 1081 · 1079 · 1024, **52** bei 899 · 719 · 390, und
`.ruler` sowie `.nav-desktop` verschwinden genau dort, wo `.nav-button`
erscheint. Eine im Iframe gemessene Spaltenbreite ist um die Scrollbalkenbreite
schmaler als auf einem Gerät ohne klassischen Balken — bei 390 also 331 statt
346. Das ist der Balken, nicht die Formel.

### 44 × 44 — gemessen, nicht gegrept

Die Lehre aus `K-27`: der erste Konsistenzlauf grepte nach `min-height:44px` und
übersah 17 Chips.

```js
[...d.querySelectorAll('a,button,[role="button"],[role="option"],summary,[tabindex]')]
  .filter(el => el.getBoundingClientRect().width > 0)
  .map(el => { const r = el.getBoundingClientRect();
               return { t: el.textContent.trim().slice(0,20),
                        b: [Math.round(r.width), Math.round(r.height)] }; })
  .filter(x => x.b[0] < 44 || x.b[1] < 44)
```

**Und daneben immer `matchMedia('(pointer: coarse)').matches` ausgeben.** Die
44px-Regel in `layout.css` hängt am Zeiger, nicht an der Breite. Ein
Desktop-Chrome auf 390px gezogen bleibt `fine`, die Regel feuert nie, und der
Bericht kommt voll mit 11px-Punkten zurück, die auf diesem Gerät *korrekt* 11px
sind. Ist `coarse` falsch, sagen die Zahlen nichts über mobil — **so
aufschreiben, keinen Mobil-Erfolg behaupten**, bis Playwright `hasTouch` setzen
kann.

Was sich trotzdem messen lässt, ist die Regel selbst: den coarse-Block ohne seine
Media Query in die Seite injizieren und neu messen. Das beweist nicht, dass die
Query auf einem Gerät greift, aber dass sie für jedes Ziel wirklich 44px
erzeugt — und genau dort kann sie still versagen, weil `min-height` auf ein
nicht-ersetztes Inline-Element **nicht** wirkt. Gemessen: 20 Ziele, keins darunter.

### Drei Fallen, die diese Abnahme gefunden hat

- **Das `close`-Ereignis eines `<dialog>` ist aus der Browser-Erweiterung heraus
  nicht beobachtbar** — auch nicht bei einem nackten Kontroll-`<dialog>` ohne CSS
  und ohne React. Ein von Hand ausgelöstes `close` erreicht Reacts `onClose`
  dagegen sehr wohl: `aria-expanded` kippt, die Scroll-Sperre löst. **Leere
  Ereignislisten aus diesem Weg beweisen also nichts** — Zustand wird am DOM
  abgelesen, nicht an Ereignissen. Dieselbe Familie wie die isolierte Welt weiter
  unten: das Werkzeug misst nicht überall, wo es hinsieht.
- **Der CSS-Minifier schreibt Dauern um.** `tokens.css` sagt `--d-scramble: 220ms`,
  ausgeliefert wird `.22s`. Wer den Wert zur Laufzeit liest, muss beide Formen
  können; ein `parseInt` liefert lokal 220 und in Produktion 0. `lib/scramble.ts`
  hat dafür `parseMs`, und der Test kennt beide Schreibweisen.
- **`requestAnimationFrame` steht in einem Hintergrund-Tab still.** Wird eine
  Messung getrieben, ohne dass das Fenster vorn ist, bleibt der Scramble in der
  Schleife hängen und `data-busy` gesetzt. Kein Defekt — die Schleife läuft
  weiter, sobald der Tab sichtbar wird —, aber eine leere Frame-Liste heißt dort
  „Tab war verborgen", nicht „Animation läuft nicht".
- **Und CSS-Animationen genauso.** Am 30.08. sah es zwei Messungen lang so aus,
  als bliebe `data-burst` in der Galerie hängen und der Burst feuere nur einmal
  pro Seitenaufruf. `element.getAnimations()` sagte, warum nicht:
  `{ name: "ts-glitch", playState: "running", currentTime: 0 }` bei
  `document.visibilityState === "hidden"`. Die Animation war da und kam nicht
  voran, also kam kein `animationend`, also blieb das Attribut stehen.
  **Erst `document.visibilityState` ablesen, dann Animationen messen** —
  `getAnimations()` ist dabei aussagekräftiger als ein Ereignis, das ausbleibt.

## Die Sprachrouten nachmessen

Drei Sprachen, und **Englisch trägt kein Präfix** — daran hängt alles, was
schiefgehen kann. Der Baum liegt unter `app/[lang]/`, `proxy.ts` schreibt
`/about` intern auf `/en/about` um und leitet `/en/about` mit 308 nach `/about`
zurück. ADR 0046.

**`next dev` hydriert wieder** — seit dem 30.08.2026, siehe „Der Dev-Modus und
die Adresse" ganz unten. Bis dahin stand die Uhr, der Theme-Umschalter tat
nichts, und vier Abnahmen sind deshalb gegen ein Produktionsbild gefahren.
**Die Ursache war die Adresse, nicht der Baum:** über `127.0.0.1` wurden die
JS-Chunks mit 403 abgewiesen.

Gegen ein Produktionsbild zu messen bleibt trotzdem richtig, wo es um
**ausgelieferte Bytes** geht — Minifizierung, Stylesheet-Größe, gestreamte
Werte. Für „reagiert das Bauteil überhaupt" reicht jetzt `next dev`.

```bash
cd web && npm run build && npx next start -p 3111
B=http://127.0.0.1:3111
```

### Was aus den Bytes zu holen ist

```bash
# 1 — die Sprache steht am Wurzelelement, und zwar die der ROUTE
for p in / /de /fr /about /de/about /fr/work; do
  printf '%-12s %s\n' "$p" "$(curl -s $B$p | grep -o '<html lang="[a-z]*"' | head -1)"
done

# 2 — vier alternate-Links, x-default zeigt auf die englische Fassung
curl -s $B/ | grep -o '<link rel="alternate" hrefLang="[^"]*" href="[^"]*"/>'
#   React schreibt das Attribut als hrefLang; HTML-Attributnamen sind
#   case-insensitiv, das ist kein Fund.

# 3 — /en ist keine Adresse
curl -s -o /dev/null -w '%{http_code} -> %{redirect_url}\n' $B/en/about   # 308 -> /about

# 4 — DIE FALLE, die die ganze Logik trägt: eine Sprache ist ein ganzes
#     Segment, kein Präfix. Ein Treffer hier heißt, /design und /french-toast
#     werden in der falschen Sprache ausgeliefert.
curl -s -o /dev/null -w '%{http_code}\n' $B/english     # 404
curl -s -o /dev/null -w '%{http_code}\n' $B/es/about    # 404

# 5 — der unübersetzte Block sagt es selbst, und seit U8 ist das nur noch FR
curl -s $B/fr | grep -o '<\(header\|main\|footer\)[^>]*lang="[a-z]*"'   # drei Treffer
curl -s $B/de | grep -o '<\(header\|main\|footer\)[^>]*lang="[a-z]*"'   # KEIN Treffer
curl -s $B/  | grep -c 'lang="en"'      # 1 — nur <html>, sonst keine Marke

# 6 — U8 · die englischen Inseln. /de/privacy und /de/imprint sind deutsch
#     beschriftet und tragen ihren Rechtstext englisch, also sagt der Block es
#     selbst (ADR 0083, Entscheidung 2).
curl -s $B/de/privacy | grep -o '<html lang="[a-z]*"'           # de
curl -s $B/de/privacy | grep -o 'class="lg" lang="[a-z]*"'      # lang="en"

# 7 — U8 · gezählt, nicht gelistet. Die ausgelieferte Seite ist EINE Zeile, also
#     zählt `grep -c` immer 1 und beweist nichts. `grep -o … | wc -l` zählt
#     Vorkommen (U5- und U7-Fund).
curl -s $B/de | grep -o 'I run the systems behind the screen' | wc -l   # 0
curl -s $B/de | grep -o 'Ich betreibe die Systeme' | wc -l             # >= 1
```

### Was nur der Browser zeigt

Der Umschalter navigiert clientseitig, also ist die Frage nicht „steht das
richtige im HTML", sondern „ändert sich das Wurzelelement bei einer Navigation,
die keinen Seitenaufbau macht". **Zustand vom DOM lesen, nicht aus
Ereignislisten** — ein `close`-Event ist über die Browser-Erweiterung nicht
beobachtbar (Backlog, 28.08.2026, G3).

**Und seit U8 liegen zwei Sprach-Chromes im Dokument.** `/about` und `/de/about`
sind verschiedene `[lang]`-Segmente, also verschiedene Layout-Instanzen, und
`cacheComponents: true` hält bis zu drei Routen montiert und nur versteckt —
nach einem Wechsel gibt es **zwei** `.lang-button` und **sechs**
`.lang-option`. `querySelector` greift dann den falschen. Auf das Sichtbare
filtern, nicht auf den ersten Treffer.

```js
// auf /de/about, in der Konsole
const vis = sel => [...document.querySelectorAll(sel)].filter(el => el.offsetParent !== null);
const en = vis(".lang-option").find(li => li.textContent.startsWith("EN"));
vis(".lang-button")[0].click();
en.click();
await new Promise(r => setTimeout(r, 1200));
({ url: location.pathname,                                   // /about
   htmlLang: document.documentElement.lang,                  // en
   mainLang: document.querySelector("main").getAttribute("lang"),   // null
   canonical: document.querySelector('link[rel=canonical]').href })
```

Der Tastaturweg dazu: `.lang-button` fokussieren, dreimal `ArrowDown`
(öffnet, dann zweimal weiter), `aria-activedescendant` lesen — muss
`lang-option-2` sein —, dann `Enter`. Gemessen am 29.08.2026: `/fr/about`.

**Und der Kanarienvogel zuerst.** Vor jeder Aussage „null Hydration-Warnungen"
eine eigene Meldung absetzen und wiederfinden; sonst beweist eine leere Konsole
nur, dass niemand zugehört hat.

## Die maschinenlesbaren Flächen nachmessen

Vier Adressen, die kein Besucher aufruft und die trotzdem falsch sein können:
`/robots.txt`, `/sitemap.xml`, `/feed.xml`, `/og.png`. Dazu der JSON-LD-Block
auf `/`. ADR 0047.

**Zwei Dinge, bevor irgendetwas gemessen wird.**

`make check` **baut nicht**. Keine der 21 Prüfungen ruft `next build`, und diese
vier Dateien sind genau die Sorte, die typecheckt und beim Bauen bricht. Wer sie
angefasst hat und nur `make check` laufen lässt, hat sie nicht geprüft.

Und wieder: **gegen ein Produktionsbild, nicht gegen `next dev`.** Beim OG-Bild
hat das einen eigenen Grund — der Dev-Server hat das ganze Projekt auf der
Platte, das Image nur, was der Tracer kopiert hat. Ein `readFileSync`, das
lokal geht und im Container fehlschlägt, ist in `next dev` unsichtbar.

```bash
cd web && npm run build && npx next start -p 3111
B=http://127.0.0.1:3111
```

### Was aus den Bytes zu holen ist

```bash
# 1 — die vier Dateien antworten, und keine davon bekommt eine Sprache
for p in /robots.txt /sitemap.xml /feed.xml /og.png; do
  printf '%-14s %s\n' "$p" "$(curl -s -o /dev/null -w '%{http_code}' $B$p)"
done
#   Alle vier 200. Ein 404 heißt: der Pfad fehlt in RESERVED
#   (lib/i18n/routes.ts) und proxy.ts hat ihn nach /en/... umgeschrieben.

# 2 — die Sitemap nennt nur, was indexierbar ist
curl -s $B/sitemap.xml | xmllint --format - | grep -c '<url>'      # 3
curl -s $B/sitemap.xml | grep -c 'x-default'                       # 3
#   Drei URLs sind / /de /fr. Sechs Routen sind Stubs und sagen noindex;
#   sie kommen dazu, wenn ihre H-Phase das Boolean in lib/seo/pages.ts kippt.
#   Erscheint /about hier, WÄHREND es noch noindex trägt, widersprechen sich
#   die Seite und die Sitemap — dann sind die zwei Listen wieder zwei.

# 3 — die beiden XML-Dokumente sind wohlgeformt
curl -s $B/sitemap.xml | xmllint --noout - && echo "sitemap ok"
curl -s $B/feed.xml    | xmllint --noout - && echo "feed ok"

# 4 — der Feed ist absichtlich leer, und das ist der Zustand, nicht ein Defekt
curl -s $B/feed.xml | grep -c '<item>'                             # 0
#   H9 hängt die Einträge ein. Bis dahin hätte jedes <item> ein <link> auf
#   eine 404, weil /blog/<slug> noch keine Route ist.

# 4b — und der Feed trägt den Header seiner drei Nachbarn
for p in /robots.txt /sitemap.xml /og.png /feed.xml; do
  printf '%-14s %s\n' "$p" "$(curl -sI $B$p | grep -i '^cache-control' | tr -d '\r')"
done
#   Alle vier: public, max-age=0, must-revalidate.
#   Sagt der Feed stattdessen `s-maxage=31536000`, ist die Zeile in
#   app/feed.xml/route.ts verlorengegangen und Next setzt wieder seinen
#   eigenen Wert — ein Jahr auf einem Dokument, das sich ändert. Gefunden in
#   der G5-Abnahme, weil `make check` keine Header liest und `next build`
#   auch nicht.

# 5 — der Ausweis: genau EIN ld+json-Block, und kein rohes < darin
curl -s $B/ | python3 -c '
import re, sys, json
blocks = re.findall(r"<script type=\"application/ld\+json\">(.*?)</script>", sys.stdin.read(), re.S)
print("blocks:", len(blocks))
for b in blocks:
    print("raw < im Text:", "<" in b)          # muss False sein
    print(json.dumps(json.loads(b))[:120])
'
#   DIE FALLE HIER IST DIE RSC-NUTZLAST. Sie trägt das Markup ein zweites Mal
#   in <script>-Tags; ein grep über die rohen Bytes zählt zwei Dokumente.
#   Der Block oben liest das Element, nicht die Datei.

# 6 — das Bild ist ein Bild, und zwar in der Größe, die im Kopf steht
curl -s $B/og.png -o /tmp/og.png
python3 -c "
import struct
d = open('/tmp/og.png','rb').read()
assert d[:4] == b'\x89PNG', 'not a PNG at all'
print(len(d), 'bytes,', *struct.unpack('>II', d[16:24]))"    # ... 1200 630
curl -s $B/ | grep -o 'og:image:width" content="[0-9]*"'     # muss 1200 sagen
```

### Die Falle, in die diese Messung selbst gelaufen ist

**`hrefLang`, nicht `hreflang`.** Ein `grep hreflang` über den Kopf findet
**nichts**, und die naheliegende Schlussfolgerung — „G5b hat die vier Links
kaputtgemacht" — ist falsch. React serialisiert die JSX-Prop mit großem L;
HTML-Attributnamen sind case-insensitiv, Crawler lesen es korrekt. Steht schon
weiter oben in diesem Runbook, und ist beim Bauen von G5b trotzdem genau einmal
passiert.

```bash
curl -s $B/about | grep -o 'rel="alternate"[^>]*'
#   fünf Zeilen: vier hrefLang plus der Feed-Link
```

### Was nur das Bild zeigt

**Ein Screenshot schlägt die Bytes.** `content-type: image/png` und 1200 × 630
sagen nichts darüber, ob auf der Karte etwas steht — ein Satori-Baum, in dem ein
Wert `undefined` ist, rendert sauber und leer.

```bash
curl -s $B/og.png -o /tmp/og.png && xdg-open /tmp/og.png
```

Zu sehen sein müssen: die Wortmarke mit cyanfarbenem `://`, ein cyanfarbener
Strich, der Beschreibungssatz in Hellgrau, unten Name und Rolle in Grau — auf
fast schwarzem Grund. **Ist der Grund durchsichtig oder das Bild leer**, hat
`requireTokens()` nicht zugeschlagen, wo es sollte: dann fehlt ein Token in
`tokens.css` und das Bild zeichnet Fallbacks.

### Und im Container, nicht nur im Projektordner

Der einzige Weg, die standalone-Falle für `og.png` wirklich auszuschließen:

```bash
make image-web
docker run -d --rm --name og-probe -p 3222:3000 \
  -e API_INTERNAL_URL=http://127.0.0.1:9 \
  ghcr.io/g1ng4r/timseil-web:$(make -s image-tag)
curl -sI http://127.0.0.1:3222/og.png | grep -i content-type    # image/png
docker stop og-probe
```

Antwortet die Route hier mit 500, während sie unter `npx next start` ein Bild
lieferte, fehlt `styles/tokens.css` im Image — `outputFileTracingIncludes` in
`next.config.ts` ist die Zeile, die es hineinlegt.

## Die Zustandssprache abnehmen

Das Abnahmekriterium von G6 ist ein Satz — *jeder Zustand hat ein zweites
Merkmal neben der Farbe* — und er zerfällt in zwei Prüfungen, die verschiedene
Werkzeuge brauchen. ADR 0048.

**Die Tabelle prüft `make check`.** `web/lib/state/words.test.ts` hält vier
Regeln fest, und zwei davon sind die, die ohne Test verrutschen: es gibt weniger
Töne als Zustände (die Farbe kann also gar keine Kennung sein), und die Füllung
des Punktes stimmt mit der Klasse der Antwort überein — niemand darf einem
ungemessenen Zustand die Füllung eines gemessenen geben.

**Den Rest sieht nur ein Browser.** Ein Produktionsbau bleibt hier der richtige
Ort, weil die Zustandssprache gegen **ausgelieferte** Bytes geprüft wird — der
Minifizierer schreibt Dauern um, und die RSC-Nutzlast dupliziert Markup.
(`next dev` hydriert seit dem 30.08.2026 wieder, siehe ganz unten; für diese
Messung ändert das nichts.)

### Das Rig

```bash
docker compose -f compose.dev.yaml up -d --wait db migrate seed api
cd web && npm run build
API_INTERNAL_URL=http://127.0.0.1:8080 npx next start -p 3111
```

`API_INTERNAL_URL` ist der ganze Trick: `lib/http/url.ts` fällt sonst auf
`http://api:8080` zurück, den Namen im Docker-Netz, den ein Prozess auf dem Host
nicht auflöst.

### DEGRADED ist herstellbar, nicht zu erfinden

`api/internal/health/health.go` antwortet `degraded`, wenn das eigene System
nicht `live` ist — „A missing self system is `degraded`, not a 500." Also einen
Slug setzen, den es nicht gibt:

```bash
SITE_SYSTEM_SLUG=no-such-system \
  docker compose -f compose.dev.yaml up -d --wait --force-recreate api
curl -sS http://127.0.0.1:8080/api/health | python3 -c 'import sys,json;print(json.load(sys.stdin)["status"])'
```

**Und dann warten.** Die Startseite kippt sofort — `healthLive` ist unkorreliert
mit keinem Cache —, die Fußzeile und der Menüstreifen hängen an `healthCached`
mit `revalidate: 60`. Gemessen am 29.08.2026: die Zeile auf `/` sagte nach zehn
Sekunden DEGRADED, die beiden anderen nach zwanzig. Wer nach fünf Sekunden
misst, misst den Cache und hält ihn für einen Defekt.

`— NO DATA` geht denselben Weg mit `docker compose … stop api`, und dort dauert
es länger: gemessen 40–50 s, bis die zwei gecachten Zellen nachziehen. `/`
antwortet die ganze Zeit `200` — die Störung bleibt eine (#94).

### Was aus den Bytes zu holen ist

```sh
curl -sS http://127.0.0.1:3111/ \
  | grep -oE '<span class="st" data-tone="[a-z]+"><span class="st-dot"[^>]*></span><span class="st-word">[^<]+' \
  | sed -E 's/.*data-tone="([a-z]+)".*data-dot="([a-z]+)".*st-word">(.*)/\3  tone=\1  dot=\2/'
```

Ausgabe pro Zustandszelle eine Zeile: `ONLINE  tone=acc  dot=solid`.
`data-pulse` steht nur bei `solid` und lässt sich mit demselben Aufruf
gegenzählen.

**Kein `.*` in dem Muster, und das ist Absicht.** Die erste Fassung dieses
Befehls stand als `grep -o '<span class="st" [^>]*>.*\?</span></span>'` da und
lieferte auf diesem Rechner das Richtige — GNU grep behandelte `.*\?` faul.
Verlassen kann man sich darauf nicht: in BRE ist `\?` hinter einem `*` nicht
definiert, und greedy gelesen zöge das Muster vom ersten Zustand bis zum letzten
`</span></span>` des Dokuments durch, also **eine** Trefferzeile statt drei. Das
Muster oben kann zwei Elemente gar nicht überspannen.

**Und hier gilt die G4-Falle unverändert**, weil die drei Zellen gestreamte
Inseln sind: der Platzhalter steht in Dokumentreihenfolge **vor** dem Wert, und
die RSC-Nutzlast trägt beides ein zweites Mal in `<script>`-Tags. Ein Muster,
das beim ersten Treffer aufhört, findet immer den Ruhezustand.

**Dazu eine dritte, in G6 gefunden: `grep -c` zählt Zeilen, keine Vorkommen.**
Das ausgelieferte HTML ist *eine* Zeile. `grep -c 'st-nodata-text'` meldete
`2`, während im Dokument acht standen — vier Platzhalter und vier Werte. Die
Zahl sah aus wie eine Aussage über den Inhalt und war eine über Zeilenumbrüche.
Richtig gezählt wird mit `grep -o … | wc -l` oder in Python.

### Was nur das Bild zeigt

Zwei Aufnahmen, und die zweite ist die eigentliche Abnahme:

1. **Graustufen.** `document.documentElement.style.filter = 'grayscale(1)'`,
   dann in die Metaleiste zoomen. Bleiben ONLINE, DEGRADED und `— NO DATA`
   unterscheidbar, trägt die Farbe die Information nicht.
2. **Die Amber-Palette.** `document.documentElement.dataset.theme = 'amber'`
   während DEGRADED steht. `tokens.css` schickt Degraded dort auf Mint —
   gemessen am 29.08.2026 wanderte Wort und Ring von `rgb(255,176,0)` auf
   `rgb(127,209,174)`, und Wort und Füllung blieben, was sie waren. **Das ist
   der stärkere Beleg als die Graustufen:** die Farbe hat vollständig
   gewechselt, und der Zustand war weiterhin derselbe abzulesen.

Am Punkt selbst nachmessen, nicht am Stylesheet:

```js
const d = document.querySelector('.st-dot');
({ dot: d.dataset.dot, anim: getComputedStyle(d).animationDuration,   // 2.6s
   ring: getComputedStyle(d).boxShadow, size: getComputedStyle(d).width })
```

`animationDuration` ist der Beleg dafür, dass `--d-pulse` gelesen wird — das
Token lag seit G1 unbenutzt da. **6px in Fußzeile und Menüstreifen, 7px sonst**,
und das ist Absicht: das Chrome-Blatt ist an diesen zwei Stellen die verbindliche
Fassung, das Handoff-Bauteil überall sonst.

### Zwei Füllungen haben heute keinen Aufrufer

`barred` (OFFLINE) und `dash` (QUEUED, `— NO DATA` als Punkt) stehen in der
Tabelle und werden von keiner Seite gezeichnet: OFFLINE kann `/api/health` nicht
melden, und die Metaleiste zeigt ohne Antwort `<NoData/>` als Text statt eines
Punktes. Belegt waren sie bis G7 durch `words.test.ts`, nicht durch ein Bild.
**Seit G7 sind sie zu sehen** — in der Galerie, gezählt im DOM: `solid` 2,
`ring` 3, `barred` 1, `dash` 15. Der erste Einsatz bleibt H1 und H6.

---

## Die Komponenten-Galerie — und warum sie zweimal gebaut wird

`/dev/components` zeigt jedes Bauteil in jedem dokumentierten Zustand (G7,
ADR 0049). Sie ist **nicht** Teil der Seite: der Riegel steht in
`lib/gallery/visibility.ts` und fällt bei allem Unbekannten zu.

### Der Riegel wirkt beim Bau

Die Route ist statisch, also läuft der Riegel beim Prerender. Ein normaler Bau
liefert einen vorgerenderten 404:

```bash
cd web && npm run build && npx next start -p 3111
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3111/            # 200
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3111/dev/components  # 404
```

**Das heißt nicht, dass die Bauteile nicht im Image liegen.** Nachgemessen:

```bash
grep -rl "Component gallery" .next/server        # findet einen ssr-Chunk
```

Der Modulgraph erreicht sie, nur das gerenderte HTML fehlt. Kein Besucher lädt
den Chunk, weil keine Route ihn anfordert — aber „nicht im Image" wäre eine
Behauptung über Bytes, die niemand angesehen hat.

### Die Galerie ansehen

**Im Dev-Modus, seit dem 30.08.2026:** `make dev` oder `npx next dev`, dann
`/dev/components`. Der Knopf reagiert, der Burst läuft. Bis dahin ging das nicht,
und der Grund war die Adresse — siehe „Der Dev-Modus und die Adresse" ganz unten.

**Gegen ein Produktionsbild** weiterhin dann, wenn es um ausgelieferte Bytes
geht — welches CSS wirklich beim Besucher ankommt, was der Minifizierer
umgeschrieben hat, ob der Riegel 404 gibt:

```bash
cd web && DEV_GALLERY=1 npm run build && npx next start -p 3112
```

`DEV_GALLERY` akzeptiert **genau `1`**. `DEV_GALLERY=0` lässt sie zu — wer `0`
schreibt, meint aus, und jede nichtleere Zeichenkette zu akzeptieren täte das
Gegenteil. `compose.yaml` setzt die Variable nie; das ausgelieferte Image wird
ohne sie gebaut.

Sie ist **keine Sicherheitsgrenze**: wer auf dem Host Umgebungsvariablen setzen
kann, besitzt den Container ohnehin.

### Die 500 ansehen — `DEV_ERROR_DRILL`

Die Fehlerseite lässt sich nicht aufrufen. Sie erscheint nur, wenn etwas wirft,
und nichts auf dieser Site wirft von selbst. `app/[lang]/error-drill/[mode]` tut
es auf Befehl, hinter demselben Riegel wie die Galerie:

```bash
cd web && npm run build && DEV_ERROR_DRILL=1 npx next start -p 3112
```

**Zwei Modi, weil es zwei Formen des Scheiterns gibt** — und der Unterschied ist
der Fund aus H13, nicht eine Bequemlichkeit:

| Adresse | Status | was man sieht |
|---|---|---|
| `/error-drill/render` | **500** | Nexts `__next_error__`-Dokument, die gestaltete 500 erst nach der Hydration (bis 16.3.8: 21 Zeichen Klartext). Der Wurf kam vor dem ersten Byte |
| `/error-drill/stream` | **200** | die gestaltete 500, in der echten Chrome. Die Form, die jede echte Seite hat |
| `/error-drill/closed` | 404 | der gebackene Ersatzmodus, der nie wirft |
| `/drill/root` | **500** | ein Root-Layout wirft. `app/global-error.tsx` ersetzt das ganze Dokument: die 500 **ohne** Chrome, Palette aus `ts.theme` (H13b) |
| `/drill/closed` | 404 | wie oben, der gebackene Modus |

`/drill/root` liegt **außerhalb** von `app/[lang]/`, weil `error.tsx` das Layout
neben sich nicht umschließt — ein Wurf im echten Root-Layout stünde vor jeder
Seite. `app/drill/[mode]/layout.tsx` ist deshalb ein zweites Root-Layout, und
`drill` steht in `RESERVED`, sonst schreibt der Proxy es auf `/en/drill/...` um.
Beim Wurf schreibt `onRequestError` dieselbe ERROR-Zeile wie bei den anderen
Modi, mit `digest`, `request_id` und `trace_id` — gemessen am Produktionsbuild.

**Das Drill-Layout importiert nichts, was CSS erzeugt — auch nicht
`app/fonts.ts`.** Mit dem `next/font`-Import darin landete `layout.css` auf
`/about` vor `about.css` und `case.css`, und fünfzehn Breiten-Sweeps wurden rot.
Die Seite wird nie gezeichnet, sie braucht keine Schrift.

Die zweite Zeile ist der Normalfall: unter Cache Components liest jede echte
Seite ihre Daten in einem Suspense-Loch, die Hülle ist dann längst raus, und der
Status lässt sich nicht mehr ändern. **Ein Renderfehler dieser Site antwortet
200.** ADR 0078.

`DEV_ERROR_DRILL` akzeptiert **genau `1`**, aus demselben Grund wie
`DEV_GALLERY`: wer `0` schreibt, meint aus. `compose.yaml` setzt die Variable
nie. Sie ist **keine Sicherheitsgrenze** — wer auf dem Host Umgebungsvariablen
setzen kann, besitzt den Container ohnehin.

**Der Routen-Cache überdauert das Flag — in beide Richtungen.** Gemessen in
H13a, und es ist die Falle dieser Übung:

- Eine Antwort, die bei **offenem** Tor gerendert wurde, wird weiter
  ausgeliefert, nachdem die Variable weg ist (`x-nextjs-stale-time: 300`).
- Eine 404, die bei **geschlossenem** Tor entstand, wird weiter ausgeliefert,
  nachdem das Tor auf ist — während der Render im Hintergrund trotzdem wirft
  und eine ERROR-Zeile schreibt.

Deshalb gilt für die Abnahme: **den Container austauschen, nicht die Variable
wegnehmen.** Und die erste Messung nach dem Setzen des Flags zählt nur auf einem
Container, der die Adresse vorher nie beantwortet hat. Lokal entspricht das
`rm -rf .next && npm run build`, bevor der Server mit dem Flag startet — genau
das tut das e2e-Rig bei jedem Lauf.

**Gegen `next dev` misst man hier nichts.** Der Entwicklungsserver legt sein
eigenes Overlay über jede Fehlergrenze; was dort steht, ist nicht, was ein
Besucher bekommt.

Die Logzeile dazu steht auf `stdout` und trägt `digest` — dieselbe Zahl, die auf
der Seite steht:

```bash
docker compose logs web | grep '"msg":"request failed"' | tail -1 | jq .
```

### Den Burst nachmessen

Im DOM zählen, nie in den Bytes — die RSC-Nutzlast dupliziert das Markup, und
`grep -c` zählt Zeilen:

```js
const flip = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'next state');
const wrap = document.querySelector('.st-burst');
let bursts = 0;
new MutationObserver(ms => { for (const m of ms)
  if (m.attributeName === 'data-burst' && wrap.hasAttribute('data-burst')) bursts++; })
  .observe(wrap, { attributes: true, attributeFilter: ['data-burst'] });
```

Erwartet: ein Klick → `bursts === 1`; ein zweiter nach 120 ms → immer noch `1`,
**der Zustand wechselt trotzdem**; einer nach 700 ms → `2`. Das ist die
600-ms-Sperre aus `lib/state/burst.ts`, von außen gesehen.

`prefers-reduced-motion` hat zwei Hälften und braucht zwei Belege. Die CSS-Hälfte
steht in `globals.css` am Universalselektor; die JS-Hälfte fragt `matchMedia`
selbst, weil kein Stylesheet eine rAF-Schleife anhält. Ohne einen Browser mit der
Einstellung ist die zweite so zu prüfen:

```js
const real = window.matchMedia;
window.matchMedia = q => q.includes('prefers-reduced-motion')
  ? { matches: true, media: q, addEventListener(){}, removeEventListener(){} }
  : real.call(window, q);
// klicken — das Wort darf keine einzige Zwischenstufe zeigen
window.matchMedia = real;
```

### Eine Falle, die diese Abnahme gefunden hat

**`self.__next_f` und die React-Fiber-Schlüssel sind aus einer Browser-Erweiterung
heraus nicht sichtbar.** Inhaltsskripte laufen in einer isolierten Welt; was
Seitenskripte an `window` hängen, fehlt dort. Beide meldeten `0`, während die
Seite einwandfrei hydrierte. **Der Beleg für Hydration ist das DOM** — eine Uhr,
die tickt, ein Klick, der etwas ändert —, nicht eine Fensterproperty.

---

## Der Dev-Modus und die Adresse

**`next dev` hat vier Phasen lang nicht hydriert, und die Ursache war
`127.0.0.1`.** Gefunden am 30.08.2026, Issue #235.

### Das Symptom, und warum es niemand einordnen konnte

Unter `next dev` stand die Uhr auf `--:--:--`, der Theme-Umschalter tat nichts,
und **die Browser-Konsole war leer**. Dieselben Commits als Produktionsbild
hydrierten einwandfrei. Reproduziert außerhalb des Containers, aus einem frisch
ausgepackten Baum, und mit einem eigenen Root-Layout ohne Sprache — es lag an
nichts davon.

### Die Ursache

Next blockiert in Development den Zugriff auf `/_next/*` von fremden Origins.
Die Voreinstellung erlaubt `['**.localhost', 'localhost', <der -H-Hostname>]`.

**`127.0.0.1` ist in keiner dieser drei.** Es ist für einen Zeichenkettenvergleich
nicht `localhost`, und `Dockerfile.dev` startet mit `-H 0.0.0.0`. Gleichzeitig
veröffentlicht `compose.dev.yaml` den Port auf `127.0.0.1` — also genau die
Adresse, die man tippt.

**Blockiert wurde nicht nur Hot Reload, sondern die JS-Chunks selbst:**

```
⚠ Blocked cross-origin request to Next.js dev resource
  /_next/static/chunks/….js from "127.0.0.1".
⚠ Blocked cross-origin request to Next.js dev resource /_next/hmr from "127.0.0.1".
```

Kein Client-Bundle, keine Hydration. Und die Meldung steht im **Server-Terminal**,
nicht in der Browser-Konsole — deshalb war dort nichts zu sehen.

### Die Lehre, die übrig bleibt

**Das Server-Terminal ist Teil der Messung.** Vier Abnahmen haben „die Konsole ist
leer" als Befund notiert und die eine Stelle nicht angesehen, an der die Antwort
stand. Wer im Dev-Modus etwas nicht funktionieren sieht, liest erst den
Server-Ausgabestrom, dann alles andere.

### Die Reparatur

`allowedDevOrigins: ["127.0.0.1"]` in `web/next.config.ts` — Loopback allein.
Eine LAN-Adresse dort gäbe die Dev-Ressourcen dieses Servers dem ganzen Netz;
wer auf einem Telefon prüfen will, trägt seine bewusst ein.

### Gegenprobe, wenn es wieder auftritt

Ein Server, zwei Adressen, kein Codeunterschied:

```bash
cd web && npx next dev -p 3101
```

```js
// im Browser, einmal über http://localhost:3101 und einmal über http://127.0.0.1:3101
const clock = [...document.querySelectorAll('*')].find(e =>
  e.children.length === 0 && /(\d{2}:\d{2}:\d{2}|--:--:--)$/.test(e.textContent.trim()));
const before = clock.textContent;
await new Promise(r => setTimeout(r, 2600));
({ origin: location.origin, before, after: clock.textContent, ticking: before !== clock.textContent })
```

Gemessen am 30.08. **vor** der Reparatur: über `localhost` `22:24:53 → 22:24:56`,
über `127.0.0.1` zweimal `--:--:--`. **Nach** der Reparatur tickt auch
`127.0.0.1` (`22:26:38 → 22:26:41`), und der Theme-Klick setzt `data-theme`.

---

## Die Fallstudie abnehmen — vier Löcher in einer statischen Schale

`/work/<slug>` ist die erste Seite, die einen Pfadparameter trägt, und die
erste, deren Inhalt aus zwei Quellen kommt: die Prosa aus
`web/content/case-studies/`, die Zahlen aus `/api/systems/{slug}`. Was daran
schiefgehen kann, geht an vier Stellen schief.

### Die Seite ist eine Schale mit vier Löchern

Alles außer vier Bereichen steht im Repository und wird vorgerendert. Die vier
warten auf die API: Brotkrume, Hero-Eyebrow, Spec-Rail, Kachelreihe. Jeder
Fallback ist **dasselbe Bauteil im Ruhezustand** — nie ein Spinner, nie eine
Lücke.

**Das heißt: eine gestreamte Seite trägt kurzzeitig beides.** React liefert die
Ersetzung in einem `<div hidden>` nach und tauscht sie per Skript. Zwischen
diesen zwei Ereignissen stehen wirklich zwei Brotkrumen im Dokument. Wer mit
`curl` misst, sieht deshalb **den Fallback zuerst** und die echte Antwort weiter
unten im selben Body:

```sh
curl -s http://127.0.0.1:3100/work/timseil-dev | grep -o '<p class="cs-crumb".*</p>'
#   <p class="cs-crumb"><a href="/work">WORK</a> / <span class="here">timseil-dev</span></p>
#   <p class="cs-crumb"><a href="/work">WORK</a> / <span class="here">02 timseil.dev</span></p>
```

**Zwei Treffer sind richtig, einer wäre der Fund.** Bleibt nach der Hydration
einer stehen, ist das die Form von #256 — eine zweite Kopie eines Bauteils, die
in der Seite liegt. `e2e/case-study.spec.ts` sichert genau das zu, und die
Zusicherung ist zugleich das Warten darauf.

### Der Leerzustand ist der Normalfall, nicht der Ausnahmefall

`api/internal/seed/seed.sql` schreibt **keine Messwerte**. Gegen eine frisch
gesäte Datenbank steht `timseil.dev` auf `live` und zeigt trotzdem in allen fünf
Kacheln `— NO DATA`, mit der Amber-Notiz darunter. Wer eine gefüllte Seite sehen
will, braucht eine Sonde oder einen Deploy, nicht einen anderen Seed.

Die Abdeckungszeile unter der Uptime zählt gegen `days[]` und ist die Gegenprobe
zum `curl`:

```sh
curl -s http://127.0.0.1:8080/api/systems/timseil-dev \
  | jq '{window, measured: ([.days[]|select(.state!="nodata")]|length)}'
# { "window": 91, "measured": 0 }   →  Seite: "0 of 91 days measured"
```

**Antwortet die API gar nicht, trägt die Kachel kein Fenster** — sie heißt dann
`UPTIME` statt `UPTIME · 91 D` und hat keine zweite Zeile. 91 ist der
Vorgabewert des Contracts; ihn dort zu drucken wäre eine Zahl, die niemand
gesagt hat.

### Den Produktionsbuild gegen eine echte API fahren

`make e2e` baut und startet selbst, **ohne** `API_INTERNAL_URL` — der Lauf misst
also die leere Seite. Für den gefüllten Fall von Hand:

```sh
docker compose -f compose.dev.yaml up -d db migrate seed api
cd web && npm run build
API_INTERNAL_URL=http://127.0.0.1:8080 npm run start -- --port 3100
```

**Die Falle:** `reuseExistingServer` im Playwright-Rig ist lokal an. Läuft dieser
Server noch, misst `make e2e` gegen ihn — also gegen eine API — und Tests, die
fünf Gedankenstriche behaupten, gehen rot. Deshalb sichert
`e2e/case-study.spec.ts` **Regeln** zu und keine Daten: eine Kachel ist genau
dann gestrichelt, wenn sie keine Zahl trägt. Der erste Entwurf tat es anders und
war ein Test über das Terminal des Entwicklers.

### Was die vier Löcher kosten — gemessen

Vier `<Suspense>`-Grenzen sind **eine** Anfrage: `systemCached` ist eine
`use cache`-Funktion mit dem Slug als Schlüssel, die späteren Aufrufer lesen die
Füllung des ersten. Dasselbe teilen sich Fußzeile und Menüstreifen seit G4.

Ohne die Grenzen baut die Seite nicht. Gemessen beim ersten Versuch:

```
Error: Route "/[lang]/work/[slug]": Next.js encountered URL data `usePathname()`
in a Client Component outside of <Suspense>.        (5×)
Error: Route "/[lang]/work/[slug]": Next.js encountered uncached or runtime data
during prerendering.
```

Zwei Ursachen, eine Reparatur je: `generateStaticParams` für den Slug — sonst
baut Next eine Schale für das Segment `[slug]` selbst, und der Kopf hat keinen
Pfad zu lesen — und die vier Grenzen um alles, was `connection()` erreicht.

---

## Den Blattvergleich und den Durchzug fahren

Zwei Playwright-Projekte, die ihre Breite selbst setzen und deshalb **einmal**
laufen statt siebenmal:

```sh
make e2e E2E_ARGS="--project=sheet"   # die Seite gegen das, was das Blatt zeichnet
make e2e E2E_ARGS="--project=sweep"   # die Seite gegen die Arithmetik ihres Rasters
```

### Wenn der Vergleich rot ist

Die Fehlermeldung trägt **die Blattzeile im Text**:

```
Error: docs/design/Case Study Template - timseil.dev.dc.html:113
       says `grid-template-columns: 16px 1fr`
Expected: "16px"   Received: "26px"
```

Das ist die ganze Diagnose. Aufschlagen, nachlesen, und dann eins von beiden:

1. **Die Seite ist falsch** → CSS reparieren. Der Regelfall.
2. **Wir weichen bewusst ab** → einen `diverges`-Block in
   `tools/gen-sheet-oracle.mjs` eintragen, mit einer `class`, die in
   `DIVERGENCE` **einen niedergeschriebenen Grund hat**. Ohne den hält der
   Generator an — sonst wird „weicht ab" der stille Ausweg aus jedem Fund.

Danach `make gen`, sonst meldet `make check-contract` Drift.

### Wenn der Durchzug rot ist

Zwei verschiedene Meldungen, zwei verschiedene Fehler:

- **`toEqual([1080, 900, 720, 560])` mit einer fünften Zahl** → irgendwo steht
  eine Media Query, die kein Schalter sein darf. Die Zahl ist die Breite, an der
  sie feuert.
- **`across 720` mit einem Schlüssel zu viel oder zu wenig** → ein Bauteil hat
  angefangen oder aufgehört, an diesem Schalter teilzunehmen. `SWITCH_MOVES` in
  `layout.sweep.spec.ts` sagt, was dort erwartet wird.

**Der Fingerabdruck sagt, wo sich etwas ändert, nicht was.** Das ist gemessen,
nicht vermutet: `.rail` überall auf `position: static` zu setzen — die
Sticky-Rail also ganz zu löschen — ließ die Kantenliste unberührt, weil vier
andere Bauteile bei 1080 weiter schalten. Dagegen steht die zweite Tabelle, und
für die **Werte** an einem Schalter ist `case-study.spec.ts` zuständig.

### Warum kein Screenshot und kein `make design` im Lauf

Die Blätter laden React von unpkg und ihre Schnitte von Google Fonts. Eine
schwarze Seite heißt: kein Netz — und das wäre dann ein roter Lauf aus einem
Grund, der nicht unserer ist. Der Vergleich liest deshalb die **Quelle** der
Artboards, die zu 100 % inline gestylt ist. ADR 0053.

`make design` bleibt, wofür es gebaut ist: damit ein Mensch das Blatt danebenlegt.

### Die 404 hat drei Kanten, und die 900 ist das Chrome

`notfound.sweep.spec.ts` erwartet **`[1080, 900, 720]`**, wie jede andere Seite.
Die 900 trägt `["button", "chromeHead", "nav"]` und fehlte hier bis H13c, weil
die Seite ohne Kopf und Fußzeile gerendert wurde (ADR 0073, Nachtrag).

Wirft die 404 im Browser **React-Fehler 418**, liest ein Blatt des Chromes
`usePathname()` direkt. Die Seite ist unter `/_not-found` vorgerendert, der
Browser kennt nur die getippte Adresse. Chrome-Blätter fragen `useChromePath()`.

Der 720er trägt **sieben** Bauteile: Displaystufe, `REPLAY GLITCH`, die
gestapelten Rückwege, die einspaltige Routenliste und drei seitenlokale
Typstufen. `SWITCH_MOVES` in der Datei zählt sie auf.

### Wenn ein `tracks`-Fingerabdruck Kanten meldet, die niemand gezeichnet hat

Zuerst nach `auto-fit` und `auto-fill` in der Regel dahinter sehen. H10b hat
genau das auf der Routenliste der 404 gefunden:

```
1060 · 860 · 660 · 424     repeat(auto-fit, minmax(180px, 1fr))
```

`auto-fit` fließt nicht, es springt — an jeder Breite, an der eine weitere Spur
nicht mehr passt. Die letzte Zahl ist **424 und nicht 460**, weil die
Inhaltsspalte unter 560 aufhört `min(1160, vw − 80)` zu sein und `vw − 44` wird;
die Formel wechselt also unter der Regel. Deshalb ist das eine Messung und keine
Rechnung.

Die Reparatur ist die Spaltenzahl auf den Kanten, die die Seite ohnehin hat, nicht
eine Sonde weniger im Fingerabdruck. Die Inhaltsspalte darf fehlen, weil ihr Wert
**stetig** ist; ein diskreter Wert, der an nicht erklärten Stellen springt, ist
der Fund und nicht das Messgerät.

### Nachmessen, was `auto-fit` getan hat

Ohne den alten Stand auszuchecken: die Regel zur Laufzeit überschreiben und
`edges()` darüberlaufen lassen.

```ts
await page.goto(NOT_FOUND);
await page.addStyleTag({
  content: ".nf-routes-list{grid-template-columns:repeat(auto-fit,minmax(180px,1fr))!important}",
});
console.log(await edges(page, [{ key: "routes", kind: "tracks", selector: ".nf-routes-list" }]));
```

`!important` schlägt auch die Media Queries aus `layout.css`, der Lauf sieht also
das reine `auto-fit`-Verhalten über alle Breiten. Die Datei kommt nach dem Lauf
wieder weg — sie ist ein Messgerät, kein Test.

### Das Orakel von Hand ansehen

```sh
jq -r '.entries[] | "\(.width)  \(.id)  \(.says)  → \(.expect)\(if .diverges then "  [" + .diverges.class + "]" else "" end)"' \
  web/e2e/oracle/case-study.gen.json
```

Die Datei ist zugleich **die vollständige Liste dessen, wo wir vom Blatt
abweichen und warum**. Wächst die Zahl der `diverges`-Einträge schneller als die
der Messungen, misst der Vergleich nicht mehr die Seite, sondern unsere
Ausreden.
