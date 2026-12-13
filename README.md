# Ski-Sprachtest 0.4 – Vosk Hybrid

## Aktualisierung
ZIP entpacken und alle enthaltenen Dateien im bestehenden GitHub-Pages-Repository ersetzen (index.html direkt im Hauptverzeichnis). Commit changes. Nach der Veröffentlichung die PWA online neu öffnen bzw. neu laden, bis oben TEST 0.4 erscheint. Gleiche URL und gleicher Browser/PWA-Speicher: alte Testläufe bleiben erhalten; Browserdaten nicht löschen. V0.3 bleibt der separate Rücksprungpunkt.

## Genau vier Testvarianten
1 (H1): Referenz, ohne zusätzlichen Nachpuffer, Phonetik aus.
2 (H2): 250 ms Nachpuffer, Phonetik aus.
3 (H3): Referenz, Phonetik ein.
4 (H4): 250 ms Nachpuffer, Phonetik ein.
Alle vier verwenden dasselbe kleine deutsche Vosk-Modell, denselben freien Wortschatz, dasselbe Skript und dieselben 163 Regeln zur Fachwortkorrektur. Keine neue Modellgewichtung. Vorpuffer, kontinuierliche Erkennung, Standard und Web Speech API sind nicht mehr zur Neuauswahl vorgesehen. Ältere Läufe bleiben in Vergleich und Bericht sichtbar.

## Testablauf
Vosk erstmalig online vorbereiten (ca. 46 MB Modell); anschließend bei Bedarf Flugmodus aktivieren und bei gleicher URL erneut testen. Mikrofon vorbereiten, Feld 1–5 nacheinander antippen und unmittelbar nach Grün sprechen, ohne zusätzliche Pause. Test speichern. Alle vier Varianten einmal unter gleichen Bedingungen, danach Vergleich > Alle Testergebnisse kopieren und in ChatGPT einfügen. Kein Audio wird dauerhaft gespeichert. Die tatsächliche Offline-Fähigkeit hängt von der lokalen Speicherung ab.

## Bewertung und Diagnose
- Gesamtscore = max(0, 100 × (1 − normalisierte Wortfehlerrate)); Einfügungen, Auslassungen und Ersetzungen zählen. Groß-/Kleinschreibung, Satzzeichen und unterschiedliche Trennungen identischer Buchstaben werden ignoriert. Keine semantische oder phonetische Toleranz für tatsächlich anders erkannte Wörter. Fachbegriffscore = korrekt erkannte Begriffe / acht Fachbegriffe im Skript. Beide Scores werden auch für alte gespeicherte Texte neu berechnet. Rohtext und Eintrag bleiben getrennt. Phonetisch korrigierte Wörter werden nur dann als richtig gewertet, wenn der Eintrag dem Soll entspricht; der Rohtext wird separat bewertet. Keine Korrektur anhand des Testskripts.
- Phonetik H3/H4: konservativer lokaler Ähnlichkeitsabgleich mit dem Fachwortlexikon (Kölner-Phonetik-artiger Lautcode plus Schriftähnlichkeit und Abstand zum zweitbesten Kandidaten). Nur auf Endergebnisse angewandt. Jede Änderung wird im Bericht ausgewiesen. Kann Fehler übersehen oder falsche Wörter einsetzen; genau das wird getestet. Phonetik ist keine Änderung des Vosk-Modells.
- Pegeldiagnose: niedrigere adaptive Schwelle, RMS-Maximum und Schwelle im Bericht. Grün = erstes Audiopaket weitergegeben, Gelb = Pegelsignal, kein Beweis für Sprache. Auch Wind/Lärm kann Gelb auslösen. Keine Hardwarelatenzmessung. Nachpuffer zeigt vorläufige Teilresultate, die noch über die Feldgrenze reichen können; endgültige Wörter werden wie zuvor über Wortzeitstempel gefiltert.
- Erste Erkennung = erstes nichtleeres Zwischen- oder Endergebnis; Eintrag = DOM-Aktualisierung, keine physische Displaylatenz. Nachpuffer hat bewusst 250 ms Nachlauf. Neu berechnete Qualitätsscores alter Läufe sind vergleichbar, alte Zwischenzeiten nur bedingt. Browser-Online-Meldung ist kein Beweis für tatsächlichen Flugmodus.

## Technischer Stand
JS-Syntax, Testfälle der Bewertung, phonetische Korrektur, Pegelheuristik und Berichterzeugung lokal geprüft. Smartphone-Mikrofon, Live-Download des Modells und echte Offline-Erkennung nicht hier verifiziert. Modell/Bibliothek wie V0.3: vosk-browser 0.0.8 via jsDelivr; deutsches Vosk-Modell von Alpha Cephei als tar.gz via Hugging Face. Externe Modellabhängigkeit unverändert. 
