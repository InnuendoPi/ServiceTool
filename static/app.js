const I18N = {
    de: {
    title: "Brautomat32 ServiceTool",
    appLoadingText: "ServiceTool wird geladen ...",
    subtitle: "",
    langLabel: "Sprache",
    debugOutputLabel: "Debug-Ausgabe",
    guideTitle: "Anleitung",
    tabBackup: "Backup & Restore",
    tabLogging: "Serial Monitor",
    tabFirmware: "Firmware",
    tabManagement: "Verwaltung",
    tabTestRunner: "Test Runner",
    tabMigration: "Migration",
    checkDeviceOnline: "Online",
    checkDeviceSerial: "Seriell",
    checkDeviceNoWifi: "Kein WLAN",
    checkDeviceNone: "Kein Gerät",
    checkDeviceChecking: "Prüfe ...",
    checkServiceToolUpdate: "ServiceTool Update prüfen",
    serviceToolUpdateTitle: "ServiceTool Update",
    serviceToolUpdateCurrent: "Installierte Version",
    serviceToolUpdateAvailable: "Neue Version",
    serviceToolUpdateReleased: "Veröffentlicht",
    serviceToolUpdateNotes: "Hinweise",
    serviceToolUpdateNoUpdate: "Keine neue ServiceTool-Version verfügbar.",
    serviceToolUpdateReady: "Eine neue ServiceTool-Version ist verfügbar.",
    serviceToolUpdateDownloading: "Update wird heruntergeladen ...",
    serviceToolUpdateDownloaded: "Update geprüft. Das ServiceTool wird beendet, aktualisiert und anschließend neu gestartet.",
    serviceToolUpdateManualDownloaded: "Update heruntergeladen und geprüft. Der Zielordner wurde geöffnet; bitte das Paket manuell installieren.",
    serviceToolUpdateDownloadBtn: "Update installieren",
    serviceToolUpdateManualDownloadBtn: "Download",
    serviceToolUpdateCloseBtn: "Schließen",
    firmwareUpdateTitle: "Firmware Update",
    firmwareUpdateCurrent: "Installierte Firmware",
    firmwareUpdateAvailable: "Neue Firmware",
    firmwareUpdateReleased: "Veröffentlicht",
    firmwareUpdateType: "Quelle",
    firmwareUpdateNotes: "Hinweise",
    firmwareUpdateNoUpdate: "Keine neue Firmware-Version verfügbar.",
    firmwareUpdateReady: "Eine neue Firmware-Version ist verfügbar.",
    firmwareUpdateBlockedActive: "Firmware WebUpdate ist bei aktivem Maischen oder Fermentieren gesperrt.",
    firmwareUpdateStarting: "Backup wird erstellt, danach startet das Firmware WebUpdate ...",
    firmwareUpdateStarted: "Firmware WebUpdate gestartet. Das Gerät startet neu und aktualisiert Firmware und Webdateien.",
    firmwareUpdateStartBtn: "Update auf dem Brautomat installieren",
    firmwareUpdateCloseBtn: "Schließen",
    activeProcessMash: "Maische",
    activeProcessFermenter: "Fermenter",
    activeProcessWaiting: "wartet",
    includeApiLabel: "Backup mit BrewFather-Zugangsdaten",
    backupTitle: "Backup Konfiguration",
    backupRestoreStatusTitle: "Status",
    wifiTitle: "WLAN Zugangsdaten",
    wifiScanLabel: "Verfügbare Netzwerke",
    wifiSsidLabel: "SSID",
    wifiPasswordLabel: "Passwort",
    restoreTitle: "Restore",
    restoreFileLabel: "Backup-Datei",
    flashTitle: "Firmware installieren",
    firmwareBackupTitle: "Firmware Backup",
    firmwareBackupHint: "Sichert die aktuell laufende App-Partition des Geräts über den seriellen Port.",
    webfilesTitle: "Webdateien Update",
    webfilesHint: "Aktualisiert die Browseroberfläche und Sprachdateien aus der ausgewählten Paketquelle. Der Brautomat muss über WLAN erreichbar sein.",
    webfilesLanguageLabel: "Brautomat Websprache",
    firmwareStatusTitle: "Status",
    managementStatusTitle: "Status",
    managementDeviceFilesTitle: "Dateien auf dem Device",
    managementLocalFilesTitle: "Dateien im lokalen Inventar",
    inventoryRootLabel: "Inventarverzeichnis",
    chooseInventoryRoot: "Verzeichnis öffnen",
    inventoryConflictTitle: "Datei existiert bereits",
    inventoryConflictMessage: "Die Datei \"%name%\" existiert bereits.",
    inventoryConflictOverwrite: "Überschreiben",
    inventoryConflictVersion: "Version erstellen",
    inventoryConflictCancel: "Abbrechen",
    inventoryDetailTitle: "Datei-Details",
    inventoryDetailLoading: "Details werden geladen ...",
    inventoryUserInfoTitle: "Notizen",
    inventoryUserInfoEmpty: "Keine Notiz vorhanden.",
    inventoryUserInfoPlaceholder: "",
    inventoryUserInfoSave: "Speichern",
    inventoryUserInfoSaved: "Notiz gespeichert.",
    managementMashplansTab: "Maischepläne",
    managementFermenterplansTab: "Fermenter Pläne",
    managementProfilesTab: "Profile",
    managementConfigTab: "Konfiguration",
    packageSourceLabel: "Paketquelle",
    packageVersionLabel: "Spezialversion",
    activeFirmwareLabel: "Aktive Firmware",
    activeFirmwareUnknown: "Unbekannt",
    portLabel: "COM Port",
    baudLabel: "Baudrate",
    eraseFlashLabel: "Flash löschen",
    littlefsLabel: "Dateisystem überschreiben (LittleFS)",
    flashBackupWarning: "LittleFS wird durch das Dateisystem aus dem Paket ersetzt.",
    flashBackupBtn: "Konfigurationsbackup erstellen",
    configBackupScope: "Sichert Einstellungen und Daten, die der Brautomat per API bereitstellt. Kein vollständiges Flash-Abbild.",
    configBackupRunning: "Konfigurationsbackup wird erstellt …",
    configBackupSaved: "Sicherung gespeichert:",
    flashEraseAndInstall: "Flash löschen und Paket installieren",
    flashFsAndInstall: "Dateisystem überschreiben und Paket installieren",
    flashSkipBackup: "Ohne Sicherung installieren…",
    flashRepair: "Hauptfirmware reparieren",
    flashUsbChanged: "Der USB-Anschluss hat sich geändert. Kehre zur Paketinstallation zurück und prüfe das Ziel.",
    flashBackupConnection: "WLAN für Sicherung einrichten",
    flashBackToPackage: "Zurück zur Paketinstallation",
    flashUsbConnection: "USB-Verbindung prüfen",
    flashUsbMissing: "Brautomat per USB anschließen und den Anschluss auswählen.",
    flashUsbProfileMissing: "Gespeicherter USB-Anschluss nicht verfügbar:",
    flashUsbMismatch: "USB und Netzwerkadresse gehören zu verschiedenen Brautomaten. Prüfe die Zuordnung.",
    flashUsbChecking: "USB-Verbindung wird geprüft …",
    flashEraseWithFs: "Der Flash wird vollständig gelöscht. Anschließend werden Firmware und Dateisystem aus dem Paket geschrieben.",
    flashEraseWithoutFs: "Der Flash wird vollständig gelöscht. Das Dateisystem wird nicht neu geschrieben.",
    configBackupUnavailable: "Der Brautomat ist über USB erkannt. Für die Sicherung braucht er zusätzlich eine WLAN-Verbindung.",
    flashWithoutBackup: "Ohne bestätigte Sicherung für diesen Brautomat installieren?",
    goToDevice: "Zu Gerät",
    firmwareUpdateOffline: "Verbinde den Brautomat im Netzwerk, um nach einem Update zu suchen.",
    firmwareUpdateMigration: "Migrationsassistent öffnen",
    firmwareUpdateUsb: "Update-Assistent öffnen",
    firmwareProgressTitle: "Fortschritt",
    packageLabel: "Paketquelle URL / Verzeichnis",
    migrationTitle: "Migration",
    migrationHint: "Für Layoutwechsel auf eine große App-Partition. Vor der Migration wird standardmäßig ein Backup erzeugt.",
    migrationBackupLabel: "Backup vor Migration",
    serialTitle: "Serial Monitor",
    serialPortLabel: "COM Port",
    serialBaudLabel: "Baudrate",
    checkDevice: "Gerät prüfen",
    profilePortUnavailable: "nicht verfügbar",
    openDeviceUrl: "Device im neuen Tab öffnen",
    backupBtn: "Backup",
    backupBtnTooltip: "Backup erstellen",
    backupRenameBtn: "Backup umbenennen",
    backupInfoBtn: "Backup-Details anzeigen",
    backupDeleteBtn: "Backup löschen",
    restoreFilePickBtn: "Backup-Datei auswählen",
    wifiResetBtn: "WLAN Reset",
    wifiResetTooltip: "WLAN Zugangsdaten zurücksetzen",
    wifiScanBtn: '<i class="icon-refresh button-icon"></i>',
    wifiScanTooltip: "WLANs scannen",
    wifiSaveBtn: "WLAN speichern und neu starten",
    wifiSaveTooltip: "WLAN speichern und neu starten",
    restoreBtn: "Restore ausführen",
    refreshPorts: "Ports neu laden",
    choosePackageDir: "Verzeichnis öffnen",
    telegrafBinaryPickBtn: "Programmdatei wählen",
    telegrafTemplatesPickBtn: "Templates-Verzeichnis wählen",
    telegrafBinaryFound: "Verwendet",
    telegrafBinarySourcePath: "im Suchpfad (PATH) gefunden",
    telegrafBinarySourceConfigured: "konfiguriert",
    telegrafBinarySourceBundled: "mitgeliefert",
    telegrafBinarySourceCached: "heruntergeladen",
    telegrafBinaryPending: "Nicht gefunden – Telegraf wird beim Start automatisch heruntergeladen.",
    telegrafBinaryMissing: "Angegebene Programmdatei nicht gefunden.",
    backupFirmwareBtn: "Firmware sichern",
    managementRefreshBtn: "Liste aktualisieren",
    managementDeleteDeviceBtn: "Datei auf dem Device löschen",
    managementDeleteLocalBtn: "Datei im lokalen Inventar löschen",
    managementInfoDeviceBtn: "Datei-Details auf dem Device anzeigen",
    managementInfoLocalBtn: "Datei-Details im lokalen Inventar anzeigen",
    managementCopyToLocalBtn: "Datei vom Device ins lokale Inventar kopieren",
    managementCopyToDeviceBtn: "Datei aus dem lokalen Inventar auf das Device kopieren",
    managementRenameDeviceBtn: "Datei auf dem Device umbenennen",
    managementRenameLocalBtn: "Datei im lokalen Inventar umbenennen",
    managementLocalUpBtn: "Eine Ebene nach oben",
    managementLocalNewFolderBtn: "Ordner erstellen",
    managementLocalNewFileBtn: "Datei erstellen",
    updateWebfilesBtn: "Webdateien aktualisieren",
    checkFirmwareUpdateBtn: "Nach Firmware-Update suchen",
    installLanguageBtn: "Sprache wechseln",
    flashBtn: "Ausgewähltes Paket über USB installieren",
    migrateBtn: "Migration in Entwicklung",
    serialStartBtn: '<i class="icon-play button-icon"></i>',
    serialStartTooltip: "Log starten",
    serialStopBtn: '<i class="icon-stop button-icon"></i>',
    serialStopTooltip: "Log stoppen",
    serialClearBtn: '<i class="icon-trash-o button-icon"></i>',
    serialClearTooltip: "Log leeren",
    serialAutoscrollBtn: "Autoscroll",
    serialAutoscrollTooltip: "Autoscroll ein-/ausschalten",
    serialRebootBtn: "Reboot",
    serialCopyBtn: "In Zwischenablage kopieren",
    statusClearBtn: "Log leeren",
    statusCopyBtn: "In Zwischenablage kopieren",
    testRunnerTitle: "Test Runner",
    testRunnerHint: "Startet den vorhandenen Repo-Test-Runner aus tools/test-runner mit auswählbarer Suite.",
    testRunnerSuiteLabel: "Testsuite",
    testRunnerSuiteInfoTitle: "Suite Info",
    testRunnerDeviceKeyLabel: "Device Key",
    testRunnerStartBtn: "Start",
    testRunnerStopBtn: "Stop",
    testRunnerResultTitle: "Ergebnis",
    testRunnerSummarySuiteLabel: "Suite",
    testRunnerSummaryStatusLabel: "Status",
    testRunnerSummaryCountsLabel: "Step",
    testRunnerSummaryReportLabel: "Report",
    testRunnerStatusTitle: "Status",
    testRunnerUnavailable: "Lokale Runner-Dateien nicht verfügbar. Es werden nur die letzten öffentlichen Testergebnisse angezeigt.",
    testRunnerLoading: "Lade Test Runner. Bitte warten ...",
    testRunnerRunning: "Testlauf läuft. Bitte warten ...",
    testRunnerStopping: "Testlauf wird gestoppt ...",
    testRunnerRestoring: "Ursprünglicher Gerätezustand wird wiederhergestellt ...",
    testRunnerStopped: "Testlauf gestoppt.",
    testRunnerStartTooltip: "Testsuite starten",
    testRunnerStopTooltip: "Testsuite stoppen",
    testRunnerPublicResultsTitle: "Letzte öffentliche Testergebnisse",
  },
  en: {
    title: "Brautomat32 ServiceTool",
    appLoadingText: "Loading ServiceTool ...",
    subtitle: "",
    langLabel: "Language",
    debugOutputLabel: "Debug Output",
    guideTitle: "Guide",
    tabBackup: "Backup & Restore",
    tabLogging: "Serial Monitor",
    tabFirmware: "Firmware",
    tabManagement: "Management",
    tabTestRunner: "Test Runner",
    tabMigration: "Migration",
    checkDeviceOnline: "Online",
    checkDeviceSerial: "Serial",
    checkDeviceNoWifi: "No WiFi",
    checkDeviceNone: "No device",
    checkDeviceChecking: "Checking ...",
    checkServiceToolUpdate: "Check ServiceTool update",
    serviceToolUpdateTitle: "ServiceTool Update",
    serviceToolUpdateCurrent: "Installed version",
    serviceToolUpdateAvailable: "New version",
    serviceToolUpdateReleased: "Released",
    serviceToolUpdateNotes: "Notes",
    serviceToolUpdateNoUpdate: "No new ServiceTool version available.",
    serviceToolUpdateReady: "A new ServiceTool version is available.",
    serviceToolUpdateDownloading: "Downloading update ...",
    serviceToolUpdateDownloaded: "Update verified. ServiceTool will close, install the update, and restart.",
    serviceToolUpdateManualDownloaded: "Update downloaded and verified. The target folder has been opened; please install the package manually.",
    serviceToolUpdateDownloadBtn: "Install update",
    serviceToolUpdateManualDownloadBtn: "Download",
    serviceToolUpdateCloseBtn: "Close",
    firmwareUpdateTitle: "Firmware Update",
    firmwareUpdateCurrent: "Installed firmware",
    firmwareUpdateAvailable: "New firmware",
    firmwareUpdateReleased: "Released",
    firmwareUpdateType: "Source",
    firmwareUpdateNotes: "Notes",
    firmwareUpdateNoUpdate: "No new firmware version available.",
    firmwareUpdateReady: "A new firmware version is available.",
    firmwareUpdateBlockedActive: "Firmware WebUpdate is blocked while mash or fermenter process is active.",
    firmwareUpdateStarting: "Creating backup, then starting firmware WebUpdate ...",
    firmwareUpdateStarted: "Firmware WebUpdate started. The device reboots and updates firmware and web files.",
    firmwareUpdateStartBtn: "Install update on Brautomat",
    firmwareUpdateCloseBtn: "Close",
    activeProcessMash: "Mash",
    activeProcessFermenter: "Fermenter",
    activeProcessWaiting: "waiting",
    includeApiLabel: "Backup with BrewFather credentials",
    backupTitle: "Backup configuration",
    backupRestoreStatusTitle: "Status",
    wifiTitle: "WiFi Credentials",
    wifiScanLabel: "Available networks",
    wifiSsidLabel: "SSID",
    wifiPasswordLabel: "Password",
    restoreTitle: "Restore",
    restoreFileLabel: "Backup file",
    flashTitle: "Install firmware",
    firmwareBackupTitle: "Firmware Backup",
    firmwareBackupHint: "Backup active app partition over the serial port.",
    webfilesTitle: "Web Files Update",
    webfilesHint: "Updates the browser interface and language files from the selected package source. The Brautomat must be reachable over WiFi.",
    webfilesLanguageLabel: "Brautomat Web Language",
    firmwareStatusTitle: "Status",
    managementStatusTitle: "Status",
    managementDeviceFilesTitle: "Files on device",
    managementLocalFilesTitle: "Files in local inventory",
    inventoryRootLabel: "Inventory root",
    chooseInventoryRoot: "Open directory",
    inventoryConflictTitle: "File already exists",
    inventoryConflictMessage: "The file \"%name%\" already exists.",
    inventoryConflictOverwrite: "Overwrite",
    inventoryConflictVersion: "Create version",
    inventoryConflictCancel: "Cancel",
    inventoryDetailTitle: "File details",
    inventoryDetailLoading: "Loading details ...",
    inventoryUserInfoTitle: "Notes",
    inventoryUserInfoEmpty: "No note available.",
    inventoryUserInfoPlaceholder: "",
    inventoryUserInfoSave: "Save",
    inventoryUserInfoSaved: "Note saved.",
    managementMashplansTab: "Mash plans",
    managementFermenterplansTab: "Fermenter plans",
    managementProfilesTab: "Profiles",
    managementConfigTab: "Configuration",
    packageSourceLabel: "Package source",
    packageVersionLabel: "Special Version",
    activeFirmwareLabel: "Active firmware",
    activeFirmwareUnknown: "Unknown",
    portLabel: "COM Port",
    baudLabel: "Baud rate",
    eraseFlashLabel: "Flash erase",
    littlefsLabel: "Overwrite file system (LittleFS)",
    flashBackupWarning: "LittleFS will be replaced by the file system from the package.",
    flashBackupBtn: "Create configuration backup",
    configBackupScope: "Saves settings and data provided by the device API. This is not a full flash image.",
    configBackupRunning: "Creating configuration backup …",
    configBackupSaved: "Backup saved:",
    flashEraseAndInstall: "Erase flash and install package",
    flashFsAndInstall: "Overwrite file system and install package",
    flashSkipBackup: "Install without a backup…",
    flashRepair: "Repair main firmware",
    flashUsbChanged: "The USB port changed. Return to package installation and check the target.",
    flashBackupConnection: "Set up Wi-Fi for backup",
    flashBackToPackage: "Back to package installation",
    flashUsbConnection: "Check USB connection",
    flashUsbMissing: "Connect Brautomat via USB and select its port.",
    flashUsbProfileMissing: "Saved USB port unavailable:",
    flashUsbMismatch: "The USB port and network address belong to different Brautomats. Check the assignment.",
    flashUsbChecking: "Checking USB connection …",
    flashEraseWithFs: "All flash data will be erased. The firmware and file system from the package will then be written.",
    flashEraseWithoutFs: "All flash data will be erased. The file system will not be rewritten.",
    configBackupUnavailable: "Brautomat was detected via USB. A Wi-Fi connection is also needed for backup.",
    flashWithoutBackup: "Install without a verified backup for this Brautomat?",
    goToDevice: "Go to Device",
    firmwareUpdateOffline: "Connect Brautomat to the network to check for an update.",
    firmwareUpdateMigration: "Open migration assistant",
    firmwareUpdateUsb: "Open update assistant",
    firmwareProgressTitle: "Progress",
    packageLabel: "Package URL / directory",
    migrationTitle: "Migration",
    migrationHint: "For layout changes to a large app partition. A backup is created by default before migration.",
    migrationBackupLabel: "Backup before migration",
    serialTitle: "Serial Monitor",
    serialPortLabel: "COM Port",
    serialBaudLabel: "Baud rate",
    checkDevice: "Check device",
    profilePortUnavailable: "unavailable",
    openDeviceUrl: "Open device in new tab",
    backupBtn: "Backup",
    backupBtnTooltip: "Create backup",
    backupRenameBtn: "Rename backup",
    backupInfoBtn: "Show backup details",
    backupDeleteBtn: "Delete backup",
    restoreFilePickBtn: "Choose backup file",
    wifiResetBtn: "Reset WiFi",
    wifiResetTooltip: "Reset WiFi credentials",
    wifiScanBtn: '<i class="icon-refresh button-icon"></i>',
    wifiScanTooltip: "Scan WiFi networks",
    wifiSaveBtn: "Save Wi-Fi and restart",
    wifiSaveTooltip: "Save Wi-Fi and restart",
    restoreBtn: "Run restore",
    refreshPorts: "Reload ports",
    choosePackageDir: "Open directory",
    telegrafBinaryPickBtn: "Choose executable",
    telegrafTemplatesPickBtn: "Choose templates directory",
    telegrafBinaryFound: "Using",
    telegrafBinarySourcePath: "found in PATH",
    telegrafBinarySourceConfigured: "configured",
    telegrafBinarySourceBundled: "bundled",
    telegrafBinarySourceCached: "downloaded",
    telegrafBinaryPending: "Not found – Telegraf will be downloaded automatically on start.",
    telegrafBinaryMissing: "Configured executable not found.",
    backupFirmwareBtn: "Backup firmware",
    managementRefreshBtn: "Refresh list",
    managementDeleteDeviceBtn: "Delete file on device",
    managementDeleteLocalBtn: "Delete file in local inventory",
    managementInfoDeviceBtn: "Show file details on device",
    managementInfoLocalBtn: "Show file details in local inventory",
    managementCopyToLocalBtn: "Copy file from device to local inventory",
    managementCopyToDeviceBtn: "Copy file from local inventory to device",
    managementRenameDeviceBtn: "Rename file on device",
    managementRenameLocalBtn: "Rename file in local inventory",
    managementLocalUpBtn: "Go one level up",
    managementLocalNewFolderBtn: "Create folder",
    managementLocalNewFileBtn: "Create file",
    updateWebfilesBtn: "Update web files",
    checkFirmwareUpdateBtn: "Check for firmware updates",
    installLanguageBtn: "Change language",
    flashBtn: "Install selected package over USB",
    migrateBtn: "Migration in development",
    serialStartBtn: '<i class="icon-play button-icon"></i>',
    serialStartTooltip: "Start log",
    serialStopBtn: '<i class="icon-stop button-icon"></i>',
    serialStopTooltip: "Stop log",
    serialClearBtn: '<i class="icon-trash-o button-icon"></i>',
    serialClearTooltip: "Clear log",
    serialAutoscrollBtn: "Autoscroll",
    serialAutoscrollTooltip: "Toggle autoscroll",
    serialRebootBtn: "Reboot",
    serialCopyBtn: "Copy to clipboard",
    statusClearBtn: "Clear log",
    statusCopyBtn: "Copy to clip",
    testRunnerTitle: "Test Runner",
    testRunnerHint: "Starts the existing repo test runner from tools/test-runner with a selectable suite.",
    testRunnerSuiteLabel: "Test suite",
    testRunnerSuiteInfoTitle: "Suite info",
    testRunnerDeviceKeyLabel: "Device key",
    testRunnerStartBtn: "Start",
    testRunnerStopBtn: "Stop",
    testRunnerResultTitle: "Result",
    testRunnerSummarySuiteLabel: "Suite",
    testRunnerSummaryStatusLabel: "Status",
    testRunnerSummaryCountsLabel: "Step",
    testRunnerSummaryReportLabel: "Report",
    testRunnerStatusTitle: "Status",
    testRunnerUnavailable: "Local runner files are not available. Only the latest public test results are shown.",
    testRunnerLoading: "Loading Test Runner. Please wait ...",
    testRunnerRunning: "Test run in progress. Please wait ...",
    testRunnerStopping: "Stopping test run ...",
    testRunnerRestoring: "Restoring original device state ...",
    testRunnerStopped: "Test run stopped.",
    testRunnerStartTooltip: "Start selected suite",
    testRunnerStopTooltip: "Stop active suite",
    testRunnerPublicResultsTitle: "Latest public test results",
  }
};

I18N.de.migrationPackageHint = "Firmwarepaket und COM-Port auswählen, dann die Migration starten.";
I18N.en.migrationPackageHint = "Select the firmware package and COM port, then start migration.";
I18N.de.migrationRecoveryLabel = "Gespeicherte, nicht abgeschlossene Migrationen auf diesem PC";
I18N.en.migrationRecoveryLabel = "Saved unfinished migrations on this PC";
I18N.de.migrationRefresh = "Liste aktualisieren";
I18N.en.migrationRefresh = "Refresh list";
I18N.de.migrationResume = "Migration fortsetzen";
I18N.en.migrationResume = "Resume migration";
I18N.de.migrationRestore = "Restore Backup";
I18N.en.migrationRestore = "Restore Backup";
I18N.de.migrationRecoveryHint = "Diese Liste zeigt gespeicherte Vorgänge, nicht den Status des angeschlossenen Geräts. Nur auf demselben Gerät fortsetzen. Abbrechen verwirft den Vorgang; die Sicherung bleibt erhalten.";
I18N.en.migrationRecoveryHint = "This list shows saved sessions, not the connected device status. Resume only on the same device. Cancel discards the session and keeps its backup.";
I18N.de.migrationDiscard = "Abbrechen";
I18N.en.migrationDiscard = "Cancel";
I18N.de.migrationHint = "Firmwaremigration bei geändertem Partitionslayout";
I18N.de.migrationRequirementSource = "Quelle: 1.62.0 bis 1.66.x oder 1.70 IDF5 Beta";
I18N.de.migrationRequirementTarget = "Ziel: kompatibles ServiceApp-Paket, für 1.70 IDF5 Beta ein IDF6-Paket";
I18N.de.migrationRequirementTransport = "Verbindung: Online und USB";
I18N.de.migrateBtn = "Migration starten";

I18N.en.migrationHint = "Firmware migration for a changed partition layout";
I18N.en.migrationRequirementSource = "Source: 1.62.0 through 1.66.x or 1.70 IDF5 Beta";
I18N.en.migrationRequirementTarget = "Target: compatible ServiceApp package, or an IDF6 package for 1.70 IDF5 Beta";
I18N.en.migrationRequirementTransport = "Connection: online and USB";
I18N.en.migrateBtn = "Start migration";

I18N.de.migrationTitle = "Migration auf Version 1.7";

I18N.en.migrationTitle = "Migration to version 1.7";

I18N.de.migrationBackupHint = "Bei einem Wechsel auf IDF6 sichert die Migration die Einstellungen, flasht per USB und spielt das Backup zurück.";

I18N.en.migrationBackupHint = "When switching to IDF6, migration backs up settings, flashes via USB and restores the backup.";

I18N.de.migrationStepPrerequisites = "Voraussetzungen prüfen …";
I18N.en.migrationStepPrerequisites = "Checking prerequisites …";
I18N.de.migrationStepPackage = "Firmwarepaket herunterladen und prüfen …";
I18N.en.migrationStepPackage = "Downloading and checking firmware package …";
I18N.de.migrationStepInventory = "Benutzerdateien erfassen …";
I18N.en.migrationStepInventory = "Inventorying user files …";
I18N.de.migrationStepTool = "Flash-Werkzeug vorbereiten …";
I18N.en.migrationStepTool = "Preparing flash tool …";
I18N.de.migrationStepDevice = "Gerät und Flash prüfen …";
I18N.en.migrationStepDevice = "Checking device and flash …";
I18N.de.migrationStepApiBackup = "Einstellungen über die Geräte-API sichern …";
I18N.en.migrationStepApiBackup = "Backing up settings using the device API …";
I18N.de.migrationStepBackupFirst = "Vollständiges Flash-Backup lesen …";
I18N.en.migrationStepBackupFirst = "Reading full flash backup …";
I18N.de.migrationStepPreservedAfter = "Erhalt der WLAN- und Nutzdaten prüfen …";
I18N.en.migrationStepPreservedAfter = "Verifying preserved Wi-Fi settings and user data …";
I18N.de.migrationStepBackupCheck = "Backup prüfen …";
I18N.en.migrationStepBackupCheck = "Checking backup …";
I18N.de.migrationStepPreserved = "WLAN- und Nutzdaten vor Installation prüfen …";
I18N.en.migrationStepPreserved = "Checking Wi-Fi settings and user data before installation …";
I18N.de.migrationStepInstall = "Firmware und ServiceApp installieren …";
I18N.en.migrationStepInstall = "Installing firmware and ServiceApp …";
I18N.de.migrationStepReadback = "Flash zurücklesen und Installation prüfen …";
I18N.en.migrationStepReadback = "Reading back flash and checking installation …";
I18N.de.migrationStepRestart = "Gerät neu starten …";
I18N.en.migrationStepRestart = "Restarting device …";
I18N.de.migrationStepReconnect = "Auf Verbindung zum Gerät warten …";
I18N.en.migrationStepReconnect = "Waiting for device connection …";
I18N.de.migrationStepUserCheck = "Benutzerdateien prüfen …";
I18N.en.migrationStepUserCheck = "Checking user files …";
I18N.de.migrationStepWebfiles = "Webdateien aktualisieren und prüfen …";
I18N.en.migrationStepWebfiles = "Updating and checking webfiles …";
I18N.de.migrationStepRestore = "Backup wiederherstellen …";
I18N.en.migrationStepRestore = "Restoring backup …";

I18N.de.maintenanceStart = "Wartungsmodus starten";
I18N.en.maintenanceStart = "Start maintenance mode";
I18N.de.maintenanceStop = "Wartungsmodus beenden";
I18N.en.maintenanceStop = "Exit maintenance mode";
I18N.de.maintenanceActive = "Wartungsmodus aktiv";
I18N.de.maintenanceResetBrew = "Braustatus zurücksetzen";
I18N.en.maintenanceResetBrew = "Reset brewing state";
I18N.de.maintenanceResetConfirm = "Gespeicherten Braustatus zurücksetzen? Der gespeicherte Brauvorgang kann danach nicht fortgesetzt werden.";
I18N.en.maintenanceResetConfirm = "Reset the saved brewing state? The saved brewing process cannot be resumed afterwards.";
I18N.de.maintenanceResetDone = "Gespeicherter Braustatus zurückgesetzt.";
I18N.en.maintenanceResetDone = "Saved brewing state reset.";
I18N.en.maintenanceActive = "Maintenance mode active";
I18N.de.maintenanceEnded = "Wartungsmodus beendet";
I18N.en.maintenanceEnded = "Maintenance mode ended";
I18N.de.maintenanceChecking = "Gerät und Bootauswahl prüfen …";
I18N.en.maintenanceChecking = "Checking device and boot selection …";
I18N.de.maintenanceCheckingImage = "ServiceApp prüfen …";
I18N.en.maintenanceCheckingImage = "Checking ServiceApp …";
I18N.de.maintenanceSelecting = "ServiceApp als Bootziel setzen …";
I18N.en.maintenanceSelecting = "Selecting ServiceApp for boot …";
I18N.de.maintenanceStarting = "ServiceApp starten …";
I18N.en.maintenanceStarting = "Starting ServiceApp …";
I18N.de.maintenanceStopping = "Hauptfirmware wird gestartet …";
I18N.en.maintenanceStopping = "Starting main firmware …";

I18N.de.maintenanceDetecting = "Betriebsmodus ermitteln …";
I18N.en.maintenanceDetecting = "Detecting operating mode …";
I18N.de.maintenanceError = "Wartungsmodus-Fehler";
I18N.en.maintenanceError = "Maintenance error";
I18N.de.maintenanceReason_state_unknown = "Zustand unbekannt";
I18N.en.maintenanceReason_state_unknown = "State unknown";
I18N.de.maintenanceReason_main_start_unconfirmed = "Start der Hauptfirmware nicht bestätigt – Zustand unbekannt";
I18N.en.maintenanceReason_main_start_unconfirmed = "Main firmware start not confirmed – state unknown";
I18N.de.maintenanceReason_service_start_unconfirmed = "Start der ServiceApp nicht bestätigt – Zustand unbekannt";
I18N.en.maintenanceReason_service_start_unconfirmed = "ServiceApp start not confirmed – state unknown";
I18N.de.maintenanceReason_boot_reply_missing = "Keine Bootantwort; Betriebsmodus erneut geprüft";
I18N.en.maintenanceReason_boot_reply_missing = "No boot reply; operating mode checked again";
I18N.de.maintenanceReason_serial_port_missing = "COM-Port auswählen";
I18N.en.maintenanceReason_serial_port_missing = "Select a COM port";
I18N.de.maintenanceReason_operation_busy = "Gerät führt einen anderen Vorgang aus";
I18N.en.maintenanceReason_operation_busy = "Device is busy";
I18N.de.maintenanceReason_layout_invalid = "Partitionslayout nicht unterstützt";
I18N.en.maintenanceReason_layout_invalid = "Unsupported partition layout";
I18N.de.maintenanceReason_persistence_unavailable = "Geräteeinstellungen nicht verfügbar";
I18N.en.maintenanceReason_persistence_unavailable = "Device settings unavailable";
I18N.de.maintenanceReason_filesystem_unavailable = "Dateisystem nicht verfügbar";
I18N.en.maintenanceReason_filesystem_unavailable = "Filesystem unavailable";
I18N.de.maintenanceReason_reboot_pending = "Neustart bereits vorgemerkt";
I18N.en.maintenanceReason_reboot_pending = "Reboot already scheduled";
I18N.de.maintenanceReason_app_update_incomplete = "Firmwareupdate unvollständig";
I18N.en.maintenanceReason_app_update_incomplete = "Firmware update incomplete";
I18N.de.maintenanceReason_filesystem_update_incomplete = "Dateisystemupdate unvollständig";
I18N.en.maintenanceReason_filesystem_update_incomplete = "Filesystem update incomplete";
I18N.de.maintenanceReason_app_image_invalid = "Hauptfirmware ungültig";
I18N.en.maintenanceReason_app_image_invalid = "Invalid main firmware image";
I18N.de.maintenanceReason_update_not_ready = "Update noch nicht startbereit";
I18N.en.maintenanceReason_update_not_ready = "Update not ready";
I18N.de.maintenanceReason_update_handoff_failed = "Updateübergabe fehlgeschlagen";
I18N.en.maintenanceReason_update_handoff_failed = "Update handoff failed";
I18N.de.maintenanceReason_status_write_failed = "Status konnte nicht gespeichert werden";
I18N.en.maintenanceReason_status_write_failed = "Could not save status";
I18N.de.maintenanceReason_boot_selection_failed = "Bootziel konnte nicht gesetzt werden";
I18N.en.maintenanceReason_boot_selection_failed = "Could not set boot target";
I18N.de.maintenanceReason_unknown_command = "Wartungsbefehl nicht unterstützt";
I18N.en.maintenanceReason_unknown_command = "Maintenance command not supported";
I18N.de.maintenanceReason_line_too_long = "Wartungsbefehl zu lang";
I18N.en.maintenanceReason_line_too_long = "Maintenance command too long";

let currentLang = "en";
let appConfig = {
  service_tool_version: "2.1.5",
  language: "en",
  appearance: "light",
  debug_output: false,
  device_url: "http://brautomat.local",
  package_source: "release",
  package_ref: "",
  package_dir: "",
  open_package_dir: "",
  inventory_root: "",
  baud_rate: 460800,
  serial_baud_rate: 115200,
  serial_port: ""
};
let lastDeviceStatus = {
  state: "offline",
  firmware: "",
  transport: "",
  version_source: ""
};
let firmwareUpdateState = null;
let firmwareUpdatePreview = null;
let firmwareCheckSequence = 0;
let lastFirmwareUpdatePromptKey = "";
let checkDeviceInFlight = null;
let activeProcessPollInFlight = false;
let startupTraceEpochMs = 0;
let startupTraceActive = false;
const STARTUP_TRACE_WINDOW_MS = 30000;
const MANAGEMENT_KINDS = {
  mashplans: { prefix: "mashplans" },
  fermenterplans: { prefix: "fermenterplans" },
  profiles: { prefix: "profiles" },
  config: { prefix: "config" }
};
const MANAGEMENT_SORT_COLUMNS = ["name", "mtime", "size"];
const MANAGEMENT_SORT_DEFAULT = { key: "name", direction: "asc" };
const managementSortState = {};
const managementListCache = {};
const managementEmptyState = {};
const managementSelectionState = {};
const managementLocalDirState = {};
const managementVersionExpanded = {};
const managementLoadingState = {};
const BACKUP_SORT_COLUMNS = ["name", "version", "mtime", "size"];
const BACKUP_SORT_DEFAULT = { key: "name", direction: "asc" };
let backupSortState = { ...BACKUP_SORT_DEFAULT };
let backupListCache = [];
let testRunnerCatalog = null;
let testRunnerPollTimer = null;
let inventoryConflictResolver = null;
let inventoryDetailState = null;
let appStartupPendingTasks = 0;
let serialAutoscroll = true;
let serviceToolUpdateState = null;

function $(id) { return document.getElementById(id); }
function text(key) { return I18N[currentLang][key] || key; }
function hideTestRunnerViaQuery() {
  return new URLSearchParams(window.location.search).get("hide_test") === "1";
}
function serviceToolTitle() {
  return `Brautomat32 ServiceTool V ${appConfig.service_tool_version || "2.1.5"}`;
}

function queueDeferredLoad(taskName, fn, delayMs = 0) {
  window.setTimeout(async () => {
    try {
      await fn();
      writeStartupTrace(`${taskName} done`, { force: true });
    } catch (err) {
      console.error(err);
      writeStartupTrace(`${taskName} failed: ${String(err)}`, { force: true });
    }
  }, delayMs);
}

function runtimeDirectoryFallback() {
  return window.location.pathname ? window.location.pathname.replace(/\/[^/]*$/, "").replace(/\//g, "\\") : "";
}

function openPackageDirValue() {
  return (appConfig.open_package_dir || "").trim() || runtimeDirectoryFallback();
}
function scrollOutputToEnd(id) {
  const node = $(id);
  if (node) node.scrollTop = node.scrollHeight;
}

function scrollSerialLogToEnd() {
  if (serialAutoscroll) {
    scrollOutputToEnd("serialLog");
  }
}

function updateSerialAutoscrollButton() {
  const button = $("serialAutoscrollBtn");
  if (!button) return;
  button.classList.toggle("primary", serialAutoscroll);
  button.classList.toggle("ghost", !serialAutoscroll);
  button.setAttribute("aria-pressed", serialAutoscroll ? "true" : "false");
  button.title = buttonTooltip("serialAutoscrollTooltip");
}

function setStatus(id, value) {
  $(id).textContent = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  scrollOutputToEnd(id);
}
function appendTimestampedStatus(id, message) {
  const node = $(id);
  if (!node) return;
  const now = new Date();
  const pad = (value, width = 2) => String(value).padStart(width, "0");
  const line = `[${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${pad(now.getMilliseconds(), 3)}] ${message}`;
  node.textContent = node.textContent ? `${node.textContent}\n${line}` : line;
  scrollOutputToEnd(id);
}
function startupTraceTimestamp() {
  const now = new Date();
  const pad = (value, width = 2) => String(value).padStart(width, "0");
  return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${pad(now.getMilliseconds(), 3)}`;
}
function startupTraceDeltaMs() {
  if (!startupTraceEpochMs) return 0;
  return Math.max(0, Math.round(performance.now() - startupTraceEpochMs));
}
function writeStartupTrace(message, { reset = false, force = false } = {}) {
  if (reset) {
    startupTraceEpochMs = performance.now();
    startupTraceActive = true;
    setStatus("firmwareStatus", "");
  }
  if (!startupTraceActive && !force) return;
  if (!force && startupTraceEpochMs && (performance.now() - startupTraceEpochMs) > STARTUP_TRACE_WINDOW_MS) {
    startupTraceActive = false;
    return;
  }
  const line = `[${startupTraceTimestamp()}][+${startupTraceDeltaMs()} ms] ${message}`;
  const node = $("firmwareStatus");
  if (node) {
    node.textContent = node.textContent ? `${node.textContent}\n${line}` : line;
    scrollOutputToEnd("firmwareStatus");
  }
  console.info(`[startup] ${line}`);
}
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function currentSerialProvisioning() {
  return {
    serial_port: $("portSelect").value || "",
    serial_baud: 115200
  };
}

function wifiTransportProvisioning() {
  const state = $("deviceConnectionState")?.dataset?.state || "";
  if (state === "online") {
    return { serial_port: "", serial_baud: Number($("serialBaudSelect").value || 115200) };
  }
  return currentSerialProvisioning();
}

function setButtonsDisabled(ids, disabled) {
  ids.forEach(id => {
    const node = $(id);
    if (node) node.disabled = disabled;
  });
}

function debugEnabled() {
  const forced = new URLSearchParams(window.location.search).get("debug");
  if (forced === "1" || forced === "true") return true;
  return !!appConfig.debug_output;
}

function applyDebugPanels() {
  const enabled = debugEnabled();
  const checkbox = $("debugOutput");
  if (checkbox) checkbox.checked = enabled;
  document.querySelectorAll(".debug-panel").forEach(node => {
    node.classList.toggle("hidden-panel", !enabled);
  });
}

function setInlineStatus(id, message) {
  const node = $(id);
  if (node) node.textContent = message;
}

function setSpinner(id, active) {
  const node = $(id);
  if (node) node.classList.toggle("hidden-spinner", !active);
}

function appStartupTaskStart(message = "") {
  appStartupPendingTasks += 1;
  if (message && $("appLoadingText")) $("appLoadingText").textContent = message;
  $("appLoadingOverlay")?.classList.remove("hidden-panel");
}

function appStartupTaskDone() {
  appStartupPendingTasks = Math.max(0, appStartupPendingTasks - 1);
  if (appStartupPendingTasks === 0) {
    $("appLoadingOverlay")?.classList.add("hidden-panel");
  }
}

function sleep(ms) {
  return new Promise(resolve => window.setTimeout(resolve, ms));
}

// A different USB device is a session connection, never an edit of a saved profile.
let temporarySerialConnection = null;
let selectedConnectionPort = null;
let sessionProfilePort = null;
let networkOnlySelection = false;
function activeConnectionProfile() {
  if (!appConfig.profiles_enabled) return null;
  if (appConfig.device_profiles?.length) {
    return appConfig.device_profiles.find(profile => profile.id === appConfig.active_device_id);
  }
  return {id: "primary", port: appConfig.serial_port || "", url: appConfig.device_url};
}
function activeProfilePortOverride(profile = activeConnectionProfile()) {
  return profile && sessionProfilePort?.id === profile.id ? sessionProfilePort : null;
}
function directSerialBinding() {
  return selectedConnectionPort && !activeConnectionProfile();
}
function verifiedSerialUrl() {
  return lastDeviceStatus?.serial_confirmed && lastDeviceStatus.serial_port === selectedConnectionPort &&
    lastDeviceStatus.state === "online" ? lastDeviceStatus.base_url : "";
}
function connectionRequestOptions(path, options) {
  if (!options.body || path === "/api/device/status") return options;
  const body = { ...options.body };
  if (activeConnectionProfile() && lastDeviceStatus?.serial_mismatch && (body.port || body.serial_port) &&
      ["/api/flash", "/api/migration", "/api/wifi/save", "/api/wifi/reset", "/api/device/reboot"].includes(path)) {
    throw new Error(currentLang === "de" ? "Der USB-Port gehört zu einem anderen Brautomat als die Profiladresse." :
      "The USB port belongs to a different Brautomat than the profile address.");
  }
  if (activeProfilePortOverride()?.port && body.port && ["/api/migration", "/api/firmware/backup"].includes(path)) {
    if (body.port !== selectedConnectionPort || !verifiedSerialUrl()) {
      throw new Error(currentLang === "de" ? "USB-Anschluss und Profiladresse müssen für diesen Vorgang zum selben Brautomat gehören." :
        "This operation requires the USB port and profile address to belong to the same Brautomat.");
    }
    return { ...options, body: { ...body, base_url: verifiedSerialUrl() } };
  }
  if (path.startsWith("/api/explorer/") && body.side === "local" && body.action !== "transfer") return options;
  // Management requests already carry the selected target. Never reroute a pending operation.
  if (Object.hasOwn(body, "base_url") && (path.startsWith("/api/explorer/") ||
      path.startsWith("/api/inventory/") || path === "/api/designer/snapshot-device" ||
      path === "/api/maintenance/firmware" || path === "/api/maintenance/brew-state/reset")) {
    if (body.base_url !== managementDeviceUrl()) {
      throw new Error(currentLang === "de" ? "Gerät wurde gewechselt." : "Device changed.");
    }
    if (!body.base_url) {
      throw new Error(currentLang === "de" ? "Für den ausgewählten USB-Brautomat ist noch keine Netzwerkadresse bestätigt." :
        "No network address has been verified for the selected USB Brautomat.");
    }
    return options;
  }
  if (directSerialBinding() && Object.hasOwn(body, "base_url")) {
    const serialOnly = !!(body.serial_port || body.port) && (path.startsWith("/api/wifi/") ||
      path.startsWith("/api/maintenance/") || path === "/api/flash" || path === "/api/device/reboot");
    const address = verifiedSerialUrl();
    if (!address && !serialOnly) {
      throw new Error(currentLang === "de" ? "Für den ausgewählten USB-Brautomat ist noch keine Netzwerkadresse bestätigt." :
        "No network address has been verified for the selected USB Brautomat.");
    }
    return { ...options, body: { ...body, base_url: address } };
  }
  if (!temporarySerialConnection) return options;
  if (Object.hasOwn(body, "base_url") || Object.hasOwn(body, "device_url")) {
    const url = $("deviceUrl").value.trim();
    const serialOnly = path === "/api/maintenance/status" ||
      (path.startsWith("/api/wifi/") && !!body.serial_port);
    if (!url && !serialOnly && path !== "/api/config") {
      throw new Error(currentLang === "de"
        ? "Für das angeschlossene Gerät ist noch keine Netzwerkadresse bekannt. Bitte die Geräteverbindung prüfen."
        : "The connected device has no known network address yet. Please check its connection.");
    }
    if (Object.hasOwn(body, "base_url")) body.base_url = url;
    if (Object.hasOwn(body, "device_url") && path !== "/api/config") body.device_url = url;
  }
  return { ...options, body };
}
async function api(path, options = {}) {
  if ((temporarySerialConnection || directSerialBinding()) && path.includes("?")) {
    const [route, query] = path.split("?", 2);
    const params = new URLSearchParams(query);
    if (params.has("base_url")) {
      const adjusted = connectionRequestOptions(route, { body: Object.fromEntries(params) });
      params.set("base_url", adjusted.body.base_url);
      path = `${route}?${params}`;
    }
  }
  options = connectionRequestOptions(path, options);
  const controller = options.timeoutMs ? new AbortController() : null;
  const timer = controller ? window.setTimeout(() => controller.abort(), options.timeoutMs) : null;
  try {
    const res = await fetch(path, {
      method: options.method || "GET",
      headers: { "Content-Type": "application/json" },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller?.signal
    });
    const json = await res.json();
    if (!res.ok) throw Object.assign(new Error(json.error || JSON.stringify(json)), {
      status: res.status, debugLogs: json.debug_logs
    });
    return json;
  } catch (err) {
    if (controller?.signal.aborted) {
      throw new Error(currentLang === "de" ? "Zeitüberschreitung bei der Geräteprüfung." : "Device check timed out.");
    }
    throw err;
  } finally {
    if (timer !== null) window.clearTimeout(timer);
  }
}

async function saveConfig(partial = {}) {
  const connection = temporarySerialConnection ? {
    serial_port: temporarySerialConnection.savedPort,
    device_url: temporarySerialConnection.savedUrl
  } : {};
  appConfig = await api("/api/config", { method: "POST", body: { ...appConfig, ...partial, ...connection } });
  currentLang = appConfig.language || "en";
  if (typeof refreshWorkspaceProfiles === "function") refreshWorkspaceProfiles();
  return appConfig;
}

function updateWifiPasswordVisibility(inputId = "wifiPassword", buttonId = "wifiPasswordReveal") {
  const visible = $(inputId).type === "text";
  const button = $(buttonId);
  button.title = currentLang === "de"
    ? (visible ? "Passwort verbergen" : "Passwort anzeigen")
    : (visible ? "Hide password" : "Show password");
  button.setAttribute("aria-label", button.title);
  button.setAttribute("aria-pressed", String(visible));
}

function applyLanguage() {
  if (typeof ServiceToolTheme !== "undefined") ServiceToolTheme.translate(currentLang);
  updateWifiPasswordVisibility();
  if (typeof translateExplorer === "function") translateExplorer();
  if (typeof translateWorkspace === "function") translateWorkspace();
  document.documentElement.lang = currentLang;
  document.title = serviceToolTitle();
  if ($("appLoadingText")) $("appLoadingText").textContent = text("appLoadingText");
  [
      "subtitle", "langLabel", "debugOutputLabel", "tabBackup", "tabLogging", "tabFirmware", "tabManagement", "tabTestRunner", "tabMigration",
      "includeApiLabel", "backupTitle", "backupRestoreStatusTitle",
      "wifiTitle", "wifiScanLabel", "wifiSsidLabel", "wifiPasswordLabel",
    "restoreTitle", "restoreFileLabel", "flashTitle", "firmwareBackupTitle", "firmwareBackupHint", "webfilesTitle", "webfilesHint", "webfilesLanguageLabel", "firmwareStatusTitle", "managementStatusTitle", "managementDeviceFilesTitle", "managementDeviceFilesTitle2", "managementDeviceFilesTitle3", "managementDeviceFilesTitle4", "managementLocalFilesTitle", "managementLocalFilesTitle2", "managementLocalFilesTitle3", "managementLocalFilesTitle4", "inventoryRootLabel", "managementMashplansTab", "managementFermenterplansTab", "managementProfilesTab", "managementConfigTab", "packageSourceLabel", "packageVersionLabel", "activeFirmwareLabel", "portLabel", "baudLabel", "eraseFlashLabel",
      "littlefsLabel", "flashBackupWarning", "firmwareProgressTitle", "packageLabel", "migrationTitle", "migrationHint",
      "serialTitle",
      "serialPortLabel", "serialBaudLabel", "guideTitle", "testRunnerTitle", "testRunnerHint", "testRunnerSuiteLabel", "testRunnerSuiteInfoTitle",
      "testRunnerDeviceKeyLabel", "testRunnerResultTitle", "testRunnerSummarySuiteLabel", "testRunnerSummaryStatusLabel",
      "testRunnerSummaryCountsLabel", "testRunnerSummaryReportLabel", "testRunnerStatusTitle"
    ].forEach(key => {
      const node = $(key);
      if (node) node.textContent = text(
        key
          .replace(/Title[2-4]$/, "Title")
          .replace(/FilesTitle[2-4]$/, "FilesTitle")
          .replace(/Tab$/, "Tab")
      );
    });
  const managementTabLabels = {
    managementTabMashplans: "managementMashplansTab",
    managementTabFermenterplans: "managementFermenterplansTab",
    managementTabProfiles: "managementProfilesTab",
    managementTabConfig: "managementConfigTab"
  };
  Object.entries(managementTabLabels).forEach(([id, key]) => {
    const node = $(id);
    if (node) node.textContent = text(key);
  });
  $("title").textContent = serviceToolTitle();
  $("checkDevice").innerHTML = '<i class="icon-loop2 button-icon" aria-hidden="true"></i>';
  const portSelect = $("portSelect");
  if (portSelect.dataset.missingProfilePort) {
    portSelect.options[0].textContent = portSelect.dataset.missingProfilePort + " · " + text("profilePortUnavailable");
  }
  $("openDeviceUrl").innerHTML = '<i class="icon-exit button-icon" aria-hidden="true"></i>';
  $("checkServiceToolUpdate").textContent = currentLang === "de" ? "Auf Updates prüfen" : "Check for updates";
  $("openGuide").textContent = currentLang === "de" ? "Hilfe" : "Help";
  $("backupBtn").innerHTML = '<i class="icon-download button-icon" aria-hidden="true"></i>';
  $("backupRenameBtn").innerHTML = '<i class="icon-pencil button-icon" aria-hidden="true"></i>';
  $("backupInfoBtn").innerHTML = '<i class="icon-eye button-icon" aria-hidden="true"></i>';
  $("backupDeleteBtn").innerHTML = '<i class="icon-trash-o button-icon" aria-hidden="true"></i>';
  $("restoreFilePickBtn").innerHTML = '<i class="icon-folder-open button-icon" aria-hidden="true"></i>';
  $("wifiResetBtn").textContent = text("wifiResetBtn");
  $("wifiScanBtn").innerHTML = text("wifiScanBtn");
  $("wifiSaveBtn").textContent = text("wifiSaveBtn");
  $("restoreBtn").innerHTML = '<i class="icon-box-add button-icon" aria-hidden="true"></i>';
  $("refreshPorts").innerHTML = '<i class="icon-refresh button-icon" aria-hidden="true"></i>';
  $("choosePackageDir").innerHTML = '<i class="icon-folder-open button-icon" aria-hidden="true"></i>';
  if ($("chooseInventoryRoot")) $("chooseInventoryRoot").innerHTML = '<i class="icon-folder-open button-icon" aria-hidden="true"></i>';
  $("telegrafBinaryPickBtn").innerHTML = '<i class="icon-file-empty button-icon" aria-hidden="true"></i>';
  $("telegrafBinaryPickBtn").setAttribute("aria-label", text("telegrafBinaryPickBtn"));
  $("telegrafTemplatesPickBtn").innerHTML = '<i class="icon-folder-open button-icon" aria-hidden="true"></i>';
  $("telegrafTemplatesPickBtn").setAttribute("aria-label", text("telegrafTemplatesPickBtn"));
  $("backupFirmwareBtn").innerHTML = '<i class="icon-download button-icon" aria-hidden="true"></i>';

  $("updateWebfilesBtn").textContent = text("updateWebfilesBtn");
  for (const id of ["checkFirmwareUpdateBtn", "flashBackupBtn", "firmwareUpdateMigration", "flashBackupConnection", "flashUsbConnection", "flashBackToPackage"]) $(id).textContent = text(id);
  $("firmwareUpdateConnection").textContent = text("goToDevice");
  if (!$("firmwareUpdateConnection").classList.contains("hidden-panel")) setInlineStatus("firmwareUpdateHint", text("firmwareUpdateOffline"));
  $("installLanguageBtn").textContent = text("installLanguageBtn");
  $("firmwareTransportHint").textContent = currentLang === "de"
    ? "Sucht auf GitHub nach einem passenden Update und installiert es über die Netzwerkverbindung zum Brautomat."
    : "Checks GitHub for a matching update and installs it over the network connection to the Brautomat.";
  $("firmwarePackageTitle").textContent = currentLang === "de" ? "Firmware aus Paket installieren" : "Install firmware from a package";
  $("firmwareReleaseTitle").textContent = currentLang === "de" ? "Veröffentlichte Firmware aktualisieren" : "Update published firmware";
  renderMaintenanceButton();
  for (const id of ["migrationBackupHint", "migrationPackageHint", "migrationRecoveryLabel", "migrationRefresh", "migrationResume", "migrationRestore", "migrationDiscard", "migrationRecoveryHint"]) {
    if ($(id)) $(id).textContent = text(id);
  }
  $("migrateBtn").textContent = text("migrateBtn");
  $("migrationHint").textContent = text("migrationHint");
  if ($("migrationRequirementSource")) $("migrationRequirementSource").textContent = text("migrationRequirementSource");
  if ($("migrationRequirementTarget")) $("migrationRequirementTarget").textContent = text("migrationRequirementTarget");
  if ($("migrationRequirementTransport")) $("migrationRequirementTransport").textContent = text("migrationRequirementTransport");
  $("serialStartBtn").innerHTML = text("serialStartBtn");
  $("migrationHint").textContent = text("migrationHint");
  if ($("migrationRequirementSource")) $("migrationRequirementSource").textContent = text("migrationRequirementSource");
  if ($("migrationRequirementTarget")) $("migrationRequirementTarget").textContent = text("migrationRequirementTarget");
  if ($("migrationRequirementTransport")) $("migrationRequirementTransport").textContent = text("migrationRequirementTransport");
  $("serialStopBtn").innerHTML = text("serialStopBtn");
  $("serialClearBtn").innerHTML = text("serialClearBtn");
  $("serialAutoscrollBtn").innerHTML = '<i class="icon-arrow-down2 button-icon" aria-hidden="true"></i>';
  $("serialRebootBtn").innerHTML = '<i class="icon-refresh button-icon" aria-hidden="true"></i>';
  $("serialCopyBtn").innerHTML = '<i class="icon-copy button-icon" aria-hidden="true"></i>';
  updateSerialAutoscrollButton();
  updateFlashBackupWarning();
  updateActiveProcessState(lastDeviceStatus);
  refreshSortableHeaders();
  [
    "assistantStatusClearBtn",
    "firmwareStatusClearBtn",
    "managementStatusClearBtn",
    "backupRestoreStatusClearBtn",
    "testRunnerStatusClearBtn",
    "migrationStatusClearBtn"
  ].forEach(id => {
    const node = $(id);
    if (node) node.innerHTML = '<i class="icon-trash-o button-icon" aria-hidden="true"></i>';
  });
  [
    "assistantStatusCopyBtn",
    "firmwareStatusCopyBtn",
    "managementStatusCopyBtn",
    "backupRestoreStatusCopyBtn",
    "testRunnerStatusCopyBtn",
    "migrationStatusCopyBtn"
  ].forEach(id => {
    const node = $(id);
    if (node) node.innerHTML = '<i class="icon-copy button-icon" aria-hidden="true"></i>';
  });
  if ($("testRunnerStartBtn")) $("testRunnerStartBtn").textContent = text("testRunnerStartBtn");
  if ($("testRunnerStopBtn")) $("testRunnerStopBtn").textContent = text("testRunnerStopBtn");
  if ($("serviceToolUpdateTitle")) $("serviceToolUpdateTitle").textContent = text("serviceToolUpdateTitle");
  if ($("downloadServiceToolUpdate")) $("downloadServiceToolUpdate").textContent = text("serviceToolUpdateDownloadBtn");
  if ($("firmwareUpdateTitle")) $("firmwareUpdateTitle").textContent = text("firmwareUpdateTitle");
  document.querySelectorAll(".dialog-close").forEach(button => {
    button.title = text("serviceToolUpdateCloseBtn");
    button.setAttribute("aria-label", button.title);
  });
  if ($("startFirmwareWebUpdate")) $("startFirmwareWebUpdate").textContent = text("firmwareUpdateStartBtn");
  applyButtonTooltips();
  if (typeof applyAppActionIcons === "function") applyAppActionIcons();
  updateDeviceConnectionState($("deviceConnectionState").dataset.state || "offline");
  renderGuide();
  renderTestRunnerSuiteInfo($("testRunnerSuite")?.value || "");
  refreshTelegrafBinaryPath();
}

function buttonTooltip(key) {
  const value = text(key) || "";
  return String(value)
    .replace(/<[^>]+>/g, " ")
    .replace(/^[^\p{L}\p{N}]+/u, "")
    .replace(/\s+/g, " ")
    .trim();
}

function applyButtonTooltips() {
  const mappings = {
    checkDevice: "checkDevice",
    openDeviceUrl: "openDeviceUrl",
    checkServiceToolUpdate: "checkServiceToolUpdate",
    openGuide: "guideTitle",
    backupBtn: "backupBtnTooltip",
    backupRenameBtn: "backupRenameBtn",
    backupInfoBtn: "backupInfoBtn",
    backupDeleteBtn: "backupDeleteBtn",
    restoreFilePickBtn: "restoreFilePickBtn",
    wifiResetBtn: "wifiResetTooltip",
    wifiScanBtn: "wifiScanTooltip",
    wifiSaveBtn: "wifiSaveTooltip",
    restoreBtn: "restoreBtn",
    choosePackageDir: "choosePackageDir",
    chooseInventoryRoot: "chooseInventoryRoot",
    telegrafBinaryPickBtn: "telegrafBinaryPickBtn",
    telegrafTemplatesPickBtn: "telegrafTemplatesPickBtn",
    refreshPorts: "refreshPorts",
    backupFirmwareBtn: "backupFirmwareBtn",
    checkFirmwareUpdateBtn: "checkFirmwareUpdateBtn",
    mashplansRefreshDevice: "managementRefreshBtn",
    mashplansRefreshLocal: "managementRefreshBtn",
    mashplansDeleteDevice: "managementDeleteDeviceBtn",
    mashplansDeleteLocal: "managementDeleteLocalBtn",
    mashplansInfoDevice: "managementInfoDeviceBtn",
    mashplansInfoLocal: "managementInfoLocalBtn",
    mashplansCopyToLocal: "managementCopyToLocalBtn",
    mashplansCopyToDevice: "managementCopyToDeviceBtn",
    mashplansRenameDevice: "managementRenameDeviceBtn",
    mashplansRenameLocal: "managementRenameLocalBtn",
    mashplansLocalUp: "managementLocalUpBtn",
    mashplansLocalNewFolder: "managementLocalNewFolderBtn",
    mashplansLocalNewFile: "managementLocalNewFileBtn",
    fermenterplansRefreshDevice: "managementRefreshBtn",
    fermenterplansRefreshLocal: "managementRefreshBtn",
    fermenterplansDeleteDevice: "managementDeleteDeviceBtn",
    fermenterplansDeleteLocal: "managementDeleteLocalBtn",
    fermenterplansInfoDevice: "managementInfoDeviceBtn",
    fermenterplansInfoLocal: "managementInfoLocalBtn",
    fermenterplansCopyToLocal: "managementCopyToLocalBtn",
    fermenterplansCopyToDevice: "managementCopyToDeviceBtn",
    fermenterplansRenameDevice: "managementRenameDeviceBtn",
    fermenterplansRenameLocal: "managementRenameLocalBtn",
    fermenterplansLocalUp: "managementLocalUpBtn",
    fermenterplansLocalNewFolder: "managementLocalNewFolderBtn",
    fermenterplansLocalNewFile: "managementLocalNewFileBtn",
    profilesRefreshDevice: "managementRefreshBtn",
    profilesRefreshLocal: "managementRefreshBtn",
    profilesDeleteDevice: "managementDeleteDeviceBtn",
    profilesDeleteLocal: "managementDeleteLocalBtn",
    profilesInfoDevice: "managementInfoDeviceBtn",
    profilesInfoLocal: "managementInfoLocalBtn",
    profilesCopyToLocal: "managementCopyToLocalBtn",
    profilesCopyToDevice: "managementCopyToDeviceBtn",
    profilesRenameDevice: "managementRenameDeviceBtn",
    profilesRenameLocal: "managementRenameLocalBtn",
    profilesLocalUp: "managementLocalUpBtn",
    profilesLocalNewFolder: "managementLocalNewFolderBtn",
    profilesLocalNewFile: "managementLocalNewFileBtn",
    configRefreshDevice: "managementRefreshBtn",
    configRefreshLocal: "managementRefreshBtn",
    configDeleteDevice: "managementDeleteDeviceBtn",
    configDeleteLocal: "managementDeleteLocalBtn",
    configInfoDevice: "managementInfoDeviceBtn",
    configInfoLocal: "managementInfoLocalBtn",
    configCopyToLocal: "managementCopyToLocalBtn",
    configCopyToDevice: "managementCopyToDeviceBtn",
    configRenameDevice: "managementRenameDeviceBtn",
    configRenameLocal: "managementRenameLocalBtn",
    configLocalUp: "managementLocalUpBtn",
    configLocalNewFolder: "managementLocalNewFolderBtn",
    configLocalNewFile: "managementLocalNewFileBtn",
    serialStartBtn: "serialStartTooltip",
    serialStopBtn: "serialStopTooltip",
    serialClearBtn: "serialClearTooltip",
    serialAutoscrollBtn: "serialAutoscrollTooltip",
    serialRebootBtn: "serialRebootBtn",
    serialCopyBtn: "serialCopyBtn",
    assistantStatusClearBtn: "statusClearBtn",
    firmwareStatusClearBtn: "statusClearBtn",
    managementStatusClearBtn: "statusClearBtn",
    backupRestoreStatusClearBtn: "statusClearBtn",
    testRunnerStatusClearBtn: "statusClearBtn",
    migrationStatusClearBtn: "statusClearBtn",
    assistantStatusCopyBtn: "statusCopyBtn",
    firmwareStatusCopyBtn: "statusCopyBtn",
    managementStatusCopyBtn: "statusCopyBtn",
    backupRestoreStatusCopyBtn: "statusCopyBtn",
    testRunnerStatusCopyBtn: "statusCopyBtn",
    migrationStatusCopyBtn: "statusCopyBtn",
    testRunnerStartBtn: "testRunnerStartTooltip",
    testRunnerStopBtn: "testRunnerStopTooltip"
  };
  Object.entries(mappings).forEach(([id, key]) => {
    const node = $(id);
    if (node) { node.title = buttonTooltip(key); node.setAttribute("aria-label", node.title); }
  });
}

function renderGuide() {
  if (!$("guideModal").classList.contains("hidden-panel")) loadGuideBook();
}

function closeServiceToolUpdateModal() {
  $("serviceToolUpdateModal")?.classList.add("hidden-panel");
  setInlineStatus("serviceToolUpdateStatus", "");
}

function renderServiceToolUpdate(data, explicit = false) {
  serviceToolUpdateState = data || null;
  const modal = $("serviceToolUpdateModal");
  const content = $("serviceToolUpdateContent");
  const downloadBtn = $("downloadServiceToolUpdate");
  if (!modal || !content || !downloadBtn) return;
  const available = data?.available === true;
  const installSupported = data?.install_supported === true;
  downloadBtn.classList.toggle("hidden-panel", !available);
  downloadBtn.disabled = !available;
  downloadBtn.textContent = installSupported ? text("serviceToolUpdateDownloadBtn") : text("serviceToolUpdateManualDownloadBtn");
  const rows = [
    [text("serviceToolUpdateCurrent"), data?.current_version || appConfig.service_tool_version || "-"],
    [text("serviceToolUpdateAvailable"), data?.version || "-"],
    [text("serviceToolUpdateReleased"), data?.released_at || "-"]
  ];
  const message = available ? text("serviceToolUpdateReady") : text("serviceToolUpdateNoUpdate");
  const notes = String(data?.notes || "").trim();
  content.innerHTML = `
    <p class="${available ? "service-update-ready" : "muted"}">${escapeHtml(message)}</p>
    <table class="detail-table">
      <tbody>
        ${rows.map(([key, value]) => `<tr><th>${escapeHtml(key)}</th><td>${escapeHtml(value)}</td></tr>`).join("")}
      </tbody>
    </table>
    ${notes ? `<section class="detail-section"><h3>${escapeHtml(text("serviceToolUpdateNotes"))}</h3><p>${escapeHtml(notes)}</p></section>` : ""}
  `;
  if (available || explicit) {
    modal.classList.remove("hidden-panel");
  }
}

async function checkServiceToolUpdate(explicit = false) {
  try {
    const data = await api("/api/servicetool/update/check");
    renderServiceToolUpdate(data, explicit);
  } catch (err) {
    if (explicit) {
      serviceToolUpdateState = null;
      const modal = $("serviceToolUpdateModal");
      const content = $("serviceToolUpdateContent");
      if (content) content.innerHTML = `<p class="status-line">Error: ${escapeHtml(String(err))}</p>`;
      $("downloadServiceToolUpdate")?.classList.add("hidden-panel");
      modal?.classList.remove("hidden-panel");
    }
  }
}

async function downloadServiceToolUpdate() {
  const button = $("downloadServiceToolUpdate");
  if (serviceToolUpdateState?.install_supported && !window.confirm(currentLang === "de"
    ? "Das ServiceTool wird beendet, aktualisiert und neu gestartet. Jetzt fortfahren?"
    : "ServiceTool will close, install the update, and restart. Continue?")) {
    return;
  }
  button.disabled = true;
  setInlineStatus("serviceToolUpdateStatus", text("serviceToolUpdateDownloading"));
  try {
    const data = await api("/api/servicetool/update/download", { method: "POST", body: {} });
    serviceToolUpdateState = data;
    setInlineStatus("serviceToolUpdateStatus", data.install_started
      ? text("serviceToolUpdateDownloaded")
      : text("serviceToolUpdateManualDownloaded"));
  } catch (err) {
    setInlineStatus("serviceToolUpdateStatus", `Error: ${String(err)}`);
    button.disabled = false;
  }
}

function closeFirmwareUpdateModal() {
  firmwareUpdatePreview = null;
  $("firmwareUpdateModal")?.classList.add("hidden-panel");
  setInlineStatus("firmwareUpdateStatus", "");
}

function renderFirmwareUpdate(data, explicit = false) {
  firmwareUpdateState = data || null;
  const modal = $("firmwareUpdateModal");
  const content = $("firmwareUpdateContent");
  const startBtn = $("startFirmwareWebUpdate");
  if (!modal || !content || !startBtn) return;
  const available = data?.available === true;
  const activeProcess = data?.device?.active_process?.state === "active";
  const processUnknown = data?.device?.active_process?.state !== "idle" && !activeProcess;
  startBtn.classList.toggle("hidden-panel", !available);
  startBtn.disabled = !available || activeProcess || processUnknown;
  const requiresUsb = data?.decision === "usb_required";
  const assistant = $("firmwareUpdateMigration");
  assistant.classList.toggle("hidden-panel", !requiresUsb && data?.decision !== "migration_required");
  assistant.textContent = text(requiresUsb ? "firmwareUpdateUsb" : "firmwareUpdateMigration");
  const rows = [
    [text("firmwareUpdateCurrent"), data?.current_version || "-"],
    [text("firmwareUpdateAvailable"), data?.version || "-"],
    [text("firmwareUpdateType"), data?.type || data?.ref || "-"],
    [text("firmwareUpdateReleased"), data?.release_date || "-"]
  ];
  const generationMessage = data?.decision === "migration_required"
    ? (currentLang === "de"
      ? "Die Zielversion benötigt ein neues Speicherlayout. Der Migrationsassistent führt durch Sicherung, Installation und Wiederherstellung."
      : "The target version requires a new storage layout. The migration assistant guides you through backup, installation and restore.")
    : requiresUsb
    ? (currentLang === "de" ? "Die Zielversion muss per USB installiert werden. Der Update-Assistent führt durch die Verbindung und Installation."
      : "The target firmware must be installed via USB. The update assistant guides you through connection and installation.")
    : data?.decision === "invalid_package"
    ? (currentLang === "de"
      ? "Das veröffentlichte Ziel gehört zur alten Firmwaregeneration und passt nicht zum ServiceApp-Layout. Update gesperrt."
      : "The published target belongs to the old firmware generation and does not match the ServiceApp layout. Update blocked.")
    : "";
  const message = generationMessage || (processUnknown
    ? (currentLang === "de" ? "Prozesszustand unbekannt. Gerätestatus erneut prüfen." : "Process state unknown. Check the device status again.")
    : activeProcess
    ? text("firmwareUpdateBlockedActive")
    : (available ? text("firmwareUpdateReady") : text("firmwareUpdateNoUpdate")));
  const notes = String(data?.notes || "").trim();
  content.innerHTML = `
    <p class="${available && !activeProcess && !processUnknown ? "service-update-ready" : "muted"}">${escapeHtml(message)}</p>
    <table class="detail-table">
      <tbody>
        ${rows.map(([key, value]) => `<tr><th>${escapeHtml(key)}</th><td>${escapeHtml(value)}</td></tr>`).join("")}
      </tbody>
    </table>
    ${notes ? `<section class="detail-section"><h3>${escapeHtml(text("firmwareUpdateNotes"))}</h3><p>${escapeHtml(notes)}</p></section>` : ""}
  `;
  if ((available && !activeProcess && !processUnknown) || explicit) {
    modal.classList.remove("hidden-panel");
  }
}

async function checkFirmwareUpdate(explicit = false) {
  const sequence = ++firmwareCheckSequence;
  const target = managementTargetKey();
  const current = () => sequence === firmwareCheckSequence && target === managementTargetKey();
  if (!deviceIsOnline()) {
    if (explicit) {
      setInlineStatus("firmwareUpdateHint", text("firmwareUpdateOffline"));
      $("firmwareUpdateConnection").classList.remove("hidden-panel");
    }
    return null;
  }
  try {
    const data = await api("/api/firmware/update/check", {
      method: "POST",
      body: { base_url: effectiveDeviceBaseUrl() }
    });
    if (!current()) return null;
    const promptKey = `${target}:${data?.current_version || "-"}>${data?.version || "-"}:${data?.ref || "-"}`;
    const shouldShow = explicit || (data?.available === true && promptKey !== lastFirmwareUpdatePromptKey);
    if (shouldShow) {
      lastFirmwareUpdatePromptKey = promptKey;
      firmwareUpdatePreview = data.available ? {target, data} : null;
      renderFirmwareUpdate(data, explicit);
    } else if (!firmwareUpdatePreview) {
      firmwareUpdateState = data;
    }
    return data;
  } catch (err) {
    if (!current()) return null;
    if (explicit) {
      firmwareUpdatePreview = null;
      firmwareUpdateState = null;
      const modal = $("firmwareUpdateModal");
      const content = $("firmwareUpdateContent");
      $("firmwareUpdateMigration").classList.add("hidden-panel");
      const message = err.message === "guided_development_unavailable"
        ? (currentLang === "de" ? "Für aktivierte Testversionen ist kein passendes Development-Paket veröffentlicht." : "No matching Development package has been published for the enabled test versions.")
        : String(err);
      if (content) content.innerHTML = '<p class="status-line">' + escapeHtml(message) + "</p>";
      $("startFirmwareWebUpdate")?.classList.add("hidden-panel");
      modal?.classList.remove("hidden-panel");
    }
    return null;
  }
}

async function startFirmwareWebUpdate() {
  const button = $("startFirmwareWebUpdate");
  button.disabled = true;
  setInlineStatus("firmwareUpdateStatus", text("firmwareUpdateStarting"));
  try {
    const checked = firmwareUpdatePreview;
    if (!checked || checked.target !== managementTargetKey() || !deviceIsOnline()) {
      closeFirmwareUpdateModal();
      await checkFirmwareUpdate(true);
      return;
    }
    const {device, current_version, version, ref, target_source} = checked.data;
    const preview = {base_url: device.base_url, resolved_ip: device.resolved_ip, current_version, version, ref, target_source};
    const data = await api("/api/firmware/update/start", {
      method: "POST",
      body: { base_url: effectiveDeviceBaseUrl(), include_api: true, preview }
    });
    setInlineStatus("firmwareUpdateStatus", text("firmwareUpdateStarted"));
    closeFirmwareUpdateModal();
    setStatus("firmwareStatus", "");
    appendStatus("firmwareStatus", text("firmwareUpdateTitle"), { job_started: data.job_id, status: "running" });
    watchJobToTarget(data.job_id, "firmwareStatus", text("firmwareUpdateTitle"), "flashInlineStatus")
      .then(() => {
        loadBackups().catch(console.error);
        scheduleDeviceCheckUntilOnline(4000, 24, 5000);
      })
      .catch(console.error);
  } catch (err) {
    setInlineStatus("firmwareUpdateStatus", `Error: ${String(err)}`);
    button.disabled = false;
  }
}

async function loadOverview() {
  const info = await api("/api/info");
  if (info.config && typeof info.config === "object") {
    appConfig = { ...appConfig, ...info.config };
  }
  currentLang = appConfig.language || "en";
  $("language").value = currentLang;
  $("debugOutput").checked = !!appConfig.debug_output;
  if (typeof ServiceToolTheme !== "undefined") ServiceToolTheme.apply(appConfig.appearance);
  $("deviceUrl").value = appConfig.device_url || "http://brautomat.local";
  $("packageSource").value = appConfig.package_source || "release";
  $("packageVersion").value = appConfig.package_dir || "";
  $("packageDir").value = $("packageSource").value === "open"
    ? openPackageDirValue()
    : (appConfig.package_dir || "");
  $("baudSelect").value = String(appConfig.baud_rate || 460800);
  $("serialBaudSelect").value = String(appConfig.serial_baud_rate || 115200);
  updateInventoryRootPath();
  syncFirmwareActions();
  renderSerial(info.serial || { lines: [] });
  applyTelegrafConfig(appConfig.telegraf || {});
  renderTelegraf(info.telegraf || { lines: [] });
}

let packageLoadEpoch = 0;
let packageSelectionReady = false;
let loadedPackageGeneration = "";
let migrationPackageSelection = false;
function packageSelectionGeneration() { return migrationPackageSelection ? "Updates" : "all"; }
function selectedPackageRef() { return $("packageVersion").selectedOptions[0]?.dataset.ref || ""; }
function selectedPackageRoot() { return $("packageDir").value.includes('/Updates/') ? 'Updates' : 'build'; }
function selectedPackageUsesIdf6() { return /\/ESP32-IDF6(?:dev)?\/?$/.test($("packageDir").value); }
function packageGeneration() {
  const version = parseDeviceFirmwareVersion(lastDeviceStatus?.firmware || "");
  return version && compareVersionTuple(version, [1, 67, 0]) < 0 ? "build" : "Updates";
}
async function loadPackages() {
  const epoch = ++packageLoadEpoch;
  const source = $("packageSource").value;
  const statusTarget = migrationPackageSelection ? "migrationInlineStatus" : "flashInlineStatus";
  const versionSelect = $("packageVersion");
  const versionGroup = $("packageVersionGroup");
  loadedPackageGeneration = packageSelectionGeneration();
  packageSelectionReady = source === "open";
  versionGroup.classList.toggle("hidden-panel", source !== "special");
  if (source === "open") { syncFirmwareActions(); return; }
  $("packageDir").value = "";
  versionSelect.innerHTML = "";
  const loading = document.createElement("option");
  loading.textContent = currentLang === "de" ? "Versionen werden geladen …" : "Loading versions …";
  loading.value = "";
  versionSelect.appendChild(loading);
  versionSelect.disabled = true;
  syncFirmwareActions();
  setInlineStatus(statusTarget, currentLang === "de" ? "Firmwarepakete werden geprüft …" : "Checking firmware packages …");
  try {
    const data = await api("/api/packages", {method:"POST", body:{
      firmware:lastDeviceStatus?.firmware || "", include_special:source === "special",
      purpose:migrationPackageSelection ? "migration" : "firmware"
    }});
    if (epoch !== packageLoadEpoch || source !== $("packageSource").value) return;
    const versions = data.special_versions || [];
    versionSelect.innerHTML = "";
    for (const item of versions) {
      const option = document.createElement("option");
      option.value = item.base_url; option.textContent = item.label;
      option.dataset.ref = item.ref;
      option.dataset.baseUrl = item.base_url;
      versionSelect.appendChild(option);
    }
    let selected;
    if (source === "special") {
      selected = versions.find(item => item.ref === appConfig.package_ref && item.base_url === appConfig.package_dir) || versions.find(item => item.ref === appConfig.package_ref) || versions[0];
      versionSelect.value = selected?.base_url || "";
      appConfig.package_ref = selected?.ref || "";
      versionSelect.disabled = !selected;
    } else selected = (data.packages || []).find(item => item.key === source);
    $("packageDir").value = selected?.base_url || selected?.path || "";
    appConfig.package_dir = $("packageDir").value;
    packageSelectionReady = !!$("packageDir").value && (source === "special" || selected?.available === true);
    setInlineStatus(statusTarget, packageSelectionReady ? "" : selected?.error
      ? `${currentLang === "de" ? "Paket konnte nicht geprüft werden" : "Could not verify package"}: ${selected.error}`
      : (currentLang === "de"
      ? "Für diese Firmwaregeneration ist hier kein vollständiges Paket verfügbar. Bitte eine andere Paketquelle wählen."
      : "No complete package is available here for this firmware generation. Select another source."));
  } catch (err) {
    if (epoch !== packageLoadEpoch) return;
    setInlineStatus(statusTarget, `${currentLang === "de"
      ? "Paketliste konnte nicht geladen werden. Internetverbindung prüfen und Paketquelle erneut auswählen."
      : "Could not load packages. Check the internet connection and select the source again."} ${String(err)}`);
  } finally {
    if (epoch === packageLoadEpoch) syncFirmwareActions();
  }
}

async function loadRepoLanguages() {
  const requestId = (loadRepoLanguages.requestId || 0) + 1;
  loadRepoLanguages.requestId = requestId;
  const source = $("packageSource").value;
  const ref = selectedPackageRef();
  const generation = packageGeneration();
  const idf6 = selectedPackageUsesIdf6();
  const isCurrent = () => loadRepoLanguages.requestId === requestId &&
    $("packageSource").value === source && selectedPackageRef() === ref &&
    packageGeneration() === generation && selectedPackageUsesIdf6() === idf6;
  const select = $("webfilesLanguage");
  const installBtn = $("installLanguageBtn");
  select.innerHTML = "";
  select.disabled = true;
  installBtn.disabled = true;
  setInlineStatus("languageListStatus", "");

  if (source === "open") {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = currentLang === "de" ? "Bitte eine Repository-Paketquelle auswählen" : "Select a repository package source";
    select.appendChild(option);
    select.disabled = true;
    installBtn.disabled = true;
    return;
  }

  if (source !== "open" && $("packageDir").value && selectedPackageRoot() !== generation) {
    setInlineStatus("languageListStatus", currentLang === "de"
      ? "Generationswechsel nur über USB oder Migration. Sprachinstallation ist für diese Auswahl gesperrt."
      : "Generation changes require USB or migration. Language installation is disabled for this selection.");
    return;
  }

  if (source === "special" && !ref.trim()) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = currentLang === "de" ? "Bitte zuerst eine Firmwareversion auswählen" : "Select a firmware version first";
    select.appendChild(option);
    setInlineStatus("languageListStatus", option.textContent);
    return;
  }

  const pending = document.createElement("option");
  pending.value = "";
  pending.textContent = currentLang === "de" ? "Sprachen werden geladen …" : "Loading languages …";
  select.appendChild(pending);
  let data;
  try {
    const query = new URLSearchParams({source, ref, package_root: generation,
      package_idf6: idf6 ? "1" : "0"});
    data = await api(`/api/languages/repo?${query}`);
  } catch (err) {
    if (!isCurrent()) return;
    select.innerHTML = "";
    const option = document.createElement("option");
    option.value = "";
    option.textContent = currentLang === "de" ? "Sprachliste konnte nicht geladen werden" : "Could not load language list";
    select.appendChild(option);
    select.disabled = true;
    installBtn.disabled = true;
    setInlineStatus("languageListStatus", currentLang === "de"
      ? "Sprachliste nicht erreichbar. Internetverbindung und ausgewählte Paketversion prüfen, dann erneut laden."
      : "Language list unavailable. Check the internet connection and selected package version, then reload.");
    return;
  }
  if (!isCurrent()) return;
  select.innerHTML = "";
  setInlineStatus("languageListStatus", "");
  const languages = Array.isArray(data.languages) ? data.languages : [];
  if (!languages.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = currentLang === "de" ? "Keine Sprachdateien in diesem Paket" : "No language files in this package";
    select.appendChild(option);
    select.disabled = true;
    installBtn.disabled = true;
    return;
  }

  const normalizedLanguages = languages
    .filter(item => item && typeof item === "object")
    .map(item => ({
      ...item,
      filename: String(item.filename || "").trim(),
      language: String(item.language || "").trim(),
      path: String(item.path || "").trim()
    }))
    .filter(item => item.filename && item.language);
  const languageKey = item => {
    const filename = String(item?.filename || "").trim().toLowerCase();
    const path = String(item?.path || "").trim().toLowerCase();
    const language = String(item?.language || "").trim().toLowerCase();
    if ([filename, path, language].some(value => value.includes("deutsch"))) return "deutsch";
    if ([filename, path, language].some(value => value.includes("english"))) return "english";
    return filename || path || language;
  };
  const byLanguageKey = new Map();
  normalizedLanguages.forEach(item => {
    const key = languageKey(item);
    if (key && !byLanguageKey.has(key)) {
      byLanguageKey.set(key, item);
    }
  });
  const primaryLanguageKey = currentLang === "de" ? "deutsch" : "english";
  const secondaryLanguageKey = currentLang === "de" ? "english" : "deutsch";
  const prioritized = [];
  const seen = new Set();

  [primaryLanguageKey, secondaryLanguageKey].forEach(key => {
    const item = byLanguageKey.get(key);
    if (item && !seen.has(languageKey(item))) {
      prioritized.push(item);
      seen.add(languageKey(item));
    }
  });

  const remaining = normalizedLanguages
    .filter(item => !seen.has(languageKey(item)))
    .sort((a, b) => a.language.localeCompare(b.language, currentLang === "de" ? "de" : "en", { sensitivity: "base" }));

  const ordered = [...prioritized, ...remaining];

  ordered.forEach((item, index) => {
    if (index === prioritized.length && remaining.length && prioritized.length) {
      const separator = document.createElement("option");
      separator.value = "";
      separator.textContent = "──────────";
      separator.textContent = "----------";
      separator.disabled = true;
      select.appendChild(separator);
    }
    const option = document.createElement("option");
    option.value = item.filename;
    option.textContent = item.language;
    select.appendChild(option);
  });
  if (prioritized.length) {
    select.value = prioritized[0].filename;
  } else if (ordered.length) {
    select.value = ordered[0].filename;
  }
  select.disabled = ordered.length === 0;
  installBtn.disabled = ordered.length === 0;
}

function formatTestRunnerCounts(counts = {}) {
  const entries = [
    ["total", counts.total],
    ["pass", counts.pass],
    ["warn", counts.warn],
    ["fail", counts.fail],
    ["skip", counts.skip]
  ].filter(([, value]) => typeof value === "number");
  if (!entries.length) return "-";
  return entries.map(([key, value]) => `${key.toUpperCase()}=${value}`).join(", ");
}

function formatTestRunnerReportLabel(value) {
  const raw = String(value || "").trim();
  if (!raw) return { text: "-", title: "" };
  try {
    const url = new URL(raw);
    const parts = url.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1] || raw;
    return { text: last, title: raw };
  } catch {
    const normalized = raw.replace(/\\/g, "/");
    const parts = normalized.split("/").filter(Boolean);
    const last = parts[parts.length - 1] || raw;
    return { text: last, title: raw };
  }
}

function extractTestRunnerCurrentStep(snapshot = {}) {
  const lines = Array.isArray(snapshot.lines) ? snapshot.lines : [];
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    const line = String(lines[index] || "").trim();
    const match = line.match(/\[[^\]]+\]\s+\[[^\]]+\]\s+start\s+\d+\/\d+\s+id=.*?\s+mode=.*?\s+title=(.+)$/);
    if (match) return match[1].trim();
  }
  if (snapshot.running) {
    const suiteLabel = String(snapshot.suite_label || "").trim();
    return suiteLabel ? `${suiteLabel}...` : "-";
  }
  return "-";
}

function renderTestRunnerSuiteInfo(suiteId) {
  const body = $("testRunnerSuiteInfoBody");
  if (!body) return;
  const suites = Array.isArray(testRunnerCatalog?.suites) ? testRunnerCatalog.suites : [];
  const suite = suites.find(item => item.id === suiteId) || null;
  if (!suite) {
    body.textContent = currentLang === "de"
      ? "Diese Suite ist nicht beschrieben."
      : "No description is available for this suite.";
    return;
  }
  const title = String(suite.info_title || suite.label || suite.id || "").trim();
  const description = String(suite.info_description || "").trim();
  const groups = Array.isArray(suite.groups) && suite.groups.length ? ` (${suite.groups.join(", ")})` : "";
  body.textContent = description ? `${title}${groups}: ${description}` : `${title}${groups}`;
}

function deriveTestRunnerCountsFromLines(lines = []) {
  const derived = { pass: 0, fail: 0, warn: 0 };
  if (!Array.isArray(lines) || !lines.length) return derived;
  lines.forEach((rawLine) => {
    const line = String(rawLine || "").trim();
    const match = line.match(/\bdone\s+\d+\/\d+\s+status=(PASS|FAIL|WARN)\b/i);
    if (!match) return;
    const key = match[1].toLowerCase();
    if (Object.prototype.hasOwnProperty.call(derived, key)) {
      derived[key] += 1;
    }
  });
  return derived;
}

function renderTestRunnerLiveCounts(snapshot = {}) {
  const shell = $("testRunnerLiveCounts");
  const passBadge = $("testRunnerPassBadge");
  const failBadge = $("testRunnerFailBadge");
  const warnBadge = $("testRunnerWarnBadge");
  if (!shell || !passBadge || !failBadge || !warnBadge) return;
  const running = !!snapshot.running;
  const hasResult = running || !!snapshot.suite_label || !!snapshot.result_summary || Object.keys(snapshot.counts || {}).length > 0;
  shell.classList.toggle("hidden-panel", !hasResult);
  if (!hasResult) return;
  const counts = snapshot.counts && typeof snapshot.counts === "object" ? snapshot.counts : {};
  const derived = deriveTestRunnerCountsFromLines(snapshot.lines || []);
  const pass = Number.isFinite(counts.pass) && (!running || counts.pass > 0) ? counts.pass : derived.pass;
  const fail = Number.isFinite(counts.fail) && (!running || counts.fail > 0) ? counts.fail : derived.fail;
  const warn = Number.isFinite(counts.warn) && (!running || counts.warn > 0) ? counts.warn : derived.warn;
  passBadge.textContent = `PASS ${pass}`;
  failBadge.textContent = `FAIL ${fail}`;
  warnBadge.textContent = `WARN ${warn}`;
}

function renderTestRunnerSummary(snapshot = {}) {
  if ($("testRunnerSummarySuite")) $("testRunnerSummarySuite").textContent = snapshot.suite_label || "-";
  if ($("testRunnerSummaryStatus")) $("testRunnerSummaryStatus").textContent = snapshot.status || "-";
  if ($("testRunnerSummaryCounts")) $("testRunnerSummaryCounts").textContent = extractTestRunnerCurrentStep(snapshot);
  if ($("testRunnerSummaryReport")) {
    const report = formatTestRunnerReportLabel(snapshot.report_path || snapshot.url || "");
    $("testRunnerSummaryReport").textContent = report.text;
    $("testRunnerSummaryReport").title = report.title;
  }
  const link = $("testRunnerReportLink");
  if (link) {
    const url = String(snapshot.report_url || "");
    const available = url.startsWith("/api/test-runner/reports/");
    link.classList.toggle("hidden-panel", !available);
    if (available) link.href = url; else link.removeAttribute("href");
    link.textContent = currentLang === "de" ? "Report öffnen ↗" : "Open report ↗";
  }
  if ($("testRunnerReportLocation")) $("testRunnerReportLocation").textContent = snapshot.out_dir
    ? `${currentLang === "de" ? "Report-Verzeichnis" : "Report directory"}: ${snapshot.out_dir}` : "";
  renderTestRunnerLiveCounts(snapshot);
}

function renderTestRunnerLog(lines = [], fallback = "", resultSummary = "") {
  const node = $("testRunnerLog");
  if (!node) return;
  const contentParts = [];
  if (Array.isArray(lines) && lines.length) {
    contentParts.push(lines.join("\n"));
  } else if (fallback) {
    contentParts.push(fallback);
  }
  const summary = String(resultSummary || "").trim();
  if (summary) {
    contentParts.push(summary);
  }
  const content = contentParts.filter(Boolean).join("\n\n");
  node.textContent = content;
  scrollOutputToEnd("testRunnerLog");
}

function setTestRunnerControlsEnabled(enabled) {
  ["testRunnerSuite", "testRunnerDeviceKey", "testRunnerStartBtn", "testRunnerStopBtn"].forEach(id => {
    const node = $(id);
    if (node) node.disabled = !enabled;
  });
}

async function loadPublicTestResults() {
  try {
    const data = await api("/api/test-runner/public-results");
    renderTestRunnerSummary({ status: "public", report_path: data.url || "", suite_label: "-", lines: [] });
    renderTestRunnerLog([], data.content || "");
    setInlineStatus("testRunnerInlineStatus", text("testRunnerUnavailable"));
    setStatus("testRunnerStatus", JSON.stringify({ mode: "public-results", url: data.url || "" }, null, 2));
  } catch (err) {
    setInlineStatus("testRunnerInlineStatus", `Error: ${String(err)}`);
    setStatus("testRunnerStatus", JSON.stringify({ error: String(err) }, null, 2));
  }
}

async function loadTestRunnerCatalog() {
  if (hideTestRunnerViaQuery()) return;
  const data = await api("/api/test-runner/catalog");
  testRunnerCatalog = data;
  if (!data.enabled) {
    $("tabTestRunner")?.classList.add("hidden-panel");
    $("testRunnerPanel")?.classList.add("hidden-panel");
    return;
  }

  $("tabTestRunner")?.classList.remove("hidden-panel");
  $("testRunnerPanel")?.classList.remove("hidden-panel");
  setInlineStatus("testRunnerInlineStatus", text("testRunnerLoading"));
  const select = $("testRunnerSuite");
  if (select) {
    select.innerHTML = "";
    (data.suites || []).forEach(item => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = `${item.label} (${item.item_count})`;
      select.appendChild(option);
    });
    const preferredSuiteId = ["complete-suite", "runner-plain-core", "diagnostic", "browser-smoke-suite"]
      .find(id => (data.suites || []).some(item => item.id === id));
    if (preferredSuiteId) {
      select.value = preferredSuiteId;
    }
    renderTestRunnerSuiteInfo(select.value);
  }
  setStatus("testRunnerStatus", JSON.stringify(data, null, 2));
  appendTimestampedStatus("testRunnerStatus", `catalog loaded: enabled=${!!data.enabled} suites=${Array.isArray(data.suites) ? data.suites.length : 0}`);
  setTestRunnerControlsEnabled(true);
  setInlineStatus("testRunnerInlineStatus", "");
  await loadTestRunnerStatus();
}

async function loadTestRunnerStatus() {
  if (!testRunnerCatalog?.enabled) return;
  const requestId = (loadTestRunnerStatus.requestId || 0) + 1;
  loadTestRunnerStatus.requestId = requestId;
  const data = await api("/api/test-runner/status");
  if (requestId !== loadTestRunnerStatus.requestId) return;
  setStatus("testRunnerStatus", JSON.stringify(data, null, 2));
  appendTimestampedStatus("testRunnerStatus", `status poll: status=${data.status || "-"} running=${!!data.running} suite=${data.suite_id || "-"}`);
  renderTestRunnerSummary(data);
  renderTestRunnerLog(data.lines || [], "", data.running ? "" : (data.result_summary || ""));
  const running = !!data.running;
  setSpinner("testRunnerSpinner", running);
  if (running) {
    if (data.status === "stopping") {
      setInlineStatus("testRunnerInlineStatus", text("testRunnerStopping"));
    } else if (data.status === "restoring") {
      setInlineStatus("testRunnerInlineStatus", text("testRunnerRestoring"));
    } else {
      setInlineStatus("testRunnerInlineStatus", text("testRunnerRunning"));
    }
  } else if (data.status === "done") {
    setInlineStatus("testRunnerInlineStatus", data.summary || "Done.");
  } else if (data.status === "failed") {
    setInlineStatus("testRunnerInlineStatus", data.error || data.summary || "Failed.");
  } else if (data.status === "stopped") {
    setInlineStatus("testRunnerInlineStatus", text("testRunnerStopped"));
  } else if (!data.lines?.length) {
    setInlineStatus("testRunnerInlineStatus", "");
  }
  if (running) {
    clearTimeout(testRunnerPollTimer);
    testRunnerPollTimer = setTimeout(() => loadTestRunnerStatus().catch(console.error), 1000);
  }
}

async function startTestRunner() {
  if (!testRunnerCatalog?.enabled) {
    await loadPublicTestResults();
    return;
  }
  if (!requireTestRunnerReady()) {
    return;
  }
  const suiteId = $("testRunnerSuite").value;
  if (!suiteId) {
    setInlineStatus("testRunnerInlineStatus", currentLang === "de" ? "Keine Testsuite ausgewählt." : "No test suite selected.");
    return;
  }
  appendTimestampedStatus("testRunnerStatus", `start requested: suite=${suiteId} deviceKey=${$("testRunnerDeviceKey").value.trim() || "brautomat-testdevice"}`);
  setInlineStatus("testRunnerInlineStatus", text("testRunnerRunning"));
  setSpinner("testRunnerSpinner", true);
  try {
    const snapshot = await api("/api/test-runner/start", {
      method: "POST",
      body: {
        suite_id: suiteId,
        base_url: $("deviceUrl").value.trim() || "http://brautomat.local",
        device_key: $("testRunnerDeviceKey").value.trim() || "brautomat-testdevice"
      }
    });
    setStatus("testRunnerStatus", JSON.stringify(snapshot, null, 2));
    appendTimestampedStatus("testRunnerStatus", `start accepted: status=${snapshot.status || "-"} running=${!!snapshot.running}`);
    renderTestRunnerSummary(snapshot);
    renderTestRunnerLog(snapshot.lines || [], "", snapshot.running ? "" : (snapshot.result_summary || ""));
    await loadTestRunnerStatus();
  } catch (err) {
    appendTimestampedStatus("testRunnerStatus", `start failed: ${String(err)}`);
    setSpinner("testRunnerSpinner", false);
    setInlineStatus("testRunnerInlineStatus", `Error: ${String(err)}`);
  }
}

async function stopTestRunner() {
  if (!testRunnerCatalog?.enabled) return;
  try {
    appendTimestampedStatus("testRunnerStatus", "stop requested");
    clearTimeout(testRunnerPollTimer);
    testRunnerPollTimer = null;
    setInlineStatus("testRunnerInlineStatus", text("testRunnerStopping"));
    const snapshot = await api("/api/test-runner/stop", { method: "POST", body: {} });
    setStatus("testRunnerStatus", JSON.stringify(snapshot, null, 2));
    appendTimestampedStatus("testRunnerStatus", `stop accepted: status=${snapshot.status || "-"} running=${!!snapshot.running}`);
    renderTestRunnerSummary(snapshot);
    renderTestRunnerLog(snapshot.lines || [], "", snapshot.running ? "" : (snapshot.result_summary || ""));
    await loadTestRunnerStatus();
  } catch (err) {
    appendTimestampedStatus("testRunnerStatus", `stop failed: ${String(err)}`);
    setInlineStatus("testRunnerInlineStatus", `Error: ${String(err)}`);
  }
}

function currentManagementKind() {
  return document.querySelector(".subtab.active")?.dataset?.managementTab || "mashplans";
}

function backupColumnLabel(sortKey) {
  const labels = {
    name: currentLang === "de" ? "Datei" : "File",
    version: "Version",
    mtime: currentLang === "de" ? "Datum" : "Date",
    size: currentLang === "de" ? "Größe" : "Size"
  };
  return labels[sortKey] || sortKey;
}

function managementColumnLabel(sortKey) {
  const labels = {
    name: currentLang === "de" ? "Datei" : "File",
    mtime: currentLang === "de" ? "Datum" : "Date",
    size: currentLang === "de" ? "Größe" : "Size"
  };
  return labels[sortKey] || sortKey;
}

function managementListId(kind, side) {
  return `${kind}${side === "device" ? "DeviceList" : "LocalList"}`;
}

function managementSortFor(listId) {
  if (!managementSortState[listId]) {
    managementSortState[listId] = { ...MANAGEMENT_SORT_DEFAULT };
  }
  return managementSortState[listId];
}

function managementSortIndicator(sortKey, state) {
  if (state.key !== sortKey) return "";
  return state.direction === "asc" ? "▲" : "▼";
}

function updateBackupSortHeader() {
  const table = $("backupList")?.closest("table");
  if (!table) return;
  table.querySelectorAll("thead th").forEach((th, index) => {
    const sortKey = BACKUP_SORT_COLUMNS[index];
    const button = th.querySelector(".table-sort");
    if (!button || !sortKey) return;
    const active = backupSortState.key === sortKey;
    button.classList.toggle("active", active);
    button.dataset.direction = active ? backupSortState.direction : "";
    button.setAttribute("aria-sort", active ? (backupSortState.direction === "asc" ? "ascending" : "descending") : "none");
    const label = button.querySelector(".table-sort-label");
    const icon = button.querySelector(".sort-indicator");
    if (label) label.textContent = backupColumnLabel(sortKey);
    if (icon) icon.textContent = managementSortIndicator(sortKey, backupSortState);
  });
}

function updateManagementSortHeader(table) {
  const listId = table.tBodies[0]?.id;
  if (!listId) return;
  const state = managementSortFor(listId);
  table.querySelectorAll("thead th").forEach((th, index) => {
    const sortKey = MANAGEMENT_SORT_COLUMNS[index];
    const button = th.querySelector(".table-sort");
    if (!button || !sortKey) return;
    const active = state.key === sortKey;
    button.classList.toggle("active", active);
    button.dataset.direction = active ? state.direction : "";
    button.setAttribute("aria-sort", active ? (state.direction === "asc" ? "ascending" : "descending") : "none");
    const label = button.querySelector(".table-sort-label");
    const icon = button.querySelector(".sort-indicator");
    if (label) label.textContent = managementColumnLabel(sortKey);
    if (icon) icon.textContent = managementSortIndicator(sortKey, state);
  });
}

function refreshManagementSortHeaders() {
  document.querySelectorAll(".management-subpanel .file-table").forEach(updateManagementSortHeader);
}

function refreshSortableHeaders() {
  refreshManagementSortHeaders();
  updateBackupSortHeader();
}

function initializeManagementSortHeaders() {
  document.querySelectorAll(".management-subpanel .file-table").forEach(table => {
    const listId = table.tBodies[0]?.id;
    if (!listId) return;
    managementSortFor(listId);
    table.querySelectorAll("thead th").forEach((th, index) => {
      const sortKey = MANAGEMENT_SORT_COLUMNS[index];
      if (!sortKey || th.querySelector(".table-sort")) return;
      th.textContent = "";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "table-sort";
      button.dataset.listId = listId;
      button.dataset.sortKey = sortKey;
      button.innerHTML = '<span class="table-sort-label"></span><span class="sort-indicator" aria-hidden="true"></span>';
      button.addEventListener("click", () => {
        const current = managementSortFor(listId);
        const direction = current.key === sortKey && current.direction === "asc" ? "desc" : "asc";
        managementSortState[listId] = { key: sortKey, direction };
        renderInventoryList(listId, managementListCache[listId] || [], managementEmptyState[listId] ?? null);
      });
      th.appendChild(button);
    });
    updateManagementSortHeader(table);
  });
}

function initializeBackupSortHeader() {
  const table = $("backupList")?.closest("table");
  if (!table) return;
  table.querySelectorAll("thead th").forEach((th, index) => {
    const sortKey = BACKUP_SORT_COLUMNS[index];
    if (!sortKey || th.querySelector(".table-sort")) return;
    th.textContent = "";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "table-sort";
    button.dataset.sortKey = sortKey;
    button.innerHTML = '<span class="table-sort-label"></span><span class="sort-indicator" aria-hidden="true"></span>';
    button.addEventListener("click", () => {
      backupSortState = {
        key: sortKey,
        direction: backupSortState.key === sortKey && backupSortState.direction === "asc" ? "desc" : "asc"
      };
      renderBackupList(backupListCache);
    });
    th.appendChild(button);
  });
  updateBackupSortHeader();
}

function managementSortValue(file, sortKey) {
  if (sortKey === "size") return Number(file?.size) || 0;
  if (sortKey === "mtime") return String(file?.mtime || "");
  return String(file?.name || "");
}

function sortInventoryFiles(listId, files) {
  const state = managementSortFor(listId);
  const direction = state.direction === "desc" ? -1 : 1;
  const locale = currentLang === "de" ? "de" : "en";
  return [...files].sort((leftFile, rightFile) => {
    const leftDir = leftFile?.type === "dir" ? 0 : 1;
    const rightDir = rightFile?.type === "dir" ? 0 : 1;
    if (leftDir !== rightDir) return leftDir - rightDir;
    const left = managementSortValue(leftFile, state.key);
    const right = managementSortValue(rightFile, state.key);
    let result = 0;
    if (state.key === "size") {
      result = left - right;
    } else {
      result = String(left).localeCompare(String(right), locale, { numeric: true, sensitivity: "base" });
    }
    if (result === 0) {
      result = String(leftFile?.name || "").localeCompare(String(rightFile?.name || ""), locale, { numeric: true, sensitivity: "base" });
    }
    return result * direction;
  });
}

function backupSortValue(file, sortKey) {
  if (sortKey === "size") return Number(file?.size) || 0;
  if (sortKey === "mtime") return String(file?.mtime || "");
  if (sortKey === "version") return String(file?.version || "");
  return String(file?.name || "");
}

function sortBackupFiles(files) {
  const direction = backupSortState.direction === "desc" ? -1 : 1;
  const locale = currentLang === "de" ? "de" : "en";
  return [...files].sort((leftFile, rightFile) => {
    const left = backupSortValue(leftFile, backupSortState.key);
    const right = backupSortValue(rightFile, backupSortState.key);
    let result = 0;
    if (backupSortState.key === "size") {
      result = left - right;
    } else {
      result = String(left).localeCompare(String(right), locale, { numeric: true, sensitivity: "base" });
    }
    if (result === 0) {
      result = String(leftFile?.name || "").localeCompare(String(rightFile?.name || ""), locale, { numeric: true, sensitivity: "base" });
    }
    return result * direction;
  });
}

function managementSelectionKey(kind, side) {
  return `${kind}:${side}`;
}

function managementCurrentDir(kind) {
  return managementLocalDirState[kind] || "";
}

function updateInventoryRootPath() {
  const node = $("inventoryRootPath");
  if (node) node.textContent = appConfig.inventory_root || "";
}

function normalizeLocalInventoryPath(path = "") {
  return String(path || "")
    .replace(/\\/g, "/")
    .split("/")
    .map(part => part.trim())
    .filter(part => part && part !== "." && part !== "..")
    .join("/");
}

function parentLocalInventoryPath(path = "") {
  const normalized = normalizeLocalInventoryPath(path);
  if (!normalized) return "";
  const parts = normalized.split("/");
  parts.pop();
  return parts.join("/");
}

function inventoryDefaultExtension(kind) {
  return kind === "config" ? ".txt" : ".json";
}

function versionInfoForName(name = "") {
  const match = String(name || "").match(/^(.+)_([0-9]+)(\.[^.]+)$/);
  if (!match) return null;
  return {
    baseName: `${match[1]}${match[3]}`,
    index: Number(match[2])
  };
}

function localInventoryHasFile(kind, filename) {
  const normalized = String(filename || "").trim();
  return (managementListCache[managementListId(kind, "local")] || [])
    .some(file => file?.type === "file" && file?.name === normalized);
}

function askLocalCopyConflict(filename) {
  return new Promise(resolve => {
    let modal = $("inventoryConflictModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "inventoryConflictModal";
      modal.className = "modal-shell hidden-panel";
      modal.innerHTML = `
        <div class="modal-card inventory-conflict-card" role="dialog" aria-modal="true" aria-labelledby="inventoryConflictTitle">
          <div class="modal-head">
            <h2 id="inventoryConflictTitle"></h2>
            <button id="inventoryConflictClose" class="ghost icon-button dialog-close" type="button">×</button>
          </div>
          <p id="inventoryConflictMessage"></p>
          <div class="actions end">
            <button id="inventoryConflictOverwrite" class="ghost" type="button"></button>
            <button id="inventoryConflictVersion" class="primary" type="button"></button>
            <button id="inventoryConflictCancel" class="danger" type="button"></button>
          </div>
        </div>`;
      document.body.appendChild(modal);
    }
    $("inventoryConflictTitle").textContent = text("inventoryConflictTitle");
    $("inventoryConflictMessage").textContent = text("inventoryConflictMessage").replace("%name%", filename);
    $("inventoryConflictOverwrite").textContent = text("inventoryConflictOverwrite");
    $("inventoryConflictVersion").textContent = text("inventoryConflictVersion");
    $("inventoryConflictCancel").textContent = text("inventoryConflictCancel");
    const finish = value => {
      modal.classList.add("hidden-panel");
      modal.dataset.result = value;
      inventoryConflictResolver = null;
      resolve(value);
    };
    inventoryConflictResolver = finish;
    $("inventoryConflictOverwrite").onclick = () => finish("overwrite");
    $("inventoryConflictVersion").onclick = () => finish("version");
    $("inventoryConflictCancel").onclick = () => finish("abort");
    $("inventoryConflictClose").title = text("serviceToolUpdateCloseBtn");
    $("inventoryConflictClose").setAttribute("aria-label", text("serviceToolUpdateCloseBtn"));
    $("inventoryConflictClose").onclick = () => finish("abort");
    modal.classList.remove("hidden-panel");
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function detailLabel(label) {
  const dictionaries = {
    de: {
      Actors: "Aktoren",
      Backup: "Backup",
      Baseline: "Baseline",
      Boil: "Kochdauer",
      Config: "Konfiguration",
      Date: "Datum",
      Delta: "Delta",
      Duration: "Dauer",
      Fermenter: "Fermenter",
      "Fermenter plan": "Fermenterplan",
      "Fermenter plans": "Fermenterpläne",
      "Fermenter steps": "Fermenter-Schritte",
      Field: "Feld",
      File: "Datei",
      Format: "Format",
      Info: "Info",
      Kettle: "Kessel",
      Kettles: "Kessel",
      Language: "Sprache",
      "Mash plans": "Maischepläne",
      "Mash steps": "Maischeschritte",
      Max: "Max",
      Name: "Name",
      Nachiso: "Nachisomerisierung",
      PID: "PID",
      Pin: "Pin",
      Profiles: "Profile",
      Recipe: "Rezept",
      Sensors: "Sensoren",
      Size: "Größe",
      Steps: "Schritte",
      System: "System",
      Temp: "Temperatur",
      Type: "Typ",
      Value: "Wert",
      Version: "Version"
    },
    en: {}
  };
  return dictionaries[currentLang]?.[label] || label;
}

function renderDetailTable(rows) {
  if (!Array.isArray(rows) || !rows.length) {
    return `<p class="muted">${currentLang === "de" ? "Keine Daten" : "No data"}</p>`;
  }
  const columns = [...new Set(rows.flatMap(row => Object.keys(row || {})))];
  return `
    <div class="detail-table-shell">
      <table class="file-table detail-table">
        <thead><tr>${columns.map(column => `<th>${escapeHtml(detailLabel(column))}</th>`).join("")}</tr></thead>
        <tbody>
          ${rows.map(row => `<tr>${columns.map(column => `<td>${escapeHtml(row?.[column] ?? "-")}</td>`).join("")}</tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderInventoryUserInfo(data) {
  const editable = data.user_info_editable === true;
  const note = String(data.user_info || "");
  if (!editable) {
    return "";
  }
  return `
    <section class="detail-section inventory-user-info-section">
      <h3>${text("inventoryUserInfoTitle")}</h3>
      <textarea id="inventoryUserInfoText" class="inventory-user-info-text" placeholder="${escapeHtml(text("inventoryUserInfoPlaceholder"))}">${escapeHtml(note)}</textarea>
      <div class="actions end inventory-user-info-actions">
        <span id="inventoryUserInfoStatus" class="status-line"></span>
        <button id="saveInventoryUserInfo" class="primary" type="button">${text("inventoryUserInfoSave")}</button>
      </div>
    </section>`;
}

function renderInventoryDetail(data) {
  const content = $("inventoryDetailContent");
  if (!content) return;
  const headerRows = [
    { Field: detailLabel("File"), Value: data.filename || "-" },
    { Field: detailLabel("Date"), Value: data.mtime || "-" },
    { Field: detailLabel("Size"), Value: `${Math.max(1, Math.round((Number(data.size) || 0) / 1024))} KB` }
  ];
  if (data.baseline) headerRows.push({ Field: detailLabel("Baseline"), Value: data.baseline });
  const sections = Array.isArray(data.sections) ? data.sections : [];
  content.innerHTML = `
    <section class="detail-section">
      <h3>${escapeHtml(data.filename || "-")}</h3>
      ${renderDetailTable(headerRows)}
    </section>
    ${sections.map(section => `
      <section class="detail-section">
        <h3>${escapeHtml(detailLabel(section.title || "-"))}</h3>
        ${renderDetailTable(section.rows || [])}
      </section>
    `).join("")}
    ${Array.isArray(data.diff) ? `
      <section class="detail-section">
        <h3>${currentLang === "de" ? "Unterschiede zur Baseline" : "Differences to baseline"}</h3>
        ${renderDetailTable(data.diff)}
      </section>
    ` : ""}
    ${renderInventoryUserInfo(data)}`;
  $("saveInventoryUserInfo")?.addEventListener("click", saveInventoryUserInfo);
}

async function saveInventoryUserInfo() {
  if (!inventoryDetailState || !["local", "backup"].includes(inventoryDetailState.side)) return;
  const textarea = $("inventoryUserInfoText");
  const status = $("inventoryUserInfoStatus");
  const button = $("saveInventoryUserInfo");
  const note = textarea?.value || "";
  button.disabled = true;
  if (status) status.textContent = "";
  try {
    const endpoint = inventoryDetailState.side === "backup"
      ? "/api/backups/user-info"
      : "/api/inventory/local/user-info";
    const body = inventoryDetailState.side === "backup"
      ? { filename: inventoryDetailState.filename, user_info: note }
      : { kind: inventoryDetailState.kind, filename: inventoryDetailState.filename, user_info: note };
    const data = await api(endpoint, {
      method: "POST",
      body
    });
    if (status) status.textContent = text("inventoryUserInfoSaved");
    inventoryDetailState.user_info = data.user_info || "";
  } catch (err) {
    if (status) status.textContent = `Error: ${String(err)}`;
  } finally {
    button.disabled = false;
  }
}

async function openInventoryDetail(kind, side, filename) {
  const modal = $("inventoryDetailModal");
  const loading = $("inventoryDetailLoading");
  const content = $("inventoryDetailContent");
  inventoryDetailState = { kind, side, filename };
  $("inventoryDetailTitle").textContent = text("inventoryDetailTitle");
  if ($("inventoryDetailLoadingText")) $("inventoryDetailLoadingText").textContent = text("inventoryDetailLoading");
  if (content) content.innerHTML = "";
  loading?.classList.remove("hidden-panel");
  modal?.classList.remove("hidden-panel");
  try {
    const endpoint = side === "device" ? "/api/inventory/device/detail" : "/api/inventory/local/detail";
    const extra = side === "device" ? `&base_url=${encodeURIComponent(managementDeviceUrl())}` : "";
    const data = await api(`${endpoint}?kind=${encodeURIComponent(kind)}&filename=${encodeURIComponent(filename)}${extra}`);
    inventoryDetailState = { kind, side, filename, user_info: data.user_info || "" };
    loading?.classList.add("hidden-panel");
    renderInventoryDetail(data);
  } catch (err) {
    loading?.classList.add("hidden-panel");
    modal?.classList.add("hidden-panel");
    setInlineStatus(`${kind}InlineStatus`, `Error: ${String(err)}`);
    appendStatus("managementStatus", managementTitle(kind), String(err));
  }
}

function ensureInventoryFilename(kind, name, type = "file", originalName = "") {
  if (type === "file" && ["mashplans", "fermenterplans"].includes(kind)) {
    const value = String(name || "");
    return value && (value.endsWith(".json") ? value : value + ".json");
  }
  const trimmed = String(name || "").trim();
  if (!trimmed) return "";
  if (type === "dir") return trimmed;
  if (/\.[^.]+$/.test(trimmed)) return trimmed;
  if (originalName && /\.[^.]+$/.test(originalName)) return `${trimmed}${originalName.slice(originalName.lastIndexOf("."))}`;
  return `${trimmed}${inventoryDefaultExtension(kind)}`;
}

function managementSelected(kind, side) {
  return managementSelectionState[managementSelectionKey(kind, side)]?.path || "";
}

function managementSelectedItem(kind, side) {
  return managementSelectionState[managementSelectionKey(kind, side)] || null;
}

function setManagementSelected(kind, side, path = "", type = "", name = "") {
  const tbody = $(managementListId(kind, side));
  if (!tbody) return;
  const normalizedPath = String(path || "");
  const selection = normalizedPath ? { path: normalizedPath, type: type || "file", name: name || normalizedPath.split("/").pop() || normalizedPath } : null;
  managementSelectionState[managementSelectionKey(kind, side)] = selection;
  tbody.dataset.selected = normalizedPath;
  tbody.querySelectorAll("tr").forEach(row => {
    row.classList.toggle("selected", row.dataset.path === normalizedPath);
  });
}

function updateManagementLocalPath(kind) {
  const node = $(`${kind}LocalPath`);
  if (!node) return;
  const current = managementCurrentDir(kind);
  node.textContent = current ? `/${current}` : "/";
}

function navigateLocalInventory(kind, relPath = "") {
  if (managementLoadingState[kind]) return Promise.resolve();
  managementLoadingState[kind] = true;
  setSpinner(`${kind}Spinner`, true);
  setInlineStatus(`${kind}InlineStatus`, currentLang === "de" ? "Lade lokales Verzeichnis. Bitte warten ..." : "Loading local directory. Please wait ...");
  managementLocalDirState[kind] = normalizeLocalInventoryPath(relPath);
  updateManagementLocalPath(kind);
  return loadInventory(kind, { includeDevice: false }).finally(() => {
    managementLoadingState[kind] = false;
  });
}

function managementTitle(kind) {
  const mapping = {
    mashplans: "managementMashplansTab",
    fermenterplans: "managementFermenterplansTab",
    profiles: "managementProfilesTab",
    config: "managementConfigTab"
  };
  return text(mapping[kind] || kind);
}

function deviceIsOnline() {
  return ($("deviceConnectionState")?.dataset?.state || "") === "online";
}

function effectiveDeviceBaseUrl() {
  if (directSerialBinding()) return verifiedSerialUrl();
  if (lastDeviceStatus?.selection && lastDeviceStatus.selection !== connectionSelectionKey()) {
    throw new Error(currentLang === "de" ? "Gerät wurde gewechselt." : "Device changed.");
  }
  const resolved = String(lastDeviceStatus?.verified_url || lastDeviceStatus?.base_url || "").trim();
  if (resolved) return resolved;
  if (temporarySerialConnection) return $("deviceUrl").value.trim();
  return ($("deviceUrl").value || "").trim() || "http://brautomat.local";
}

function selectedBackup() {
  return $("backupList")?.dataset?.selected || "";
}

function setSelectedBackup(filename = "") {
  const tbody = $("backupList");
  if (!tbody) return;
  tbody.dataset.selected = filename || "";
  tbody.querySelectorAll("tr").forEach(row => {
    row.classList.toggle("selected", row.dataset.filename === filename);
  });
  const input = $("restoreFilename");
  if (input && filename) input.value = filename;
}

function renderBackupList(files) {
  const tbody = $("backupList");
  if (!tbody) return;
  backupListCache = Array.isArray(files) ? [...files] : [];
  updateBackupSortHeader();
  const prevSelected = tbody.dataset.selected || "";
  const sortedFiles = sortBackupFiles(backupListCache);
  tbody.innerHTML = "";
  if (!sortedFiles.length) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td class="empty-cell" colspan="4">${currentLang === "de" ? "Keine Backups gefunden" : "No backups found"}</td>`;
    tbody.appendChild(tr);
    tbody.dataset.selected = "";
    if ($("restoreFilename")) $("restoreFilename").value = "";
    return;
  }
  sortedFiles.forEach(file => {
    const tr = document.createElement("tr");
    tr.dataset.filename = file.name;
    tr.innerHTML = `<td>${file.name}</td><td>${file.version || "-"}</td><td class="date-col">${file.mtime || "-"}</td><td class="size-col">${Math.max(1, Math.round((Number(file.size) || 0) / 1024))} KB</td>`;
    tr.addEventListener("click", () => setSelectedBackup(file.name));
    tr.addEventListener("dblclick", () => openBackupDetail(file.name));
    tbody.appendChild(tr);
  });
  const first = sortedFiles[0]?.name || "";
  setSelectedBackup(sortedFiles.some(file => file.name === prevSelected) ? prevSelected : first);
}

async function loadBackups() {
  const data = await api("/api/backups");
  renderBackupList(data.files || []);
}

async function openBackupDetail(filename = "") {
  const selected = filename || selectedBackup();
  if (!selected) {
    setInlineStatus("backupInlineStatus", currentLang === "de" ? "Kein Backup ausgewählt." : "No backup selected.");
    return;
  }
  const modal = $("inventoryDetailModal");
  const loading = $("inventoryDetailLoading");
  const content = $("inventoryDetailContent");
  inventoryDetailState = { kind: "backup", side: "backup", filename: selected };
  $("inventoryDetailTitle").textContent = text("inventoryDetailTitle");
  if ($("inventoryDetailLoadingText")) $("inventoryDetailLoadingText").textContent = text("inventoryDetailLoading");
  if (content) content.innerHTML = "";
  loading?.classList.remove("hidden-panel");
  modal?.classList.remove("hidden-panel");
  try {
    const data = await api(`/api/backups/detail?filename=${encodeURIComponent(selected)}`);
    inventoryDetailState = { kind: "backup", side: "backup", filename: selected, user_info: data.user_info || "" };
    loading?.classList.add("hidden-panel");
    renderInventoryDetail(data);
  } catch (err) {
    loading?.classList.add("hidden-panel");
    modal?.classList.add("hidden-panel");
    setInlineStatus("backupInlineStatus", `Error: ${String(err)}`);
    appendStatus("backupRestoreStatus", text("backupTitle"), String(err));
  }
}

function requireOnlineForDeviceAction(inlineStatusId = null, debugStatusId = null, title = "Status") {
  if (deviceIsOnline()) return true;
  const message = currentLang === "de" ? "Device nicht erreichbar." : "Device not available.";
  if (inlineStatusId && $(inlineStatusId)) {
    setInlineStatus(inlineStatusId, message);
  }
  if (debugStatusId && $(debugStatusId)) {
    appendStatus(debugStatusId, title, message);
  }
  return false;
}

function requireTestRunnerReady() {
  if (!deviceIsOnline()) {
    const message = currentLang === "de"
      ? "Test Runner benötigt ein online erreichbares Gerät."
      : "Test Runner requires a device that is reachable online.";
    setInlineStatus("testRunnerInlineStatus", message);
    appendStatus("testRunnerStatus", text("testRunnerTitle"), message);
    return false;
  }
  const serialPort = String($("portSelect").value || $("serialPortSelect").value || "").trim();
  if (!serialPort) {
    const message = currentLang === "de"
      ? "Test Runner benötigt zusätzlich einen seriellen COM-Port."
      : "Test Runner also requires a serial COM port.";
    setInlineStatus("testRunnerInlineStatus", message);
    appendStatus("testRunnerStatus", text("testRunnerTitle"), message);
    return false;
  }
  if (!lastDeviceStatus?.testflow_enabled) {
    const message = currentLang === "de"
      ? "Test Runner benötigt eine Firmware mit BRAUTOMAT_TESTFLOW."
      : "Test Runner requires firmware built with BRAUTOMAT_TESTFLOW.";
    setInlineStatus("testRunnerInlineStatus", message);
    appendStatus("testRunnerStatus", text("testRunnerTitle"), message);
    return false;
  }
  return true;
}

function requireSerialPortForAction(port, inlineStatusId = null, debugStatusId = null, title = "Status", options = {}) {
  const { allowRunningMonitor = false, requirePort = true } = options;
  const trimmedPort = String(port || "").trim();
  let message = "";
  if (requirePort && !trimmedPort) {
    message = currentLang === "de" ? "Kein COM-Port ausgewählt." : "No COM port selected.";
  } else if (!allowRunningMonitor && serialLogConflictsWithPort(trimmedPort)) {
    message = currentLang === "de"
      ? "Serielles Log ist auf diesem COM-Port aktiv. Stoppe Log vor dem Zugriff."
      : "Serial log is active on this COM port. Stop Log before accessing the device.";
  }
  if (!message) return true;
  if (inlineStatusId && $(inlineStatusId)) setInlineStatus(inlineStatusId, message);
  if (debugStatusId && $(debugStatusId)) appendStatus(debugStatusId, title, message);
  return false;
}

function renderInventoryList(listId, files, emptyMessage = null, options = {}) {
  const tbody = $(listId);
  const table = tbody?.closest("table");
  if (!tbody || !table) return;
  const kind = listId.replace(/(DeviceList|LocalList)$/, "");
  const side = listId.endsWith("DeviceList") ? "device" : "local";
  const currentDir = normalizeLocalInventoryPath(options.currentDir || "");
  managementListCache[listId] = Array.isArray(files) ? [...files] : [];
  managementEmptyState[listId] = emptyMessage;
  updateManagementSortHeader(table);
  const prevSelected = tbody.dataset.selected || "";
  const sortedFiles = sortInventoryFiles(listId, managementListCache[listId]);
  tbody.innerHTML = "";
  if (side === "local") {
    managementLocalDirState[kind] = currentDir;
    updateManagementLocalPath(kind);
  }
  if (side === "local" && currentDir) {
    const parentPath = parentLocalInventoryPath(currentDir);
    const tr = document.createElement("tr");
    tr.dataset.path = parentPath;
    tr.dataset.type = "parent";
    tr.innerHTML = `<td class="name-col name-parent">../</td><td class="date-col">-</td><td class="size-col">-</td>`;
    tr.addEventListener("click", () => setManagementSelected(kind, side, parentPath, "parent", ".."));
    tr.addEventListener("dblclick", () => navigateLocalInventory(kind, parentPath));
    tbody.appendChild(tr);
  }
  if (!sortedFiles.length) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td class="empty-cell" colspan="3">${emptyMessage || (currentLang === "de" ? "Keine Dateien gefunden" : "No files found")}</td>`;
    tbody.appendChild(tr);
    setManagementSelected(kind, side, "");
    return;
  }
  const renderRow = (file, rowOptions = {}) => {
    const tr = document.createElement("tr");
    const rowPath = file.rel_path || file.name;
    tr.dataset.path = rowPath;
    tr.dataset.type = file.type || "file";
    tr.classList.toggle("entry-dir", file.type === "dir");
    tr.classList.toggle("version-row", !!rowOptions.version);
    const hasVersions = Array.isArray(rowOptions.versions) && rowOptions.versions.length > 0;
    const expandedKey = `${kind}:${rowPath}`;
    const expanded = !!managementVersionExpanded[expandedKey];
    let nameHtml = file.type === "dir" ? `${file.name}/` : file.name;
    if (hasVersions) {
      nameHtml = `<button class="version-toggle" type="button" aria-label="Versions">${expanded ? "-" : "+"}</button><span>${file.name}</span>`;
    } else if (rowOptions.version) {
      const info = versionInfoForName(file.name);
      const versionLabel = info ? `Version ${info.index}` : file.name;
      nameHtml = `<span class="version-indent"></span><span class="version-label">${versionLabel}</span><span class="version-file">${file.name}</span>`;
    }
    tr.innerHTML = `<td class="name-col">${nameHtml}</td><td class="date-col">${file.mtime || "-"}</td><td class="size-col">${file.type === "dir" ? "-" : `${Math.max(1, Math.round((Number(file.size) || 0) / 1024))} KB`}</td>`;
    tr.addEventListener("click", () => setManagementSelected(kind, side, rowPath, file.type || "file", file.name));
    if (side === "local" && file.type === "dir") {
      tr.addEventListener("dblclick", () => navigateLocalInventory(kind, rowPath));
    } else if (side === "local" && file.type === "file") {
      tr.addEventListener("dblclick", () => openInventoryDetail(kind, "local", rowPath));
    } else if (side === "device" && (file.type || "file") === "file") {
      tr.addEventListener("dblclick", () => openInventoryDetail(kind, "device", rowPath));
    }
    if (hasVersions) {
      const toggle = tr.querySelector(".version-toggle");
      toggle?.addEventListener("click", event => {
        event.stopPropagation();
        managementVersionExpanded[expandedKey] = !managementVersionExpanded[expandedKey];
        renderInventoryList(listId, managementListCache[listId] || [], managementEmptyState[listId] ?? null, { side, currentDir: managementCurrentDir(kind) });
      });
    }
    tbody.appendChild(tr);
    return tr;
  };
  if (side === "local") {
    const byName = new Map(sortedFiles.map(file => [file.name, file]));
    const groupedVersionNames = new Set();
    sortedFiles.forEach(file => {
      if (file.type === "dir") return;
      const info = versionInfoForName(file.name);
      if (info && byName.has(info.baseName)) groupedVersionNames.add(file.name);
    });
    sortedFiles.forEach(file => {
      if (groupedVersionNames.has(file.name)) return;
      if (file.type === "dir") {
        renderRow(file);
        return;
      }
      const versions = sortedFiles
        .filter(candidate => {
          if (candidate.type === "dir") return false;
          const info = versionInfoForName(candidate.name);
          return info && info.baseName === file.name;
        })
        .sort((a, b) => (versionInfoForName(a.name)?.index || 0) - (versionInfoForName(b.name)?.index || 0));
      renderRow(file, { versions });
      const expandedKey = `${kind}:${file.rel_path || file.name}`;
      if (managementVersionExpanded[expandedKey]) {
        versions.forEach(version => renderRow(version, { version: true }));
      }
    });
  } else {
    sortedFiles.forEach(file => renderRow(file));
  }
  const nextSelection = sortedFiles.find(file => (file.rel_path || file.name) === prevSelected) || sortedFiles[0] || null;
  setManagementSelected(kind, side, nextSelection ? (nextSelection.rel_path || nextSelection.name) : "", nextSelection?.type || "", nextSelection?.name || "");
}

function managementServiceActive() {
  return maintenanceActive === true && maintenanceSelection === maintenanceSelectionKey();
}

function managementDeviceAvailable() {
  return deviceIsOnline() || managementServiceActive();
}

function managementDeviceUrl() {
  const value = $("deviceUrl").value.trim();
  if (!managementServiceActive()) {
    if (directSerialBinding()) return verifiedSerialUrl();
    if (lastDeviceStatus?.selection && lastDeviceStatus.selection !== connectionSelectionKey()) return "";
    if (lastDeviceStatus?.verified_url) return lastDeviceStatus.verified_url;
    return value;
  }
  try {
    const url = new URL(value.includes("://") ? value : `http://${value}`);
    if (url.hostname.toLowerCase() === "brautomat.local") url.hostname = "brautomat-service.local";
    return url.toString().replace(/\/$/, "");
  } catch (_) { return value; }
}

function connectionSelectionKey() {
  return JSON.stringify([appConfig.profiles_enabled, appConfig.active_device_id, appConfig.device_url,
    selectedConnectionPort, $("portSelect").value, $("deviceUrl").value.trim()]);
}

function managementTargetKey() {
  return JSON.stringify([connectionSelectionKey(), managementServiceActive(), managementDeviceUrl()]);
}

async function loadInventory(kind, options = {}) {
  if (document.getElementById("explorer")) return loadExplorer();
  const includeDevice = options.includeDevice !== false;
  setSpinner(`${kind}Spinner`, true);
  setInlineStatus(`${kind}InlineStatus`, currentLang === "de" ? "Lade Inventar. Bitte warten ..." : "Loading inventory. Please wait ...");
  try {
    const deviceOnline = managementDeviceAvailable();
    const unavailable = currentLang === "de" ? "Device nicht erreichbar." : "Device not available.";
    const localDir = managementCurrentDir(kind);
    const loadDevice = includeDevice && deviceOnline;
    const data = await api(`/api/inventory/list?kind=${encodeURIComponent(kind)}&base_url=${encodeURIComponent(managementDeviceUrl())}&device=${loadDevice ? "1" : "0"}&local_dir=${encodeURIComponent(localDir)}`);
    if (data.inventory_root) {
      appConfig.inventory_root = data.inventory_root;
      updateInventoryRootPath();
    }
    if (includeDevice) {
      renderInventoryList(
        managementListId(kind, "device"),
        data.device || [],
        loadDevice ? null : unavailable,
        { side: "device" }
      );
    }
    renderInventoryList(managementListId(kind, "local"), data.local || [], null, { side: "local", currentDir: data.local_current_dir || localDir });
    if (!includeDevice) {
      setInlineStatus(`${kind}InlineStatus`, "");
    } else if (!deviceOnline) {
      setInlineStatus(`${kind}InlineStatus`, unavailable);
    } else if (data.device_error) {
      setInlineStatus(`${kind}InlineStatus`, `Error: ${data.device_error}`);
    } else {
      setInlineStatus(`${kind}InlineStatus`, "");
    }
    appendStatus("managementStatus", managementTitle(kind), data);
  } catch (err) {
    setInlineStatus(`${kind}InlineStatus`, `Error: ${String(err)}`);
    appendStatus("managementStatus", managementTitle(kind), String(err));
    } finally {
    setSpinner(`${kind}Spinner`, false);
  }
}

async function chooseInventoryRoot() {
  try {
    const data = await api("/api/inventory/root/pick", { method: "POST", body: {} });
    if (!data.selected) return;
    await saveConfig({ inventory_root: data.selected });
    updateInventoryRootPath();
    await loadInventory(currentManagementKind());
  } catch (err) {
    setInlineStatus(`${currentManagementKind()}InlineStatus`, `Error: ${String(err)}`);
    appendStatus("managementStatus", text("tabManagement"), String(err));
  }
}

async function inventoryAction(kind, action, side = "") {
  const resolvedSide = side || (action === "local-to-device" || action === "local-delete" || action === "local-rename" ? "local" : "device");
  const filename = managementSelected(kind, resolvedSide);
  if (!filename) {
    setInlineStatus(`${kind}InlineStatus`, currentLang === "de" ? "Keine Datei ausgewählt." : "No file selected.");
    return;
  }
  const requiresOnline = ["device-to-local", "local-to-device", "device-delete", "device-rename"].includes(action);
  if (requiresOnline && !managementDeviceAvailable()) {
    const message = currentLang === "de" ? "Device nicht erreichbar." : "Device not available.";
    setInlineStatus(`${kind}InlineStatus`, message);
    appendStatus("managementStatus", managementTitle(kind), message);
    return;
  }
  const endpointMap = {
    "device-to-local": "/api/inventory/device-to-local",
    "local-to-device": "/api/inventory/local-to-device",
    "device-delete": "/api/inventory/device/delete",
    "local-delete": "/api/inventory/local/delete",
    "device-rename": "/api/inventory/device/rename",
    "local-rename": "/api/inventory/local/rename"
  };
  const statusMap = {
    "device-to-local": currentLang === "de" ? "Kopiere Datei ins lokale Inventar. Bitte warten ..." : "Copying file to local inventory. Please wait ...",
    "local-to-device": currentLang === "de" ? "Kopiere Datei auf das Device. Bitte warten ..." : "Copying file to device. Please wait ...",
    "device-delete": currentLang === "de" ? "Lösche Datei auf dem Device. Bitte warten ..." : "Deleting file on device. Please wait ...",
    "local-delete": currentLang === "de" ? "Lösche lokale Datei. Bitte warten ..." : "Deleting local file. Please wait ..."
  };
  setSpinner(`${kind}Spinner`, true);
  setInlineStatus(`${kind}InlineStatus`, statusMap[action]);
  try {
    const targetKey = managementTargetKey();
    const body = { kind, filename, maintenance: managementServiceActive(), base_url: managementDeviceUrl() };
    if (action === "device-rename" || action === "local-rename") {
      const suggestion = filename;
      const entered = window.prompt(currentLang === "de" ? "Neuer Dateiname" : "New filename", suggestion);
      if (!entered || entered.trim() === filename) {
        setSpinner(`${kind}Spinner`, false);
        setInlineStatus(`${kind}InlineStatus`, "");
        return;
      }
      body.new_name = entered.trim().toLowerCase().endsWith(".json") ? entered.trim() : `${entered.trim()}.json`;
    }
    const data = action === "local-to-device" && ["mashplans", "fermenterplans"].includes(kind)
      ? await requestRecipeWrite(endpointMap[action], body, () => targetKey === managementTargetKey())
      : await api(endpointMap[action], { method: "POST", body });
    if (!data) {
      setSpinner(`${kind}Spinner`, false);
      setInlineStatus(`${kind}InlineStatus`, "");
      return;
    }
    appendStatus("managementStatus", managementTitle(kind), data);
    await loadInventory(kind);
  } catch (err) {
    setInlineStatus(`${kind}InlineStatus`, `Error: ${String(err)}`);
    appendStatus("managementStatus", managementTitle(kind), String(err));
    setSpinner(`${kind}Spinner`, false);
  }
}

async function inventoryActionExplorer(kind, action, side = "") {
  const resolvedSide = side || (action.startsWith("local-") ? "local" : "device");
  const selected = managementSelectedItem(kind, resolvedSide);
  const filename = selected?.path || "";
  if (!filename && !["local-create-dir", "local-create-file"].includes(action)) {
    setInlineStatus(`${kind}InlineStatus`, currentLang === "de" ? "Keine Datei ausgewählt." : "No file selected.");
    return;
  }
  const requiresOnline = ["device-to-local", "local-to-device", "device-delete", "device-rename"].includes(action);
  if (requiresOnline && !managementDeviceAvailable()) {
    const message = currentLang === "de" ? "Device nicht erreichbar." : "Device not available.";
    setInlineStatus(`${kind}InlineStatus`, message);
    appendStatus("managementStatus", managementTitle(kind), message);
    return;
  }
  const endpointMap = {
    "device-to-local": "/api/inventory/device-to-local",
    "local-to-device": "/api/inventory/local-to-device",
    "device-delete": "/api/inventory/device/delete",
    "local-delete": "/api/inventory/local/delete",
    "device-rename": "/api/inventory/device/rename",
    "local-rename": "/api/inventory/local/rename",
    "local-create-dir": "/api/inventory/local/create-dir",
    "local-create-file": "/api/inventory/local/create-file"
  };
  const statusMap = {
    "device-to-local": currentLang === "de" ? "Kopiere Datei ins lokale Inventar. Bitte warten ..." : "Copying file to local inventory. Please wait ...",
    "local-to-device": currentLang === "de" ? "Kopiere Datei auf das Device. Bitte warten ..." : "Copying file to device. Please wait ...",
    "device-delete": currentLang === "de" ? "Lösche Datei auf dem Device. Bitte warten ..." : "Deleting file on device. Please wait ...",
    "local-delete": currentLang === "de" ? "Lösche lokalen Eintrag. Bitte warten ..." : "Deleting local entry. Please wait ...",
    "local-create-dir": currentLang === "de" ? "Erstelle Ordner. Bitte warten ..." : "Creating folder. Please wait ...",
    "local-create-file": currentLang === "de" ? "Erstelle Datei. Bitte warten ..." : "Creating file. Please wait ..."
  };
  setSpinner(`${kind}Spinner`, true);
  setInlineStatus(`${kind}InlineStatus`, statusMap[action] || "");
  try {
    if (action === "local-to-device" && selected?.type !== "file") {
      throw new Error(currentLang === "de" ? "Nur Dateien können auf das Device kopiert werden." : "Only files can be copied to the device.");
    }
    if ((action === "local-delete" || action === "local-rename") && selected?.type === "parent") {
      throw new Error(currentLang === "de" ? "Dieser Eintrag kann nicht bearbeitet werden." : "This entry cannot be modified.");
    }
    const targetKey = managementTargetKey();
    const body = { kind, filename, maintenance: managementServiceActive(), base_url: managementDeviceUrl(), local_dir: managementCurrentDir(kind) };
    if (action === "device-to-local" && localInventoryHasFile(kind, selected?.name || filename)) {
      const conflict = await askLocalCopyConflict(selected?.name || filename);
      if (conflict === "abort" || targetKey !== managementTargetKey()) {
        setSpinner(`${kind}Spinner`, false);
        setInlineStatus(`${kind}InlineStatus`, "");
        return;
      }
      body.conflict = conflict;
    }
    if (action === "device-rename" || action === "local-rename") {
      const suggestion = selected?.name || filename.split("/").pop() || filename;
      const entered = window.prompt(currentLang === "de" ? "Neuer Dateiname" : "New filename", suggestion);
      const normalized = ensureInventoryFilename(kind, entered, selected?.type || "file", selected?.name || "");
      if (!normalized || normalized === suggestion) {
        setSpinner(`${kind}Spinner`, false);
        setInlineStatus(`${kind}InlineStatus`, "");
        return;
      }
      body.new_name = normalized;
    }
    if (action === "local-create-dir" || action === "local-create-file") {
      const promptLabel = action === "local-create-dir"
        ? (currentLang === "de" ? "Neuer Ordner" : "New folder")
        : (currentLang === "de" ? "Neue Datei" : "New file");
      const entered = window.prompt(promptLabel, "");
      const normalized = ensureInventoryFilename(kind, entered, action === "local-create-dir" ? "dir" : "file");
      if (!normalized) {
        setSpinner(`${kind}Spinner`, false);
        setInlineStatus(`${kind}InlineStatus`, "");
        return;
      }
      body.name = normalized;
    }
    const data = action === "local-to-device" && ["mashplans", "fermenterplans"].includes(kind)
      ? await requestRecipeWrite(endpointMap[action], body, () => targetKey === managementTargetKey())
      : await api(endpointMap[action], { method: "POST", body });
    if (!data) {
      setSpinner(`${kind}Spinner`, false);
      setInlineStatus(`${kind}InlineStatus`, "");
      return;
    }
    appendStatus("managementStatus", managementTitle(kind), data);
    await loadInventory(kind);
  } catch (err) {
    setInlineStatus(`${kind}InlineStatus`, `Error: ${String(err)}`);
    appendStatus("managementStatus", managementTitle(kind), String(err));
    setSpinner(`${kind}Spinner`, false);
  }
}

async function inventoryInfoAction(kind, side) {
  const selected = managementSelectedItem(kind, side);
  if (!selected?.path || selected.type !== "file") {
    setInlineStatus(`${kind}InlineStatus`, currentLang === "de" ? "Keine Datei ausgewählt." : "No file selected.");
    return;
  }
  if (side === "device" && !managementDeviceAvailable()) {
    const message = currentLang === "de" ? "Device nicht erreichbar." : "Device not available.";
    setInlineStatus(`${kind}InlineStatus`, message);
    appendStatus("managementStatus", managementTitle(kind), message);
    return;
  }
  await openInventoryDetail(kind, side, selected.path);
}

function activateManagementTab(kind) {
  document.querySelectorAll("[data-management-tab]").forEach(btn => btn.classList.toggle("active", btn.dataset.managementTab === kind));
  document.querySelectorAll(".management-subpanel").forEach(panel => panel.classList.toggle("active", panel.dataset.managementPanel === kind));
  loadInventory(kind).catch(console.error);
}

function activateTelegrafTab(kind) {
  document.querySelectorAll("[data-telegraf-tab]").forEach(btn => btn.classList.toggle("active", btn.dataset.telegrafTab === kind));
  document.querySelectorAll("[data-telegraf-panel]").forEach(panel => panel.classList.toggle("active", panel.dataset.telegrafPanel === kind));
}

function telegrafFormConfig() {
  const value = id => $(id).value.trim();
  return {
    binary: value("telegrafBinary"),
    device_url: $("deviceUrl").value.trim() || "http://brautomat.local",
    interval: value("telegrafInterval") || "30s",
    log_level: $("telegrafLogLevel").value || "info",
    templates_dir: value("telegrafTemplatesDir"),
    save_passwords: $("telegrafSavePasswords").checked,
    csv: { enabled: $("telegrafCsvEnabled").checked, path: value("telegrafCsvPath") || "brautomat.csv" },
    influxdb: { enabled: $("telegrafInfluxEnabled").checked, url: value("telegrafInfluxUrl"), token: $("telegrafInfluxToken").value, org: value("telegrafInfluxOrg"), bucket: value("telegrafInfluxBucket") },
    postgres: { enabled: $("telegrafPostgresEnabled").checked, host: value("telegrafPostgresHost"), port: value("telegrafPostgresPort"), database: value("telegrafPostgresDatabase"), user: value("telegrafPostgresUser"), password: $("telegrafPostgresPassword").value },
    mysql: { enabled: $("telegrafMySqlEnabled").checked, host: value("telegrafMySqlHost"), port: value("telegrafMySqlPort"), database: value("telegrafMySqlDatabase"), user: value("telegrafMySqlUser"), password: $("telegrafMySqlPassword").value },
    mqtt: { enabled: $("telegrafMqttEnabled").checked, server: value("telegrafMqttServer"), topic: value("telegrafMqttTopic"), client_id: value("telegrafMqttClientId"), username: value("telegrafMqttUsername"), password: $("telegrafMqttPassword").value, qos: Number($("telegrafMqttQos").value || 0) }
  };
}

function applyTelegrafConfig(raw) {
  const defaults = { binary: "", device_url: "http://brautomat.local", interval: "30s", log_level: "info", templates_dir: "", save_passwords: false, csv: {}, influxdb: {}, postgres: {}, mysql: {}, mqtt: {} };
  const config = { ...defaults, ...(raw || {}) };
  const setValue = (id, value) => { $(id).value = value == null ? "" : String(value); };
  const setChecked = (id, value) => { $(id).checked = !!value; };
  setValue("telegrafBinary", config.binary);
  setValue("telegrafInterval", config.interval);
  setValue("telegrafLogLevel", config.log_level || "info");
  setValue("telegrafTemplatesDir", config.templates_dir);
  setChecked("telegrafSavePasswords", config.save_passwords);
  setChecked("telegrafCsvEnabled", config.csv.enabled); setValue("telegrafCsvPath", config.csv.path || "brautomat.csv");
  setChecked("telegrafInfluxEnabled", config.influxdb.enabled); setValue("telegrafInfluxUrl", config.influxdb.url || "http://localhost:8086"); setValue("telegrafInfluxToken", config.influxdb.token); setValue("telegrafInfluxOrg", config.influxdb.org); setValue("telegrafInfluxBucket", config.influxdb.bucket || "brautomat");
  setChecked("telegrafPostgresEnabled", config.postgres.enabled); ["Host", "Port", "Database", "User", "Password"].forEach(name => setValue(`telegrafPostgres${name}`, config.postgres[name.toLowerCase()]));
  setChecked("telegrafMySqlEnabled", config.mysql.enabled); ["Host", "Port", "Database", "User", "Password"].forEach(name => setValue(`telegrafMySql${name}`, config.mysql[name.toLowerCase()]));
  setChecked("telegrafMqttEnabled", config.mqtt.enabled); setValue("telegrafMqttServer", config.mqtt.server || "tcp://localhost:1883"); setValue("telegrafMqttTopic", config.mqtt.topic || "brautomat/telemetry"); setValue("telegrafMqttClientId", config.mqtt.client_id || "brautomat-telegraf"); setValue("telegrafMqttUsername", config.mqtt.username); setValue("telegrafMqttPassword", config.mqtt.password); setValue("telegrafMqttQos", config.mqtt.qos || 0);
  updateTelegrafTabIndicators();
  refreshTelegrafBinaryPath();
}

// Maps each Telegraf destination sub-tab to its "enabled" checkbox so the tab
// can be marked (green dot) whenever that destination is active.
const telegrafEnabledCheckboxByTab = {
  csv: "telegrafCsvEnabled",
  influxdb: "telegrafInfluxEnabled",
  postgres: "telegrafPostgresEnabled",
  mysql: "telegrafMySqlEnabled",
  mqtt: "telegrafMqttEnabled",
};

function updateTelegrafTabIndicators() {
  let anyEnabled = false;
  Object.entries(telegrafEnabledCheckboxByTab).forEach(([tab, checkboxId]) => {
    const btn = document.querySelector(`[data-telegraf-tab="${tab}"]`);
    const checkbox = $(checkboxId);
    if (checkbox?.checked) anyEnabled = true;
    if (btn && checkbox) btn.classList.toggle("enabled", checkbox.checked);
  });
  // Warnhinweis im "Ziele konfigurieren"-Handle, wenn kein Ziel aktiviert ist.
  $("telegrafTargetsWarning")?.classList.toggle("hidden-panel", anyEnabled);
}

// UI-Meldungen (Test/Start/Stop/Speichern/Download) landen jetzt im
// Ausgabefenster statt in einer eigenen Statuszeile. Die Server-Ausgabe wird bei
// jedem Poll komplett ersetzt, deshalb halten wir die clientseitigen Meldungen
// getrennt und setzen das <pre> aus beiden Teilen zusammen.
let telegrafServerLines = [];
const telegrafClientLog = [];
let telegrafLastError = "";

function composeTelegrafLog() {
  const node = $("telegrafLog");
  if (!node) return;
  const parts = [];
  if (telegrafServerLines.length) parts.push(telegrafServerLines.join("\n"));
  if (telegrafClientLog.length) parts.push(telegrafClientLog.join("\n"));
  node.textContent = parts.join("\n");
  scrollOutputToEnd("telegrafLog");
}

let telegrafLastLogged = "";
function telegrafLogMessage(message) {
  const text = String(message ?? "").trim();
  if (!text || text === telegrafLastLogged) return;
  telegrafLastLogged = text;
  const ts = new Date().toLocaleTimeString(currentLang === "de" ? "de-DE" : "en-US");
  telegrafClientLog.push(`[${ts}] ${text}`);
  while (telegrafClientLog.length > 200) telegrafClientLog.shift();
  composeTelegrafLog();
}

function renderTelegraf(state) {
  const running = !!state?.running;
  $("telegrafStartBtn").disabled = running;
  $("telegrafStopBtn").disabled = !running;
  const runState = $("telegrafRunState");
  if (runState) {
    runState.classList.toggle("online", running);
    runState.classList.toggle("offline", !running);
    runState.dataset.state = running ? "online" : "offline";
    runState.textContent = running
      ? (currentLang === "de" ? "Telegraf läuft" : "Telegraf running")
      : (currentLang === "de" ? "Telegraf gestoppt" : "Telegraf stopped");
  }
  telegrafServerLines = state?.lines || [];
  composeTelegrafLog();
  // Fehler nur einmal ins Ausgabefenster schreiben, nicht bei jedem Sekundenpoll.
  const error = state?.error ? String(state.error) : "";
  if (error && error !== telegrafLastError) telegrafLogMessage(error);
  telegrafLastError = error;
}

async function pollTelegraf() { renderTelegraf(await api("/api/telegraf/status")); }
async function testTelegrafDevice() {
  const result = await api("/api/telegraf/test-device", { method: "POST", body: { device_url: $("deviceUrl").value } });
  telegrafLogMessage(currentLang === "de" ? `Telemetrie erreichbar: ${result.url}` : `Telemetry reachable: ${result.url}`);
}
async function saveTelegrafConfig() {
  const config = telegrafFormConfig();
  await saveConfig({ telegraf: config });
  telegrafLogMessage(currentLang === "de" ? "Telegraf-Konfiguration gespeichert." : "Telegraf configuration saved.");
}
// Zeigt unter dem Programmdatei-Feld den tatsächlich genutzten Telegraf-Pfad an
// (konfiguriert / PATH / mitgeliefert / heruntergeladen). Rein lesend - löst
// keinen Download aus.
// Blendet den Warnhinweis im "Telegraf konfigurieren"-Handle ein, solange die
// Telegraf-Programmdatei fehlt (und nicht automatisch geladen werden kann).
function setTelegrafConfigWarning(missing) {
  $("telegrafConfigWarning")?.classList.toggle("hidden-panel", !missing);
}
async function refreshTelegrafBinaryPath() {
  const node = $("telegrafBinaryResolved");
  if (!node) return;
  try {
    const info = await api("/api/telegraf/resolve-binary", { method: "POST", body: { binary: $("telegrafBinary").value.trim() } });
    if (info?.available && info.path) {
      const sourceKey = {
        path: "telegrafBinarySourcePath",
        configured: "telegrafBinarySourceConfigured",
        bundled: "telegrafBinarySourceBundled",
        cached: "telegrafBinarySourceCached"
      }[info.source] || "telegrafBinarySourceConfigured";
      node.textContent = `${text("telegrafBinaryFound")}: ${info.path} (${text(sourceKey)})`;
      node.classList.remove("missing");
      setTelegrafConfigWarning(false);
    } else if (info?.source === "download") {
      node.textContent = text("telegrafBinaryPending");
      node.classList.remove("missing");
      // Noch nicht vorhanden (wird bei Bedarf geladen) - der Nutzer soll es sehen,
      // solange das Panel eingeklappt ist.
      setTelegrafConfigWarning(true);
    } else {
      node.textContent = text("telegrafBinaryMissing");
      node.classList.add("missing");
      setTelegrafConfigWarning(true);
    }
  } catch {
    node.textContent = "";
    node.classList.remove("missing");
    setTelegrafConfigWarning(false);
  }
}
async function pickTelegrafBinary() {
  const result = await api("/api/telegraf/binary/pick", { method: "POST", body: {} });
  if (result?.selected) {
    $("telegrafBinary").value = result.selected;
    telegrafLogMessage(currentLang === "de" ? "Telegraf-Programmdatei übernommen." : "Telegraf executable set.");
    refreshTelegrafBinaryPath();
  }
}
async function pickTelegrafTemplatesDir() {
  const result = await api("/api/telegraf/templates/pick", { method: "POST", body: {} });
  if (result?.selected) {
    $("telegrafTemplatesDir").value = result.selected;
    telegrafLogMessage(currentLang === "de" ? "Templates-Verzeichnis übernommen." : "Templates directory set.");
  }
}
async function exportTelegrafTemplates() {
  const result = await api("/api/telegraf/export-templates", { method: "POST", body: {} });
  if (result?.selected) {
    const count = (result.written || []).length;
    telegrafLogMessage(currentLang === "de" ? `${count} Template-Dateien nach ${result.selected} exportiert.` : `Exported ${count} template files to ${result.selected}.`);
  } else {
    telegrafLogMessage(currentLang === "de" ? "Export abgebrochen." : "Export cancelled.");
  }
}
async function downloadTelegraf() {
  const btn = $("telegrafDownloadBtn");
  btn.disabled = true;
  setSpinner("telegrafDownloadSpinner", true);
  try {
    const { job_id } = await api("/api/telegraf/download", { method: "POST", body: {} });
    await new Promise((resolve, reject) => {
      const tick = async () => {
        try {
          const job = await api(`/api/jobs/${job_id}`);
          const last = ((job.logs || [])[job.logs.length - 1] || "").replace(/^\[[^\]]*\]\s*/, "");
          const pct = job.progress ? ` ${job.progress}%` : "";
          const file = job.current_file ? ` (${job.current_file})` : "";
          setInlineStatus("telegrafDownloadStatus", `${last}${pct}${file}`);
          if (job.status === "done") { resolve(job); return; }
          if (job.status === "failed") { reject(new Error(job.error || "Download failed")); return; }
          setTimeout(tick, 500);
        } catch (err) { reject(err); }
      };
      tick();
    });
    setInlineStatus("telegrafDownloadStatus", currentLang === "de" ? "Telegraf ist bereit." : "Telegraf is ready.");
    refreshTelegrafBinaryPath();
  } finally {
    setSpinner("telegrafDownloadSpinner", false);
    btn.disabled = false;
  }
}
async function startTelegraf() {
  renderTelegraf(await api("/api/telegraf/start", { method: "POST", body: { config: telegrafFormConfig() } }));
  telegrafLogMessage(currentLang === "de" ? "Telegraf wurde gestartet." : "Telegraf started.");
  // Telegrafs Startausgabe erscheint erst kurz nach dem Start - schnelle
  // Nachfassung, damit sie nicht erst beim nächsten Sekunden-Poll auftaucht.
  setTimeout(() => pollTelegraf().catch(console.error), 300);
}
async function stopTelegraf() {
  renderTelegraf(await api("/api/telegraf/stop", { method: "POST", body: {} }));
  setTimeout(() => pollTelegraf().catch(console.error), 300);
}
async function clearTelegrafLog() {
  telegrafClientLog.length = 0;
  telegrafLastError = "";
  telegrafLastLogged = "";
  renderTelegraf(await api("/api/telegraf/clear", { method: "POST", body: {} }));
}

function applyWifiNetworksResult(data) {
  const select = $("wifiNetworks");
  select.innerHTML = "";
  if (data.status === "error") {
    throw new Error(currentLang === "de" ? "WLAN-Scan fehlgeschlagen. Bitte erneut versuchen." : "WiFi scan failed. Please try again.");
  }
  const preferredSsid = String(data.preferred_ssid || "");
  const networks = (Array.isArray(data.networks) ? data.networks : [])
    .map(net => ({ ...net, ssid: String(net?.ssid || "") }))
    .filter(net => net.ssid);
  if (!networks.length) {
    if (data.status === "stale") {
      throw new Error(currentLang === "de" ? "WLAN-Scan fehlgeschlagen; keine aktuellen Ergebnisse." : "WiFi scan failed; no current results.");
    }
    const option = document.createElement("option");
    option.value = "";
    option.textContent = currentLang === "de" ? "Keine WLAN-Netzwerke gefunden" : "No WiFi networks found";
    select.appendChild(option);
    setInlineStatus(
      "wifiInlineStatus",
      currentLang === "de" ? "Keine WLAN-Netzwerke gefunden." : "No WiFi networks found."
    );
    return;
  }
  networks.forEach(net => {
    const ssid = net.ssid;
    const option = document.createElement("option");
    option.value = ssid;
    option.textContent = `${ssid} (${net.rssi} dBm)`;
    select.appendChild(option);
  });
  if (preferredSsid) {
    const preferredIndex = networks.findIndex(net => net.ssid === preferredSsid);
    if (preferredIndex >= 0) {
      select.selectedIndex = preferredIndex;
    }
  }
  $("wifiSsid").value = select.value;
  if (data.transport === "host") {
    setInlineStatus("wifiInlineStatus", currentLang === "de"
      ? `${networks.length} Netzwerk(e) lokal gefunden.`
      : `${networks.length} network(s) found on the local computer.`);
  } else {
    setInlineStatus("wifiInlineStatus", data.status === "stale"
      ? (currentLang === "de" ? "WLAN-Scan fehlgeschlagen; angezeigt werden alte Ergebnisse." : "WiFi scan failed; showing cached results.") : "");
  }
}

async function choosePackageDirectory() {
  try {
    setProgressState("firmwareProgressPanel", "firmwareProgressBar", "firmwareProgressText", 0, false);
    const data = await api("/api/package/pick", { method: "POST", body: {} });
      if (data.selected) {
        $("packageSource").value = "open";
        $("packageDir").value = data.selected;
        await saveConfig({ package_source: "open", open_package_dir: data.selected });
        syncFirmwareActions();
        setStatus("firmwareStatus", data.details || { selected: data.selected });
        await loadRepoLanguages();
      }
  } catch (err) {
    setProgressState("firmwareProgressPanel", "firmwareProgressBar", "firmwareProgressText", 0, false);
    setStatus("firmwareStatus", String(err));
  }
}

function serialPortScore(port, preferredPort = "") {
  const portName = String(port?.port || "").trim();
  const upperPort = portName.toUpperCase();
  const label = `${port?.name || ""} ${port?.deviceId || ""}`.toLowerCase();
  let score = 0;
  if (preferredPort && upperPort === String(preferredPort).trim().toUpperCase()) {
    score += 1000;
  }
  if (/(usb|uart|cp210|ch340|wch|ftdi|silicon labs|arduino|esp32|vid_)/i.test(label)) {
    score += 250;
  }
  if (/(communications port|standard serial|acpi\\\\|pnp0501)/i.test(label)) {
    score -= 200;
  }
  const comMatch = upperPort.match(/^COM(\d+)$/i);
  if (comMatch) {
    const comNumber = Number(comMatch[1]) || 0;
    score += Math.min(comNumber, 64);
    if (comNumber === 1) {
      score -= 100;
    }
  }
  return score;
}

function choosePreferredSerialPort(ports = [], preferredPort = "") {
  if (!Array.isArray(ports) || !ports.length) return "";
  const preferred = String(preferredPort || "").trim();
  if (preferred) {
    const exact = ports.find(port => String(port?.port || "").trim().toUpperCase() === preferred.toUpperCase());
    if (exact) return exact.port;
  }
  const usbPorts = ports.filter(port => serialPortScore(port) >= 100);
  return usbPorts.length === 1 ? usbPorts[0].port : "";
}

async function applySelectedSerialPort(port, persist = true) {
  const normalized = String(port || "").trim();
  ["portSelect", "serialPortSelect"].forEach(id => {
    const select = $(id);
    if (!select) return;
    select.value = normalized;
  });
  const savedPort = temporarySerialConnection?.savedPort ?? appConfig.serial_port ?? "";
  const savedUrl = temporarySerialConnection?.savedUrl ?? appConfig.device_url ?? "";
  const profile = activeConnectionProfile();
  const changed = selectedConnectionPort !== normalized;
  selectedConnectionPort = normalized;
  if (!profile && normalized && normalized.toUpperCase() !== String(savedPort).toUpperCase() && savedPort && !persist) {
    temporarySerialConnection = { port: normalized, savedPort, savedUrl };
    if (changed) $("deviceUrl").value = "";
  } else {
    if (temporarySerialConnection) $("deviceUrl").value = savedUrl;
    temporarySerialConnection = null;
  }
  if (changed) {
    lastDeviceStatus = {};
    updateDeviceConnectionState("");
  }
  if (persist && !profile) await saveConfig({ serial_port: normalized });
  if (typeof refreshWorkspaceProfiles === "function") refreshWorkspaceProfiles();
}

async function selectDeviceSerialPort(port) {
  const profile = activeConnectionProfile();
  const pendingCheck = checkDeviceInFlight;
  if (profile) {
    sessionProfilePort = port === profile.port ? null : { id: profile.id, port };
  } else {
    networkOnlySelection = !port;
  }
  await applySelectedSerialPort(port);
  if (pendingCheck) await pendingCheck.catch(console.error);
  if (selectedConnectionPort === port) await checkDevice({refreshPorts:false});
}

async function loadPorts(options = {}) {
  writeStartupTrace("loadPorts start");
  const data = await api("/api/ports", options);
  const ports = Array.isArray(data.ports) ? data.ports : [];
  const available = new Set(ports.map(port => String(port.port || "").trim()).filter(Boolean));
  const currentFirmwarePort = String(($("portSelect")?.value || "").trim());
  const currentSerialMonitorPort = String(($("serialPortSelect")?.value || "").trim());
  const preferredPort = currentFirmwarePort || currentSerialMonitorPort || String(appConfig.serial_port || "").trim();
  const profile = activeConnectionProfile();
  const profilePort = activeProfilePortOverride(profile)?.port ?? profile?.port;
  const missingPort = profilePort && !available.has(profilePort) ? profilePort : "";

  ["portSelect", "serialPortSelect"].forEach(id => {
    const select = $(id);
    select.innerHTML = "";
    if (id === "portSelect") {
      select.dataset.missingProfilePort = missingPort;
      select.dataset.detectedUsbPorts = missingPort
        ? ports.filter(port => serialPortScore(port) >= 100).map(port => port.port).join(", ")
        : "";
      const placeholder = new Option(missingPort ? missingPort + " · " + text("profilePortUnavailable") : "—", "");
      placeholder.disabled = Boolean(missingPort);
      select.appendChild(placeholder);
    }
    ports.forEach(port => {
      const option = document.createElement("option");
      option.value = port.port;
      option.textContent = `${port.port} - ${port.name}`;
      select.appendChild(option);
    });
  });
  const selectedPort = profile ? (available.has(profilePort) ? profilePort : "") :
    networkOnlySelection ? "" : choosePreferredSerialPort(ports, preferredPort);
  await applySelectedSerialPort(selectedPort, false);
  refreshMaintenance();
  writeStartupTrace(`loadPorts done: ${ports.length} port(s), selected=${selectedPort || "-"}`);
  return data;
}

function appendStatus(id, title, value) {
  const target = $(id);
  const cleaned = sanitizeStatusValue(value);
  const block = `${title}\n${formatStatusDetails(cleaned)}`;
  target.textContent = target.textContent ? `${target.textContent}\n\n${block}` : block;
  scrollOutputToEnd(id);
}

function formatStatusDetails(value) {
  if (typeof value === "string") return value;
  if (value && Array.isArray(value.logs)) {
    const { logs, ...details } = value;
    return `${JSON.stringify(details, null, 2)}\n\n${logs.join("\n")}`;
  }
  return JSON.stringify(value, null, 2);
}

function sanitizeStatusValue(value) {
  if (typeof value === "string") {
    return sanitizeSerialLine(value);
  }
  if (Array.isArray(value)) {
    return value.map(item => sanitizeStatusValue(item));
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, val]) => [key, sanitizeStatusValue(val)]));
  }
  return value;
}

function syncFirmwareActions() {
  const source = $("packageSource").value;
  const packageDir = $("packageDir");
  const versionGroup = $("packageVersionGroup");
  $("updateWebfilesBtn").disabled = source === "open" || selectedPackageRoot() !== packageGeneration();
  if (source === "open") {
    packageDir.readOnly = false;
    packageDir.placeholder = "C:\\Brautomat32\\build\\ESP32-IDF5";
    versionGroup.classList.add("hidden-panel");
    const openDir = openPackageDirValue();
    if (!packageDir.value || packageDir.value.startsWith("http://") || packageDir.value.startsWith("https://")) {
      packageDir.value = openDir;
    }
  } else {
    packageDir.readOnly = true;
    packageDir.placeholder = currentLang === "de" ? "Kein geprüftes Paket ausgewählt" : "No verified package selected";
    versionGroup.classList.toggle("hidden-panel", source !== "special");
  }
  updateFlashBackupWarning();
}

let flashBackupBusy = false;
let manualFlashBusy = false;
let flashBackup = null;
let flashBackupError = "";
let flashConnectionReturn = null;

function flashUsbIssue() {
  const select = $("portSelect");
  const port = select.value;
  if (!port || port !== selectedConnectionPort) {
    const missingPort = select.dataset.missingProfilePort;
    return missingPort ? text("flashUsbProfileMissing") + " " + missingPort : text("flashUsbMissing");
  }
  if (lastDeviceStatus?.serial_port === port && lastDeviceStatus.serial_mismatch) return text("flashUsbMismatch");
  if ($("deviceConnectionState").dataset.state === "checking") return text("flashUsbChecking");
  return "";
}

function showFlashConnection(wifi) {
  flashConnectionReturn = { wifi, port: selectedConnectionPort };
  selectWorkspaceView("connection");
  if (workspaceView !== "connection") flashConnectionReturn = null;
  updateFlashBackupWarning();
  if (!flashConnectionReturn) return;
  $(wifi ? "wifiNetworks" : "portSelect").focus();
  if (!wifi) checkDevice().catch(console.error);
}

function returnToFlashPackage() {
  selectWorkspaceView("install");
  if (workspaceView !== "install") return;
  flashConnectionReturn = null;
  updateFlashBackupWarning();
  const action = $("flashBackupBtn").classList.contains("hidden-panel") ? $("firmwarePackageTitle") : $("flashBackupBtn");
  action.focus();
}

function flashBackupTarget() {
  const port = $("portSelect")?.value;
  const url = verifiedSerialUrl();
  if (flashUsbIssue() || !url) return null;
  return { url, key: JSON.stringify([port, url, lastDeviceStatus.resolved_ip, lastDeviceStatus.firmware]) };
}

async function waitForConfigBackup(jobId, statusId = "backupRestoreStatus") {
  const job = await watchJobToTarget(jobId, statusId);
  if (job.status !== "done" || !job.result?.backup_file) {
    throw new Error(job.error || (currentLang === "de" ? "Sicherung konnte nicht bestätigt werden." : "Backup could not be verified."));
  }
  loadBackups().catch(console.error);
  return job.result.backup_file.split(/[\\/]/).pop();
}

async function backupBeforeFlash() {
  const target = flashBackupTarget();
  if (!target || flashBackupBusy || manualFlashBusy) return;
  flashBackupBusy = true;
  flashBackupError = "";
  flashBackup = null;
  updateFlashBackupWarning();
  try {
    const {job_id} = await api("/api/backup", { method: "POST", body: { base_url: target.url, include_api: true } });
    flashBackup = { key: target.key, filename: await waitForConfigBackup(job_id) };
  } catch (err) {
    if (target.key === flashBackupTarget()?.key) flashBackupError = err.message || String(err);
  } finally {
    flashBackupBusy = false;
    updateFlashBackupWarning();
  }
}

function updateFlashBackupWarning() {
  const warning = $("flashBackupWarning");
  if (!warning) return;
  const erase = $("eraseFlashSelect").checked;
  const destructive = erase || $("littlefsSelect").checked;
  const issue = flashUsbIssue();
  const target = destructive && !issue ? flashBackupTarget() : null;
  const saved = target && flashBackup?.key === target.key ? flashBackup.filename : "";
  const busy = flashBackupBusy || manualFlashBusy;
  const skipBackup = destructive && !saved;
  $("flashBackupPanel").classList.toggle("hidden-panel", !destructive);
  $("flashBackupBtn").classList.toggle("hidden-panel", !target || Boolean(saved));
  $("flashBackupBtn").disabled = busy;
  $("flashBackupConnection").classList.toggle("hidden-panel", Boolean(issue || target) || !destructive);
  $("flashBackupConnection").disabled = busy;
  $("flashUsbConnection").classList.toggle("hidden-panel", !issue);
  $("flashUsbConnection").disabled = busy;
  $("flashUsbStatus").classList.toggle("hidden-panel", !issue);
  setInlineStatus("flashUsbStatus", issue);
  $("flashUsbDeviceStatus").hidden = !flashConnectionReturn || !issue;
  setInlineStatus("flashUsbDeviceStatus", flashConnectionReturn ? issue : "");
  $("flashBackToPackage").classList.toggle("hidden-panel", !flashConnectionReturn);
  const install = $("flashBtn");
  install.classList.toggle("hidden-panel", Boolean(issue));
  install.classList.toggle("ghost", skipBackup);
  install.classList.toggle("danger", destructive && Boolean(saved));
  install.disabled = Boolean(issue) || busy || ($("packageSource").value !== "open" && !packageSelectionReady);
  install.textContent = text(managementServiceActive() ? "flashRepair" :
    skipBackup ? "flashSkipBackup" : erase ? "flashEraseAndInstall" : destructive ? "flashFsAndInstall" : "flashBtn");
  warning.textContent = text(erase ? ($("littlefsSelect").checked ? "flashEraseWithFs" : "flashEraseWithoutFs") : "flashBackupWarning");
  setInlineStatus("flashBackupStatus", flashBackupBusy ? text("configBackupRunning") : saved ? text("configBackupSaved") + " " + saved :
    issue ? "" : target ? flashBackupError || text("configBackupScope") : text("configBackupUnavailable"));
}

function setProgressState(panelId, barId, textId, value = 0, visible = false, fileName = "", fileId = null, titleId = null) {
  const panel = $(panelId);
  const bar = $(barId);
  const textNode = $(textId);
  const fileNode = $(fileId || "firmwareProgressFile");
  const titleNode = $(titleId || "firmwareProgressTitle");
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  panel.classList.toggle("hidden", !visible);
  bar.style.width = `${clamped}%`;
  textNode.textContent = `${Math.round(clamped)}%`;
  if (titleNode) {
    titleNode.textContent = text("firmwareProgressTitle");
  }
  if (fileNode) {
    fileNode.textContent = fileName || "";
  }
}

let displayedActiveProcess = {};
const firmwareStatusJobs = new Map();

function firmwareInstallationActive() {
  return firmwareStatusJobs.size > 0 &&
    [...firmwareStatusJobs.values()].includes(maintenanceSelectionKey());
}

function recordExplorerDeviceResponse() {
  const wasOnline = deviceIsOnline();
  lastDeviceStatus = { ...lastDeviceStatus, state: "online", transport: "http" };
  if (!wasOnline) {
    lastDeviceStatus.active_process = {state: "unknown"};
    updateActiveProcessState(lastDeviceStatus);
  }
  updateDeviceConnectionState("online");
}

function updateDeviceConnectionState(state) {
  const node = $("deviceConnectionState");
  const button = $("checkDevice");
  const normalized = ["online", "serial", "offline", "checking"].includes(state) ? state : "offline";
  node.dataset.state = normalized;
  node.className = `connection-state ${normalized || ""}`.trim();
  if (button) {
    button.className = normalized || "";
  }
  renderDeviceStatusBadge();
  if (normalized === "online" && $("firmwareUpdateConnection")?.classList) {
    $("firmwareUpdateConnection").classList.add("hidden-panel");
    setInlineStatus("firmwareUpdateHint", "");
  }
  if ($("flashBackupPanel")?.classList) updateFlashBackupWarning();
  if (typeof renderWorkspaceConnections === "function") renderWorkspaceConnections();
  if(typeof pdRefreshDeviceSources === "function")pdRefreshDeviceSources();
}

function renderDeviceStatusBadge() {
  const node = $("deviceConnectionState");
  if (!node) return;
  const normalized = node.dataset.state;
  const process = displayedActiveProcess;
  node.classList.remove("process-unknown", "process-active");
  node.title = node.dataset.versionTooltip || "";
  node.classList.remove("installing");
  if (firmwareInstallationActive()) {
    node.classList.add("installing");
    node.textContent = currentLang === "de"
      ? "Firmware wird installiert …" : "Installing firmware …";
    return;
  }
  if (normalized === "online") {
    let detail;
    if (process.runtime_power === false || process.state === "idle") {
      node.textContent = text("checkDeviceOnline");
      return;
    } else if (process.state === "active") {
      node.classList.add("process-active");
      const label = process.mode === "fermenter" ? text("activeProcessFermenter") : text("activeProcessMash");
      const stateLabel = process.pause || process.play ? `${label} ${text("activeProcessWaiting")}` : label;
      const step = String(process.step || "").trim();
      detail = step ? `${stateLabel}: ${step}` : stateLabel;
      node.title = [node.title, String(process.name || "").trim(), formatProcessRemainingTooltip(process.remaining_sec)].filter(Boolean).join(" · ");
    } else {
      node.classList.add("process-unknown");
      detail = currentLang === "de" ? "Prozessstatus unbekannt" : "Process status unknown";
    }
    node.textContent = `${text("checkDeviceOnline")} · ${detail}`;
    return;
  }
  if (normalized === "serial") {
    node.textContent = currentLang === "de" ? "Seriell verbunden" : "Connected via serial";
    return;
  }
  if (normalized === "offline") {
    const port = $("portSelect")?.value || $("serialPortSelect")?.value || "";
    node.textContent = port
      ? `${port} · ${currentLang === "de" ? "Keine Firmwareantwort" : "No firmware response"}`
      : text("checkDeviceNone");
    return;
  }
  if (normalized === "checking") {
    node.textContent = text("checkDeviceChecking");
    return;
  }
  node.textContent = text("checkDeviceNone");
}

function updateActiveProcessState(data = null) {
  displayedActiveProcess = data?.active_process || {};
  renderDeviceStatusBadge();
  if (typeof renderWorkspaceConnections === "function") renderWorkspaceConnections();
}

function formatProcessRemainingTooltip(value) {
  const seconds = Number(value);
  if (!Number.isFinite(seconds) || seconds < 0) return "";
  const minutes = Math.ceil(seconds / 60);
  return minutes > 0 ? `~${minutes} min` : "";
}

async function pollActiveProcess() {
  if (activeProcessPollInFlight || firmwareInstallationActive()) return;
  if (!deviceIsOnline()) {
    updateActiveProcessState(null);
    return;
  }
  const target = managementTargetKey();
  activeProcessPollInFlight = true;
  try {
    const process = await api("/api/device/process", {
      method: "POST",
      body: { base_url: effectiveDeviceBaseUrl() }
    });
    if (target !== managementTargetKey()) return;
    lastDeviceStatus = { ...lastDeviceStatus, active_process: process };
    updateActiveProcessState(lastDeviceStatus);
  } catch (_err) {
    if (target === managementTargetKey()) updateActiveProcessState({active_process: {state: "unknown"}});
  } finally {
    activeProcessPollInFlight = false;
  }
}

function updateDeviceVersionMeta(data = null) {
  maintenanceVersion = {selection: maintenanceSelectionKey(), firmware: data?.firmware || ""};
  const detectedVersion = parseDeviceFirmwareVersion(data?.firmware || "");
  if (detectedVersion && compareVersionTuple(detectedVersion, [1, 67, 0]) < 0) {
    maintenanceActive = false;
    maintenanceNeedsDetection = false;
    clearTimeout(maintenanceRefreshTimer);
  }
  renderMaintenanceButton();
  const node = $("deviceConnectionState");
  const field = $("activeFirmware");
  const version = data?.mode === "service"
    ? `Brautomat32 ServiceApp · ${text("maintenanceActive")}`
    : String(data?.firmware || "").trim();
  const source = String(data?.version_source || data?.transport || "").trim();
  const tooltip = version ? (source ? `${version} (${source})` : version) : "";
  if (node) node.dataset.versionTooltip = tooltip;
  if (field) field.textContent = version || text("activeFirmwareUnknown");
  renderDeviceStatusBadge();
}

function parseDeviceFirmwareVersion(version) {
  const match = String(version || "").match(/(\d+)\.(\d+)(?:\.(\d+))?/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3] || 0)];
}

function compareVersionTuple(a, b) {
  for (let i = 0; i < 3; i += 1) {
    const left = Number(a?.[i] || 0);
    const right = Number(b?.[i] || 0);
    if (left !== right) return left - right;
  }
  return 0;
}

function requireWifiServiceFirmware(inlineStatusId = "wifiInlineStatus", targetId = "firmwareStatus") {
  const parsed = parseDeviceFirmwareVersion(lastDeviceStatus?.firmware || "");
  if (!parsed) {
    const message = currentLang === "de"
      ? "WLAN-Aktion über diesen Gerätepfad nicht verfügbar. Gerät prüfen oder anderen Verbindungsweg verwenden."
      : "WiFi action is not available over the current device path. Check the device or use a different connection path.";
    if (inlineStatusId) setInlineStatus(inlineStatusId, message);
    if (targetId) appendStatus(targetId, text("wifiTitle"), message);
    return false;
  }
  if (compareVersionTuple(parsed, [1, 62, 0]) >= 0) return true;
  const message = currentLang === "de"
    ? "WLAN-Aktion über diese Geräteversion nicht verfügbar. Bitte anderen Verbindungsweg verwenden oder Firmware aktualisieren."
    : "WiFi action is not available for this device version. Use a different connection path or update firmware.";
  if (inlineStatusId) setInlineStatus(inlineStatusId, message);
  if (targetId) appendStatus(targetId, text("wifiTitle"), message);
  return false;
}

function serialDeviceAvailable() {
  return !!$("portSelect")?.value;
}

function shouldUseHostWifiFallback() {
  const state = $("deviceConnectionState")?.dataset?.state || "";
  const firmware = String(lastDeviceStatus?.firmware || "").trim();
  const parsed = parseDeviceFirmwareVersion(firmware);
  if (state === "online") {
    return !firmware;
  }
  // A failed version probe does not mean that serial WiFi commands are unsupported.
  // Retry the device on each scan; only a known old firmware needs the host fallback.
  if (currentSerialProvisioning().serial_port) {
    return !!parsed && compareVersionTuple(parsed, [1, 62, 0]) < 0;
  }
  return true;
}

async function checkDevice(options = {}) {
  if (firmwareInstallationActive()) return;
  if (checkDeviceInFlight) {
    writeStartupTrace("checkDevice join existing request");
    return checkDeviceInFlight;
  }
  const useGlobalSpinner = options.globalSpinner !== false;
  let globalSpinnerDone = false;
  const finishGlobalSpinner = () => {
    if (!useGlobalSpinner || globalSpinnerDone) return;
    globalSpinnerDone = true;
    appStartupTaskDone();
  };
  if (useGlobalSpinner) {
    appStartupTaskStart(currentLang === "de" ? "Gerät wird geprüft ..." : "Checking device ...");
  }
  checkDeviceInFlight = (async () => {
  const refreshPorts = options.refreshPorts !== false;
  const serialTimeout = Number(options.serialTimeout || 12);
  const preferSerial = options.preferSerial === true;
  const silent = options.silent === true;
  const keepVisibleState = options.keepVisibleState === true;
  writeStartupTrace(`checkDevice start: url=${$("deviceUrl").value.trim() || "-"} port=${$("portSelect").value || $("serialPortSelect").value || "-"}`);
  if (!silent && !keepVisibleState) {
    updateDeviceConnectionState("checking");
  }
  setButtonsDisabled(["checkDevice"], true);
  let checkedTarget;
  try {
    if (refreshPorts) {
      await loadPorts({ timeoutMs: 10000 });
    }
    checkedTarget = connectionSelectionKey();
    const data = await api("/api/device/status", {
      method: "POST",
      timeoutMs: 30000,
      body: {
        base_url: $("deviceUrl").value,
        serial_port: $("portSelect").value || "",
        serial_baud: 115200,
        serial_timeout: serialTimeout,
        prefer_serial: preferSerial,
        profile_bound: !!activeConnectionProfile()
      }
    });
    if (checkedTarget !== connectionSelectionKey()) return;
    if (temporarySerialConnection && data?.state === "online" && data.base_url) {
      $("deviceUrl").value = data.base_url;
      if (typeof refreshWorkspaceProfiles === "function") refreshWorkspaceProfiles();
    }
    checkedTarget = null;
    const previousGeneration = packageGeneration();
    lastDeviceStatus = { ...data, selection: connectionSelectionKey(), mode: data?.mode || null };
    if (loadedPackageGeneration !== packageSelectionGeneration()) {
      loadPackages().then(loadRepoLanguages).catch(console.error);
    } else if (previousGeneration !== packageGeneration()) {
      syncFirmwareActions();
      loadRepoLanguages().catch(console.error);
    }
    updateDeviceConnectionState(data?.state || ("offline"));
    updateDeviceVersionMeta(data);
    if(data.serial_error)writeStartupTrace(`device serial detection failed: ${data.serial_error}`);
    if(!data.firmware&&data.http_error)writeStartupTrace(`device HTTP detection failed: ${data.http_error}`);
    if (data?.mode === "service" && data?.raw) {
      maintenanceSelection = maintenanceSelectionKey();
      maintenanceActive = true;
      maintenanceNeedsDetection = false;
      showMaintenanceState({active: true, service: data.raw, reason: data.raw.reason});
      renderMaintenanceButton();
    }
    updateActiveProcessState(data);
    if (data?.state === "online" && options.checkUpdates !== false) {
      checkFirmwareUpdate(false).catch(console.error);
    }
    writeStartupTrace(`checkDevice done: state=${data?.state || "-"} transport=${data?.transport || "-"} firmware=${String(data?.firmware || "").trim() || "-"}`);
  } catch (err) {
    if (checkedTarget && checkedTarget !== connectionSelectionKey()) return;
    lastDeviceStatus = {
      state: "offline",
      firmware: "",
      transport: "",
      version_source: ""
    };
    updateDeviceConnectionState("offline");
    updateDeviceVersionMeta(null);
    updateActiveProcessState(null);
    writeStartupTrace(`checkDevice failed: ${String(err)}; fallback-state=${"offline"}`);
    if (!silent) appendStatus("firmwareStatus", text("checkDevice"), String(err));
  } finally {
    if (typeof syncExplorerContext === "function") syncExplorerContext();
    setButtonsDisabled(["checkDevice"], false);
  }
  })();
  try {
    return await checkDeviceInFlight;
  } finally {
    checkDeviceInFlight = null;
    finishGlobalSpinner();
  }
}

function openDeviceUrl() {
  const raw = effectiveDeviceBaseUrl();
  const target = raw.startsWith("http://") || raw.startsWith("https://") ? raw : `http://${raw}`;
  window.open(target, "_blank", "noopener,noreferrer");
}

function scheduleDeviceCheck(delay = 1200) {
  window.setTimeout(() => {
    checkDevice().catch(console.error);
  }, delay);
}

async function scheduleDeviceCheckUntilOnline(delay = 2500, attempts = 6, interval = 2500) {
  await sleep(delay);
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      await checkDevice({
        preferSerial: false,
        serialTimeout: 2,
        globalSpinner: false,
        silent: true,
        keepVisibleState: true
      });
    } catch (err) {
      console.error(err);
    }
    if (deviceIsOnline() && lastDeviceStatus.base_url) return lastDeviceStatus.base_url;
    if (attempt < attempts - 1) await sleep(interval);
  }
  return "";
}

function scheduleWifiRescan(delay = 2600) {
  window.setTimeout(() => {
    scanWifi(true).catch(console.error);
  }, delay);
}

async function refreshAfterFirmwareUpdate() {
  try {
    await checkDevice();
  } catch (err) {
    console.error(err);
  }
  try {
    await loadRepoLanguages();
  } catch (err) {
    console.error(err);
  }
  try {
    if (document.querySelector('[data-panel="management"].active')) await loadExplorer({automatic:true});
  } catch (err) {
    console.error(err);
  }

}

function scheduleRefreshAfterFirmwareUpdate(delay = 2200) {
  window.setTimeout(() => {
    refreshAfterFirmwareUpdate().catch(console.error);
  }, delay);
}

async function createBackup() {
  try {
    if (!requireOnlineForDeviceAction("backupInlineStatus", "backupRestoreStatus", text("backupTitle"))) {
      return;
    }
    setSpinner("backupSpinner", true);
    setInlineStatus("backupInlineStatus", currentLang === "de" ? "Erstelle Backup. Bitte warten ..." : "Creating backup. Please wait ...");
    const data = await api("/api/backup", { method: "POST", body: { base_url: effectiveDeviceBaseUrl(), include_api: $("includeApi").checked } });
    setStatus("backupRestoreStatus", "");
    appendStatus("backupRestoreStatus", text("backupTitle"), { job_started: data.job_id, status: "running" });
    watchJobToTarget(data.job_id, "backupRestoreStatus", text("backupTitle"), "backupInlineStatus", ["backupBtn"]).then(() => loadBackups().catch(console.error));
  } catch (err) {
    appendStatus("backupRestoreStatus", text("backupTitle"), String(err));
    setInlineStatus("backupInlineStatus", `Error: ${String(err)}`);
    setSpinner("backupSpinner", false);
  }
}

async function runRestore() {
  if (!requireOnlineForDeviceAction("backupInlineStatus", "backupRestoreStatus", text("restoreTitle"))) {
    return;
  }
  try {
    setSpinner("backupSpinner", true);
    setInlineStatus("backupInlineStatus", currentLang === "de" ? "Führe Restore aus. Bitte warten ..." : "Running restore. Please wait ...");
    const selected = selectedBackup();
    const target = managementTargetKey();
    const base_url = effectiveDeviceBaseUrl();
    const file = $("restoreFile").files[0];
    let data;
    if (selected) {
      data = await api("/api/backups/restore", {
        method: "POST",
        body: { base_url, filename: selected }
      });
    } else if (file) {
      const content = await file.arrayBuffer();
      if (target !== managementTargetKey() || !deviceIsOnline()) {
        throw new Error(currentLang === "de" ? "Gerät wurde gewechselt." : "Device changed.");
      }
      data = await api("/api/restore", {
        method: "POST",
        body: {
          base_url,
          filename: file.name,
          content_b64: arrayBufferToBase64(content)
        }
      });
    } else {
      setInlineStatus("backupInlineStatus", currentLang === "de" ? "Keine Backup-Datei ausgewählt." : "No backup file selected.");
      return;
    }
    setStatus("backupRestoreStatus", "");
    appendStatus("backupRestoreStatus", text("restoreTitle"), { job_started: data.job_id, status: "running" });
    await watchJobToTarget(data.job_id, "backupRestoreStatus", text("restoreTitle"), "backupInlineStatus", ["restoreBtn"]);
  } catch (err) {
    appendStatus("backupRestoreStatus", text("restoreTitle"), String(err));
    setInlineStatus("backupInlineStatus", `Error: ${String(err)}`);
  } finally {
    setSpinner("backupSpinner", false);
  }
}

function chooseRestoreFile() {
  $("restoreFile").click();
}

async function renameBackup() {
  const selected = selectedBackup();
  if (!selected) {
    setInlineStatus("backupInlineStatus", currentLang === "de" ? "Kein Backup ausgewählt." : "No backup selected.");
    return;
  }
  const next = window.prompt(currentLang === "de" ? "Neuer Dateiname" : "New filename", selected);
  if (!next || next.trim() === "" || next.trim() === selected) return;
  try {
    await api("/api/backups/rename", { method: "POST", body: { filename: selected, new_name: next.trim() } });
    await loadBackups();
    setInlineStatus("backupInlineStatus", currentLang === "de" ? "Backup umbenannt." : "Backup renamed.");
  } catch (err) {
    appendStatus("backupRestoreStatus", text("backupTitle"), String(err));
    setInlineStatus("backupInlineStatus", `Error: ${String(err)}`);
  }
}

async function deleteBackup() {
  const selected = selectedBackup();
  if (!selected) {
    setInlineStatus("backupInlineStatus", currentLang === "de" ? "Kein Backup ausgewählt." : "No backup selected.");
    return;
  }
  const confirmed = window.confirm(currentLang === "de" ? `Backup löschen: ${selected}?` : `Delete backup: ${selected}?`);
  if (!confirmed) return;
  try {
    await api("/api/backups/delete", { method: "POST", body: { filename: selected } });
    await loadBackups();
    setInlineStatus("backupInlineStatus", currentLang === "de" ? "Backup gelöscht." : "Backup deleted.");
  } catch (err) {
    appendStatus("backupRestoreStatus", text("backupTitle"), String(err));
    setInlineStatus("backupInlineStatus", `Error: ${String(err)}`);
  }
}

async function resetWifi() {
  if (managementServiceActive()) {
    setInlineStatus("wifiInlineStatus", currentLang === "de" ? "WLAN-Einstellungen in der ServiceApp noch nicht unterstützt." : "WiFi settings are not yet supported by the ServiceApp.");
    return;
  }
  setButtonsDisabled(["wifiResetBtn", "wifiScanBtn", "wifiSaveBtn"], true);
  try {
    const provisioning = currentSerialProvisioning();
    if (provisioning.serial_port && !requireSerialPortForAction(provisioning.serial_port, "wifiInlineStatus", "firmwareStatus", text("wifiTitle"))) {
      return;
    }
    setSpinner("wifiSpinner", true);
    setInlineStatus("wifiInlineStatus", "Resetting WiFi credentials...");
    appendStatus("firmwareStatus", text("wifiTitle"), "Resetting WiFi credentials...");
    const data = await api("/api/wifi/reset", { method: "POST", body: { base_url: effectiveDeviceBaseUrl(), ...provisioning } });
    appendStatus("firmwareStatus", text("wifiTitle"), data);
    const verification = data && typeof data === "object" ? data.verification : null;
    if (verification && verification.result === "failed") {
      setInlineStatus("wifiInlineStatus", "WiFi reset successful. Device returned to config portal.");
    } else if (verification && verification.result === "success") {
      setInlineStatus("wifiInlineStatus", "WiFi reset successful.");
    } else if (verification && verification.result === "unknown") {
      setInlineStatus("wifiInlineStatus", "WiFi reset completed. Final state could not be verified.");
    } else {
      setInlineStatus("wifiInlineStatus", "WiFi credentials reset.");
    }
  } catch (err) {
    appendStatus("firmwareStatus", text("wifiTitle"), String(err));
    setInlineStatus("wifiInlineStatus", `Error: ${String(err)}`);
  } finally {
    setSpinner("wifiSpinner", false);
    setButtonsDisabled(["wifiResetBtn", "wifiScanBtn", "wifiSaveBtn"], false);
  }
}

async function scanWifi(forceRefresh = true, allowHostFallback = true) {
  if (managementServiceActive()) {
    setInlineStatus("wifiInlineStatus", currentLang === "de" ? "WLAN-Einstellungen in der ServiceApp noch nicht unterstützt." : "WiFi settings are not yet supported by the ServiceApp.");
    return;
  }
  writeStartupTrace(`scanWifi start: refresh=${forceRefresh} hostFallback=${allowHostFallback}`);
  setButtonsDisabled(["wifiResetBtn", "wifiScanBtn", "wifiSaveBtn"], true);
  try {
    setSpinner("wifiSpinner", true);
    const select = $("wifiNetworks");
    select.innerHTML = "";
    const pending = document.createElement("option");
    pending.value = "";
    pending.textContent = currentLang === "de" ? "WLAN-Netzwerke werden gesucht …" : "Scanning for Wi-Fi networks …";
    select.appendChild(pending);
    setInlineStatus("wifiInlineStatus", pending.textContent);
    appendStatus("firmwareStatus", text("wifiTitle"), "Scanning WiFi networks. Please wait ...");
    if (allowHostFallback && shouldUseHostWifiFallback()) {
      const data = await api("/api/wifi/host-scan", { method: "POST", body: {} });
      applyWifiNetworksResult(data);
      writeStartupTrace(`scanWifi done: transport=host status=${data.status || "-"} networks=${Array.isArray(data.networks) ? data.networks.length : 0}`);
      setInlineStatus(
        "wifiInlineStatus",
        currentLang === "de"
          ? "Netzwerke vom lokalen Rechner gelesen."
          : "Networks read from the local computer."
      );
      appendStatus("firmwareStatus", text("wifiTitle"), data);
      return;
    }
    let transport = wifiTransportProvisioning();
    let data;
    const initialState = $("deviceConnectionState")?.dataset?.state || "";
    const requestScan = () => api("/api/wifi/scan", {
      method: "POST",
      body: { base_url: effectiveDeviceBaseUrl(), refresh: forceRefresh, ...transport }
    });
    try {
      if (transport.serial_port && !requireSerialPortForAction(transport.serial_port, "wifiInlineStatus", "firmwareStatus", text("wifiTitle"))) {
        return;
      }
      data = await requestScan();
      writeStartupTrace(`scanWifi first response: transport=${data.transport || "-"} status=${data.status || "-"} networks=${Array.isArray(data.networks) ? data.networks.length : 0}`);
    } catch (err) {
      const message = String(err || "");
      if (!transport.serial_port || !/No serial response/i.test(message)) {
        throw err;
      }
      if (initialState !== "online") {
        throw new Error(currentLang === "de"
          ? "Keine serielle Antwort. COM-Port und Firmware prüfen."
          : "No serial response. Check COM port and firmware.");
      }
      transport = { serial_port: "", serial_baud: Number($("serialBaudSelect").value || 115200) };
      data = await requestScan();
    }

    if (data.status === "running") {
      writeStartupTrace("scanWifi polling for completion");
      setInlineStatus("wifiInlineStatus", data.transport === "http"
        ? "Connected. Scanning WiFi networks. Please wait ..."
        : "Scanning WiFi networks. Please wait ...");
      const maxPollAttempts = 24;
      for (let attempt = 0; attempt < maxPollAttempts; attempt += 1) {
        await sleep(900);
        data = await api("/api/wifi/scan", {
          method: "POST",
          body: {
            base_url: effectiveDeviceBaseUrl(),
            refresh: false,
            serial_port: data.transport === "serial" ? transport.serial_port : "",
            serial_baud: data.transport === "serial" ? transport.serial_baud : Number($("serialBaudSelect").value || 115200)
          }
        });
        if (data.status !== "running") break;
      }
      if (data.status === "running") {
        writeStartupTrace("scanWifi polling timed out");
        throw new Error(currentLang === "de"
          ? "WLAN-Scan hat nicht rechtzeitig abgeschlossen. Bitte erneut versuchen."
          : "WiFi scan did not finish in time. Please try again.");
      }
    }

    if (data.transport === "http") {
      try {
        const credentials = await api("/api/wifi/credentials", {
          method: "POST",
          body: { base_url: effectiveDeviceBaseUrl(), serial_port: "", serial_baud: Number($("serialBaudSelect").value || 115200) }
        });
        const preferredSsid = String(credentials?.ssid || credentials?.SSID || credentials?.current_ssid || "");
        if (preferredSsid) {
          data.preferred_ssid = preferredSsid;
        }
      } catch (err) {
        console.error(err);
      }
    }
    applyWifiNetworksResult(data);
    writeStartupTrace(`scanWifi done: transport=${data.transport || "-"} status=${data.status || "-"} networks=${Array.isArray(data.networks) ? data.networks.length : 0}`);
    appendStatus("firmwareStatus", text("wifiTitle"), data);
  } catch (err) {
    writeStartupTrace(`scanWifi failed: ${String(err)}`);
    appendStatus("firmwareStatus", text("wifiTitle"), String(err));
    setInlineStatus("wifiInlineStatus", `Error: ${String(err)}`);
  } finally {
    setSpinner("wifiSpinner", false);
    setButtonsDisabled(["wifiResetBtn", "wifiScanBtn", "wifiSaveBtn"], false);
  }
}

async function saveWifi() {
  const serviceMode = managementServiceActive();
  setButtonsDisabled(["wifiResetBtn", "wifiScanBtn", "wifiSaveBtn"], true);
  try {
    const backupConnection = flashConnectionReturn;
    if (backupConnection?.wifi && backupConnection.port !== selectedConnectionPort) {
      setInlineStatus("wifiInlineStatus", text("flashUsbChanged"));
      return;
    }
    const transport = serviceMode || backupConnection?.wifi ? currentSerialProvisioning() : wifiTransportProvisioning();
    if (transport.serial_port && !requireSerialPortForAction(transport.serial_port, "wifiInlineStatus", "firmwareStatus", text("wifiTitle"))) {
      return;
    }
    setSpinner("wifiSpinner", true);
    setInlineStatus("wifiInlineStatus", (currentLang === "de" ? "WLAN-Zugangsdaten werden gespeichert …" : "Saving WiFi credentials …"));
    appendStatus("firmwareStatus", text("wifiTitle"), {
      status: (currentLang === "de" ? "WLAN-Zugangsdaten werden gespeichert …" : "Saving WiFi credentials …"),
      ssid: $("wifiSsid").value
    });
      const data = await api("/api/wifi/save", {
        method: "POST",
        body: {
          base_url: effectiveDeviceBaseUrl(),
          ssid: $("wifiSsid").value,
          password: $("wifiPassword").value,
          maintenance: serviceMode,
          ...transport
        }
      });
    appendStatus("firmwareStatus", text("wifiTitle"), data);
    if (data.saved !== true) throw new Error(currentLang === "de" ? "WLAN-Speicherung nicht bestätigt." : "WiFi save not confirmed.");
    if (data.rebootScheduled !== true) {
      setInlineStatus("wifiInlineStatus", currentLang === "de" ? "WLAN-Zugangsdaten gespeichert; Neustart nicht bestätigt." : "WiFi credentials saved; reboot not confirmed.");
      return;
    }
    if (serviceMode) {
      setInlineStatus("wifiInlineStatus", currentLang === "de"
        ? "WLAN-Zugangsdaten gespeichert. ServiceApp-Neustart angefordert; WLAN-Verbindung noch nicht bestätigt."
        : "WiFi credentials saved. ServiceApp restart requested; WiFi connection not yet confirmed.");
      maintenanceRefreshTimer = setTimeout(refreshMaintenance, 3000);
      return;
    }
    if (data.verification?.result === "failed") {
      lastDeviceStatus = { ...lastDeviceStatus, state: "serial", base_url: "" };
      updateDeviceConnectionState("serial");
      setInlineStatus("wifiInlineStatus", currentLang === "de"
        ? "WLAN-Zugangsdaten gespeichert. Verbindung fehlgeschlagen. Prüfe Netzwerkname und Passwort."
        : "Wi-Fi credentials saved. Connection failed. Check the network name and password.");
      return;
    }
    const selectedPort = selectedConnectionPort;
    const selectedUrl = $("deviceUrl").value;
    updateDeviceConnectionState("checking");
    setInlineStatus("wifiInlineStatus", currentLang === "de" ? "Neustart läuft. Warte auf den Brautomat …" : "Restarting. Waiting for Brautomat …");
    const address = await scheduleDeviceCheckUntilOnline();
    if (selectedPort !== selectedConnectionPort || (!selectedPort && selectedUrl !== $("deviceUrl").value)) {
      setInlineStatus("wifiInlineStatus", currentLang === "de" ? "Geräteauswahl geändert." : "Device selection changed.");
      return;
    }
    setInlineStatus("wifiInlineStatus", address
      ? (currentLang === "de" ? "Brautomat erreichbar unter " : "Brautomat reachable at ") + address
      : (currentLang === "de" ? "WLAN-Zugangsdaten gespeichert. Der Brautomat ist noch nicht erreichbar." : "Wi-Fi credentials saved. Brautomat is not reachable yet."));
    if (address && backupConnection?.wifi && backupConnection === flashConnectionReturn &&
        backupConnection.port === selectedConnectionPort && flashBackupTarget() && workspaceView === "connection") {
      returnToFlashPackage();
    }
  } catch (err) {
    appendStatus("firmwareStatus", text("wifiTitle"), String(err));
    setInlineStatus("wifiInlineStatus", `Error: ${err?.message || String(err)}`);
  } finally {
    setSpinner("wifiSpinner", false);
    setButtonsDisabled(["wifiResetBtn", "wifiScanBtn", "wifiSaveBtn"], false);
  }
}

async function startFlash() {
  if (manualFlashBusy || flashBackupBusy) return false;
  const issue = flashUsbIssue();
  if (issue) {
    setInlineStatus("flashInlineStatus", issue);
    return false;
  }
  if ($("packageSource").value !== "open" && !packageSelectionReady) {
    setInlineStatus("flashInlineStatus", currentLang === "de" ? "Bitte ein verfügbares Firmwarepaket auswählen." : "Select an available firmware package.");
    return false;
  }
  try {
    if (!requireSerialPortForAction($("portSelect").value, "flashInlineStatus", "firmwareStatus", text("flashTitle"), { allowRunningMonitor: true })) {
      return;
    }
    const erase = $("eraseFlashSelect").checked;
    const littlefs = $("littlefsSelect").checked;
    const target = flashBackupTarget();
    if ((erase || littlefs) && (!target || target.key !== flashBackup?.key) && !window.confirm(text("flashWithoutBackup"))) return false;
    manualFlashBusy = true;
    flashBackup = null;
    flashBackupError = "";
    updateFlashBackupWarning();
    setSpinner("flashSpinner", true);
    setInlineStatus("flashInlineStatus", currentLang === "de" ? "Firmwarepaket wird vorbereitet …" : "Preparing firmware package …");
    setProgressState("firmwareProgressPanel", "firmwareProgressBar", "firmwareProgressText", 0, true);
    const data = await api(managementServiceActive() ? "/api/maintenance/firmware" : "/api/flash", {
      method: "POST",
      body: {
        port: $("portSelect").value,
        base_url: managementDeviceUrl(),
        baud: Number($("baudSelect").value),
        package_source: $("packageSource").value,
        source_firmware: lastDeviceStatus?.serial_confirmed && lastDeviceStatus.serial_port === $("portSelect").value
          ? lastDeviceStatus.firmware || "" : "",
        package_ref: selectedPackageRef(),
        package_dir: $("packageDir").value,
        erase_flash: erase,
        include_littlefs: littlefs
      }
    });
    setStatus("firmwareStatus", "");
    appendStatus("firmwareStatus", text("flashTitle"), { job_started: data.job_id, status: "running" });
    const finished = await watchJobToTarget(data.job_id, "firmwareStatus", text("flashTitle"), "flashInlineStatus");
    if (finished.status !== "done") throw new Error(finished.error || (currentLang === "de" ? "Firmware konnte nicht repariert werden. Bitte Verbindung prüfen und erneut versuchen." : "Firmware repair failed. Check the connection and try again."));
    if (managementServiceActive()) await refreshMaintenance();
    return true;
  } catch (err) {
    setProgressState("firmwareProgressPanel", "firmwareProgressBar", "firmwareProgressText", 0, false);
    appendStatus("firmwareStatus", text("flashTitle"), String(err));
    setInlineStatus("flashInlineStatus", `Error: ${String(err)}`);
    setSpinner("flashSpinner", false);
    return false;
  } finally {
    manualFlashBusy = false;
    updateFlashBackupWarning();
  }
}

async function backupCurrentFirmware() {
  try {
    if (!requireOnlineForDeviceAction("firmwareBackupInlineStatus", "backupRestoreStatus", text("firmwareBackupTitle"))) {
      return;
    }
    if (!requireSerialPortForAction($("portSelect").value, "firmwareBackupInlineStatus", "backupRestoreStatus", text("firmwareBackupTitle"), { allowRunningMonitor: true })) {
      return;
    }
    setSpinner("firmwareBackupSpinner", true);
    setInlineStatus("firmwareBackupInlineStatus", currentLang === "de" ? "Sichere Firmware. Bitte warten ..." : "Backing up firmware. Please wait ...");
    const data = await api("/api/firmware/backup", {
      method: "POST",
      body: {
        base_url: $("deviceUrl").value,
        port: $("portSelect").value,
        baud: Number($("baudSelect").value)
      }
      });
      setStatus("backupRestoreStatus", "");
      appendStatus("backupRestoreStatus", text("firmwareBackupTitle"), { job_started: data.job_id, status: "running" });
    watchJobToTarget(data.job_id, "backupRestoreStatus", text("firmwareBackupTitle"), "firmwareBackupInlineStatus", ["backupFirmwareBtn"]);
  } catch (err) {
    appendStatus("backupRestoreStatus", text("firmwareBackupTitle"), String(err));
    setInlineStatus("firmwareBackupInlineStatus", `Error: ${String(err)}`);
    setSpinner("firmwareBackupSpinner", false);
  }
}

async function updateWebfiles() {
  setButtonsDisabled(["updateWebfilesBtn"], true);
  try {
    if (!requireOnlineForDeviceAction("webfilesInlineStatus", "firmwareStatus", text("webfilesTitle"))) {
      setButtonsDisabled(["updateWebfilesBtn"], false);
      return;
    }
    const source = $("packageSource").value;
    if (source === "open") {
      setSpinner("webfilesSpinner", false);
      setProgressState("webfilesProgressPanel", "webfilesProgressBar", "webfilesProgressText", 0, false, "", "webfilesProgressFile", "webfilesProgressTitle");
      appendStatus("firmwareStatus", text("webfilesTitle"), "Web files update supports only Latest Release and Latest Development.");
      setInlineStatus("webfilesInlineStatus", "Open directory is not supported for web files update.");
      setButtonsDisabled(["updateWebfilesBtn"], false);
      return;
    }
      setSpinner("webfilesSpinner", true);
    setInlineStatus("webfilesInlineStatus", "Updating web files. Please wait ...");
    setProgressState("webfilesProgressPanel", "webfilesProgressBar", "webfilesProgressText", 0, true, "", "webfilesProgressFile", "webfilesProgressTitle");
    const data = await api("/api/webfiles/update", {
      method: "POST",
      body: {
        base_url: effectiveDeviceBaseUrl(),
        package_source: source,
        package_root: packageGeneration(),
        package_idf6: selectedPackageUsesIdf6(),
        package_ref: selectedPackageRef()
      }
    });
    setStatus("firmwareStatus", "");
    appendStatus("firmwareStatus", text("webfilesTitle"), { job_started: data.job_id, status: "running", source });
    watchJobToTarget(
      data.job_id,
      "firmwareStatus",
      text("webfilesTitle"),
      "webfilesInlineStatus",
      ["updateWebfilesBtn"],
      {
        panelId: "webfilesProgressPanel",
        barId: "webfilesProgressBar",
        textId: "webfilesProgressText",
        fileId: "webfilesProgressFile",
        titleId: "webfilesProgressTitle"
      }
    );
  } catch (err) {
    setProgressState("webfilesProgressPanel", "webfilesProgressBar", "webfilesProgressText", 0, false, "", "webfilesProgressFile", "webfilesProgressTitle");
    appendStatus("firmwareStatus", text("webfilesTitle"), String(err));
    setInlineStatus("webfilesInlineStatus", `Error: ${String(err)}`);
    setSpinner("webfilesSpinner", false);
    setButtonsDisabled(["updateWebfilesBtn"], false);
  }
}

window.updateWebfiles = updateWebfiles;

async function installLanguage() {
  setButtonsDisabled(["updateWebfilesBtn", "installLanguageBtn"], true);
  try {
    if (!requireOnlineForDeviceAction("webfilesInlineStatus", "firmwareStatus", text("webfilesTitle"))) {
      setButtonsDisabled(["updateWebfilesBtn", "installLanguageBtn"], false);
      return;
    }
    const source = $("packageSource").value;
    if (source === "open") {
      setInlineStatus("webfilesInlineStatus", "Open directory is not supported for language install.");
      setButtonsDisabled(["updateWebfilesBtn", "installLanguageBtn"], false);
      return;
    }
    const filename = $("webfilesLanguage").value;
    if (!filename) {
      setInlineStatus("webfilesInlineStatus", "No language file selected.");
      setButtonsDisabled(["updateWebfilesBtn", "installLanguageBtn"], false);
      return;
    }
    setSpinner("webfilesSpinner", true);
    setInlineStatus("webfilesInlineStatus", "Installing language. Please wait ...");
    setProgressState("webfilesProgressPanel", "webfilesProgressBar", "webfilesProgressText", 0, true, "", "webfilesProgressFile", "webfilesProgressTitle");
    const data = await api("/api/language/install", {
      method: "POST",
      body: {
        base_url: effectiveDeviceBaseUrl(),
        package_source: source,
        package_root: packageGeneration(),
        package_idf6: selectedPackageUsesIdf6(),
        package_ref: selectedPackageRef(),
        filename
      }
    });
    setStatus("firmwareStatus", "");
    appendStatus("firmwareStatus", text("webfilesTitle"), { job_started: data.job_id, status: "running", filename });
    watchJobToTarget(
      data.job_id,
      "firmwareStatus",
      text("installLanguageBtn"),
      "webfilesInlineStatus",
      ["updateWebfilesBtn", "installLanguageBtn"],
      {
        panelId: "webfilesProgressPanel",
        barId: "webfilesProgressBar",
        textId: "webfilesProgressText",
        fileId: "webfilesProgressFile",
        titleId: "webfilesProgressTitle"
      }
    );
  } catch (err) {
    setProgressState("webfilesProgressPanel", "webfilesProgressBar", "webfilesProgressText", 0, false, "", "webfilesProgressFile", "webfilesProgressTitle");
    appendStatus("firmwareStatus", text("webfilesTitle"), String(err));
    setInlineStatus("webfilesInlineStatus", `Error: ${String(err)}`);
    setSpinner("webfilesSpinner", false);
    setButtonsDisabled(["updateWebfilesBtn", "installLanguageBtn"], false);
  }
}

async function startMigration() {
  try {
    if ($("packageSource").value !== "open" && (!packageSelectionReady || loadedPackageGeneration !== "Updates")) {
      setInlineStatus("migrationInlineStatus", currentLang === "de"
        ? "Bitte ein geprüftes Migrationspaket auswählen, z. B. IDF6 Development."
        : "Select a verified migration package, e.g. IDF6 Development.");
      return;
    }
    if (!requireOnlineForDeviceAction("migrationInlineStatus", "migrationStatus", text("migrationTitle"))) {
      return;
    }
    if (!requireSerialPortForAction($("portSelect").value, "migrationInlineStatus", "migrationStatus", text("migrationTitle"), { allowRunningMonitor: true })) {
      return;
    }
    if (!confirm(currentLang === "de"
      ? "Die Migration wird auf dem ausgewählten Gerät gestartet.\nAlle Brauprozesse müssen beendet sein. USB und Stromversorgung bis zum Abschluss nicht trennen."
      : "The migration will be started on the selected device.\nAll brewing processes must be stopped. Keep USB and power connected until completion.")) return;
    setButtonsDisabled(["migrateBtn"], true);
    setSpinner("migrationSpinner", true);
    $("migrationProgress").value = 0;
    setInlineStatus(
      "migrationInlineStatus",
      currentLang === "de"
        ? "Migration gestartet. Bitte warten ..."
        : "Migration started. Please wait ..."
    );
    const data = await api("/api/migration", {
      method: "POST",
      body: {
        base_url: $("deviceUrl").value,
        include_api: true,
        port: $("portSelect").value,
        baud: Number($("baudSelect").value),
        package_source: $("packageSource").value,
        package_dir: $("packageDir").value,
        package_ref: selectedPackageRef(),
        include_littlefs: false,
        create_backup: true
      }
    });
    setStatus("migrationStatus", "");
    appendStatus("migrationStatus", text("migrationTitle"), { job_started: data.job_id, status: "running" });
    watchJobToTarget(data.job_id, "migrationStatus", text("migrationTitle"), "migrationInlineStatus", ["migrateBtn"]);
  } catch (err) {
    appendStatus("migrationStatus", text("migrationTitle"), String(err));
    setInlineStatus("migrationInlineStatus", `Error: ${String(err)}`);
    setSpinner("migrationSpinner", false);
    setButtonsDisabled(["migrateBtn"], false);
  }
}

async function refreshMigrationSessions() {
  const select = $("migrationSession");
  const previous = select.value;
  try {
    const data = await api("/api/migration/sessions");
    select.replaceChildren();
    const sessions = (data.sessions || []).filter(session => session.backup_verified &&
      ["backup-verified", "writing", "verifying", "flash-verified", "booting", "updating-webfiles", "restoring-api", "restoring", "recovery-verified"].includes(session.phase));
    $("migrationRecoveryPanel").classList.toggle("hidden-panel", sessions.length === 0);
    $("migrationSessionChoice").classList.toggle("hidden-panel", sessions.length === 0);
    for (const session of sessions) {
      const option = document.createElement("option");
      option.value = session.id;
      option.textContent = `${session.id} · ${session.source_version || "?"} → ${session.target_version || "?"} · ${session.port || ""}`;
      option.disabled = !session.backup_verified;
      option.dataset.networkOnly = String(session.backup_type === "api" &&
        ["updating-webfiles", "restoring-api"].includes(session.phase));
      select.appendChild(option);
    }
    if ([...select.options].some(option => option.value === previous)) select.value = previous;
  } catch (err) {
    appendStatus("migrationStatus", text("migrationTitle"), String(err));
  }
}

async function discardMigrationSession() {
  const sessionId = $("migrationSession").value;
  if (!sessionId) return;
  const prompt = currentLang === "de"
    ? `Gespeicherten Vorgang ${sessionId} abbrechen? Die Sicherung bleibt erhalten. Am Gerät wird nichts geändert.`
    : `Discard saved session ${sessionId}? Its backup is retained. The device is not changed.`;
  if (!confirm(prompt)) return;
  try {
    await api("/api/migration/discard", {method: "POST", body: {session_id: sessionId}});
    await refreshMigrationSessions();
  } catch (err) {
    appendStatus("migrationStatus", text("migrationTitle"), String(err));
  }
}

async function recoverMigration(action) {
  try {
    const session = $("migrationSession");
    const sessionId = session.value;
    const port = $("portSelect").value;
    const networkOnly = action === "resume" && session.selectedOptions[0]?.dataset.networkOnly === "true";
    if (action === "resume" && (!sessionId || (!networkOnly && !port))) {
      throw new Error(currentLang === "de" ? "Sicherung und bei USB-Fortsetzung den COM-Port auswählen." : "Select a backup and, for USB recovery, a serial port.");
    }
    let backupDir = "";
    let backupType = "flash";
    if (action === "restore") {
      const selected = await api("/api/migration/backup/pick", {method: "POST", body: {}});
      if (!selected.directory) return;
      backupDir = selected.directory;
      backupType = selected.backup_type || "flash";
    }
    if (action === "restore" && backupType === "flash" && !port) throw new Error(currentLang === "de" ? "COM-Port auswählen." : "Select a serial port.");
    const message = action === "restore" && backupType === "api"
      ? (currentLang === "de" ? "Gesicherte Einstellungen und WLAN-Zugangsdaten auf das ausgewählte Gerät zurückspielen? Die installierte Firmware bleibt erhalten." : "Restore saved settings and Wi-Fi credentials to the selected device? The installed firmware is retained.")
      : action === "restore"
      ? (currentLang === "de" ? "Die vollständige Sicherung auf dasselbe Gerät zurückspielen? Der aktuelle Flash-Inhalt wird dadurch ersetzt." : "Restore the full backup to the same device? This replaces its current flash contents.")
      : (currentLang === "de" ? "Migration mit der gespeicherten Sicherung und dem geprüften Paket fortsetzen?" : "Resume migration using the saved backup and verified package?");
    if (!confirm(message)) return;
    setButtonsDisabled(["migrateBtn", "migrationResume", "migrationRestore"], true);
    setSpinner("migrationSpinner", true);
    $("migrationProgress").value = 0;
    const data = await api("/api/migration/recovery", {method: "POST", body: {
      session_id: sessionId, backup_dir: backupDir, base_url: effectiveDeviceBaseUrl(), port, baud: Number($("baudSelect").value), action
    }});
    watchJobToTarget(data.job_id, "migrationStatus", text("migrationTitle"), "migrationInlineStatus", ["migrateBtn", "migrationResume", "migrationRestore"]);
  } catch (err) {
    appendStatus("migrationStatus", text("migrationTitle"), String(err));
    setSpinner("migrationSpinner", false);
    setButtonsDisabled(["migrateBtn", "migrationResume", "migrationRestore"], false);
  }
}

function sanitizeSerialLine(line) {
  return String(line || "")
    .replace(/\u0000/g, "")
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/[ \t]+$/g, "")
    .replace(/\uFFFD+$/g, "")
    .replace(/\x1b\[[0-9;]*m/g, "");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderInnuLogLine(line) {
  const clean = sanitizeSerialLine(line);
  const timedMatch = clean.match(/^\[([^\]]+)\]\s+\[(E|I|V|W)\]\[([A-Z0-9]{3})\](.*)$/);
  if (timedMatch) {
    const levelMap = {
      E: "innulog-error",
      I: "innulog-info",
      V: "innulog-verbose",
      W: "innulog-warn"
    };
    const timestamp = timedMatch[1];
    const level = timedMatch[2];
    const tag = timedMatch[3];
    const rest = timedMatch[4] || "";
    return `<span class="innulog-line ${levelMap[level] || ""}"><span class="innulog-time">[${escapeHtml(timestamp)}]</span> [${level}]<span class="innulog-tag">[${escapeHtml(tag)}]</span>${escapeHtml(rest)}</span>`;
  }
  const match = clean.match(/^\[(E|I|V|W)\]\[([A-Z0-9]{3})\](.*)$/);
  if (!match) {
    return `<span class="innulog-line">${escapeHtml(clean)}</span>`;
  }
  const levelMap = {
    E: "innulog-error",
    I: "innulog-info",
    V: "innulog-verbose",
    W: "innulog-warn"
  };
  const level = match[1];
  const tag = match[2];
  const rest = match[3] || "";
  return `<span class="innulog-line ${levelMap[level] || ""}">[${level}]<span class="innulog-tag">[${escapeHtml(tag)}]</span>${escapeHtml(rest)}</span>`;
}

function renderSerial(serial) {
  updateSerialButtonState(serial);
  const lines = serial.lines || [];
  $("serialLog").innerHTML = lines.map(renderInnuLogLine).join("");
  scrollSerialLogToEnd();
}
async function pollSerial() { renderSerial(await api("/api/serial")); }
async function startSerial() {
  if (!requireSerialPortForAction($("serialPortSelect").value, null, "serialLog", text("serialTitle"), { allowRunningMonitor: true })) {
    return;
  }
  const snapshot = await api("/api/serial/start", { method: "POST", body: { port: $("serialPortSelect").value, baud: Number($("serialBaudSelect").value) } });
  renderSerial(snapshot);
}
async function stopSerial() {
  const snapshot = await api("/api/serial/stop", { method: "POST", body: {} });
  renderSerial(snapshot);
}
async function clearSerialLog() {
  const snapshot = await api("/api/serial/clear", { method: "POST", body: {} });
  renderSerial(snapshot);
}

function toggleSerialAutoscroll() {
  serialAutoscroll = !serialAutoscroll;
  updateSerialAutoscrollButton();
  if (serialAutoscroll) {
    scrollOutputToEnd("serialLog");
  }
}

function appendLocalSerialLine(message) {
  const log = $("serialLog");
  log.insertAdjacentHTML("beforeend", `<span class="innulog-line">${escapeHtml(message)}</span>`);
  scrollSerialLogToEnd();
}
async function rebootSerialDevice() {
  const serialPort = $("serialPortSelect").value || "";
  if (!deviceIsOnline() && !serialPort) {
    appendLocalSerialLine(`[${new Date().toISOString().replace("T", " ").replace("Z", "")}] Error: Device is not online and no serial port is selected`);
    return;
  }
  appendLocalSerialLine(`[${new Date().toISOString().replace("T", " ").replace("Z", "")}] Reboot device`);
  const result = await api("/api/device/reboot", {
    method: "POST",
    body: {
      base_url: $("deviceUrl").value,
      serial_port: serialPort,
      serial_baud: Number($("serialBaudSelect").value || 115200)
    }
  });
  if (result.transport === "http") {
    appendLocalSerialLine(`[${new Date().toISOString().replace("T", " ").replace("Z", "")}] Reboot via API`);
  } else if (result.transport === "serial") {
    appendLocalSerialLine(`[${new Date().toISOString().replace("T", " ").replace("Z", "")}] API reboot unavailable, fallback to serial`);
  }
}
async function copySerialLog() {
  const content = Array.from($("serialLog").querySelectorAll(".innulog-line"))
    .map(node => node.textContent || "")
    .join("\n");
  if (!content.trim()) return;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(content);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = content;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      textarea.style.pointerEvents = "none";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      if (!document.execCommand("copy")) { textarea.remove(); throw new Error(currentLang === "de" ? "Kopieren fehlgeschlagen." : "Copy failed."); }
      document.body.removeChild(textarea);
    }
    appendLocalSerialLine(currentLang === "de" ? "Log in Zwischenablage kopiert" : "Log copied to clipboard");
  } catch (err) {
    appendLocalSerialLine(`${currentLang === "de" ? "Copy fehlgeschlagen" : "Copy failed"}: ${String(err)}`);
  }
}

async function copyPlainTextToClipboard(content) {
  if (!String(content || "").trim()) return;
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(content);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = content;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  if (!document.execCommand("copy")) { textarea.remove(); throw new Error(currentLang === "de" ? "Kopieren fehlgeschlagen." : "Copy failed."); }
  document.body.removeChild(textarea);
}

function clearOutputLog(id) {
  const node = $(id);
  if (node) node.textContent = "";
}

async function copyOutputLog(id) {
  const node = $(id);
  const content = String(node?.textContent || "");
  if (!content.trim()) return;
  try {
    await copyPlainTextToClipboard(content);
  } catch (err) {
    console.error(err);
  }
}

function updateSerialButtonState(serial) {
  const startBtn = $("serialStartBtn");
  if (!startBtn) return;
  const running = !!serial?.running;
  startBtn.classList.remove("success", "primary");
  startBtn.classList.add(running ? "success" : "primary");
}

function serialLogConflictsWithPort(port) {
  const startBtn = $("serialStartBtn");
  const running = !!(startBtn && startBtn.classList.contains("success"));
  return running && !!port && $("serialPortSelect").value === port;
}

async function watchJobToTarget(jobId, targetId, titleOverride = null, inlineStatusId = null, buttonsToEnable = [], progressConfig = null) {
  const firmwareJob = inlineStatusId === "flashInlineStatus";
  const selection = firmwareJob ? maintenanceSelectionKey() : null;
  if (firmwareJob) {
    firmwareStatusJobs.set(jobId, selection);
    renderDeviceStatusBadge();
  }
  return await new Promise((resolve, reject) => {
    const tick = async () => {
      try {
        const job = await api(`/api/jobs/${jobId}`);
      const payload = {
        title: titleOverride || job.title,
        status: job.status,
        created_at: job.created_at,
        started_at: job.started_at,
        finished_at: job.finished_at,
        error: job.error,
        result: job.result,
        logs: job.logs
      };
      if (targetId === "firmwareStatus" && !progressConfig) {
        setProgressState(
          "firmwareProgressPanel",
          "firmwareProgressBar",
          "firmwareProgressText",
          job.progress || 0,
          true,
          job.current_file || ""
        );
      }
      if (progressConfig) {
        setProgressState(
          progressConfig.panelId,
          progressConfig.barId,
          progressConfig.textId,
          job.progress || 0,
          true,
          job.current_file || "",
          progressConfig.fileId,
          progressConfig.titleId
        );
      }
        if (inlineStatusId) {
          if (inlineStatusId === "migrationInlineStatus") $("migrationProgress").value = job.progress || 0;
          const runningTitle = titleOverride || job.title;
          if (job.status === "running" || job.status === "queued") {
            if (inlineStatusId === "webfilesInlineStatus") {
              const detail = runningTitle === text("installLanguageBtn")
                ? (job.current_file ? `Installing ${job.current_file} ...` : "Installing language. Please wait ...")
                : (job.current_file ? `Uploading ${job.current_file} ...` : "Updating web files. Please wait ...");
              setInlineStatus(inlineStatusId, detail);
            } else {
              if (inlineStatusId === "flashInlineStatus") {
                setInlineStatus(inlineStatusId, "Firmware Flash in progress. Please wait ...");
              } else if (inlineStatusId === "migrationInlineStatus") {
                setInlineStatus(inlineStatusId, I18N[currentLang][job.current_file] || (currentLang === "de" ? "Migration wird vorbereitet …" : "Preparing migration …"));
              } else {
                const detail = job.current_file ? ` ${job.current_file}` : "";
                setInlineStatus(inlineStatusId, `${runningTitle}...${detail}`);
              }
            }
              } else if (job.status === "done") {
                if (inlineStatusId === "webfilesInlineStatus") {
                  setInlineStatus(inlineStatusId, runningTitle === text("installLanguageBtn") ? "Language installed and activated." : "Web files update completed.");
                } else if (inlineStatusId === "backupInlineStatus") {
                  setInlineStatus(
                    inlineStatusId,
                    runningTitle === text("restoreTitle")
                      ? (currentLang === "de" ? "Restore abgeschlossen." : "Restore completed.")
                      : (currentLang === "de" ? "Backup abgeschlossen." : "Backup completed.")
                  );
                } else if (inlineStatusId === "restoreInlineStatus") {
                  setInlineStatus(inlineStatusId, currentLang === "de" ? "Restore completed." : "Restore completed.");
                } else if (inlineStatusId === "firmwareBackupInlineStatus") {
                  setInlineStatus(inlineStatusId, currentLang === "de" ? "Firmware backup completed." : "Firmware backup completed.");
                } else if (inlineStatusId === "migrationInlineStatus") {
                  setInlineStatus(inlineStatusId, job.result?.restored
                    ? (currentLang === "de" ? "Flash-Sicherung geprüft und wiederhergestellt." : "Flash backup verified and restored.")
                    : (currentLang === "de" ? "Migration abgeschlossen" : "Migration completed"));
                } else {
                  setInlineStatus(inlineStatusId, `${runningTitle} completed.`);
                }
                if (inlineStatusId === "flashInlineStatus") setSpinner("flashSpinner", false);
                if (inlineStatusId === "webfilesInlineStatus") setSpinner("webfilesSpinner", false);
                if (inlineStatusId === "backupInlineStatus") setSpinner("backupSpinner", false);
                if (inlineStatusId === "restoreInlineStatus") setSpinner("restoreSpinner", false);
                if (inlineStatusId === "firmwareBackupInlineStatus") setSpinner("firmwareBackupSpinner", false);
                if (inlineStatusId === "migrationInlineStatus") setSpinner("migrationSpinner", false);
                if (buttonsToEnable.length) setButtonsDisabled(buttonsToEnable, false);
                if (inlineStatusId === "migrationInlineStatus") {
                  scheduleRefreshAfterFirmwareUpdate(3200);
                }
              } else if (job.status === "failed") {
              if (inlineStatusId === "webfilesInlineStatus") {
                setInlineStatus(inlineStatusId, `${runningTitle === text("installLanguageBtn") ? "Language install failed" : "Web files update failed"}: ${job.error || "unknown error"}`);
              } else {
                setInlineStatus(inlineStatusId, `${runningTitle} failed: ${job.error || "unknown error"}`);
              }
              if (inlineStatusId === "flashInlineStatus") setSpinner("flashSpinner", false);
              if (inlineStatusId === "webfilesInlineStatus") setSpinner("webfilesSpinner", false);
              if (inlineStatusId === "backupInlineStatus") setSpinner("backupSpinner", false);
              if (inlineStatusId === "restoreInlineStatus") setSpinner("restoreSpinner", false);
              if (inlineStatusId === "firmwareBackupInlineStatus") setSpinner("firmwareBackupSpinner", false);
              if (inlineStatusId === "migrationInlineStatus") setSpinner("migrationSpinner", false);
              if (buttonsToEnable.length) setButtonsDisabled(buttonsToEnable, false);
            }
        }
      setStatus(targetId, "");
      appendStatus(targetId, titleOverride || job.title, payload);
      if (job.status === "running" || job.status === "queued") {
        setTimeout(tick, 1200);
      } else if (targetId === "firmwareStatus" && !progressConfig) {
        setProgressState(
          "firmwareProgressPanel",
          "firmwareProgressBar",
          "firmwareProgressText",
          job.progress || 100,
          true,
          job.current_file || ""
        );
      } else if (progressConfig) {
        setProgressState(
          progressConfig.panelId,
          progressConfig.barId,
          progressConfig.textId,
          job.progress || 100,
          true,
          job.current_file || "",
          progressConfig.fileId,
          progressConfig.titleId
        );
      }
      if (job.status !== "running" && job.status !== "queued") {
        if (inlineStatusId === "migrationInlineStatus") refreshMigrationSessions();
        resolve(job);
      }
      } catch (err) {
        setStatus(targetId, String(err));
        if (buttonsToEnable.length) setButtonsDisabled(buttonsToEnable, false);
        reject(err);
      }
    };
    tick();
  }).finally(() => {
    if (!firmwareJob) return;
    firmwareStatusJobs.delete(jobId);
    if (selection === maintenanceSelectionKey() && !firmwareInstallationActive()) {
      displayedActiveProcess = {};
      updateDeviceConnectionState("checking");
      scheduleRefreshAfterFirmwareUpdate(2200);
    } else {
      renderDeviceStatusBadge();
    }
  });
}

let maintenanceAppDirty = false;
let maintenanceVersion = {selection: "", firmware: ""};
let maintenanceActive = null;
let maintenanceExitBlocked = false;
let maintenanceRefreshTimer = null;
let maintenanceNeedsDetection = false;
let maintenanceBusy = false;
let maintenanceStatusPending = false;
let maintenanceSelection = "";

function maintenanceSelectionKey() {
  return `${$("deviceUrl").value}|${$("portSelect").value}`;
}

function maintenanceUnsupported() {
  if (managementServiceActive() || maintenanceVersion.selection !== maintenanceSelectionKey()) return false;
  const version = parseDeviceFirmwareVersion(maintenanceVersion.firmware);
  return !!version && compareVersionTuple(version, [1, 67, 0]) < 0;
}

function renderMaintenanceButton() {
  const unsupported = maintenanceUnsupported();
  const service = managementServiceActive();
  $("maintenanceUnavailable").textContent = currentLang === "de"
    ? "Der Wartungsmodus steht mit dem ServiceApp-Partitionslayout ab 1.67 zur Verfügung. Ältere Versionen benötigen eine Migration."
    : "Maintenance mode is available with the ServiceApp partition layout from 1.67. Older versions require migration.";
  $("maintenanceUnavailable").classList.toggle("hidden-panel", !unsupported);
  $("maintenanceStatus").classList.toggle("hidden-panel", unsupported);
  $("maintenanceRepair").textContent = currentLang === "de" ? "Hauptfirmware reparieren" : "Repair main firmware";
  $("maintenanceRepair").classList.toggle("hidden-panel", !service || !maintenanceAppDirty);
  $("maintenanceRepair").disabled = maintenanceBusy || maintenanceStatusPending || maintenanceNeedsDetection;
  $("maintenanceResetBrew").textContent = text("maintenanceResetBrew");
  $("maintenanceResetBrew").disabled = !service || maintenanceBusy || maintenanceStatusPending;
  for (const id of ["eraseFlashSelect", "littlefsSelect"]) {
    if (service) $(id).checked = false;
    $(id).disabled = service || maintenanceBusy;
  }
  if ($("flashBackupPanel")?.classList) updateFlashBackupWarning();
  const maintenanceLabel = text(maintenanceActive ? "maintenanceStop" : "maintenanceStart");
  $("maintenanceToggleLabel").textContent = maintenanceLabel;
  $("maintenanceToggle").title = maintenanceLabel;
  $("maintenanceToggle").setAttribute("aria-label", maintenanceLabel);
  $("maintenanceToggle").classList.toggle("success", !service);
  // No main reply is expected in recovery. The USB backend verifies App1 before selecting it.
  $("maintenanceToggle").disabled = unsupported || !$("portSelect").value || maintenanceBusy || maintenanceStatusPending || maintenanceNeedsDetection || (service && maintenanceExitBlocked);
}

async function refreshMaintenance() {
  clearTimeout(maintenanceRefreshTimer);
  if (maintenanceUnsupported()) { renderMaintenanceButton(); return; }
  if (maintenanceBusy || maintenanceStatusPending) {
    maintenanceRefreshTimer = setTimeout(refreshMaintenance, 2000);
    return;
  }
  maintenanceStatusPending = true;
  renderMaintenanceButton();
  const selection = maintenanceSelectionKey();
  if (selection !== maintenanceSelection) {
    maintenanceActive = null;
    maintenanceNeedsDetection = false;
    maintenanceSelection = selection;
    renderMaintenanceButton();
  }
  try {
    const state = await api("/api/maintenance/status", {method: "POST", body: {
      base_url: $("deviceUrl").value, port: $("portSelect").value
    }});
    if (selection === maintenanceSelectionKey()) {
      if (state.main?.firmware) maintenanceVersion = {selection, firmware: state.main.firmware};
      maintenanceActive = typeof state.active === "boolean" ? state.active : null;
      if (maintenanceActive !== null) maintenanceNeedsDetection = false;
      showMaintenanceState(state);
    }
  } catch (_) {
    maintenanceActive = null;
    showMaintenanceState({active: null, reason: "state_unknown"});
  } finally {
    maintenanceStatusPending = false;
    renderMaintenanceButton();
  }
}

function showMaintenanceState(state) {
  clearTimeout(maintenanceRefreshTimer);
  maintenanceAppDirty = state.active === true && (state.service?.app_dirty === true || state.reason === "app_update_incomplete");
  maintenanceExitBlocked = state.active === true && (maintenanceAppDirty || state.service?.fs_dirty === true || state.service?.can_boot_main === false || !!state.reason);
  if (state.active === true) {
    const reasonCode = state.reason || state.service?.reason;
    const reason = reasonCode ? (I18N[currentLang][`maintenanceReason_${reasonCode}`] || reasonCode) : "";
    const blocked = currentLang === "de" ? "Beenden derzeit nicht möglich" : "Exit currently unavailable";
    setInlineStatus("maintenanceStatus", text("maintenanceActive") + (maintenanceExitBlocked ? ` · ${blocked}${reason ? `: ${reason}` : ""}` : ""));
    if (maintenanceAppDirty) {
      setInlineStatus("maintenanceStatus", currentLang === "de"
        ? "Der Brautomat kann noch nicht starten: Die Hauptfirmware muss repariert werden. Wähle oben die gewünschte Firmwareversion und klicke auf „Hauptfirmware reparieren“. Deine Einstellungen bleiben erhalten. Für die Übertragung muss der Brautomat über WLAN erreichbar sein."
        : "The Brautomat cannot start yet: The main firmware needs repair. Select the desired firmware version above and click Repair main firmware. Your settings are preserved. The Brautomat must be reachable over WiFi for the transfer.");
    }
    if (state.active === true) {
      maintenanceRefreshTimer = setTimeout(refreshMaintenance, 5000);
    }
    return;
  }
  if (state.active == null && maintenanceNeedsDetection && $("portSelect").value) {
    maintenanceRefreshTimer = setTimeout(refreshMaintenance, 2000);
  }
  const key = state.reason ? `maintenanceReason_${state.reason}` :
    (state.active === true ? "maintenanceActive" : state.active === false ? "maintenanceEnded" : "maintenanceReason_state_unknown");
  setInlineStatus("maintenanceStatus", I18N[currentLang][key] || `${text("maintenanceError")}: ${state.reason}`);
}

async function repairMaintenanceFirmware() {
  if (!managementServiceActive() || !maintenanceAppDirty || maintenanceBusy || maintenanceStatusPending) return;
  const target = $("packageDir").value || $("packageVersion").value || $("packageSource").value;
  const prompt = currentLang === "de"
    ? `Hauptfirmware aus dem ausgewählten Paket (${target}) erneut übertragen und prüfen? Nach erfolgreicher Prüfung wird der Brautomat wieder gestartet. Deine Einstellungen bleiben erhalten.`
    : `Upload and verify the main firmware from the selected package (${target})? After successful verification, the Brautomat will restart. Your settings are preserved.`;
  if (!window.confirm(prompt)) return;
  maintenanceBusy = true;
  renderMaintenanceButton();
  let repaired = false;
  try { repaired = await startFlash(); }
  finally {
    maintenanceBusy = false;
    await refreshMaintenance();
    renderMaintenanceButton();
  }
  if (repaired && maintenanceActive === true && !maintenanceExitBlocked) await toggleMaintenance();
}

async function resetMaintenanceBrewState() {
  if (!managementServiceActive() || maintenanceBusy) return;
  if (!window.confirm(text("maintenanceResetConfirm"))) return;
  maintenanceBusy = true;
  renderMaintenanceButton();
  try {
    writeStartupTrace("maintenance brew-state reset requested", {force: true});
    const result = await api("/api/maintenance/brew-state/reset", {method: "POST", body: {
      base_url: managementDeviceUrl(), port: selectedConnectionPort
    }});
    const messages = currentLang === "de" ? {
      409: "Reset derzeit gesperrt: Gerät beschäftigt, Neustart geplant oder Gerätezustand unzulässig.",
      500: "Braustatus nicht vollständig zurückgesetzt. Auftrag erneut ausführen."
    } : {
      409: "Reset unavailable: device busy, reboot pending or invalid device state.",
      500: "Brewing state was not fully reset. Repeat the request."
    };
    writeStartupTrace(`maintenance brew-state reset HTTP ${result.status}`, {force: true});
    setInlineStatus("maintenanceStatus", result.ok ? text("maintenanceResetDone") : (messages[result.status] || `HTTP ${result.status}`));
  } catch (error) {
    setInlineStatus("maintenanceStatus", `${text("maintenanceReason_state_unknown")}: ${String(error)}`);
    writeStartupTrace(`maintenance brew-state reset error: ${String(error)}`, {force: true});
  } finally {
    maintenanceBusy = false;
    renderMaintenanceButton();
    maintenanceRefreshTimer = setTimeout(refreshMaintenance, 2000);
  }
}

async function toggleMaintenance() {
  if (maintenanceUnsupported()) return;
  if (maintenanceBusy || maintenanceStatusPending || maintenanceNeedsDetection) return;
  if (maintenanceSelection !== maintenanceSelectionKey()) {
    maintenanceActive = null;
    await refreshMaintenance();
  }
  if (!requireSerialPortForAction($("portSelect").value, "maintenanceStatus", "firmwareStatus", text("maintenanceStart"), {allowRunningMonitor: true})) return;
  maintenanceBusy = true;
  renderMaintenanceButton();
  setSpinner("maintenanceSpinner", true);
  setInlineStatus("maintenanceStatus", text("maintenanceChecking"));
  const action = maintenanceActive ? "stop" : "start";
  const startedAt = performance.now();
  let loggedLines = 0;
  let lastStep = "";
  const trace = message => writeStartupTrace(`maintenance ${action} [+${Math.round(performance.now() - startedAt)} ms] ${message}`, {force: true});
  trace(`port=${$("portSelect").value} flash_baud=${$("baudSelect").value} serial_baud=115200`);
  try {
    const result = await api("/api/maintenance", {method: "POST", body: {
      base_url: $("deviceUrl").value, port: $("portSelect").value,
      baud: Number($("baudSelect").value), action
    }});
    trace(`job=${result.job_id}`);
    while (true) {
      const job = await api(`/api/jobs/${result.job_id}`);
      const logs = job.logs || [];
      for (const line of logs.slice(loggedLines)) trace(line);
      loggedLines = logs.length;
      if (job.current_file && job.current_file !== lastStep) {
        lastStep = job.current_file;
        trace(`step=${lastStep}`);
      }
      if (job.status === "failed") throw new Error(job.error);
      if (job.status === "done") {
        trace(`done: ${JSON.stringify(job.result)}`);
        maintenanceActive = typeof job.result.active === "boolean" ? job.result.active : null;
        maintenanceNeedsDetection = maintenanceActive === null;
        showMaintenanceState(job.result);
        break;
      }
      if (job.current_file) setInlineStatus("maintenanceStatus", text(job.current_file));
      await new Promise(resolve => setTimeout(resolve, 1200));
    }
  } catch (error) {
    trace(`error: ${String(error)}`);
    maintenanceActive = null;
    maintenanceNeedsDetection = true;
    showMaintenanceState({active: null, reason: "state_unknown"});
    setInlineStatus("maintenanceStatus", `${text("maintenanceReason_state_unknown")}: ${String(error)}`);
  } finally {
    maintenanceBusy = false;
    renderMaintenanceButton();
    setSpinner("maintenanceSpinner", false);
  }
}

function placeFirmwareSelection(name) {
  const migration = name === "migration";
  const selectionChanged = migrationPackageSelection !== migration;
  migrationPackageSelection = migration;
  const destination = $(migration ? "migrationFirmwareSelection" : "firmwareSelectionHome");
  const controls = $("sharedFirmwareSelection");
  if (destination && controls && controls.parentElement !== destination) destination.appendChild(controls);
  $("firmwareOnlyOptions").classList.toggle("hidden-panel", migration);
  if (selectionChanged) loadPackages().catch(console.error);
}

function activateTab(name) {
  if (name !== "start" && typeof startState !== "undefined" && startState?.busy) return;
  if (name === "designer") openDesigner().catch(console.error);
  if (name !== "management" && typeof explorerCanLeave === "function" && !explorerCanLeave()) return;
  if (typeof workspaceTabActivated === "function") workspaceTabActivated(name);
  if (flashConnectionReturn && workspaceView !== "connection") {
    flashConnectionReturn = null;
    updateFlashBackupWarning();
  }
  placeFirmwareSelection(name);
  if (name === "testrunner" && hideTestRunnerViaQuery()) {
    return;
  }
  document.querySelectorAll(".tab").forEach(btn => btn.classList.toggle("active", btn.dataset.tab === name));
  document.querySelectorAll(".tab-panel").forEach(panel => panel.classList.toggle("active", panel.dataset.panel === name));
  if (name === "telegraf") {
    // Sofort aktualisieren, damit der Reiter beim Öffnen den aktuellen
    // Laufzustand und die Ausgabe zeigt, statt bis zum nächsten Poll zu warten.
    pollTelegraf().catch(console.error);
  }
  if (name === "firmware") {
    refreshMaintenance();
    checkExpertConnectionOnEntry();
    writeStartupTrace("activateTab firmware");
  }
  if (name === "management") {
    loadExplorer({automatic:true}).catch(console.error);
  }
  if (name === "backup") {
    loadBackups().catch(console.error);
  }
  if (name === "telegraf") {
    pollTelegraf().catch(console.error);
  }
  if (name === "testrunner") {
    if (!testRunnerCatalog) {
      loadTestRunnerCatalog().catch(console.error);
    } else if (testRunnerCatalog.enabled) {
      loadTestRunnerStatus().catch(console.error);
    } else {
      loadPublicTestResults().catch(console.error);
    }
  }
}

function attachEvents() {
  if (typeof ServiceToolTheme !== "undefined") {
    ServiceToolTheme.bind(value => saveConfig({ appearance: value }));
  }
  for (const id of ["wifiSettingsForm", "telegrafSettingsForm"]) {
    $(id)?.addEventListener("submit", event => event.preventDefault());
  }
  initExplorer();
  $("language").value = currentLang;
  $("language").addEventListener("change", async () => {
    currentLang = $("language").value;
    await saveConfig({ language: currentLang });
    applyLanguage();
  });
  $("debugOutput").addEventListener("change", async () => {
    await saveConfig({ debug_output: $("debugOutput").checked });
    applyDebugPanels();
  });
  $("deviceUrl").addEventListener("change", async () => {
    lastDeviceStatus = {};
    updateDeviceConnectionState("");
    if (!temporarySerialConnection) {
      await saveConfig({ device_url: $("deviceUrl").value.trim() || "http://brautomat.local" });
    }
  });
  $("checkDevice").addEventListener("click", checkDevice);
  $("openDeviceUrl").addEventListener("click", openDeviceUrl);
  $("checkServiceToolUpdate").addEventListener("click", () => checkServiceToolUpdate(true));
  $("openGuide").addEventListener("click", () => openGuideBook());
  $("closeGuide").addEventListener("click", closeGuideBook);
  $("closeServiceToolUpdate")?.addEventListener("click", closeServiceToolUpdateModal);
  $("downloadServiceToolUpdate")?.addEventListener("click", downloadServiceToolUpdate);
  $("closeFirmwareUpdate")?.addEventListener("click", closeFirmwareUpdateModal);
  $("startFirmwareWebUpdate")?.addEventListener("click", startFirmwareWebUpdate);
  $("closeInventoryDetail")?.addEventListener("click", () => {
    inventoryDetailState = null;
    $("inventoryDetailModal")?.classList.add("hidden-panel");
  });
  $("guideModal").addEventListener("click", event => {
    if (event.target === $("guideModal")) closeGuideBook();
  });
  $("serviceToolUpdateModal")?.addEventListener("click", event => {
    if (event.target === $("serviceToolUpdateModal")) closeServiceToolUpdateModal();
  });
  $("firmwareUpdateModal")?.addEventListener("click", event => {
    if (event.target === $("firmwareUpdateModal")) closeFirmwareUpdateModal();
  });
  $("inventoryDetailModal")?.addEventListener("click", event => {
    if (event.target === $("inventoryDetailModal")) {
      inventoryDetailState = null;
      $("inventoryDetailModal").classList.add("hidden-panel");
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (inventoryConflictResolver && !$("inventoryConflictModal")?.classList.contains("hidden-panel")) {
      inventoryConflictResolver("abort");
      return;
    }
    ["inventoryDetailModal", "inventoryConflictModal", "guideModal", "serviceToolUpdateModal", "firmwareUpdateModal"].forEach(id => {
      const modal = $(id);
      if (modal && !modal.classList.contains("hidden-panel")) {
        if (id === "guideModal") { closeGuideBook(); return; }
        if (id === "inventoryDetailModal") inventoryDetailState = null;
        modal.classList.add("hidden-panel");
      }
    });
  });
  $("backupBtn").addEventListener("click", createBackup);
  $("backupRenameBtn").addEventListener("click", renameBackup);
  $("backupInfoBtn").addEventListener("click", () => openBackupDetail());
  $("backupDeleteBtn").addEventListener("click", deleteBackup);
  $("restoreFilePickBtn").addEventListener("click", chooseRestoreFile);
  $("restoreFile").addEventListener("change", () => {
    if ($("restoreFile").files.length) {
      setSelectedBackup("");
      $("restoreFilename").value = $("restoreFile").files[0].name;
      setInlineStatus("backupInlineStatus", $("restoreFile").files[0].name);
    }
  });
  $("restoreBtn").addEventListener("click", runRestore);
  $("wifiResetBtn").addEventListener("click", resetWifi);
  $("wifiScanBtn").addEventListener("click", () => scanWifi(true, true));
  $("wifiPasswordReveal").addEventListener("click", () => {
    const input = $("wifiPassword");
    input.type = input.type === "password" ? "text" : "password";
    updateWifiPasswordVisibility();
  });
  $("wifiSaveBtn").addEventListener("click", saveWifi);
  $("wifiNetworks").addEventListener("change", () => {
    $("wifiSsid").value = $("wifiNetworks").value;
  });
  $("maintenanceRepair").addEventListener("click", repairMaintenanceFirmware);
  $("maintenanceToggle").addEventListener("click", toggleMaintenance);
  $("maintenanceResetBrew").addEventListener("click", resetMaintenanceBrewState);
  renderMaintenanceButton();
  refreshMaintenance();
  $("refreshPorts").addEventListener("click", loadPorts);
  $("choosePackageDir").addEventListener("click", choosePackageDirectory);
  $("chooseInventoryRoot")?.addEventListener("click", chooseInventoryRoot);
  $("packageSource").addEventListener("change", async () => {
    const source = $("packageSource").value;
    if (source === "open") {
      $("eraseFlashSelect").checked = false;
      $("littlefsSelect").checked = false;
    }
    packageSelectionReady = false;
    $("packageDir").value = "";
    syncFirmwareActions();
    await saveConfig({ package_source: source, package_ref: source === "special" ? appConfig.package_ref : "" });
    if (source === "open") {
      syncFirmwareActions();
      setProgressState("firmwareProgressPanel", "firmwareProgressBar", "firmwareProgressText", 0, false);
      await loadRepoLanguages();
      return;
    }
    await loadPackages();
    await loadRepoLanguages();
    await saveConfig({ package_dir: $("packageDir").value });
    setProgressState("firmwareProgressPanel", "firmwareProgressBar", "firmwareProgressText", 0, false);
  });
  $("packageVersion").addEventListener("change", async () => {
    const selectedRef = selectedPackageRef();
    const selectedOption = $("packageVersion").selectedOptions[0];
    const baseUrl = selectedOption?.dataset?.baseUrl || "";
    appConfig.package_ref = selectedRef;
    $("packageDir").value = baseUrl;
    packageSelectionReady = !!baseUrl;
    syncFirmwareActions();
    await saveConfig({ package_ref: selectedRef, package_dir: baseUrl });
    await loadRepoLanguages();
  });
  $("packageDir").addEventListener("change", async () => {
    const value = $("packageDir").value.trim();
    if ($("packageSource").value === "open") {
      await saveConfig({ open_package_dir: value });
    } else {
      await saveConfig({ package_dir: value });
    }
  });
  $("baudSelect").addEventListener("change", async () => {
    await saveConfig({ baud_rate: Number($("baudSelect").value) });
  });
  $("eraseFlashSelect").addEventListener("change", updateFlashBackupWarning);
  $("littlefsSelect").addEventListener("change", updateFlashBackupWarning);
  $("serialBaudSelect").addEventListener("change", async () => {
    await saveConfig({ serial_baud_rate: Number($("serialBaudSelect").value) });
  });
  $("portSelect").addEventListener("change", () => selectDeviceSerialPort($("portSelect").value));
  $("serialPortSelect").addEventListener("change", async () => {
    if (!activeConnectionProfile()) await applySelectedSerialPort($("serialPortSelect").value);
  });
  $("backupFirmwareBtn").addEventListener("click", backupCurrentFirmware);
  $("updateWebfilesBtn").addEventListener("click", updateWebfiles);
  $("checkFirmwareUpdateBtn").addEventListener("click", () => checkFirmwareUpdate(true));
  $("firmwareUpdateConnection").addEventListener("click", () => selectWorkspaceView("connection"));
  $("flashUsbConnection").addEventListener("click", () => showFlashConnection(false));
  $("flashBackupConnection").addEventListener("click", () => showFlashConnection(true));
  $("flashBackToPackage").addEventListener("click", returnToFlashPackage);
  $("flashBackupBtn").addEventListener("click", backupBeforeFlash);
  $("firmwareUpdateMigration").addEventListener("click", () => {
    closeFirmwareUpdateModal();
    selectWorkspaceView("start");
    if (workspaceView === "start") openStartAssistant(firmwareUpdateState?.decision === "usb_required" ? "update" : "migration");
  });
  $("installLanguageBtn").addEventListener("click", installLanguage);
  $("flashBtn").addEventListener("click", startFlash);
  $("migrateBtn").addEventListener("click", startMigration);
  $("migrationDiscard").addEventListener("click", discardMigrationSession);
  $("migrationRefresh").addEventListener("click", refreshMigrationSessions);
  $("migrationResume").addEventListener("click", () => recoverMigration("resume"));
  $("migrationRestore").addEventListener("click", () => recoverMigration("restore"));
  refreshMigrationSessions();
  $("serialStartBtn").addEventListener("click", startSerial);
  $("serialStopBtn").addEventListener("click", stopSerial);
  $("serialClearBtn").addEventListener("click", clearSerialLog);
  $("serialAutoscrollBtn").addEventListener("click", toggleSerialAutoscroll);
  $("serialRebootBtn").addEventListener("click", rebootSerialDevice);
  $("serialCopyBtn").addEventListener("click", copySerialLog);
  $("telegrafTestBtn").addEventListener("click", () => testTelegrafDevice().catch(err => telegrafLogMessage(String(err))));
  $("telegrafSaveBtn").addEventListener("click", () => saveTelegrafConfig().catch(err => telegrafLogMessage(String(err))));
  $("telegrafTemplatesPickBtn").addEventListener("click", () => pickTelegrafTemplatesDir().catch(err => telegrafLogMessage(String(err))));
  $("telegrafExportTemplatesBtn").addEventListener("click", () => exportTelegrafTemplates().catch(err => telegrafLogMessage(String(err))));
  $("telegrafDownloadBtn").addEventListener("click", () => downloadTelegraf().catch(err => setInlineStatus("telegrafDownloadStatus", String(err))));
  $("telegrafBinaryPickBtn").addEventListener("click", () => pickTelegrafBinary().catch(err => telegrafLogMessage(String(err))));
  $("telegrafBinary").addEventListener("change", () => refreshTelegrafBinaryPath());
  $("telegrafStartBtn").addEventListener("click", () => startTelegraf().catch(err => telegrafLogMessage(String(err))));
  $("telegrafStopBtn").addEventListener("click", () => stopTelegraf().catch(err => telegrafLogMessage(String(err))));
  $("telegrafClearBtn").addEventListener("click", () => clearTelegrafLog().catch(console.error));
  $("telegrafCopyBtn").addEventListener("click", () => copyOutputLog("telegrafLog").catch(console.error));
  [
    ["assistantStatusClearBtn", () => clearOutputLog("assistantStatus")],
    ["firmwareStatusClearBtn", () => clearOutputLog("firmwareStatus")],
    ["managementStatusClearBtn", () => clearOutputLog("managementStatus")],
    ["backupRestoreStatusClearBtn", () => clearOutputLog("backupRestoreStatus")],
    ["testRunnerStatusClearBtn", () => clearOutputLog("testRunnerStatus")],
    ["migrationStatusClearBtn", () => clearOutputLog("migrationStatus")],
    ["assistantStatusCopyBtn", () => copyOutputLog("assistantStatus")],
    ["firmwareStatusCopyBtn", () => copyOutputLog("firmwareStatus")],
    ["managementStatusCopyBtn", () => copyOutputLog("managementStatus")],
    ["backupRestoreStatusCopyBtn", () => copyOutputLog("backupRestoreStatus")],
    ["testRunnerStatusCopyBtn", () => copyOutputLog("testRunnerStatus")],
    ["migrationStatusCopyBtn", () => copyOutputLog("migrationStatus")]
  ].forEach(([id, handler]) => {
    const node = $(id);
    if (node) node.addEventListener("click", handler);
  });
  $("testRunnerSuite")?.addEventListener("change", () => {
    renderTestRunnerSuiteInfo($("testRunnerSuite")?.value || "");
  });
  $("testRunnerStartBtn").addEventListener("click", startTestRunner);
  $("testRunnerStopBtn").addEventListener("click", stopTestRunner);
  document.querySelectorAll(".tab").forEach(btn => btn.addEventListener("click", () => activateTab(btn.dataset.tab)));
  document.querySelectorAll("[data-management-tab]").forEach(btn => btn.addEventListener("click", () => activateManagementTab(btn.dataset.managementTab)));
  document.querySelectorAll("[data-telegraf-tab]").forEach(btn => btn.addEventListener("click", () => activateTelegrafTab(btn.dataset.telegrafTab)));
  Object.values(telegrafEnabledCheckboxByTab).forEach(id => {
    const checkbox = $(id);
    if (checkbox) checkbox.addEventListener("change", updateTelegrafTabIndicators);
  });

}

async function checkStartupDevice() {
  const selection = maintenanceSelectionKey();
  await checkDevice({ refreshPorts: false, serialTimeout: 5, globalSpinner: true });
  if (selection !== maintenanceSelectionKey() || firmwareInstallationActive()) return;
  const status = lastDeviceStatus;
  if (status?.mode === "service" || !["online", "serial"].includes(status?.state)) return;
  if (status.state === "serial" && !status.firmware) return;
  if (!$("wifiSpinner")?.classList.contains("hidden-spinner")) return;
  await scanWifi(true, false);
}

let expertConnectionChecked = false;
function checkExpertConnectionOnEntry() {
  if (expertConnectionChecked || !($("deviceUrl").value.trim() || serialDeviceAvailable())) return;
  expertConnectionChecked = true;
  checkStartupDevice().catch(console.error);
}

async function init() {
  writeStartupTrace("init start", { reset: true, force: true });
  try {
    if (hideTestRunnerViaQuery()) {
      $("tabTestRunner")?.classList.add("hidden-panel");
      $("testRunnerPanel")?.classList.add("hidden-panel");
    }
    initializeManagementSortHeaders();
    initializeBackupSortHeader();
    await loadOverview();
    if (typeof initializeWorkspace === "function") initializeWorkspace();
    if (typeof initializeStart === "function") initializeStart();
    if (typeof initializeDesigner === "function") initializeDesigner();
    writeStartupTrace("loadOverview done");
    applyLanguage();
    writeStartupTrace("applyLanguage done");
    applyDebugPanels();
    writeStartupTrace("applyDebugPanels done");
    attachEvents();
    writeStartupTrace("attachEvents done");
    await loadPorts();
    writeStartupTrace("initial loadPorts done");
    const showStart = appConfig.show_start !== false && typeof initializeStart === "function";
    const returnView = window.sessionStorage?.getItem("workspaceAfterProfileChange");
    window.sessionStorage?.removeItem("workspaceAfterProfileChange");
    if (returnView && typeof selectWorkspaceView === "function") selectWorkspaceView(returnView);
    else activateTab(showStart ? "start" : "firmware");
    if (workspaceView === "start") {
      checkDevice({refreshPorts:false, serialTimeout:5, silent:true, globalSpinner:false, checkUpdates:false}).catch(console.error);
    }
    setProgressState("firmwareProgressPanel", "firmwareProgressBar", "firmwareProgressText", 0, false);
    setProgressState("webfilesProgressPanel", "webfilesProgressBar", "webfilesProgressText", 0, false, "", "webfilesProgressFile", "webfilesProgressTitle");
    setInlineStatus("flashInlineStatus", "");
    setInlineStatus("wifiInlineStatus", "");
    setInlineStatus("webfilesInlineStatus", "");
    setInlineStatus("backupInlineStatus", "");
    setInlineStatus("restoreInlineStatus", "");
    setInlineStatus("firmwareBackupInlineStatus", "");
    setInlineStatus("migrationInlineStatus", "");
    setInlineStatus("testRunnerInlineStatus", "");
    Object.keys(MANAGEMENT_KINDS).forEach(kind => setInlineStatus(`${kind}InlineStatus`, ""));
    setSpinner("flashSpinner", false);
    setSpinner("wifiSpinner", false);
    setSpinner("webfilesSpinner", false);
    setSpinner("backupSpinner", false);
    setSpinner("restoreSpinner", false);
    setSpinner("firmwareBackupSpinner", false);
    setSpinner("migrationSpinner", false);
    setSpinner("testRunnerSpinner", false);
    setSpinner("telegrafDownloadSpinner", false);
    Object.keys(MANAGEMENT_KINDS).forEach(kind => setSpinner(`${kind}Spinner`, false));
    updateFlashBackupWarning();
    queueDeferredLoad("loadPackages", () => loadPackages().then(loadRepoLanguages), 0);
    queueDeferredLoad("loadRepoLanguages", () => loadRepoLanguages(), 100);
    queueDeferredLoad("loadBackups", () => loadBackups(), 200);
    if (!hideTestRunnerViaQuery()) {
      queueDeferredLoad("loadTestRunnerCatalog", () => loadTestRunnerCatalog(), 400);
    }
    queueDeferredLoad("checkServiceToolUpdate", () => checkServiceToolUpdate(false), 900);
    setInterval(() => pollSerial().catch(console.error), 1000);
    setInterval(() => pollTelegraf().catch(console.error), 1000);
    setInterval(() => pollActiveProcess().catch(console.error), 30000);
    writeStartupTrace("init done");
  } finally {
    if (appStartupPendingTasks === 0) {
      $("appLoadingOverlay")?.classList.add("hidden-panel");
    }
  }
}

init().catch(err => {
  console.error(err);
  updateDeviceConnectionState("offline");
  if (appStartupPendingTasks === 0) {
    $("appLoadingOverlay")?.classList.add("hidden-panel");
  }
});
