# Runbook — GitHub: Branch Protection und wenn `main` zu ist

**Leser:** ich, an dem Tag, an dem `main` nichts mehr annimmt.

Alles hier ist in `tools/github-setup.sh` kodiert. Das Skript ist idempotent
und die einzige Quelle: **eine Änderung ist ein Commit, kein Klick.** Wer in
der Oberfläche etwas verstellt, hat es beim nächsten Lauf des Skripts wieder
verloren — und das ist Absicht.

## Was auf `main` gilt

| Regel | Wert |
|---|---|
| Pull Request nötig | ja, `required_approving_review_count: 0` |
| Erforderliche Checks | neun, siehe unten |
| `strict` | `false` — kein Rebase-Zwang bei jedem Merge |
| Lineare Historie | erzwungen |
| Force-Push, Löschen | verboten |
| `enforce_admins` | **`true` — die Regeln gelten auch für mich** |

Die neun Kontexte:

```
check · db · e2e · images · scan
codeql (go) · codeql (javascript-typescript) · CodeQL · title
```

Sieben kommen aus `.github/workflows/ci.yml`, einer — `title` — aus
`.github/workflows/pr-title.yml`. Der neunte, `CodeQL` mit großem Q, kommt vom
Code-Scanning-Dienst und wird rot, wenn ein PR **neue Alerts** einbringt. Ohne
ihn gälte „Findings ≥ HIGH blockieren" für jeden Scanner außer diesem einen.

**`e2e` und `title` sind in der H9c-Triage dazugekommen, und keiner der beiden
war je abgelehnt.** Die Liste wurde zuletzt in #130 angefasst; `e2e` kam mit
#269, `title` mit #345, und keiner stand hier oder im Skript. Ihre Abwesenheit
war also eine Auslassung — anders als bei `quickstart` und `deploy` unten, die
beide mit Grund draußen stehen.

`title` hatte schon etwas gekostet: #338 wurde ohne Conventional-Commit-Typ
gemergt, der Squash machte den Titel zum Commit auf `main`, `release.sh` fand
keinen Typ, und `v0.32.0` wurde nie geschnitten. Der Workflow, der das fängt,
existiert seit #345 — bis zu dieser Zeile war er eine Anzeige.

`e2e` ist der einzige Job, der die Seite baut und **bedient**: 2091
Zusicherungen über sieben Breiten. Er lief ohnehin auf jedem PR; ihn abzuwarten
war eine Frage des Erinnerns. Der Preis war, dass ein Merge frühestens nach
16–18 Minuten möglich war.

Seit dem 27.12.2026 teilen sich vier Läufer die Suite, `e2e (1/4)` bis
`e2e (4/4)`. `e2e` selbst ist nur noch der Sammeljob, der rot wird, sobald einer
der vier nicht grün ist. **Gefordert wird nur `e2e`:** Ändert sich die Zahl der
Läufer, bleibt der Name, und die Branch-Protection muss nichts davon wissen.

**Die Namen sind die Namen der Check-Runs, erfragt statt abgeleitet:**

```bash
gh api repos/G1NG4R/timseil-dev/commits/<sha>/check-runs --jq '.check_runs[].name'
```

Ein Job in einem zweiten Workflow heißt hier trotzdem nur wie sein Job:
`title`, nicht `pr-title / title` — egal, was die Weboberfläche danebenschreibt.

**`quickstart` steht bewusst nicht in der Liste.** Der Job läuft nicht auf
Pull Requests; ihn zu fordern hieße, einen Kontext zu fordern, der dort nie
berichtet — und das sperrt `main` dauerhaft.

## `main` nimmt nichts mehr an

Der übliche Grund: ein geforderter Kontext berichtet nicht mehr. Etwa weil ein
Job umbenannt wurde, weil die Matrix eine Sprache verloren hat, oder weil Code
Scanning abgeschaltet wurde.

Erkennbar daran, dass der PR *Expected — Waiting for status to be reported*
zeigt, statt rot zu sein.

**Der Weg zurück, in dieser Reihenfolge:**

1. Nachsehen, welcher Kontext fehlt:

   ```bash
   gh pr checks <N>
   gh api repos/G1NG4R/timseil-dev/branches/main/protection \
     --jq '.required_status_checks.contexts'
   ```

2. Die Sperre für Admins kurz lösen — **nur so lange, wie die Reparatur
   dauert:**

   ```bash
   gh api -X DELETE repos/G1NG4R/timseil-dev/branches/main/protection/enforce_admins
   ```

3. Die Ursache beheben. Ist ein Job umbenannt worden, wandert der neue Name in
   `tools/github-setup.sh` — nicht in die Oberfläche.

4. Wieder scharfstellen:

   ```bash
   gh api -X POST repos/G1NG4R/timseil-dev/branches/main/protection/enforce_admins
   tools/github-setup.sh
   ```

Schritt 2 ist der einzige Handgriff in diesem Repo, der eine Sicherheitsregel
absichtlich aufhebt. Er gehört in denselben Tag zurückgenommen, an dem er
gemacht wurde.

## Was geprüft ist und was nicht

**Geprüft, am 21.08.2026:** ein PR mit rotem `check` wird abgewiesen. PR #132
trug absichtlich einen Marker ohne Issue-Referenz, `check` wurde rot, und
`gh pr merge` antwortete:

```
X Pull request #132 is not mergeable: the base branch policy prohibits the merge.
```

Der PR ist danach geschlossen worden; er sollte nie gemergt werden.

**Nicht geprüft:** ob `gh pr merge --admin` die Sperre umgeht. `enforce_admins`
steht auf `true`, also sollte es das nicht — aber die Probe hätte bedeutet, die
absichtlich kaputte Datei auf `main` zu riskieren, falls die Annahme falsch ist.
Der Satz, auf den es ankam, war schon bewiesen.

Wer das doch wissen will, prüft es an einem Wegwerf-Repository mit derselben
Konfiguration, nicht an diesem.

## Einen Kontext hinzufügen oder entfernen

`tools/github-setup.sh`, Block `required_status_checks`. Danach das Skript
laufen lassen. Zwei Bedingungen, beide schon einmal teuer gewesen:

- **Der Kontext muss auf einem Pull Request erscheinen.** Ein Job mit
  `if: github.event_name != 'pull_request'` erscheint dort nie.
- **Der Name muss exakt stimmen**, inklusive Matrix-Suffix:
  `codeql (go)`, nicht `codeql`.

## Was das Skript sonst noch setzt

Squash-only, PR-Titel wird das Commit-Subject, Branch wird beim Merge gelöscht.
Deshalb gilt beim Mergen: **ohne `--subject` und ohne `--body`.** Sonst fehlt
das `(#N)` im Verlauf — passiert bei #16, nachzulesen in CLAUDE.md.

---

## Die Secrets, die der `deploy`-Job braucht

**Nicht in `tools/github-setup.sh`, und das ist Absicht.** Das Skript setzt
Einstellungen; ein Secret, das es setzen könnte, müsste es zuerst irgendwo
lesen — und dann läge der Wert an einer dritten Stelle. Diese sechs werden von
Hand gesetzt, einmal, und hier steht wo sie herkommen.

```bash
gh secret set VPS_SSH_HOST        # die Adresse des VPS
gh secret set VPS_SSH_PORT        # der SSH-Port — NICHT 22 auf diesem Host
gh secret set VPS_SSH_USER        # ci-deploy
gh secret set VPS_SSH_KEY   < ~/.ssh/ci-deploy      # der PRIVATE Schlüssel
gh secret set VPS_KNOWN_HOSTS                        # siehe unten
gh secret set DOKPLOY_API_KEY     # Dokploy → Settings → API/CLI
gh secret set DOKPLOY_COMPOSE_ID  # steht in der URL der Compose-App
gh secret set INTERNAL_DEPLOY_TOKEN   # KOPIERT aus Dokploy, nicht neu erzeugt
```

**Der Port ist kein Geheimnis und liegt trotzdem hier.** Dieses Repository ist
öffentlich; die Zahl in `ci.yml` zu schreiben gäbe das bisschen aus der Hand,
das ein Port abseits von 22 überhaupt einbringt. Einen Vorgabewert hat er
absichtlich nicht — ein stilles Zurückfallen auf 22 würde ein fehlendes Secret
in eine Zeitüberschreitung verwandeln statt in einen Satz, der das fehlende
Secret nennt.

Den Host-Key holst du dir so — **mit `-p`**, und du **prüfst den Fingerabdruck
gegen den, den dein eigener `known_hosts` schon kennt**, sonst pinnst du, was
gerade geantwortet hat:

```bash
ssh-keyscan -p <port> -t ed25519 <host> | tee /tmp/hk
ssh-keygen -lf /tmp/hk                    # gegen ssh-keygen -F '[<host>]:<port>' vergleichen
gh secret set VPS_KNOWN_HOSTS < /tmp/hk
```

Auf einem Port abseits von 22 schreibt `ssh-keyscan` den Eintrag als
`[host]:port`. Genau diese Form braucht der Job auch, weil er mit `-p`
verbindet — ein Eintrag ohne Klammern passt dann auf nichts und der Deploy
scheitert an `Host key verification failed`.

### Wo dieselben Werte sonst noch liegen

Ein Wert an zwei Stellen ist ein Wert, den man bei der Rotation an einer Stelle
vergisst. Deshalb steht das hier als Tabelle und nicht als Nebensatz:

| Wert | GitHub | Dokploy | VPS |
|---|---|---|---|
| `INTERNAL_DEPLOY_TOKEN` | Secret | Env-Variable | — |
| `INTERNAL_PROBE_TOKEN` | Secret | Env-Variable | — |
| `DOKPLOY_API_KEY` | Secret | Settings → API/CLI | — |
| `VPS_SSH_KEY` | Secret (privat) | — | `authorized_keys` (öffentlich) |
| `VPS_SSH_PORT` | Secret | — | `/etc/ssh/sshd_config` |

**Rotation `INTERNAL_DEPLOY_TOKEN`:** neuen Wert erzeugen → in Dokploy
eintragen → deployen → **erst dann** das GitHub-Secret setzen. In der
umgekehrten Reihenfolge meldet der nächste Deploy eine `401` und die Dauer geht
verloren, obwohl der Deploy geglückt ist.

**Rotation `INTERNAL_PROBE_TOKEN`:** dieselbe Reihenfolge und derselbe Grund.
Andersherum meldet die Sonde eine `401`, und weil eine `401` ausdrücklich **kein**
Ausfall ist (ADR 0038 §D4), schreibt sie dann gar nichts: der Lauf wird rot, das
Raster bekommt eine Lücke, und es steht keine erfundene rote Zelle darin.

**Rotation `VPS_SSH_KEY`:** neues Paar erzeugen → den neuen öffentlichen
Schlüssel **zusätzlich** in `authorized_keys` (mit derselben
`command=…,permitopen=…`-Zeile aus `docs/runbooks/dokploy.md` 3.4) → GitHub-Secret
setzen → einen Deploy abwarten → alten Eintrag entfernen. Nie andersherum: der
Deploy-Job ist dann der Erste, der es merkt, und er merkt es an einer roten
Produktion.

### Was der Job damit darf

`contents: read` und `actions: read`, sonst nichts — kein `packages`, kein
`id-token`, kein `attestations`. Der `deploy`-Job kann kein Image pushen und
keines signieren; `publish` kann beides und kann nicht deployen. Der
SSH-Schlüssel kann einen Tunnel auf einen Port öffnen und kein Kommando
ausführen.

### Scharfschalten

Der Job läuft erst, wenn **alle acht Secrets stehen** und die fünf API-Angaben
in `tools/deploy.sh` am laufenden Panel nachgemessen sind (ADR 0033 §8). Dann:

```bash
gh variable set DEPLOY_ENABLED --body true
gh variable list
```

Zurücknehmen geht genauso — `--body false`. Solange die Variable fehlt oder
etwas anderes als `true` enthält, zeigt Actions den Job **grau/übersprungen**.
Das ist die richtige Anzeige: nicht grün, denn es wurde nichts deployt, und
nicht rot, denn es ist nichts kaputt.

### `deploy` steht nicht in den Required Contexts

Aus demselben Grund wie `publish` und `quickstart`: er läuft nicht auf Pull
Requests. Ein geforderter Kontext, der nie meldet, sperrt `main` dauerhaft —
und dann gilt der Abschnitt „`main` nimmt nichts mehr an" weiter oben.

---

## Der `probe`-Workflow — ein Secret, eine Einstellung, eine Falle

Seit F4 misst `.github/workflows/probe.yml` alle fünf Minuten, ob der Host
antwortet, und schreibt Zustandswechsel auf den Datenbranch `ops-data`. Die
Begründung für Datei, Branch und Rechte steht in ADR 0038; hier steht, was auf
GitHub dafür gesetzt sein muss.

**Das Secret**, und es muss **vor** dem Merge stehen — sobald die Datei auf
`main` liegt, läuft die Sonde, und ohne Token läuft sie rot:

```bash
gh secret set INTERNAL_PROBE_TOKEN   # KOPIERT aus Dokploy, nicht neu erzeugt
```

Über die Oberfläche, wenn dir der Wert nicht in der Zwischenablage liegt:

1. `https://github.com/G1NG4R/timseil-dev` öffnen
2. Reiter **Settings**
3. linke Spalte **Secrets and variables** → **Actions**
4. Reiter **Secrets**, Knopf **New repository secret**
5. **Name:** `INTERNAL_PROBE_TOKEN`
6. **Secret:** derselbe Wert, der in Dokploy in der Umgebung des `api`-Dienstes steht
7. **Add secret**

**Die Einstellung ist der Alarm.** F4 verschickt keine Mail selbst; der Lauf, der
den Host zum ersten Mal nicht erreicht, endet rot, und GitHub schickt die
Benachrichtigung. Damit sie ankommt:

1. `https://github.com/settings/notifications` öffnen
2. Abschnitt **Actions**
3. **Email** angehakt
4. **Send notifications for: Failed workflows only**

**Was der Job darf:** `contents: read` global, `contents: write` **nur** im
Sonden-Job — der einzige Job in diesem Repository, der schreiben darf. Direkte
Commits auf `main` bleiben durch die Branch Protection gesperrt; das ist die
Grenze, die diesen Token einhegt, nicht sein Scope.

**Die Falle: GitHub schaltet geplante Workflows nach 60 Tagen ohne
Repository-Aktivität ab.** Leise, ohne Mail. Das Raster hört dann einfach auf,
sich zu füllen, und nichts sagt es — wieder anschalten unter **Actions → probe →
Enable workflow**. Ab F10 fängt der Dead Man's Switch diesen Fall; bis dahin ist
er ein Absatz in einem Runbook, und das ist ausdrücklich zu wenig.

---

## Die Aufbewahrung in GHCR — ein Schalter, vielleicht ein Token

Seit E4b räumt der `retention`-Job in `ci.yml` montags die Registry auf: die
letzten zehn Builds je Paket bleiben, der Rest geht, und der Build, den
Produktion fährt, bleibt in jedem Fall. Die Regel selbst und ihre Begründung
stehen in `docs/runbooks/dokploy.md` 3.5; hier steht nur, was auf GitHub dafür
gesetzt sein muss.

### Erst zusehen, dann scharf schalten

Der Job hat zwei Schritte. Der erste — `make prune-registry` — druckt den Plan
und löscht nichts; er braucht kein Geheimnis und läuft ab sofort jede Woche. Der
zweite läuft nur mit:

```bash
gh variable set GHCR_PRUNE_ENABLED --body true
```

**Vorher zwei Wochen zusehen.** Der Plan muss Woche für Woche derselbe sein.
Bewegt er sich in einer Woche, in der nichts gemerged wurde, ist die Regel
falsch — und das ist der einzige Zeitpunkt, an dem man das noch feststellen
kann, bevor etwas fehlt. Zurücknehmen geht wie beim Deploy, `--body false`.

### Das Token, und warum hier eine Frage offen steht

Gelöscht wird über die Packages-API; die Registry-API kann es nicht. Der Job
trägt `packages: write` und greift auf `secrets.GHCR_PRUNE_TOKEN` zurück, sonst
auf das Token des Laufs.

**Ob das Lauf-Token reicht, ist nicht gemessen.** Die beiden Pakete liegen in
einem **Nutzer**-Namensraum, nicht in dem einer Organisation, und dafür sind die
Regeln andere als für den Push. Der Beleg dagegen ist klein, aber deutlich: ein
gewöhnlich angemeldetes `gh` kann die Versionen dieser Pakete nicht einmal
lesen — `403, You need at least read:packages scope`.

Reicht es nicht, sagt `tools/prune-registry.sh` das im Fehlertext, und der Weg
ist ein Token mit `read:packages` und `delete:packages` als
`GHCR_PRUNE_TOKEN`. Es gehört dann in dieselbe Rotation wie die acht Werte
oben — mit einer Lebensdauer, nicht ohne.

**Die erste scharfe Löschung von Hand.** Weil es ein Skript ist und kein
Workflow-Baustein, geht das:

```bash
GHCR_TOKEN=… make prune-registry-apply
```

Danach die Abnahme, die als einzige zählt: `make verify-supply-chain` für
**jeden** behaltenen Build. Signatur, SBOM-Attestierung, Provenance und der
Gegentest mit der falschen Identität müssen alle weiter durchlaufen. Die
Bündel sind ungetaggt und hängen nur am Index — wenn eine Aufräumregel etwas
kaputtmacht, dann genau das, und nur dieser Befehl merkt es.
