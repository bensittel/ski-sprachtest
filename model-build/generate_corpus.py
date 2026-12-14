"""Deterministic synthetic domain corpus. No audio, no evaluation prompts."""
from pathlib import Path
import json,re,collections,unicodedata
ROOT=Path(__file__).resolve().parents[1]
def norm(s):
    return ' '.join(re.findall(r'[^\W_]+',unicodedata.normalize('NFC',s).lower(),re.UNICODE))
# Held out verbatim, including A/B; C/D are separately authored in phonetics.js.
held=[]
for filename in ['logic.js','phonetics.js']:
    s=(ROOT/filename).read_text()
    for match in re.findall(r"(?:const SCRIPT=|B:|TEST_SCRIPTS\.[CD]=)\[([^\]]+)\]",s):
        held.extend(norm(x) for x in re.findall(r"'([^']+)'",match))
assert len(held)==20,held
rules=[tuple(x.strip() for x in ln.split('|',1)) for ln in (ROOT/'lexicon.txt').read_text().splitlines() if '|' in ln]
terms=list(dict.fromkeys(norm(t) for _,t in rules))
# Sentence frames deliberately use neutral references to avoid invented grammar/technical prescriptions.
frames=[
 'achte besonders auf {t}','achte in der nächsten fahrt auf {t}','wir beobachten jetzt gezielt {t}',
 'wir konzentrieren uns zunächst auf {t}','im nächsten durchgang liegt der fokus auf {t}',
 'das thema ist heute {t}','das wichtigste thema bleibt {t}','als nächstes besprechen wir {t}',
 'das feedback bezieht sich vor allem auf {t}','ich möchte nochmals auf {t} eingehen',
 'bei der nächsten beobachtung geht es um {t}','ein gutes beispiel für {t} sehen wir im unteren abschnitt',
 'zurück zum thema {t}','das war ein hinweis zum thema {t}','die aufgabe bezieht sich auf {t}',
 'erkläre den zusammenhang mit {t}','bitte noch einmal gezielt auf {t} achten',
 'wir vergleichen die beiden fahrten im hinblick auf {t}','im ersten abschnitt geht es vor allem um {t}',
 'im zweiten abschnitt ist auch {t} relevant','in dieser situation spielt {t} eine rolle',
 'lass uns kurz über {t} sprechen','nicht nur das tempo ist wichtig sondern auch {t}',
 'bei dieser übung beobachten wir {t}','ein zweiter schwerpunkt ist {t}',
 'ich gebe dir einen hinweis zu {t}','die beobachtung von {t} ist hier besonders wichtig',
 'das ist eine übung zum thema {t}','wir wechseln den schwerpunkt zu {t}',
 'bei der demonstration geht es um {t}','dazu gehört auch {t}',
 'wir haben {t} im letzten durchgang beobachtet','beim nächsten versuch steht {t} im mittelpunkt',
 'wir sollten {t} im zusammenhang betrachten','die beschreibung enthält einen hinweis auf {t}',
 'das ziel der übung hat mit {t} zu tun','die nächste aufgabe behandelt {t}',
 'für die analyse betrachten wir {t}','ich habe eine frage zu {t}',
 'hier ist die erklärung zu {t} noch nicht eindeutig','im feedback fehlt ein hinweis auf {t}',
 'der schwerpunkt liegt heute nicht auf {t}','wir sprechen später noch einmal über {t}',
 'bei der besprechung kommt auch {t} vor','die erklärung von {t} war verständlich',
 'beim fahren wollen wir {t} genauer beobachten','die beobachtung zu {t} ist nachvollziehbar',
 'das nächste beispiel zeigt etwas zu {t}','wir schauen uns {t} auf einem einfacheren hang an',
 'ich würde {t} zunächst getrennt betrachten',
]
# Additional natural comments, not copies of the test prompts.
extras='''die kurven werden am ende immer enger
im oberen abschnitt fährt er noch sehr kontrolliert
sie lässt die ski laufen und bleibt dabei in bewegung
beim wechsel bewegt er sich etwas zu weit nach hinten
sie fährt die kurven gleichmäßig aus
am kurvenende wird der druck zu schnell abgebaut
in den ersten beiden kurven ist das tempo noch passend
die kurvensteuerung gelingt auf der rechten seite besser
beide ski bleiben während der steuerung auf dem schnee
in der kurveneinfahrt ist die bewegung noch zu wenig ausgeprägt
der außenski wird während der steuerung zunehmend belastet
die belastung des innenskis nimmt zu früh zu
mehr beugung im sprunggelenk wäre hilfreich
weniger bewegung im oberkörper wäre hier sinnvoll
die kantbewegungen sind auf beiden seiten unterschiedlich
beim kantenwechsel soll der bewegungsfluss erhalten bleiben
in diesem gelände fährt er zu schnell
sie verändert das tempo ohne die kontrolle zu verlieren
beim kurvenwechsel wird der druck gleichmäßig verlagert
hier passt die richtung der bewegung noch nicht
nicht mehr drehen sondern früher in die neue kurve bewegen
bitte weniger kraft einsetzen und die bewegung flüssiger ausführen
die bewegung erfolgt etwas verzögert
der wechsel erfolgt früher als beim letzten versuch
die steuerung erfolgt über einen längeren zeitraum
die bewegung erfolgt in die falsche richtung
der druck erfolgt zu abrupt
hier erfolgt keine bewusste entlastung
sie beginnt die bewegung früher als zuvor
der fahrer beginnt mit der beugung noch vor dem wechsel
die aufgabe beginnt bereits in der ersten kurve
das timing der bewegung verbessert sich im zweiten durchgang
die übung verbessert die kontrolle über die ski
mehr zeit für die erklärung verbessert das verständnis
mehr stabilität verbessert die ausführung
nicht jede bewegung muss größer werden
die aufgabe war für die gruppe zu schwierig
sie hat das lernziel verständlich erklärt
in der demonstration ist der unterschied gut sichtbar
die erklärung passt zur aufgabe
er lässt die teilnehmer die aufgabe selbst ausprobieren
die rückmeldung war konkret und verständlich
der hang ist für diese aufgabe gut geeignet
bei der geländewahl wurde das können der gruppe berücksichtigt
sie korrigiert zuerst die wichtigste bewegung
bitte nicht die belastung mit der entlastung verwechseln
die bewegung ist nicht falsch aber etwas zu spät
hier fehlt nicht die bewegung sondern das passende timing
es ist kein zusätzlicher stockeinsatz notwendig
ich sehe keine deutliche veränderung im zweiten versuch
weniger tempo und mehr kontrolle wären hier sinnvoll
das kurvenfahren ist insgesamt flüssig
im steilhang bleibt der oberkörper ruhig
die kurvenfrequenz steigt ohne sichtbaren rhythmuswechsel
bei höherem tempo verändert sich der kurvenradius
in der falllinie sind die ski parallel
sie nutzt den schneewiderstand für die tempokontrolle
die druckregulation gelingt im weichen schnee besser
beide beine werden gleichzeitig gestreckt
der körperschwerpunkt bewegt sich in richtung der neuen kurve
beim fahren ist die unterstützungsfläche zu schmal
die stellung der ski verändert sich im kurvenverlauf
die armhaltung wirkt entspannt
auf der linken seite fehlt etwas oberkörperausgleich
beim nächsten wechsel erfolgt die bewegung nach vorne
in der kurvenausfahrt wird der oberkörper zu stark gedreht
in der mitte der kurve ist die belastung gut verteilt
die standbreite wird während der fahrt kleiner
die kniebeugung ist rechts stärker ausgeprägt
die skiführung ist bei kleinen radien nicht gleichmäßig
im unteren abschnitt verbessert sich die steuerqualität
die bewegungsbereitschaft ist vor dem start gut erkennbar
beim vorgemachten beispiel ist die aufkantbewegung deutlich sichtbar
sie erklärt die bewegungsaufgabe ohne unnötige fachausdrücke
beim nächsten versuch soll die gruppe den rhythmus selbst finden
heute üben wir auf einem breiteren hang
hier ist noch keine verbesserung zu sehen
das hat im ersten versuch gut geklappt
jetzt wiederholen wir die aufgabe auf der anderen seite
wir fahren bis zum vereinbarten treffpunkt
ich habe den zweiten teil der fahrt nicht gut gesehen
ich bin mir bei dieser beobachtung noch nicht sicher
die erste kurve war deutlich besser als die letzte
sie behält das tempo bei obwohl der hang steiler wird
bitte erst zuhören und dann losfahren
der unterschied ist klein aber gut erkennbar
wir halten genügend abstand zur nächsten person
auf dem weg zum lift besprechen wir die nächste aufgabe
ich würde die übung noch einmal vormachen
bei schwierigen bedingungen bleibt die ausführung stabil
sie fährt etwas zu weit über die falllinie hinaus
beim wechsel bleibt das gewicht noch auf dem alten außenski
im kurvenverlauf verändert sich die innenskibelastung
in dieser phase sollten die beine beweglich bleiben'''.splitlines()
corpus=sorted({norm(f.format(t=t)) for t in terms for f in frames}|{norm(x) for x in extras})
corpus=[x for x in corpus if x not in set(held)]
assert not set(corpus)&set(held)
(ROOT/'model-build'/'corpus-de.txt').write_text('\n'.join(corpus)+'\n',encoding='utf-8')
(ROOT/'model-build'/'heldout.txt').write_text('\n'.join(held)+'\n',encoding='utf-8')
meta={'lexicon_entries':len(rules),'unique_targets':len(terms),'sentences':len(corpus),'words':sum(len(x.split()) for x in corpus),'holdout_sentences':len(held),'exact_overlap':0,'type':'synthetic templates + manually authored ski comments; not audio training'}
(ROOT/'model-build'/'corpus-info.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
print(meta)
