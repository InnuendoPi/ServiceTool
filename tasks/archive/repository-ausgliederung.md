# Repository-Ausgliederung

**Status:** abgeschlossen

**Ziel:** Das ServiceTool als eigenständiges Repository für gemeinsame
Entwicklung bereitstellen.

**Ergebnis:**

- Produktquellen, Buildskripte und statische UI-Dateien sind übernommen.
- Release-Binärdateien und lokale Laufzeitdaten sind ausgeschlossen.
- GitHub Actions baut manuell für Windows, Linux und macOS. Ohne
  `Publish release` entstehen Workflow-Artefakte; mit dieser Option werden
  zusätzlich Release und Update-Manifest veröffentlicht.
- Der Test-Runner bleibt im privaten Firmware-Repository.

**Releasekanal:**

- `version.json` und die Anwendung verwenden das Repository `ServiceTool`.
- Endnutzerpakete werden als GitHub Release Assets veröffentlicht.

## Prüfstand

Der Build-Workflow verwendet den manuellen Start mit optionaler
Veröffentlichung. Ein neuer Release-Lauf war nicht Teil der Prüfung.
