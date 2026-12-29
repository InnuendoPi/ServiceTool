# Aktive ServiceTool-Aufgaben

Stand für 2.2.0. Frühere Geräteprüfungen gelten für den jeweils getesteten
Stand. Die Liste erteilt keinen Auftrag zur Ausführung.

Abgeschlossen sind die [Repository-Ausgliederung](archive/repository-ausgliederung.md)
und die [Quellkorrekturen für 1.7.7](archive/servicetool-1.7.7-review-fixes.md).

## Geräteabnahme für Migration und Wartung

**Status:** Implementiert; vollständige Geräteabnahme offen.

**Betroffene Dateien:** `migration.py`, `maintenance.py`, `app.py`, `static/`, Tests.

**Bereits am Gerät bestätigt:** Migration, Start der ServiceApp, LittleFS-Zugriff
und Speicherung von WLAN-Zugangsdaten im Wartungsmodus.

**Noch prüfen:**

- Migration aus beiden alten OTA-Slots und mit unterstützten älteren Versionen;
  Wiederherstellung nach Strom-/USB-Unterbrechung.
- Wartungseinstieg bei abstürzender Hauptfirmware und gespeichertem Braustatus.
- Firmware-Reparatur mit Erhalt der übrigen Partitionen; persistenter Braustatusreset.
- Ersetzen und Löschen von Dateien; Erhalt der bisherigen Datei bei Uploadabbruch.
- Rückkehr zur Hauptfirmware, Timeoutfälle und WLAN-Verbindung nach Speicherung.
- Bedienung mit älterer Firmware sowie Windows-, Linux- und macOS-Releasepakete.

**Akzeptanz:** Fehler dürfen nicht als Erfolg erscheinen. Reparaturen müssen
unbeteiligte Einstellungen und Dateien erhalten. Geräteprüfungen ergänzen die
automatisierten Tests und werden vor Enduser-Freigabe abgeschlossen.

**Versionsabhängige Schnittstellen:** Den früher als offen erfassten Stand von
Braustatus-Erkennung sowie WLAN-Auslesen, Scan und Reset nicht pauschal auf
neuere Firmware übertragen. Verfügbarkeit für die tatsächlich eingesetzte
Hauptfirmware und ServiceApp anhand ihres Schnittstellenvertrags klären.
Die Paketprüfung unterstützt Ziele ab 1.67.0 mit passender
ServiceApp-Partitionstabelle; die Versionsnummer allein genügt nicht.

## Migration bestehender Installationen

**Status:** Historischer Prüfpunkt für Altinstallationen

**Ziel:** Bereits installierte ServiceTool-Versionen auf den neuen
Releasekanal umleiten.

Vor einer Änderung prüfen, welche Altversionen noch das Manifest im
Repository Brautomat32 abfragen und ob die Weiterleitung bereits besteht.
Ein README-Verweis allein erreicht die automatische Update-Prüfung nicht.
