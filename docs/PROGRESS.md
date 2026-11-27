# Entwicklungsprotokoll

## Schritt 1 — Projektgerüst
**Dateien:** `index.html`, `manifest.json`, `service-worker.js`, `css/style.css`, `icons/*.png`, `icons/generate_icons.py`
App-Shell mit PWA-Manifest und Offline-Caching angelegt. Icons (192/512/Apple-Touch/Favicon)
per Python/Pillow generiert, da kein Bildbearbeitungsprogramm nötig sein sollte.

## Schritt 2 — Smartphone-Oberfläche
**Dateien:** `index.html`, `css/style.css`
Alle Screens umgesetzt: Startseite, Lernbildschirm, Ergebnis, Fortschritt/Statistik,
schwierige Wörter, Verwalten. Mobile-first, Touch-Ziele ≥ 44 px, feste Bottom-Tabbar
für die Hauptbereiche.

## Schritt 3 — Datenbank
**Dateien:** `js/db.js`, `js/seed.js`
IndexedDB-Wrapper mit den Object Stores `cards`, `categories`, `settings`, `dailyRounds`.
`seed.js` befüllt die Datenbank beim allerersten Start automatisch.

## Schritt 4 — Kategorien-System
**Dateien:** `js/categories.js`
Kategorien werden aus der DB geladen (nicht hartkodiert). CRUD-Funktionen inklusive
Schutz vor dem Löschen von Kategorien, die noch Lernkarten enthalten.

## Schritt 5 — 1.000 Lernkarten
**Dateien:** `js/data/cards.js`
1.000 Einträge, verteilt wie vorgegeben: Alltag 200, Auto 150, Küche/Essen 150,
Landwirtschaft 150, Werkzeuge/Technik 100, Reisen 100, Haushalt 75, Arbeit 75.
Mischung aus Einzelvokabeln, Verben, Adjektiven, Redewendungen, Fragen, Antworten und
ganzen Alltagssätzen. Verteilung und Struktur wurden per Skript validiert
(0 Duplikate, korrekte Kategorie-Zählung, gültige Typ-/Schwierigkeitscodes).

## Schritt 6 — Multiple-Choice-Engine
**Dateien:** `js/quiz.js`
4 Fragetypen (EN→DE, DE→EN, EN-Satz→DE, DE-Satz→EN). Distraktoren werden zur Laufzeit
aus Karten derselben Kategorie gezogen statt fest gespeichert zu sein.

## Schritt 7 — Zufällige Fragen & A/B/C/D-Balance
**Dateien:** `js/quiz.js`
Zufällige Kartenauswahl je Runde, zufällige Antwortreihenfolge, mit Ausgleichs-Logik
(`createPositionBalancer`), damit die richtige Antwort nicht immer an derselben Position steht.

## Schritt 8 — Tagesrunde
**Dateien:** `js/app.js` (Store `dailyRounds` in `js/db.js`)
Beim Öffnen der App wird automatisch eine Tagesrunde für das aktuelle Datum vorbereitet.
Die Fragen werden bei jedem Start neu zufällig zusammengestellt (keine feste Fragenliste).

## Schritt 9 — Lernstatistik
**Dateien:** `js/stats.js`, `js/app.js`
Auswertung nach jeder Runde: richtig/falsch, Prozent, Lernzeit, gelernte Wörter,
beste/schwächste Kategorie der Runde.

## Schritt 10 — Schwierige Wörter
**Dateien:** `js/review.js`
Gewichtete Zufallsauswahl auf Basis von Erfolgsquote und letztem Fehler. Screen
"Meine schwierigen Wörter" mit Kategorien-Gruppierung und gezieltem Übungsmodus.

## Schritt 11 — Kategorie-Fortschritt
**Dateien:** `js/stats.js`, `js/app.js`
Fortschrittsbalken je Kategorie auf Basis der kumulierten Karten-Statistiken.

## Schritt 12 — Testen
Vollständiger Funktionstest im mobilen Viewport (375×812) über einen lokalen Test-Server:
Kategorie-Einzel- und Mehrfachauswahl, eigene Fragenanzahl, alle 4 Fragetypen, Distraktor-
Plausibilität, A/B/C/D-Verteilung, Tagesrunde inkl. Persistenz, Statistik-Berechnung,
schwierige-Wörter-Erkennung, Kategorie-/Karten-Verwaltung, Touch-Ziel-Größen, kein
horizontales Scrollen. Dabei wurde ein Bug in `seed.js` gefunden und behoben (Karten-IDs
nutzten einen globalen statt einen kategorie-eigenen Zähler — rein kosmetisch, aber
für die spätere Wartung wichtig).

## Schritt 13 — Bereitstellung fürs Handy
**Dateien:** `docs/DEPLOYMENT.md`
Optionen für die dauerhafte Installation auf dem Smartphone dokumentiert (lokal testen
vs. dauerhaftes HTTPS-Hosting, das für Service Worker/Installierbarkeit nötig ist).
Die App wurde anschließend live auf GitHub Pages veröffentlicht.

## Erweiterung — Neuer Bereich „TEST" (IELTS-Vorbereitung, Phase 1)
**Dateien:** `js/ielts/ielts-data.js`, `js/ielts/ielts-engine.js`, `js/ielts/ielts-app.js`,
`js/speech.js`, `index.html`, `css/style.css`, `js/db.js`, `service-worker.js`

Neuer 5. Hauptbereich „🎯 TEST" für gezielte IELTS-Vorbereitung, in dieser Phase mit
**Reading** und **Listening** (Writing/Speaking als Phase 2 vorgesehen, Platzhalter-Karten
mit „Bald verfügbar" bereits sichtbar):

- 10 eigenständig verfasste Reading-Passagen + 10 Listening-Skripte über 5 Niveaustufen
  (Beginner … IELTS Preparation), je 8 Fragen (Multiple Choice, True/False/Not Given,
  Matching Headings, Gap-Fill) — bewusst kein kopiertes Cambridge-Prüfungsmaterial.
- Listening wird per `speech.js` (Web Speech API, offline) vorgelesen; dasselbe Modul kann
  später auch für die Vokabel-Aussprache wiederverwendet werden.
- Eigene, klar als Näherung gekennzeichnete Prozent→Band-Umrechnungstabelle in
  `ielts-engine.js` (keine Kopie der offiziellen Cambridge-Tabelle).
- „Full IELTS Test": verkettet Reading und Listening automatisch, Timer pro Teil,
  Gesamt-Band als gerundeter Durchschnitt.
- Ergebnis-Screen mit Band-Score, Stärken/Schwächen nach Fragetyp und Empfehlungen —
  inklusive Verknüpfung zum bestehenden Vokabelsystem (`Review.getDifficultCards()`),
  das bei schwachem Ergebnis passende Vokabel-Kategorien vorschlägt.
- `db.js` auf `DB_VERSION = 2` angehoben (neuer Store `ieltsAttempts`); Migration wurde
  gezielt gegen eine simulierte bestehende v1-Datenbank getestet — bestehende Vokabeldaten
  bleiben beim Update unangetastet.

**Beim Testen gefundene und behobene Bugs:**
- `app.js` prüfte `window.IeltsApp`, um die neuen Screens zu rendern — `const`-Deklarationen
  erzeugen aber keine `window`-Property, wodurch der TEST-Tab leer blieb. Fix: direkter
  Bezeichner-Zugriff (`IeltsApp.renderHome()`), wie im Rest der App üblich.
- Empfehlungstext zeigte fälschlich eine „Schwäche" an, wenn alle Fragetypen bei 100% lagen
  (kleinster Wert bei einem Unentschieden). Fix: Empfehlung nur bei Erfolgsquote < 100%.
- `.level-chip` unterschritt mit 38px knapp die 44px-Touch-Ziel-Vorgabe — behoben.

## Erweiterung — TEST Phase 2: Writing & Speaking + Tipp-Modus für Vokabeln
**Neue Dateien:** `js/ielts/ielts-data-productive.js`, `js/ielts/ielts-selfassess.js`,
`js/ielts/ielts-writing.js`, `js/ielts/ielts-speaking.js`
**Geändert:** `js/ielts/ielts-app.js` (komplett überarbeitet), `js/ielts/ielts-engine.js`,
`js/quiz.js`, `js/app.js`, `index.html`, `css/style.css`, `service-worker.js` (Cache v5)

**IELTS Writing** (20 Aufgaben: je Niveau 2× Task 1 mit Datentabelle, 2× Task 2 mit Essay-Frage):
Timer, Wortzähler, Auto-Check (Wortzahl, Absätze, Verbindungswörter, Satzlänge, Wortvielfalt,
Zahlen bzw. Schlussformulierung – reine Zähl-Heuristik, keine echte Bewertung), Musterantwort und
Selbsteinschätzung nach den vier Kriterien (Band 3–9 mit Kurzbeschreibung). Writing-Band =
(Task 1 + 2 × Task 2) / 3, auf 0,5 gerundet (Task 2 zählt wie im echten Test doppelt).

**IELTS Speaking** (10 Sets: je Niveau 2×): Part 1 (4 Fragen), Part 2 (Cue Card, 1 Min. Notizen,
bis 2 Min. Sprechen), Part 3 (3–4 Fragen). Die Fragen liest die Sprachausgabe als „Prüferin“ vor,
das Mikrofon nimmt über `MediaRecorder` auf, Wiedergabe direkt in der App. Aufnahmen bleiben nur im
Arbeitsspeicher und werden weder gespeichert noch hochgeladen. Ohne Mikrofon/Berechtigung läuft die
Übung weiter (laut sprechen, danach Selbsteinschätzung). Beispielantwort für Part 2 inklusive.

**Full IELTS Test** läuft jetzt in der offiziellen Reihenfolge Listening → Reading → Writing (Task 1+2)
→ Speaking; zusätzlich gibt es einen **Kurztest** (Listening + Reading). Ergebnis: Band je Bereich,
Gesamt-Band, Stärken/Schwächen (Fragetypen und Kriterien), Empfehlungen inkl. Lerntipp zum
schwächsten Kriterium. Gespeichert werden u. a. `selfAssessed` und die Writing-Texte.

**Tipp-Modus (Schreiben) für Vokabeln:** Auf der Startseite neue Auswahl „Übungsart“ (Multiple Choice /
Tippen). Im Tipp-Modus erscheint die deutsche Vorgabe, die englische Übersetzung wird eingetippt.
Groß-/Kleinschreibung, Satzzeichen, Apostroph-Varianten und ein führendes „to“ werden ignoriert, die
Rechtschreibung bleibt streng. Statistik, schwierige Wörter und Tagesrunde funktionieren wie bisher.

**Beim Testen behoben:** 8 Musterantworten lagen knapp unter ihrer eigenen Mindestwortzahl; Task-1/2-Muster
bestanden ihren eigenen Auto-Check nicht (Absätze, Schlussformulierung) – angepasst und alle 20 per Skript
geprüft; bei gleichauf liegenden Kriterien wird keine willkürliche „Schwäche“ mehr genannt.

## Erweiterung — Tägliche Mini-Schreibaufgabe
**Neue Dateien:** `js/daily-writing.js`, `js/data/daily-writing-prompts.js`
**Geändert:** `index.html` (Karte auf der Startseite + Screen), `js/app.js`, `css/style.css`, `service-worker.js` (Cache v6)

Auf der Startseite gibt es unter der Tagesrunde die Karte „✍️ Schreibaufgabe des Tages“ mit Streak
(Tage in Folge). Jeden Tag wechselt das Thema (per Datum aus 3 × 10 Themen). Drei Stufen: Leicht
(3 Sätze), Mittel (4 Sätze), Schwer (5 Sätze), jeweils mit Aufgabe, deutschem Hinweis, 3 Hilfswörtern
und Satzanfang-Tipp. Nach „Prüfen“ gibt es einen Auto-Check (Satzanzahl, Großbuchstabe am Anfang,
Satzzeichen am Ende, Hilfswörter, Satzlänge, Verbindungswörter – nur Zähl-Heuristik), einen
Beispieltext und die Möglichkeit, den Text zu überarbeiten. Gespeichert wird im Store `settings`
(`dailyWritingLog`, `dailyWritingLevel`) – dadurch war keine DB-Migration nötig.
Beim Testen wurde festgestellt, dass einige Beispieltexte ihre eigenen Checks nicht erfüllten
(zu wenige Sätze/Verbindungswörter); sie wurden angepasst und alle 30 per Skript geprüft.

## Erweiterung: Bereich "Vokabeln"
**Neue Datei:** `js/vocab.js` - **Geändert:** `index.html`, `js/app.js`, `css/style.css`, `service-worker.js` (Cache v7)

Neuer Tab "Vokabeln": Kategorie, Art (Wörter/Sätze/Alles) und Päckchengröße (5/10/20) wählen.
"Vokabeln lernen" zeigt Karteikarten mit Aussprache (optional mit verdecktem Deutsch), danach lassen
sich dieselben Wörter schreiben. Falsch geschriebene Wörter kommen am Ende einmal wieder. Dazu eine
durchsuchbare Liste aller Vokabeln mit Vorlesen und ein Link zum Eintragen eigener Vokabeln.
Das Ansehen der Karten zählt nicht in die Statistik, das Schreiben schon. Im Tipp-Modus gelten jetzt
alle englischen Wörter mit derselben deutschen Vorgabe als richtig, und die Lösung lässt sich anhören.
