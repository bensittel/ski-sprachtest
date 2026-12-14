# Ski-Sprachtest V0.6 – Phonetikvergleich

## Aktualisierung
ZIP entpacken, sämtliche Dateien im bestehenden GitHub-Pages-Repository ersetzen, Commit changes. Insbesondere die neue phonetics.js hochladen. PWA online neu laden, bis TEST 0.6 erscheint. Gleiche URL und gleicher Browserspeicher: alte Testläufe bleiben erhalten. V0.5 als Rücksprungpunkt aufheben.

## Ohne neu zu diktieren
Vergleich öffnen, „Bisherige Rohtexte mit P0–P3 neu auswerten“ drücken. Ältere H1-/H3-Referenzläufe werden je Aufnahme-ID dedupliziert, Läufe mit technischen Feldfehlern übersprungen; Nachpuffer-Läufe werden nicht erneut ausgewertet. Alte Ergebnisse bleiben unverändert, neue Textanalysen ersetzen nur vorherige Textanalysen. Keine neue Audioanalyse, keine neuen Live- oder Replay-Latenzen. Der Vergleich lässt sich nach Aufnahme auswählen. „Nur P0–P3 Ergebnisse kopieren“ übermittelt die neuen Ergebnisse inklusive Einzelkorrekturen und ihrer Fehlerreduktion. Bei leerem Speicher ist die Neuauswertung nicht möglich.

## Neue Tests
Im Testmodus „Automatischer Vergleich P0–P3“ und Skript A (bekannt) oder B (neue Fachbegriffe und zwei Kontrollsätze) wählen. Mikrofon vorbereiten, einmal alle fünf Felder diktieren und auswerten. Vosk decodiert jedes Feld genau einmal, ohne Nachpuffer; vier Textkorrekturen nutzen denselben Rohtext. Keine Referenzsätze als Eingabe für den Korrekturalgorithmus. Live-Referenz H3 bleibt separat möglich. Die Audiodaten bleiben nur vorübergehend im RAM. Modell, Bibliothek, Mikrofon und Pegelerkennung wie V0.5. Vosk-Betrieb offline vorgesehen, nachdem Modell/Bibliothek geladen und gespeichert sind.

## Korrekturen
P0: unveränderte bisherige Phonetik. P1: bekannte Fehlinterpretationen mit zusätzlichem Skikontext, plus P0. P2/P3: P1 plus konservativere bzw. großzügigere Laut-/Schreibähnlichkeit für längere Fachbegriffe; konkurrierende Kandidaten, exakte Begriffe und normale Randwörter werden berücksichtigt. Mehrdeutige Wörter wie Ölwechsel oder Wechsel allein werden nicht als feste Aliasregeln hinterlegt. Korrekturen sind experimentell; keine Garantie gegen falsche Ersetzungen. Die 163 Ausgangsregeln bleiben unverändert. Bewertung nach normalisierter Wortfehlerrate: jeder Eingriff wird als verbessernd, verschlechternd oder neutral klassifiziert, anhand der Veränderung der Fehlerzahl gegenüber dem Solltext (keine semantische Prüfung). Korrekturzeit separat von der Audio-Rechenzeit.

## Prüfstand
JS-Syntax, Testfälle aus den drei bisherigen Rohtexten, Kontrollsätze und Deduplizierung geprüft. Der vollständige Browsertest war durch die Testumgebung blockiert (ERR_BLOCKED_BY_ADMINISTRATOR). Smartphone, Mikrofon, Offline-Cache und echte Vosk-Erkennung dieser Version sind noch nicht verifiziert. Die ausgewerteten bekannten Fehler dienten zur Entwicklung der Regeln; die Ergebnisse sind kein unabhängiger Qualitätsnachweis.
