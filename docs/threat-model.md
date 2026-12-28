# Threat Model

**Leser:** ich beim Härten — und wer wissen will, wogegen diese Seite sich wehrt.

Schlankes STRIDE über die Container aus Kapitel 11.1 des Bauplans. Vorlage ist das
[Container-Diagramm](architecture/c4-container.md); was dort steht, wiederhole ich
hier nicht. `migrate` und `seed` sind dasselbe Image wie `api` und stehen dort mit,
die Exporter bei `prometheus`. Dieses Blatt entsteht **vor** L3, damit es die Härtung
steuert, statt sie nachzuerzählen (Kapitel 11.5).

## Wie man die Tabellen liest

- **Art:** S Spoofing · T Tampering · R Repudiation · I Information Disclosure ·
  D Denial of Service · E Elevation of Privilege.
- **Maßnahme:** was gelten muss, formuliert so, dass man es prüfen kann.
- **Adressat:** die Phase, die die Maßnahme prüft und abnimmt. Die Spalte sagt
  **nicht**, ob es die Maßnahme schon gibt. Der Ist-Stand einer Sicherheitsfrage steht
  in keinem öffentlichen Dokument dieses Repositorys.
- **Vorschlag A…:** eine Bedrohung, die ich nicht weiter behandeln würde. Die
  Begründung steht unten; angenommen ist sie erst mit einem Datum in der letzten Spalte.

## Was zu schützen ist

| Gut | Warum |
|---|---|
| Kontaktnachrichten | die einzigen Personendaten, die ein Besucher hier eingibt |
| Laufzeit-Geheimnisse | wer sie hat, ist die Anwendung |
| Der Weg nach Produktion | ein Commit auf `main` wird zu laufendem Code |
| Die Messwerte | die Seite behauptet nichts ohne Beleg; ein gefälschter Beleg trifft ihren Kern |
| Domain und Mail-Reputation | daran hängen Adresse, Zertifikat und Zustellung |
| Verfügbarkeit | sie wird öffentlich gezählt |

Angreifer, von denen dieses Blatt ausgeht: automatische Scanner, jemand mit Zeit und
ohne Zugang, eine übernommene Abhängigkeit, ein übernommener Nachbar auf demselben
Host. Nicht betrachtet sind der Hoster selbst und staatliche Stellen.

## proxy

| Nr | Art | Bedrohung | Maßnahme | Adressat |
|---|---|---|---|---|
| T1 | S | Ein Client fälscht `X-Forwarded-For` und bekommt damit ein fremdes Limit oder eine fremde Identität im Log | Weitergeleitete Adressen gelten nur von benannten Vorgängern; ein gefälschter Kopf ändert von außen nichts | L5 |
| T2 | T | Jemand ändert die Konfiguration, aus der der Proxy seine Routen liest | Schreiben darf nur, wer den Host verwaltet; die Abnahme ist ein wiederholbarer Befehl | L3 |
| T3 | I | Eine interne Oberfläche wird versehentlich zu einer öffentlichen Route | Von außen antwortet nur, was die Regel in `CLAUDE.md` nennt; Prüfung von außen, nicht aus der Konfiguration | L3 |
| T4 | I | Verbindung wird mitgelesen oder herabgestuft | HTTPS erzwungen, HSTS, geprüfte TLS-Konfiguration | L4 |
| T5 | D | Ein einzelner Client bindet die ganze Kapazität | Anfragelimit je Client am Proxy, vor der Anwendung | L5 |
| T6 | D | Verteilter Angriff, der die Leitung füllt | — | Vorschlag A1 |

## web

| Nr | Art | Bedrohung | Maßnahme | Adressat |
|---|---|---|---|---|
| T7 | T | Eingeschleustes Skript läuft im Browser eines Besuchers | CSP mit Nonce, ohne `unsafe-inline` für Skripte | L4 |
| T8 | S | Die Seite wird in einem fremden Rahmen gezeigt und bedient | `frame-ancestors 'none'` | L4 |
| T9 | E | Terminal-Eingabe wird ausgeführt | Befehlsregister ohne `eval`, Ausgabe als Text; eine HTML-Eingabe erscheint als Text | L4 |
| T10 | I | Ein Geheimnis gelangt in das Bundle | Nichts Geheimes hinter `NEXT_PUBLIC_`; die Prüfung bricht den Build | L4 |
| T11 | E | Eine Lücke im Framework gibt Code-Ausführung im Container | Non-root, schreibgeschütztes Dateisystem, keine Capabilities, kein neues Recht; der Container kennt keine Zugangsdaten der Datenbank | L4 |
| T12 | S | Der Server holt eine Adresse, die ein Besucher vorgibt (SSRF) | Keine Ziel-URL aus Eingaben, enge `remotePatterns` | L4 |

## api

| Nr | Art | Bedrohung | Maßnahme | Adressat |
|---|---|---|---|---|
| T13 | S | Ein Fremder ruft einen internen Endpoint auf und schreibt Messwerte oder Deploys | Token mit konstantzeitigem Vergleich **und** eine Regel am Proxy, die nur den einen vorgesehenen Aufrufer durchlässt; beide Hälften getestet | L3 |
| T14 | T | SQL-Injection | Nur parametrisierte Abfragen aus sqlc; die Laufzeitrolle darf kein DDL | L3 |
| T15 | T | Zeilenumbruch in einem Mail-Feld hängt fremde Header an | CR und LF werden abgelehnt, die Mail ist Plaintext, `From` ist fest | L5 |
| T16 | R | Eine Einsendung oder ein interner Aufruf lässt sich nicht nachvollziehen | Request-ID in Antwort und Log, IP nur als gepfefferter Hash | L5 |
| T17 | I | Eine Fehlerantwort verrät Interna | RFC 9457 ohne Stacktrace und ohne Datenbanktext; Details nur im Log | L4 |
| T18 | I | Eine öffentliche Antwort trägt Personendaten | Kein öffentlicher Endpoint liest die Kontakttabelle; Abnahme über alle Pfade des Contracts | L3 |
| T19 | D | Das Formular wird als Spam-Schleuder oder zum Füllen der Tabelle benutzt | Limit je Absender und insgesamt, Honeypot, Mindestzeit, Origin-Prüfung, Größenlimit | L5 |
| T20 | E | Übernommener Prozess greift auf den Host durch | Distroless, non-root, schreibgeschützt, keine Capabilities, begrenzter Speicher | L4 |
| T21 | S | Gezielter Spam von Hand, der alle Hürden wie ein Mensch nimmt | — | Vorschlag A2 |

## db

| Nr | Art | Bedrohung | Maßnahme | Adressat |
|---|---|---|---|---|
| T22 | S | Verbindung an der Anwendung vorbei | Kein veröffentlichter Port, nur das Netz dieses Projekts, `scram-sha-256`, kein `trust` | L3 |
| T23 | E | Die Anwendung ändert das Schema oder liest mehr als nötig | Rollenpaar: `timseil_migrate` für DDL, `timseil_app` nur DML, kein Superuser zur Laufzeit | L3 |
| T24 | S | Jemand errät das Passwort einer Datenbankrolle | Jede Rolle hat ein eigenes, zufällig erzeugtes Passwort; das Runbook sagt, wie man prüft, dass es unverändert ankommt | L3 |
| T25 | E | Ausbruch aus dem Container | Kein neues Recht, nur die Capabilities, die der Start nachweislich braucht | L4 |
| T26 | D | Die Datenbank geht mit dem Host verloren, samt Sicherung | Sicherung außerhalb des Hosts | L6, siehe Vorschlag A3 |

## alloy

| Nr | Art | Bedrohung | Maßnahme | Adressat |
|---|---|---|---|---|
| T27 | E | Wer den Collector übernimmt, erreicht über den Docker-Socket den Host | Kein Zugang von außen, kein neues Recht, schreibgeschütztes Dateisystem, fest gepinntes Image | L4 |
| T28 | E | Der verbleibende Socket-Zugriff selbst | — | Vorschlag A4 |
| T29 | I | Personendaten oder Geheimnisse landen in den Logs | Scrubbing vor dem Schreiben, in der Anwendung; Stichprobe über die gespeicherten Logs | L4 |

## prometheus · loki

| Nr | Art | Bedrohung | Maßnahme | Adressat |
|---|---|---|---|---|
| T30 | I | Jemand liest Logs oder Metriken | Keine `ports:`, keine Traefik-Labels; von außen und aus fremden Netzen nicht erreichbar | L3 |
| T31 | T | Jemand löscht oder fälscht Zeitreihen, und die Seite zeigt sie als Beleg | Nur die Dienste dieses Projekts können schreiben; verwaltende Schnittstellen sind für niemanden sonst nutzbar | L3 |
| T32 | D | Eine Log-Flut füllt die Platte, auf der auch Postgres liegt | Größengrenze zusätzlich zur Zeit-Retention, an beiden Enden | L5 |

## grafana

Grafana ist eine fremde Anwendung auf demselben Host. Ihr eigenes Modell führt ihr
Projekt; hier steht nur, was an unserer Grenze gilt.

| Nr | Art | Bedrohung | Maßnahme | Adressat |
|---|---|---|---|---|
| T33 | S | Anmeldung durch Fremde | Kein anonymer Zugriff, keine Selbstregistrierung, sichere Cookies | L3 |
| T34 | E | Von dort aus werden unsere Datenquellen mehr als gelesen | Die Verbindung darf nur lesen | L3 |

## Um die Container herum

Kein Container, aber dieselbe Angriffsfläche aus Kapitel 11.1.

| Nr | Art | Bedrohung | Maßnahme | Adressat |
|---|---|---|---|---|
| T35 | E | Zugriff auf die Deploy-Oberfläche: Host, Deploys und alle Geheimnisse | Kein öffentlicher Weg dorthin, nur über den Tunnel | L3 |
| T36 | I | Jemand ohne Verwaltungsrechte liest Laufzeit-Geheimnisse auf dem Host | Lesen darf sie nur, wer den Host verwaltet, und der Dienst, der sie braucht | L3 |
| T37 | S | Anmeldung am Host mit erratenen Zugangsdaten | Nur Schlüssel, kein Root-Login, Sperre nach Fehlversuchen, automatische Sicherheitsupdates | L5 |
| T38 | S | Übernahme des Hoster- oder GitHub-Kontos | Zweiter Faktor, Registrar-Lock, CAA, DNSSEC, wenn angeboten | L5 |
| T39 | T | Eine fremde Action oder ein Basis-Image wird ausgetauscht | Pins auf SHA und Digest, minimale `permissions:`, Signatur und Digest des laufenden Images geprüft | L4 |
| T40 | S | Gefälschte Mails im Namen der Domain | SPF, DKIM und eine durchsetzende DMARC-Regel | L5 |
| T41 | E | Ein übernommenes Nachbarprojekt erreicht unsere Dienste über das gemeinsame Netz | Im gemeinsamen Netz antwortet nur, was Besucher bedient | L3 |
| T42 | E | Ein Nachbarprojekt bricht auf den Host aus | — | Vorschlag A5 |

## Vorschläge zum Akzeptieren

Vorschläge, keine Entscheidungen. Die letzte Spalte füllt Tim.

| Nr | Betrifft | Begründung | Neu bewerten, wenn | Entschieden am |
|---|---|---|---|---|
| A1 | T6, verteilter Angriff | Kein CDN ist eine bewusste Entscheidung (Kapitel 3). Es bleibt der Schutz, den der Hoster im Netz mitbringt. Schaden: Ausfall, kein Datenverlust, und der Ausfall wird ehrlich gezählt | die Seite deswegen länger als einen Tag steht | offen |
| A2 | T21, Spam von Hand | Ein Captcha kostet jeden Besucher etwas und schickt Daten an Dritte. Schaden: Zeit beim Lesen | mehr als eine Handvoll Nachrichten pro Woche so ankommt | offen |
| A3 | T26, Verlust samt Sicherung | Der Löschschutz der Sicherung ist Thema von L6, nicht von L3 bis L5. Vorgeschlagen ist, die Zeile hier so stehen zu lassen und sie dort abzunehmen. Inhalte und Schema liegen in Git; an der Sicherung hängen nur Messreihen und Kontaktnachrichten | L6 abgenommen wird | offen |
| A4 | T28, Docker-Socket | Ohne ihn gibt es keine Container-Logs auf einem Host. `:ro` schützt den Socket nicht, das ist keine Sicherheitsgrenze. ADR 0039 hat es abgewogen | ein zweiter Host kommt oder Alloy Daten aus dem Browser annimmt (F11) | offen |
| A5 | T42, geteilter Host | Ein Host für mehrere Projekte ist entschieden (ADR 0008). Getrennte Hosts kosten Geld und Pflege, die eine Portfolio-Seite nicht rechtfertigt | dort ein Projekt mit fremden Nutzerdaten läuft | offen |

## Wie das Blatt aktuell bleibt

L3, L4 und L5 nehmen ihre Zeilen einzeln ab. Kommt ein Container, ein öffentlicher
Endpoint oder ein neuer Empfänger von Daten dazu, kommt hier im selben PR eine Zeile
dazu.
