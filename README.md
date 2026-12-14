# Ski-Sprachtest V0.7 – Audiovergleich

## Installation / Aktualisierung
ZIP entpacken; Dateien im bestehenden GitHub-Pages-Repository im Hauptverzeichnis ersetzen bzw. ergänzen (insbesondere `speech-core.js`). Commit changes. PWA online neu laden, bis TEST 0.7 erscheint. Gleiche URL und gleicher Browserspeicher erhalten die alten Testläufe. V0.6 bleibt separat als Rücksprungpunkt. Beim ersten Start Modell/Bibliothek online laden; danach Offline-Test im Flugmodus, WLAN aus. Browser-Caches können durch Betriebssystem oder Browser gelöscht werden.

## Testablauf
Automatischer Audiovergleich A1–A4, Skript A (bekannt) oder B (andere Begriffe und Kontrollsätze). Bedingungen notieren. Mikrofon vorbereiten, einmal alle fünf Felder diktieren, anschließend Test beenden & auswerten. Vier unabhängige Vosk-Erkennungen je Feld mit exakt gleichen Feldgrenzen und Sampleanzahl. Kein Nachpuffer. Die Aufnahme bleibt im RAM (max. 120 s) und wird danach verworfen. Ein alter Rohtext kann nicht für den Audiovergleich genutzt werden. Die Auswertung braucht mehr Rechenarbeit als V0.6, da jetzt vier Decodierungen statt einer stattfinden. Die Live-Referenz nutzt unverändertes Audio und geschützte P1-Korrektur; ihre Live-Zeiten sind nicht mit Replay-Zeiten zu verwechseln.

| Profil | Verfahren |
| --- | --- |
| A1 | unveränderte PCM-Samples nach der systemseitigen Mikrofonaufbereitung |
| A2 | adaptive Pegelanpassung: konstanter Verstärkungsfaktor je Feld |
| A3 | Hochpass 150 Hz, zweite Ordnung (Butterworth) |
| A4 | zuerst Hochpass, dann Pegelanpassung |

A2/A4: 90. Perzentil der RMS-Pegel in 20-ms-Fenstern, Ziel 0,035 RMS, Gain nominal 0,25–12×; Peakbegrenzung auf 0,95 kann den Faktor weiter reduzieren. Bei sehr kleinem Referenzpegel (<0,0005) keine zusätzliche Verstärkung. Das sind experimentelle Startwerte, keine validierte Optimierung. Kein echter adaptiver Echtzeit-AGC; eine Streaming-Variante ist erst nach der Auswahl eines Profils zu entwickeln. Der Hochpass kann tieffrequente Windgeräusche reduzieren, nicht sämtliche Windgeräusche entfernen. Pegel, Filter und Modell sind unabhängig von Nutzergerät/Browser definiert. Mikrofon-Constraints gegenüber V0.6 unverändert (AGC und Rauschunterdrückung angefragt); tatsächliche Browser-Einstellungen werden, soweit verfügbar, im Bericht angegeben. Alle vier Profile nutzen dieselbe Aufnahme und damit dieselbe systemseitige Verarbeitung.

## Bericht
Vergleich öffnen, „Nur V0.7 Audio-Ergebnisse kopieren“ und Bericht teilen. Rohtext- und Finalqualität sowie Fachbegriffe separat, Gain, RMS/Peak vorher/nachher und Aufbereitungszeit je Feld. Alle älteren Läufe bleiben abrufbar. Die alte P0–P3-Textneuauswertung bleibt für V0.6-Experimente erhalten und ist kein V0.7-Audiovergleich.

## Architektur und Fachwortkorrektur
`speech-core.js` enthält wiederverwendbare PCM-Aufbereitung und Vosk-Decoder ohne DOM- oder Testskript-Abhängigkeit, mit Promise und Abbruchmöglichkeit. `phonetics.js` und `logic.js` enthalten die Korrekturlogik; `paired.js` und `app.js` enthalten Testablauf, Mikrofon-/Modell-Lebenszyklus und Oberfläche. Vollständige modulare Live-Schnittstelle für eine andere PWA ist noch nicht fertig. Die bestehende Ziel-PWA wird nicht geändert. Die 163 Ausgangsregeln bleiben bytegleich. Geschütztes P1 gilt identisch für A1–A4 und Live-Referenz. Automatische Ähnlichkeitskorrektur darf keine Randartikel, Verneinungen oder bereits korrekten Fachbegriffe konsumieren; beobachtete Aliasregeln werden ebenfalls auf Randwörter/Verneinungen geprüft. Eine bekannte Fehlinterpretation mit „nicht“ bleibt dadurch bewusst unkorrigiert. Diese Schutzlogik ist experimentell, keine Garantie gegen alle falschen Korrekturen. Der Solltext wird nur zur Bewertung verwendet.

## Prüfstand
JS-Syntax, PCM-Sampleanzahl/Feldgrenzen, unveränderte A1-Samples, Gain, Filter bei 16/44,1/48 kHz, Stille, Schutzfälle, simulierte Decoder-Ergebnisse und Abbruch geprüft. Browser-Smoke-Test war durch ERR_BLOCKED_BY_ADMINISTRATOR blockiert; reale Vosk-Erkennung, Safari/Chrome/Firefox auf Smartphones und Offline-Cache dieser Version noch nicht verifiziert. Tests sind unter `tests/test-core.cjs` reproduzierbar (`node tests/test-core.cjs` aus dem Hauptverzeichnis).
