# ServiceTool-Anleitung

## Erste Schritte

Öffne **Assistenten** und wähle, was du vorhast. Lass während des Assistenten
nur den gewünschten Brautomat angeschlossen.

- **Brautomat einrichten:** Per USB anschließen. Du kannst eine vorhandene
  Einrichtung weiterverwenden oder den Brautomat komplett neu einrichten.
  Bei der Neueinrichtung werden nach Bestätigung Einstellungen, WLAN-Daten
  und Dateien gelöscht. Ist der Brautomat im WLAN erreichbar, kannst du
  vorher ein Konfigurationsbackup erstellen. Fehlt die WLAN-Verbindung,
  kannst du sie vor dem Backup per USB einrichten. Nach dem Löschen
  installiert ServiceTool die Firmware und führt dich durch die
  WLAN-Einrichtung. Anschließend kannst du das Webinterface öffnen.
- **Firmware aktualisieren:** Per USB oder WLAN verbinden. Bei kompatibler
  Firmware bestimmt **Testversionen** am Brautomat den Zielkanal. Aus steht
  für Release, ein für Development. Der Assistent zeigt Zielversion, Kanal
  und Updateweg. Ein Kanalwechsel kann auch bei gleicher Versionsnummer
  eine USB-Installation erfordern. Bei reinem USB-Zugriff auf IDF6 hilft
  der Assistent bei der WLAN-Einrichtung, um den Kanal abzufragen.
- **Firmware migrieren:** Per USB anschließen. Für Sicherung und
  Wiederherstellung muss der Brautomat im Netzwerk erreichbar sein.
  Der Assistent führt durch Backup, Flash und Restore.
- **Backup erstellen:** Sichere die Gerätekonfiguration über WLAN. Bei
  Bedarf hilft dir der Assistent, das WLAN per USB einzurichten. ServiceTool
  speichert die Sicherung lokal und zeigt den Dateipfad an.

Das Konfigurationsbackup umfasst Einstellungen und Daten, die der Brautomat
über seine API bereitstellt. Ein vollständiges Flash-Abbild umfasst weitere
Speicherbereiche.

Unter **Einstellungen** lässt sich **Beim Öffnen Assistenten anzeigen**
abwählen.

### Wo finde ich was?

- **Brautomat** enthält Gerät & Verbindung, Firmware, Sicherungen,
  Explorer und Service. Wartung und Migration findest du unter Firmware.
- **Brautag** enthält Mein Sud, Maischeplaner, Brauwasser Aufbereitung,
  Sud Kontrolle und die weiteren Braurechner.
- Die **Einstellungen** findest du unten in der Seitenleiste.
  Über **Schnellzugriff bearbeiten** wählst du persönliche Favoriten.
  Bei eingeklappter Seitenleiste öffnet das Lesezeichen die Auswahl.

Die Suche in der Hilfe durchsucht Überschriften und Kapiteltexte.
Für den Brautag findest du den Ablauf hier im Einstieg. Der
[Maischeplaner](#maischeplaner) hat ein eigenes Kapitel.

### Die Kopfzeile lesen

Oben rechts stehen die Verbindungsanzeigen, die Hilfe und bei aktivierten
Geräteprofilen die Geräteauswahl. Kontrolliere das Ziel vor jeder Übertragung.

Die Vor- und Zurück-Schaltflächen unten in dieser Hilfe
wechseln das Kapitel. Auf schmalen Fenstern steht die Kapitelübersicht über dem
Text.

### Zwei unterschiedliche Updates

**Firmware** aktualisiert den Brautomat. **Auf Updates prüfen** unter
**Einstellungen** prüft das ServiceTool auf deinem Computer.

### Brautag mit oder ohne aktiven Sud

**Brauwasser Aufbereitung** und **Sud Kontrolle** kannst du direkt nutzen.
Ohne aktiven Sud bleiben deine Eingaben bis zum Neuladen oder Sudwechsel
erhalten. Für eine gemeinsame Rezeptbasis beginne mit **Mein Sud**.

1. Wähle eine Quelle. Du kannst einen Sud manuell anlegen, aus KBH2,
   einer MMuM-JSON-Datei oder Brewfather laden oder mit einem Plan aus
   **Inventar** oder **Entwürfe** beginnen. Bei Brewfather wählst du
   zwischen Rezepten und Suden. Für die spätere Messwertübertragung
   brauchst du den zugehörigen Brewfather-Sud.
2. Prüfe Hauptguss, Nachguss, Schüttung und geplante Ausschlagmenge.
   Ergänze fehlende Werte, insbesondere bei einem vorhandenen Maischeplan.
3. Prüfe unter **Maischeplan** die Zuordnung. Bei mehreren passenden
   Plänen ist der jüngste vorausgewählt, sofern du noch keinen festgelegt
   hast. Du kannst einen anderen Plan verknüpfen, **Aus Rezept erstellen**
   wählen, wenn ein Rezept vorliegt, oder **Ohne Maischeplan** fortfahren.
4. Klicke auf **Sud übernehmen**. Kontrolliere den aktiven Sud neben der
   Überschrift. Ändere schreibgeschützte Rezeptwerte in **Mein Sud** und
   übernimm die Änderungen dort.

**Neuer Sud** öffnet ein leeres Formular. **Verwerfen** verwirft die
Bearbeitung. **Sud abwählen** entfernt nach Bestätigung die Messwerte,
Aufbereitung, den pH-Verlauf und den Hefebestand des aktiven Sudes.
Dabei wird keine neue Sicherung angelegt.

### Brauwasser Aufbereitung

1. Wähle dein **Rohwasser**. Unter **Wasserprofile bearbeiten** kannst du
   eine Analyse eingeben oder ein Profil aus KBH2 oder Brewfather laden.
   Prüfe und speichere die Werte. Der Rechner verwendet die lokale Kopie.
   Über **Aktualisieren** kannst du die Quelldaten erneut abrufen.
2. Prüfe das **Wasserzielprofil**. Du kannst es unabhängig vom Bierstil
   wählen oder über **Eigene Zielbereiche** anpassen.
3. Lege unter **Aufbereitung konfigurieren** die verfügbaren Salze,
   die Säure für den Hauptguss und bei Bedarf die Ansäuerung des
   Nachgusses fest. Prüfe die Konzentrationen deiner Präparate.
4. Klicke auf **Berechnen**. Die Tabelle zeigt die Zugaben je Schritt.
   Verschiebe die blauen Rauten im Diagramm, um die Empfehlung anzupassen.
   Alle betroffenen Werte und Zugaben ändern sich mit. Erneutes Berechnen
   startet wieder beim Rohwasser.
5. Mit **Aufbereitung übernehmen** fließen die Zugaben für Haupt- und
   Nachguss in die Säurebilanz ein. **Auf Rohwasser zurücksetzen** entfernt
   die übernommene Aufbereitung. Erfasste pH-Korrekturen bleiben erhalten.

Die Maische-pH-Prognose setzt ausreichende Malzdaten voraus. **Maische
(Plan)** ist ein Vorschlag. Erst die bestätigte Gabe in der Sud Kontrolle
zählt zur Bilanz. Die Anzeige in mg/l bezieht sich auf die geplante
Ausschlagmenge. Die Geschmacksschwelle von etwa 400 mg/l gilt nur für
Milchsäure.

### Sud Kontrolle

1. Wähle unter **pH-Korrektur** zuerst den Prozess. Prüfe Ziel-pH, Säure
   und Konzentration. Gib den gemessenen pH ein. Bestätige eine Zugabe
   erst, wenn du sie vorgenommen hast. Trage die nächste Messung im
   selben Prozess ein, um die Wirkung im Verlauf zu sehen. Über die
   Symbole in der Zeile kannst du Einträge ändern oder löschen.
2. Erfasse bei **Pfannevoll** und **Kochende** das abgelesene Volumen,
   die tatsächliche Würzetemperatur und den temperaturkorrigierten
   Extrakt in °P. Ersetze die Vorgaben von 50 °C und 75 °C durch deine
   Messwerte. Das ServiceTool rechnet das Volumen auf 20 °C um.
3. Für die Sudhausausbeute verwende zusammengehörige Messwerte bei
   Kochende vor der Heißtrubabscheidung. Die Verdampfung lässt sich nur
   aus Messungen vor der Zugabe von Wasser oder Eis bestimmen.
4. Über **Verdünnen & Kühlen** wählst du die gewünschte Funktion.
   Prüfe das aktuelle Würzevolumen, die Stammwürze und die für die
   Berechnung angezeigten Temperaturen.

Für KBH2 überträgst du die angezeigten Werte von Hand. Das ServiceTool
schreibt nicht in die KBH2-Datenbank. Bei einem verknüpften Brewfather-Sud
prüfst du die Werte über **Brewfather · Vergleichen**. Die Übertragung
erfordert deine Bestätigung und die Berechtigung `batches.write`.

### Braurechner

Wähle links den Rechner aus der passenden Rubrik. Rechts stehen Eingaben und
Ergebnis. Unter **Quellen → Berechnung** findest du Rechenweg und
Grundlagen. In der Wasseraufbereitung und der Sud Kontrolle öffnet **?**
die Hinweise zur Berechnung.

## Geräte & WLAN

Bei einer Direktverbindung gilt `http://brautomat.local` als Standard.
Ist ein USB-Port ausgewählt, bestimmt der dort erkannte Brautomat das
Ziel. ServiceTool prüft dann dessen gemeldete IP-Adresse. Unter
**Einstellungen** kannst du für mehrere gespeicherte Verbindungen
**Geräteprofile aktivieren**.

### Den Verbindungsstatus verstehen

- **Online · Kein Prozess aktiv:** Der Brautomat ist per HTTP erreichbar und
  meldet keinen aktiven Prozess.
- **Online · Prozessstatus unbekannt:** Das Gerät ist erreichbar, aber sein
  Prozesszustand konnte nicht ermittelt werden. Das bestätigt keinen
  Ruhezustand.
- **Online** mit Prozessangabe: Ein Maisch- oder Fermenterprozess wurde
  gemeldet.
- **Seriell verbunden:** Das ServiceTool hat das Gerät über USB erkannt. Das
  bedeutet nicht, dass es über WLAN erreichbar ist.
- **Kein Gerät:** Verbindung und Auswahl prüfen.

### WLAN einrichten

1. Wähle das Gerät und unter **Gerät & Verbindung** den COM-Port.
2. Klicke im WLAN-Bereich auf den Scan-Pfeil. Warte auf das Ende des Scans.
3. Wähle dein Netzwerk aus oder trage die SSID ein. Gib das Passwort ein.
   Mit dem Auge neben dem Feld kannst du es anzeigen und wieder verbergen.
4. Klicke auf das Speichersymbol. Das Gerät übernimmt die Zugangsdaten und
   startet neu.
5. Warte den Neustart ab und prüfe die Verbindung erneut. Kontrolliere die URL,
   falls das Gerät weiterhin nur seriell erkannt wird.

**WLAN Reset** setzt die WLAN-Konfiguration zurück. Verwende diese Aktion nicht
als Ersatz für einen erneuten Scan.

### Zwischen Geräten wechseln

Die Auswahl **Aktives Gerät** schaltet das gespeicherte Paar aus COM-Port und
URL um. Du kannst eigene Profilnamen vergeben. Ohne eigenen Namen heißt ein
einzelnes Profil **Brautomat**; bei mehreren Profilen werden **Master** und
**worker1**, **worker2** usw. verwendet.

Neue Geräte richtest du unter [Einstellungen → Geräte](#einstellungen) ein.
Während laufender Geräteaktionen kann ein Profilwechsel gesperrt sein. Warte den
Abschluss ab.

### Ein neues Gerät hat noch kein WLAN

Schließe das neue Gerät zunächst per USB an. Speichere sein Profil mit dem
erkannten COM-Port und der URL, die du für dieses Gerät verwenden möchtest.
Anschließend wählst du dieses Profil und richtest dessen WLAN ein.

Das Speichern einer URL im ServiceTool ändert nicht den Netzwerknamen des
Brautomaten. Die eingetragene Adresse muss zur tatsächlichen Gerätekonfiguration
passen. Verwende bei mehreren Geräten eindeutige Adressen.

Wähle einen anderen COM-Port, um ihn für die aktuelle Sitzung zu verwenden.
Sobald USB und die Profiladresse zum selben Brautomat gehören, kannst du mit
**COM-Port im Profil speichern** die Auswahl dauerhaft übernehmen. Beim
Profilwechsel oder Neustart gilt wieder der gespeicherte Port.

## Firmware

### Ein Firmwarepaket auswählen

1. Öffne **Firmware** und kontrolliere oben das aktive Gerät und dessen Version.
2. Wähle **Latest Release ESP-IDF6** oder **Latest Development ESP-IDF6**.
   Für das alte Layout stehen **EOL Release ESP-IDF5 V 1.66** und
   **EOL Development ESP-IDF5 V 1.66** zur Auswahl.
   Prüfe vor der Installation, ob das Speicherlayout zum Gerät passt.
3. Bei **Special Version** wähle zusätzlich einen der angebotenen Stände.
   Achte auf die Versionsangabe, wenn mehrere Einträge zum selben Stand
   erscheinen. Mit **Open directory** wählst du ein lokales Paketverzeichnis.
4. Warte, bis die Paketprüfung abgeschlossen ist. Eine angezeigte Adresse allein
   bedeutet noch nicht, dass das Paket vollständig und installierbar ist.

Das Feld **Paketquelle URL / Verzeichnis** zeigt bei Onlinepaketen die
Downloadbasis. Diese Adresse kann im Browser ohne Dateinamen einen Fehler 404
liefern. Entscheidend ist die Paketprüfung im ServiceTool. Du musst die Adresse
nicht von Hand umschreiben.

### Per USB installieren

1. Beende laufende Brau- und Fermenterprozesse. Wähle unter
   **Gerät & Verbindung** den richtigen COM-Port und lass die Verbindung prüfen.
2. Wähle unter **Firmware** das Zielpaket und die Flash-Baudrate.
   **Flash löschen** und **Dateisystem überschreiben (LittleFS)** sind
   standardmäßig aus. Löschen entfernt Einstellungen und Dateien. Die
   LittleFS-Option schreibt das Dateisystem aus dem Paket.
3. Bei einer der beiden Optionen bietet ServiceTool direkt ein
   **Konfigurationsbackup** an. Dafür muss der USB-Brautomat auch über das
   Netzwerk erreichbar sein. Bei Bedarf führt **WLAN für Sicherung
   einrichten** zur WLAN-Einrichtung und zurück zum ausgewählten Paket.
4. Starte die Installation und halte USB und Stromversorgung verbunden.
   Prüfe danach Firmwareversion, Verbindung und Webinterface.

Die Optionen sind unabhängig. Bei aktiviertem **Flash löschen** und
ausgeschaltetem **Dateisystem überschreiben (LittleFS)** bleibt das
Dateisystem nach der Installation leer. Sind beide Optionen aus, bleiben
Einstellungen und Dateien bei passenden Paketen erhalten.

Für einen unterstützten Layoutwechsel mit Sicherung und Wiederherstellung
verwende [Assistenten → Firmware migrieren](#migration).

Steht auf dem Button **Hauptfirmware reparieren**, ist die ServiceApp aktiv.
Dann wird die Hauptfirmware über WLAN repariert; dies ist kein USB-Wechsel auf
eine andere Firmwaregeneration. Lies dazu [Wartung](#service).

### Über WLAN aktualisieren

1. Prüfe, dass das Gerät **Online** ist und keinen aktiven Prozess meldet.
2. Klicke im Abschnitt **Veröffentlichte Firmware aktualisieren** auf
   **Nach Firmware-Update suchen**. Diese Aktion sucht auf GitHub nach einer
   veröffentlichten Firmware; sie verwendet nicht das oben ausgewählte Paket.
3. Vergleiche im Dialog die aktuelle und die angebotene Firmwareversion.
4. Starte das angebotene Update erst nach dieser Kontrolle. Bei aktivem oder
   unbekanntem Prozesszustand bleibt der Start gesperrt.

### Ein heruntergeladenes ZIP verwenden

Entpacke das Firmwarepaket zuerst. Wähle **Open directory** und über das
Ordnersymbol das passende Verzeichnis mit den Firmwaredateien. Ein ZIP-Archiv
selbst ist kein Paketverzeichnis. Fehlen Dateien oder kann die Version nicht
bestimmt werden, lies die Fehlermeldung, statt Dateien verschiedener Versionen
zu mischen.

### Webdateien aktualisieren

Wähle ein Firmwarepaket, das zur installierten Firmwaregeneration passt.
Klicke dann auf **Webdateien aktualisieren**. Der Brautomat muss über WLAN
erreichbar sein. Diese Aktion
aktualisiert die Browseroberfläche und Sprachdateien, nicht die Hauptfirmware.

Wähle dafür eine Repository-Paketquelle. Bei **Open directory** sind das
separate Webdateien-Update und die Sprachinstallation nicht verfügbar.

### Die Brautomat-Websprache ändern

Wähle unter **Brautomat Websprache** eine angebotene Sprache und klicke auf
**Sprache wechseln**. Die Sprachdateien stammen aus der ausgewählten
Paketquelle. Fehlt die Liste, prüfe Paketversion und Verbindung und beachte die
Fehlermeldung.

Wähle auch hier eine Paketquelle, die zur installierten Firmwaregeneration
passt. Die Sprache des ServiceTools selbst stellst du unter **Einstellungen**
um.

## Maischeplaner

Wenn du in **Mein Sud** einen Plan zugeordnet hast, prüfe beim Öffnen
den gewählten Stand. Du kannst auch direkt im Maischeplaner beginnen.

### Einen Plan bearbeiten

Öffne **Brautag → Maischeplaner**. Links findest du Quellen und Bausteine,
in der Mitte den ausführbaren Plan. Rechts bearbeitest du die Eigenschaften
des markierten Schritts. Darunter liegt das **Dock**. Zeige mit der Maus auf
ein Symbol, um seine Funktion zu sehen.
Deaktivierte Buttons sind hellgrau, Löschen ist rot.

1. Lade einen Plan aus einer Quelle oder beginne mit **Neuer Plan**.
2. Gib oben einen Namen ein.
3. Ziehe Bausteine, Aktoren oder Profile von links an die gewünschte Stelle.
   Ein Klick fügt ihn wie **Einf** hinter dem markierten Schritt ein; ohne
   Markierung am Ende. Bei einer Markierung im Dock wird dort eingefügt.
4. Ziehe vorhandene Schritte an eine andere Position.
5. Prüfe den Plan und speichere einen Entwurf, bevor du ihn überträgst.

**Rückgängig** und **Wiederholen** betreffen Änderungen am geöffneten Entwurf.
Sie machen weder Datei-Löschungen noch Übertragungen auf ein Gerät rückgängig.

Die Rubriken im Schnellstart lassen sich über ihre Überschrift ein- und
ausklappen, auch per Touch oder mit Enter/Leertaste. Der Zustand bleibt während
der Sitzung beim Bearbeiten und beim Sprachwechsel erhalten.

Mit **Einf** fügst du eine neue Rast hinter dem markierten Schritt ein;
ohne Markierung am Ende. **Entf** löscht markierte Tabellenzeilen. In einem
Eingabefeld bearbeitest du mit der Tastatur weiterhin dessen Inhalt.
Dialoge schließt du über das **X oben rechts**. Bei ungespeicherten
Planänderungen erscheint beim Planwechsel eine Rückfrage.

### Einen Plan manuell erstellen

Unter **Schritte** stehen **Rast**, **Kochen**, **Hopfengabe** und **Zutaten**.
Eine Rast lässt sich in den Eigenschaften über **Vorlage** vorbelegen, etwa
als Einmaischen, Maltoserast, Kombirast, Verzuckerung, Abmaischen oder
Nachisomerisierung. Für Nachisomerisierung gelten **0 °C und eine Dauer
größer als 0 min**.
Die Vorlage übernimmt die Nachisomerisierungsdauer aus den Maischeplan
Eigenschaften; ist diese 0, wird 1 min vorbelegt. Bei anderen Rasten bleiben
Name, Temperatur und Dauer frei bearbeitbar.

Hopfengaben bieten die Vorlagen **Hopfengabe** (Standard),
**Vorderwürzenhopfung** und **Whirlpoolhopfung**. Die Temperatur wird aus
den jeweiligen Importvorgaben übernommen. Dauer und Position bleiben erhalten.

Für Hopfengaben und Zutaten kannst du Name und Menge eingeben; bei Zutaten
zusätzlich die Einheit. **Dauer min** bleibt die Dauer des jeweiligen
Brautomat-Schritts. Die Schritte laufen in der Reihenfolge der Tabelle ab.
Es gibt keine automatische Umsortierung oder Umrechnung auf einen Zeitpunkt
vor Kochende.

Mit **Shift + Klick** markierst du einen Bereich, mit **Strg + Klick**
einzelne zusätzliche Schritte oder wählst sie wieder ab. Ziehe eine markierte
Zeile, um die gesamte Auswahl innerhalb des Plans oder ins Dock zu verschieben.
Die Reihenfolge bleibt erhalten. **Entf** oder der Löschbutton in den
Eigenschaften löscht die Auswahl. **Rückgängig** nimmt die Gruppenaktion zurück.
Die Auswahl gilt jeweils innerhalb der Plantabelle oder des Docks.

### Quellen und Einstellungen

- **Inventar:** Maischepläne im Ordner `Rezepte` und seinen
  Unterordnern. `..` führt zurück, höchstens bis `Rezepte`. Ordnerverwaltung
  erfolgt im Explorer. Andere JSON-Dateien werden hier ausgeblendet.
  Die Spaltenköpfe sortieren die Liste; Pfeile zeigen die Sortierrichtung.
- **Entwürfe:** lokal gespeicherte Arbeitsstände einschließlich Dock und
  gespeicherter Gerätekonfiguration.
- **Brewfather:** Rezepte oder Sude aus deinem Konto. Die Suche filtert die
  bereits geladenen Einträge; **Weitere laden** ruft weitere Einträge ab.
- **kleinerBrauhelfer2:** Rezepte aus der eingestellten SQLite-Datenbank,
  nur lesend.
- **Datei Import:** Öffnet direkt die Dateiauswahl. Unterstützt werden JSON-
  Exporte von Brautomat, MaischeMalzundMehr, Brewfather, kleinerBrauhelfer2 und
  ServiceTool-Entwürfe. Das Format wird automatisch erkannt. Andere JSON-Dateien
  wie Konfigurationen sind keine Rezeptdateien.
- **Pläne auf dem Gerät:** JSON-Pläne aus `/Rezepte` des aktiven Geräts.
  Die Quelle ist nur bei verfügbarer Netzwerkverbindung sichtbar. Eine
  gespeicherte Konfiguration allein ist keine Geräteverbindung.

Unter **Einstellungen → Rezeptquellen** hinterlegst du Brewfather User ID und
API Key sowie den Pfad zur KBH2-Datenbank. Klicke auf das Speichersymbol oben
bei Sprache und Debug-Ausgabe. Ein gespeicherter Schlüssel wird mit
**Gespeichert** gekennzeichnet. Das Auge neben dem Feld zeigt ihn an und
verbirgt ihn wieder; der Papierkorb entfernt ihn. Nach dem Speichern bleibt
der Schlüssel wieder verborgen.

Die **Importvorgaben** legen Koch-, Abmaisch-, Vorderwürze- und
Whirlpooltemperatur fest. Ohne eigene Vorgaben gelten 100 °C für Kochen,
78 °C für Abmaischen, 75 °C für Vorderwürzenhopfung und 80 °C für Whirlpool.
Die Vorgaben wirken beim Import, nicht nachträglich auf geöffnete Entwürfe.

### Sude aus kleinerBrauhelfer2 auswählen

Wähle über **Alle**, **Rezept**, **Gebraut** und **Abgefüllt** die gewünschten
Stadien. **Merkliste** schränkt diese Auswahl auf in kbh2 vorgemerkte Sude ein;
der Filter ist zunächst ausgeschaltet. **Sude suchen** filtert zusätzlich nach
Sudname oder Sudnummer.

Die Tabelle zeigt **Sud**, **Braudatum**, **Erstellt** und **Gespeichert**.
**Gespeichert** ist das Datum der letzten Speicherung in kbh2. Ein Klick auf
einen Spaltenkopf sortiert, der Pfeil zeigt die Richtung. Ein Klick auf den
Sudnamen importiert den Sud. Die SQLite-Datenbank bleibt unverändert.

### Eigenschaften und Aktoren

Ein Klick auf eine Planzeile öffnet deren Eigenschaften: **Rast**, Temperatur,
Dauer und **Automatisch fortsetzen**. Die grüne Diskette rechts oben neben
**Eigenschaften** übernimmt die Eingabe, ohne einen Entwurf zu speichern.
In der Spalte **autonext** bedeutet der
grüne Pfeil automatisches Fortsetzen, das rote Dreieck einen manuellen
Übergang. Temperatur wird in °C, Dauer in Minuten angegeben.

Neue Aktorschritte werden mit **0 °C und 0 min** vorbelegt. Andere Werte
bleiben bearbeitbar, können aber zusätzliche Temperatur- oder Warteabläufe
auslösen. **Profilwechsel** sind dagegen fest auf **0 °C und 0 min** gesetzt.
Abweichende Werte in einem geöffneten Plan werden mit einem Hinweis korrigiert;
der Arbeitsstand gilt dann als geändert. **Automatisch fortsetzen** bestimmt
weiterhin, ob der nächste Schritt ohne Benutzerfreigabe folgt.

Bei erkannten Aktorschritten wählst du **ON** oder **OFF**. Für lokale
PWM-Aktoren steht zusätzlich **PWM %** mit ganzzahliger Leistung von 0 bis 100
zur Verfügung. Beispielsweise wird 37 % als `Ruehrwerk:37` gespeichert.
Die Konfiguration bestimmt, welche Aktoren PWM unterstützen. Ohne vollständige
Geräteinformationen müssen die Befehle gegen das Zielgerät geprüft werden.

Über **Maischeplan Eigenschaften** in der Werkzeugleiste erreichst du Kochdauer
und
Nachisomerisierung. Diese Planangaben ersetzen keine Bearbeitung der einzelnen
Schritte; ihre Änderung berechnet die Schrittfolge nicht automatisch neu.

Die Planeigenschaften enthalten auch die untere und obere Temperaturgrenze
des **Enzym-Limiters**. Temperaturen werden als ganze Gradwerte übernommen.
Weicht die Summe der Kochschritte von der eingetragenen Kochdauer ab, zeigen
die Eigenschaften und **Plan prüfen** einen Hinweis. Dieser verändert den
Plan nicht. Bei Kochdauer **0** wird kein solcher Hinweis ausgegeben.

Bei eingeschalteter **Debug-Ausgabe** zeigt der separate Abschnitt **Status**
unter dem Planer die Importdaten der markierten Schritte. Mit dem roten
Papierkorb leerst du nur diese Anzeige; die Importdaten im Plan bleiben
erhalten. Das Kopieren-Symbol übernimmt den angezeigten Text in die
Zwischenablage. Beim Wechsel der Auswahl aktualisiert sich die Anzeige.

### Kessel, Profile und Befehlsnamen

Einen allgemeinen Baustein „Sonderbefehl“ gibt es nicht. Ziehe den betreffenden
Aktor, Kessel oder das Profil aus der linken Leiste in den Plan.

Bei **Kesseln** wählst du Ausgangsleistung und ON/OFF beziehungsweise 0–100 %.
Maische, Sud und HLT bieten zusätzlich **Leistung ab Übergang**. Der
Schnellstart erzeugt `MAISCHETHRESOUT`, `SUDTHRESOUT` oder `HLTTHRESOUT`.
Der Wert von 0 bis 100 % setzt die feste Kochleistung ab dem eingestellten
Übergang zum Kochen, unabhängig von der allgemeinen Leistungsbegrenzung.
Beispiel: Aufheizen mit 100 %, anschließend Kochen mit `MAISCHETHRESOUT:80`.
Der Befehl verändert und speichert die Gerätekonfiguration.
Dies setzt die Firmware-Erweiterung für den jeweiligen Kessel voraus.
Bestehende Aliase wie `IDSTHRESOUT` und `<Kesselname>THRESOUT` werden erkannt
und beim Ändern der Leistung beibehalten. Bei Auswahl der Funktion gilt
Dauer 0 min und automatisches Fortsetzen; Dauer und Aktion sind ausgeblendet.
Verfügbar sind
nur aktivierte Maische-, Sud- und Nachgusskessel. Der Fermenter gehört nicht
zu den auswählbaren Geräten eines Maischeplans.

Profile fügst du ausschließlich über **Profile** im Schnellstart hinzu.
Die Kesselfunktion bietet keinen Wechsel zu einem Profilbefehl.

Bei **Profilen** wählst du Zielkessel und Profilname. Importierte Aliase wie
`IDS`, `MLT`, `NACHGUSS`, deren Profilbefehle und konfigurierte Kesselnamen
werden erkannt. Die Anzeige bleibt an den vorhandenen Ressourcen orientiert.

Multidevice-Befehle berücksichtigen die gespeicherte Rollenzuordnung.
Remote-Aktoren erlauben derzeit nur ON/OFF, kein PWM. Nicht zugeordnete
Kessel und nicht unterstützte Remote-Kesselbefehle meldet **Plan prüfen**.
Für Remote-Kessel mit explizitem ON/OFF- oder Leistungsbefehl sind derzeit
nur die Rollen Sud und Nachguss mit Dauer 0 unterstützt.

### Das Dock verwenden

Das Dock ist eine dauerhafte Ablage für wiederverwendbare Schritte und
Sequenzen. Es bleibt beim Wechsel des Maischeplans und nach einem Neustart
erhalten. Änderungen werden automatisch lokal gespeichert.

- Aus dem Plan ins Dock ziehen **verschiebt** die ausgewählten Schritte.
- Aus dem Dock in den Plan ziehen **kopiert** sie. Die Vorlage bleibt erhalten.
- Ein Klick markiert einen Dock-Schritt. **Entf** löscht die markierten
  Schritte; mit Umschalt/Strg lässt sich eine Mehrfachauswahl bilden.
- Das Papierkorb-Icon **Dock leeren** entfernt nach einer Rückfrage den gesamten
  Inhalt. Löschen und Leeren lassen sich rückgängig machen.

Ein gespeicherter Entwurf enthält zusätzlich eine Momentaufnahme des Docks.
Beim Öffnen bleibt die aktuelle Ablage bestehen. Enthält der geladene Plan
weitere Dock-Schritte, bietet der Hinweis **Dock aus Entwurf hinzufügen** deren
Übernahme an. Bereits vorhandene identische Schritte werden berücksichtigt.
Auch beim Import nicht zugeordnete Zugaben werden auf diesem Weg angeboten.
Prüfe deren Temperatur, Dauer und Menge vor der Verwendung.

Geräte- und Ressourcenbezüge bleiben beim Kopieren erhalten. **Plan prüfen**
meldet fehlende Ressourcen im Zielplan. Das Dock wird nicht auf das Gerät
übertragen; nur die Schritte in der Plantabelle werden ausgeführt.

So übernimmst du beispielsweise eine Anfangssequenz aus Plan A in Plan B:

1. Öffne Plan A und markiere die gewünschten Schritte.
2. Ziehe sie ins Dock. Dadurch werden sie aus dem aktuellen Plan entfernt;
   speichere diese Änderung nur, wenn du auch Plan A ändern möchtest.
3. Öffne Plan B. Entscheide bei einer Rückfrage, ob du Plan A speichern willst.
4. Ziehe die Dock-Schritte an die gewünschte Stelle in Plan B. Im Dock bleiben
   sie für weitere Pläne verfügbar.

### Entwürfe, Dock und Inventar

Ein **Entwurf** ist ein Zwischenstand: Du planst, probierst Varianten aus und
parkst Schritte im **Dock**. Nur die Schritte in der Plantabelle werden später
auf dem Gerät ausgeführt. Dock, Konfiguration und Importdaten bleiben lokal.

**Entwurf speichern** bietet bei vorhandenen Entwürfen:

- **Version aktualisieren:** den geöffneten Zwischenstand überschreiben.
- **Neue Version speichern:** einen weiteren Zwischenstand behalten.
- **Als eigenständige Variante speichern:** einen unabhängigen Entwurf erzeugen.
  Gib Varianten einen unterscheidbaren Plannamen.

**Ins Inventar übernehmen** schließt den Entwurf ab. Im Dialog kannst du den
Plannamen und Zielordner wählen oder einen Ordner anlegen. Bei gleichem Namen
im selben Ordner wird standardmäßig eine neue
Inventarversion angelegt; alternativ kannst du den aktuellen Stand ersetzen.
Erst nach erfolgreicher Übernahme verschwinden der Entwurf und seine
Zwischenversionen aus **Entwürfe**. Andere Varianten bleiben erhalten.

Einzelne Dateien und Entwürfe werden direkt angezeigt. Nur bei mehreren
Versionen gibt es eine aufklappbare Gruppe. Der Pfeil zeigt deren Stände,
neueste zuerst. **Neueste** kennzeichnet den letzten Stand. Ein Klick auf den
Namen öffnet den gewählten Stand; im Explorer erscheint die Dateivorschau.
**Erstellt** und **Aktualisiert** zeigen die verfügbaren Zeitangaben. Wenn kein
Erstellungsdatum bekannt ist, steht dort **—**.
Öffnest du einen Inventarplan im Maischeplaner, entsteht ein neuer
Arbeitsstand. Die Inventardatei bleibt bis zur erneuten Übernahme unverändert.
Die Konfiguration wird wiederhergestellt; zusätzliche gespeicherte Dock-Schritte
werden zur Übernahme angeboten.
Auf das Gerät gelangt ausschließlich der ausführbare Plan.

Der rote Papierkorb löscht den gewählten Stand. Bei einer Gruppenzeile
bezieht er sich auf alle Versionen; die Rückfrage benennt diesen Umfang.
Nach einer Rückfrage wird die Auswahl gelöscht. Verbleibende Versionen werden
lückenlos neu nummeriert. Wird der aktuelle Inventarstand gelöscht, rückt die
jüngste archivierte Version nach. Kennungen bleiben dabei stabil; ein geöffneter
Entwurf wird nicht versehentlich einer anderen Version zugeordnet.
Löschen lässt sich nicht mit **Rückgängig** widerrufen.

Die Ordnerstruktur im Inventar ist frei wählbar: beispielsweise
`Brautomat32/Rezepte` oder `Rezepte/Brautomat32`. Zusätzliche Geräteordner sind
optional. Konfiguration, Profile und Fermenterpläne können entsprechend
geordnet werden. Versionen werden innerhalb ihres Ordners zusammengefasst.
Ein Maischeplan für Master und Worker bleibt ein gemeinsamer Plan beim Master.
Beim Upload wird für Maischepläne `/Rezepte/Dateiname.json` vorausgewählt;
lokale Geräteordner werden nicht auf das Gerät übertragen. Der Ordnername
ändert nicht das ausgewählte Zielgerät.
Entwürfe und ergänzende Maischeplaner-Daten liegen im Unterordner `designer` des
ServiceTool-Datenverzeichnisses. Für eine spätere Bearbeitung mit Dock und
Konfiguration müssen beide Bestände erhalten bleiben.

### Zwei Pläne vergleichen

Öffne **Maischeplan vergleichen** und wähle einen Entwurf. Über das Datei-Icon
neben der Überschrift kannst du stattdessen eine Datei wählen. Links steht
der aktuelle Plan, rechts der Vergleichsplan. Unterschiede werden zeilenweise
hervorgehoben. Sonderbefehle, die nur auf einer Seite als nächster Schritt
stehen, erhalten eine eigene Zeile ohne Vergleich. Stehen auf beiden Seiten
Sonderbefehle, werden sie miteinander verglichen. Normale Rasten werden
weiterhin in ihrer Reihenfolge verglichen; zusätzliche Rasten können die
Zuordnung verschieben. Mit dem **Pfeil nach links** zwischen den Tabellenhälften
übernimmst du einen rechten Schritt ans Ende des aktuellen Plans links.
Das rote X in der Werkzeugleiste (**Vergleich beenden**) führt zurück
zur Bearbeitung.
Anschließend kannst du ihn an die gewünschte Position ziehen.

Geänderte Schritte sind farbig hervorgehoben.

### Gerätewissen und Planprüfung

**Vom Gerät lesen** erfasst Konfiguration, Profile und verfügbare
Multidevice-Ressourcen des aktiven Geräteprofils. Der Stand wird lokal für
Offlinearbeit gespeichert. **Config importieren** liest eine lokale
Konfiguration ein; separate Profildateien und aktuelle Remote-Daten fehlen
in diesem Fall gegebenenfalls.

**Plan prüfen** kontrolliert unter anderem Schrittnamen, Werte und verfügbare
Gerätefunktionen.
Ein Klick auf einen schrittbezogenen Hinweis wählt den Schritt aus.
Die Prüfung ändert nichts und blockiert weder Speichern noch Übertragen.
Sie ersetzt keinen Funktionstest am Zielgerät.

Mit **autonext prüfen** beziehst du auch manuelle Übergänge in die Hinweise
ein; die Checkbox ist zunächst ausgeschaltet. Die Zusammenfassung zeigt
Schrittanzahl, manuelle Übergänge und Zeitangaben. Die Zeiten enthalten kein
Aufheizen, Abkühlen oder manuelles Warten/Läutern. Bei Dekoktion ist die Zeit
bis zum ersten Kochschritt nicht die gesamte Maischedauer.

### Maischepläne öffnen und übertragen

Lokale Dateien öffnest du über die Einträge unter **Quellen**.
**Maischeplan auf Gerät übertragen** schreibt den aktuellen Plan ohne Dock
nach `/Rezepte` auf dem aktiven Gerät. Eine gleichnamige Datei wird ersetzt.
Bei Multidevice erfolgt die Übertragung auf den Master. Der Maischeprozess
wird dadurch nicht gestartet. Alternativ steht der **Explorer** zur Verfügung.

## Explorer und Sicherungen

### Explorer

Unter **Inventar → Entwürfe** findest du direkt unter **Maischepläne**
deine gespeicherten Entwürfe mit ihren Versionen. Ein Klick auf einen Stand
öffnet ihn im Maischeplaner. Sortieren und Löschen funktionieren wie dort.

Öffne **Brautomat → Explorer**. Links wählst du das aktive Gerät oder das lokale
Inventar. Schnellzugriffe führen zu Plänen, Profilen, Konfiguration und Logs.
**Alle Dateien** zeigt das Dateisystem des gewählten Speicherorts. Der Pfad oben
zeigt deinen aktuellen Ordner; ein aktiver Filter wird daneben angezeigt.

Ein Klick wählt eine Datei und zeigt rechts die Textvorschau. Ein Klick auf den
Ordnernamen
öffnet den Ordner. Die Vorschau lässt sich über das Seitenbereich-Symbol
**Vorschau** ein- und ausblenden.
Die Symbole erklären ihre Funktion per Tooltip, auch bei Tastaturfokus.

- **Inhalt kopieren** kopiert den Text in die Zwischenablage.
- **Herunterladen** speichert die Datei auf dem PC; **Hochladen** öffnet die
  Dateiauswahl des PCs. Für Maischepläne, Fermenterpläne, Profile und
  Konfigurationen wird vor dem Upload das Brautomat-Dateiformat geprüft.
  Für einen Brewfather-Export öffne zuerst **Maischeplaner → Datei Import**.
  Übernimm das Rezept als Maischeplan, bearbeite und prüfe es dort. Übertrage
  danach den Plan aus dem Maischeplaner oder speichere ihn im Inventar.
  Ein unveränderter Brewfather-Export ist kein direkt übertragbarer Maischeplan.
  Auch beim Übertragen aus dem Inventar wird das Zielformat geprüft.
- **Im lokalen Inventar speichern** beziehungsweise **Auf Gerät übertragen**
  fragt nach dem Zielpfad und bestätigt das Ersetzen vorhandener Dateien.
  Bei einem gleichnamigen Upload ins Inventar kannst du die vorhandene
  Datei ersetzen oder sie vor dem Ersetzen als Version sichern.
- **Bearbeiten** schaltet unterstützte Textdateien frei. Speichern prüft JSON
  und verhindert das Überschreiben einer seit dem Laden geänderten Datei.
  Wann die Firmware eine Datei übernimmt, hängt vom Dateityp ab.
- **Umbenennen** und **Löschen** betreffen die ausgewählte Datei am angezeigten
  Speicherort. Ordner können nur gelöscht werden, wenn sie leer sind.

Neue Maische- und Fermenterpläne dürfen Leerzeichen und Umlaute enthalten.
Der Dateiname ist auf **50 Zeichen inklusive `.json`** begrenzt, etwa
`Belgischer Dübel.json` oder `Gärung Weißbier.json`. Auf Firmware **1.66 oder
älter** warnt ServiceTool beim Übertragen oder Umbenennen vor möglicherweise
inkompatiblen Dateinamen. Der Dateiname wird unverändert übernommen.

Unter **Logs** findest du `webUpdateLog.txt` und `autotune_log.txt`.
Binärdateien und Dateien über 4 MiB kannst du herunterladen, aber nicht im
Explorer bearbeiten. Unter **Einstellungen → Lokales Inventar** wählst du
das Inventarverzeichnis. Ohne gespeicherte Auswahl gilt das Programmverzeichnis.

#### Navigation und Schnellzugriff

Die Überschriften für Gerät, **Inventar** und **Schnellzugriff** lassen sich
ein- und ausklappen. Der Zustand bleibt beim Aktualisieren erhalten.
Mit **..** gehst du einen Ordner zurück; im Stammverzeichnis entfällt dieser
Eintrag. Über die Pfadangabe kannst du übergeordnete Ordner direkt öffnen.
Im Maischeplaner endet die Navigation dagegen beim Ordner `Rezepte`.

Das **Plus** bei Schnellzugriff bindet einen vorhandenen lokalen Ordner ein.
Das Entfernen eines Schnellzugriffs löscht dessen Dateien nicht.
Neue Ordner legst du über das Ordnersymbol in der Werkzeugleiste an.
Das Inventar kannst du auch ohne erreichbaren Brautomat verwenden.
Prüfe bei Zugriffsfehlern die Adresse unter **Gerät & Verbindung**
und versuche es anschließend mit **Aktualisieren** erneut.

#### Ordner und Versionen im Inventar

Für ein einzelnes Gerät genügt beispielsweise `Rezepte/MeinPlan.json`.
Für mehrere Geräte funktionieren beide Strukturen:

- `worker1/Rezepte/MeinPlan.json`: zuerst nach Gerät ordnen.
- `Rezepte/worker1/MeinPlan.json`: zuerst nach Dateityp ordnen.

Ein einzelner Stand erscheint direkt als Datei. Erst mehrere Versionen bilden
eine aufklappbare Gruppe. **Erstellt** und **Aktualisiert** zeigen die
verfügbaren Datumsangaben; **—** bedeutet, dass kein Datum bekannt ist.
Der rote Papierkorb einer Version löscht diesen Stand, der einer Gruppe alle
zugehörigen Versionen. Die Rückfrage nennt den Umfang. Verbleibende Versionen
werden neu nummeriert. **Entwürfe** unter Inventar öffnet gespeicherte
Arbeitsstände im Maischeplaner, einschließlich der dortigen Dock-Funktionen.

#### Einen Inventarplan auf das Gerät übertragen

1. Wähle oben das gewünschte Zielgerät und im Inventar den Maischeplan.
2. Klicke auf **Auf Gerät übertragen**.
3. Kontrolliere Dateiname und Zielverzeichnis im Dialog.

Für Maischepläne wird `Rezepte` als Ziel vorgeschlagen. Aus
`worker1/Rezepte/MeinPlan.json` wird auf dem Gerät `/Rezepte/MeinPlan.json`.
Der lokale Geräteordner wird nicht mit übertragen und wählt auch kein Gerät
aus. Ein gemeinsamer Multidevice-Plan gehört auf den Master.
Die Übertragung startet keinen Maischeprozess.

### Konfiguration sichern und wiederherstellen

1. Öffne **Brautomat → Sichern & Wiederherstellen**.
2. Erstelle ein Konfigurationsbackup. Es wird lokal gespeichert und in der Liste
   angeboten.
3. Zur Wiederherstellung wähle das passende Backup oder eine externe JSON-Datei.
4. Kontrolliere vor dem Wiederherstellen das aktive Gerät und die ausgewählte
   Sicherung.

### Welche Sicherung brauche ich?

- Ein **Konfigurationsbackup** sichert die über die Backup-Funktion
  bereitgestellten Geräteeinstellungen.
- **Firmware Backup** sichert die aktuell laufende Firmware über USB.
- Das **Migrationsbackup** sichert die Einstellungen über die Geräte-API
  und enthält zusätzlich den Migrationsbericht.

Diese Sicherungsarten sind nicht austauschbar. Für eine unterbrochene Migration
lies [Migration](#migration).

Für **Firmware Backup** verlangt die Oberfläche zusätzlich eine
Online-Verbindung. Ein gespeichertes Firmware-Image ist kein vollständiges
Backup von Einstellungen und Dateisystem.

## Service

### Serial Monitor

1. Öffne **Service → Serial Monitor**.
2. Kontrolliere Port und Baudrate und starte den Monitor.
3. Nutze die Ausgabe zur Fehlersuche. Kopiere relevante Meldungen einschließlich
   der Fehlermeldung.

Flash und Firmwarebackup benötigen den seriellen Port ebenfalls. Das ServiceTool
gibt den Port dafür vorübergehend frei. Du musst den Monitor vorher nicht
manuell beenden. War er aktiv, wird sein Neustart nach dem Vorgang automatisch
angestoßen. Beachte den angezeigten Zustand.

### Telegraf

Telegraf überträgt Gerätedaten an konfigurierte Ziele. Öffne **Service →
Telegraf**, um Programmdatei, Abrufintervall, Vorlagen und Ziele einzustellen.

1. Prüfe die bestehende Konfiguration und aktiviere nur die benötigten Ziele.
2. Trage die Zielverbindung und erforderliche Zugangsdaten ein.
3. Speichere die Konfiguration und starte Telegraf über die angebotene
   Startaktion.
4. Kontrolliere Status und Protokoll. Zum Beenden verwende die Stoppaktion.

Das Speichern von Passwörtern wird über die dafür vorgesehene Option gesteuert.
Eine laufende Telegraf-Sitzung kann einen Geräteprofilwechsel verhindern.

### Wartung

Unter **Firmware → Wartung** kannst du den Wartungsmodus starten beziehungsweise
beenden. Beachte Hinweise auf laufende Prozesse und auf eine blockierte
Hauptfirmware.

Wenn eine Reparatur angeboten wird, lies den angezeigten Grund und verwende den
vorgesehenen Reparaturablauf. Weitere Hinweise: [Brautomat startet
nicht](#fehlerbehebung).

### Eine blockierte Hauptfirmware reparieren

1. Lies unter **Firmware → Wartung** den angezeigten Grund. Die Reparatur wird
   bei unvollständig geschriebener Hauptfirmware angeboten.
2. Wähle unter **Firmware** die gewünschte Paketquelle und gegebenenfalls die
   Version aus.
3. Kehre zu **Firmware → Wartung** zurück und klicke auf **Hauptfirmware
   reparieren**.
4. Kontrolliere das im Bestätigungsdialog genannte Paket. Bestätige die
   Übertragung und warte auf Prüfung und Ergebnis.

Ein Zurücksetzen des Braustatus ist eine andere Aktion als die
Firmware-Reparatur. Nutze es nicht als allgemeinen Ersatz für die angezeigte
Reparatur.

### Test Runner

Dieser Bereich erscheint nur mit der erforderlichen lokalen
Entwicklungsumgebung. Für normale Wartungsaufgaben wird er nicht benötigt.

## Migration

Verwende **Assistenten → Firmware migrieren** für unterstützte Layoutwechsel.
Der Assistent ermittelt die passende veröffentlichte Zielversion.
Unter **Firmware → Migration** kannst du ein Paket manuell wählen oder einen
unterbrochenen Vorgang fortsetzen.

### Voraussetzungen

**1.62.0 bis 1.66.x** können auf ein kompatibles ServiceApp-Paket ab
1.67 wechseln. Für **1.70 IDF5 Beta** ein **IDF6-Paket** wählen.
Unterstützt werden ESP32-Geräte mit 4 MiB Flash.

### Migration durchführen

1. Beende Brau- und Fermenterprozesse. Verbinde den Brautomat per USB und stelle
   sicher, dass seine URL erreichbar ist.
2. Öffne **Assistenten → Firmware migrieren** und lass das Gerät prüfen.
3. Kontrolliere die angezeigte Zielversion. Für ein selbst gewähltes Paket
   öffne **Firmware → Migration** und kontrolliere den COM-Port unter
   **Gerät & Verbindung**.
4. Starte die Migration. Halte USB und Stromversorgung bis zum Abschluss
   verbunden.
5. Lies das Ergebnis. Ein gestarteter Vorgang ist noch kein erfolgreicher
   Abschluss.

Zuerst wird die Gerätesicherung gespeichert. Erst danach wird die neue Firmware
installiert. Nach dem Neustart werden die Webdateien aktualisiert.
Beim Wechsel auf IDF6 folgt die automatische Wiederherstellung des Backups.

### Nach einem Abbruch

Beachte die angezeigte Wiederherstellungssitzung. **Migration fortsetzen** ist
möglich, wenn die benötigten Installationsdateien noch im Cache vorhanden sind.
**Restore Backup** spielt die gesicherten Einstellungen auf die installierte
Firmware zurück. Dafür muss das Gerät über seine URL erreichbar sein.
Nach einem unterbrochenen Flashvorgang zuerst die Migration fortsetzen.
Andere serielle Aktionen können bis zur Wiederherstellung gesperrt bleiben.

### Was enthält die Migrationssicherung?

Unter `backups/migrations` liegen die Gerätesicherung und der Bericht zum
Vorgang. Gesichert werden die vom Gerät bereitgestellten Einstellungen,
WLAN-Zugangsdaten, Maische- und Fermenterpläne, Profile und
Logging-Einstellungen.
Die bisherige Firmware ist nicht enthalten. **Restore Backup** ist deshalb
kein Rückwechsel auf die vorherige Firmwareversion.

Ältere vollständige Flash-Sicherungen lassen sich weiterhin über USB
wiederherstellen. Sie ersetzen auch die Firmware.

## Einstellungen

Öffne **Einstellungen**.

### Gespeicherte Einstellungen und Zugangsdaten

Das ServiceTool merkt sich Geräteprofile, Rezeptquellen und weitere
Einstellungen in `config.json`. Beim ersten Start nach dem Update werden ältere
Rezeptquellen-Einstellungen automatisch übernommen. Kontrolliere anschließend
unter **Rezeptquellen**, ob User ID, gespeicherter API-Key und Datenbankpfad
angezeigt werden.

Der Brewfather-Key und gespeicherte Telegraf-Zugangsdaten werden verschlüsselt
abgelegt. Dafür musst du kein Passwort eingeben. Die Verschlüsselung nutzt
ein festes, öffentliches Passwort: Sie vermeidet Klartext, schützt aber nicht
vor jemandem mit Zugriff auf die Datei. Behandle diese Dateien vertraulich.
Bei Telegraf entscheidet weiterhin die
Option zum Speichern von Passwörtern, ob Zugangsdaten behalten werden.

Rezepte und Entwürfe sind separate Dateien. Eine Kopie von `config.json` allein
ist deshalb keine vollständige Sicherung deiner ServiceTool-Daten. Die externe
kleinerBrauhelfer2-Datenbank bleibt an ihrem bisherigen Speicherort; im
ServiceTool wird nur ihr Pfad hinterlegt.

### Darstellung

Wähle unter **Darstellung** zwischen **System**, **Hell** und **Dunkel**.
Die Auswahl wird sofort angewendet und automatisch gespeichert. **System**
folgt der vom Browser gemeldeten Einstellung und reagiert auch auf Änderungen
während der Nutzung. Ohne eigene Auswahl bleibt die Darstellung hell.

### Sprache und Debug-Ausgabe

Die Sprachwahl betrifft das ServiceTool. Die Websprache des Brautomaten änderst
du unter **Firmware**. Die Debug-Ausgabe blendet zusätzliche Statusinformationen
für die Fehlersuche ein.

### Ein weiteres Gerät einrichten

1. Wähle im Abschnitt **Geräte** die Aktion **Gerät hinzufügen**.
2. Wähle den COM-Port und trage die eindeutige Geräte-URL ein. Optional kannst
   du einen eigenen Profilnamen vergeben.
3. Speichere das Profil. Die Oberfläche wird mit dem gewählten Gerät neu
   geladen.
4. Richte bei Bedarf unter **Gerät & Verbindung** das WLAN ein.

COM-Port und URL sind Pflicht. Die URL muss beim Speichern noch nicht erreichbar
sein. Für das erste Gerät lautet der Standard `http://brautomat`; vorhandene
Einstellungen bleiben erhalten. Ab dem zweiten Gerät ist das URL-Feld zunächst
leer.

### Ein Profil bearbeiten oder entfernen

Wähle oben das betreffende Gerät. Unter **Einstellungen → Geräte** zeigt die
Zusammenfassung die aktuelle Auswahl. **Profil bearbeiten** öffnet dessen
Namen, COM-Port und URL.

Jedes Profil lässt sich im Profildialog entfernen, auch das letzte.
Ohne gespeichertes Profil verwendet ServiceTool die Standardverbindung
`http://brautomat` ohne ausgewählten COM-Port. Andere Einstellungen bleiben
erhalten. Das Entfernen eines Profils löscht keine Daten auf dem Brautomat.

### Das ServiceTool aktualisieren

Wähle **Einstellungen → Auf Updates prüfen**. Ein angebotenes Update wird als
ZIP heruntergeladen und anhand seiner Prüfsumme geprüft. Ob die Installation
automatisch erfolgen kann, zeigt der Updatedialog an. Bei unterstützter
Installation verlangt das ServiceTool eine Bestätigung, bevor es beendet,
aktualisiert und neu gestartet wird. Andernfalls wird das Paket zur manuellen
Installation bereitgestellt.

## Fehlerbehebung

### Kein COM-Port gefunden

Prüfe USB-Verbindung und Stromversorgung. Aktualisiere die Portliste
unter **Gerät & Verbindung**. Bei mehreren Profilen prüfe den gespeicherten
Port unter **Einstellungen → Geräte**; ein anderes angeschlossenes Gerät wird
nicht automatisch übernommen.

### Nur seriell verbunden

Prüfe WLAN-Zugangsdaten und die für dieses Gerät eingetragene URL. Nach einem
Neustart warte auf den Verbindungsaufbau und starte die Geräteprüfung erneut.

### WLAN-Scan läuft nicht durch

Warte eine laufende Prüfung ab und wiederhole den Scan. Bei **No serial
response** prüfe den COM-Port und ob ein anderes Programm ihn verwendet. Kopiere
die genaue Statusmeldung, falls der Fehler bestehen bleibt.

### Online, aber Prozessstatus unbekannt

Starte die Geräteprüfung erneut. Der Status bedeutet, dass die Prozessabfrage
keine verwertbare Antwort geliefert hat. Er beweist weder einen laufenden noch
einen beendeten Prozess. Aktionen, die einen sicheren Ruhezustand benötigen,
können deshalb gesperrt sein.

### Brautomat startet nicht in die Hauptfirmware

Wenn die ServiceApp erreichbar ist, prüfe unter **Firmware → Wartung** den
angezeigten Startblocker. Wird **Hauptfirmware reparieren** angeboten, wähle
eine passende Firmwarequelle und folge diesem Ablauf. Für die Übertragung muss
das Gerät über WLAN erreichbar sein.

Ein erneutes Flashen allein beseitigt nicht jeden gespeicherten Startblocker.
Ändere dafür keine NVS-Einträge auf Verdacht. Bei einer unterbrochenen Migration
verwende die [Migrationswiederherstellung](#migration).

### Sprachdateien oder Firmwarepaket fehlen

Kontrolliere die ausgewählte Quelle. **Special Version** benötigt eine konkrete
Version. Onlinepakete benötigen eine erreichbare Paketquelle; bei lokalen
Verzeichnissen müssen die passenden Dateien vorliegen.

### GitHub meldet ein Abfragelimit

Bei **GitHub API limit** warte bis zur angegebenen Uhrzeit. Wiederholtes Klicken
oder ein Neustart hebt die Sperre nicht auf. Bereits zwischengespeicherte
Paketinformationen können währenddessen weiter verfügbar sein.

Das ServiceTool verwendet GitHub-Antworten während der laufenden Sitzung für
15 Minuten erneut. Informationen zu festgelegten Paketständen bleiben länger
zwischengespeichert. Neue Veröffentlichungen können daher etwas verzögert in
der Auswahl erscheinen.

### Angaben für eine Fehlermeldung

- ServiceTool-Version und angezeigte Firmwareversion.
- Aktives Gerät, Verbindungsstatus und betroffene Aktion.
- Genaue Fehlermeldung sowie die relevanten Statuszeilen.

Entferne Passwörter und andere Zugangsdaten aus Texten oder Bildern, bevor du
sie weitergibst.
