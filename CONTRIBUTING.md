# Contributing to ServiceTool

## Task scope and clarification

- Follow the current user task and existing explicit preferences. These
  instructions describe procedures; they do not authorize running every step.
- Version bumps, builds, packaging, deployment, application startup,
  device access, extra backups, commits and publication require authorization
  for the respective action. Previously authorized work can proceed.
  Record relevant development changes in the local internal changelog when
  the checkout rules require it.
- Read relevant sources before changing behavior. If requirements remain
  unclear or sources conflict, ask before making the dependent change.
  Do not guess; lack of a reply is not approval.
- For an approved change, run the relevant existing host tests and static
  checks locally when they need no device, external service or product data
  changes. Agree on the scope of additional checks. Required release checks
  still apply to a release. Report checks as passed only after they pass.
- Report only observed results. Distinguish source changes, built packages,
  deployed installations, automated tests and hardware acceptance.
- Preserve unrelated changes and user data. Deployment does not imply
  starting the application or creating additional backup copies.
- Historical reviews and firmware handover notes describe their stated
  revision, not current tasks or proof of current compatibility.

## Release Process

Use this procedure when release preparation is requested. A request for one
step does not authorize the remaining steps.

1. Update the version in:
   - [app.py](./app.py)
   - [static/app.js](./static/app.js)
   - [static/index.html](./static/index.html)
   - [version.json](./version.json)

1. For local Windows testing, run `build_servicetool.cmd`. It creates
   `dist/Brautomat32ServiceTool.exe`. Keep the release manifest unpublished
   while testing.

1. Review and commit the changes deliberately.

1. Run the GitHub Actions workflow manually:
   - [Build workflow](.github/workflows/servicetool-build.yml)

   The workflow builds `Windows`, `Linux`, and `macOS` packages and uploads
   them as GitHub Actions artifacts. Each platform runs the unit tests before
   building; failed tests stop that platform's build.

1. Download and review the artifacts. To publish a release, run the workflow
   with `Publish release` enabled. The workflow creates and verifies the
   GitHub Release containing all three ZIP packages first. Only after the
   release is available does it update `version.json` and commit the manifest
   to `main`.

## Release Rules

- Local Windows builds prefer `.venv/Scripts/python.exe`; create this environment
  with Python 3.14, matching CI. Install the application and pinned build tools
  with `python -m pip install -r requirements-build.txt`.
  `SERVICE_TOOL_BUILD_PYTHON` can select another interpreter explicitly. The build
  rejects missing Tcl/Tk data before packaging and verifies it inside the EXE.

- When preparing a new version before its packages exist, clear the platform
  download URLs and SHA256 values in `version.json`. The release workflow fills
  them from verified assets. Never advertise a new version using old binaries.
- Unit tests include frontend contract tests when Node.js is available.
  Use `node tests/frontend_regressions.js` or the relevant Python unit tests
  for targeted local verification. Use `python -m unittest discover -s tests`
  for the full Python suite when that scope is appropriate. Device acceptance
  remains separate.

- `build_servicetool.cmd` builds only `Windows`.
- The Windows job uses `build_servicetool_windows_release.ps1` to package
  its ZIP. The GitHub Actions release job publishes the Windows, Linux and
  macOS packages and writes the manifest from the verified release assets.
- Release ZIP files are not stored in git history.
- Releases may only be published from `main`.
- Every build and release job uses the exact commit that started the workflow.
- Publishing stops if `main` changes while the workflow is running.
- Published version tags and release assets are immutable. Increase the
  ServiceTool version instead of replacing an existing release.
- The release workflow sets the download URLs and SHA256 values in
  `version.json`.
- The update manifest is published only after the release tag and all three
  assets have been verified.
- The `release` GitHub Environment must require maintainer approval before the
  `publish-release` job can run.

## Repository Collaboration Settings

Repository settings are managed in GitHub, not in source control. Before
inviting a co-author, configure the following controls for `main`:

- require pull requests before merging
- require at least one approving review

Where GitHub makes the options available, also block force pushes and branch
deletion. These are additional safeguards; a pull request requirement with one
approval is the required baseline for this repository.

Do not enable a blanket "restrict updates" rule for `main` while the current
release workflow writes the release manifest back to `main`. That rule can break
the manual release workflow unless a safe bypass is configured for GitHub
Actions.

Create the GitHub Environment named `release` and configure a repository
maintainer as its required reviewer. This protects the release job even when a
co-author can run normal build workflows.

Invite co-authors with the `Write` role after their exact GitHub username is
known. Do not grant `Maintain` or `Admin` for normal source contributions.

## Local Test Runner Integration

The Test Runner is not part of this repository and remains in the private
Brautomat32 repository. Its tab is only displayed when the complete local
Brautomat32 development environment is available.

Before starting ServiceTool, set `BRAUTOMAT32_SOURCE_ROOT` to the root of the
private Brautomat32 checkout, for example:

```powershell
$env:BRAUTOMAT32_SOURCE_ROOT = "C:\Arduino\git\privBrautomat32"
python app.py
```

ServiceTool requires all of the following before it enables the Test Runner:

- `tasks/test-automation/README.md` and `tasks/test-automation/ACTIVE.md`
- `tools/test-runner/package.json` and `tools/test-runner/src/index.js`
- at least one valid `*-config.json` suite in the Test Runner directory
- an available Node.js runtime

Without these requirements, the tab remains hidden. `?hide_test=1` always
hides it, regardless of the development environment.

## Migration packages

The regular ServiceApp migration uses existing firmware binaries and a
verified configuration backup from the device API. Restoring an older full
flash backup follows a separate USB recovery procedure with readback
verification. See [MIGRATION.md](MIGRATION.md) for supported devices,
packages and recovery. Outstanding hardware acceptance work is tracked in
[tasks/ACTIVE.md](tasks/ACTIVE.md). Unit tests alone do not qualify a release.
