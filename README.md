# ![Brautomat32 ServiceTool](img/servicetool.svg)

[Download a release][releases] · [English guide](static/help/en.md) ·
[Deutsche Anleitung](static/help/de.md) · [Changelog](CHANGELOG.md)

Use **Brautomat32 ServiceTool** to set up your controller, turn a recipe
into a mash plan and check your measurements on brew day. The application
runs on Windows, Linux and macOS and opens in your browser. You can prepare
a batch without connecting a Brautomat32.

This guide covers **2.2.0 in development**. Check the [release notes][releases]
for the features in your download.

[releases]: https://github.com/InnuendoPi/ServiceTool/releases

## Get started

Download the ZIP for your operating system and extract the entire archive.

| Platform | Start the application |
| --- | --- |
| Windows | Run `Brautomat32ServiceTool.exe` from a writable folder. |
| Linux | Run the AppImage with the commands below. |
| macOS | Move `Brautomat32ServiceTool.app` to Applications and open it. |

On Linux, open a terminal in the extracted folder and run:

```bash
chmod +x Brautomat32ServiceTool.AppImage
./Brautomat32ServiceTool.AppImage
```

If the browser does not open, use the local address printed by ServiceTool,
normally `http://127.0.0.1:8765`.

**Setting up a controller?** Connect it by USB and choose **Assistants →
Set up Brautomat**. Select the intended port before continuing. Starting
from scratch erases the device's settings, Wi-Fi credentials and files.
Back up an existing installation first.

**Preparing a brew?** Open **Brew day → My batch**. Configure your recipe
sources and water profiles in **Settings**. You can also enter a batch
manually. Pin frequently used tools to **Quick access**.

## Brew day

![Batch data shared by the three brew day tools](img/brew-day.svg)

### My batch

Load a recipe from Kleiner Brauhelfer 2 (KBH2), Brewfather or a
MaischeMalzundMehr (MMuM) JSON file. You can also select a Brewfather batch
or start with a local plan from your inventory or drafts.

Check the water volumes, grain bill and planned knockout volume. Link an
existing mash plan or create one from the recipe. Once you apply the batch,
its name appears in the related tools. Edit shared recipe values in
**My batch**. Water treatment and batch monitoring also work independently.
Without an active batch, their inputs are temporary.

### Mash planner

Turn the recipe into the steps your Brautomat32 will run. Open the linked
plan or import a Brautomat JSON file directly. Arrange rests, boiling steps
and additions, then check temperatures, times and device commands.

Save drafts, compare versions and keep reusable steps in the **Dock**.
Only steps in the plan are sent to the controller. Check the selected
device and review the plan before uploading it.

### Water treatment

Select your source water and target profile. Configure the salts and acids
you have available, then calculate additions for the mash and sparge water.
Adjust the chart markers to see how the additions and other water values
change together. With sufficient grain data, the calculator estimates mash pH.

Apply the treatment to include it in the active batch's acid balance.
The estimate helps you plan. Use a measured pH for corrections on brew day.

### Batch monitoring

Record pH readings and confirmed acid additions. The chart and table show
how the pH changed. At pre-boil and end of boil, enter volume, temperature
and extract. ServiceTool uses the end-of-boil measurement for brewhouse
efficiency. Use the dilution and cooling calculator for water or ice additions.

For a linked Brewfather batch, compare the readings before confirming a
transfer. KBH2 access is read-only. ServiceTool displays the values for
manual entry.

### Brewing calculators

Choose a calculator from the grouped sidebar. The last one you used opens
next time. Tools include strike temperature, infusion, Earl’s decoction,
hydrometer correction, yeast requirements, carbonation and
equilibrium pressure.

See the calculation methods and sources in
[English][calc-en] or [German][calc-de].

[calc-en]: https://github.com/InnuendoPi/ServiceTool/blob/main/static/help/brautag-en.md
[calc-de]: https://github.com/InnuendoPi/ServiceTool/blob/main/static/help/brautag-de.md

## Device management

Choose the active device before uploading files, restoring a backup or
installing firmware. Up to 20 device profiles can store a name, port and URL.
Finish any active brewing or fermentation process before maintenance.

| Task | Where to go |
| --- | --- |
| Check USB or network access and set up Wi-Fi | Device & connection |
| Update firmware, web files or languages | Firmware → Install & update |
| Repair firmware via ServiceApp | Firmware → Maintenance |
| Change the partition layout | Firmware → Migration |
| Save settings or back up flash memory | Backup & restore |
| Copy files and compare local inventory versions | Explorer |
| Inspect serial output or forward telemetry | Service |

### Firmware and backups

Use **Assistants** for guided updates, migration and configuration backups.
A configuration backup contains the data exposed by the device API.
A full flash backup also captures other flash regions.

For manual installation, choose **Latest Release ESP-IDF6** or
**Latest Development ESP-IDF6**. The two **EOL** channels provide ESP-IDF5
V 1.66 for the legacy layout. Use **Open directory** for an extracted
package containing the binary files or **Special Version** for a specific
published revision.

Changing the partition layout requires migration. For supported 4 MiB
devices, connect USB and keep the controller reachable over the network
through backup, flashing and restore. See the [migration guide](MIGRATION.md)
for compatibility and recovery after an interruption.

Windows includes esptool. Linux and macOS download it when required and
cache the verified tool. GitHub access is needed for remote packages.

### Files and telemetry

**Explorer** works with the local inventory offline. Network access is
required for device files. Check the target before replacing a file.

**Service → Telegraf** forwards telemetry to CSV, InfluxDB v2, PostgreSQL,
MariaDB/MySQL or MQTT. Set a local Telegraf path or allow ServiceTool to
download it on first use. See the [service guide](static/help/en.md#service)
for setup.

## Updates and local data

Check for ServiceTool updates in **Settings**. ServiceTool verifies the
downloaded ZIP against the SHA-256 value in the release manifest. Close
the application before replacing the program files. Keep your local data
when updating, especially if it shares the Windows application folder.

| Installation | Settings, backups, logs, inventory and drafts |
| --- | --- |
| Windows | Next to the executable |
| Linux | `~/.local/share/Brautomat32ServiceTool` |
| macOS | `~/Library/Application Support/Brautomat32ServiceTool` |
| Source checkout | Next to `app.py` |

## Development

The [Brautomat32 firmware](https://github.com/InnuendoPi/Brautomat32)
is maintained separately. You can run ServiceTool from this checkout alone.

Requirements:

- Python 3.14
- dependencies from `requirements.txt`
- a supported browser

Create a virtual environment, install the dependencies, and start the source
version:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

The local UI is then available on the address printed by the application,
normally `http://127.0.0.1:8765`.

Runtime files such as `config.json`, logs, backups, downloaded tools, and local
inventory are intentionally excluded from git. Never commit real WiFi,
database, InfluxDB, or MQTT credentials.

The optional Test Runner integration is not part of this repository. Its tab
is only shown when a complete local Brautomat32 development checkout is
configured through `BRAUTOMAT32_SOURCE_ROOT`. See
[CONTRIBUTING.md][contributing] for the required files and setup.

[contributing]: https://github.com/InnuendoPi/ServiceTool/blob/main/CONTRIBUTING.md

### Testing without hardware

The Telegraf integration can be tested locally without a Brautomat32 device.

Start a mock telemetry endpoint:

```powershell
python tools/mock_server.py
```

Then enter `http://localhost:8080` as the Brautomat URL in the ServiceTool.
Use `python tools/mock_server.py --addr :9090` when port `8080` is already in
use.

Optional local backend services for Telegraf targets are available through
Docker Compose:

```powershell
docker compose up -d
```

This starts PostgreSQL, MariaDB, InfluxDB v2, Mosquitto, and Grafana with
local test credentials only. Stop them with `docker compose down`; add
`--volumes` to remove their test data as well.

The services are reachable on `localhost`:

| Service | Address / Port | Local test access |
| --- | --- | --- |
| Grafana | <http://localhost:3000> | `brautomat` / `brautomat` |
| InfluxDB | <http://localhost:8086> | org/bucket `brautomat`, token `brautomat-token` |
| Mosquitto | `localhost:1883` | anonymous MQTT |
| PostgreSQL | `localhost:5432` | database/user/password `brautomat` |
| MariaDB | `localhost:3306` | database/user/password `brautomat` |

Portable Grafana dashboard examples are stored in `examples/grafana/`. They
can be imported into a separate Grafana instance and then pointed at an
existing InfluxDB, PostgreSQL, or MySQL datasource.

## Builds

For a local Windows test build, run:

```powershell
.\build_servicetool.cmd
```

The manual [ServiceTool Build][build-workflow] workflow creates the Windows,
Linux and macOS ZIP packages from the same commit.
Run it with **Publish release**
disabled to review the workflow artifacts. For publication, run the
workflow from the approved commit on `main` with **Publish release** enabled.
The release job verifies the assets and updates `version.json` with the
matching download URLs and SHA-256 values.

[build-workflow]: https://github.com/InnuendoPi/ServiceTool/actions/workflows/servicetool-build.yml

## Repository layout

- `app.py`: local HTTP backend, device communication, and tool orchestration
- `designer.py`: recipe imports, drafts and planning data
- `explorer.py`: device files and local inventory
- `migration.py`, `maintenance.py`: layout migration and ServiceApp maintenance
- `telegraf.py`: Telegraf configuration, process management and binary download
- `static/`: browser UI, including `workspace.js` for navigation and
  `brautag-core.js` for brewing calculations
- `tools/mock_server.py`: local `/telemetry` mock device for Telegraf testing
- `docker-compose.yml`, `docker/`: local Telegraf backend test services
- `examples/grafana/`: portable Grafana dashboard examples
- `static/help/`: German and English user guides
- `Brautomat32ServiceTool.spec`: PyInstaller configuration
- `build_servicetool_windows_release.ps1`: packaging step for the Windows CI job
- `.github/workflows/servicetool-build.yml`: manual cross-platform builds
- `version.json`: update manifest used by released applications
- `tasks/`: shared ServiceTool development tasks; no firmware test-runner data
- `CONTRIBUTING.md`: contribution, release, and private test-runner setup

## License

The ServiceTool source is licensed under the [MIT License](LICENSE).
