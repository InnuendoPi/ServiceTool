# ServiceTool guide

## Getting started

Open **Assistants** and choose what you want to do. Keep only the intended
Brautomat connected while the assistant runs.

- **Set up Brautomat:** Connect via USB. Keep the existing setup or start
  from scratch. Starting from scratch erases settings, Wi-Fi credentials
  and files after you confirm. You can create a configuration backup first
  if Brautomat is reachable over Wi-Fi. If needed, set up Wi-Fi over USB
  before creating the backup. After erasing the device, ServiceTool installs
  the firmware and guides you through Wi-Fi setup. You can then open the
  web interface.
- **Update firmware:** Connect via USB or Wi-Fi. On compatible firmware,
  the **Test versions** setting on Brautomat selects the target channel.
  Off selects Release, and on selects Development. The assistant shows
  the target version, channel and installation method. Switching channels
  can require USB even when the version number stays the same. With USB
  alone on IDF6, the assistant helps set up Wi-Fi to read this setting.
- **Migrate firmware:** Connect via USB. The device must be reachable over
  the network for backup and restore. The assistant guides you through
  backup, flash and restore.
- **Create backup:** Back up the device configuration over Wi-Fi. The
  assistant helps you set up Wi-Fi over USB if needed. ServiceTool saves the
  backup on your computer and displays the file path.

A configuration backup covers the settings and data that Brautomat exposes
through its API. A full flash image covers additional areas of flash memory.

In **Settings**, clear **Show assistants on launch** to skip the assistants.

### Find a task

- **Brautomat** includes the device connection, firmware, backups, Explorer
  and Service. Maintenance and Migration are under Firmware.
- **Brew day** includes My batch, Mash planner, Water treatment,
  Batch monitoring and the other brewing calculators.
- **Settings** at the bottom of the sidebar includes **Edit quick access**.
  When the sidebar is collapsed, the bookmark opens your shortcuts.

Help searches both chapter titles and text. This chapter covers the brew
day workflow. The [Mash planner](#mash-planner) has its own chapter.

### Read the header

Connection status, help and the profile selector (when enabled) are in the
top right. Check your target before transferring data.

Use the previous and next buttons at the bottom of help to change chapters. On
narrow windows the chapter navigation appears above the article.

**Firmware** updates the Brautomat. **Check for updates** in Settings checks the
ServiceTool installation on your computer.

### Brew day with or without an active batch

You can use **Water treatment** and **Batch monitoring** directly. Without
an active batch, your entries last until you reload or switch batches.
To share recipe data between tools, start in **My batch**.

1. Choose a source. Enter a batch manually, load it from KBH2, an MMuM
   JSON file or Brewfather, or start with a plan from **Inventory** or
   **Drafts**. Brewfather offers both recipes and batches. Select the
   corresponding batch if you want to send measurements back later.
2. Check mash and sparge water volumes, grist weight and planned knockout
   volume. Fill in any missing values, especially when starting from a
   mash plan.
3. Check the **Mash plan** selection. The most recent matching plan is
   selected unless you have already chosen one. You can link another
   plan, choose **Create from recipe** when a recipe is available, or
   continue with **No mash plan**.
4. Select **Use batch**. Check the active batch beside the heading. To
   change read-only recipe values, edit them in **My batch** and apply
   the changes there.

**New batch** opens a blank form. **Discard** cancels your edits.
After confirmation, **Deselect batch** removes the active batch's
measurements, treatment, pH history and yeast stock without creating
a new backup.

### Water treatment

1. Select your **Source water**. Under **Edit water profiles**, enter a
   water analysis or load a profile from KBH2 or Brewfather. Check the
   values and save them. The calculator uses the local copy. Select
   **Refresh** to retrieve the source data again.
2. Check the **Target water profile**. Choose it independently of the
   beer style or adjust it under **Custom ranges**.
3. Under **Configure water treatment**, select the available salts,
   mash water acid and optional sparge acidification. Check the
   concentrations against your products.
4. Select **Calculate**. The table lists additions by stage. Drag the
   blue diamonds in the chart to adjust the recommendation. Related
   values and additions change together. Calculating again starts from
   the source water.
5. **Apply treatment** includes mash water and sparge additions in the
   acid balance. **Reset to source water** removes the applied treatment
   and keeps recorded pH corrections.

Estimating mash pH requires sufficient malt data. **Mash (plan)** shows
a proposed addition. It counts only once you confirm it in Batch monitoring.
The mg/L figures use the planned knockout volume. The taste threshold of
about 400 mg/L applies only to lactic acid.

### Batch monitoring

1. Under **pH correction**, select the process first. Check the target pH,
   acid and concentration. Enter the measured pH. Confirm an addition only
   after making it. Record the next reading in the same process to see
   the effect in the history. Use the row icons to edit or delete entries.
2. For **Pre-boil** and **Post-boil**, enter the observed volume, actual
   wort temperature and temperature-corrected extract in °P. Replace
   the defaults of 50 °C and 75 °C with your readings. ServiceTool
   converts the volume to its equivalent at 20 °C.
3. For brewhouse yield, use volume and extract measured together at
   the end of the boil before removing hot trub. Evaporation requires
   readings taken before adding water or ice.
4. Select the desired function under **Dilute & chill**. Check the
   current wort volume, gravity and temperatures shown for that calculation.

For KBH2, copy the displayed values manually. ServiceTool opens the KBH2
database read-only. For a linked Brewfather batch, review the readings
under **Brewfather · Compare**. Sending changes requires confirmation
and the `batches.write` permission.

### Brewing calculators

Choose a calculator from the groups on the left. Inputs and results appear
on the right. Open **Sources → Calculation** for the method and references.
In Water treatment and Batch monitoring, select **?** for calculation notes.

## Devices & WiFi

The default address for a direct connection is `http://brautomat.local`.
When a USB port is selected, ServiceTool targets the Brautomat on that
port and checks the IP address it reports. If you want to save several
connections, select **Enable device profiles** in **Settings**.

### Understand the status

- **Online · No active process:** HTTP is available and the device reports no
  active process.
- **Online · Process status unknown:** the device is reachable, but its process
  state could not be determined. This does not confirm that it is idle.
- **Online** with process details: a mash or fermentation process was reported.
- **Connected via serial:** the device was detected through USB. This does not
  confirm WiFi access.
- **No device:** check the connection and selection.

### Configure WiFi

1. Select the device and its serial port under **Device & connection**.
2. Click the scan arrow in the WiFi area and wait for completion.
3. Select a network or enter its SSID. Enter the password. Use the eye beside
   the field to show or hide it.
4. Click the save icon. The device saves the credentials and restarts.
5. Wait for the restart, then check the connection again. Verify the URL if only
   serial access is detected.

**WiFi Reset** resets the WiFi configuration; it is not another scan button.

### Switch devices

**Active device** switches the saved serial-port and URL pair. A single profile
can have a custom name. Without a custom name, one profile is called
**Brautomat**; multiple profiles use **Master**, **worker1**, **worker2**, etc.

Add profiles under [Settings → Devices](#settings). Wait for running device
operations before switching profiles.

### A new device has no WiFi yet

Connect it through USB first. Save its profile with the detected serial port and
the URL you intend to use. Select that profile and configure its WiFi.

Saving a URL in ServiceTool does not change the Brautomat's network name. The
address must match the actual device configuration. Use distinct addresses for
multiple devices.

Choose a different serial port to use it for the current session. Once USB
and the profile address are confirmed as the same Brautomat, use
**Save port to profile** to keep the change. Switching profiles or restarting
uses the saved port again.

## Firmware

### Select a package

1. Open **Firmware** and check the active device and its reported version.
2. Choose **Latest Release ESP-IDF6** or **Latest Development ESP-IDF6**.
   For the legacy layout, choose **EOL Release ESP-IDF5 V 1.66** or
   **EOL Development ESP-IDF5 V 1.66**.
   Check that the storage layout matches the device before installing.
3. For **Special Version**, choose an offered version. Check the version shown
   when several entries refer to the same release or revision. Use
   **Open directory** to select a local package folder.
4. Wait for package verification to finish. A displayed address alone does not
   mean the package is complete and ready to install.

The package URL/folder field shows the download base for online packages.
Opening that address in a browser without a filename may return a 404 error.
Use the package verification result in ServiceTool; you do not need to edit
this address yourself.

### Install via USB

1. Finish any mash or fermentation processes. Select the correct port
   under **Device & connection** and run the connection check.
2. Select the target package and baud rate under **Firmware**.
   **Flash erase** and **Overwrite file system (LittleFS)** start off.
   Erasing removes settings and files. The LittleFS option writes the
   file system from the package.
3. If either option is selected, ServiceTool offers to create a
   **configuration backup**. The USB device must also be reachable on
   the network. **Set up Wi-Fi for backup** can guide you through Wi-Fi
   setup and return you to the selected package.
4. Start the installation. Keep USB and power connected and check
   the version, connection and web interface afterwards.

The options are independent. If you erase without overwriting LittleFS,
the file system remains empty after installation. With both options off,
compatible packages preserve settings and files.

Use [Assistants → Migrate firmware](#migration) for a supported layout
change with backup and restore.

If the button says **Repair main firmware**, the ServiceApp is active. This
repairs the main firmware over WiFi; it is not a USB change to another firmware
generation. See [Maintenance](#service).

### Update over WiFi

1. Check that the device is **Online** and reports no active process.
2. Under **Update published firmware**, click **Check for firmware updates**.
   This checks GitHub for published firmware, independently of the selected
   package above.
3. Compare the current and offered versions in the dialog.
4. Start the offered update after reviewing them. An active or unknown process
   state prevents starting it.

### Use a downloaded ZIP

Extract the firmware package first. Select **Open directory** and use the folder
button to select the directory containing its firmware files. A ZIP archive
itself is not a package directory. If files or version information are missing,
read the error instead of mixing files from different versions.

### Update web files

Select a package matching the installed firmware generation, then use the
web-files update action. The device must be reachable over WiFi. This updates
browser resources and language
files, not the main firmware.

Select a repository package source for this. The separate web-files update and
language installation are unavailable with **Open directory**.

### Change the device web language

Select an available language and use **Change language**. Files come from the
selected package source. If the list is unavailable, check the package version,
connection and error message.

Choose a package source matching the installed firmware generation here too.
The language of ServiceTool itself is changed under **Settings**.

## Mash planner

If you linked a plan in **My batch**, check the selected version when you
open it. You can also start directly in the mash planner.

### Edit a plan

Open **Brew day → Mash planner**. Sources and building blocks are on
the left, the executable plan is in the centre and the selected step's
properties are on the right, above the **Dock**. Hover over an icon to
see its function.

1. Load a source or choose **New plan**.
2. Enter a name.
3. Drag steps, actors or profiles from the left to the required position.
   Clicking adds it after the selected step, or at the end if none is selected.
   Selecting a Dock step makes the Dock the insertion target.
4. Drag existing steps to reorder them.
5. Review the plan and save a draft before transferring it.

**Undo** and **Redo** apply to edits in the open draft. They do not undo file
removal or transfers to a device.

Expand or collapse quick-start sections using their headings, by touch or
with Enter/Space. Their state is retained during editing and language changes
within the current session.

**Insert** adds a rest after the selected step, or at the end when none is
selected. **Delete** removes selected table rows. Inside an input field,
the keyboard continues to edit its contents. Close dialogs with the **X at
the top right**. Switching plans prompts you if there are unsaved plan changes.

### Create a plan manually

**Steps** offers **Rest**, **Boil**, **Hop addition** and **Ingredients**.
In a rest's properties, **Template** provides presets for mash-in, maltose
rest, single infusion, saccharification, mash-out and post-boil
isomerization. Post-boil isomerization requires **0 °C and a duration
greater than 0 min**.
The template uses the post-boil duration from Mash plan properties, or 1 min
if that setting is 0. Other rests allow editing name, temperature and duration.

Hop additions offer **Hop addition** (default), **First-wort hopping**
and **Whirlpool hopping** templates. Temperature comes from the corresponding
import defaults. Duration and position remain unchanged.

Hop additions and ingredients provide name and amount fields; ingredients
also provide a unit selector. **Duration min** remains the duration of each
Brautomat step. Steps run in table order, without automatic reordering or
conversion to a time before the end of the boil.

Use **Shift + click** to select a range and **Ctrl + click** to add or remove
individual steps. Drag a selected row to move the whole selection within the
plan or into the Dock, preserving its order. **Delete** or the delete button
in properties removes the selection. **Undo** reverses the group action.
Selection is limited to either the plan or the Dock at a time.

### Sources and settings

- **Inventory:** mash plans in `Rezepte` and its subfolders.
  Use `..` to return, up to `Rezepte`. Manage folders in Explorer. Other JSON
  files are hidden here. Column headers sort the list; arrows show direction.
- **Drafts:** local working copies, including Dock and configuration snapshot.
- **Brewfather:** recipes or batches from your account. Search filters entries
  already loaded; **Load more** fetches additional entries.
- **kleinerBrauhelfer2:** recipes from the configured SQLite database, accessed
  read-only.
- **File import:** opens the file picker directly. Supported JSON exports
  include Brautomat, MaischeMalzundMehr, Brewfather, kleinerBrauhelfer2 and ServiceTool
  drafts. The format is detected automatically. Other JSON files, such as
  configurations, are not recipe files.
- **Device plans:** JSON plans in `/Rezepte` on the active device. This source
  is visible only with an available network connection. A saved configuration
  alone does not mean the device is connected.

Under **Settings → Recipe sources**, enter your Brewfather User ID and API Key
and the KBH2 database path. Click the save icon at the top beside the language
and debug controls. A stored key is marked **Saved**. The eye beside the field
shows or hides it; the trash button removes it. Saving hides the key again.

**Import defaults** set boil, mash-out, first-wort and whirlpool temperatures.
Without custom values, the defaults are 100 °C for boil, 78 °C for mash out,
75 °C for first-wort hopping and 80 °C for whirlpool. These affect imports,
not existing drafts.

### Select batches from kleinerBrauhelfer2

Select stages using **All**, **Recipe**, **Brewed** and **Bottled**.
**Watchlist** restricts the selected stages to batches bookmarked in kbh2;
it is initially unchecked. **Search batches** also filters by name or number.

The table shows **Batch**, **Brew date**, **Created** and **Saved**. **Saved**
is the last save date in kbh2. Click a column heading to sort; the arrow shows
the direction. Click a batch name to import it. The SQLite database stays
unchanged.

### Step and actor properties

Select a row to edit its name, temperature, duration and **Continue
automatically**. The green floppy-disk button at the top right beside
**Properties** applies the input without saving a draft. The **autonext** column
shows a green arrow
for automatic
continuation and a red triangle for a manual transition. Temperature is
in °C; duration is in minutes.

New actor steps default to **0 °C and 0 min**. Other values remain editable
but may introduce temperature or waiting stages. **Profile changes** are fixed
at **0 °C and 0 min**. Different values in an opened plan are corrected with
a notice and mark the working copy as changed. **Continue automatically**
still determines whether the next step requires user confirmation.

Recognised actor commands offer **ON** and **OFF**. Local PWM actors also
provide **PWM %**, with an integer power value from 0 to 100. For example,
37 % is stored as `Ruehrwerk:37`. Configuration determines PWM support.
Without complete device information, check commands against the target device.

**Mash plan properties** in the toolbar opens boil duration and post-boil
isomerization time. Changing this metadata does not recalculate step order
or duration automatically; edit individual steps as needed.

Plan properties also include the lower and upper temperature limits of the
**Enzyme limiter**. Temperatures use whole degrees. If the boil step total
differs from the planned boil duration, properties and **Review plan** show
an advisory note without changing the plan. A planned duration of **0**
disables this note.

With **Debug output** enabled, the separate **Status** section below the
planner shows import data for the selected steps. The red trash icon clears
only this display; source data in the plan is retained. The copy icon copies
the displayed text to the clipboard. Changing selection refreshes the display.

### Kettles, profiles and command names

There is no generic command building block. Drag the relevant actor, kettle
or profile from the sidebar into the plan.

**Kettles** offer an output limit with ON/OFF or 0–100 %. Mash, Sud and HLT
also offer **Power after boil transition**. Quick start generates
`MAISCHETHRESOUT`, `SUDTHRESOUT` or `HLTTHRESOUT`. A value of 0–100 %
sets the fixed boiling power after the configured transition to boiling,
independently of the general output limit. For example, heat at 100 % and
then boil with `MAISCHETHRESOUT:80`. This changes and saves device
configuration.
This requires the firmware extension for the corresponding kettle. Existing
aliases such as `IDSTHRESOUT` and `<KettleName>THRESOUT` are recognised and
retained when editing power. Selecting the function sets duration to 0 min
and enables automatic continuation; duration and action fields are hidden.
Only enabled mash, Sud and HLT kettles are available.
The fermenter is not a selectable device for a mash plan.

Add profiles through **Profiles** in quick start. Kettle functions do not
convert a kettle step into a profile command.

For **profiles**, choose the target kettle and profile name. Imported aliases
such as `IDS`, `MLT`, `NACHGUSS`, their profile commands and configured kettle
names are recognised and associated with available resources.

Multidevice commands use the saved role assignments. Remote actors currently
support only ON/OFF, not PWM. **Review plan** reports unassigned kettles and
unsupported remote kettle commands. Explicit ON/OFF or output commands for
remote kettles currently support only the Sud and HLT roles with duration 0.

### Use the Dock

The Dock is a persistent collection of reusable steps and sequences. It stays
available when switching plans and after restarting. Changes are saved locally
automatically.

- Dragging from the plan to the Dock **moves** the selected steps.
- Dragging from the Dock to the plan **copies** them, preserving the templates.
- Click to select a Dock step. **Delete** removes the selected steps; use
  Shift/Ctrl for multiple selection.
- The **Clear dock** trash icon removes all Dock steps after confirmation.
  Deleting and clearing can both be undone.

Saved drafts also contain a Dock snapshot. Opening a draft keeps the current
Dock. If the loaded plan contains additional Dock steps, use **Add dock from
draft** in the notice to add them. Existing identical steps are accounted for.
Unmapped imported additions are offered in the same way. Check their
temperature, duration and quantity before use.

Device and resource references stay unchanged when copying. **Review plan**
reports resources missing from the target plan. Dock steps are never transferred
to the device; only the main plan is executed.

To reuse a starting sequence from plan A in plan B:

1. Open plan A and select the steps.
2. Drag them to the Dock. This removes them from the current plan; save that
   change only if you also want to change plan A.
3. Open plan B, deciding whether to save plan A if prompted.
4. Drag the Dock steps into plan B. They remain in the Dock for further plans.

### Drafts, Dock and inventory

A **draft** is work in progress. Explore variants and park unused steps in the
**Dock**. Only the steps in the main plan execute on the device. Dock contents,
configuration and import data remain local.

**Save draft** offers these choices for an existing draft:

- **Update version:** overwrite the current working version.
- **Save new version:** keep another intermediate version.
- **Save as separate variant:** create an independent draft. Give variants
  distinct plan names.

**Move to inventory** completes the draft. Change the plan name in the dialog
and choose or create the destination folder. An existing name in the same
folder creates a new inventory version by default;
alternatively, replace the current version. Only after a successful transfer
are the draft and its intermediate versions removed from **Drafts**.
Other variants are retained.

Single files and drafts are shown directly. Only multiple versions form an
expandable group. The arrow reveals all versions, newest first; **Latest** marks
the latest version. Click the name to open a version; Explorer shows its
preview.
**Created** and **Updated** show available timestamps. Unknown creation dates
are displayed as **—**.
Opening an inventory plan creates a new working copy. The inventory file stays
unchanged until you move the edited plan back to inventory. Configuration is
restored from local designer storage; additional saved Dock
steps are offered for explicit import. Device exports contain
only the executable plan.

The red trash icon deletes the selected version. On a group row it deletes
all versions; confirmation explains the scope. Remaining
versions are renumbered without gaps. Deleting
the current inventory version promotes the newest archive. Stable identifiers
keep working copies associated with the correct version. File deletion cannot
be undone with **Undo**.

Inventory folders are optional. Both `Brautomat32/Rezepte` and
`Rezepte/Brautomat32` are supported. Configuration, profiles and fermenter plans
can be organised in the same way. Versions are grouped within their folder.
A master/worker mash plan remains one shared plan assigned to the master.
Mash plan uploads default to `/Rezepte/Filename.json`; local device folders
are not included. Folder names never change the selected target device.
Drafts and supporting designer data reside in the ServiceTool data directory's
`designer` subdirectory. Keep both locations to retain Dock and configuration
for future editing.

### Compare two plans

Choose **Compare mash plan** and select a draft. Alternatively, use the file
icon beside the heading to choose a file. Your plan is on the
left; the comparison plan is on the right. Differences are highlighted by row
position. A special command appearing next on only one side gets its own row
without comparison. When both next steps are special commands, they are
compared. Regular rests are still compared in sequence; additional rests can
shift their alignment. The **left arrow** between the table halves adds a
right-hand
step to the end of the current plan on the left. The red X in the toolbar
(**Close comparison**) returns to editing.
You can then drag it to the required position.

Changed steps are highlighted.

### Configuration snapshots and review

**Read from device** captures configuration, profiles and available multidevice
resources for the active device profile. The snapshot is stored locally for
offline use. **Import config** reads a local configuration file; separate
profiles and current remote information may therefore be unavailable.

**Review plan** checks step names, values and available device functions.
Click a step-specific note to select that step.
Review does not modify the plan or block saving or transfer. It does
not replace a functional test on the target device.

Enable **Check autonext** to include manual transitions in the findings;
it is initially unchecked. The summary shows step counts, manual transitions
and durations. Times exclude heating, cooling and manual waiting/lautering.
For decoction, the time before the first boil step is not the full mash time.

### Open and transfer mash plans

Open local files using the entries under **Sources**.
**Transfer mash plan to device** writes the current plan without the Dock
to `/Rezepte` on the active device, replacing a file of the same name.
Multidevice plans are transferred to the master. This does not start the mash
process. Alternatively, use the **Explorer**.

## Explorer and backups

### Explorer

Under **Inventory → Drafts**, directly below **Mash plans**, you can
browse saved drafts and their versions. Click a version to open it in the
Mash planner. Sorting and deletion work as in the planner.

Open **Brautomat → Explorer**. Select the active device or local inventory on the
left. Shortcuts lead to plans, profiles, configuration and logs. **All files**
shows the selected storage location. The path bar shows the current folder;
an active filter is displayed alongside it.

Click a file for its text preview; click a folder to open it. The
**Preview** side-pane
button toggles the preview. Hover or focus a command button for its tooltip.

- **Copy contents** copies text to the clipboard.
- **Download file** saves it to your PC. **Upload file** opens the PC file
  picker. Mash plans, fermentation plans, profiles and configurations must
  match the Brautomat file format before upload. For a Brewfather export,
  open **Mash planner → File Import** first. Adopt the recipe as a mash plan,
  then edit and review it there. Transfer it from Mash planner or save it
  in the inventory. An unchanged Brewfather export cannot be transferred
  directly as a mash plan. Transfers from the inventory also check the format.
- **Save to local inventory** or **Transfer to device** asks for the destination
  path and confirmation before replacing an existing file. When uploading to
  the inventory, you can replace a file with the same name or save the
  existing file as a version before replacing it.
- **Edit file** enables supported text files. Saving validates JSON and rejects
  files changed since loading. Application by firmware depends on the file type.
- **Rename** and **Delete** affect the selected storage location. Only empty
  folders can be deleted.

New mash and fermentation plan filenames can contain spaces and Unicode
characters. The limit is **50 characters including `.json`**, for example
`Belgischer Dübel.json`. On firmware **1.66 or earlier**, ServiceTool warns
about potentially incompatible names before transfer or rename. It keeps the
name you enter.

The **Logs** shortcut shows `webUpdateLog.txt` and `autotune_log.txt`.
Binary files and files larger than 4 MiB can be downloaded, but not edited.
Select the inventory directory under **Settings → Local inventory**.
Without a saved selection, the application directory is used.

#### Navigation and quick access

Expand or collapse the device, **Inventory** and **Quick access** sections
using their headings. Their state is retained when refreshing.
**..** goes up one folder and is hidden at the root. The path bar also opens
parent folders directly. In Mash planner, navigation stops at `Rezepte`.

The **plus** beside Quick access adds an existing local folder. Removing a
shortcut does not delete its files. Create new folders using the folder icon
in the toolbar. Inventory remains available without a connected device.
If access fails, check the address under **Device & connection**,
then use **Refresh** to retry.

#### Inventory folders and versions

For a single device, `Rezepte/MyPlan.json` is sufficient. For multiple devices,
both structures work:

- `worker1/Rezepte/MyPlan.json`: organise by device first.
- `Rezepte/worker1/MyPlan.json`: organise by file type first.

A single version appears directly as a file. Multiple versions form an
expandable group. **Created** and **Updated** show available dates; **—** means
no date is known. A version's trash icon deletes that version; a group's icon
deletes all its versions. Confirmation describes the scope. Remaining versions
are renumbered. **Drafts** under Inventory opens saved working copies in Recipe
Planner, including its Dock features.

#### Transfer an inventory plan to a device

1. Select the target device at the top and the mash plan in Inventory.
2. Click **Transfer to device**.
3. Check the filename and destination folder in the dialog.

Mash plans default to `Rezepte`. A local `worker1/Rezepte/MyPlan.json` becomes
`/Rezepte/MyPlan.json` on the device. The local device folder is not copied and
does not select a device. A shared multidevice plan belongs on the master.
Transferring a plan does not start the mash process.

### Back up and restore configuration

1. Open **Brautomat → Backup & restore**.
2. Create a configuration backup. It is saved locally and appears in the list.
3. To restore, select the appropriate backup or an external JSON file.
4. Check the active device and selected backup before restoring.

### Different backup types

- A **configuration backup** contains settings provided by the device backup
  feature.
- **Firmware Backup** saves the currently running firmware via USB.
- A **migration backup** contains the API settings backup and migration report.

These are not interchangeable. See [Migration](#migration) for an interrupted
migration.

The **Firmware Backup** interface also requires an online connection. The saved
firmware image is not a complete backup of settings and the filesystem.

## Service

### Serial monitor

1. Open **Service → Serial monitor**.
2. Check the port and baud rate, then start the monitor.
3. Use the output for diagnosis and copy relevant error messages.

Flashing and firmware backup also need the serial port. ServiceTool releases it
temporarily; you do not need to stop the monitor manually first. If the monitor
was active, ServiceTool schedules its restart after the operation. Check the
resulting status.

### Telegraf

Open **Service → Telegraf** to configure its executable, polling interval,
templates and output destinations.

1. Review the existing configuration and enable the destinations you need.
2. Enter destination settings and credentials.
3. Save the configuration and use the start action.
4. Check status and logs. Use the stop action to end the session.

The password-saving option controls whether passwords are saved. A running
Telegraf session can prevent switching device profiles.

### Maintenance

Use **Firmware → Maintenance** to enter or leave maintenance mode. Read warnings
about active processes or a blocked main firmware.

If a repair is offered, read its reason and follow the provided workflow. See
[Troubleshooting](#troubleshooting).

### Repair blocked main firmware

1. Read the reason under **Firmware → Maintenance**. Repair is offered for an
   incomplete main firmware write.
2. Select the intended package source and version under **Firmware**.
3. Return to **Firmware → Maintenance** and click **Repair main firmware**.
4. Review the package named in the confirmation, then confirm and wait for
   verification and the result.

Resetting brewing state is a different operation from repairing firmware. Do not
use it as a general replacement for the offered repair.

### Test Runner

This area is available only with the required local development environment.
Normal maintenance does not require it.

## Migration

Use **Assistants → Migrate firmware** for supported layout changes. The
assistant chooses the matching published target. Use **Firmware → Migration**
to select a package manually or resume an interrupted migration.

### Requirements

**1.62.0 through 1.66.x** can move to a compatible ServiceApp package
from 1.67 onward. Choose an **IDF6 package** for **1.70 IDF5 Beta**.
Supported devices use ESP32 with 4 MiB flash.

### Run migration

1. Finish mash and fermentation processes. Connect USB and make sure the device
   URL is reachable.
2. Open **Assistants → Migrate firmware** and run the device check.
3. Check the target version. To choose a package yourself, open
   **Firmware → Migration** and verify the serial port under **Device & connection**.
4. Start migration. Keep power and USB connected until completion.
5. Read the final result; starting an operation does not mean it succeeded.

The device backup is saved first. Only then is the new firmware installed.
After reboot, the web files are updated. When migrating to IDF6, ServiceTool
then restores the backup automatically.

### Recover after an interruption

Follow the displayed recovery session. **Resume migration** requires the
installation files to remain in the cache. **Restore Backup** restores saved
settings to the installed firmware. The device must be reachable at its URL.
After an interrupted flash operation, resume migration first.
Other serial actions may remain blocked until recovery.

### What does the migration backup contain?

The device backup and operation report are stored under `backups/migrations`.
The backup includes the settings provided by the device, WiFi credentials,
mash and fermenter plans, profiles and logging settings. It does not include
the previous firmware. **Restore Backup** therefore does not return the device
to its previous firmware version.

Older full flash backups can still be restored over USB. Those backups also
replace the firmware.

## Settings

Open **Settings**.

### Saved settings and credentials

ServiceTool remembers device profiles, recipe sources and other settings in
`config.json`. Older recipe-source settings are imported automatically on the
first start after the update. Afterwards, check **Recipe sources** for your
User ID, saved API key and database path.

The Brewfather key and saved Telegraf credentials are stored encrypted. You do
not need to enter a password for this. The encryption uses a fixed public
password: it avoids plaintext storage but does not protect against someone
with access to the file. Treat these files as confidential.
Telegraf's save-passwords option continues to control whether
its credentials are retained.

Recipes and drafts are separate files. Copying `config.json` alone is therefore
not a complete backup of your ServiceTool data. The external kleinerBrauhelfer2
database remains in its original location; ServiceTool stores only its path.

### Appearance

Under **Appearance**, choose **System**, **Light** or **Dark**. The selection
is applied immediately and saved automatically. **System** follows the
preference reported by your browser, including changes during use. Without
a saved choice, the appearance remains light.

### Language and debug output

The language setting affects ServiceTool. Change the Brautomat web language
under **Firmware**. Debug output reveals additional status information for
diagnosis.

### Add another device

1. Under **Devices**, choose **Add device**.
2. Select its serial port and enter its unique device URL. You can also give
   the profile a custom name.
3. Save the profile. The interface reloads with that device selected.
4. Configure WiFi under **Device & connection** if needed.

Both port and URL are required. The URL need not be reachable yet. The first
device defaults to `http://brautomat`; existing settings are preserved. Further
devices start with an empty URL field.

### Edit or remove a profile

Select the device at the top. **Settings → Devices** shows the selection. **Edit
profile** opens its name, port and URL.

Any profile can be removed in the profile dialog, including the last one.
Without a saved profile, ServiceTool uses the default connection
`http://brautomat` with no serial port selected. Other settings are preserved.
Removing a profile does not delete data on the Brautomat.

### Update ServiceTool

Choose **Settings → Check for updates**. Offered updates are downloaded as
ZIP files and their checksums verified. The update dialog indicates whether
automatic installation is supported. If supported, ServiceTool asks for
confirmation before closing, updating and restarting. Otherwise it provides the
package for manual installation.

## Troubleshooting

### No serial port found

Check USB and power, then refresh the port list under **Device & connection**.
With multiple profiles, check the saved port under **Settings → Devices**.
Another connected
device is not selected automatically.

### Serial connection only

Check WiFi credentials and this device's URL. After a restart, allow time for
reconnection and run the device check again.

### WiFi scan does not finish

Wait for any current check, then retry. For **No serial response**, check the
port and whether another program is using it. Copy the exact error if the
problem persists.

### Online, but process state unknown

Run the device check again. The process request did not return a usable state.
This proves neither an active nor a finished process. Actions requiring a
confirmed idle state may remain unavailable.

### Main firmware does not boot

If the ServiceApp is reachable, read the boot-blocker message under **Firmware →
Maintenance**. If **Repair main firmware** is offered, select a suitable
firmware source and follow that workflow. WiFi access is required for the
transfer.

Flashing again does not necessarily clear a stored boot blocker. Do not change
NVS entries by guesswork. For an interrupted migration use [Migration
recovery](#migration).

### Missing languages or firmware package

Check the selected source. **Special Version** requires a specific version.
Online packages require access to their source; local folders must contain the
matching files.

### GitHub reports a request limit

If **GitHub API limit** appears, wait until the stated time. Clicking again or
restarting ServiceTool does not remove the limit. Previously cached package
information may still be available.

During the current session, ServiceTool reuses GitHub responses for 15 minutes.
Information about fixed package revisions is retained longer. New releases may
therefore take a little time to appear in the selection.

### Report a problem

- Include ServiceTool and reported firmware versions.
- State the active device, connection status and attempted action.
- Include the exact error and relevant status lines.

Remove passwords and other credentials from text and screenshots before sharing
them.
