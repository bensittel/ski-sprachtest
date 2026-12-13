# Ski-Sprachtest 0.3 · Testprototyp

## GitHub Pages
1. Auf github.com ein neues öffentliches Repository anlegen, z. B. `ski-sprachtest`.
2. ZIP entpacken. Über **Add file → Upload files** alle enthaltenen Dateien (nicht das ZIP selbst) in das Hauptverzeichnis hochladen. `index.html` muss direkt im Hauptverzeichnis liegen. Commit changes.
3. **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main → /(root) → Save**.
4. Nach erfolgreicher Veröffentlichung steht unter Settings → Pages die URL. Auf dem Smartphone in Safari (iPhone) bzw. Chrome (Android) öffnen. Mikrofon erlauben. Optional über das Browsermenü zum Home-Bildschirm hinzufügen. HTTPS ist erforderlich.

## Ablauf
- Variante auswählen; Umgebung optional notieren (z.B. iPhone draußen, Flugmodus).
- Mikro / Modell vorbereiten. Bei Vosk beim ersten Start online bleiben: Modell und Bibliothek werden heruntergeladen; das Modell ist etwa 46 MB groß (entpackt größer). Das kann je nach Gerät/Netz dauern.
- Feld 1 antippen, sofort den angezeigten Satz sprechen. Direkt Feld 2 antippen, sprechen usw. Nach Feld 5 „Test beenden“ antippen.
- Unter Vergleich je Variante einen gespeicherten Lauf wählen. Wiederholungen sind möglich. Mit „Alle Testergebnisse kopieren“ den Gesamtbericht in ChatGPT einfügen, alternativ teilen oder als TXT speichern. Auch die lokal vorhandenen V0.1-Läufe sind enthalten, sofern dieselbe URL und derselbe Browser/PWA-Speicher genutzt werden. Ergebnisse liegen nur lokal auf dem jeweiligen Gerät/Browser und können bei Löschung der Browserdaten verloren gehen.
- Offline: erst einen erfolgreichen Vosk-Lauf online durchführen, dann im Flugmodus die PWA neu öffnen und erneut testen. Cache/Modellspeicherung und Offline-Mikrofonbetrieb wurden hier nicht auf einem Smartphone verifiziert.

## Varianten
A Web Speech API (geräte-/browserabhängig, möglicherweise Serververarbeitung). Je Feld wird eine eigene Erkennung gestartet; beim Wechsel kann eine Aufnahmelücke entstehen. Wird sichtbar gemessen, soweit die API Ereignisse liefert.
B Vosk Standard (deutsches kleines Modell, unbeschränkte Erkennung, keine Korrektur).
C Vosk Hybrid (identische Erkennung plus 163 lokale Korrekturregeln; änderbar im Tab Fachwörter).
D Vosk optimiert: **nicht mitgeliefert**. Erst nutzbar, wenn unter Fachwörter eine HTTPS-URL zu einem tatsächlich fachwortgewichteten vollständigen deutschen Vosk-Modell im tar.gz-Format eingetragen ist. Kein Ersatz durch eingeschränkte Wortliste; die Qualität/Authentizität des externen Modells wird nicht automatisch geprüft.

## Messwerte
Alle Zeiten mit performance.now() in Millisekunden. Erste Erkennung = erstes nichtleeres Teil- oder Endergebnis. Final = endgültige Verarbeitung am Feldende, bei Browser-Auto-Ende ggf. schon vor Feldwechsel (negative Wechsel→final-Zeit möglich). Eintrag = unmittelbar nach Aktualisierung des DOM, nicht nach physischer Bildschirmausgabe. Bei Vosk ist die Aufnahme bereits vorbereitet; die Feldzuordnung erfolgt anhand von AudioWorklet-Samplegrenzen, deren tatsächliche Präzision auf Smartphones noch zu prüfen ist. Die angezeigte Vosk-Aufnahmebereitschaft von annähernd 0 ms bezeichnet die logische Feldfreigabe, nicht eine separat gemessene Hardwarelatenz. Die WER zählt Ersetzungen, Auslassungen und Einfügungen relativ zur Anzahl der Sollwörter. Groß-/Kleinschreibung und Satzzeichen werden ignoriert; getrennte Komposita zählen als Wortfehler. Keine Solltext-basierte Korrektur. Die Korrektur nutzt die 163 Original-Wortpaare mit optionalen Wortfugen (Leerzeichen/Bindestriche), aber keine automatische Endungskorrektur oder phonetische Annäherung. Die Test-App kann nicht automatisch feststellen, wann genau ein Wort gesprochen wurde; Feldgrenzfehler müssen anhand der Texte und Aufnahmehinweise beurteilt werden. Kein Audioexport oder dauerhaftes Speichern von Audio durch diese App. Die Web Speech API kann Audio an den Browseranbieter übermitteln.

## Technischer Stand
JS-Syntax und einfache Tests der Wortfehlerrate/Fachwortkorrektur bestanden. Kein End-to-End-Mikrofontest, kein Smartphone-Test, kein Live-Download im Entwicklungscontainer möglich. Vosk-Browser und Modell sind externe Abhängigkeiten; Abruf/Kompatibilität/Cache-Verhalten sind auf Zielgeräten zu prüfen. Testprototyp, keine Produktivfreigabe.

Abhängigkeiten: vosk-browser 0.0.8 (Apache 2.0), über https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js; deutsches Alpha-Cephei-Modell (Apache 2.0), als tar.gz gespiegelt unter https://huggingface.co/Andesprit/vosk-small. Offizielle Modellübersicht: https://alphacephei.com/vosk/models. GitHub-Anleitung: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site.

## Neue Audioverfahren (nur C)
- C0: Referenz wie V0.1, ohne zusätzliche Puffer.
- C1: 250 ms Audiovorpuffer, C2: 250 ms Audionachpuffer. Die überlappende Aufnahme wird mit den Wortzeitstempeln von Vosk gefiltert (Wortmitte entscheidet über die Feldzuordnung). Das ist experimentell; bei ungenauen Zeitstempeln sind Fehlzuordnungen möglich. Die gepufferten Varianten zeigen keine unzugeordneten Zwischenresultate. C2 hat einen absichtlichen Nachlauf von 250 ms.
- C3: Ein gemeinsamer Recognizer, Wörter werden anhand ihrer Zeitstempel den Feldgrenzen zugeordnet. Felder werden erst bei Testende endgültig abgeschlossen. Daher sind erste Erkennung (erstes zugeordnetes Segment) und Final-/Eintragzeiten nicht unmittelbar mit C0 vergleichbar.
- Keine Änderung am Skript, am Standardmodell oder an den Korrekturregeln. Vor jeder neuen Testreihe denselben Ablauf und dieselbe Umgebung verwenden. Die zusätzlichen Audioverfahren und der Export wurden noch nicht auf einem Smartphone getestet.

## Update
Die Dateien aus V0.3 im bestehenden GitHub-Pages-Repository ersetzen und die Seite nach dem Deployment online neu öffnen. Der Header muss TEST 0.3 zeigen. Browserdaten nicht löschen, sonst gehen bisherige Läufe verloren. Offline-Modelldaten aus V0.1 bleiben im bisherigen Cache erhalten und werden bei Bedarf wiederverwendet; der Offline-Betrieb nach dem Update muss erneut geprüft werden.

## Live-Bereitschaft V0.3
- Rot: Feld ausgewählt, aber noch kein Audiopaket an Vosk weitergereicht bzw. kein Browser-audiostart. Grün: erstmals Audio aus dem gewählten Feld erfolgreich an die Vosk-Warteschlange übergeben oder Browser meldet audiostart. Gelb: Pegel oberhalb der heuristischen Schwelle bzw. Browser speechstart. Vosk-Gelb kann auch durch Wind/Lärm entstehen. Rot auch bei gemeldeter Unterbrechung.
- Die neue Freigabezeit ist nicht direkt mit der rein logischen Freigabezeit der V0.1/0.2 vergleichbar. Sie misst die Softwarebeobachtung, nicht Hardwarelatenz oder physische Bildschirmausgabe. Ein Signal vor der Freigabe kann bereits korrekt aufgezeichnet worden sein. Das System kann nicht feststellen, ob tatsächlich ein Wort verloren ging. Bei Web Speech sind Signale vor audiostart nicht zuverlässig messbar, deshalb keine separate Mikrofonaufnahme für diese Variante.
- Die Pegelschätzung verwendet mindestens 18 ms über der Schwelle (aus Anfangsgeräusch geschätzt) und die AudioWorklet-Zeitachse; die Zeit kann durch Browser-/Audiolatenz abweichen. Wind kann falsche Hinweise erzeugen. Live-Diagnosen pro Feld werden lokal gespeichert und im Bericht ausgegeben.
- Für den nächsten Test C0–C3 einmal auf Grün warten, einmal ohne Warten diktieren; Ergebnisse als Gesamtbericht kopieren. Die eigentliche Audioweiterleitung und Fachwortkorrektur bleiben gegenüber V0.2 unverändert. V0.2 als Rücksprungpunkt behalten.
