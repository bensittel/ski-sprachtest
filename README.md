# Ski-Sprachtest V0.8 – Integrationsvorbereitung / Sprachmodellvergleich

**Status:** V0.8 ist ein funktionsvorbereitender Teststand. M1/M2 und Live sind implementiert. Der eigentliche angepasste Modellgraph konnte in der Erstellungsumgebung nicht kompiliert werden: Download des Originalmodells und OpenFst/OpenGRM fehlen. M3/M4 sind bis zur Bereitstellung des erzeugten Modellarchivs gesperrt. Kein Platzhaltermodell, kein behauptetes Trainingsergebnis. V0.7 bleibt unverändert.

## 1. PWA aktualisieren
ZIP entpacken, Dateien im bisherigen Ski-Sprachtest-GitHub-Pages-Repository ersetzen/ergänzen (gleiche URL), inklusive `speech-engine.js` und `model-build/`. Versteckte `.github/workflows/` beachten. Commit, online neu laden bis TEST 0.8 erscheint. Alte lokale Läufe und die editierte Lexikonliste werden beibehalten. Nicht in die produktive Ziel-PWA kopieren.

## 2. Ski-Modell erzeugen (einmalig; optionaler manueller GitHub-Workflow)
Der Workflow `.github/workflows/build-ski-model.yml` kann im Repository auf dem Default-Branch unter **Actions → Ski-Sprachmodell V0.8 bauen → Run workflow** manuell gestartet werden. Er lädt das unveränderte Standardarchiv, erstellt mit OpenGRM das interpolierte Sprachmodell und speichert ein Action-Artefakt `ski-model-v08`. Er verändert keine Repository-Dateien und veröffentlicht nichts automatisch. Der Workflow ist in dieser Umgebung nicht ausführbar gewesen. Wenn er scheitert, bitte die Fehlermeldung senden; nicht durch ein Standardmodell ersetzen.

Nach erfolgreichem Build das Artefakt herunterladen. `ski-model.json` und `ski-de-v08-<hash>.tar.gz` in das Verzeichnis `models/` des PWA-Repositorys hochladen. Optional auch `vocabulary-coverage.csv` und `oov.json` archivieren. Commit und neu laden. Das manifestbasierte Modell wird erst dann zur Auswahl freigegeben. Die Hash-basierte Dateibezeichnung verhindert, dass beim Modellwechsel versehentlich ein älteres Modell aus dem Browsercache geladen wird. Das Manifest ist Build-Metadaten, keine clientseitige kryptografische Prüfung.

Alternativ auf Linux/Mac mit Conda:
```
conda create -n ski-build -c conda-forge python=3.11 ngram=1.3.17 openfst
conda activate ski-build
python model-build/generate_corpus.py
python model-build/build_model.py
```
Bei lokal vorhandenem Standardarchiv `--base /pfad/zum/standard.tar.gz` verwenden. Die 90/10-Mischung ist eine experimentelle Startgewichtung (`--weight 0.1`), nicht auf Testdaten optimiert. Das Buildskript prüft Graphtyp, Original-Wort-IDs, Normalisierung und GitHub-Dateigröße, verweigert inkompatible Ausgaben. Ob die Konvertierung und Interpolation für die konkrete Basisgrafik gelingt, ist noch nicht nachgewiesen.

## 3. Testmodus
| Modus | Modell | Korrektur |
| --- | --- | --- |
| M1 | Standard | keine, auch keine Lexikonkorrektur |
| M2 | Standard | P1 geschützt (entspricht V0.7 A1) |
| M3 | Ski-LM | keine |
| M4 | Ski-LM | P1 geschützt |
| L8 | Standard | P1 geschützt, live |

Bis zum Modell-Build: M1/M2 und Live. Danach M1–M4 wählen. Einmal fünf Felder diktieren, beenden, Auswertung abwarten. Identische Audiodaten und Feldgrenzen; zwei Decodierungen je Feld, je eine pro Modell. Die zwei Varianten je Modell teilen genau denselben Rohtext. Keine zusätzliche Pegelanpassung, kein Hochpass, kein Nachpuffer. Die V0.7-Aufnahmeeinstellungen bleiben bestehen. Modelle werden nacheinander geladen, um nicht zwei Vosk-Modelle gleichzeitig im RAM halten zu müssen; Audio verbleibt nur bis zum Ende der Analyse im RAM (max. 120 s). Wenn das Ski-Modell ausfällt, werden ausschließlich die tatsächlich ermittelten M1/M2-Werte gespeichert, mit Fehlerhinweis. Keine alte Audioaufnahme wiederverwendbar.

Testskripte A/B unverändert. C: weitere Fachbegriffe. D: allgemeine und verneinende Aussagen. Alle 20 Sätze vom synthetischen Korpus ausgeschlossen (exakte normalisierte Übereinstimmung, auch nach kompakter Worttrennung beim Build). Die vier Skripte sind nur ein kleiner Test, nicht repräsentativ für alle Sprecher und freie Diktate.

Für den Offline-Test zuerst online beide Modelle laden (Ski-Modell vorbereiten, Standard durch normalen Test). Erst danach Flugmodus, WLAN aus, PWA vollständig schließen und erneut starten, M1–M4 testen. Browser können Cache-Daten entfernen. Vergleich → „Nur V0.8 Ergebnisse kopieren“. Berichte enthalten Roh-/Endtexte, Fachwortquote, Modell-ID, Ladezeit, verfügbare Modellgröße, optional JS-Heap-Schätzung (keine WASM-/Gesamtspeichermessung), Replay-Zeiten. Live-Zeiten nur im Live-Modus. Alte Ergebnisse bleiben sichtbar.

## 4. Korpus / Modellmethode
Die ursprünglichen 163 Korrektureinträge sind bytegleich, 162 unterschiedliche Zielbegriffe. 8.194 synthetische Sätze (Vorlagen plus manuell formulierte Kommentare), 55.221 Wörter. Das ist eine experimentelle Textbasis, keine echte Transkription und kein fertig trainiertes Akustikmodell. Satzvorlagen können unnatürliche Beispiele enthalten. Der Build identifiziert vorhandene Zielbegriffe, mögliche gültige Worttrennungen und fehlende Wörter; unbekannte Wörter werden nicht erfunden, betroffene Trainingssätze werden ausgelassen. `vocabulary-coverage.csv` und `oov.json` dokumentieren die tatsächliche Abdeckung. Die generische Sprache soll durch die Interpolation erhalten bleiben; das ist durch Erkennungstests zu prüfen. Kein Grammatikmodus, keine Einschränkung auf die Testsätze, keine zusätzliche Akustikmodell-Anpassung. Für komplett neue Laut-/Wortsequenzen wäre ein separater Lexikon-/Graph-Neubau mit passenden Phonemen nötig.

Quellen: https://alphacephei.com/vosk/adaptation · https://alphacephei.com/vosk/lm · https://www.opengrm.org/twiki/bin/view/GRM/NGramLibrary .

## 5. Eigenständige API – SkiSpeechEngine 0.8
Verwendung in einer anderen PWA erst in der Pilotphase; keine Änderungen an der Ziel-PWA. Klassische Skripte in dieser Reihenfolge laden: `logic.js`, `phonetics.js`, `speech-core.js`, `speech-engine.js`. `capture.js` liegt daneben. `speech-engine.js` ist die API-Fassade, ohne UI-/Solltext-Abhängigkeit ihrer Methoden. Bestehende Dateien enthalten noch zusätzlich Testhilfen. Modell, Korrekturregeln und Erkennungslogik können getrennt aktualisiert werden.
```
const correctText = SkiSpeechEngine.createCorrection(lexiconText);
const {model} = await SkiSpeechEngine.loadModel(SkiSpeechEngine.BASE);
let field;
// In einer Nutzeraktion (Mikrofonfreigabe):
const capture = await SkiSpeechEngine.openCapture({onAudio: packet => {
  // Host bestimmt die Feldgrenzen über packet.start und data.length.
  field?.feed(packet.data);
}});
field = SkiSpeechEngine.openField(model, capture.ctx.sampleRate, {
  onPartial: raw => console.log(raw),
  onFinal: raw => console.log(correctText(raw).text),
  onError: console.error
});
// Host beendet das Feld erst nach Weitergabe aller Samples bis zur Grenze:
field.finish();
// Bei Abbruch: field.remove(); bei Sitzungsende: capture.close(); model.terminate();
```
Die Host-PWA verwaltet Feldzuordnung, Nutzeraktionen, UI, Speicherung und die PCM-Grenzen; die Test-PWA ist ein Referenzadapter dafür. API unterstützt Streaming, partielle und finale Ergebnisse, Abbruch, unabhängigen Decoder-Replay und Korrektur. Ausführliche Integrationstests in der Ziel-PWA stehen noch aus.

## 6. Prüfstand
`node tests/test-core.cjs` und `node tests/test-v08.cjs` bestanden. JS-Syntax, P1-Schutz, unveränderte Samples/Referenzprofile, vier Testskripte, gleiche Rohtexte je Modell, simulierte Streaming-Callbacks, Final und Abbruch geprüft. Korpus-/Lexikon-Checks bestanden. Python-Buildskripte syntaktisch geprüft. Chromium-Smoke-Test durch ERR_BLOCKED_BY_ADMINISTRATOR bei localhost blockiert. Kein realer Modell-Build, keine Vosk-Audioerkennung in dieser Umgebung, kein Offline- oder Smartphone-Nachweis. Keine Qualitätsergebnisse für M3/M4 verfügbar.
