# Brautag – Berechnungen

## Mein Sud

**Daten.** „Sud übernehmen“ speichert einen aktiven Sud lokal in SQLite.
Mit × und Bestätigung wird der aktive Sud mit Messwerten, Aufbereitung,
pH-Verlauf und Hefebestand entfernt. Es entsteht keine neue Sicherung.

Bei Brewfather lädt die Auswahl das Rezept oder den Sud direkt.
Die Sudliste zeigt Nummer, Rezeptname und verfügbares Braudatum.
MMuM wird als JSON-Datei geladen. Malzmengen in g werden durch 1000
geteilt. Typ und EBC aus Malznamen sind editierbare Vorschläge.
Bei Brewfather hat ein direkter EBC-Wert Vorrang. Andernfalls gilt
`EBC = color × 1,97`, gerundet auf eine Nachkommastelle.
Unter „Malze“ geben die Experteneinstellungen das Feld „pH (DI)“ frei.
Ein eingetragener Wert gilt auch bei ausgeblendetem Feld.
KBH2 lässt sich über „Vorschau“ laden. „Inventar“ und „Entwürfe“
öffnen die Planauswahl und übernehmen vorhandene Rezeptdaten.
„Aktualisieren“ liest die verknüpfte Quelle erneut. Beim selben Eintrag
bleiben manuelle Eingaben erhalten. Bei eindeutig zugeordneten Malzen
werden lokale Felder wie der DI-pH mit den neuen Mengen kombiniert.
Manuell geänderte Mengen oder uneindeutige Zuordnungen behalten die
bisherige Schüttung samt Malzliste. Hopfengaben bleiben als Liste erhalten,
wenn sie bearbeitet wurden. Umbenennen erhält die Messdaten.

**Maischeplan.** Bei einem neuen Sud ist der jüngste passende Plan aus
Entwürfen und Inventar vorausgewählt. „Sud übernehmen“ speichert die Auswahl.
Unter „Maischeplan“ lässt sich ein anderer Plan aus dem Inventar oder den
Entwürfen zuordnen. Die Sudangaben bleiben erhalten. „Verknüpfung lösen“
entfernt die manuelle Zuordnung beim Übernehmen. Der Plan bleibt bestehen.
„Aus Rezept erstellen“ verwendet beim Öffnen die lokal gespeicherten
Rezeptdaten. Bei geändertem Rezept bleibt der bisherige Plan erhalten.
MMuM erhält eine lokale ID aus Name, Autor und Datum. Fehlt eine Angabe,
erkennt das ServiceTool nur identische Rezeptdaten wieder.

**Zuordnung.** Hauptguss und Nachguss in Litern, Schüttung in kg.
Bei fehlender Schüttungsmenge zählt die Summe vollständiger Malzmengen.
Brewfather liefert die Dichte als SG. Die Umkehrung der SG-Formel ergibt
°P. Die Anstellmenge ist das Volumen im Gärbehälter. Pfannevoll- und
geplante Ausschlagmenge sind separate Werte. Brewfather liefert die
Heißmenge über `equipment.postBoilKettleVol` im Rezept.
Geplante Ausschlagmenge bei 20 °C = Heißmenge × 0,96.
Die Angabe ist optional. Wenn du nur diese Menge änderst, bleiben Aufbereitung,
pH-Verlauf und Hefebestand erhalten.

**Quellen.** KBH2, Tabellen Sud, Malzschuettung, Hopfengaben und Hefegaben.
Brewfather API v2, Recipes und Batches. Dichte & Extrakt.

## Hefebedarf

**Zellbedarf.** Anstellmenge in Litern × °P × Pitch Rate in Mio./ml/°P
ergibt Milliarden vitaler Zellen. Obergärig gelten 0,75 unter 15 °P und
1,0 ab 15 °P, untergärig jeweils das Doppelte.

**Menge ohne Starter.** Der Rechner teilt den Zellbedarf durch die
Zellzahl je Gramm, Packung oder Milliliter und rundet Packungen auf.
Die Vorgaben sind Schätzwerte und können angepasst werden.

- Trockenhefe mit 10 Mrd./g und dem eingegebenen Packungsgewicht
- Flüssighefe mit 100 Mrd./Packung und ohne Datum angenommener
  Viabilität von 100 %. Mit Datum sinkt der Modellwert täglich um
  0,7 Prozentpunkte bis 0 %. Dann ist keine Packungszahl ableitbar.
- Erntehefe mit 1.000 Mio. vitalen Zellen/ml

**Starter und Propagation.** Bei zu wenig vorhandener Flüssig- oder
Erntehefe berechnet das ServiceTool aus dem White-Modell für 9 °P
ohne Belüftungszuschlag das benötigte Volumen. Es berücksichtigt die
optionale Volumengrenze je Stufe. Der geschätzte Endbestand bildet den
Startwert der nächsten Stufe. Nach maximal drei Stufen kann ein
Fehlbedarf bleiben. Die Werte sind Prognosen für Bierhefe.

**Quelle.**
[Brewer’s Friend · Hefebedarf und Starter](https://www.brewersfriend.com/yeast-pitch-rate-and-starter-calculator/)

## Sud Kontrolle

**pH-Korrektur.** Miss die Probe bei Raumtemperatur. Aus der Differenz
zum Ziel-pH, der Pufferkapazität und der Säurestärke ergibt sich die
Zugabe in ml. Das ServiceTool schlägt höchstens die halbe Differenz
und maximal 0,1 pH pro Schritt vor.

**Basisdaten.** Ohne Sud gelten Eingaben und Messungen bis zum Sudwechsel
oder Neuladen. Mit aktivem Sud bearbeitest du die Basisdaten in „Mein Sud“.

**Maischen.** Gib Hauptguss und Schüttung an. Für eindeutig zugeordnete
Malze gewichten wir die Pufferwerte nach Masse. Sonst rechnen wir mit
35 mEq je kg und pH-Einheit.

**Kochen.** Der Faktor 32 mEq je kg und pH-Einheit nach Narziß bezieht
sich auf die Ausschlagwürze. Bei Kochbeginn ist er eine Näherung.
Eine Folgemessung in derselben Phase kann die nächste Gabe verringern.

**Säureeinträge.** Aufbereitung, Sauermalz und bestätigte Gaben zählen
einmal. Die geplante Ausschlagmenge bestimmt den Wert in mg/l.

**Kesselwerte.** Das gemessene Volumen wird über die Temperatur auf
20 °C umgerechnet. Dieses Volumen und °P ergeben die Extraktmasse.
Die Verdampfungsrate gilt nur für die Messung vor der Verdünnung.

[Malzpufferung · Riffe & Spencer](https://sonsofalchemy.org/wp-content/uploads/2019/01/GristpHBuff.pdf#page=16)
· [Würzesäuerung · Narziß](https://application.wiley-vch.de/books/sample/3527325336_c01.pdf#page=101)
· [Kochbeginn · TU München](https://mediatum.ub.tum.de/doc/603637/603637.pdf#page=107)
· [Dichte · MEBAK](https://www.mebak.org/en/methode/b-590-07-902/apparent-specific-gravity-pycnometer/3093)

### pH-Korrektur

**Ziel.** Die Vorgaben beziehen sich auf Proben bei Raumtemperatur.
Für die Berechnung zählt das gewählte Ziel.

- Maischen und Kochbeginn. Das brau!magazin empfiehlt pH 5,4 bis 5,6
  für die Maische und 5,4 für die Würze. Das ServiceTool verwendet
  5,4 für beide Schritte. Herrmann prüfte 5,4 bei Kochbeginn im
  Weißbierversuch WS2. Daraus folgt keine allgemeine Vorgabe.
- Porter und Stout. Die Voreinstellung 5,5 liegt in Brungards Bereich
  von 5,4 bis 5,6 für Maische und Kesselwürze.
- Vor Kochende. Das brau!magazin nennt eine optionale Säuerung auf
  5,2 zehn Minuten vor Kochende. Tabelle 1.30 zeigt Versuche mit
  Würze-pH 5,2. Der Folgetext beschreibt geteilte oder späte Gaben.
  Die Vorgabe 5,2 gilt nur bei Auswahl der späten Säuerung.

**Säurebilanz.** Jede Säure hat eine eigene Skala. Der Strich zeigt
den bisherigen Eintrag aus der
übernommenen Wasseraufbereitung, Sauermalz und bestätigten Korrekturen.
Die Raute enthält zusätzlich die angezeigte Zugabe. Änderungen der
ml-Angabe verschieben die Vorschau. Erst „Zugabe bestätigen“ speichert
die Gabe. Messungen und Korrekturen bleiben beim aktiven Sud in SQLite
erhalten. Das Zurücksetzen löscht nach Bestätigung die übernommene
Aufbereitung und den pH-Verlauf. Die Kesselwerte bleiben erhalten.

Ohne Wasseraufbereitung zählen Sauermalz und die pH-Gaben. Für die
Anzeige in mg/l zählt die geplante Ausschlagmenge. Bei 45 l ergeben
4 ml Milchsäure 80 % aus der Aufbereitung und 3 ml aus Korrekturen
zusammen 147,4 mg/l. Weitere 5 ml ergeben 252,8 mg/l. Grundlage sind
947,84 mg pro ml. Zur Geschmacksschwelle siehe Brauwasser Aufbereitung.

**Erste Gabe.** Für die Maische gilt B = Σ(kg × |Bᵢ|) in mEq je
pH-Einheit. Bei vollständigen Mengen zählen die eingemaischten Malze
ohne Spätgaben. Für eindeutig zugeordnete Produkte aus Tabelle V
verwenden wir den Mittelwert der dort je Produkt berichteten Beträge.
Weyermann Munich I ergibt (45,6 + 52,3) / 2 = 48,95. Das ist eine
Schätzung für das Produkt. Die Charge kann abweichen. Fehlt eine
Zuordnung, gilt für die gesamte eingemaischte Masse B = 35 × kg.
Bei unvollständigen Mengen gilt die Gesamtschüttung aus „Mein Sud“.
Das Maischevolumen in l ist Hauptguss plus 0,67 × Schüttung in kg.

Für Würze gilt B = 32 × kg Gesamtschüttung. 0,32 Äquivalente je
100 kg für 0,1 pH beziehen sich auf die Ausschlagwürze. Die Anwendung
bei Kochbeginn ist eine Näherung. Die 0,64 für Maischesäuerung bei
Narziß beziehen sich auf die Vorderwürze nach dem Maischen.

[Vey, TU München, Gl. 5.16](https://mediatum.ub.tum.de/doc/603562/document.pdf#page=44)
setzt für die Anlagenauslegung 0,3 l Sauergut mit 0,8 % Milchsäure je kg
Schüttung und pH-Einheit für Würze an. Das stützt den Bezug zur Schüttung.
Der Versuch WS2 belegt den gewählten Zeitpunkt und Zielwert. Aus beiden
Quellen lässt sich kein allgemeiner Dosierfaktor für Kochbeginn ableiten.
Die [Würzepufferung](https://onlinelibrary.wiley.com/doi/abs/10.1002/jib.286)
hängt auch von der Zusammensetzung der Würze ab.

- Differenz = Messwert − Ziel. Bei null oder darunter entfällt die Gabe.
- Teilschritt = kleinerer Wert aus halber Differenz und 0,1 pH.
- Säure in ml = B × Teilschritt / Stärke.
- Stärke in mEq/ml siehe Brauwasser Aufbereitung. Abrundung auf 0,01 ml.

**Beispiel.** 5 kg Malz, pH 5,7 auf 5,4, Milchsäure 80 %.
Für den ersten Schritt ergeben 5 × 35 × 0,1 / 10,227 rund 1,71 ml.

**Folgemessung.** Senkt 1 ml den pH von 5,7 auf 5,5, ergibt das 5 ml/pH.
Bis 5,4 beträgt der nächste Teilschritt 0,05, also 0,25 ml. Das Modell
begrenzt die Gabe nach oben. Der Rechner übernimmt die Wirkung ab
0,02 pH Absenkung bei gleichem Prozess, Stil, Schüttung, Maischevolumen,
Säure und Konzentration. Diese Grenzen sind Regeln des ServiceTools.

**Quellen.**

- brau!magazin, Oxidation und Bieralterung, § 2.1.
- M. Herrmann, TU München, Tab. 3.7, WS2.
- Die Bierbrauerei, Bd. 2, Die Technologie der Würzebereitung,
  [Wiley-VCH, § 1.3.9, Tab. 1.28, 1.30](https://application.wiley-vch.de/books/sample/3527325336_c01.pdf#page=106).
- D. Mark Riffe & Mick Spencer, [A Homebrewing Perspective on Mash pH III,
  Table V](https://sonsofalchemy.org/wp-content/uploads/2019/01/GristpHBuff.pdf#page=16).
- M. Brungard, Bru’n Water, Is a pH above 5.4 ok?
- Braukaiser, Beer color to mash pH (v2.0), (23).
- The Influence of Brewing Water on the pH of Wort and Beer (1953),
  A. J. deLange (2008), PDF p. 4.
- Blue Bottle Brewing, Calculations.
- [Bru’n Water, Water Knowledge § 4.3](https://www.brunwater.com/water-knowledge)

### Kesselwerte

**Kesselvolumen.** Volumen und Temperatur gleichzeitig ablesen.
Vorgaben sind 50 °C bei Pfannevoll und 75 °C bei Kochende.
Den Extrakt in °P bereits temperaturkorrigiert eingeben.

V20 = Messvolumen × ρ(T) / ρ(20). Die Ausdehnung der Würze wird mit
der Wasserdichte angenähert (siehe [Volumen umrechnen](#volumen-umrechnen)).
50 l bei 50 °C ergeben etwa 49,49 l bei 20 °C. Bereits zugegebenes Eis
erhöht als Schmelzwasser das Endvolumen. Die Volumendifferenz zeigt
dann nur den Nettoverlust.

Wasserdichte ρ(20) = 0,9982071 kg/l nach
[MEBAK B-590.07.902](https://www.mebak.org/en/methode/b-590-07-902/apparent-specific-gravity-pycnometer/3093).

- Extraktmasse E in kg = V20 vor dem Kochen × ρ(20) × SG(P) × P / 100.
  P ist der Extrakt in °P. SG(P) = 1 + P / (258,6 − 0,87955 × P).
- [Sudhausausbeute](#sudhausausbeute) in % = V20 bei Kochende ×
  ρ(20) × SG(P) × P / Schüttung in kg. Volumen und Extrakt P müssen
  aus derselben Messphase bei Kochende stammen.
  [MEBAK K-410.01.002](https://www.mebak.org/methode/k-410-01-002/sudhausausbeute-heisswuerzeausbeute/637)
- Für die Prognose bei Kochende ersetzt die geplante Ausschlagmenge
  bei 20 °C das Pfannevollvolumen. Bei gleichbleibendem E wird die
  Gleichung durch Intervallhalbierung nach P aufgelöst.
- Verdampfung in l/h = (V20 vor − V20 nach dem Kochen) × 60 / Kochminuten.
  Die Kochdauer stammt aus dem Maischeplan oder dem Rezept.
  Nur vor der Verdünnung messen. Eis, Wasser und Entnahmen verändern
  die Bilanz. Ohne Kochdauer oder bei Volumenzunahme entfällt die Rate.

**Übertragung.** KBH2 zeigt die Zuordnung mit Volumina bei 20 °C zur
manuellen Eingabe. Kochende bezeichnet hier die Würze vor Hopfenseihen.
Für Brewfather gilt bei Pfannevoll und Kochende Heißvolumen = V20 / 0,96.
Das ServiceTool verwendet den [Brewfather-Standard von 4 %](https://docs.brewfather.app/getting-started/setting-up-your-equipment-profile).
Abweichende Anlagenfaktoren werden nicht berücksichtigt.
Brewfather erhält außerdem die Messwerte in SG und den
letzten gemessenen Maische-pH. Leere Felder lassen bestehende Werte
unverändert. Vergleichen benötigt batches.read, Senden batches.write.

**Quellen.** Braukaiser, Efficiency. American Brewers Guild, Brewhouse
Calculations. Brewfather API, Update Batch.

### Verdünnen & Kühlen

**Verdünnen.** P ist die gemessene Stammwürze, Z die Zielstammwürze.
Für Wasser beziehen sich die Volumina auf 20 °C. Für Eis zählen aktuelles
Würzevolumen V in l und die aktuelle Temperatur T in °C.

- Würzemasse m in kg = V × SG(P) × Wasserdichte bei T.
- Zugabe x in kg = m × (P / Z − 1). Wasser in l = x / Dichte bei 20 °C.
- SG siehe Dichte & Extrakt, Wasserdichte siehe Volumen umrechnen.

**Kühlen.** Für Eis bei E °C sind bis zum Schmelzen
`F = 333,535 − 2,1 × E` kJ/kg nötig. Wärmekapazität der Würze in kJ/K
`C = m × 4,1868 × (1 − 0,007 × P)`.

- Beim Verdünnen mit Eis folgt aus x die Endtemperatur
  `(C × T − x × F) / (C + 4,1868 × x)`. Bei negativem Zähler bleibt Eis.
- Zum Kühlen auf K °C folgt `x = C × (T − K) / (F + 4,1868 × K)`.
  Liegt T bereits bei oder unter K, ist x null.
- Neue Stammwürze N = m × P / (m + x). Endvolumen bei 20 °C =
  (m + x) / (SG(N) × Wasserdichte bei 20 °C).

**Rechenbeispiel.** 25 l bei 91 °C und 14 °P ergeben rund 25,48 kg.
Zum Kühlen auf 77 °C mit Eis bei −18 °C ergeben sich rund 1,94 kg Eis
und 13,01 °P. Für das andere Ziel, Verdünnen auf 12 °P, ergeben sich
4,25 kg Eis und rund 63 °C.

Die Bilanz berücksichtigt weder Kessel noch Wärmeverlust. Sie nähert
die Volumenausdehnung mit Wasser an und extrapoliert oberhalb von
20 °P. Das Kühlziel ist frei wählbar. Die Rechnung bestimmt keine
Isomerisierungsrate.

**Quellen.** ASHRAE, Beverages, Tabelle 1. NIST, Schmelzwärme.
University of Washington, Eis. UCLA, Wärmebilanz. Oak Ridge National
Laboratory, Wasserdichte. American Brewers Guild, °Plato.

## Brauwasser Aufbereitung

**Basisdaten.** Ohne Sud teilen sich beide Rechner die Eingaben bis zum
Sudwechsel oder Neuladen. Die Schüttungsmenge dient der pH-Korrektur.
Für die Maische-pH-Prognose ist ein Sud mit Malzdaten erforderlich.
Mit aktivem Sud bearbeitest du die Basisdaten in „Mein Sud“.
Das Wasserzielprofil bleibt frei wählbar.

**Wasserprofil.** Aus Rohwasser, Zielprofil und Gussmengen berechnet
das ServiceTool einen Vorschlag für Verschnitt, Salze und Säuren.
Unter „Aufbereitung konfigurieren“ wählst du die Säure für Hauptguss
und Maische oder „Keine“. Für den Nachguss kannst du eine andere Säure
und Konzentration wählen. Die Einstellungen gelten auch für neue Sude.

**Maische-pH.** Die Prognose berücksichtigt Malze, Hauptguss und
Restalkalität. Für zusätzliche Säure in der Maische zählt die
Pufferkapazität der Schüttung. Ohne ausreichende Malzdaten entfällt
die Prognose. Der tatsächliche pH lässt sich erst nach dem Einmaischen
messen.

**Nachguss.** Die Säuremenge richtet sich nach der Alkalinität.
Beim pH-Ziel berechnen wir die Änderung des Carbonatgleichgewichts
aus gemessenem pH und Ziel-pH.

**Geschmack.** Die Skalen zeigen die Beiträge der einzelnen Säuren.
Die Konzentration bezieht sich auf die
geplante Ausschlagmenge. Die Milchsäureschwelle von etwa 400 mg/l
kann je nach Bier und Verkoster variieren.

[Zielprofile · brau!magazin](https://braumagazin.de/article/von-der-wasseranalyse-zum-brauwasser/)
· [Maische-pH · MMuM](https://www.maischemalzundmehr.de/index.php?inhaltmitte=exp_maischph)
· [Malzpufferung · Riffe & Spencer](https://sonsofalchemy.org/wp-content/uploads/2019/01/GristpHBuff.pdf#page=16)
· [Carbonatsystem · USGS](https://pubs.usgs.gov/twri/twri9a6/twri9a66/twri9a_6.6.pdf#page=38)

### Wasserprofil und Aufbereitung

**Verschnitt.** Bei 25 % Osmosewasser verbleiben rechnerisch 75 % jedes
Rohwasserwerts und des RA-Zusatzes. Für Osmosewasser setzt das Modell
0 mg/l an.

**Wasserzielprofil.** Die Auswahl ändert den Rezeptstil nicht. Eine
manuelle Zuordnung zum Stil bleibt lokal gespeichert. Danach haben ein
vollständiges Rezeptziel und zuletzt ein eindeutig zugeordneter Stil
Vorrang. Ohne Treffer bleibt die Auswahl offen.

- Stilbereiche aus dem brau!magazin, Abschnitt 2.2. Für Natrium gilt
  der allgemeine Bereich aus Abschnitt 2.1.
- Bru’n Water 1.25, Blatt „4. Water Adjustment“, B84:H99. Die sechs
  Ionen sind Einzelziele. Dasselbe gilt für vollständige persönliche
  Brewfather-Rezeptziele. HCO₃ bezieht sich auf den Hauptguss.
  Die Restalkalität wird angezeigt, aber nicht zusätzlich optimiert.
- [WeldWerks, New England IPA](https://www.beerandbrewing.com/unlock-the-secrets-of-new-england-style-ipas)
  nennt 150–175 mg/l Chlorid und 75–100 mg/l Sulfat. Nur diese beiden
  Bereiche gehen als Mineralziele in den Vorschlag für Hazy IPA ein.

**Salze.** Je Gramm pro Liter steigt ein Ionenwert in mg/l um
1000 × Masse des Ions in der Formel / Molmasse des Salzes.
Kristallwasser gehört zur Molmasse. Für 1 g Calciumchlorid-Dihydrat auf
10 l folgen 100 × 40,08 / 147,01 = 27,26 mg/l Calcium und
100 × 70,90 / 147,01 = 48,23 mg/l Chlorid.

- Gips und Bittersalz liefern Calcium bzw. Magnesium und Sulfat.
- NaCl liefert Natrium und Chlorid, NaHCO₃ Natrium und Hydrogencarbonat.
- MgCl₂ · 6 H₂O liefert zwei Chloridionen, rund 349 mg Chlorid je g.
- Kreide zählt nur vollständig mit CO₂ gelöst. Ein Mol ergibt ein Mol
  Calcium und zwei Mol Hydrogencarbonat.

**Flüssiges Calciumchlorid.** Für 1 g Dihydrat benötigt man bei 33 Gew.-%
und 1,3148 g/ml rund 1,74 ml. Rechnung mit wasserfreiem CaCl₂ als Bezug
`(110,98 / 147,01) / (0,33 × 1,3148)`.

**Restalkalität.** Mit allen Ionen in mg/l ergibt sich die RA in °dH aus
`2,8 × HCO₃ / 61,02 − (Ca / 40,08 + Mg / 48,62) / (0,1783 × 3,5)`
plus RA-Zusatz. 61,02 mg/l Hydrogencarbonat ohne Härte ergeben 2,8 °dH.

**Säurestärke.** Für p in Gew.-%, Dichte ρ in g/ml und Molmasse M in g/mol
ergeben sich `10 × ρ × p / M` mmol/ml. Die Dichte bei 20 °C wird zwischen
Stützstellen linear interpoliert. Für Milchsäure mit 88 % gilt der
Mittelwert der Produktspezifikation. Mit h = 10 hoch −Ziel-pH gilt für
die Zahl wirksamer Protonen pro Molekül näherungsweise bei 25 °C

- Milchsäure, M = 90,08, Faktor `1 / (1 + 10^(3,86 − pH))`
- Salzsäure, M = 36,46, Faktor 1
- Schwefelsäure, M = 98,08, Faktor `1 + 1 / (1 + h / 0,01)`
- Phosphorsäure, M = 97,995, Faktor `(1 + 2b) / (h / 0,0069 + 1 + b)`
  mit b = 0,000000062 / h.

Für Phosphorsäure sind 0,5 bis 85 Gew.-% zulässig. Die Voreinstellung
beträgt 10 %. Bei 75 % enthält 1 ml der Lösung 1,58 × 0,75 = 1,185 g
H₃PO₄. Dieselbe Umrechnung gilt für beide Güsse und die pH-Korrektur.

- Brouwland, Brewferm Phosphorsäure, Sicherheitsdatenblatt § 9
  für 75 % bei 20 °C.
- JICA, Phosphoric Acid (20 °C), PDF-Seite 71 für die weiteren
  Stützstellen über 20 %.

Bei pH 5,4 liefert 1 ml Milchsäure 80 % mit ρ = 1,1848 rund
10,522 × 0,972 = 10,227 mEq. Ein mEq neutralisiert rechnerisch
61,02 mg Hydrogencarbonat. HCl bringt 35,45 mg Chlorid je mmol,
Schwefelsäure 96,06 mg Sulfat je mmol ein. Ausfällungen und tatsächliche
Malzpufferung bleiben unberücksichtigt.

**Vorschlag.** Der Rechner variiert den Osmoseanteil in 5-Prozent-Schritten
und die aktivierten Salze bis 1 g/l. Pro Vorschlag verwendet er höchstens
eine Säure für Hauptguss und Maische, ohne Kreide oder Natron
dagegenzusetzen. Ohne vollständiges Malzmodell endet die Wasserzugabe
beim verfügbaren Hydrogencarbonat. Die pH-Korrektur arbeitet separat
mit deinem Messwert.

Die Suche minimiert die Summe quadrierter Abstände außerhalb der Bereiche.
Die Divisoren für RA, Ca, Mg, Sulfat, Chlorid und Na sind 2, 25, 10, 50,
50 und 50. Bei Gleichstand bevorzugt sie geringeren Aufwand. Das ist eine
Näherung. „Eigene Zielbereiche“ öffnet die Tabelle für Minima und
Maxima. Bei Einzelzielen zählt die Abweichung vom angegebenen Wert.
Der Divisor für HCO₃ entspricht 2 °dH × 61,02 / 2,8 in mg/l.
Fehlende Ziele bleiben unbewertet.
Ein zweites Profil ersetzt den automatischen Osmoseverschnitt.
Bei Anteil f gilt für jeden Wert (1 − f) × A + f × B.
Für wasserfreies CaCl₂ gilt Dihydratmasse × 110,98 / 147,01.

**Interaktive Anpassung.** Ziehen, Antippen oder Pfeiltasten setzen einen
Wunschwert. Der Strich zeigt den Wunsch, die blaue Raute das Rechenergebnis.
Es gilt jeweils der zuletzt bediente Regler. „Berechnen“ und
„Zurücksetzen“ verwerfen den Wunschwert und berechnen die Empfehlung
aus dem Rohwasser mit den aktuellen Einstellungen neu.
Nach der Übernahme wechselt „Berechnen“ zu „Auf Rohwasser zurücksetzen“.
Damit entfernst du die übernommene Aufbereitung. Wasserprofile,
Einstellungen und der pH-Verlauf bleiben erhalten.

Das Wasserzielprofil liefert den Ausgangsvorschlag.
Beim Verschieben dienen die grünen Bereiche als Orientierung. Der Rechner
passt die Gaben der aktivierten Mittel an. Für einen Wasserwert teilt er
die gewünschte Änderung durch die Wirkung je Dosiseinheit. Bei der
Geschmacksskala sucht er den Anteil SO₄ / (SO₄ + Cl). 75 % entsprechen
dem Verhältnis 3:1. Die unten genannten Grenzen der Geschmacksskala
gelten unabhängig vom Bierstil.

Der Rechner bevorzugt die kleinste Abweichung vom Wunschwert. Bei
Gleichstand wählt er die geringere Änderung gegenüber dem Ausgangsvorschlag
mit den oben genannten Divisoren, danach den geringeren Aufwand.
Die Suche ist eine Näherung. Die pH-Prognose wird neu berechnet.

**Rohwasser.** In mEq/l ist K = Ca/20,04 + Mg/12,155 + Na/22,99 und
A = Cl/35,45 + SO₄/48,03 + HCO₃/61,02 für Ionenwerte in mg/l.
Die Teilbilanz 100 × (K − A) / (K + A) markiert Abweichungen über
10 % als Prüfanlass. Weitere Ionen können fehlen. Härte in °dH ist
2,8 × (Ca/20,04 + Mg/12,155). Alkalinität als mg/l CaCO₃ ist näherungsweise
50 × HCO₃/61,02. SO₄/Cl bezeichnet das Massenverhältnis im Gesamtwasser.

**Geschmackliche Tendenz.** Bei 45 mg/l Sulfat und 75 mg/l Chlorid ist
SO₄/Cl = 0,60. Die Raute liegt bei 45 / (45 + 75) = 37,5 % der Skala.
Die Mitte bedeutet gleiche Massenkonzentrationen. Chlorid kann die
Vollmundigkeit betonen, Sulfat einen trockeneren Eindruck. Das Verhältnis
allein erlaubt keine Vorhersage des Biergeschmacks.

Die Skala erscheint bei 25 bis 100 mg/l Chlorid nach Bru’n Water,
Water Knowledge. Das ServiceTool begrenzt sie zusätzlich auf höchstens
250 mg/l Sulfat anhand des Orientierungsbereichs im brau!magazin,
Von der Wasseranalyse zum Brauwasser, Tabelle 1. Bei 0 mg/l Chlorid
ist das Verhältnis undefiniert.

Die Hinweise beziehen sich auf das berechnete Brauwasser einschließlich
Verschnitt, Salzen und Säuren im Plan. Malz und Gärung verändern die
Gehalte im Bier. Die Bereiche aus dem
[brau!magazin, Abschnitt 2.1](https://braumagazin.de/article/von-der-wasseranalyse-zum-brauwasser/)
dienen der Orientierung.

- 50–100 mg/l Chlorid oder bis 100 mg/l Natrium können die Fülle betonen.
  Ab 300 mg/l Chlorid kann das Bier zusammen mit Natrium und Kalium
  salzig schmecken.
- 200–250 mg/l Sulfat können die Hopfenbittere verstärken.
- Bei Magnesium über dem allgemeinen Bereich von 0–20 mg/l kann der
  Eindruck säuerlich bis adstringierend werden. Der Bierstil spielt mit.

**Nachguss.** „Nachguss ansäuern“ verwendet das gewählte Wasser nach
Verschnitt sowie eine separat gewählte Säure und Konzentration.
Der Planungswert für die Alkalinität beträgt 25 mg/l als CaCO₃.
Die benötigten mEq/l ergeben sich aus der positiven Differenz zwischen
Ausgangs- und Zielalkalinität geteilt durch 50. In den Experteneinstellungen
lässt sich das Ziel ändern oder aus gemessenem Wasser-pH und Ziel-pH
berechnen. Für diese Alternative gilt im
geschlossenen Carbonatmodell bei etwa 25 °C für pH x und b = 10^(x − 10,33)
die Ladung q(x) = (1 + 2b) / (10^(6,35 − x) + 1 + b).
Für A = HCO₃-Äquivalent / 61,02 und w(x) = 1000 × (10^(x−14) − 10^(−x))
in mEq/l ergibt sich bei idealen Aktivitäten die Zielalkalinität
(A − w(Start)) × q(Ziel) / q(Start) + w(Ziel).
[USGS 6.6.5.B](https://pubs.usgs.gov/twri/twri9a6/twri9a66/twri9a_6.6.pdf#page=38).
Die Differenz in mEq/l geteilt durch mEq/ml ergibt ml/l.
CO₂-Austausch und andere Puffersysteme bleiben unberücksichtigt.

**Maische-pH.** Für jedes Malz zählt der pH in destilliertem Wasser.
Andernfalls gelten für Basismalz 6,156 − 0,255 × ln(EBC) mit Untergrenze
4,65, für Caramalz 6,069 − 0,289 × ln(EBC) und für Röstmalz 4,65.
Nur bei vollständiger Schüttung wird geschätzt. Zu
`−log10(Σ Massenanteil × 10^(−pH))` kommt
`0,013 × (1 + Hauptguss in l / kg) × RA in °dH / 2,8` hinzu.
Die MMuM-Beispielschüttung ergibt rechnerisch 5,471 bei RA null.
Der Artikel nennt 5,48. Beides sind Modellwerte.

**Schüttung.** Anteil = Einzelmasse / Gesamtmasse × 100.
Spätgaben bleiben für den ersten Maische-pH außen vor. Die Summe aller
Malze muss der Schüttung bis auf 1 g entsprechen. Fehlende Werte
unterdrücken die Prognose. Der Hinweis bei 350 EBC orientiert sich am
Übergang im MMuM-Modell und ist keine verbindliche Malzklassifizierung.

**Sauermalz.** Für 100 g bei 2 Gew.-% in 10 l ergeben sich 200 mg/l
Milchsäure. Wie bei MMuM ergibt das näherungsweise 200 / 90,08 =
2,22 mmol/l und eine Absenkung der rechnerischen RA um 6,22 °dH.
Einstellbar sind 1–3 %. Für die Säurewirkung zählt nur der Gehalt.
Der Ansatz normalisiert die pH-Anteile der übrigen Malze auf 100 %.
Die Maischedicke berücksichtigt das gesamte früh zugegebene Malz.

**Optimierung.** Bei vollständigem Malzmodell und freigegebener
Säure hat der Ziel-pH Vorrang vor den Mineralbereichen. Die Salze
richten sich nach den Wasserwerten. Der Rechner trennt zwei Gaben.

- Hauptguss. Die Säure reduziert die RA und damit den prognostizierten
  Maische-pH bis zum Ziel oder bis das Hydrogencarbonat verbraucht ist.
- Maische. Für die verbleibende Differenz gilt näherungsweise
  `ml = (pH nach Wasseraufbereitung − Ziel) × B / (mEq/ml)`.
  Gezählt wird die beim Einmaischen vorhandene Schüttung. Bei einem
  manuell eingestellten RA-Wert fällt die noch nötige Neutralisation
  des Hydrogencarbonats ebenfalls in die Maischegabe.

B folgt der Berechnung unter „Erste Gabe“. Der Ersatzwert 35 stammt
von Braukaiser (Gleichung 23).
Die Kombination mit der MMuM-Prognose ist ein Modell des ServiceTools.
Die Maischegabe verändert die RA des vorbereiteten Wassers nicht.
Chlorid und Sulfat aus beiden Gaben zählen zur Mineralbilanz.
Die Geschmacksbilanz erfasst beide Gaben und den Nachguss einmal.
Die Übernahme speichert das Maischeziel für die pH-Korrektur.

Ohne freigegebene Säure bewertet die Suche Abweichungen außerhalb
Ziel ± 0,1 mit Divisor 0,1. Die Anzeige markiert Abweichungen über
0,1 pH. Die Messung am Sud bleibt maßgeblich.

**Zugabezeitpunkt.** Standardmäßig erhalten Haupt- und Nachguss die gleiche
Salzmenge je Liter. Alternativ gehen die Salze nur in den Hauptguss.
In den Experteneinstellungen lassen sich einzelne Salze unabhängig davon
für die Würzepfanne zurückstellen. Bei 20 l Hauptguss und 10 l Nachguss ergeben
0,1 g/l Gips entweder 2 g und 1 g, 3 g im Hauptguss oder 3 g in der
Pfanne. Für die Maische zählen entsprechend 0,1, 0,15 oder 0 g/l.
Natron und gelöste Kreide bleiben im Hauptguss. RA und HCO₃ beziehen
sich auf dessen Wasser vor dem Einmaischen. Die übrigen Mineralwerte
beziehen sich auf das Gesamtwasser einschließlich der Pfannengaben.
Eine spätere Verdampfung ist darin nicht enthalten.

**Geschmackliche Auswirkungen.** „Bisher“ zählt Sauermalz, die übernommene
Säure im Haupt- und Nachguss und bestätigte pH-Gaben. Die Vorschau
zeigt den Wert nach Übernahme der vorgeschlagenen Wasseraufbereitung.
Die geplante Maischegabe bleibt in der Zugabentabelle sichtbar.
Sie zählt erst nach Bestätigung unter „Sud Kontrolle“.
Eine erneute Übernahme erhält die Messungen.
Pro mmol ergeben sich 89,072 mg Lactat, 35,45 mg
Chlorid, 96,06 mg Sulfat oder 94,97 mg Phosphat als PO₄-Äquivalent.

Für die Skala rechnet das ServiceTool Lactat in Milchsäure um.
Bei 4.249,1 mg Lactat und 45 l Ausschlagmenge ergibt sich
`4.249,1 × 90,08 / 89,072 / 45 ≈ 95,5 mg/l`. Die optionale geplante
Ausschlagmenge wird unter „Mein Sud“ gespeichert. Ohne sie erscheint
die Masse in mg, bei Milchsäure als Lactat.

Salzsäure trägt Chlorid bei, Schwefelsäure Sulfat und Phosphorsäure
Phosphat. Die neutralen Skalen zeigen nur den jeweiligen Säureeintrag.
Ihr Endwert passt sich der Menge an und ist keine Geschmacksschwelle.

Für Milchsäure im Bier nennt
[Bru’n Water](https://www.brunwater.com/water-knowledge) nach Briggs
et al. (1981) etwa 400 mg/l als Orientierung. Oberhalb der
Skala bleibt der berechnete Wert sichtbar. Das Modell nimmt vollständigen
Übergang an. Verluste, Ausfällungen und Gärungsbeiträge fehlen.
Der Eintrag allein erlaubt keine Geschmacksprognose.

**Quellen.** MMuM, Maische-pH, Gleichungen 2–6 und Wasserrechner § 6.2.
Braukaiser, Beer color to mash pH (v2.0), Gleichung 23.
USGS, Alkalinity Calculator. Bru’n Water, Water Knowledge und
5.5 Enhancements. brau!magazin, Von der Wasseranalyse zum Brauwasser.
CIAAW, Atommassen. CRC Handbook, Stoffdichten und Säurekonstanten.
FCC, Milchsäure 88 %. UCSD, pKa. Braukaiser, gelöste Kreide.

## Haupt- & Nachguss

Hauptguss = Schüttung × Liter pro kg. Gesamtbedarf = Pfannevollwürze
plus Schüttung × Treberverlust pro kg plus Totraum.
Nachguss = Gesamtbedarf − Hauptguss. Volumina auf gleicher Temperaturbasis.

**Beispiel.** 5 kg × 4 l/kg ergeben 20 l Hauptguss. Für 27 l in der Pfanne,
5 l Treberverlust und 1 l Totraum braucht man 33 l, davon 13 l Nachguss.

**Quellen.** American Homebrewers Association, Batch Sparging.
Braukaiser, Understanding Efficiency.

## Wasser mischen

Die Dichte ρ hängt von der Temperatur ab. Gesamtmasse = Zielvolumen ×
ρ(Ziel). Der heiße Massenanteil ist
`(Ziel − kalt) / (heiß − kalt)`. Jede Teilmasse durch ihre Dichte teilen.
Wärmeverluste und Änderungen der Wärmekapazität bleiben unberücksichtigt.

**Beispiel.** Für 20 l bei 65 °C mit 15 und 95 °C sind 62,5 % der Masse
heiß. Das entspricht etwa 12,75 l heißem und 7,36 l kaltem Wasser.

**Quellen.** UCLA, Specific Heat and Phase Changes. Oak Ridge National
Laboratory, Water Density. Dichteformel unter Volumen umrechnen.

## Einmaischtemperatur

Für Malz in kg und Wasser in l gilt näherungsweise
`T_Wasser = Ziel + 0,41 × Malz × (Ziel − T_Malz) / Wasser`.
Der Faktor 0,41 beschreibt die Wärmekapazität von Malz gegenüber Wasser.
Ein kalter Bottich kann zusätzlich Wärme aufnehmen.

**Beispiel.** 5 kg bei 20 °C und 20 l für 65 °C Maische erfordern
65 + 0,41 × 5 × 45 / 20 = 69,61 °C.

**Quellen.** Brewer’s Friend, Strike Water. American Brewers Guild,
Brewhouse Calculations, S. 6.

## Zubrühen

Zugabe in l = `(Wasser + 0,41 × Malz) × (Ziel − Ist) / (heiß − Ziel)`.
Wasser ist die schon enthaltene Wassermenge in l, Malz die Schüttung in kg.
Ohne Gefäß und Wärmeverluste gerechnet.

**Beispiel.** Bei 20 l und 5 kg von 62 auf 65 °C mit 98 °C heißem Wasser
ergeben sich 22,05 × 3 / 33 ≈ 2,00 l.

**Quellen.** Brewer’s Friend, Strike Water. American Brewers Guild,
Brewhouse Calculations.

## Earls Kochmaischverfahren

Schüttung und Hauptguss nach den beiden Prozentwerten teilen.
Maximal 80 % des Malzes und mindestens 2,5 l je kg im ersten Teil.
Die erste Wassertemperatur folgt der Einmaischrechnung.

**Zweiter Guss.** A = Liter im ersten Guss − Kochverlust + 0,41 × kg Malz 1.
Für das Rastziel T und alle Temperaturen in °C gilt

`T₂ = T + (0,41 × kg Malz 2 × (T − Malztemperatur) − A × (heiß − T)) / l Guss 2`

**Beispiel.** 5 kg mit 70 % im ersten Teil, 20 l hälftig, 20 °C Malz,
62 °C Ziel. Guss 1 braucht 68,03 °C. Bei 0,5 l Verlust und 98 °C heißer
Kochmaische ist A = 10,935. Guss 2 braucht rund 25,22 °C. Die Rechnung
vernachlässigt den Kessel. Die Rastzeiten sind einstellbare Rezeptwerte.

**Quelle.** Earl Scheid, Excel-Tabelle `Earl_Kochmaischverfahren.xls`.

## Bitterhopfen anpassen

Bei gleicher Ausnutzung soll die Masse an Alphasäure gleich bleiben.
Neue Masse = Rezeptmenge × Alpha im Rezept / Alpha im Vorrat.

**Beispiel.** 20 g mit 5 % enthalten 1 g Alphasäure. Bei 6 % sind dafür
16,67 g nötig. Das bildet die Bittergabe ab, nicht das Hopfenaroma.

**Quelle.** Brew Your Own, Hop Pairing & Substitution.

## Verdampfungsrate

Alle Volumina bei 20 °C. Volumenverlust durch Kochstunden teilen.
Für Prozent je Stunde zusätzlich mit 100 multiplizieren und durch
das Startvolumen teilen. Entnahmen verfälschen das Ergebnis.

**Beispiel.** Von 25 auf 22 l in 60 Minuten ergeben sich 3 l/h
und 3 / 25 × 100 = 12 %/h.

**Quelle.** brau!magazin, Berechnungen in der Brauerei.

## Stammwürze anpassen

Alle Volumina bei 20 °C. Der Extrakt bleibt beim Verdünnen und
Verdampfen erhalten. Für Startvolumen V, Messwert P und Ziel Z in °P gilt

`Zielvolumen = V × SG(P) × P / (SG(Z) × Z)`

Bei Verdünnung beträgt die Wasserzugabe `V × SG(P) × (P / Z − 1)`.
Beim Einkochen die Volumendifferenz durch die Verdampfungsrate in l/h
teilen und mit 60 multiplizieren. Die Rate gilt als konstant.

**Beispiel.** 25 l mit 14 °P auf 12 °P ergeben 4,40 l Wasser und
29,40 l Zielvolumen. SG siehe Dichte & Extrakt.

**Quellen.** American Brewers Guild, Brewhouse Calculations.
brau!magazin, Berechnungen in der Brauerei.

## Sudhausausbeute

Extraktmasse in kg = Ausschlagvolumen in l × Wasserdichte bei
Messtemperatur × SG × °Plato / 100. Durch die Schüttung in kg teilen
und für Prozent mit 100 multiplizieren. Die Wasserdichte nähert die
Wärmeausdehnung der Würze an.

**Beispiel.** 20 l bei 20 °C, 12 °P und 5 kg Malz ergeben
20 × 0,9982 × 1,04838 × 12 / 5 ≈ 50,23 %.

**Quellen.** brau!magazin, Berechnungen in der Brauerei.
American Brewers Guild, Brewhouse Calculations. Oak Ridge National Laboratory.

## Dichte & Extrakt

SG ist die relative Dichte. Für unvergorene Würze bei 20 °C gilt mit
P in °Plato und k = 227,1 / 258,2 näherungsweise

- `SG = 1 + P / (258,6 − k × P)`
- `P = 258,6 × (SG − 1) / (1 + k × (SG − 1))`
- °Brix = P × Würzekorrekturfaktor. Umgekehrt durch den Faktor teilen.

**Beispiel.** 12 °P entsprechen SG 1,04838 und bei Faktor 1,04 rund
12,48 °Brix. Die gerundete ASHRAE-Tabelle nennt SG 1,0485.

**Quellen.** American Brewers Guild, Brewhouse Calculations, S. 1.
MMuM, Refraktometer. ASHRAE, Beverages, Tabelle 1.

## Spindelkorrektur

Zuerst °Plato in SG umrechnen. Die Temperaturen für dieses Polynom
in °F einsetzen. T = 1,8 × °C + 32.

`F(T) = 1,00130346 − 0,000134722124 × T + 0,00000204052596 × T²`
abzüglich `0,00000000232820948 × T³`.

Korrigiertes SG = Messwert × F(Probe) / F(Kalibrierung).
Die Rückrechnung in °Plato steht unter Dichte & Extrakt.

**Beispiel.** SG 1,050 bei 25 °C und Kalibrierung bei 20 °C ergeben
rund 1,0512. Die Korrektur beruht auf einer Näherung für Wasser.

**Quellen.** BrewForge, Hydrometer Temperature Correction.
American Brewers Guild, Brewhouse Calculations.

## Refraktometer · Gärende

Beide Brixwerte durch den Würzekorrekturfaktor teilen. Mit Startwert A
und Endwert B berechnet die empirische lineare Terrill-Gleichung

`SG = 1 − 0,00085683 × A + 0,0034941 × B`.

**Beispiel.** 13 und 7 °Brix mit Faktor 1,04 ergeben SG 1,01281.
Die Umrechnung unter Dichte & Extrakt ergibt 3,28 °P scheinbaren
Restextrakt. Die Schätzung ist für das Gärende gedacht.

**Quellen.** MMuM, Refraktometer, Gleichung 2 nach Sean Terrill.
American Brewers Guild, Brewhouse Calculations.

## Temperatur umrechnen

°F = 1,8 × °C + 32. Umgekehrt °C = (°F − 32) / 1,8.
Kelvin = °C + 273,15. Umgekehrt 273,15 abziehen.

**Beispiel.** 20 °C entsprechen 68 °F und 293,15 K.

**Quelle.** NIST, SI Units – Temperature.

## Volumen umrechnen

Bei gleicher Masse gilt Zielvolumen = Messvolumen × Dichte am Messpunkt
/ Dichte am Zielpunkt. Näherung für Wasser in kg/l mit T in °C

`ρ = 1 − (T + 288,9414) × (T − 3,9863)² / (508929,2 × (T + 68,12963))`.

**Beispiel.** 100 l bei 100 °C ergeben bei 20 °C etwa
100 × 0,9581 / 0,9982 = 95,98 l. Würze kann abweichen.

**Quelle.** Oak Ridge National Laboratory, Water Density.

## Alkohol & Vergärung

Mit Stammwürze P und scheinbarem Restextrakt S in °P gilt näherungsweise

- Tatsächlicher Restextrakt R = 0,1808 × P + 0,8192 × S.
- Alkohol in Vol.-% = (P − R) / (2,0665 − 0,010665 × P) / 0,795.
- Scheinbarer Vergärungsgrad = 100 × (1 − S / P).
- Tatsächlicher Vergärungsgrad = 100 × (1 − R / P).

**Beispiel.** P = 12 und S = 2,4 ergeben 80 % scheinbaren und
65,54 % tatsächlichen Vergärungsgrad. Die vereinfachte Alkoholrechnung
ergibt 5,10 Vol.-%. Mit genaueren Dichten nennt das brau!magazin 5,07.

**Quellen.** MMuM, Spindelrechner, Gleichungen 1–5.
brau!magazin, Einfache Berechnung des Alkoholgehalts, Beispiel 04.

## Karbonisierung · ausgegoren

Für vollständig ausgegorenes, drucklos vergorenes Bier. Das Rest-CO₂
wird bei 0 bar Überdruck für die höchste Temperatur seit Gärende geschätzt.
Formel siehe CO₂-Gehalt. D = Zielwert − Rest-CO₂ in g/l, V = Bier in l.
Das Modell rechnet mit rund 0,5 g CO₂ pro g vergärbarem Extrakt.

- Haushaltszucker in g = V × D / 0,5.
- Speise mit Stammwürze P und gleichem Endvergärungsgrad wie der Sud.
  R ist der tatsächliche Restextrakt aus Alkohol & Vergärung.
  Ertrag in g/l = 10 × 0,9982 × SG(P) × (P − R) × 0,5.
- Speise in l = V × D / (Ertrag − Zielwert). So zählt auch das zusätzliche
  Volumen der Speise. Der Ertrag muss den Zielwert übersteigen.

**Beispiel.** 20 l bei 20 °C und Ziel 5 g/l ergeben mit 1,658 g/l
Rest-CO₂ rund 134 g Haushaltszucker. Gärreste und tatsächlicher
CO₂-Verlust können die Rechnung verändern.

**Quellen.** Braukaiser, Kräusening. MMuM, Speise- und Spindelrechner.
American Brewers Guild, Brewhouse Calculations.

## Spundungsdruck

Für Kohlendioxid im Gleichgewicht mit dem Bier und Temperatur T in °C
gilt `k = 10 × exp(−10,73797 + 2617,25 / (273,15 + T))`.
Überdruck in bar = Ziel-CO₂ in g/l / k − 1,013. Der angenommene
Umgebungsdruck beträgt 1,013 bar.

**Beispiel.** Bei 20 °C und 5 g/l ergeben sich rund 2,04 bar Überdruck.

**Quellen.** Braukaiser, Carbonation Tables. MMuM, Speiserechner.

## CO₂-Gehalt

Mit Temperatur T in °C und Überdruck p in bar gilt im Gleichgewicht
unter CO₂ bei 1,013 bar Umgebungsdruck

`CO₂ in g/l = (p + 1,013) × 10 × exp(−10,73797 + 2617,25 / (273,15 + T))`.

**Beispiel.** 20 °C und 1 bar Überdruck ergeben etwa 3,29 g/l.

**Quellen.** Braukaiser, Carbonation Tables. MMuM, Speiserechner.
