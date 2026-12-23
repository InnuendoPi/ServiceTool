from __future__ import annotations

from config_store import load_config, write_config, recipe_defaults
from explorer import FileExplorer
from recipe_filename import validate_local_recipe_filename, validate_recipe_filename
from designer import DesignerStore, requires_master_validation, validate_master_target, snapshot as designer_snapshot
import base64
import hashlib
import github_file_cache
import http.client
import io
import ipaddress
import json
import mimetypes
import migration as migration_engine
import maintenance as maintenance_engine
import os
import pathlib
import platform
import re
import shutil
import socket
import ssl
import subprocess
import struct
import zlib
import sys
import tarfile
import tempfile
import threading
import time
import traceback
import tkinter as tk
import uuid
import webbrowser
from collections import deque
from contextlib import contextmanager
from dataclasses import dataclass, field
from datetime import datetime
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from urllib import error, parse, request
from zipfile import ZipFile
from tkinter import filedialog

from telegraf import (
    TELEGRAF_VERSION,
    TelegrafSession,
    cached_telegraf_path,
    default_telegraf_config,
    describe_telegraf_binary,
    download_telegraf,
    export_telegraf_templates,
    normalize_telegraf_config,
    test_telegraf_device,
)

try:
    from zeroconf import IPVersion, ServiceInfo, Zeroconf
except Exception:  # noqa: BLE001
    Zeroconf = None
    ServiceInfo = None
    IPVersion = None

try:
    import serial
    from serial.tools import list_ports
except Exception:  # noqa: BLE001
    serial = None
    list_ports = None

try:
    import certifi
except Exception:  # noqa: BLE001
    certifi = None


# ---------------------------------------------------------------------------
# Paths, runtime constants & bootstrap
# Separates bundled application files (BUNDLE_ROOT/APP_ROOT) from writable
# runtime data (DATA_ROOT), which lives in a different location per platform
# once the app is packaged (see detect_data_root()).
# ---------------------------------------------------------------------------
BUNDLE_ROOT = pathlib.Path(getattr(sys, "_MEIPASS", pathlib.Path(__file__).resolve().parent))
APP_ROOT = pathlib.Path(sys.executable).resolve().parent if getattr(sys, "frozen", False) else pathlib.Path(__file__).resolve().parent


def detect_data_root() -> pathlib.Path:
    if not getattr(sys, "frozen", False):
        return APP_ROOT
    system = platform.system().lower()
    if system == "windows":
        return APP_ROOT
    home = pathlib.Path.home()
    if system == "darwin":
        return home / "Library" / "Application Support" / "Brautomat32ServiceTool"
    return home / ".local" / "share" / "Brautomat32ServiceTool"


DATA_ROOT = detect_data_root()
STATIC_DIR = BUNDLE_ROOT / "static"
FAVICON_FILE = STATIC_DIR / "favicon.ico"
BACKUP_DIR = DATA_ROOT / "backups"
LOG_DIR = DATA_ROOT / "logs"
CACHE_DIR = DATA_ROOT / "cache" / "packages"
TOOLS_CACHE_DIR = DATA_ROOT / "cache" / "tools"
DEFAULT_INVENTORY_DIR = APP_ROOT
UPDATE_DIR = DATA_ROOT / "updates"
LOCAL_ESPTOOL_DIR = APP_ROOT / "esptool"
CONFIG_FILE = DATA_ROOT / "config.json"
HOST = "127.0.0.1"
SERVICE_HOSTNAME = "serviceBrautomat32.local"
DEFAULT_PORT = 8765
DEFAULT_DEVICE_URL = "http://brautomat.local"
PORT = DEFAULT_PORT
SERIAL_POLL_DELAY = 0.15
SERVICE_TOOL_VERSION = "2.1.5"
ESPTOOL_VERSION = "5.7.0"  # Pin downloads and local selection to this version.
ESPTOOL_DOWNLOAD_LOCK = threading.Lock()
ESPTOOL_SELECTED_PATH = None
ESPTOOL_SELECTED_VERSION = None
SERVICE_TOOL_UPDATE_MANIFEST_URL = "https://raw.githubusercontent.com/InnuendoPi/ServiceTool/main/version.json"
SERVICE_TOOL_WINDOWS_EXECUTABLE = "Brautomat32ServiceTool.exe"
MIGRATION_MIN_VERSION = (1, 62, 0)
MIGRATION_TARGET_VERSION = (1, 70, 0)
ESPTOOL_REPO_BASE = f"https://github.com/espressif/esptool/releases/download/v{ESPTOOL_VERSION}"

REMOTE_PACKAGES: dict[str, dict[str, Any]] = {
    "release": {
        "label": "1.66 Release",
        "branch": "main",
        "base_url": "https://raw.githubusercontent.com/InnuendoPi/Brautomat32/main/build/ESP32-IDF5",
    },
    "development": {
        "label": "1.66 Development",
        "branch": "development",
        "base_url": "https://raw.githubusercontent.com/InnuendoPi/Brautomat32/development/build/ESP32-IDF5dev",
    },
    # Source identifier for the new generation, not a Git branch name.
    "development_170": {
        "label": "1.70 IDF5 Beta",
        "branch": "development",
        "base_url": "https://raw.githubusercontent.com/InnuendoPi/Brautomat32/development/Updates/ESP32-IDF5dev",
    },
    "release_idf6": {
        "label": "IDF6 Release",
        "branch": "main",
        "base_url": "https://raw.githubusercontent.com/InnuendoPi/Brautomat32/main/Updates/ESP32-IDF6",
        "idf6": True,
    },
    "development_idf6": {
        "label": "IDF6 Development",
        "branch": "development",
        "base_url": "https://raw.githubusercontent.com/InnuendoPi/Brautomat32/development/Updates/ESP32-IDF6dev",
        "idf6": True,
    },
    "special": {
        "label": "Special Version",
        "branch": "main",
        "base_url": "https://raw.githubusercontent.com/InnuendoPi/Brautomat32/main/build/ESP32-IDF5",
    },
}
REQUIRED_PACKAGE_FILES = ["bootloader.bin", "partitions.bin", "boot_app0.bin", "firmware.bin"]
REQUIRED_FIRMWARE_FILE = "firmware.bin"
BASE_FLASH_FILES = ["bootloader.bin", "partitions.bin", "boot_app0.bin"]
WEBUPDATE_TOOL_FILES = [
    "edit.htm.gz",
    "brautomat.min.css.gz",
    "brautomat.min.js.gz",
    "brautomat.ttf.gz",
    "bootstrap.min.css.gz",
    "bootstrap.min.js.gz",
    "favicon.ico",
    "language/deutsch.json",
]


def windows_powershell_executable() -> str:
    system_root = os.environ.get("SystemRoot", r"C:\Windows")
    bundled_path = pathlib.Path(system_root) / "System32" / "WindowsPowerShell" / "v1.0" / "powershell.exe"
    if bundled_path.is_file():
        return str(bundled_path)
    return shutil.which("powershell.exe") or "powershell.exe"


INVENTORY_SPECS: dict[str, dict[str, Any]] = {
    "mashplans": {
        "device_dir": "/Rezepte",
        "local_dir": "Rezepte",
        "label": "Maischepläne",
        "local_globs": ["*.json"],
        "extensions": [".json"],
    },
    "fermenterplans": {
        "device_dir": "/Fermenter",
        "local_dir": "Fermenter",
        "label": "Fermenter Pläne",
        "local_globs": ["*.json"],
        "extensions": [".json"],
    },
    "profiles": {
        "device_dir": "/Profile",
        "local_dir": "Profile",
        "label": "Profile",
        "local_globs": ["*.json"],
        "extensions": [".json"],
    },
    "config": {
        "device_dir": "/",
        "local_dir": "config",
        "label": "Konfiguration",
        "local_globs": ["*.txt", "*.json"],
        "extensions": [".txt", ".json"],
        "device_files": ["config.txt", "log_cfg.json"],
    },
}
TEST_RUNNER_SOURCE_ROOT_ENV = "BRAUTOMAT32_SOURCE_ROOT"


def ensure_runtime_dirs() -> None:
    inventory_root = inventory_root_dir()
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    LOG_DIR.mkdir(parents=True, exist_ok=True)
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    TOOLS_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    UPDATE_DIR.mkdir(parents=True, exist_ok=True)
    inventory_root.mkdir(parents=True, exist_ok=True)
    legacy_dirs = {
        "mashplans": inventory_root / "mashplans",
        "fermenterplans": inventory_root / "fermenterplans",
        "profiles": inventory_root / "profiles",
    }
    for spec in INVENTORY_SPECS.values():
        (inventory_root / spec["local_dir"]).mkdir(parents=True, exist_ok=True)
    copy_bundled_inventory_defaults(inventory_root)
    for key, legacy in legacy_dirs.items():
        target = inventory_local_dir(key)
        if not legacy.exists() or legacy == target:
            continue
        for item in legacy.iterdir():
            destination = target / item.name
            if not destination.exists():
                shutil.move(str(item), str(destination))
        try:
            legacy.rmdir()
        except OSError:
            pass


def copy_bundled_inventory_defaults(inventory_root: pathlib.Path | None = None) -> None:
    source_root = BUNDLE_ROOT / "inventar"
    if not source_root.is_dir():
        return
    target_root = inventory_root or inventory_root_dir()

    try:
        if source_root.resolve() == target_root.resolve():
            return
    except OSError:
        return

    for source in source_root.rglob("*"):
        relative = source.relative_to(source_root)
        target = target_root / relative
        if source.is_dir():
            target.mkdir(parents=True, exist_ok=True)
            continue
        if source.is_file() and not target.exists():
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)


def first_existing_dir(candidates: list[pathlib.Path], relative: str) -> pathlib.Path | None:
    for candidate in candidates:
        target = candidate / relative
        if target.is_dir():
            return target
    return None


def unique_paths(paths: list[pathlib.Path]) -> list[pathlib.Path]:
    seen: set[str] = set()
    result: list[pathlib.Path] = []
    for path in paths:
        key = str(path).lower() if os.name == "nt" else str(path)
        if key in seen:
            continue
        seen.add(key)
        result.append(path)
    return result


def normalize_configured_source_root(value: str) -> pathlib.Path | None:
    cleaned = str(value or "").strip().strip('"').strip("'").strip()
    if not cleaned:
        return None
    return pathlib.Path(cleaned).expanduser()


def looks_like_test_runner_source_root(root: pathlib.Path) -> bool:
    return (
        (root / "tasks" / "test-automation" / "README.md").is_file()
        and (root / "tasks" / "test-automation" / "ACTIVE.md").is_file()
        and (root / "tools" / "test-runner" / "package.json").is_file()
        and (root / "tools" / "test-runner" / "src" / "index.js").is_file()
    )


def discover_test_runner_source_roots() -> list[pathlib.Path]:
    roots: list[pathlib.Path] = []
    env_root = normalize_configured_source_root(os.environ.get(TEST_RUNNER_SOURCE_ROOT_ENV, ""))
    if env_root is not None:
        roots.append(env_root)

    roots.extend([APP_ROOT, APP_ROOT.parent, DATA_ROOT])

    sibling_parent = APP_ROOT.parent
    try:
        for sibling in sibling_parent.iterdir():
            if sibling.is_dir() and looks_like_test_runner_source_root(sibling):
                roots.append(sibling)
    except OSError:
        pass

    return unique_paths(roots)


def test_runner_dir_candidates(kind: str) -> list[pathlib.Path]:
    return [root / kind for root in discover_test_runner_source_roots()]


# ---------------------------------------------------------------------------
# Test Runner integration helpers
# Support for the optional, private Node.js Test Runner (lives in a separate
# Brautomat32 firmware checkout). Only formats/detects results; the runner
# itself is launched by TestRunnerSession further below.
# ---------------------------------------------------------------------------
def slugify(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-") or "runner"


def pretty_label(value: str) -> str:
    cleaned = value.replace("_", "-").replace(".json", "").strip().strip("-")
    special = {
        "complete-suite": "Complete",
        "diagnostic": "APID / Diagnostic",
        "mash-core-short": "Real kettle test",
        "browser-smoke-suite": "Browser smoke",
        "firmware-update-observe": "Firmware update observe",
        "full-regression": "Full regression",
        "local-regression": "Local regression",
        "support-core": "Support core",
        "release-core": "Release core",
        "fermenter-core": "Fermenter core",
        "fermenter-longrun": "Fermenter longrun",
        "host-stability-current": "Host stability",
        "extended-process": "Extended process",
    }
    if cleaned in special:
        return special[cleaned]
    return " ".join(part.capitalize() for part in cleaned.split("-") if part)


def describe_test_runner_suite(suite_id: str, item_count: int, groups: list[str]) -> dict[str, str]:
    known: dict[str, dict[str, str]] = {
        "complete-suite": {
            "title": "Complete Suite",
            "description": "Vollständiger Prepublish-Lauf mit Release-Schritten, Browser-UI, Importen, Prozesslogik, Sensorpfaden und Fermenter-Abläufen auf dem echten Testgerät."
        },
        "release-core": {
            "title": "Release Core",
            "description": "Prüft Build, Package, Flash, Restore und zentrale Importpfade."
        },
        "support-core": {
            "title": "Support Core",
            "description": "Kompakter Kernlauf für Baseline, Browser-Grundpfade, Importe und zentrale Gerätefunktionen."
        },
        "diagnostic": {
            "title": "Diagnostic",
            "description": "Gezielte Diagnose-Suite für API, Debug-Snapshots, Controller-Deck und Safety-Checks."
        },
        "browser-smoke-suite": {
            "title": "Browser Smoke",
            "description": "Prüft das echte WebIf im Browser: Reload, Modals, SSE, View-Switch und Request-Budgets."
        },
        "runner-plain-core": {
            "title": "Runner Plain Core",
            "description": "Kleiner, gerätezentrierter Testlauf für einen schnellen Sanity-Check ohne vollständige Release-Kette."
        },
        "full-regression": {
            "title": "Full Regression",
            "description": "Breiter interner Sammellauf über mehrere Teil-Suiten."
        },
        "local-regression": {
            "title": "Local Regression",
            "description": "Lokaler Sammellauf für Entwicklertests vor einem größeren offiziellen Run."
        },
        "fermenter-core": {
            "title": "Fermenter Core",
            "description": "Prüft Fermenter-Regelung, Step-Übergänge, Rampen und Resume-Verhalten."
        },
        "host-stability-current": {
            "title": "Host Stability",
            "description": "Langer Stabilitätslauf für Host- und Runner-Infrastruktur."
        },
    }
    normalized = str(suite_id or "").strip()
    if normalized in known:
        return known[normalized]
    groups_label = ", ".join(groups[:4]) if groups else "allgemeine Testbereiche"
    return {
        "title": pretty_label(normalized or "suite"),
        "description": f"Suite mit {item_count} Testschritten. Deckt vor allem folgende Bereiche ab: {groups_label}."
    }


def format_test_runner_counts(counts: dict[str, Any]) -> str:
    ordered = ["total", "pass", "warn", "fail", "skip"]
    parts: list[str] = []
    for key in ordered:
        value = counts.get(key)
        if isinstance(value, int):
            parts.append(f"{key.upper()}={value}")
    return ", ".join(parts) if parts else "-"


def build_test_runner_results_markdown(payload: dict[str, Any]) -> str:
    lines = ["## Results"]
    status = str(payload.get("status") or "").strip().upper() or "-"
    counts = payload.get("counts") if isinstance(payload.get("counts"), dict) else {}
    summary = str(payload.get("summary") or "").strip()
    lines.append(f"Status: {status}")
    if counts:
        lines.append(f"Counts: {format_test_runner_counts(counts)}")
    if summary:
        lines.append(f"Summary: {summary}")
    items = payload.get("items")
    if isinstance(items, list):
        lines.append("")
        lines.append("| # | Test | Result |")
        lines.append("| - | ---- | ------ |")
        for index, item in enumerate(items, start=1):
            title = str(item.get("title") or item.get("id") or "-").strip() or "-"
            result = str(item.get("status") or "-").strip().upper() or "-"
            safe_title = title.replace("|", "\\|")
            safe_result = result.replace("|", "\\|")
            lines.append(f"| {index} | {safe_title} | {safe_result} |")
    return "\n".join(lines)


def detect_test_runner_environment() -> dict[str, Any]:
    tasks_dir = first_existing_dir(test_runner_dir_candidates("tasks"), "test-automation")
    tools_dir = first_existing_dir(test_runner_dir_candidates("tools"), "test-runner")
    reasons: list[str] = []

    if tasks_dir is None:
        reasons.append("tasks/test-automation not found")
    if tools_dir is None:
        reasons.append("tools/test-runner not found")

    suites: list[dict[str, Any]] = []
    package_meta: dict[str, Any] | None = None
    node_version = ""

    if tasks_dir is not None:
        for required in ("README.md", "ACTIVE.md"):
            if not (tasks_dir / required).is_file():
                reasons.append(f"missing {required} in tasks/test-automation")

    if tools_dir is not None:
        package_path = tools_dir / "package.json"
        index_path = tools_dir / "src" / "index.js"
        if not package_path.is_file():
            reasons.append("missing tools/test-runner/package.json")
        if not index_path.is_file():
            reasons.append("missing tools/test-runner/src/index.js")
        try:
            if package_path.is_file():
                package_meta = json.loads(package_path.read_text(encoding="utf-8"))
        except Exception as exc:  # noqa: BLE001
            reasons.append(f"invalid package.json: {exc}")
        for cfg_path in sorted(tools_dir.glob("*-config.json")):
            try:
                payload = json.loads(cfg_path.read_text(encoding="utf-8"))
            except Exception:
                continue
            items = payload.get("items")
            if not isinstance(items, list) or not items:
                continue
            suite_id = cfg_path.stem.replace("-config", "")
            public_name = str(payload.get("publicSuiteName") or "").strip()
            groups = sorted({str(item.get("publicGroup") or "").strip() for item in items if str(item.get("publicGroup") or "").strip()})
            suite_info = describe_test_runner_suite(suite_id, len(items), groups)
            suites.append(
                {
                    "id": suite_id,
                    "label": pretty_label(public_name or suite_id),
                    "config_path": str(cfg_path.resolve()),
                    "filename": cfg_path.name,
                    "suite_name": public_name or suite_id,
                    "item_count": len(items),
                    "groups": groups,
                    "info_title": suite_info["title"],
                    "info_description": suite_info["description"],
                }
            )
        if not suites:
            reasons.append("no valid *-config.json suites found in tools/test-runner")
        try:
            node_output = subprocess.check_output(
                ["node", "--version"],
                cwd=str(tools_dir),
                text=True,
                timeout=5,
            )
            node_version = node_output.strip()
        except Exception as exc:  # noqa: BLE001
            reasons.append(f"node runtime not available: {exc}")

    return {
        "enabled": not reasons,
        "reasons": reasons,
        "tasks_dir": str(tasks_dir.resolve()) if tasks_dir else "",
        "tools_dir": str(tools_dir.resolve()) if tools_dir else "",
        "package": package_meta or {},
        "node_version": node_version,
        "suites": suites,
    }


def fetch_public_test_results() -> dict[str, Any]:
    url = "https://raw.githubusercontent.com/InnuendoPi/Brautomat32/main/TEST-RESULTS.md"
    req = request.Request(url, headers={"User-Agent": "Brautomat32-ServiceTool"})
    with request.urlopen(req, timeout=10) as resp:
        content = resp.read().decode("utf-8", errors="replace")
    return {"url": url, "content": content}


# ---------------------------------------------------------------------------
# App configuration (config.json)
# ---------------------------------------------------------------------------
def default_config() -> dict[str, Any]:
    return {
        "service_tool_version": SERVICE_TOOL_VERSION,
        "language": "en",
        "appearance": "light",
        "debug_output": False,
        "device_url": DEFAULT_DEVICE_URL,
        "package_source": "release",
        "package_ref": "",
        "package_dir": REMOTE_PACKAGES["release"]["base_url"],
        "open_package_dir": str(APP_ROOT),
        "inventory_root": str(DEFAULT_INVENTORY_DIR),
        "explorer_folders": [],
        "baud_rate": 460800,
        "serial_baud_rate": 115200,
        "serial_port": "",
        "show_start": True,
        "profiles_enabled": False,
        "device_profiles": [],
        "active_device_id": "",
        "telegraf": default_telegraf_config(),
        "recipe_sources": recipe_defaults(),
    }


def load_app_config() -> dict[str, Any]:
    config = default_config()
    raw = load_config(CONFIG_FILE)
    config.update({k: v for k, v in raw.items() if k in config})
    if "profiles_enabled" not in raw:
        config["profiles_enabled"] = bool(config["device_profiles"])
        if config["device_url"] in ("http://brautomat", "http://brautomat/") and not config["device_profiles"]:
            config["device_url"] = DEFAULT_DEVICE_URL
    if config.get("appearance") not in ("light", "dark", "system"):
        config["appearance"] = "light"
    legacy_package_dir = str(raw.get("package_dir", "")).strip()
    if not config.get("open_package_dir") and legacy_package_dir and not legacy_package_dir.startswith(("http://", "https://")):
        config["open_package_dir"] = legacy_package_dir
    if (config.get("service_tool_version") != SERVICE_TOOL_VERSION or any(k not in raw for k in config)
            or config["device_url"] != raw.get("device_url")):
        config["service_tool_version"] = SERVICE_TOOL_VERSION
        save_app_config(config)
    return config


def save_app_config(config: dict[str, Any]) -> dict[str, Any]:
    merged = default_config()
    merged.update({k: v for k, v in config.items() if k in merged})
    if merged.get("appearance") not in ("light", "dark", "system"):
        merged["appearance"] = "light"
    # Recipe sources have their own API; stale general settings must not replace them.
    merged["recipe_sources"] = load_config(CONFIG_FILE)["recipe_sources"]
    # Existing controls still edit the active connection; keep its profile in sync.
    for profile in merged["device_profiles"]:
        if merged["profiles_enabled"] and profile["id"] == merged["active_device_id"]:
            profile["url"] = merged["device_url"]
            profile["port"] = merged["serial_port"]
    merged["inventory_root"] = normalize_inventory_root(merged.get("inventory_root", ""))
    telegraf = default_telegraf_config()
    if isinstance(merged.get("telegraf"), dict):
        telegraf.update({k: v for k, v in merged["telegraf"].items() if k in telegraf})
    for target in ("csv", "influxdb", "postgres", "mysql", "mqtt"):
        if isinstance(telegraf.get(target), dict):
            defaults = default_telegraf_config()[target]
            defaults.update(telegraf[target])
            telegraf[target] = defaults
    if not telegraf.get("save_passwords"):
        for target, field_name in (("influxdb", "token"), ("postgres", "password"), ("mysql", "password"), ("mqtt", "password")):
            telegraf[target][field_name] = ""
    merged["telegraf"] = telegraf
    write_config(CONFIG_FILE, merged)
    return merged


def public_app_config(config):
    # Brewfather credentials are handled exclusively by the masked designer API.
    return {key: value for key, value in config.items() if key != "recipe_sources"}


def designer_profile(config: dict) -> str:
    # Keep the last selected profile for reactivation, never reuse its snapshot in direct mode.
    if config.get("profiles_enabled") is False and config.get("device_profiles"):
        return "direct"
    return str(config.get("active_device_id") or "primary")


def configured_device_profiles(config: dict[str, Any]) -> list[dict[str, str]]:
    return config.get("device_profiles") or [{
        "id": "primary", "url": config["device_url"], "port": config["serial_port"],
    }]


def change_device_profile(data: dict[str, Any]) -> dict[str, Any]:
    """Change saved connections only; never open a port or contact a device."""
    if MIGRATION_LOCK.locked() or STATE.serial_access_lock.locked() or any(j["status"] in ("queued", "running") for j in STATE.jobs.snapshot()):
        raise ValueError("Geräteprofil erst nach Abschluss des laufenden Auftrags ändern.")
    if any(session and session.snapshot().get("running") for session in (STATE.serial, STATE.telegraf, STATE.test_runner)):
        raise ValueError("Vor dem Profilwechsel Serial Monitor, Telegraf und Test Runner beenden.")
    config = load_app_config()
    action = data.get("action")
    if action == "mode":
        enabled = data.get("enabled")
        if not isinstance(enabled, bool):
            raise ValueError("Profilmodus benötigt einen Wahrheitswert.")
        if enabled and config["device_profiles"]:
            saved = next((p for p in config["device_profiles"] if p["id"] == config["active_device_id"]),
                         config["device_profiles"][0])
            config.update(active_device_id=saved["id"], device_url=saved["url"], serial_port=saved["port"])
        config["profiles_enabled"] = enabled
        return save_app_config(config)
    profiles = [dict(p) for p in configured_device_profiles(config)]
    active = config.get("active_device_id") or profiles[0]["id"]
    identity = str(data.get("id", active))
    if action in ("add", "update"):
        url = str(data.get("url", "")).strip().rstrip("/")
        port = str(data.get("port", "")).strip()
        parsed = parse.urlsplit(url)
        if not port or parsed.scheme not in ("http", "https") or not parsed.hostname or parsed.username or parsed.password:
            raise ValueError("COM-Port und gültige Geräte-URL (http:// oder https://) eingeben.")
        try:
            parsed.port
        except ValueError as exc:
            raise ValueError("Ungültiger Port in der Geräte-URL.") from exc
        name = str(data.get("name", "")).strip()
        if len(name) > 80 or any(ord(char) < 32 for char in name):
            raise ValueError("Profilname darf höchstens 80 Zeichen und keine Steuerzeichen enthalten.")
        if action == "add":
            if len(profiles) >= 20:
                raise ValueError("Maximal 20 Geräteprofile möglich.")
            if not config.get("device_profiles") and not profiles[0]["port"]:
                profiles = []
            identity = uuid.uuid4().hex
            profiles.append({"id": identity, "name": name, "port": port, "url": url})
        else:
            match = next((p for p in profiles if p["id"] == identity), None)
            if match is None:
                raise ValueError("Unbekanntes Geräteprofil.")
            match.update(port=port, url=url)
            if "name" in data:
                match["name"] = name
        if action == "add":
            active = identity
    elif action == "select":
        active = identity
    elif action == "remove":
        if not any(p["id"] == identity for p in profiles):
            raise ValueError("Unbekanntes Geräteprofil.")
        profiles = [p for p in profiles if p["id"] != identity]
        if not profiles:
            defaults = default_config()
            config.update(device_profiles=[], active_device_id="",
                          device_url=defaults["device_url"], serial_port=defaults["serial_port"])
            return save_app_config(config)
        if active == identity:
            active = profiles[0]["id"]
    else:
        raise ValueError("Unbekannte Profilaktion.")
    chosen = next((p for p in profiles if p["id"] == active), None)
    if chosen is None:
        raise ValueError("Unbekanntes Geräteprofil.")
    config.update(device_profiles=profiles, active_device_id=active, profiles_enabled=True,
                  device_url=chosen["url"], serial_port=chosen["port"])
    return save_app_config(config)


def normalize_inventory_root(path_value: Any) -> str:
    raw = str(path_value or "").strip()
    if not raw:
        return str(DEFAULT_INVENTORY_DIR)
    return str(pathlib.Path(raw).expanduser())


def inventory_root_dir(config: dict[str, Any] | None = None) -> pathlib.Path:
    if config is None:
        try:
            config = load_app_config()
        except Exception:
            config = default_config()
    return pathlib.Path(normalize_inventory_root(config.get("inventory_root", "")))


def now_iso() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


# ---------------------------------------------------------------------------
# Version comparison, URL, and logging/network helpers
# ---------------------------------------------------------------------------
def sanitize_version_for_filename(version: str) -> str:
    raw = str(version or "").strip()
    if not raw:
        return "unknown"
    match = re.search(r"(\d+)\.(\d+)\.(\d+)", raw)
    version_part = "-".join(match.groups()) if match else "unknown"
    lowered = raw.lower()
    suffix = ""
    if "develop" in lowered or "dev" in lowered:
        suffix = "-develop"
    elif "release" in lowered:
        suffix = "-release"
    return f"{version_part}{suffix}"


def parse_version_tuple(version: str) -> tuple[int, int, int] | None:
    match = re.search(r"(\d+)\.(\d+)(?:\.(\d+))?", str(version or "").strip())
    if not match:
        return None
    return (int(match.group(1)), int(match.group(2)), int(match.group(3) or "0"))


def compare_versions(left: str, right: str) -> int:
    left_tuple = parse_version_tuple(left) or (0, 0, 0)
    right_tuple = parse_version_tuple(right) or (0, 0, 0)
    return (left_tuple > right_tuple) - (left_tuple < right_tuple)


def require_version_tuple(version: str, context: str) -> tuple[int, int, int]:
    parsed = parse_version_tuple(version)
    if not parsed:
        raise RuntimeError(f"{context}: unable to parse firmware version '{version}'")
    return parsed


def version_label(version_tuple: tuple[int, int, int]) -> str:
    major, minor, patch = version_tuple
    return f"{major}.{minor}.{patch}"


def version_line_label(version_tuple: tuple[int, int, int]) -> str:
    major, minor, _patch = version_tuple
    return f"{major}.{minor}.x"


def preferred_url(port: int) -> str:
    return f"http://{SERVICE_HOSTNAME}:{port}"


def fallback_url(port: int) -> str:
    return f"http://127.0.0.1:{port}"


def log_runtime_error(message: str) -> None:
    try:
        ensure_runtime_dirs()
        with (LOG_DIR / "service-tool-runtime.log").open("a", encoding="utf-8") as handle:
            handle.write(f"[{now_iso()}] {message}\n")
    except Exception:
        pass


def ssl_context() -> ssl.SSLContext | None:
    if certifi is None:
        return None
    try:
        return ssl.create_default_context(cafile=certifi.where())
    except Exception:
        return None


def hostname_resolves_to_loopback(name: str) -> bool:
    try:
        resolved = socket.gethostbyname(name)
        return resolved == "127.0.0.1"
    except Exception:
        return False


def hostname_resolves(name: str) -> bool:
    try:
        socket.gethostbyname(name)
        return True
    except Exception:
        return False


def detect_local_advertise_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.connect(("8.8.8.8", 80))
            ip = sock.getsockname()[0]
            if ip and not ip.startswith("127."):
                return ip
    except Exception:
        pass
    return "127.0.0.1"


# ---------------------------------------------------------------------------
# mDNS discovery
# ---------------------------------------------------------------------------
class MdnsAdvertiser:
    """Advertises this ServiceTool instance as `serviceBrautomat32.local` via zeroconf."""

    def __init__(self, hostname: str, port: int) -> None:
        self.hostname = hostname.rstrip(".")
        self.port = port
        self.ip = detect_local_advertise_ip()
        self.zeroconf: Zeroconf | None = None
        self.info: ServiceInfo | None = None
        self.active = False

    def start(self) -> bool:
        if Zeroconf is None or ServiceInfo is None:
            return False
        try:
            service_type = "_http._tcp.local."
            service_name = f"Brautomat32 ServiceTool.{service_type}"
            server_name = f"{self.hostname}."
            self.info = ServiceInfo(
                type_=service_type,
                name=service_name,
                server=server_name,
                port=self.port,
                addresses=[socket.inet_aton(self.ip)],
                properties={"path": "/", "tool": "Brautomat32ServiceTool"},
            )
            self.zeroconf = Zeroconf(ip_version=IPVersion.V4Only)
            self.zeroconf.register_service(self.info)
            self.active = True
            return True
        except Exception:
            self.stop()
            return False

    def stop(self) -> None:
        if self.zeroconf and self.info:
            try:
                self.zeroconf.unregister_service(self.info)
            except Exception:
                pass
        if self.zeroconf:
            try:
                self.zeroconf.close()
            except Exception:
                pass
        self.zeroconf = None
        self.info = None
        self.active = False


# ---------------------------------------------------------------------------
# Device HTTP client
# Plain urllib.request wrappers used to talk to the Brautomat32 device's own
# HTTP API (config, filesystem, WiFi, telemetry, reboot, ...). No `requests`
# dependency; try_base_urls() adds the ESP32 AP-mode IP as a fallback target.
# ---------------------------------------------------------------------------
def normalize_base_url(base_url: str) -> str:
    value = (base_url or "").strip()
    if not value:
        raise ValueError("Device URL missing")
    if not value.startswith(("http://", "https://")):
        value = f"http://{value}"
    return value.rstrip("/")


def pinned_http_url(base_url: str, resolved_ip: str | None) -> str:
    """Keep the verified IPv4 address for a multi-step ESP operation. Preserve TLS hostnames."""
    base = normalize_base_url(base_url)
    parts = parse.urlsplit(base)
    if parts.scheme != "http" or not resolved_ip:
        return base
    host = str(ipaddress.IPv4Address(resolved_ip))
    return parts._replace(netloc=host + (f":{parts.port}" if parts.port else "")).geturl()


def candidate_base_urls(base_url: str) -> list[str]:
    primary = normalize_base_url(base_url)
    candidates = [primary]
    try:
        ipaddress.ip_address(parse.urlsplit(primary).hostname or "")
    except ValueError:
        pass
    else:
        return candidates
    config = load_app_config()
    # An unrelated access point must not answer on behalf of a bound device.
    if config.get("profiles_enabled") and config.get("device_profiles"):
        return candidates
    ap_fallback = "http://192.168.4.1"
    if primary != ap_fallback:
        candidates.append(ap_fallback)
    return candidates


def is_connection_failure(exc: Exception) -> bool:
    if isinstance(exc, error.HTTPError):
        return False
    if isinstance(exc, error.URLError):
        reason = getattr(exc, "reason", None)
        if isinstance(reason, Exception) and reason is not exc:
            return is_connection_failure(reason)
        reason_text = str(reason or exc).lower()
        return any(
            marker in reason_text
            for marker in (
                "timed out",
                "timeout",
                "connection refused",
                "connection reset",
                "connection aborted",
                "name or service not known",
                "nodename nor servname provided",
                "getaddrinfo failed",
                "temporary failure in name resolution",
                "network is unreachable",
                "no route to host",
            )
        )
    return isinstance(
        exc,
        (
            TimeoutError,
            socket.timeout,
            socket.gaierror,
            ConnectionRefusedError,
            ConnectionResetError,
            ConnectionAbortedError,
            BrokenPipeError,
            http.client.RemoteDisconnected,
            http.client.BadStatusLine,
        ),
    )


def try_base_urls(base_url: str, action):
    """Explicit discovery only. Never change host during a device operation."""
    last_error: Exception | None = None
    candidates = candidate_base_urls(base_url)
    for index, candidate in enumerate(candidates):
        try:
            return candidate, action(candidate)
        except Exception as exc:  # noqa: BLE001
            last_error = exc
            if index >= len(candidates) - 1 or not is_connection_failure(exc):
                raise
    if last_error is None:
        raise RuntimeError("No device URL candidates available")
    raise last_error


GITHUB_JSON_LOCK = threading.Lock()
GITHUB_JSON_CACHE: dict[str, tuple[float, bytes]] = {}
GITHUB_RETRY_AT = 0.0
GITHUB_JSON_TTL = 15 * 60
GITHUB_COMMIT_JSON_TTL = 24 * 60 * 60
GITHUB_JSON_CACHE_LIMIT = 512


def github_limit_error(url: str) -> error.HTTPError:
    seconds = max(1, int(GITHUB_RETRY_AT - time.time()) + 1)
    reset = time.strftime("%H:%M:%S", time.localtime(GITHUB_RETRY_AT))
    return error.HTTPError(url, 429,
                           f"GitHub API limit: retry at {reset} (in {seconds} s)", {}, None)


def json_request(url: str, timeout: float = 12.0) -> Any:
    global GITHUB_RETRY_AT

    def fetch() -> bytes:
        req = request.Request(url, method="GET")
        with request.urlopen(req, timeout=timeout, context=ssl_context()) as response:
            return response.read()

    location = parse.urlparse(url)
    if location.hostname not in ("api.github.com", "raw.githubusercontent.com"):
        return json.loads(fetch().decode("utf-8", errors="replace"))
    api_request = location.hostname == "api.github.com"
    ref = parse.parse_qs(location.query).get("ref", [""])[0]
    pinned = bool(re.search(r"/[0-9a-f]{40}(?:/|$)", location.path) or re.fullmatch(r"[0-9a-f]{40}", ref))
    ttl = GITHUB_COMMIT_JSON_TTL if pinned else GITHUB_JSON_TTL
    # Coalesce concurrent GitHub loads, including raw manifests. Device requests
    # and failed responses are never cached. Return a fresh object to each caller.
    with GITHUB_JSON_LOCK:
        now = time.time()
        cached = GITHUB_JSON_CACHE.get(url)
        if cached and cached[0] > now:
            return json.loads(cached[1])
        if api_request and GITHUB_RETRY_AT > now:
            raise github_limit_error(url)
        try:
            data = fetch()
        except error.HTTPError as exc:
            headers = exc.headers or {}
            limited = exc.code == 429 or (exc.code == 403 and (
                headers.get("X-RateLimit-Remaining") == "0" or headers.get("Retry-After")))
            if not limited or not api_request:
                raise
            try:
                retry = float(headers.get("Retry-After", "0"))
                reset = float(headers.get("X-RateLimit-Reset", "0"))
            except (TypeError, ValueError):
                retry, reset = 60.0, 0.0
            GITHUB_RETRY_AT = max(time.time() + max(retry, 60 if reset <= time.time() else 1), reset)
            exc.close()
            raise github_limit_error(url) from exc
        result = json.loads(data.decode("utf-8", errors="replace"))
        for key, value in list(GITHUB_JSON_CACHE.items()):
            if value[0] <= now:
                del GITHUB_JSON_CACHE[key]
        if len(GITHUB_JSON_CACHE) >= GITHUB_JSON_CACHE_LIMIT:
            GITHUB_JSON_CACHE.pop(next(iter(GITHUB_JSON_CACHE)))
        GITHUB_JSON_CACHE[url] = (time.time() + ttl, json.dumps(result).encode("utf-8"))
        return result


def post_empty(url: str, timeout: float = 20.0) -> str:
    req = request.Request(url, data=b"", method="POST")
    with request.urlopen(req, timeout=timeout, context=ssl_context()) as response:
        return response.read().decode("utf-8", errors="replace")


def is_disruptive_post_accept_error(exc: Exception) -> bool:
    if isinstance(exc, error.HTTPError):
        return False
    if isinstance(
        exc,
        (
            TimeoutError,
            socket.timeout,
            ConnectionResetError,
            BrokenPipeError,
            http.client.RemoteDisconnected,
        ),
    ):
        return True
    if isinstance(exc, error.URLError):
        reason = getattr(exc, "reason", None)
        if isinstance(
            reason,
            (
                TimeoutError,
                socket.timeout,
                ConnectionResetError,
                BrokenPipeError,
                http.client.RemoteDisconnected,
            ),
        ):
            return True
        return "timed out" in str(exc).lower()
    return False


def post_disruptive_empty(url: str, timeout: float = 45.0) -> str:
    try:
        return post_empty(url, timeout=timeout)
    except Exception as exc:
        if not is_disruptive_post_accept_error(exc):
            raise
        return f"accepted without final HTTP response: {exc}"


def post_json(url: str, payload: dict[str, Any], timeout: float = 20.0) -> str:
    body = json.dumps(payload).encode("utf-8")
    req = request.Request(
        url,
        data=body,
        method="POST",
        headers={"Content-Type": "application/json"},
    )
    with request.urlopen(req, timeout=timeout, context=ssl_context()) as response:
        return response.read().decode("utf-8", errors="replace")


def post_form(url: str, payload: dict[str, Any], timeout: float = 20.0) -> str:
    body = parse.urlencode(payload).encode("utf-8")
    req = request.Request(
        url,
        data=body,
        method="POST",
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    with request.urlopen(req, timeout=timeout, context=ssl_context()) as response:
        return response.read().decode("utf-8", errors="replace")


def put_form(url: str, payload: dict[str, Any], timeout: float = 20.0) -> str:
    body = parse.urlencode(payload).encode("utf-8")
    req = request.Request(
        url,
        data=body,
        method="PUT",
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    with request.urlopen(req, timeout=timeout, context=ssl_context()) as response:
        return response.read().decode("utf-8", errors="replace")


def download_bytes(url: str, timeout: float = 20.0) -> bytes:
    def fetch(headers):
        req = request.Request(url, method="GET", headers=headers)
        with request.urlopen(req, timeout=timeout, context=ssl_context()) as response:
            return response.read(), response.headers
    return github_file_cache.download(url, CACHE_DIR / "github-files", fetch)


def build_multipart_payload(
    field_name: str,
    filename: str,
    content: bytes,
    content_type: str = "application/octet-stream",
) -> tuple[bytes, str]:
    boundary = f"----BrautomatServiceTool{uuid.uuid4().hex}"
    header = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="{field_name}"; filename="{filename}"\r\n'
        f"Content-Type: {content_type}\r\n\r\n"
    ).encode("utf-8")
    footer = f"\r\n--{boundary}--\r\n".encode("utf-8")
    return header + content + footer, boundary


def post_multipart(
    url: str,
    field_name: str,
    filename: str,
    content: bytes,
    timeout: float = 120.0,
    content_type: str = "application/octet-stream",
) -> str:
    payload, boundary = build_multipart_payload(field_name, filename, content, content_type)
    req = request.Request(
        url,
        data=payload,
        method="POST",
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    )
    with request.urlopen(req, timeout=timeout, context=ssl_context()) as response:
        return response.read().decode("utf-8", errors="replace")


def post_file_to_fs(base_url: str, target_path: str, content: bytes, timeout: float = 120.0) -> str:
    mime = mimetypes.guess_type(target_path)[0] or "application/octet-stream"
    return post_multipart(
        f"{normalize_base_url(base_url)}/edit",
        "data",
        target_path,
        content,
        timeout=timeout,
        content_type=mime,
    )


def delete_fs_path(base_url: str, target_path: str, timeout: float = 30.0) -> str:
    body = parse.urlencode({"path": target_path}).encode("utf-8")
    req = request.Request(
        f"{normalize_base_url(base_url)}/edit",
        data=body,
        method="DELETE",
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    with request.urlopen(req, timeout=timeout, context=ssl_context()) as response:
        return response.read().decode("utf-8", errors="replace")


def download_fs_file(base_url: str, target_path: str, timeout: float = 60.0) -> bytes:
    url = f"{normalize_base_url(base_url)}/download?file={parse.quote(target_path, safe='/')}"
    return download_bytes(url, timeout=timeout)


# ---------------------------------------------------------------------------
# Serial port access
# Primary path uses pyserial; run_powershell_json() backs the fallback path
# used when pyserial is unavailable (drives System.IO.Ports.SerialPort via a
# PowerShell subprocess instead).
# ---------------------------------------------------------------------------
def run_powershell_json(command: str) -> Any:
    # Capture raw bytes and decode ourselves. text=True would decode with the
    # locale default (cp1252 on a German Windows), where bytes like 0x81 are
    # undefined -> the subprocess reader thread dies with UnicodeDecodeError as
    # soon as a device name contains a non-ASCII character (e.g. "ü" in a
    # Win32_PnPEntity name). Windows PowerShell 5.1 writes redirected output in
    # the OEM code page (cp850, where 0x81 == "ü"), while PowerShell 7 writes
    # UTF-8. Try UTF-8, then the OEM code page, and only then fall back to a
    # lossy decode so a single odd byte never aborts device enumeration.
    completed = subprocess.run(
        ["powershell", "-NoProfile", "-Command", command],
        capture_output=True,
        cwd=str(DATA_ROOT),
        timeout=15,
    )
    if completed.returncode != 0:
        raise RuntimeError(_decode_powershell(completed.stderr).strip() or _decode_powershell(completed.stdout).strip() or "PowerShell failed")
    text = _decode_powershell(completed.stdout).strip()
    return json.loads(text) if text else []


def _decode_powershell(raw: bytes) -> str:
    for encoding in ("utf-8", "oem"):
        try:
            return raw.decode(encoding)
        except (UnicodeDecodeError, LookupError):
            continue
    return raw.decode("utf-8", errors="replace")


def has_pyserial() -> bool:
    return serial is not None and list_ports is not None


def normalize_serial_port_name(port: str) -> str:
    value = str(port or "").strip()
    if platform.system().lower() == "darwin" and value.startswith("/dev/tty."):
        candidate = "/dev/cu." + value[len("/dev/tty.") :]
        if pathlib.Path(candidate).exists():
            return candidate
    return value


def open_serial_port(port: str, baud: int, timeout: float = 0.5, write_timeout: float = 2.0) -> Any:
    if serial is None:
        raise RuntimeError("pyserial not available")
    handle = serial.Serial()
    handle.port = normalize_serial_port_name(port)
    handle.baudrate = int(baud)
    handle.timeout = timeout
    handle.write_timeout = write_timeout
    handle.bytesize = serial.EIGHTBITS
    handle.parity = serial.PARITY_NONE
    handle.stopbits = serial.STOPBITS_ONE
    handle.xonxoff = False
    handle.rtscts = False
    handle.dsrdtr = False
    handle.dtr = False
    handle.rts = False
    handle.open()
    return handle


def reset_serial_device(handle: Any, delay_ms: int = 180) -> None:
    try:
        handle.dtr = False
        handle.rts = False
        time.sleep(0.2)
        handle.reset_input_buffer()
    except Exception:
        return
    try:
        handle.dtr = True
        handle.rts = True
        time.sleep(delay_ms / 1000.0)
        handle.dtr = False
        handle.rts = False
        time.sleep(0.22)
    except Exception:
        pass


def read_serial_line(handle: Any) -> str:
    raw = handle.readline()
    if not raw:
        return ""
    if isinstance(raw, bytes):
        return raw.decode("utf-8", errors="replace").strip()
    return str(raw).strip()


def fallback_serial_ports() -> list[dict[str, str]]:
    system = platform.system().lower()
    patterns: list[str] = []
    if system == "darwin":
        patterns = ["/dev/cu.*", "/dev/tty.*"]
    elif system == "linux":
        patterns = ["/dev/ttyUSB*", "/dev/ttyACM*", "/dev/serial/by-id/*"]
    else:
        return []

    ports: list[dict[str, str]] = []
    seen: set[str] = set()
    for pattern in patterns:
        for candidate in sorted(pathlib.Path("/").glob(pattern.lstrip("/")), key=lambda item: str(item).lower()):
            port_name = normalize_serial_port_name(str(candidate))
            if not port_name or port_name in seen:
                continue
            seen.add(port_name)
            ports.append(
                {
                    "port": port_name,
                    "name": candidate.name,
                    "deviceId": port_name,
                }
            )
    return ports


def list_serial_ports() -> list[dict[str, str]]:
    if has_pyserial():
        ports: list[dict[str, str]] = []
        seen: set[str] = set()
        for info in sorted(list_ports.comports(), key=lambda item: (item.device or "").lower()):
            port_name = normalize_serial_port_name(info.device)
            if not port_name or port_name in seen:
                continue
            seen.add(port_name)
            details = [str(info.description or "").strip(), str(info.manufacturer or "").strip()]
            label = " | ".join(part for part in details if part and part.lower() != "n/a") or port_name
            hardware = str(info.hwid or "").strip()
            ports.append(
                {
                    "port": port_name,
                    "name": label,
                    "deviceId": hardware or port_name,
                }
            )
        if ports:
            return ports
        return fallback_serial_ports()

    if platform.system().lower() != "windows":
        return fallback_serial_ports()

    command = r"""
$ports = Get-CimInstance Win32_PnPEntity |
  Where-Object { $_.Name -match '\(COM\d+\)' } |
  ForEach-Object {
    $match = [regex]::Match($_.Name, '\((COM\d+)\)')
    [pscustomobject]@{
      port = $match.Groups[1].Value
      name = $_.Name
      deviceId = $_.DeviceID
    }
  } |
  Sort-Object port
$ports | ConvertTo-Json -Compress
"""
    result = run_powershell_json(command)
    if isinstance(result, dict):
        return [result]
    return result or []


def host_wifi_scan() -> dict[str, Any]:
    completed = subprocess.run(
        ["netsh", "wlan", "show", "networks", "mode=bssid"],
        capture_output=True,
        text=True,
        cwd=str(DATA_ROOT),
        timeout=15,
        encoding="utf-8",
        errors="replace",
    )
    raw_text = "\n".join(part for part in [completed.stdout, completed.stderr] if part).strip()

    networks: list[str] = []
    for line in raw_text.splitlines():
        match = re.match(r"^\s*SSID\s+\d+\s*:\s*(.*)$", line.strip(), re.IGNORECASE)
        if not match:
            continue
        ssid = match.group(1).strip()
        if ssid and ssid not in networks:
            networks.append(ssid)

    return {
        "status": "done" if networks else "empty",
        "transport": "host",
        "source": "windows-host-scan",
        "message": "" if networks else "no-networks-found",
        "networks": networks,
    }


# ---------------------------------------------------------------------------
# Firmware package catalog, esptool/Telegraf tool provisioning, self-update
# Covers: remote firmware package discovery/download (release/development/
# special), on-demand download+caching of the esptool and Telegraf binaries,
# and the ServiceTool's own self-update flow (checks version.json on GitHub,
# downloads+verifies the release ZIP, and on Windows can self-replace the
# running executable).
# ---------------------------------------------------------------------------
def github_raw_language_base(ref: str) -> str:
    clean_ref = str(ref or "").strip()
    if not clean_ref:
        raise ValueError("Package ref missing")
    return f"https://raw.githubusercontent.com/InnuendoPi/Brautomat32/{clean_ref}/"


def github_language_catalog_url(ref: str) -> str:
    clean_ref = str(ref or "").strip()
    if not clean_ref:
        raise ValueError("Package ref missing")
    return f"https://api.github.com/repos/InnuendoPi/Brautomat32/contents/language?ref={clean_ref}"


def github_version_json_url(ref: str) -> str:
    clean_ref = str(ref or "").strip()
    if not clean_ref:
        raise ValueError("Package ref missing")
    return f"https://raw.githubusercontent.com/InnuendoPi/Brautomat32/{clean_ref}/version.json"


def remote_language_catalog_url(key: str) -> str:
    package = REMOTE_PACKAGES.get(key)
    if not package:
        raise ValueError(f"Unknown package source: {key}")
    if key == "special":
        raise ValueError("Special Version requires explicit ref")
    return f"https://api.github.com/repos/InnuendoPi/Brautomat32/contents/language?ref={package['branch']}"


def esptool_platform_asset(version: str = ESPTOOL_VERSION) -> tuple[str, str, str]:
    system = platform.system().lower()
    machine = platform.machine().lower()

    if system == "windows":
        if machine in {"amd64", "x86_64"}:
            return (f"esptool-v{version}-windows-amd64.zip", "esptool-windows-amd64", "esptool.exe")
        raise RuntimeError(f"Unsupported Windows architecture for esptool: {machine}")

    if system == "darwin":
        if machine in {"arm64", "aarch64"}:
            return (f"esptool-v{version}-macos-arm64.tar.gz", "esptool-macos-arm64", "esptool")
        if machine in {"x86_64", "amd64"}:
            return (f"esptool-v{version}-macos-amd64.tar.gz", "esptool-macos-amd64", "esptool")
        raise RuntimeError(f"Unsupported macOS architecture for esptool: {machine}")

    if system == "linux":
        if machine in {"x86_64", "amd64"}:
            return (f"esptool-v{version}-linux-amd64.tar.gz", "esptool-linux-amd64", "esptool")
        if machine in {"armv7l", "armv7"}:
            return (f"esptool-v{version}-linux-armv7.tar.gz", "esptool-linux-armv7", "esptool")
        if machine in {"aarch64", "arm64"}:
            return (f"esptool-v{version}-linux-aarch64.tar.gz", "esptool-linux-aarch64", "esptool")
        raise RuntimeError(f"Unsupported Linux architecture for esptool: {machine}")

    raise RuntimeError(f"Unsupported platform for esptool: {platform.system()} {platform.machine()}")


def esptool_cached_dir(version: str = ESPTOOL_VERSION) -> pathlib.Path:
    _, extracted_dir_name, _ = esptool_platform_asset(version)
    return TOOLS_CACHE_DIR / f"esptool-v{version}" / extracted_dir_name


def esptool_executable_name() -> str:
    _, _, executable = esptool_platform_asset()
    return executable


def bundled_esptool_path() -> pathlib.Path | None:
    executable = "esptool.exe" if platform.system().lower() == "windows" else "esptool"
    candidate = LOCAL_ESPTOOL_DIR / executable
    if candidate.exists():
        return candidate
    return None


def cached_esptool_path(version: str = ESPTOOL_VERSION) -> pathlib.Path:
    return esptool_cached_dir(version) / esptool_executable_name()


def mark_executable(path: pathlib.Path) -> None:
    if platform.system().lower() == "windows":
        return
    mode = path.stat().st_mode
    path.chmod(mode | 0o111)


def download_to_file(url: str, target: pathlib.Path, timeout: float = 120.0) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    req = request.Request(url, method="GET", headers={"User-Agent": "Brautomat32-ServiceTool"})
    with request.urlopen(req, timeout=timeout, context=ssl_context()) as response, target.open("wb") as handle:
        shutil.copyfileobj(response, handle)


def open_directory(path: pathlib.Path) -> None:
    target = path.resolve()
    system = platform.system().lower()
    if system == "windows":
        os.startfile(str(target))  # type: ignore[attr-defined]
        return
    if system == "darwin":
        subprocess.Popen(["open", str(target)])
        return
    subprocess.Popen(["xdg-open", str(target)])


def service_tool_platform_key() -> str:
    system = platform.system().lower()
    if system == "windows":
        return "windows"
    if system == "darwin":
        return "macos"
    if system == "linux":
        return "linux"
    raise RuntimeError(f"Unsupported ServiceTool update platform: {platform.system()}")


def service_tool_update_manifest() -> dict[str, Any]:
    data = json_request(SERVICE_TOOL_UPDATE_MANIFEST_URL, timeout=12.0)
    if not isinstance(data, dict):
        raise RuntimeError("ServiceTool update manifest is invalid")
    return data


def service_tool_manifest_platform_entry(manifest: dict[str, Any], platform_key: str) -> dict[str, Any]:
    entry = manifest.get(platform_key)
    if isinstance(entry, dict):
        return entry
    legacy_url_key = f"{platform_key}_url"
    url = manifest.get(legacy_url_key) or (manifest.get("url") if platform_key == "windows" else "")
    if not url:
        return {}
    return {
        "url": url,
        "sha256": manifest.get("sha256") if platform_key == "windows" else "",
        "filename": pathlib.PurePosixPath(parse.urlparse(str(url)).path).name,
    }


def service_tool_update_status() -> dict[str, Any]:
    manifest = service_tool_update_manifest()
    remote_version = str(manifest.get("version") or "").strip()
    platform_key = service_tool_platform_key()
    entry = service_tool_manifest_platform_entry(manifest, platform_key)
    url = str(entry.get("url") or "").strip()
    sha256 = str(entry.get("sha256") or "").strip().lower()
    filename = str(entry.get("filename") or "").strip() or pathlib.PurePosixPath(parse.urlparse(url).path).name
    available = bool(remote_version and url and compare_versions(remote_version, SERVICE_TOOL_VERSION) > 0)
    install_supported = (
        platform_key == "windows"
        and bool(getattr(sys, "frozen", False))
        and pathlib.Path(sys.executable).name.lower() == SERVICE_TOOL_WINDOWS_EXECUTABLE.lower()
    )
    return {
        "tool": manifest.get("tool") or "Brautomat32 ServiceTool",
        "current_version": SERVICE_TOOL_VERSION,
        "version": remote_version,
        "released_at": manifest.get("released_at") or "",
        "notes": manifest.get("notes") or "",
        "platform": platform_key,
        "available": available,
        "url": url,
        "sha256": sha256,
        "filename": filename,
        "manifest_url": SERVICE_TOOL_UPDATE_MANIFEST_URL,
        "install_supported": install_supported,
    }


def download_service_tool_update(open_target: bool = True) -> dict[str, Any]:
    status = service_tool_update_status()
    if not status.get("url"):
        raise RuntimeError("No ServiceTool update package URL for this platform")
    if not status.get("available"):
        raise RuntimeError("No newer ServiceTool version is available")
    expected = str(status.get("sha256") or "").strip().lower()
    if not re.fullmatch(r"[0-9a-f]{64}", expected):
        raise RuntimeError("ServiceTool update has no valid SHA256 checksum")
    version = sanitize_version_for_filename(str(status.get("version") or "unknown"))
    filename = str(status.get("filename") or f"Brautomat32ServiceTool-{status['platform']}.zip")
    target = UPDATE_DIR / version / filename
    if not target.is_file() or hashlib.sha256(target.read_bytes()).hexdigest() != expected:
        download_to_file(str(status["url"]), target, timeout=600.0)
    digest = hashlib.sha256(target.read_bytes()).hexdigest()
    expected = str(status.get("sha256") or "").strip().lower()
    if expected and digest.lower() != expected:
        try:
            target.unlink()
        except OSError:
            pass
        raise RuntimeError(f"SHA256 mismatch: expected {expected}, got {digest}")
    if open_target:
        try:
            open_directory(target.parent)
        except Exception:
            pass
    return {
        **status,
        "downloaded": True,
        "path": str(target),
        "directory": str(target.parent),
        "sha256_actual": digest,
        "sha256_ok": digest.lower() == expected,
    }


def schedule_service_tool_shutdown(delay_seconds: float = 1.5) -> None:
    def shutdown() -> None:
        server = HTTP_SERVER
        if server is not None:
            server.shutdown()

    threading.Timer(delay_seconds, shutdown).start()


def install_service_tool_update() -> dict[str, Any]:
    status = service_tool_update_status()
    if not status.get("available"):
        raise RuntimeError("No newer ServiceTool version is available")
    if not status.get("install_supported"):
        raise RuntimeError("Automatic installation is only available for the packaged Windows application")
    update = download_service_tool_update(open_target=False)

    archive = pathlib.Path(str(update["path"])).resolve()
    install_dir = pathlib.Path(sys.executable).resolve().parent
    updater_path = archive.parent / f"install-update-{uuid.uuid4().hex}.ps1"
    expected_sha256 = str(update["sha256_actual"])
    script = """param(
    [int]$ProcessId,
    [string]$Archive,
    [string]$ExpectedSha256,
    [string]$InstallDir
)
$ErrorActionPreference = 'Stop'
$updateRoot = Split-Path -Parent $Archive
$logPath = Join-Path $updateRoot 'install-update.log'
$stagingDir = Join-Path (Split-Path -Parent $Archive) ('install-' + [guid]::NewGuid().ToString('N'))
$targetExecutable = Join-Path $InstallDir 'Brautomat32ServiceTool.exe'
function Write-UpdateLog([string]$Message) {
    Add-Content -LiteralPath $logPath -Encoding utf8 -Value ("[{0}] {1}" -f (Get-Date -Format s), $Message)
}
function Get-ServiceToolProcesses {
    $targetPath = [System.IO.Path]::GetFullPath($targetExecutable)
    @(Get-CimInstance Win32_Process -Filter "Name = 'Brautomat32ServiceTool.exe'" -ErrorAction SilentlyContinue | Where-Object {
        $_.ExecutablePath -and ([System.IO.Path]::GetFullPath($_.ExecutablePath) -ieq $targetPath)
    })
}
function Start-ServiceToolViaScheduledTask {
    $taskName = 'Brautomat32ServiceTool-StartAfterUpdate'
    $taskLogPath = Join-Path $updateRoot 'start-servicetool-after-update.log'
    $taskScriptPath = Join-Path $updateRoot 'start-servicetool-after-update.ps1'
    $taskScript = @"
`$ErrorActionPreference = 'Continue'
Add-Content -LiteralPath '$taskLogPath' -Encoding utf8 -Value ("[{0}] scheduled task started" -f (Get-Date -Format s))
Start-Sleep -Seconds 3
Add-Content -LiteralPath '$taskLogPath' -Encoding utf8 -Value ("[{0}] starting ServiceTool" -f (Get-Date -Format s))
Start-Process -FilePath '$targetExecutable' -WorkingDirectory '$InstallDir'
Start-Sleep -Seconds 5
`$running = @(Get-CimInstance Win32_Process -Filter "Name = 'Brautomat32ServiceTool.exe'" -ErrorAction SilentlyContinue | Where-Object {
    `$_.ExecutablePath -and ([System.IO.Path]::GetFullPath(`$_.ExecutablePath) -ieq [System.IO.Path]::GetFullPath('$targetExecutable'))
})
Add-Content -LiteralPath '$taskLogPath' -Encoding utf8 -Value ("[{0}] running ServiceTool PIDs: {1}" -f (Get-Date -Format s), ((`$running | ForEach-Object { `$_.ProcessId }) -join ', '))
Unregister-ScheduledTask -TaskName '$taskName' -Confirm:`$false -ErrorAction SilentlyContinue
"@
    Set-Content -LiteralPath $taskScriptPath -Encoding utf8 -Value $taskScript
    Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction SilentlyContinue
    $action = New-ScheduledTaskAction -Execute (Join-Path $env:SystemRoot 'System32\\WindowsPowerShell\\v1.0\\powershell.exe') -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$taskScriptPath`""
    $trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1)
    $currentUser = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
    $principal = New-ScheduledTaskPrincipal -UserId $currentUser -LogonType Interactive -RunLevel Limited
    Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Principal $principal -Force | Out-Null
    Write-UpdateLog "Registered scheduled restart task: $taskName"
    Start-ScheduledTask -TaskName $taskName
    Write-UpdateLog "Started scheduled restart task: $taskName"
}
try {
    Write-UpdateLog "Updater started. Waiting for ServiceTool PID $ProcessId."
    $actualSha256 = (Get-FileHash -LiteralPath $Archive -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actualSha256 -ne $ExpectedSha256.ToLowerInvariant()) {
        throw 'Downloaded ServiceTool update failed its SHA256 verification.'
    }
    $waitDeadline = (Get-Date).AddSeconds(60)
    while ($ProcessId -gt 0 -and (Get-Process -Id $ProcessId -ErrorAction SilentlyContinue)) {
        if ((Get-Date) -gt $waitDeadline) {
            throw "Timed out waiting for ServiceTool process $ProcessId to exit."
        }
        Start-Sleep -Milliseconds 250
    }
    Write-UpdateLog "Primary ServiceTool process exited. Waiting for remaining packaged child processes."
    $waitDeadline = (Get-Date).AddSeconds(60)
    while (@(Get-ServiceToolProcesses).Count -gt 0) {
        if ((Get-Date) -gt $waitDeadline) {
            $remaining = @(Get-ServiceToolProcesses | ForEach-Object { $_.ProcessId }) -join ', '
            throw "Timed out waiting for remaining ServiceTool processes to exit: $remaining"
        }
        Start-Sleep -Milliseconds 250
    }
    Write-UpdateLog "All ServiceTool processes exited. Extracting update archive."
    Expand-Archive -LiteralPath $Archive -DestinationPath $stagingDir -Force
    $newExecutable = Join-Path $stagingDir 'Brautomat32ServiceTool.exe'
    if (-not (Test-Path -LiteralPath $newExecutable -PathType Leaf)) {
        throw 'The update package does not contain Brautomat32ServiceTool.exe.'
    }
    Write-UpdateLog "Copying update files to $InstallDir."
    Get-ChildItem -LiteralPath $stagingDir -Force | ForEach-Object {
        Copy-Item -LiteralPath $_.FullName -Destination $InstallDir -Recurse -Force
    }
    Write-UpdateLog "Waiting briefly before starting updated ServiceTool."
    Start-Sleep -Seconds 2
    Start-ServiceToolViaScheduledTask
    Write-UpdateLog "Updater completed; scheduled task will start ServiceTool."
} catch {
    Write-UpdateLog ("ERROR: " + $_.Exception.Message)
    $_ | Out-File -LiteralPath $logPath -Encoding utf8 -Append
    exit 1
} finally {
    Remove-Item -LiteralPath $stagingDir -Recurse -Force -ErrorAction SilentlyContinue
}
"""
    updater_path.write_text(script, encoding="utf-8-sig")
    powershell_exe = windows_powershell_executable()
    flags = (
        getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)
        | getattr(subprocess, "CREATE_NO_WINDOW", 0)
        | getattr(subprocess, "CREATE_BREAKAWAY_FROM_JOB", 0)
    )
    updater_process = subprocess.Popen(
        [
            powershell_exe,
            "-NoProfile",
            "-NonInteractive",
            "-ExecutionPolicy",
            "Bypass",
            "-WindowStyle",
            "Hidden",
            "-File",
            str(updater_path),
            "-ProcessId",
            str(os.getpid()),
            "-Archive",
            str(archive),
            "-ExpectedSha256",
            expected_sha256,
            "-InstallDir",
            str(install_dir),
        ],
        cwd=str(archive.parent),
        stdin=subprocess.DEVNULL,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=flags,
    )
    time.sleep(0.2)
    if updater_process.poll() is not None:
        raise RuntimeError(f"ServiceTool updater exited immediately with code {updater_process.returncode}")
    schedule_service_tool_shutdown()
    return {
        **update,
        "install_started": True,
        "restart_required": True,
        "install_log": str(archive.parent / "install-update.log"),
    }


def extract_esptool_archive(archive_path: pathlib.Path, target_dir: pathlib.Path) -> None:
    if target_dir.exists():
        shutil.rmtree(target_dir)
    target_dir.mkdir(parents=True, exist_ok=True)

    if archive_path.suffix == ".zip":
        with ZipFile(archive_path, "r") as zip_file:
            zip_file.extractall(target_dir)
    elif archive_path.name.endswith(".tar.gz"):
        with tarfile.open(archive_path, "r:gz") as tar_file:
            tar_file.extractall(target_dir)
    else:
        raise RuntimeError(f"Unsupported esptool archive: {archive_path.name}")


def esptool_binary_version(path: pathlib.Path) -> str:
    result = subprocess.run([str(path), "version"], capture_output=True, text=True,
                            errors="replace", timeout=15)
    match = re.search(r"(?m)^\s*(?:esptool\s+v?)?(\d+\.\d+\.\d+)\s*$", result.stdout)
    if result.returncode or not match:
        raise RuntimeError("Unable to verify esptool version")
    return match.group(1)


def ensure_esptool_available(job: Job | None = None) -> pathlib.Path:
    global ESPTOOL_SELECTED_PATH, ESPTOOL_SELECTED_VERSION
    def log(message):
        if job:
            job.log(message)

    def select(path, version):
        global ESPTOOL_SELECTED_PATH, ESPTOOL_SELECTED_VERSION
        ESPTOOL_SELECTED_PATH, ESPTOOL_SELECTED_VERSION = path, version
        return path

    with ESPTOOL_DOWNLOAD_LOCK:
        for local in (cached_esptool_path(ESPTOOL_VERSION), bundled_esptool_path()):
            if local and local.is_file():
                try:
                    if esptool_binary_version(local) == ESPTOOL_VERSION:
                        log(f"Using local esptool {ESPTOOL_VERSION}: {local}")
                        return select(local, ESPTOOL_VERSION)
                except (OSError, RuntimeError, subprocess.TimeoutExpired):
                    pass
        try:
            release = json_request(f"https://api.github.com/repos/espressif/esptool/releases/tags/v{ESPTOOL_VERSION}", timeout=15)
        except (OSError, ValueError) as exc:
            log(f"esptool {ESPTOOL_VERSION} release unavailable: {exc}; checking local copies")
            candidates = []
            for folder in TOOLS_CACHE_DIR.glob("esptool-v*"):
                version = folder.name.removeprefix("esptool-v")
                if version == ESPTOOL_VERSION:
                    path = cached_esptool_path(version)
                    if path.is_file():
                        candidates.append((tuple(map(int, version.split("."))), path))
            bundled = bundled_esptool_path()
            if bundled:
                try:
                    version = esptool_binary_version(bundled)
                    if version == ESPTOOL_VERSION:
                        candidates.append((tuple(map(int, version.split("."))), bundled))
                except (OSError, RuntimeError, subprocess.TimeoutExpired):
                    pass
            for _, path in sorted(candidates, key=lambda item: item[0], reverse=True):
                try:
                    version = esptool_binary_version(path)
                    if version != ESPTOOL_VERSION:
                        continue
                    log(f"Using local esptool {version}: {path}")
                    return select(path, version)
                except (OSError, RuntimeError, subprocess.TimeoutExpired):
                    continue
            raise RuntimeError(f"GitHub is unavailable and no verified local esptool {ESPTOOL_VERSION} exists") from exc
        tag = str(release.get("tag_name", ""))
        if release.get("draft") or release.get("prerelease") or tag != f"v{ESPTOOL_VERSION}":
            raise RuntimeError(f"Unexpected esptool release; required version is {ESPTOOL_VERSION}")
        version = tag[1:]
        asset_name, _, _ = esptool_platform_asset(version)
        assets = [item for item in release.get("assets", []) if item.get("name") == asset_name]
        if len(assets) != 1:
            raise RuntimeError(f"esptool {version} has no matching asset: {asset_name}")
        log(f"Pinned esptool: {version}")
        cached = cached_esptool_path(version)
        bundled = bundled_esptool_path()
        for path in (cached, bundled):
            if path and path.is_file():
                try:
                    if esptool_binary_version(path) == version:
                        log(f"Using esptool {version}: {path}")
                        return select(path, version)
                except (OSError, RuntimeError, subprocess.TimeoutExpired):
                    pass
        url = f"https://github.com/espressif/esptool/releases/download/{tag}/{asset_name}"
        archive = TOOLS_CACHE_DIR / asset_name
        log(f"Download esptool {version}: {url}")
        download_to_file(url, archive, timeout=180)
        digest = assets[0].get("digest")
        if digest and digest != "sha256:" + hashlib.sha256(archive.read_bytes()).hexdigest():
            raise RuntimeError("esptool download checksum mismatch")
        extract_esptool_archive(archive, esptool_cached_dir(version).parent)
        mark_executable(cached)
        if esptool_binary_version(cached) != version:
            raise RuntimeError("Downloaded esptool version does not match release")
        log(f"esptool ready: {cached}")
        return select(cached, version)


def package_root_for_firmware(firmware: str) -> str:
    version = parse_version_tuple(str(firmware or ""))
    return "build" if version and version < migration_engine.SERVICEAPP_MIN_VERSION else "Updates"


def require_package_generation(version: str, root: str) -> None:
    if root not in ("build", "Updates"):
        raise ValueError("Invalid package generation")
    parsed = parse_version_tuple(str(version or ""))
    if parsed is None:
        raise ValueError("Firmware version unavailable; package generation cannot be verified")
    actual = "build" if parsed < migration_engine.SERVICEAPP_MIN_VERSION else "Updates"
    if actual != root:
        raise ValueError("Firmware version does not match the selected package generation. "
                         "Up to 1.66.x requires build; 1.67 and newer requires Updates.")


def package_branch(source: str, root: str) -> str:
    if source in ("development_170", "release_idf6", "development_idf6") and root != "Updates":
        raise ValueError("Selected source requires the ServiceApp layout")
    if source in ("release", "development") and root != "build":
        raise ValueError("Selected 1.66 source requires the legacy layout")
    return REMOTE_PACKAGES[source]["branch"]


def package_location(source: str, ref: str, root: str, revision: str = "", *, idf6: bool = False) -> dict:
    if root not in ("build", "Updates") or source not in REMOTE_PACKAGES:
        raise ValueError("Invalid firmware package selection")
    selected_ref = ref.strip() if source == "special" else package_branch(source, root)
    if not selected_ref:
        raise ValueError("Select a specific firmware version")
    revision = revision or selected_ref
    idf6 = bool(REMOTE_PACKAGES[source].get("idf6")) or (source == "special" and root == "Updates" and idf6)
    manifest_path = "Updates/version-idf6.json" if idf6 else ("Updates/version.json" if root == "Updates" else "version.json")
    manifest = json_request(f"https://raw.githubusercontent.com/InnuendoPi/Brautomat32/{revision}/{manifest_path}", timeout=10)
    if not isinstance(manifest, dict):
        raise ValueError("Invalid package version manifest")
    require_package_generation(manifest.get("version", ""), root)
    variant = str(manifest.get("type", "")).strip().lower()
    development = source in ("development", "development_170", "development_idf6") or (source == "special" and "develop" in variant)
    if idf6 and variant not in ({"develop", "development"} if development else {"release"}):
        raise ValueError("IDF6 manifest variant does not match the selected package")
    directory = ("ESP32-IDF6" if idf6 else "ESP32-IDF5") + ("dev" if development else "")
    path = f"{root}/{directory}"
    entries = json_request(f"https://api.github.com/repos/InnuendoPi/Brautomat32/contents/{path}?ref={parse.quote(revision, safe='')}", timeout=10)
    names = {item.get("name") for item in entries if isinstance(item, dict) and item.get("type") == "file"} if isinstance(entries, list) else set()
    required = set(REQUIRED_PACKAGE_FILES) | ({"serviceapp.bin"} if root == "Updates" else set())
    if not required <= names:
        raise ValueError("Firmware package is incomplete: " + ", ".join(sorted(required - names)))
    return {"base_url": f"https://raw.githubusercontent.com/InnuendoPi/Brautomat32/{revision}/{path}",
            "version": str(manifest.get("version", "")), "type": str(manifest.get("type", "")), "root": root}


def package_catalog(firmware: str = "", include_special: bool = False, purpose: str = "firmware") -> dict[str, Any]:
    if purpose not in ("firmware", "migration"):
        raise ValueError("Invalid package selection purpose")
    root = "Updates" if purpose == "migration" else None
    packages = []
    for key in ("release", "development", "development_170", "release_idf6", "development_idf6"):
        item = {"key": key, "label": REMOTE_PACKAGES[key]["label"], "path": "", "available": False}
        target_root = root or ("build" if key in ("release", "development") else "Updates")
        item["root"] = target_root
        try:
            package_branch(key, target_root)
            item["path"] = REMOTE_PACKAGES[key]["base_url"]
            location = package_location(key, "", target_root)
            item.update(path=location["base_url"], available=True, version=location["version"])
        except (OSError, ValueError) as exc:
            item["error"] = str(exc)
        packages.append(item)
    return {"packages": packages, "package_root": root or "all",
            "special_versions": list_special_versions(root) if include_special else []}


def pick_directory(title: str = "Select Brautomat package directory", initial_dir: pathlib.Path | None = None) -> str | None:
    root = tk.Tk()
    root.withdraw()
    root.attributes("-topmost", True)
    try:
        selected = filedialog.askdirectory(
            parent=root,
            title=title,
            mustexist=True,
            initialdir=str(initial_dir or DATA_ROOT),
        )
        return selected or None
    finally:
        root.destroy()


def pick_file(title: str, initial_dir: pathlib.Path | None = None) -> str | None:
    root = tk.Tk()
    root.withdraw()
    root.attributes("-topmost", True)
    try:
        selected = filedialog.askopenfilename(
            parent=root,
            title=title,
            initialdir=str(initial_dir or DATA_ROOT),
        )
        return selected or None
    finally:
        root.destroy()


def package_details(path: pathlib.Path) -> dict[str, Any]:
    files = {
        "bootloader": str(path / "bootloader.bin"),
        "partitions": str(path / "partitions.bin"),
        "boot_app0": str(path / "boot_app0.bin"),
        "firmware": str(path / "firmware.bin"),
        "serviceapp": str(path / "serviceapp.bin"),
        "littlefs": str(path / "Littlefs.bin"),
    }
    return {
        "path": str(path),
        "exists": path.exists(),
        "files": {key: os.path.exists(value) for key, value in files.items()},
    }


def list_special_versions(root: str | None = "Updates") -> list[dict[str, str]]:
    candidates = []
    for url, kind in (("https://api.github.com/repos/InnuendoPi/Brautomat32/releases?per_page=20", "release"),
                      (f"https://api.github.com/repos/InnuendoPi/Brautomat32/commits?sha={REMOTE_PACKAGES['development']['branch']}&per_page=12", "commit")):
        try:
            rows = json_request(url, timeout=10)
        except (OSError, ValueError):
            continue
        for item in rows if isinstance(rows, list) else []:
            if not isinstance(item, dict):
                continue
            ref = str(item.get("tag_name" if kind == "release" else "sha", ""))
            if not ref or item.get("draft"):
                continue
            message = str(item.get("commit", {}).get("message", "")).splitlines()
            candidates.append((ref, kind, message[0] if message else ref))
    def inspect(candidate):
        ref, kind, message = candidate
        found = []
        targets = [("build", False)] if root == "build" else [("Updates", False), ("Updates", True)]
        if root is None:
            targets.insert(0, ("build", False))
        for target_root, idf6 in targets:
            try:
                location = package_location("special", ref, target_root, **({"idf6": True} if idf6 else {}))
                firmware_kind = "IDF6" if idf6 else target_root
                found.append({"ref": ref, "kind": kind, "version": location["version"],
                              "root": target_root, "base_url": location["base_url"],
                              "label": f"{message} · {ref[:8]} · {location['version']} · {firmware_kind} · {location['type']}"})
            except (OSError, ValueError):
                continue
        return found
    # One ref can contain both layouts; keep both as distinct package choices.
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(max_workers=4) as executor:
        return [row for found in executor.map(inspect, candidates) for row in found]



def selected_idf6(source: str, url: str) -> bool:
    return bool(REMOTE_PACKAGES[source].get("idf6")) or (
        source == "special" and url.rstrip("/").rsplit("/", 1)[-1] in ("ESP32-IDF6", "ESP32-IDF6dev")
    )


def check_remote_package_layout(package: pathlib.Path, idf6: bool) -> None:
    if idf6 != ((package / "partitions.bin").is_file() and
                package_uses_serviceapp(package) and
                migration_engine.service_layout((package / "partitions.bin").read_bytes()) == migration_engine.IDF6_LAYOUT):
        raise ValueError("Partition layout does not match the selected firmware package")


def check_idf6_package_main(payload: bytes, base_url: str, version: str) -> None:
    check_idf6_package_channel(payload, base_url, "Main firmware")
    if not migration_engine.contains_version(payload, version):
        raise ValueError("Main firmware version does not match the IDF6 manifest")


def idf6_image_channel(payload: bytes) -> str:
    channels = [source for source in ("release_idf6", "development_idf6")
                if (REMOTE_PACKAGES[source]["base_url"] + "/firmware.bin").encode("ascii") + b"\0" in payload]
    return channels[0] if len(channels) == 1 else ""


def check_idf6_package_channel(payload: bytes, base_url: str, image: str) -> None:
    expected = "development_idf6" if base_url.endswith("/ESP32-IDF6dev") else "release_idf6"
    if idf6_image_channel(payload) != expected:
        raise ValueError(f"{image} does not match the selected IDF6 update channel")


def check_idf6_image_pair(main: bytes, service: bytes) -> None:
    channel = idf6_image_channel(main)
    if not channel or channel != idf6_image_channel(service):
        raise ValueError("Main firmware and ServiceApp must use the same IDF6 update channel")

def prepare_remote_package(job: Job, source_key: str, include_littlefs: bool, package_ref: str = "", require_base_files: bool = True, firmware_only: bool = False, selected_url: str = "") -> pathlib.Path:
    if source_key not in REMOTE_PACKAGES:
        raise ValueError(f"Unknown package source: {source_key}")
    root = ("Updates" if "/Updates/" in selected_url else "build") if selected_url else ("build" if source_key in ("release", "development") else "Updates")
    ref = package_ref.strip() if source_key == "special" else package_branch(source_key, root)
    if not ref:
        raise ValueError("Special Version requires a version ref")
    commit = json_request(f"https://api.github.com/repos/InnuendoPi/Brautomat32/commits/{parse.quote(ref, safe='')}")
    sha = str(commit.get("sha", ""))
    if not re.fullmatch(r"[0-9a-f]{40}", sha):
        raise ValueError("Unable to pin firmware package to a commit")
    idf6 = selected_idf6(source_key, selected_url)
    options = {"idf6": True} if source_key == "special" and idf6 else {}
    location = package_location(source_key, package_ref, root, sha, **options)
    base = location["base_url"]
    expected = base.replace(f"/{sha}/", f"/{ref}/", 1)
    if selected_url and selected_url.rstrip("/") != expected:
        raise ValueError("Package selection changed. Reload the firmware package list before flashing.")
    package_dir = CACHE_DIR / ("flash-" + uuid.uuid4().hex)
    package_dir.mkdir(parents=True)
    files = [REQUIRED_FIRMWARE_FILE] if firmware_only else BASE_FLASH_FILES + [REQUIRED_FIRMWARE_FILE]
    if include_littlefs:
        files.append("Littlefs.bin")
    for filename in files:
        job.set_current_file(filename)
        job.log("Package file: " + filename)
        try:
            content = download_bytes(f"{base}/{filename}", timeout=60.0)
        except error.HTTPError as exc:
            if exc.code == 404 and filename in BASE_FLASH_FILES and not require_base_files:
                continue
            raise
        (package_dir / filename).write_bytes(content)
    if idf6:
        check_idf6_package_main((package_dir / REQUIRED_FIRMWARE_FILE).read_bytes(), base, location["version"])
    if not firmware_only:
        check_remote_package_layout(package_dir, idf6)
    if package_uses_serviceapp(package_dir):
        job.set_current_file("serviceapp.bin")
        job.log("Package file: serviceapp.bin")
        service_payload = download_bytes(f"{base}/serviceapp.bin", timeout=60.0)
        if idf6:
            check_idf6_package_channel(service_payload, base, "ServiceApp")
        (package_dir / "serviceapp.bin").write_bytes(service_payload)
    if not firmware_only:
        validate_package_partitions(package_dir, include_littlefs, require_partitions=require_base_files or include_littlefs)
    metadata = {"source": source_key, "label": REMOTE_PACKAGES[source_key]["label"], "version": location["version"],
                "ref": ref, "commit": sha, "base_url": base, "downloaded_at": now_iso(),
                "files": sorted(item.name for item in package_dir.iterdir() if item.is_file())}
    (package_dir / "package.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    job.log("Firmware package pinned to " + sha)
    return package_dir


def resolve_package(job: Job, source_key: str, package_dir: str, include_littlefs: bool, package_ref: str = "", require_base_files: bool = True, firmware_only: bool = False) -> pathlib.Path:
    if source_key in REMOTE_PACKAGES:
        return prepare_remote_package(job, source_key, include_littlefs, package_ref, require_base_files=require_base_files, firmware_only=firmware_only, selected_url=package_dir)
    if firmware_only:
        path = pathlib.Path(package_dir).expanduser()
        if not path.is_absolute():
            path = APP_ROOT / path
        if not (path / "firmware.bin").is_file():
            raise ValueError("Select a package containing firmware.bin")
        return path.resolve()
    return validate_package_dir(package_dir, include_littlefs, require_base_files=require_base_files)


def list_language_files(base_url: str) -> list[str]:
    base = normalize_base_url(base_url)
    try:
        data = json_request(f"{base}/list?dir=/language")
    except error.HTTPError as exc:
        if exc.code in {400, 404}:
            return []
        raise
    if not isinstance(data, list):
        return []
    files: list[str] = []
    for item in data:
        if not isinstance(item, dict):
            continue
        if item.get("type") != "file":
            continue
        name = str(item.get("name", "")).strip()
        if not name.lower().endswith(".json"):
            continue
        if not name.startswith("language/"):
            name = f"language/{name.split('/')[-1]}"
        files.append(name)
    return files


def remote_language_directories(package_root: str, idf6: bool) -> tuple[str, str]:
    if package_root == "build" and not idf6:
        return "language", "data/language"
    if package_root == "Updates":
        return ("Updates/languages" if idf6 else "Updates/language"), "Updates/data/language"
    raise ValueError("Invalid package generation")


def remote_language_paths(filename: str, directories: tuple[str, str], idf6: bool) -> tuple[str, ...]:
    if idf6:
        directory = directories[1] if filename == "deutsch.json" else directories[0]
        return (f"{directory}/{filename}",)
    return tuple(f"{directory}/{filename}" for directory in directories)


def list_remote_languages(source_key: str, package_ref: str = "", package_root: str = "build", package_idf6: bool = False) -> list[dict[str, str]]:
    if source_key not in REMOTE_PACKAGES:
        raise ValueError("Language list supports only remote package sources")
    if source_key == "special":
        if not package_ref.strip():
            raise ValueError("Special Version requires a version ref")
        refs = [package_ref.strip()]
    else:
        refs = [package_branch(source_key, package_root)]

    idf6 = bool(REMOTE_PACKAGES[source_key].get("idf6")) or (source_key == "special" and package_idf6)
    directories = remote_language_directories(package_root, idf6)
    catalogs: list[tuple[str, list[Any]]] = []
    catalog_failed = False
    for ref in refs:
        for directory in directories:
            url = f"https://api.github.com/repos/InnuendoPi/Brautomat32/contents/{directory}?ref={parse.quote(ref, safe='')}"
            try:
                data = json_request(url, timeout=20.0)
            except error.HTTPError as exc:
                if exc.code != 404:
                    catalog_failed = True
                continue
            except (OSError, ValueError):
                catalog_failed = True
                continue
            if isinstance(data, list):
                catalogs.append((directory, data))
            else:
                catalog_failed = True

    files: dict[str, dict[str, str]] = {}
    for directory, catalog in catalogs:
        for item in catalog:
            if not isinstance(item, dict):
                continue
            name = str(item.get("name", "")).strip()
            if not name.lower().endswith(".json"):
                continue
            path = str(item.get("path") or f"{directory}/{name}").strip()
            if path not in remote_language_paths(name, directories, idf6):
                continue
            files.setdefault(
                name.lower(),
                {
                    "filename": name,
                    "language": name[:-5],
                    "path": path,
                },
            )

    if not catalog_failed:
        return sorted(files.values(), key=lambda x: x["language"].lower())

    # Raw downloads remain available when the unauthenticated catalog API is limited.
    # Cover every shipped language, plus names from any successfully read catalog.
    fallback_names = {name + ".json" for name in (
        "cestina", "dansk", "deutsch", "english", "espanol", "francais", "italiano",
        "nederlands", "norsk", "polski", "portugues", "svenska")}
    fallback_names.update(item["filename"] for item in files.values())
    base = github_raw_language_base(refs[0])
    def inspect(filename):
        for path in reversed(remote_language_paths(filename, directories, idf6)):
            try:
                content = download_bytes(f"{base}{path}", timeout=10.0)
                if not isinstance(json.loads(content), dict):
                    raise ValueError("Language file must contain a JSON object")
            except error.HTTPError as exc:
                if exc.code == 404:
                    continue
                raise RuntimeError("Language list could not be checked completely. Try again later.") from exc
            except (OSError, ValueError) as exc:
                raise RuntimeError("Language list could not be checked completely. Try again later.") from exc
            return {"filename": filename, "language": filename[:-5], "path": path}
        return None
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(max_workers=4) as executor:
        verified = list(executor.map(inspect, sorted(fallback_names)))
    return sorted((item for item in verified if item is not None), key=lambda x: x["language"].lower())


def update_webfiles_job(job: Job, base_url: str, source_key: str, package_ref: str = "", package_root: str = "build", package_idf6: bool = False) -> dict[str, Any]:
    if source_key not in REMOTE_PACKAGES:
        raise ValueError("Web files update supports only remote package sources")

    device = device_status(base_url)
    require_package_generation(device.get("firmware", ""), package_root)
    base = pinned_http_url(base_url, device.get("resolved_ip"))
    ref = package_ref.strip() if source_key == "special" else package_branch(source_key, package_root)
    if not ref:
        raise ValueError("Special Version requires a version ref")
    commit = json_request(f"https://api.github.com/repos/InnuendoPi/Brautomat32/commits/{parse.quote(ref, safe='')}")
    revision = str(commit.get("sha", "")) if isinstance(commit, dict) else ""
    if not re.fullmatch(r"[0-9a-f]{40}", revision):
        raise ValueError("Unable to pin web files to a commit")
    selected_idf6_package = bool(REMOTE_PACKAGES[source_key].get("idf6")) or (source_key == "special" and package_idf6)
    package_location(source_key, package_ref, package_root, revision,
                     **({"idf6": True} if source_key == "special" and selected_idf6_package else {}))
    language_base = github_raw_language_base(revision) + ("Updates/" if package_root == "Updates" else "")
    tools_base = language_base + "data/"
    uploaded: list[str] = []
    try:
        device_languages = list_language_files(base)
    except Exception as exc:  # noqa: BLE001
        raise RuntimeError("Device not available. Check device URL/WiFi connection and try again.") from exc
    uploaded_set = set(WEBUPDATE_TOOL_FILES)
    extra_languages = [name for name in device_languages if name not in uploaded_set]
    total_steps = len(WEBUPDATE_TOOL_FILES) + len(extra_languages) + 1
    completed_steps = 0

    job.log(f"Web files source: {source_key}")
    job.log(f"Tools base: {tools_base}")
    job.log(f"Language base: {language_base}")

    for relative_path in WEBUPDATE_TOOL_FILES:
        job.set_current_file(relative_path)
        url = f"{tools_base}{relative_path}"
        job.log(f"Source file: {url}")
        content = download_bytes(url, timeout=60.0)
        try:
            response = post_file_to_fs(base, f"/{relative_path}", content, timeout=120.0)
        except Exception as exc:  # noqa: BLE001
            raise RuntimeError(f"Device not available while uploading {relative_path}. Check device URL/WiFi connection and try again.") from exc
        uploaded.append(relative_path)
        completed_steps += 1
        if total_steps > 0:
            job.set_progress(round((completed_steps / total_steps) * 100))
        job.log(f"Uploaded: {relative_path} -> {response.strip() or 'ok'}")

    for relative_path in extra_languages:
        job.set_current_file(relative_path)
        if selected_idf6_package:
            filename = pathlib.PurePosixPath(relative_path).name
            source_path, = remote_language_paths(filename, remote_language_directories(package_root, True), True)
            url = github_raw_language_base(revision) + source_path
        else:
            url = f"{language_base}{'data/' if package_root == 'Updates' else ''}{relative_path}"
        job.log(f"Source file: {url}")
        content = download_bytes(url, timeout=60.0)
        try:
            response = post_file_to_fs(base, f"/{relative_path}", content, timeout=120.0)
        except Exception as exc:  # noqa: BLE001
            raise RuntimeError(f"Device not available while uploading {relative_path}. Check device URL/WiFi connection and try again.") from exc
        uploaded.append(relative_path)
        completed_steps += 1
        if total_steps > 0:
            job.set_progress(round((completed_steps / total_steps) * 100))
        job.log(f"Uploaded: {relative_path} -> {response.strip() or 'ok'}")

    job.set_current_file("reboot")
    job.log("Reboot device after web files update")
    try:
        reboot_response = post_empty(f"{base}/reboot")
    except Exception as exc:  # noqa: BLE001
        raise RuntimeError("Web files uploaded, but device reboot failed. Check device availability and try again.") from exc
    completed_steps += 1
    if total_steps > 0:
        job.set_progress(round((completed_steps / total_steps) * 100))
    job.log(f"Reboot requested via {base} -> {reboot_response.strip() or 'ok'}")

    job.set_progress(100)
    job.set_current_file(None)
    return {
        "source": source_key,
        "tools_base": tools_base,
        "language_base": language_base,
        "uploaded": uploaded,
        "rebooted": True,
        }


def install_language_job(job: Job, base_url: str, source_key: str, filename: str, package_ref: str = "", package_root: str = "build", package_idf6: bool = False) -> dict[str, Any]:
    if source_key not in REMOTE_PACKAGES:
        raise ValueError("Language install supports only remote package sources")

    clean_name = str(filename)
    if not re.fullmatch(r"[A-Za-z0-9_-]+\.json", clean_name):
        raise ValueError("Invalid language file")

    language_name = clean_name[:-5]
    base = normalize_base_url(base_url)
    device = device_status(base)
    require_package_generation(device.get("firmware", ""), package_root)
    base = pinned_http_url(base, device.get("resolved_ip"))
    ref = package_ref.strip() if source_key == "special" else package_branch(source_key, package_root)
    if not ref:
        raise ValueError("Special Version requires a version ref")
    commit = json_request(f"https://api.github.com/repos/InnuendoPi/Brautomat32/commits/{parse.quote(ref, safe='')}")
    revision = str(commit.get("sha", "")) if isinstance(commit, dict) else ""
    if not re.fullmatch(r"[0-9a-f]{40}", revision):
        raise ValueError("Unable to pin language package to a commit")
    idf6 = bool(REMOTE_PACKAGES[source_key].get("idf6")) or (source_key == "special" and package_idf6)
    manifest = remote_repo_version_manifest(revision, package_root, **({"idf6": True} if idf6 else {}))
    require_package_generation(manifest.get("version", ""), package_root)
    catalog = list_remote_languages("special", revision, package_root, **({"package_idf6": True} if idf6 else {}))
    entry = next((item for item in catalog if item["filename"] == clean_name), None)
    if entry is None:
        raise ValueError("Selected language is not available in this firmware package. Reload the language list.")
    source_path = entry["path"]
    if source_path not in remote_language_paths(clean_name, remote_language_directories(package_root, idf6), idf6):
        raise ValueError("Invalid language catalog path")
    source_url = f"{github_raw_language_base(revision)}{source_path}"

    job.set_current_file(clean_name)
    job.log(f"Language file: {source_url}")
    content = download_bytes(source_url, timeout=60.0)
    language_data = json.loads(content)
    if not isinstance(language_data, dict) or not language_data:
        raise ValueError("Language file must contain a non-empty JSON object")
    job.set_progress(25)

    try:
        response = post_file_to_fs(base, f"/language/{clean_name}", content, timeout=120.0)
    except Exception as exc:  # noqa: BLE001
        raise RuntimeError(f"Device not available while uploading {clean_name}. Check device URL/WiFi connection and try again.") from exc
    job.log(f"Uploaded language: {clean_name} -> {response.strip() or 'ok'}")
    job.set_progress(60)
    try:
        verified = download_fs_file(base, f"/language/{clean_name}")
        if verified != content:
            raise ValueError("Uploaded language file differs from the selected download")
    except Exception as exc:  # noqa: BLE001
        raise RuntimeError("Language upload could not be verified; language was not activated.") from exc
    job.set_progress(75)

    try:
        active_base = base
        lang_response = post_json(f"{base}/setMiscLang", {"lang": language_name})
    except Exception as exc:  # noqa: BLE001
        raise RuntimeError("Language file uploaded, but activating the language failed. Check device availability and try again.") from exc

    job.log(f"Activated language: {language_name} via {active_base}")
    job.set_progress(100)
    job.set_current_file(None)
    return {
        "source": source_key,
        "language": language_name,
        "filename": clean_name,
        "commit": revision,
        "base_url": active_base,
        "response": lang_response.strip() or "ok",
    }


# ---------------------------------------------------------------------------
# Background job tracking & long-lived device sessions
# Job/JobStore back the polling-based async-operation model used by the API
# (flash/backup/migration run in a thread; the frontend polls /api/jobs/<id>).
# SerialSession owns the live COM-port connection used by the Serial Monitor.
# ---------------------------------------------------------------------------
@dataclass
class Job:
    """A single tracked background operation: status, progress, and its log lines."""

    id: str
    type: str
    title: str
    status: str = "queued"
    created_at: str = field(default_factory=now_iso)
    started_at: str | None = None
    finished_at: str | None = None
    progress: int = 0
    current_file: str | None = None
    phase: str | None = None
    logs: list[str] = field(default_factory=list)
    result: dict[str, Any] | None = None
    error: str | None = None

    def log(self, message: str) -> None:
        self.logs.append(f"[{now_iso()}] {message}")

    def set_progress(self, value: int) -> None:
        self.progress = max(self.progress, max(0, min(100, int(value))))

    def set_current_file(self, value: str | None) -> None:
        self.current_file = value


class JobStore:
    """Thread-safe in-memory registry of Job objects, keyed by job id."""

    def __init__(self) -> None:
        self._jobs: dict[str, Job] = {}
        self._lock = threading.Lock()

    def create(self, job_type: str, title: str) -> Job:
        job = Job(id=uuid.uuid4().hex, type=job_type, title=title)
        with self._lock:
            self._jobs[job.id] = job
        return job

    def get(self, job_id: str) -> Job | None:
        with self._lock:
            return self._jobs.get(job_id)

    def snapshot(self) -> list[dict[str, Any]]:
        with self._lock:
            return [job.__dict__.copy() for job in self._jobs.values()]


class SerialSession:
    """Owns one COM-port connection for the Serial Monitor.

    Reads lines via pyserial when available, otherwise falls back to a
    PowerShell subprocess driving System.IO.Ports.SerialPort; either way a
    background thread (_pump) appends timestamped lines to a shared deque.
    """

    def __init__(self, port: str, baud: int, shared_lines: deque[str]) -> None:
        self.port = normalize_serial_port_name(port)
        self.baud = baud
        self.lines = shared_lines
        self._proc: subprocess.Popen[str] | None = None
        self._serial: Any | None = None
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None
        self.running = False

    def start(self) -> None:
        if self.running:
            return
        self._stop.clear()
        if has_pyserial():
            self._serial = open_serial_port(self.port, self.baud, timeout=0.5, write_timeout=2.0)
        else:
            ps_script = (
                "$ErrorActionPreference='Stop';"
                f"$p=New-Object System.IO.Ports.SerialPort('{self.port}',{self.baud},'None',8,'one');"
                "$p.ReadTimeout=500;"
                "$p.DtrEnable=$false;"
                "$p.RtsEnable=$false;"
                "$p.NewLine=\"`n\";"
                "$p.Open();"
                "try { while ($true) { try { $line=$p.ReadLine(); if ($line -ne $null) { Write-Output $line.TrimEnd(\"`r\",\"`n\") } } catch [TimeoutException] { } } }"
                " finally { if ($p.IsOpen) { $p.Close() } }"
            )
            self._proc = subprocess.Popen(
                ["powershell", "-NoProfile", "-Command", ps_script],
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                errors="replace",
                cwd=str(DATA_ROOT),
            )
        self._thread = threading.Thread(target=self._pump, daemon=True)
        self.running = True
        self._thread.start()

    def _pump(self) -> None:
        try:
            if self._serial is not None:
                while not self._stop.is_set():
                    line = read_serial_line(self._serial)
                    if line:
                        self.lines.append(f"[{now_iso()}] {line}")
                        continue
                    time.sleep(SERIAL_POLL_DELAY)
            else:
                assert self._proc is not None
                while not self._stop.is_set():
                    line = self._proc.stdout.readline() if self._proc.stdout else ""
                    if line:
                        self.lines.append(f"[{now_iso()}] {line.rstrip()}")
                        continue
                    if self._proc.poll() is not None:
                        break
                    time.sleep(SERIAL_POLL_DELAY)
        except Exception as exc:
            if not self._stop.is_set():
                self.add_line(f"Serial connection failed: {exc}. Reconnect the device and start the log again.")
        finally:
            self.running = False
            if self._serial is not None:
                try:
                    self._serial.close()
                except Exception:
                    pass

    def stop(self) -> None:
        self._stop.set()
        if self._serial is not None:
            try:
                self._serial.close()
            except Exception:
                pass
            self._serial = None
        if self._proc and self._proc.poll() is None:
            self._proc.terminate()
            try:
                self._proc.wait(timeout=3)
            except subprocess.TimeoutExpired:
                self._proc.kill()
        if self._thread and self._thread.is_alive():
            self._thread.join(timeout=1.0)
        self.running = False

    def add_line(self, message: str) -> None:
        self.lines.append(f"[{now_iso()}] {message}")

    def snapshot(self) -> dict[str, Any]:
        return {
            "port": self.port,
            "baud": self.baud,
            "running": self.running,
            "lines": list(self.lines),
        }


# ---------------------------------------------------------------------------
# Global application state
# STATE (instantiated near the bottom of the file) is the single process-wide
# ServiceState; AppHandler reads/mutates it on every request instead of
# holding any per-connection state of its own.
# ---------------------------------------------------------------------------
class ServiceState:
    """Process-wide state: job store plus the active serial/Telegraf/test-runner sessions."""

    def __init__(self) -> None:
        self.jobs = JobStore()
        self.serial: SerialSession | None = None
        self.serial_lines: deque[str] = deque(maxlen=400)
        self.serial_port: str = ""
        self.serial_baud: int = 0
        self.test_runner = TestRunnerSession()
        self.telegraf = TelegrafSession()
        self.lock = threading.Lock()
        self.serial_access_lock = threading.Lock()

    def start_serial(self, port: str, baud: int, initial_lines: list[str] | None = None, announce_start: bool = True, only_if_stopped: bool = False) -> dict[str, Any]:
        ensure_migration_port_unlocked(port)
        if not self.serial_access_lock.acquire(blocking=False):
            raise RuntimeError("Serial port is busy with another ServiceTool task.")
        try:
            ensure_migration_port_unlocked(port)
            with self.lock:
                if only_if_stopped and self.serial and self.serial.running:
                    return self.serial.snapshot()
                if initial_lines is not None:
                    self.serial_lines = deque(initial_lines, maxlen=400)
                if self.serial:
                    self.serial.stop()
                self.serial_port = port
                self.serial_baud = baud
                self.serial = SerialSession(port, baud, self.serial_lines)
                self.serial.start()
                if announce_start:
                    self.serial.add_line("Start serial monitor")
                return self.serial.snapshot()
        finally:
            self.serial_access_lock.release()

    def stop_serial(self) -> dict[str, Any]:
        with self.lock:
            if self.serial:
                self.serial.add_line("Stop serial monitor")
                self.serial.stop()
                snapshot = self.serial.snapshot()
                self.serial = None
                return snapshot
            return {"port": self.serial_port, "baud": self.serial_baud, "running": False, "lines": list(self.serial_lines)}

    def serial_snapshot(self) -> dict[str, Any]:
        with self.lock:
            if self.serial:
                return self.serial.snapshot()
            return {"port": self.serial_port, "baud": self.serial_baud, "running": False, "lines": list(self.serial_lines)}

    def clear_serial_log(self) -> dict[str, Any]:
        with self.lock:
            self.serial_lines.clear()
            if self.serial:
                return self.serial.snapshot()
            return {"port": self.serial_port, "baud": self.serial_baud, "running": False, "lines": []}

    def release_serial_port(self, port: str | None = None) -> None:
        with self.lock:
            if self.serial and (port is None or self.serial.port == port):
                self.serial.stop()
                self.serial = None

    def active_serial_config(self, port: str | None = None) -> dict[str, Any] | None:
        with self.lock:
            if not self.serial:
                return None
            if port is not None and self.serial.port != port:
                return None
            return self.serial.snapshot()

    def append_serial_line(self, message: str) -> None:
        with self.lock:
            entry = f"[{now_iso()}] {message}"
            if self.serial:
                self.serial.lines.append(entry)
            else:
                self.serial_lines.append(entry)


# ---------------------------------------------------------------------------
# Optional private Test Runner session
# Launches the Node.js test-runner subprocess from a private Brautomat32
# checkout (see detect_test_runner_environment() above); the tab stays
# hidden in the UI unless that environment is actually present.
# ---------------------------------------------------------------------------
class TestRunnerSession:
    """Runs the optional private Node.js Test Runner as a managed subprocess."""

    def __init__(self) -> None:
        self._lock = threading.RLock()
        self._proc: subprocess.Popen[str] | None = None
        self._thread: threading.Thread | None = None
        self._stop_requested = False
        self._logs: deque[str] = deque(maxlen=4000)
        self.status = "idle"
        self.started_at: str | None = None
        self.finished_at: str | None = None
        self.suite_id = ""
        self.suite_label = ""
        self.summary = ""
        self.error = ""
        self.counts: dict[str, int] = {}
        self.result_summary = ""
        self.report_path = ""
        self.log_path = ""
        self.out_dir = ""
        self.base_url = ""
        self.restore_backup_path = ""

    def _append(self, message: str) -> None:
        self._logs.append(f"[{now_iso()}] {message}")

    def snapshot(self) -> dict[str, Any]:
        with self._lock:
            return {
                "running": self.status in {"running", "stopping", "restoring"},
                "status": self.status,
                "started_at": self.started_at,
                "finished_at": self.finished_at,
                "suite_id": self.suite_id,
                "suite_label": self.suite_label,
                "summary": self.summary,
                "error": self.error,
                "counts": dict(self.counts),
                "result_summary": self.result_summary,
                "report_path": self.report_path,
                "log_path": self.log_path,
                "out_dir": self.out_dir,
                "lines": list(self._logs),
            }

    def start(self, suite: dict[str, Any], base_url: str, device_key: str) -> dict[str, Any]:
        catalog = detect_test_runner_environment()
        if not catalog["enabled"]:
            raise RuntimeError("; ".join(catalog["reasons"]) or "Test Runner is not available")

        tools_dir = pathlib.Path(catalog["tools_dir"])
        repo_root = tools_dir.parent.parent
        config_path = pathlib.Path(str(suite["config_path"]))
        if not config_path.is_file():
            raise RuntimeError(f"Suite config not found: {config_path}")

        suite_id = str(suite["id"])
        timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        out_dir = tools_dir / "reports" / "servicetool" / slugify(suite_id) / timestamp
        out_dir.mkdir(parents=True, exist_ok=True)
        command = [
            "node",
            str(pathlib.Path("tools") / "test-runner" / "src" / "index.js"),
            "batch-suite",
            "--baseUrl",
            base_url,
            "--deviceKey",
            device_key,
            "--config",
            str(config_path),
            "--out",
            str(out_dir),
        ] 

        with self._lock:
            if self._proc or self.status in {"running", "stopping", "restoring"}:
                raise RuntimeError("A test run is already active")
            self._logs.clear()
            self.status = "running"
            self.started_at = now_iso()
            self.finished_at = None
            self.suite_id = suite_id
            self.suite_label = str(suite.get("label") or suite_id)
            self.summary = ""
            self.error = ""
            self.counts = {}
            self.result_summary = ""
            self.report_path = str((out_dir / "report.json").resolve())
            self.log_path = str((out_dir / "service-tool-run.log").resolve())
            self.out_dir = str(out_dir.resolve())
            self.base_url = normalize_base_url(base_url)
            self.restore_backup_path = str((out_dir / "runtime" / "device-backup-start.json").resolve())
            self._stop_requested = False
            self._append(f"Starting test runner: {self.suite_label}")
            self._append(" ".join(command))
            self._proc = subprocess.Popen(
                command,
                cwd=str(repo_root),
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                errors="replace",
                bufsize=1,
            )
            self._thread = threading.Thread(target=self._pump, daemon=True)
            self._thread.start()
            return self.snapshot()

    def stop(self) -> dict[str, Any]:
        with self._lock:
            if not self._proc or self.status != "running":
                return self.snapshot()
            self._stop_requested = True
            self.status = "stopping"
            self.summary = "Stopping test runner ..."
            self._append("Stopping test runner ...")
            self._proc.terminate()
            try:
                self._proc.wait(timeout=3)
            except subprocess.TimeoutExpired:
                self._append("Runner did not stop cleanly. Killing process ...")
                self._proc.kill()
            return self.snapshot()

    def _pump(self) -> None:
        proc: subprocess.Popen[str] | None
        log_path = ""
        report_path = ""
        with self._lock:
            proc = self._proc
            log_path = self.log_path
            report_path = self.report_path
        if proc is None:
            return

        while True:
            line = proc.stdout.readline() if proc.stdout else ""
            if line:
                with self._lock:
                    self._append(line.rstrip())
                continue
            if proc.poll() is not None:
                break
            time.sleep(0.1)

        exit_code = proc.wait()
        report_summary = load_test_runner_report(report_path)
        restore_result: dict[str, Any] = {}
        stop_requested = False
        restore_backup_path = ""
        restore_base_url = ""
        with self._lock:
            stop_requested = self._stop_requested
            restore_backup_path = self.restore_backup_path
            restore_base_url = self.base_url
            if stop_requested:
                self.status = "restoring"
                self.summary = "Restoring original device state ..."
                self.error = ""
                self._append(self.summary)
            elif exit_code == 0:
                self.status = "done"
                self.summary = report_summary.get("summary") or "Test runner completed."
            else:
                self.status = "failed"
                self.error = report_summary.get("error") or f"Test runner exited with code {exit_code}"
                self.summary = report_summary.get("summary") or self.error
            self.counts = report_summary.get("counts") or {}
            self.result_summary = report_summary.get("result_summary") or ""
        if stop_requested:
            backup_path = pathlib.Path(restore_backup_path) if restore_backup_path else pathlib.Path()
            if backup_path.is_file():
                try:
                    restore_result = restore_backup_and_wait(restore_base_url, backup_path.name, backup_path.read_bytes())
                except Exception as exc:  # noqa: BLE001
                    restore_result = {"uploadAccepted": False, "readyPassed": False, "error": str(exc)}
            else:
                restore_result = {
                    "uploadAccepted": False,
                    "readyPassed": False,
                    "error": f"Restore backup not found: {backup_path.name or '-'}",
                }
        with self._lock:
            if stop_requested:
                if restore_result.get("error"):
                    self._append(f"Restore failed: {restore_result['error']}")
                else:
                    self._append(
                        "Restore result: "
                        f"uploadAccepted={restore_result.get('uploadAccepted')}, "
                        f"rebootDetected={restore_result.get('rebootDetected')}, "
                        f"readyPassed={restore_result.get('readyPassed')}, "
                        f"timestampReset={restore_result.get('timestampReset')}"
                    )
                if restore_result.get("readyPassed"):
                    self.status = "stopped"
                    self.summary = "Test runner stopped. Original device state restored."
                    self.error = ""
                else:
                    self.status = "failed"
                    self.error = restore_result.get("error") or "Test runner stopped, but device restore failed."
                    self.summary = self.error
            self.finished_at = now_iso()
            self._append(self.summary or f"Process exited with code {exit_code}")
            pathlib.Path(log_path).write_text("\n".join(self._logs), encoding="utf-8")
            self._proc = None


def load_test_runner_report(report_path: str) -> dict[str, Any]:
    path = pathlib.Path(report_path)
    if not path.is_file():
        return {}
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(payload, dict):
            raise ValueError("Report must be a JSON object")
    except Exception as exc:  # noqa: BLE001
        return {"error": f"invalid report.json: {exc}"}
    return {
        "summary": str(payload.get("summary") or "").strip(),
        "counts": payload.get("counts") if isinstance(payload.get("counts"), dict) else {},
        "status": str(payload.get("status") or "").strip(),
        "error": str(payload.get("error") or "").strip(),
        "result_summary": build_test_runner_results_markdown(payload),
    }


def test_runner_reports_root() -> pathlib.Path | None:
    tools_dir = first_existing_dir(test_runner_dir_candidates("tools"), "test-runner")
    return (tools_dir / "reports" / "servicetool").resolve() if tools_dir else None


def test_runner_report_file(relative: str) -> pathlib.Path:
    root = test_runner_reports_root()
    if root is None:
        raise FileNotFoundError("Test Runner report directory unavailable")
    target = (root / relative).resolve()
    if not target.is_relative_to(root) or not target.is_file():
        raise FileNotFoundError("Report file not found")
    return target


def test_runner_status() -> dict[str, Any]:
    snapshot = STATE.test_runner.snapshot()
    root = test_runner_reports_root()
    if root is None:
        return snapshot
    # A new server session has no in-memory result; recover the last saved run.
    if snapshot["status"] == "idle" and not snapshot.get("report_path"):
        reports = sorted(root.glob("*/*/report.json"), key=lambda path: path.stat().st_mtime, reverse=True)
        for report in reports:
            if not report.resolve().is_relative_to(root):
                continue
            saved = load_test_runner_report(str(report))
            if not saved.get("result_summary"):
                continue
            snapshot.update(saved)
            snapshot.update(status=saved.get("status") or "saved", running=False,
                            suite_id=report.parent.parent.name, suite_label=report.parent.parent.name,
                            report_path=str(report), out_dir=str(report.parent),
                            finished_at=report.parent.name)
            log = report.parent / "service-tool-run.log"
            if log.is_file() and log.resolve().is_relative_to(root):
                snapshot["lines"] = log.read_text(encoding="utf-8", errors="replace").splitlines()[-4000:]
            break
    if snapshot.get("report_path"):
        report = pathlib.Path(snapshot["report_path"]).resolve()
        if report.is_relative_to(root):
            html = report.with_suffix(".html")
            target = html if html.is_file() else report
            if target.is_file() and target.resolve().is_relative_to(root):
                snapshot["report_url"] = "/api/test-runner/reports/" + parse.quote(target.relative_to(root).as_posix())
    return snapshot


STATE = ServiceState()
HTTP_SERVER: ThreadingHTTPServer | None = None


# ---------------------------------------------------------------------------
# Job execution & flash progress
# run_job() is the generic thread launcher used by every long-running API
# action; exclusive_serial_access() pauses the Serial Monitor so flashing,
# backup, or migration can have the COM port to themselves.
# ---------------------------------------------------------------------------
@contextmanager
def exclusive_serial_access(timeout: float = 10.0):
    acquired = STATE.serial_access_lock.acquire(timeout=timeout)
    if not acquired:
        raise RuntimeError("Serial port is busy with another ServiceTool task.")
    monitor = None
    try:
        monitor = STATE.active_serial_config()
        if monitor and monitor.get("running"):
            STATE.stop_serial()
        yield
    finally:
        STATE.serial_access_lock.release()
        if monitor and monitor.get("running"):
            schedule_serial_restart(monitor["port"], monitor["baud"])


def run_job(job: Job, target, *args, **kwargs) -> None:
    def worker() -> None:
        job.status = "running"
        job.started_at = now_iso()
        try:
            result = target(job, *args, **kwargs)
            job.result = result
            job.status = "done"
        except Exception as exc:  # noqa: BLE001
            job.error = str(exc)
            job.log(f"ERROR: {exc}")
            job.status = "failed"
        finally:
            job.finished_at = now_iso()
            log_path = LOG_DIR / f"{job.id}.log"
            log_path.write_text("\n".join(job.logs), encoding="utf-8")

    threading.Thread(target=worker, daemon=True).start()


def telegraf_download_job(job: Job) -> dict[str, Any]:
    """Lädt die Telegraf-Binary im Hintergrund herunter und meldet Fortschritt
    (Status-Zeilen und Prozent) an den Job, den das Frontend pollt."""
    def on_status(message: str) -> None:
        job.log(message)

    def on_progress(done: int, total: int) -> None:
        if total:
            job.set_progress(int(done * 100 / total))
        done_mb = done / (1024 * 1024)
        job.set_current_file(f"{done_mb:.1f} MB / {total / (1024 * 1024):.1f} MB" if total else f"{done_mb:.1f} MB")

    path = download_telegraf(on_status=on_status, on_progress=on_progress)
    job.set_progress(100)
    return {"path": str(path)}


def update_progress_from_line(job: Job, line: str) -> None:
    match = re.search(r"(\d{1,3})\s*%", line)
    if match:
        job.set_progress(int(match.group(1)))


def update_flash_progress(
    job: Job,
    line: str,
    files: list[tuple[str, int, int]],
    state: dict[str, Any],
) -> None:
    if not files:
        return

    current_index = state.get("index", 0)
    per_file_progress: list[float] = state.setdefault("per_file_progress", [0.0] * len(files))  # type: ignore[assignment]
    if len(per_file_progress) < len(files):
        per_file_progress.extend([0.0] * (len(files) - len(per_file_progress)))
    write_start = int(state.get("write_start", 0))
    write_end = int(state.get("write_end", 99))

    started_file = None
    writing_match = re.search(r"Writing\s+'([^']+)'\s+at\s+0x([0-9a-fA-F]+)", line)
    if writing_match:
        started_file = pathlib.PurePath(writing_match.group(1)).name
        started_offset = int(writing_match.group(2), 16)
        for idx, (filename, _, offset) in enumerate(files):
            if filename == started_file and offset == started_offset:
                for completed_idx in range(idx):
                    per_file_progress[completed_idx] = 1.0
                current_index = idx
                break

    percent_match = re.search(r"(\d+(?:\.\d+)?)\s*%", line)
    if percent_match:
        per_file_progress[current_index] = max(per_file_progress[current_index], min(1.0, float(percent_match.group(1)) / 100.0))
    elif re.search(r"^Wrote\s+\d+\s+bytes", line):
        per_file_progress[current_index] = 1.0
    elif started_file is None:
        return

    total_bytes = sum(size for _, size, _ in files)
    if total_bytes <= 0:
        return

    state["index"] = current_index
    completed_bytes = 0.0
    for idx, (_, size, _) in enumerate(files):
        completed_bytes += per_file_progress[idx] * size
    flash_progress = max(0.0, min(1.0, completed_bytes / total_bytes))
    overall = round(write_start + (flash_progress * (write_end - write_start)))
    overall = max(state.get("overall", 0), overall)
    state["overall"] = overall

    current_name = files[current_index][0]
    job.set_current_file(current_name)
    job.set_progress(overall)


def download_config_backup(base_url: str, include_api: bool) -> bytes:
    base = normalize_base_url(base_url)
    post_empty(f"{base}/backup?api={1 if include_api else 0}")
    payload = download_bytes(f"{base}/download?file=/backup.json")
    validate_backup_content(payload)
    return payload


def store_config_backup(base: str, include_api: bool) -> dict[str, Any]:
    payload = download_config_backup(base, include_api)
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    target = BACKUP_DIR / f"brautomat-backup-{stamp}-{uuid.uuid4().hex}.json"
    with target.open("xb") as stream:
        stream.write(payload)
    return {"backup_file": str(target), "size": len(payload)}


def create_backup_job(job: Job, base_url: str, include_api: bool) -> dict[str, Any]:
    base = normalize_base_url(base_url)
    job.set_progress(5)
    job.set_current_file("backup.json")
    job.log(f"Backup starten: {base}")
    result = store_config_backup(base, include_api)
    job.set_progress(100)
    job.log(f"Backup gespeichert: {result['backup_file']}")
    return result

# ---------------------------------------------------------------------------
# Device status & firmware detection
# combined_device_status() reconciles the serial and network probes into the
# single connection state shown in the UI badge: No device / Checking /
# Serial / Online.
# ---------------------------------------------------------------------------
def device_status(base_url: str, *, strict: bool = True) -> dict[str, Any]:
    def probe(candidate):
        host = parse.urlsplit(candidate).hostname or ""
        try:
            address = socket.gethostbyname(host) if host else None
        except OSError:
            address = None
        target = pinned_http_url(candidate, address)
        return host, address, target, json_request(f"{target}/reqVis", timeout=2.5)

    if strict:
        base = normalize_base_url(base_url)
        hostname, resolved_ip, target, vis = probe(base)
    else:
        base, (hostname, resolved_ip, target, vis) = try_base_urls(base_url, probe)
    firmware = extract_firmware_banner(vis.get("firm")) or str(vis.get("firm") or "").strip()
    if not firmware:
        try:
            slot = json_request(f"{target}/reqFirmwareSlot", timeout=2.5)
            if isinstance(slot, dict):
                firmware = extract_firmware_banner(slot.get("firmware")) or str(slot.get("firmware") or "").strip()
        except Exception:
            pass
    testflow_enabled = False
    testflow_schema = 0
    build_type = ""
    try:
        snapshot = json_request(f"{target}/dev/snapshot", timeout=2.5)
        meta = snapshot.get("meta") if isinstance(snapshot, dict) else {}
        if isinstance(meta, dict):
            testflow_enabled = True
            testflow_schema = int(meta.get("testflowSchema") or 0)
            build_type = str(meta.get("buildType") or "").strip()
    except Exception:
        pass
    return {
        "state": "online",
        "transport": "http",
        "base_url": base,
        "verified_url": target,
        "hostname": hostname,
        "resolved_ip": resolved_ip,
        "firmware": firmware,
        "lang": vis.get("lang"),
        "dev": bool(vis.get("dev")),
        "updatechannel": vis.get("updatechannel"),
        "dashboard_only": bool(vis.get("dtp")),
        "active_process": device_process_status(target),
        "testflow_enabled": testflow_enabled,
        "testflow_schema": testflow_schema,
        "build_type": build_type,
        "raw": vis,
    }


def device_process_status(base_url: str) -> dict[str, Any]:
    try:
        data = json_request(f"{base_url}/reqProcessStatus", timeout=2.5)
    except Exception:
        return {"state": "unknown"}
    if not isinstance(data, dict) or data.get("state") not in ("active", "idle"):
        return {"state": "unknown"}
    return data


FIRMWARE_BANNER_RE = re.compile(r"(Brautomat32(?:\s+V)?\s+[^\r\n]*\d+\.\d+(?:\.\d+)?[^\r\n]*)", re.IGNORECASE)


def extract_firmware_banner(line: str) -> str:
    raw = str(line or "")
    clean = re.sub(r"\x1b\[[0-9;]*m", "", raw).replace("\r", "").strip().strip('"').strip("'")
    match = FIRMWARE_BANNER_RE.search(clean)
    return match.group(1).strip() if match else ""


def firmware_banner_from_lines(lines: list[str] | tuple[str, ...] | deque[str]) -> str:
    for line in reversed(list(lines)):
        banner = extract_firmware_banner(line)
        if banner:
            return banner
    return ""


def serial_firmware_version(port: str, baud: int = 115200, timeout: float = 12.0, allow_reset: bool = False) -> dict[str, Any]:
    ensure_migration_port_unlocked(port)
    if not port:
        raise RuntimeError("Serial port missing")
    port = normalize_serial_port_name(port)

    active = STATE.active_serial_config(port)
    if active:
        banner = firmware_banner_from_lines(active.get("lines", []))
        if banner:
            return {
                "firmware": banner,
                "transport": "serial",
                "source": "serial-monitor",
                "port": port,
                "baud": baud,
            }
        raise RuntimeError("Serial monitor active, but no firmware banner found")

    try:
        info = serial_json_command(port, baud, {"cmd": "info"}, timeout=max(2.5, timeout), allow_running_monitor=False)
        data = info.get("data") if isinstance(info, dict) else {}
        firmware = str((data or {}).get("firmware") or "").strip()
        if firmware:
            return {
                "firmware": firmware,
                "transport": "serial",
                "source": "serial-info",
                "port": port,
                "baud": baud,
                "ip": str((data or {}).get("ip") or "").strip(),
                "rssi": (data or {}).get("rssi"),
                "mdns": str((data or {}).get("mdns") or "").strip(),
                "lines": [],
            }
    except Exception as exc:
        if not allow_reset:
            raise RuntimeError(f"Serial firmware detection failed: {exc}") from exc

    if not allow_reset:
        raise RuntimeError("Serial info response contains no firmware version")

    with exclusive_serial_access(timeout=max(10.0, timeout + 2.0)):
        if has_pyserial():
            lines: list[str] = []
            deadline = time.time() + timeout
            with open_serial_port(port, baud, timeout=0.5, write_timeout=2.0) as handle:
                time.sleep(0.2)
                try:
                    handle.reset_input_buffer()
                except Exception:
                    pass
                reset_serial_device(handle)
                while time.time() < deadline:
                    line = read_serial_line(handle)
                    if not line:
                        continue
                    lines.append(line)
                    if "Brautomat32" in line:
                        break
            banner = firmware_banner_from_lines(lines)
            if not banner:
                raise RuntimeError("Firmware version not found in serial boot log")
            return {
                "firmware": banner,
                "transport": "serial",
                "source": "bootlog",
                "port": port,
                "baud": baud,
                "lines": lines[-10:],
            }

        ps_script = f"""
$ErrorActionPreference='SilentlyContinue'
$p=$null
try {{
  $p=New-Object System.IO.Ports.SerialPort('{port}',{baud},'None',8,'one')
  $p.ReadTimeout=500
  $p.NewLine="`n"
  $p.DtrEnable=$false
  $p.RtsEnable=$false
  $p.Open()
  Start-Sleep -Milliseconds 200
  try {{ $p.DiscardInBuffer() }} catch {{ }}
  try {{
    $p.DtrEnable=$true
    $p.RtsEnable=$true
    Start-Sleep -Milliseconds 180
    $p.DtrEnable=$false
    $p.RtsEnable=$false
    Start-Sleep -Milliseconds 220
  }} catch {{ }}
  $deadline=(Get-Date).AddMilliseconds({int(timeout * 1000)})
  while ((Get-Date) -lt $deadline) {{
    try {{
      $line=$p.ReadLine()
      if (-not [string]::IsNullOrWhiteSpace($line)) {{
        Write-Output $line.Trim()
        if ($line -match 'Brautomat32') {{
          break
        }}
      }}
    }} catch [TimeoutException] {{ }}
  }}
}} finally {{
  if ($p -and $p.IsOpen) {{ $p.Close() }}
}}
"""
        completed = subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps_script],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            cwd=str(DATA_ROOT),
            timeout=max(6, int(timeout) + 4),
        )
        if completed.returncode != 0:
            raise RuntimeError(completed.stderr.strip() or completed.stdout.strip() or "Serial version read failed")

        lines = [line.strip() for line in completed.stdout.splitlines() if line.strip()]
        banner = firmware_banner_from_lines(lines)
        if not banner:
            raise RuntimeError("Firmware version not found in serial boot log")
        return {
            "firmware": banner,
            "transport": "serial",
            "source": "bootlog",
            "port": port,
            "baud": baud,
            "lines": lines[-10:],
        }


def combined_device_status(
    base_url: str,
    serial_port: str = "",
    serial_baud: int = 115200,
    serial_timeout: float = 12.0,
    prefer_serial: bool = False,
    *,
    profile_bound: bool = False,
) -> dict[str, Any]:
    status = {
        "state": "offline", "transport": "offline", "firmware": "", "base_url": "",
        "resolved_ip": None, "serial_port": serial_port, "serial_baud": serial_baud,
        "serial_confirmed": False, "version_source": "unavailable", "raw": {},
    }
    serial_info = {}
    serial_service = None
    if serial_port:
        if has_pyserial() and not prefer_serial:
            mode = maintenance_status("", serial_port)
            if mode.get("active") is True:
                serial_service = mode["service"]
            serial_info = mode.get("main") or {}
        if not serial_info and serial_service is None:
            try:
                serial_info = serial_firmware_version(serial_port, serial_baud, timeout=serial_timeout)
            except (OSError, RuntimeError, ValueError) as exc:
                status["serial_error"] = str(exc)

    serial_address = guided_ip_url(str(serial_info.get("ip") or ""))
    address = base_url if profile_bound or not serial_port else serial_address
    if address:
        try:
            network = device_status(address, strict=True)
        except (OSError, RuntimeError, ValueError) as exc:
            status["http_error"] = str(exc)
        else:
            same_device = bool(serial_info) and (
                not profile_bound or bool(serial_address and network.get("resolved_ip")
                                          and serial_address == guided_ip_url(network["resolved_ip"]))
            )
            return {**status, **network, "serial_confirmed": same_device,
                    "serial_mismatch": bool(profile_bound and serial_address and network.get("resolved_ip") and not same_device),
                    "serial_firmware": serial_info.get("firmware", "") if same_device else "",
                    "version_source": "http-ip" if serial_port and not profile_bound else "http"}

    if serial_service is not None:
        return {**status, "state": "serial", "transport": "serial", "mode": "service",
                "firmware": "Brautomat32 ServiceApp", "raw": serial_service,
                "serial_confirmed": True, "version_source": "maintenance-status"}
    if serial_info:
        status.update(state="serial", transport="serial", serial_confirmed=True,
                      firmware=serial_info.get("firmware", ""),
                      version_source=serial_info.get("source", "serial"))
    return status


def validate_serial_reply(value: Any, command: str) -> dict[str, Any]:
    if not isinstance(value, dict) or value.get("cmd") != command:
        raise RuntimeError("Unexpected serial response")
    if value.get("ok") is not True:
        raise RuntimeError(f"Serial {command}: {value.get('error') or 'command rejected'}")
    return value


def serial_json_command(
    port: str,
    baud: int,
    payload: dict[str, Any],
    timeout: float = 12.0,
    allow_running_monitor: bool = False,
) -> dict[str, Any]:
    port = normalize_serial_port_name(port)
    ensure_serial_command_port_available(port, allow_running_monitor=allow_running_monitor)
    with exclusive_serial_access(timeout=max(10.0, timeout + 2.0)):
        if has_pyserial():
            encoded = f"BST:{json.dumps(payload, separators=(',', ':'))}\n".encode("utf-8")
            with open_serial_port(port, baud, timeout=0.5, write_timeout=2.0) as handle:
                time.sleep(0.25)
                try:
                    handle.reset_input_buffer()
                    handle.reset_output_buffer()
                except Exception:
                    pass
                handle.write(encoded)
                handle.flush()
                deadline = time.time() + timeout
                while time.time() < deadline:
                    line = read_serial_line(handle)
                    if not line or not line.startswith("BST:"):
                        continue
                    try:
                        value = json.loads(line[4:].strip())
                    except ValueError:
                        continue
                    if not isinstance(value, dict) or value.get("cmd") != payload.get("cmd"):
                        continue
                    return validate_serial_reply(value, payload["cmd"])
            raise RuntimeError("No serial response")

        encoded = base64.b64encode((f"BST:{json.dumps(payload, separators=(',', ':'))}\n").encode("utf-8")).decode("ascii")
        ps_script = f"""
$ErrorActionPreference='Stop'
$p=New-Object System.IO.Ports.SerialPort('{port}',{baud},'None',8,'one')
$p.ReadTimeout=500
$p.WriteTimeout=2000
$p.DtrEnable=$false
$p.RtsEnable=$false
$p.NewLine="`n"
$p.Open()
try {{
  Start-Sleep -Milliseconds 250
  $p.DiscardInBuffer()
  $p.DiscardOutBuffer()
  $payload=[System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String('{encoded}'))
  $p.Write($payload)
  $deadline=(Get-Date).AddMilliseconds({int(timeout * 1000)})
  while ((Get-Date) -lt $deadline) {{
    try {{
      $line=$p.ReadLine()
      if ($line -and $line.StartsWith('BST:')) {{
        try {{ $reply=$line.Substring(4).Trim() | ConvertFrom-Json }} catch {{ continue }}
        $sent=$payload.Substring(4).Trim() | ConvertFrom-Json
        if ($reply.cmd -eq $sent.cmd) {{
          Write-Output $line.Substring(4).Trim()
          break
        }}
      }}
    }} catch [TimeoutException] {{ }}
  }}
}} finally {{
  if ($p.IsOpen) {{ $p.Close() }}
}}
"""
        completed = subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps_script],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            cwd=str(DATA_ROOT),
            timeout=max(5, int(timeout) + 5),
        )
        if completed.returncode != 0:
            raise RuntimeError(completed.stderr.strip() or completed.stdout.strip() or "Serial command failed")

        output = completed.stdout.strip()
        if not output:
            raise RuntimeError("No serial response")

        return validate_serial_reply(json.loads(output), payload["cmd"])


def observe_wifi_reboot(port: str, baud: int, timeout: float = 35.0) -> dict[str, Any]:
    if not port:
        return {"result": "unknown", "reason": "serial-port-missing"}
    port = normalize_serial_port_name(port)
    try:
        ensure_serial_command_port_available(port)
    except RuntimeError as exc:
        return {"result": "unknown", "reason": "serial-busy", "error": str(exc)}

    with exclusive_serial_access(timeout=max(10.0, timeout + 2.0)):
        if has_pyserial():
            deadline = time.time() + timeout
            result = {"result": "unknown", "line": "", "reason": "timeout"}
            while time.time() < deadline:
                try:
                    with open_serial_port(port, baud, timeout=0.5, write_timeout=2.0) as handle:
                        while time.time() < deadline:
                            line = read_serial_line(handle)
                            if not line:
                                continue
                            if "IP address:" in line or "mDNS http://" in line or "wlan online ip=" in line:
                                return {"result": "success", "line": line, "reason": "device-online"}
                            if "starting WiFi Config Portal" in line or "open http://192.168.4.1" in line or "wifi recovery AP ready ip=" in line:
                                return {"result": "failed", "line": line, "reason": "config-portal"}
                except Exception:
                    pass
                time.sleep(0.4)
            return result

        ps_script = f"""
$ErrorActionPreference='SilentlyContinue'
$deadline=(Get-Date).AddMilliseconds({int(timeout * 1000)})
$result=@{{result='unknown'; line=''; reason='timeout'}}
while ((Get-Date) -lt $deadline) {{
  $p=$null
  try {{
    $p=New-Object System.IO.Ports.SerialPort('{port}',{baud},'None',8,'one')
    $p.ReadTimeout=500
    $p.NewLine="`n"
    $p.Open()
    while ((Get-Date) -lt $deadline -and $p.IsOpen) {{
      try {{
        $line=$p.ReadLine().Trim()
        if (-not [string]::IsNullOrWhiteSpace($line)) {{
          if ($line -match 'IP address:' -or $line -match 'mDNS http://' -or $line -match 'wlan online ip=') {{
            $result=@{{result='success'; line=$line; reason='device-online'}}
            ($result | ConvertTo-Json -Compress)
            return
          }}
          if ($line -match 'starting WiFi Config Portal' -or $line -match 'open http://192.168.4.1' -or $line -match 'wifi recovery AP ready ip=') {{
            $result=@{{result='failed'; line=$line; reason='config-portal'}}
            ($result | ConvertTo-Json -Compress)
            return
          }}
        }}
      }} catch [TimeoutException] {{ }}
      catch {{ break }}
    }}
  }} catch {{ }}
  finally {{
    if ($p -and $p.IsOpen) {{ $p.Close() }}
  }}
  Start-Sleep -Milliseconds 400
}}
($result | ConvertTo-Json -Compress)
"""
        completed = subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps_script],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            cwd=str(DATA_ROOT),
            timeout=max(10, int(timeout) + 10),
        )
        if completed.returncode != 0:
            return {
                "result": "unknown",
                "reason": "observer-error",
                "stderr": completed.stderr.strip(),
                "stdout": completed.stdout.strip(),
            }
        output = completed.stdout.strip()
        if not output:
            return {"result": "unknown", "reason": "no-output"}
        try:
            data = json.loads(output)
            if isinstance(data, dict):
                return data
        except json.JSONDecodeError:
            pass
        return {"result": "unknown", "reason": "invalid-output", "raw": output}


def firmware_slot(base_url: str) -> dict[str, Any]:
    data = json_request(f"{normalize_base_url(base_url)}/reqFirmwareSlot")
    return data if isinstance(data, dict) else {"raw": data}


# ---------------------------------------------------------------------------
# Firmware update & migration-readiness checks
# Compares the device's current firmware version against the remote repo
# version/migration thresholds (MIGRATION_MIN_VERSION / _TARGET_VERSION).
# ---------------------------------------------------------------------------
def current_firmware_version(base_url: str) -> tuple[str, tuple[int, int, int]]:
    slot = firmware_slot(base_url)
    version = str(slot.get("firmware", "")).strip()
    if not version:
        raise RuntimeError("Device firmware version unavailable")
    return version, require_version_tuple(version, "Device")


def remote_repo_version(ref: str) -> tuple[str, tuple[int, int, int]]:
    data = json_request(github_version_json_url(ref), timeout=20.0)
    if not isinstance(data, dict):
        raise RuntimeError(f"Remote version info for {ref} is invalid")
    version = str(data.get("version", "")).strip()
    if not version:
        raise RuntimeError(f"Remote version info for {ref} is missing version")
    return version, require_version_tuple(version, f"Remote {ref}")


def remote_repo_version_manifest(ref: str, package_root: str = "build", *, idf6: bool = False) -> dict[str, Any]:
    if package_root == "Updates":
        url = github_raw_language_base(ref) + ("Updates/version-idf6.json" if idf6 else "Updates/version.json")
    else:
        url = github_version_json_url(ref)
    data = json_request(url, timeout=20.0)
    if not isinstance(data, dict):
        raise RuntimeError(f"Remote version info for {ref} is invalid")
    version = str(data.get("version", "")).strip()
    if not version:
        raise RuntimeError(f"Remote version info for {ref} is missing version")
    data["version"] = version
    data["ref"] = ref
    return data



def read_firmware_update_info(base_url: str, firmware: str) -> dict | None:
    """Read the device preference. Only an absent endpoint enables legacy selection."""
    base = normalize_base_url(base_url)
    try:
        info = json_request(f"{base}/api/firmware/update-info", timeout=4.0)
    except error.HTTPError as exc:
        if exc.code == 404:
            return None
        raise
    installed = info.get("installed") if isinstance(info, dict) else None
    target = info.get("target") if isinstance(info, dict) else None
    if not isinstance(installed, dict) or not isinstance(target, dict):
        raise ValueError("Invalid firmware update information from the device")
    if require_version_tuple(installed.get("version"), "Installed") != require_version_tuple(firmware, "Device"):
        raise ValueError("Firmware update information does not match the running firmware")
    channel = target.get("channel")
    transport = target.get("transport")
    if (channel not in ("Release", "Development") or transport not in ("web", "usb") or
            target.get("idfMajor") != 6 or installed.get("idfMajor") not in (5, 6)):
        raise ValueError("Invalid firmware channel or update transport from the device")
    development = channel == "Development"
    ref = "development" if development else "main"
    source = "development_idf6" if development else "release_idf6"
    if target.get("manifest") != github_raw_language_base(ref) + "Updates/version-idf6.json":
        raise ValueError("Firmware update manifest does not match the public channel")
    layout = installed.get("layout")
    if not isinstance(layout, dict):
        raise ValueError("Invalid device partition layout")
    expected = migration_engine.IDF6_LAYOUT if installed["idfMajor"] == 6 else migration_engine.NEW_LAYOUT
    for label, kind, _, offset, size in expected:
        if kind != 0:
            continue
        slot = layout.get(label)
        if not isinstance(slot, dict) or (slot.get("offset"), slot.get("size")) != (offset, size):
            raise ValueError("Device partition layout does not match its firmware generation")
    if installed.get("variant") not in ("Release", "Development", "Debug", "Unknown"):
        raise ValueError("Invalid installed firmware variant")
    if transport == "web" and (installed["idfMajor"] != 6 or installed["variant"] != channel):
        raise ValueError("Device reported WebUpdate for an incompatible firmware channel")
    return {"source": source, "channel": channel, "ref": ref, "transport": transport, "installed": installed}


def configured_firmware_update_status(status: dict, info: dict, base_url: str) -> dict:
    ref, channel = info["ref"], info["channel"]
    try:
        manifest = remote_repo_version_manifest(ref, "Updates", idf6=True)
    except error.HTTPError as exc:
        if exc.code == 404 and channel == "Development":
            raise RuntimeError("guided_development_unavailable") from exc
        raise
    variants = {"release"} if channel == "Release" else {"develop", "development"}
    if str(manifest.get("type", "")).strip().lower() not in variants:
        raise ValueError("IDF6 manifest variant does not match the device update channel")
    current = require_version_tuple(info["installed"]["version"], "Installed")
    version = manifest["version"]
    remote = require_version_tuple(version, "Target")
    if remote[:2] < (1, 71):
        raise ValueError("The configured manifest is not an IDF6 firmware package")
    if remote < current or (remote == current and info["installed"]["variant"] == channel):
        decision = "no_newer"
    elif info["installed"]["idfMajor"] == 5:
        decision = "migration_required"
    else:
        decision = "same_generation" if info["transport"] == "web" else "usb_required"
    return {
        "current_version": status["firmware"], "version": version, "type": channel,
        "release_date": manifest.get("release_date") or manifest.get("released_at") or "",
        "notes": manifest.get("notes") or "", "ref": ref, "decision": decision,
        "available": decision == "same_generation", "target_source": info["source"],
        "device": {
            "base_url": status.get("base_url") or normalize_base_url(base_url),
            "resolved_ip": status.get("resolved_ip"),
            "state": status.get("state") or "online",
            "dev": channel == "Development",
            "active_process": status.get("active_process") or {"state": "unknown"},
        },
    }


def firmware_update_status(base_url: str, *, verified_device: dict | None = None) -> dict[str, Any]:
    status = verified_device if verified_device is not None else device_status(base_url)
    current_version = str(status.get("firmware") or "").strip()
    if not current_version:
        raise RuntimeError("Device firmware version unavailable")
    current_parsed = require_version_tuple(current_version, "Device")
    if current_parsed[:2] >= (1, 70):
        info = read_firmware_update_info(status.get("verified_url") or status.get("base_url") or base_url, current_version)
        if info is not None:
            return configured_firmware_update_status(status, info, base_url)
    is_development = bool(status.get("dev")) or "develop" in current_version.lower()
    root = package_root_for_firmware(current_version)
    channel = status.get("updatechannel")
    source = {0: "release", 1: "development", 2: "development_170"}.get(channel)
    if source is None:
        source = "development_170" if root == "Updates" and is_development else ("development" if is_development else "release")
    update_source = (status.get("raw") or {}).get("updateSource")
    if update_source is not None:
        manifest_url = update_source.get("manifest") if isinstance(update_source, dict) else None
        known_manifests = {
            github_raw_language_base("main") + "Updates/version-idf6.json": "release_idf6",
            github_raw_language_base("development") + "Updates/version-idf6.json": "development_idf6",
            github_raw_language_base("development") + "Updates/version.json": "development_170",
        }
        source = known_manifests.get(manifest_url) if isinstance(manifest_url, str) else None
        if source is None:
            raise ValueError("Unknown device WebUpdate channel")
    ref = package_branch(source, root)
    idf6 = selected_idf6(source, "")
    manifest = remote_repo_version_manifest(ref, root, **({"idf6": True} if idf6 else {}))
    if idf6:
        variants = {"release"} if source == "release_idf6" else {"develop", "development"}
        if str(manifest.get("type", "")).strip().lower() not in variants:
            raise ValueError("IDF6 manifest variant does not match the device WebUpdate channel")
    remote_version = str(manifest.get("version") or "").strip()
    remote_parsed = require_version_tuple(remote_version, f"Remote {ref}")
    current_modern = current_parsed >= migration_engine.SERVICEAPP_MIN_VERSION
    remote_modern = remote_parsed >= migration_engine.SERVICEAPP_MIN_VERSION
    if not current_modern and remote_modern:
        decision = "migration_required"
    elif current_modern and not remote_modern:
        decision = "invalid_package"
    else:
        decision = "same_generation" if remote_parsed > current_parsed else "no_newer"
    return {
        "current_version": current_version,
        "version": remote_version,
        "release_date": manifest.get("release_date") or manifest.get("released_at") or "",
        "type": manifest.get("type") or ("Development" if is_development else "Release"),
        "notes": manifest.get("notes") or "",
        "ref": ref,
        "decision": decision,
        "available": decision == "same_generation",
        "device": {
            "base_url": status.get("base_url") or normalize_base_url(base_url),
            "resolved_ip": status.get("resolved_ip"),
            "state": status.get("state") or "online",
            "dev": bool(status.get("dev")),
            "active_process": status.get("active_process") or {"state": "unknown"},
        },
    }


def firmware_webupdate_job(job: Job, base_url: str, include_api: bool, *, guided_check=None,
                           expected_version: str = "", expected_source: str = "",
                           preview: dict | None = None) -> dict[str, Any]:
    job.log("Firmware WebUpdate: prüfe Gerät")
    status = (firmware_update_status(base_url, verified_device=guided_check())
              if guided_check else firmware_update_status(base_url))
    if ((expected_version and status["version"] != expected_version) or
            (expected_source and status.get("target_source") != expected_source)):
        raise RuntimeError("guided_package_changed")
    if status.get("decision") == "usb_required":
        raise RuntimeError("Firmware for the configured channel must be installed via USB")
    if status.get("decision") == "migration_required":
        raise RuntimeError("Firmware WebUpdate blocked: switching from 1.66.x or older to "
                           "1.67 or newer requires layout migration. Use Migration.")
    if status.get("decision") == "invalid_package":
        raise RuntimeError("Firmware WebUpdate blocked: the published target belongs to the old "
                           "generation and is incompatible with the ServiceApp layout.")
    process = status.get("device", {}).get("active_process") or {}
    if process.get("state") != "idle":
        raise RuntimeError("Firmware WebUpdate blocked: process is active or its state is unknown")
    if not status.get("available"):
        raise RuntimeError("No newer firmware version available")

    base = normalize_base_url(base_url)
    if normalize_base_url(status["device"]["base_url"]) != base:
        raise RuntimeError("Device changed")
    if preview is not None:
        if (preview.get("resolved_ip") != status["device"].get("resolved_ip") or
                any(preview.get(key) != status.get(key) for key in ("current_version", "version", "ref", "target_source"))):
            raise RuntimeError("Device or update changed")
        base = pinned_http_url(base, status["device"].get("resolved_ip"))
    job.set_progress(5)
    job.set_current_file("backup.json")
    job.log(f"Backup starten: {base}")
    backup = store_config_backup(base, include_api)
    job.set_progress(55)
    job.log(f"Backup gespeichert: {backup['backup_file']}")

    job.set_current_file("/startHTTPUpdate")
    job.log(f"Starte Firmware WebUpdate: {status['current_version']} -> {status['version']} ({status['ref']})")
    if guided_check:
        guided_check()
    if status.get("target_source"):
        info = read_firmware_update_info(base, status["current_version"])
        if info is None or info["source"] != status["target_source"] or info["transport"] != "web":
            raise RuntimeError("guided_package_changed")
    update_response = post_disruptive_empty(f"{base}/startHTTPUpdate", timeout=45.0)
    job.set_progress(100)
    job.log(f"WebUpdate akzeptiert über {base}: {update_response.strip() or 'ok'}")
    return {
        "backup_file": backup["backup_file"],
        "backup_size": backup["size"],
        "current_version": status["current_version"],
        "target_version": status["version"],
        "ref": status["ref"],
        "response": update_response.strip() or "ok",
    }


def wait_for_device_version(base_url: str, minimum: tuple[int, int, int], timeout: float = 240.0, interval: float = 5.0) -> dict[str, Any]:
    deadline = time.time() + timeout
    last_error: Exception | None = None
    while time.time() < deadline:
        try:
            slot = firmware_slot(base_url)
            version = str(slot.get("firmware", "")).strip()
            parsed = require_version_tuple(version, "Updated device")
            if parsed >= minimum:
                return {"version": version, "parsed": parsed, "slot": slot}
        except Exception as exc:  # noqa: BLE001
            last_error = exc
        time.sleep(interval)
    if last_error:
        raise RuntimeError(f"Device did not reach required version in time: {last_error}") from last_error
    raise RuntimeError("Device did not reach required version in time")


def start_http_preupdate_to_minimum_migration_version(job: Job, base_url: str) -> dict[str, Any]:
    remote_version, remote_parsed = remote_repo_version("main")
    required = MIGRATION_MIN_VERSION
    if remote_parsed != required:
        raise RuntimeError(
            f"Pre-update requires public main to be exactly {version_label(required)}. Current main is {remote_version}."
        )
    job.log(f"Pre-update required: device is below {version_line_label(required)}")
    job.log(f"Start HTTP update to {version_label(required)} via /startHTTPUpdate")
    post_empty(f"{normalize_base_url(base_url)}/startHTTPUpdate", timeout=20.0)
    job.set_progress(15)
    update_result = wait_for_device_version(base_url, required, timeout=300.0, interval=5.0)
    job.log(f"Pre-update completed: {update_result['version']}")
    job.set_progress(35)
    return {"target_version": remote_version, "result": update_result}


def restore_backup(base_url: str, filename: str, content: bytes) -> dict[str, Any]:
    base = normalize_base_url(base_url)
    validate_backup_content(content)
    try:
        response = post_multipart(f"{base}/restore", "file", filename, content, timeout=25.0)
        return {"response": response.strip() or "ok", "accepted": True}
    except error.HTTPError:
        raise
    except (
        error.URLError,
        TimeoutError,
        socket.timeout,
        ConnectionResetError,
        BrokenPipeError,
        http.client.RemoteDisconnected,
    ) as exc:
        raise RuntimeError("Restore not confirmed: connection failed or closed. Check the device before retrying.") from exc


def validate_backup_content(content: bytes) -> dict:
    try:
        value = json.loads(content.decode("utf-8-sig"))
    except (ValueError, UnicodeError) as exc:
        raise ValueError("Backup is not valid JSON") from exc
    if not isinstance(value, dict) or not isinstance(value.get("config"), list) or not value["config"]:
        raise ValueError("Backup configuration is missing or invalid")
    return value


def restore_job(job: Job, base_url: str, filename: str, content: bytes, *, progress_start: int = 0) -> dict[str, Any]:
    job.log(f"Start restore: {normalize_base_url(base_url)}")
    result = restore_backup(base_url, filename, content)
    job.log(f"Restore response: {result.get('response', 'ok')}")
    job.set_progress((100 + progress_start) // 2)
    job.log("Restore applied; waiting for device availability after restart")
    time.sleep(3.0)
    deadline = time.monotonic() + 75.0
    stable = 0
    while time.monotonic() < deadline:
        try:
            vis = json_request(f"{normalize_base_url(base_url)}/reqVis", timeout=3.0)
            if not isinstance(vis, dict) or parse_version_tuple(str(vis.get("firm") or "")) is None:
                raise ValueError("Invalid device status")
            stable += 1
            if stable >= 2:
                result["readyPassed"] = True
                break
        except (OSError, ValueError):
            stable = 0
        time.sleep(1.0)
    else:
        raise RuntimeError("Restore applied, but device availability after restart was not confirmed")
    job.set_progress(100)
    return result


# ---------------------------------------------------------------------------
# Backup management
# Local JSON config backups: create/list/restore/rename/delete, plus the
# user-note metadata (backup_info.json) kept alongside them.
# ---------------------------------------------------------------------------
def backup_file_path(filename: str) -> pathlib.Path:
    clean = pathlib.PurePath(str(filename)).name.strip()
    if not clean or clean in {".", ".."}:
        raise ValueError("Invalid backup filename")
    path = BACKUP_DIR / clean
    if path.suffix.lower() != ".json":
        raise ValueError("Only JSON backup files are supported")
    return path


def extract_backup_version(path: pathlib.Path) -> str:
    try:
        raw = path.read_text(encoding="utf-8", errors="ignore")
    except OSError:
        return ""
    match = re.search(r'"VER"\s*:\s*"([^"]+)"', raw)
    if match:
        return match.group(1).strip()
    try:
        data = json.loads(raw)
    except Exception:
        return ""
    try:
        config_entries = data.get("config", [])
        if isinstance(config_entries, list):
            for entry in config_entries:
                cfg = entry.get("config") if isinstance(entry, dict) else None
                misc = cfg.get("misc") if isinstance(cfg, dict) else None
                if isinstance(misc, list):
                    for misc_entry in misc:
                        version = str((misc_entry or {}).get("VER", "")).strip()
                        if version:
                            return version
    except Exception:
        return ""
    return ""


def list_config_backups() -> list[dict[str, Any]]:
    files: list[dict[str, Any]] = []
    for item in sorted(BACKUP_DIR.glob("*.json"), key=lambda p: p.stat().st_mtime, reverse=True):
        if item.name == ".backup-info.json":
            continue
        if not item.is_file():
            continue
        stat = item.stat()
        files.append(
            {
                "name": item.name,
                "version": extract_backup_version(item),
                "mtime": datetime.fromtimestamp(stat.st_mtime).strftime("%Y-%m-%d %H:%M:%S"),
                "size": stat.st_size,
            }
        )
    return files


def backup_info_path() -> pathlib.Path:
    return BACKUP_DIR / ".backup-info.json"


def load_backup_info() -> dict[str, str]:
    path = backup_info_path()
    if not path.exists():
        return {}
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return {}
    if not isinstance(payload, dict):
        return {}
    return {
        pathlib.PurePath(str(key)).name: value
        for key, value in payload.items()
        if pathlib.PurePath(str(key)).name and isinstance(value, str)
    }


def save_backup_info(values: dict[str, str]) -> None:
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    clean_values = {
        pathlib.PurePath(str(key)).name: str(value)
        for key, value in values.items()
        if pathlib.PurePath(str(key)).name and str(value).strip()
    }
    backup_info_path().write_text(json.dumps(clean_values, ensure_ascii=False, indent=2, sort_keys=True), encoding="utf-8")


def backup_user_info(filename: str) -> str:
    return load_backup_info().get(backup_file_path(filename).name, "")


def update_backup_user_info(filename: str, note: str) -> dict[str, Any]:
    path = backup_file_path(filename)
    if not path.exists():
        raise FileNotFoundError(f"Backup not found: {path.name}")
    values = load_backup_info()
    note_text = str(note or "").strip()
    if note_text:
        values[path.name] = note_text
    else:
        values.pop(path.name, None)
    save_backup_info(values)
    return {"filename": path.name, "user_info": note_text}


def wrapped_backup_payload(item: Any, key: str) -> Any:
    if isinstance(item, dict):
        return item.get(key)
    return None


def backup_item_name(item: Any, section: str, index: int) -> str:
    key = "profile" if section == "profiles" else "recipe"
    payload = wrapped_backup_payload(item, key)
    if not isinstance(payload, dict):
        return f"{section}-{index}"
    if section == "profiles":
        profile = first_list_item(payload, "profile")
        return str(profile.get("pname") or payload.get("File") or f"profile-{index}")
    misc = first_list_item(payload, "misc")
    return str(
        misc.get("Sudname")
        or misc.get("Fername")
        or misc.get("File")
        or payload.get("File")
        or f"{section}-{index}"
    )


def backup_detail(filename: str) -> dict[str, Any]:
    path = backup_file_path(filename)
    if not path.exists():
        raise FileNotFoundError(f"Backup not found: {path.name}")
    payload = read_inventory_payload(path)
    stat = path.stat()
    detail: dict[str, Any] = {
        "filename": path.name,
        "size": stat.st_size,
        "mtime": datetime.fromtimestamp(stat.st_mtime).strftime("%Y-%m-%d %H:%M:%S"),
        "source": "backup",
        "sections": [],
        "user_info": backup_user_info(path.name),
        "user_info_editable": True,
    }
    if not isinstance(payload, dict):
        detail["sections"].append({"title": "Backup", "rows": [{"Format": "Text", "Info": f"{len(str(payload))} characters"}]})
        return detail

    config_entries = payload.get("config") if isinstance(payload.get("config"), list) else []
    profiles = payload.get("profiles") if isinstance(payload.get("profiles"), list) else []
    recipes = payload.get("recipes") if isinstance(payload.get("recipes"), list) else []
    fermenter = payload.get("fermenter") if isinstance(payload.get("fermenter"), list) else []
    detail["sections"].append(
        {
            "title": "Backup",
            "rows": [
                {
                    "Version": extract_backup_version(path) or "-",
                    "Config": len(config_entries),
                    "Profiles": len(profiles),
                    "Mash plans": len(recipes),
                    "Fermenter plans": len(fermenter),
                }
            ],
        }
    )

    config_payload = None
    for item in config_entries:
        candidate = wrapped_backup_payload(item, "config")
        if isinstance(candidate, dict):
            config_payload = candidate
            break
    if config_payload:
        config_summary = summarize_inventory_payload("config", config_payload, pathlib.Path("config.txt"))
        detail["sections"].extend(config_summary.get("sections", []))

    for title, section, values in [
        ("Profiles", "profiles", profiles),
        ("Mash plans", "recipes", recipes),
        ("Fermenter plans", "fermenter", fermenter),
    ]:
        rows = [{"#": index, "Name": backup_item_name(item, section, index)} for index, item in enumerate(values, start=1)]
        detail["sections"].append({"title": title, "rows": rows})
    return detail


def delete_config_backup(filename: str) -> dict[str, Any]:
    path = backup_file_path(filename)
    if not path.exists():
        raise FileNotFoundError(f"Backup not found: {path.name}")
    path.unlink()
    values = load_backup_info()
    values.pop(path.name, None)
    save_backup_info(values)
    return {"deleted": path.name}


def rename_config_backup(old_name: str, new_name: str) -> dict[str, Any]:
    source = backup_file_path(old_name)
    target = backup_file_path(new_name if str(new_name).lower().endswith(".json") else f"{new_name}.json")
    if not source.exists():
        raise FileNotFoundError(f"Backup not found: {source.name}")
    if target.exists():
        raise FileExistsError(f"Backup already exists: {target.name}")
    source.rename(target)
    values = load_backup_info()
    if source.name in values:
        values[target.name] = values.pop(source.name)
        save_backup_info(values)
    return {"renamed": source.name, "target": target.name}


def restore_local_backup(base_url: str, filename: str) -> dict[str, Any]:
    path = backup_file_path(filename)
    if not path.exists():
        raise FileNotFoundError(f"Backup not found: {path.name}")
    return restore_backup(base_url, path.name, path.read_bytes())


def restore_backup_and_wait(base_url: str, filename: str, content: bytes, timeout: float = 75.0) -> dict[str, Any]:
    before_snapshot = None
    before_error = ""
    try:
        before_snapshot = json_request(f"{normalize_base_url(base_url)}/dev/snapshot", timeout=3.0)
    except Exception as exc:  # noqa: BLE001
        before_error = str(exc)

    upload = restore_backup(base_url, filename, content)
    deadline = time.time() + max(timeout, 5.0)
    last_snapshot = None
    last_error = ""
    stable_hits = 0
    saw_unavailable = False

    while time.time() < deadline:
        try:
            snapshot = json_request(f"{normalize_base_url(base_url)}/dev/snapshot", timeout=3.5)
            last_snapshot = snapshot
            if bool((snapshot or {}).get("meta", {}).get("debug")):
                stable_hits += 1
                if stable_hits >= 2:
                    break
            else:
                stable_hits = 0
        except Exception as exc:  # noqa: BLE001
            saw_unavailable = True
            stable_hits = 0
            last_error = str(exc)
        time.sleep(0.5)

    before_ts = before_snapshot.get("meta", {}).get("timestampMs") if isinstance(before_snapshot, dict) else None
    after_ts = last_snapshot.get("meta", {}).get("timestampMs") if isinstance(last_snapshot, dict) else None
    timestamp_reset = isinstance(before_ts, (int, float)) and isinstance(after_ts, (int, float)) and after_ts < before_ts
    ready_passed = stable_hits >= 2 and isinstance(last_snapshot, dict)
    reboot_detected = bool(upload.get("device_rebooted")) or saw_unavailable or timestamp_reset
    result = {
        "uploadAccepted": bool(upload.get("accepted")) or reboot_detected,
        "rebootDetected": reboot_detected,
        "readyPassed": ready_passed,
        "timestampReset": timestamp_reset,
        "response": str(upload.get("response") or "").strip(),
        "beforeError": before_error,
        "lastError": last_error,
    }
    if not ready_passed:
        result["error"] = last_error or "Device did not become ready after restore."
    return result


# ---------------------------------------------------------------------------
# WiFi provisioning & migration package/version helpers
# WiFi scan/save/reset over network or serial, plus the package validation
# used before/around a firmware migration (version checks, WiFi capture and
# restore across the migration flash).
# ---------------------------------------------------------------------------
def wifi_reset(base_url: str, serial_port: str = "", serial_baud: int = 115200) -> dict[str, Any]:
    if serial_port:
        data = serial_json_command(serial_port, serial_baud, {"cmd": "wifi_reset"})
        verification = observe_wifi_reboot(serial_port, serial_baud, timeout=25.0)
        payload = data.get("data", {}) if isinstance(data, dict) else {}
        if not isinstance(payload, dict):
            payload = {}
        payload["transport"] = "serial"
        payload["verification"] = verification
        return payload
    base = normalize_base_url(base_url)
    response = post_json(f"{base}/setMisc", {"reset": True})
    return {"base_url": base, "response": response.strip() or "ok", "transport": "http"}


def schedule_serial_restart(port: str, baud: int, lines: list[str] | None = None, delay_seconds: float = 2.5) -> None:
    def worker() -> None:
        time.sleep(delay_seconds)
        for _ in range(40):
            active = STATE.active_serial_config()
            if active and active.get("running"):
                return  # A user has already started another monitor.
            try:
                STATE.start_serial(port, baud, lines, announce_start=True, only_if_stopped=True)
                return
            except RuntimeError:
                time.sleep(0.25)
            except Exception as exc:
                STATE.append_serial_line(f"Serial monitor restart failed: {exc}")
                return
        STATE.append_serial_line("Serial monitor remains stopped: port is still busy.")

    threading.Thread(target=worker, daemon=True).start()


def reboot_device(base_url: str, serial_port: str = "", serial_baud: int = 115200) -> dict[str, Any]:
    http_error: str | None = None
    if base_url:
        try:
            base = normalize_base_url(base_url)
            response = post_disruptive_empty(f"{base}/reboot", timeout=20.0)
            return {"base_url": base, "response": response.strip() or "ok", "transport": "http"}
        except Exception as exc:  # noqa: BLE001
            http_error = str(exc)
            if not serial_port:
                raise

    if not serial_port:
        raise RuntimeError(http_error or "Serial port missing for reboot fallback.")

    ensure_serial_command_port_available(serial_port, allow_running_monitor=True)
    active = STATE.active_serial_config(serial_port)
    restart_needed = bool(active and active.get("running"))
    restart_lines = list(active.get("lines", [])) if active else []
    if restart_needed:
        restart_lines.append(f"[{now_iso()}] API reboot unavailable, fallback to serial")
        restart_lines.append(f"[{now_iso()}] Reboot device")
        STATE.stop_serial()
    try:
        data = serial_json_command(serial_port, serial_baud, {"cmd": "reboot"})
    finally:
        if restart_needed:
            schedule_serial_restart(serial_port, int(active["baud"]), restart_lines)
    payload = data.get("data", {}) if isinstance(data, dict) else {}
    if not isinstance(payload, dict):
        payload = {}
    payload["transport"] = "serial"
    payload["restarting_monitor"] = restart_needed
    if http_error:
        payload["http_error"] = http_error
    return payload


def wifi_scan(base_url: str, refresh: bool = False, serial_port: str = "", serial_baud: int = 115200) -> dict[str, Any]:
    suffix = "?refresh=1" if refresh else ""
    if serial_port:
        data = serial_json_command(serial_port, serial_baud, {"cmd": "wifi_scan", "refresh": refresh})
        payload = data.get("data", {}) if isinstance(data, dict) else {}
        if isinstance(payload, dict):
            payload["transport"] = "serial"
            payload["serial_port"] = serial_port
            return payload
        return {"transport": "serial", "serial_port": serial_port, "raw": data}
    try:
        base = normalize_base_url(base_url)
        data = json_request(f"{base}/scanWifi{suffix}")
    except error.HTTPError as exc:
        if exc.code == 404:
            raise RuntimeError("WiFi scan route /scanWifi is not available on the device firmware") from exc
        raise
    if isinstance(data, dict):
        data["base_url"] = base
        data["transport"] = "http"
        return data
    return {"base_url": base, "transport": "http", "raw": data}


def wifi_save(base_url: str, ssid: str, password: str, serial_port: str = "", serial_baud: int = 115200, maintenance: bool = False) -> dict[str, Any]:
    if not ssid:
        raise ValueError("SSID missing")
    if maintenance:
        if not serial_port:
            raise ValueError("Serial port required for ServiceApp WiFi settings")
        serial_baud = 115200
    if serial_port:
        data = serial_json_command(serial_port, serial_baud, {"cmd": "wifi_set", "ssid": ssid, "pass": password, "reboot": True})
        validate_serial_reply(data, "wifi_set")
        payload = data.get("data", {}) if isinstance(data, dict) else {}
        if not isinstance(payload, dict) or payload.get("saved") is not True:
            raise RuntimeError("WiFi: save not confirmed")
        if isinstance(payload, dict):
            payload["transport"] = "serial"
            payload["serial_port"] = serial_port
            if maintenance:
                return payload
            if payload.get("saved"):
                payload["verification"] = observe_wifi_reboot(serial_port, serial_baud)
            return payload
        return {"transport": "serial", "serial_port": serial_port, "raw": data}
    try:
        base = normalize_base_url(base_url)
        response = post_json(f"{base}/setWifiCredentials", {"ssid": ssid, "pass": password, "reboot": True})
    except error.HTTPError as exc:
        if exc.code == 404:
            raise RuntimeError("WiFi save route /setWifiCredentials is not available on the device firmware") from exc
        raise
    try:
        parsed = json.loads(response)
        if not isinstance(parsed, dict) or parsed.get("ok") is not True:
            raise RuntimeError("WiFi: save not confirmed")
        parsed["saved"] = True
        parsed["base_url"] = base
        parsed["transport"] = "http"
        return parsed
    except json.JSONDecodeError as exc:
        raise RuntimeError("WiFi: invalid save response") from exc


def wifi_credentials(base_url: str, serial_port: str = "", serial_baud: int = 115200) -> dict[str, Any]:
    if serial_port:
        data = serial_json_command(serial_port, serial_baud, {"cmd": "wifi_get"})
        payload = data.get("data", {}) if isinstance(data, dict) else {}
        if isinstance(payload, dict):
            payload["transport"] = "serial"
            payload["serial_port"] = serial_port
            return payload
        return {"transport": "serial", "serial_port": serial_port, "raw": data}
    try:
        base = normalize_base_url(base_url)
        data = json_request(f"{base}/reqWifiCredentials")
    except error.HTTPError as exc:
        if exc.code == 404:
            raise RuntimeError("WiFi credentials route /reqWifiCredentials is not available on the device firmware") from exc
        raise
    if isinstance(data, dict):
        data["base_url"] = base
        data["transport"] = "http"
        return data
    return {"base_url": base, "transport": "http", "raw": data}


def capture_migration_wifi(base_url: str, port: str, baud: int) -> dict[str, Any]:
    last_error = ""
    for mode in ("serial", "http"):
        try:
            if mode == "http":
                payload = wifi_credentials(base_url)
            else:
                if not port:
                    continue
                payload = wifi_credentials("", serial_port=port, serial_baud=baud)
        except Exception as exc:  # noqa: BLE001
            last_error = str(exc)
            continue
        if not isinstance(payload, dict):
            continue
        ssid = payload.get("ssid")
        password = payload.get("pass", payload.get("password"))
        if (
            payload.get("found") is not False
            and isinstance(ssid, str) and ssid
            and isinstance(password, str)
            and not (payload.get("hasPassword") is True and not password)
        ):
            return {
                "ssid": ssid,
                "password": password,
                "transport": payload.get("transport") or mode,
            }
    raise RuntimeError("Migration stopped before erase: complete WiFi credentials could not be read via serial or HTTP")


def restore_migration_wifi(job: Job, port: str, baud: int, wifi: dict[str, Any]) -> dict[str, Any]:
    ssid = wifi.get("ssid")
    password = wifi.get("password")
    if not isinstance(ssid, str) or not ssid or not isinstance(password, str):
        raise RuntimeError("Complete WiFi credentials required for migration restore")
    last_error = ""
    for attempt in range(1, 7):
        time.sleep(2.5 if attempt > 1 else 3.5)
        active = STATE.active_serial_config(port)
        if active and active.get("running"):
            STATE.stop_serial()
        try:
            payload = wifi_save("", ssid, password, serial_port=port, serial_baud=baud)
            if not isinstance(payload, dict) or payload.get("saved") is not True:
                raise RuntimeError("Device did not confirm saving WiFi credentials")
            verification = payload.get("verification")
            if isinstance(verification, dict):
                result = str(verification.get("result") or "").strip().lower()
                reason = str(verification.get("reason") or "").strip().lower()
                if result == "failed" or reason == "config-portal":
                    raise RuntimeError("Device returned to config portal after WiFi restore")
            if not isinstance(verification, dict) or verification.get("result") != "success":
                raise RuntimeError("WiFi connection after reboot was not confirmed")
            readback = wifi_credentials("", serial_port=port, serial_baud=baud)
            if (readback.get("found") is False or readback.get("ssid") != ssid
                    or readback.get("pass", readback.get("password")) != password):
                raise RuntimeError("WiFi credentials read back after reboot do not match")
            job.log(f"Migration: restored WiFi credentials for SSID '{ssid}'")
            return {
                "restored": True,
                "ssid": ssid,
                "attempt": attempt,
                "verified": True,
            }
        except Exception as exc:  # noqa: BLE001
            last_error = str(exc)
            job.log(f"Migration: WiFi restore attempt {attempt} failed: {last_error}")
    raise RuntimeError(f"Unable to restore WiFi credentials after migration: {last_error or 'unknown error'}")


def wait_for_migration_target_ready(job: Job, base_url: str, port: str, baud: int, timeout: float = 75.0) -> dict[str, Any]:
    deadline = time.time() + timeout
    last_status: dict[str, Any] = {}
    while time.time() < deadline:
        try:
            status = combined_device_status(base_url, port, baud)
        except Exception as exc:  # noqa: BLE001
            last_status = {"state": "unknown", "error": str(exc)}
            time.sleep(3.0)
            continue
        last_status = status if isinstance(status, dict) else {"state": "unknown"}
        firmware = str(last_status.get("firmware") or "").strip()
        parsed = parse_version_tuple(firmware) if firmware else None
        if parsed and parsed[:2] == MIGRATION_TARGET_VERSION[:2]:
            job.log(
                f"Migration: target firmware reachable after flash via {last_status.get('transport', 'unknown')} "
                f"({firmware})"
            )
            return last_status
        state = str(last_status.get("state") or "").strip() or "unknown"
        transport = str(last_status.get("transport") or "").strip() or state
        job.log(f"Migration: waiting for target boot ({transport})")
        time.sleep(3.0)
    raise RuntimeError(
        f"Target firmware {version_line_label(MIGRATION_TARGET_VERSION)} did not become ready after flash"
    )


def wait_for_device_http_ready(job: Job, base_url: str, timeout: float = 90.0) -> dict[str, Any]:
    deadline = time.time() + timeout
    last_error: Exception | None = None
    while time.time() < deadline:
        try:
            status = device_status(base_url)
            firmware = str(status.get("firmware") or "").strip()
            parsed = parse_version_tuple(firmware) if firmware else None
            if parsed and parsed[:2] == MIGRATION_TARGET_VERSION[:2]:
                job.log(f"Migration: target firmware reachable via HTTP ({firmware})")
                return status
        except Exception as exc:  # noqa: BLE001
            last_error = exc
        time.sleep(3.0)
    if last_error:
        raise RuntimeError(f"Target firmware did not come online via HTTP in time: {last_error}") from last_error
    raise RuntimeError("Target firmware did not come online via HTTP in time")


def validate_package_dir(package_dir: str, include_littlefs: bool = False, require_base_files: bool = True) -> pathlib.Path:
    if not package_dir:
        raise ValueError("Package directory missing")
    path = pathlib.Path(package_dir).expanduser()
    if not path.is_absolute():
        path = (APP_ROOT / path).resolve()
    if not path.exists():
        raise FileNotFoundError(f"Package directory not found: {path}")
    required = [REQUIRED_FIRMWARE_FILE]
    if require_base_files:
        required = BASE_FLASH_FILES + required
    if include_littlefs:
        required.append("Littlefs.bin")
    missing = [name for name in required if not (path / name).exists()]
    if missing:
        raise FileNotFoundError(f"Package incomplete, missing: {', '.join(missing)}")
    validate_package_partitions(path, include_littlefs, require_partitions=require_base_files or include_littlefs)
    return path


def local_package_version(package_dir: str) -> tuple[str, tuple[int, int, int]]:
    path = pathlib.Path(package_dir).expanduser()
    if not path.is_absolute():
        path = (APP_ROOT / path).resolve()
    candidates = [path / "version.json", path.parent / "version.json"]
    for candidate in candidates:
        if not candidate.exists() or not candidate.is_file():
            continue
        try:
            data = json.loads(candidate.read_text(encoding="utf-8"))
        except Exception:
            continue
        if isinstance(data, dict):
            version = str(data.get("version", "")).strip()
            if version:
                return version, require_version_tuple(version, f"Local package {candidate}")
    env_hint = path.name.replace("-", "_")
    for parent in [path, *path.parents]:
        idedata = parent / ".pio" / "build" / env_hint / "idedata.json"
        if not idedata.exists() or not idedata.is_file():
            continue
        try:
            data = json.loads(idedata.read_text(encoding="utf-8"))
        except Exception:
            continue
        defines = data.get("defines", []) if isinstance(data, dict) else []
        if not isinstance(defines, list):
            continue
        for define in defines:
            match = re.match(r'BRAUTOMAT_FIRMWARE_VERSION="([^"]+)"', str(define or "").strip())
            if match:
                version = match.group(1).strip()
                if version:
                    return version, require_version_tuple(version, f"Local package {idedata}")
    # GitHub binary ZIPs contain neither version.json nor developer metadata.
    # The ESP app descriptor holds a Git build ID; use complete product-version
    # strings only after checking the image checksum, SHA256 and application role.
    firmware = path / "firmware.bin"
    if firmware.is_file() and not firmware.is_symlink():
        payload = firmware.read_bytes()
        migration_engine.check_image(payload, "BrautomatMain")
        versions = {match.group(1).decode("ascii") for match in re.finditer(
            rb"(?<=\x00)(1\.[0-9]{1,3}\.[0-9]{1,3})(?=\x00)", payload)}
        if len(versions) == 1:
            version = versions.pop()
            return version, require_version_tuple(version, "Local firmware.bin")
        if versions:
            raise RuntimeError("Firmware version is ambiguous. Select a package with matching version.json.")
    raise RuntimeError("Firmware version not found. Select the extracted firmware package containing firmware.bin and matching version metadata.")


def migration_target_version(package_source: str, package_ref: str, package_dir: str) -> tuple[str, tuple[int, int, int]]:
    if package_source == "open":
        return local_package_version(package_dir)
    if package_source == "special":
        ref = package_ref.strip()
        if not ref:
            raise RuntimeError("Special Version requires a selected ref for migration")
        idf6 = selected_idf6(package_source, package_dir)
        manifest = remote_repo_version_manifest(ref, "Updates", **({"idf6": True} if idf6 else {}))
        version = str(manifest["version"])
        return version, require_version_tuple(version, "Migration target")
    if package_source in REMOTE_PACKAGES:
        idf6 = selected_idf6(package_source, "")
        manifest = remote_repo_version_manifest(package_branch(package_source, "Updates"), "Updates",
                                                **({"idf6": True} if idf6 else {}))
        version = str(manifest["version"])
        return version, require_version_tuple(version, "Migration target")
    raise RuntimeError(f"Unsupported migration package source: {package_source}")


def validate_migration_package_source(package_source: str, package_ref: str, package_dir: str) -> tuple[str, tuple[int, int, int]]:
    version, parsed = migration_target_version(package_source, package_ref, package_dir)
    if parsed < migration_engine.SERVICEAPP_MIN_VERSION:
        raise RuntimeError("Migration target must be 1.67.0 or newer with a compatible ServiceApp layout")
    return version, parsed


# ---------------------------------------------------------------------------
# Inventory management (mash plans, fermenter plans, profiles, config)
# CRUD + sync between local inventory files (DEFAULT_INVENTORY_DIR) and the
# corresponding device paths, driven by the per-kind INVENTORY_SPECS entries.
# ---------------------------------------------------------------------------
def inventory_spec(kind: str) -> dict[str, str]:
    spec = INVENTORY_SPECS.get(kind)
    if not spec:
        raise ValueError(f"Unknown inventory kind: {kind}")
    return spec


def inventory_local_dir(kind: str) -> pathlib.Path:
    spec = inventory_spec(kind)
    path = inventory_root_dir() / spec["local_dir"]
    path.mkdir(parents=True, exist_ok=True)
    return path


def normalize_inventory_filename(filename: str) -> str:
    clean = pathlib.PurePosixPath(str(filename).replace("\\", "/")).name.strip()
    if not clean or clean in {".", ".."} or "/" in clean:
        raise ValueError("Invalid filename")
    return clean


def normalize_inventory_relpath(relpath: str) -> str:
    raw = str(relpath or "").replace("\\", "/").strip()
    if not raw or raw in {".", "/"}:
        return ""
    pure = pathlib.PurePosixPath(raw)
    parts = [part for part in pure.parts if part not in {"", "."}]
    if pure.is_absolute() or any(part == ".." for part in parts):
        raise ValueError("Invalid path")
    return "/".join(parts)


def resolve_local_inventory_path(kind: str, relpath: str = "") -> pathlib.Path:
    base = inventory_local_dir(kind).resolve()
    normalized = normalize_inventory_relpath(relpath)
    target = (base / normalized).resolve()
    try:
        target.relative_to(base)
    except ValueError as exc:
        raise ValueError("Invalid path") from exc
    return target


def local_inventory_path(kind: str, filename: str) -> pathlib.Path:
    return inventory_local_dir(kind) / normalize_inventory_filename(filename)


def device_inventory_path(kind: str, filename: str) -> str:
    spec = inventory_spec(kind)
    name = validate_recipe_filename(filename, new=False) if kind in {"mashplans", "fermenterplans"} else normalize_inventory_filename(filename)
    return f"{spec['device_dir'].rstrip('/')}/{name}"


def parse_partition_table(partitions_bin: pathlib.Path) -> list[dict[str, Any]]:
    data = partitions_bin.read_bytes()
    entries: list[dict[str, Any]] = []
    entry_size = 32
    for offset in range(0, len(data), entry_size):
        chunk = data[offset:offset + entry_size]
        if len(chunk) < entry_size:
            break
        magic, ptype, subtype, part_offset, size, label_raw, flags = struct.unpack("<HBBII16sI", chunk)
        if magic == 0xFFFF or chunk == b"\xFF" * entry_size:
            break
        if magic != 0x50AA:
            continue
        label = label_raw.split(b"\x00", 1)[0].decode("ascii", errors="ignore").strip()
        entries.append(
            {
                "type": ptype,
                "subtype": subtype,
                "offset": part_offset,
                "size": size,
                "label": label,
                "flags": flags,
            }
        )
    return entries


def find_partition(entries: list[dict[str, Any]], ptype: int, offset: int | None = None, labels: set[str] | None = None) -> dict[str, Any] | None:
    for entry in entries:
        if entry["type"] != ptype:
            continue
        if offset is not None and entry["offset"] != offset:
            continue
        if labels is not None and entry["label"] not in labels:
            continue
        return entry
    return None


def package_uses_serviceapp(path: pathlib.Path) -> bool:
    table = path / "partitions.bin"
    if not table.is_file():
        return False
    entries = parse_partition_table(table)
    app1 = find_partition(entries, 0, offset=0x220000)
    if app1 is None:
        return False
    migration_engine.service_layout(table.read_bytes())
    return True


def validate_flash_serviceapp(path: pathlib.Path) -> bool:
    if not package_uses_serviceapp(path):
        payload = (path / "firmware.bin").read_bytes()
        if payload[288:304] == b"BrautomatMain".ljust(16, b"\0"):
            raise ValueError("ServiceApp firmware requires its matching partition table and serviceapp.bin")
        return False
    payload = (path / "firmware.bin").read_bytes()
    migration_engine.check_image(payload, "BrautomatMain")
    service = path / "serviceapp.bin"
    layout = migration_engine.service_layout((path / "partitions.bin").read_bytes())
    _, limit = migration_engine.image_regions(layout)["serviceapp.bin"]
    if not service.is_file() or service.stat().st_size > limit:
        raise ValueError("Matching serviceapp.bin missing or too large")
    service_payload = service.read_bytes()
    migration_engine.check_image(service_payload, "BrautomatSvcApp")
    migration_engine.check_service_layout_sdk(layout, payload, service_payload)
    if layout == migration_engine.IDF6_LAYOUT:
        check_idf6_image_pair(payload, service_payload)
    return True


def usb_flash_plan(path: pathlib.Path, include_littlefs: bool, source_firmware: str = "") -> list[tuple[str, int, int]]:
    """Validate a complete target package before any serial handover or erase."""
    validate_package_dir(str(path), include_littlefs, require_base_files=True)
    service_layout = validate_flash_serviceapp(path)
    table = (path / "partitions.bin").read_bytes()
    layout = migration_engine.service_layout(table) if service_layout else migration_engine.OLD_LAYOUT
    migration_engine.check_layout(table, layout)
    bootloader = (path / "bootloader.bin").read_bytes()
    if len(bootloader) > 0x7000:
        raise ValueError("Bootloader exceeds its reserved region")
    migration_engine.check_image(bootloader)
    ota = (path / "boot_app0.bin").read_bytes()
    first = struct.pack("<I", 1) + b"\xff" * 24 + struct.pack("<I", zlib.crc32(struct.pack("<I", 1), 0xFFFFFFFF))
    standard = first + b"\xff" * (4096 - 32) + b"\0" * 4 + b"\xff" * (4096 - 4)
    if ota not in (b"\xff" * 0x2000, standard):
        raise ValueError("Boot selection must be the known blank 8 KiB OTA0 initializer")
    source_version = parse_version_tuple(source_firmware)
    downgrade = not service_layout and source_version is not None and source_version >= migration_engine.SERVICEAPP_MIN_VERSION
    entries = [("bootloader.bin", 0x1000), ("partitions.bin", 0x8000), ("boot_app0.bin", 0xE000)]
    for label, kind, subtype, offset, size in layout:
        if kind != 0 or (label == "app1" and not service_layout and not downgrade):
            continue
        filename = "serviceapp.bin" if service_layout and label == "app1" else "firmware.bin"
        if (path / filename).stat().st_size > size:
            raise ValueError(f"{filename} exceeds {label} partition size")
        entries.append((filename, offset))
    if include_littlefs:
        entries.append(("Littlefs.bin", int(filesystem_partition_info(path)["offset"])))
    return [(name, (path / name).stat().st_size, offset) for name, offset in entries]


def validate_package_partitions(path: pathlib.Path, include_littlefs: bool = False, require_partitions: bool = True) -> None:
    partitions_bin = path / "partitions.bin"
    if not partitions_bin.exists():
        if require_partitions:
            raise RuntimeError("partitions.bin missing")
        return
    partitions = parse_partition_table(partitions_bin)
    if not partitions:
        raise RuntimeError("Unable to parse partitions.bin")

    firmware = path / "firmware.bin"
    app_partition = find_partition(partitions, 0x00, offset=0x10000)
    if not app_partition:
        raise RuntimeError("No app partition at offset 0x10000 found in partitions.bin")
    firmware_size = firmware.stat().st_size
    if firmware_size > int(app_partition["size"]):
        raise RuntimeError(
            f"firmware.bin ({firmware_size} bytes) does not fit into app partition "
            f"{app_partition['label'] or 'app'} ({int(app_partition['size'])} bytes)"
        )

    if include_littlefs:
        littlefs = path / "Littlefs.bin"
        fs_partition = find_partition(partitions, 0x01, labels={"spiffs", "littlefs"})
        if not fs_partition:
            raise RuntimeError("No filesystem partition found in partitions.bin")
        littlefs_size = littlefs.stat().st_size
        if littlefs_size > int(fs_partition["size"]):
            raise RuntimeError(
                f"Littlefs.bin ({littlefs_size} bytes) does not fit into filesystem partition "
                f"{fs_partition['label'] or 'spiffs'} ({int(fs_partition['size'])} bytes)"
            )


def filesystem_partition_info(path: pathlib.Path) -> dict[str, Any]:
    partitions_bin = path / "partitions.bin"
    if not partitions_bin.exists():
        raise RuntimeError("partitions.bin missing")
    partitions = parse_partition_table(partitions_bin)
    if not partitions:
        raise RuntimeError("Unable to parse partitions.bin")
    fs_partition = find_partition(partitions, 0x01, labels={"spiffs", "littlefs"})
    if not fs_partition:
        raise RuntimeError("No filesystem partition found in partitions.bin")
    return fs_partition


def local_inventory_file_allowed(kind: str, path: pathlib.Path) -> bool:
    spec = inventory_spec(kind)
    lower_name = path.name.lower()
    allowed_names = {str(name).lower() for name in spec.get("device_files", [])}
    allowed_exts = {str(ext).lower() for ext in spec.get("extensions", [".json"])}
    if allowed_names:
        if lower_name in allowed_names:
            return True
        return any(
            re.fullmatch(
                rf"{re.escape(pathlib.Path(name).stem)}_[1-9][0-9]*{re.escape(pathlib.Path(name).suffix)}",
                lower_name,
            ) is not None
            for name in allowed_names
        )
    return path.suffix.lower() in allowed_exts


def local_inventory_entry(kind: str, base: pathlib.Path, item: pathlib.Path) -> dict[str, Any]:
    stat = item.stat()
    relative = item.relative_to(base).as_posix()
    entry_type = "dir" if item.is_dir() else "file"
    return {
        "name": item.name,
        "rel_path": relative,
        "path": str(item),
        "type": entry_type,
        "size": 0 if entry_type == "dir" else stat.st_size,
        "mtime": datetime.fromtimestamp(stat.st_mtime).strftime("%Y-%m-%d %H:%M:%S"),
    }


def read_inventory_payload(path: pathlib.Path) -> Any:
    text = path.read_text(encoding="utf-8", errors="replace")
    try:
        return json.loads(text)
    except Exception:
        return text


def first_list_item(payload: Any, key: str) -> dict[str, Any]:
    value = payload.get(key) if isinstance(payload, dict) else None
    if isinstance(value, list) and value and isinstance(value[0], dict):
        return value[0]
    return {}


def summarize_steps(items: Any) -> list[dict[str, Any]]:
    if not isinstance(items, list):
        return []
    rows = []
    for index, item in enumerate(items, start=1):
        if not isinstance(item, dict):
            continue
        rows.append(
            {
                "#": index,
                "Name": item.get("Rast") or item.get("Name") or item.get("name") or "-",
                "Temp": item.get("Temperatur", item.get("temp", "-")),
                "Dauer": item.get("Dauer", item.get("duration", "-")),
                "autonext": item.get("autonext", "-"),
            }
        )
    return rows


def summarize_inventory_payload(kind: str, payload: Any, path: pathlib.Path) -> dict[str, Any]:
    stat = path.stat() if path.exists() else None
    summary: dict[str, Any] = {
        "filename": path.name,
        "size": stat.st_size if stat else 0,
        "mtime": datetime.fromtimestamp(stat.st_mtime).strftime("%Y-%m-%d %H:%M:%S") if stat else "-",
        "sections": [],
    }
    if not isinstance(payload, dict):
        summary["sections"].append({"title": "Text", "rows": [{"Info": f"{len(str(payload))} characters"}]})
        return summary

    if kind == "mashplans":
        misc = first_list_item(payload, "misc")
        summary["sections"].append(
            {
                "title": "Recipe",
                "rows": [
                    {
                        "Name": misc.get("Sudname", path.stem),
                        "Boil": misc.get("Kochdauer", "-"),
                        "Nachiso": misc.get("Nachiso", "-"),
                        "Steps": len(payload.get("mash") or []),
                    }
                ],
            }
        )
        summary["sections"].append({"title": "Mash steps", "rows": summarize_steps(payload.get("mash"))})
        return summary

    if kind == "fermenterplans":
        steps = payload.get("ferm") or payload.get("fermenter") or payload.get("steps")
        misc = first_list_item(payload, "misc")
        summary["sections"].append(
            {
                "title": "Fermenter plan",
                "rows": [{"Name": misc.get("Sudname", path.stem), "Steps": len(steps or [])}],
            }
        )
        summary["sections"].append({"title": "Fermenter steps", "rows": summarize_steps(steps)})
        return summary

    if kind == "profiles":
        profiles = payload.get("profile") if isinstance(payload.get("profile"), list) else []
        rows = []
        for item in profiles:
            if not isinstance(item, dict):
                continue
            rows.append(
                {
                    "Name": item.get("pname") or item.get("name") or "-",
                    "Kettle": item.get("name", "-"),
                    "Type": item.get("enabled", "-"),
                    "Kl": item.get("kl", "-"),
                    "Kr": item.get("kr", "-"),
                    "PID": f"{item.get('kp', '-')}/{item.get('ki', '-')}/{item.get('kd', '-')}",
                    "Max": item.get("maxo", "-"),
                    "Delta": item.get("delta", "-"),
                }
            )
        summary["sections"].append({"title": "Profiles", "rows": rows})
        return summary

    if kind == "config":
        for title, key in [("Actors", "actors"), ("Sensors", "sensors"), ("Kettles", "kettles")]:
            values = payload.get(key) if isinstance(payload.get(key), list) else []
            rows = []
            for item in values:
                if not isinstance(item, dict):
                    continue
                if key == "actors":
                    rows.append({"Name": item.get("NAME", "-"), "Pin": item.get("PIN", "-"), "PWM": item.get("PWM", "-"), "PWMSW": item.get("PWMSW", "-")})
                elif key == "sensors":
                    rows.append({"Name": item.get("NAME", "-"), "Type": item.get("TYPE", "-"), "Pin": item.get("PIN", "-"), "Offset1": item.get("OFFSET1", "-"), "Offset2": item.get("OFFSET2", "-")})
                else:
                    rows.append({"Name": item.get("name", "-"), "Type": item.get("enabled", "-"), "Sensor": item.get("senid", "-"), "Kl": item.get("kl", "-"), "Kr": item.get("kr", "-"), "Delta": item.get("delta", "-")})
            summary["sections"].append({"title": title, "rows": rows})
        misc = first_list_item(payload, "misc")
        summary["sections"].append({"title": "System", "rows": [{"Version": misc.get("VER", "-"), "mDNS": misc.get("mdns_name", "-"), "Language": misc.get("lang", "-")} ]})
        return summary

    summary["sections"].append({"title": "JSON", "rows": [{"Keys": ", ".join(payload.keys())}]})
    return summary


def flatten_json(value: Any, prefix: str = "") -> dict[str, Any]:
    result: dict[str, Any] = {}
    if isinstance(value, dict):
        for key, child in value.items():
            result.update(flatten_json(child, f"{prefix}.{key}" if prefix else str(key)))
    elif isinstance(value, list):
        for index, child in enumerate(value):
            result.update(flatten_json(child, f"{prefix}[{index}]"))
    else:
        result[prefix] = value
    return result


def diff_payloads(base: Any, current: Any, limit: int = 80) -> list[dict[str, Any]]:
    left = flatten_json(base)
    right = flatten_json(current)
    keys = sorted(set(left) | set(right))
    rows = []
    for key in keys:
        left_value = left.get(key, "<missing>")
        right_value = right.get(key, "<missing>")
        if left_value == right_value:
            continue
        rows.append({"Field": key, "Base": left_value, "Version": right_value})
        if len(rows) >= limit:
            rows.append({"Field": "...", "Base": "diff truncated", "Version": f"limit {limit}"})
            break
    return rows


def local_inventory_detail(kind: str, filename: str) -> dict[str, Any]:
    path = local_inventory_item_path(kind, filename)
    if not path.exists():
        raise FileNotFoundError(f"Local file not found: {path}")
    if not path.is_file():
        raise IsADirectoryError(f"Local file expected: {path}")
    payload = read_inventory_payload(path)
    detail = summarize_inventory_payload(kind, payload, path)
    detail["source"] = "local"
    detail["user_info"] = inventory_user_info(kind, normalize_inventory_relpath(filename))
    detail["user_info_editable"] = True
    match = re.match(r"^(.+)_([0-9]+)(\.[^.]+)$", path.name)
    if match:
        baseline = path.parent / f"{match.group(1)}{match.group(3)}"
        if baseline.exists() and baseline.is_file():
            base_payload = read_inventory_payload(baseline)
            detail["baseline"] = baseline.name
            detail["diff"] = diff_payloads(base_payload, payload)
    return detail


def device_inventory_detail(base_url: str, kind: str, filename: str) -> dict[str, Any]:
    clean_name = validate_recipe_filename(filename, new=False) if kind in {"mashplans", "fermenterplans"} else normalize_inventory_filename(filename)
    content = download_fs_file(base_url, device_inventory_path(kind, clean_name))
    try:
        payload = json.loads(content.decode("utf-8", errors="replace"))
    except Exception:
        payload = content.decode("utf-8", errors="replace")
    temp_path = pathlib.Path(clean_name)
    summary = summarize_inventory_payload(kind, payload, temp_path)
    summary["filename"] = clean_name
    summary["size"] = len(content)
    summary["mtime"] = "-"
    summary["source"] = "device"
    summary["user_info"] = ""
    summary["user_info_editable"] = False
    return summary


def list_local_inventory(kind: str, relpath: str = "") -> list[dict[str, Any]]:
    base = inventory_local_dir(kind)
    current = resolve_local_inventory_path(kind, relpath)
    if not current.exists():
        raise FileNotFoundError(f"Local directory not found: {current}")
    if not current.is_dir():
        raise NotADirectoryError(f"Local directory expected: {current}")
    spec = inventory_spec(kind)
    entries: list[dict[str, Any]] = []
    for item in current.iterdir():
        if item.name == ".inventory-info.json":
            continue
        if item.is_dir():
            entries.append(local_inventory_entry(kind, base, item))
            continue
        if item.is_file() and local_inventory_file_allowed(kind, item):
            entries.append(local_inventory_entry(kind, base, item))
    return entries


EXPLORER_WRITE_LOCK = threading.Lock()
EXPLORER_LOCAL_FOLDERS: dict[str, pathlib.Path] = {}


def pick_inventory_destination() -> dict[str, str]:
    root = inventory_root_dir().resolve()
    selected = pick_directory("Zielordner im Inventar auswählen", root)
    if not selected:
        return {}
    folder = pathlib.Path(selected).resolve(strict=True)
    if not folder.is_dir() or not folder.is_relative_to(root):
        raise ValueError("Bitte einen Ordner innerhalb des Inventars auswählen.")
    relative = folder.relative_to(root).as_posix()
    return {"path": "/" if relative == "." else "/" + relative}


def pick_explorer_folder() -> dict[str, str]:
    selected = pick_directory("Open local folder", inventory_root_dir())
    if not selected:
        return {}
    root = pathlib.Path(selected).resolve(strict=True)
    if not root.is_dir():
        raise ValueError("Not a directory")
    config = load_app_config()
    folders = config.get("explorer_folders", [])
    existing = next((entry for entry in folders if pathlib.Path(entry["path"]).resolve() == root), None)
    entry = existing or {"token": uuid.uuid4().hex, "path": str(root)}
    if not existing:
        folders.append(entry)
        config["explorer_folders"] = folders
        save_app_config(config)
    EXPLORER_LOCAL_FOLDERS[entry["token"]] = root
    return {**entry, "folders": folders}


def remove_explorer_folder(token: str) -> dict[str, Any]:
    config = load_app_config()
    config["explorer_folders"] = [entry for entry in config.get("explorer_folders", []) if entry["token"] != token]
    save_app_config(config)
    EXPLORER_LOCAL_FOLDERS.pop(token, None)
    return {"folders": config["explorer_folders"]}



def file_explorer(base_url: str, local_folder: str = "") -> FileExplorer:
    def device_base():
        return normalize_base_url(base_url)
    root = inventory_root_dir()
    if local_folder:
        root = EXPLORER_LOCAL_FOLDERS.get(local_folder)
        if root is None:
            entry = next((entry for entry in load_app_config().get("explorer_folders", []) if entry["token"] == local_folder), None)
            if entry is None:
                raise ValueError("Local folder selection expired; open the folder again")
            root = pathlib.Path(entry["path"])
        if not root.is_dir():
            raise FileNotFoundError(f"Directory unavailable: {root}")

    def rename(source, target, maintenance):
        kinds = {"/Rezepte": "mashplans", "/Fermenter": "fermenterplans", "/Profile": "profiles"}
        parent = str(pathlib.PurePosixPath(source).parent)
        if parent in kinds and source.lower().endswith(".json"):
            return rename_device_inventory(device_base(), kinds[parent], pathlib.PurePosixPath(source).name,
                                           pathlib.PurePosixPath(target).name, maintenance)
        return put_form(f"{device_base()}/edit", {"src": source, "path": target}, timeout=30.0)

    def local_action(path, new_name=None):
        if new_name is None:
            candidate = (root / path.lstrip("/")).resolve()
            if candidate.is_relative_to(root) and candidate.is_file() and candidate.suffix.lower() == ".json":
                try:
                    content = json.loads(candidate.read_text(encoding="utf-8-sig"))
                except (OSError, ValueError):
                    content = None
                if isinstance(content, dict) and isinstance(content.get("mash"), list):
                    DesignerStore(DATA_ROOT / "designer", CONFIG_FILE).inventory("inventory-delete", {"path": path},
                        inventory_local_dir("mashplans"), inventory_root=root)
                    return True
        parts = pathlib.PurePosixPath(path).parts
        for kind, spec in INVENTORY_SPECS.items():
            if len(parts) > 2 and parts[1] == spec["local_dir"]:
                relative = "/".join(parts[2:])
                if new_name is None:
                    delete_local_inventory(kind, relative)
                else:
                    rename_local_inventory(kind, relative, new_name)
                return True
        return False

    def recipe_firmware():
        try:
            status = json_request(f"{device_base()}/reqVis", timeout=2.5)
            version = parse_version_tuple(status.get("firm", "")) if isinstance(status, dict) else None
            if version is not None:
                return version
        except (OSError, RuntimeError, ValueError):
            pass
        try:
            return parse_version_tuple(firmware_slot(device_base()).get("firmware", ""))
        except (OSError, RuntimeError, ValueError):
            return None

    return FileExplorer(root,
                        recipe_firmware=recipe_firmware,
                        listing=lambda path: json_request(f"{device_base()}/list?dir={parse.quote(path, safe='/')}", timeout=20.0),
                        read=lambda path: download_fs_file(device_base(), path),
                        write=lambda path, content: post_file_to_fs(device_base(), path, content),
                        delete=lambda path: delete_fs_path(device_base(), path),
                        put=lambda fields: put_form(f"{device_base()}/edit", fields, timeout=30.0), rename=rename,
                        local_rename=None if local_folder else local_action, local_delete=None if local_folder else local_action)


def list_device_inventory(base_url: str, kind: str) -> list[dict[str, Any]]:
    spec = inventory_spec(kind)
    data = json_request(f"{normalize_base_url(base_url)}/list?dir={parse.quote(spec['device_dir'], safe='/')}", timeout=20.0)
    if not isinstance(data, list):
        return []
    files: list[dict[str, Any]] = []
    allowed_names = {str(name).lower() for name in spec.get("device_files", [])}
    allowed_exts = {str(ext).lower() for ext in spec.get("extensions", [".json"])}
    for item in data:
        if not isinstance(item, dict) or item.get("type") != "file":
            continue
        name = pathlib.PurePosixPath(str(item.get("name", ""))).name
        lower_name = name.lower()
        suffix = pathlib.PurePosixPath(name).suffix.lower()
        if allowed_names:
            if lower_name not in allowed_names:
                continue
        elif suffix not in allowed_exts:
            continue
        raw_mtime = item.get("mtime")
        mtime = "-"
        try:
            timestamp = int(raw_mtime or 0)
            if timestamp > 0:
                mtime = datetime.fromtimestamp(timestamp).strftime("%Y-%m-%d %H:%M:%S")
        except Exception:
            mtime = "-"
        files.append(
            {
                "name": name,
                "path": f"{spec['device_dir'].rstrip('/')}/{name}",
                "size": int(item.get("size") or 0),
                "mtime": mtime,
            }
        )
    return sorted(files, key=lambda entry: entry["name"].lower())


def inventory_snapshot(base_url: str, kind: str, include_device: bool = True, local_dir: str = "") -> dict[str, Any]:
    spec = inventory_spec(kind)
    root = inventory_root_dir()
    device_files: list[dict[str, Any]] = []
    device_error = ""
    if include_device:
        try:
            device_files = list_device_inventory(base_url, kind)
        except Exception as exc:  # noqa: BLE001
            device_error = str(exc)
    return {
        "kind": kind,
        "label": spec["label"],
        "device": device_files,
        "device_error": device_error,
        "local": list_local_inventory(kind, local_dir),
        "inventory_root": str(root),
        "local_dir": str(inventory_local_dir(kind)),
        "local_current_dir": normalize_inventory_relpath(local_dir),
        }


def next_version_path(target: pathlib.Path) -> pathlib.Path:
    stem = target.stem
    suffix = target.suffix
    parent = target.parent
    index = 1
    while True:
        candidate = parent / f"{stem}_{index}{suffix}"
        if not candidate.exists():
            return candidate
        index += 1


def copy_device_to_local(base_url: str, kind: str, filename: str, local_dir: str = "", conflict: str = "overwrite") -> dict[str, Any]:
    clean_name = validate_recipe_filename(filename, new=False) if kind in {"mashplans", "fermenterplans"} else normalize_inventory_filename(filename)
    content = download_fs_file(base_url, device_inventory_path(kind, clean_name))
    target_dir = resolve_local_inventory_path(kind, local_dir)
    if not target_dir.exists():
        raise FileNotFoundError(f"Local directory not found: {target_dir}")
    if not target_dir.is_dir():
        raise NotADirectoryError(f"Local directory expected: {target_dir}")
    if kind in {"mashplans", "fermenterplans"}:
        validate_local_recipe_filename(clean_name)
    target = target_dir / clean_name
    mode = "overwrite"
    if target.exists():
        if conflict == "version":
            target = next_version_path(target)
            mode = "version"
        elif conflict == "abort":
            raise FileExistsError(f"Local file already exists: {target.name}")
    target.write_bytes(content)
    return {"copied": clean_name, "target": str(target), "target_name": target.name, "mode": mode, "bytes": len(content)}


def local_inventory_item_path(kind: str, relpath: str) -> pathlib.Path:
    normalized = normalize_inventory_relpath(relpath)
    if not normalized:
        raise ValueError("Invalid path")
    return resolve_local_inventory_path(kind, normalized)


def inventory_info_path(kind: str) -> pathlib.Path:
    return inventory_local_dir(kind) / ".inventory-info.json"


def load_inventory_info(kind: str) -> dict[str, str]:
    path = inventory_info_path(kind)
    if not path.exists():
        return {}
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return {}
    if not isinstance(payload, dict):
        return {}
    result: dict[str, str] = {}
    for key, value in payload.items():
        if isinstance(value, str):
            result[normalize_inventory_relpath(key)] = value
    return result


def save_inventory_info(kind: str, values: dict[str, str]) -> None:
    path = inventory_info_path(kind)
    path.parent.mkdir(parents=True, exist_ok=True)
    clean_values = {
        normalize_inventory_relpath(key): str(value)
        for key, value in values.items()
        if normalize_inventory_relpath(key) and str(value).strip()
    }
    path.write_text(json.dumps(clean_values, ensure_ascii=False, indent=2, sort_keys=True), encoding="utf-8")


def inventory_user_info(kind: str, filename: str) -> str:
    key = normalize_inventory_relpath(filename)
    return load_inventory_info(kind).get(key, "")


def update_inventory_user_info(kind: str, filename: str, note: str) -> dict[str, Any]:
    key = normalize_inventory_relpath(filename)
    path = local_inventory_item_path(kind, key)
    if not path.exists():
        raise FileNotFoundError(f"Local file not found: {path}")
    if not path.is_file():
        raise IsADirectoryError(f"Local file expected: {path}")
    values = load_inventory_info(kind)
    note_text = str(note or "").strip()
    if note_text:
        values[key] = note_text
    else:
        values.pop(key, None)
    save_inventory_info(kind, values)
    return {"filename": key, "user_info": note_text}


def inventory_rel_from_path(kind: str, path: pathlib.Path) -> str:
    try:
        return path.relative_to(inventory_local_dir(kind)).as_posix()
    except ValueError:
        return normalize_inventory_relpath(path.name)


def copy_local_to_device(base_url: str, kind: str, filename: str, *, overwrite=False, acknowledge_legacy_recipe_name=False) -> dict[str, Any]:
    source = local_inventory_item_path(kind, filename)
    if not source.exists():
        raise FileNotFoundError(f"Local file not found: {source}")
    if not source.is_file():
        raise IsADirectoryError(f"Local file expected: {source}")
    content = source.read_bytes()
    if kind in {"mashplans", "fermenterplans"}:
        target = device_inventory_path(kind, source.name)
        explorer = file_explorer(base_url)
        notice = explorer.recipe_write_notice(target, {
            "overwrite": overwrite, "acknowledge_legacy_recipe_name": acknowledge_legacy_recipe_name,
        })
        if notice:
            return notice
        explorer.write("device", target, content, overwrite)
        return {"copied": source.name, "target": target, "bytes": len(content)}

    clean_name = normalize_inventory_filename(source.name)
    version_match = re.match(r"^(.+)_([0-9]+)(\.[^.]+)$", clean_name)
    if version_match and (source.parent / f"{version_match.group(1)}{version_match.group(3)}").exists():
        clean_name = f"{version_match.group(1)}{version_match.group(3)}"
    target = device_inventory_path(kind, clean_name)
    post_file_to_fs(base_url, target, content, timeout=120.0)
    return {"copied": clean_name, "target": target, "bytes": len(content)}


def delete_local_inventory(kind: str, filename: str) -> dict[str, Any]:
    target = local_inventory_item_path(kind, filename)
    if not target.exists():
        raise FileNotFoundError(f"Local path not found: {target}")
    if kind == "mashplans" and target.is_file() and target.suffix.lower() == ".json":
        result = DesignerStore(DATA_ROOT / "designer", CONFIG_FILE).inventory("inventory-delete", {"path": filename}, inventory_local_dir(kind))
        return {**result, "type": "file"}
    values = load_inventory_info(kind)
    rel_path = inventory_rel_from_path(kind, target)
    if target.is_dir():
        shutil.rmtree(target)
        prefix = f"{rel_path.rstrip('/')}/"
        values = {key: value for key, value in values.items() if key != rel_path and not key.startswith(prefix)}
        save_inventory_info(kind, values)
        return {"deleted": target.name, "type": "dir"}
    target.unlink()
    values.pop(rel_path, None)
    save_inventory_info(kind, values)
    return {"deleted": target.name, "type": "file"}


def delete_device_inventory(base_url: str, kind: str, filename: str) -> dict[str, Any]:
    clean_name = validate_recipe_filename(filename, new=False) if kind in {"mashplans", "fermenterplans"} else normalize_inventory_filename(filename)
    target = device_inventory_path(kind, clean_name)
    delete_fs_path(base_url, target)
    return {"deleted": clean_name, "target": target}


def rename_local_inventory(kind: str, old_name: str, new_name: str) -> dict[str, Any]:
    source = local_inventory_item_path(kind, old_name)
    name = validate_local_recipe_filename(new_name, new=True) if source.is_file() and kind in {"mashplans", "fermenterplans"} else normalize_inventory_filename(new_name)
    target = source.parent / name
    if not source.exists():
        raise FileNotFoundError(f"Local path not found: {source}")
    if target.exists():
        raise FileExistsError(f"Local target already exists: {target.name}")
    source_rel = inventory_rel_from_path(kind, source)
    source_was_dir = source.is_dir()
    source.rename(target)
    target_rel = inventory_rel_from_path(kind, target)
    values = load_inventory_info(kind)
    if source_was_dir:
        prefix = f"{source_rel.rstrip('/')}/"
        moved: dict[str, str] = {}
        for key, value in values.items():
            if key == source_rel:
                moved[target_rel] = value
            elif key.startswith(prefix):
                moved[f"{target_rel.rstrip('/')}/{key[len(prefix):]}"] = value
            else:
                moved[key] = value
        values = moved
    elif source_rel in values:
        values[target_rel] = values.pop(source_rel)
    save_inventory_info(kind, values)
    return {"renamed": source.name, "target": target.name}


def create_local_inventory_dir(kind: str, parent_dir: str, name: str) -> dict[str, Any]:
    base_dir = resolve_local_inventory_path(kind, parent_dir)
    if not base_dir.exists():
        raise FileNotFoundError(f"Local directory not found: {base_dir}")
    if not base_dir.is_dir():
        raise NotADirectoryError(f"Local directory expected: {base_dir}")
    target = base_dir / normalize_inventory_filename(name)
    if target.exists():
        raise FileExistsError(f"Local target already exists: {target.name}")
    target.mkdir()
    return {"created": target.name, "type": "dir"}


def create_local_inventory_file(kind: str, parent_dir: str, name: str) -> dict[str, Any]:
    base_dir = resolve_local_inventory_path(kind, parent_dir)
    if not base_dir.exists():
        raise FileNotFoundError(f"Local directory not found: {base_dir}")
    if not base_dir.is_dir():
        raise NotADirectoryError(f"Local directory expected: {base_dir}")
    target = base_dir / normalize_inventory_filename(name)
    if target.exists():
        raise FileExistsError(f"Local target already exists: {target.name}")
    target.write_text("", encoding="utf-8")
    return {"created": target.name, "type": "file"}


def rename_device_inventory(base_url: str, kind: str, old_name: str, new_name: str, maintenance: bool = False) -> dict[str, Any]:
    if kind in {"mashplans", "fermenterplans"}:
        old_clean = validate_recipe_filename(old_name, new=False)
        new_clean = validate_recipe_filename(new_name)
    else:
        old_clean = normalize_inventory_filename(old_name)
        new_clean = normalize_inventory_filename(new_name)
    source = device_inventory_path(kind, old_clean)
    target = device_inventory_path(kind, new_clean)
    base = normalize_base_url(base_url)
    if maintenance:
        put_form(f"{base}/edit", {"src": source, "path": target}, timeout=30.0)
        return {"renamed": old_clean, "target": new_clean, "mode": "fs"}
    if kind == "profiles":
        old_profile = pathlib.PurePosixPath(old_clean).stem
        new_profile = pathlib.PurePosixPath(new_clean).stem
        post_empty(f"{base}/renameProfile?old={parse.quote(old_profile)}&ren={parse.quote(new_profile)}", timeout=30.0)
        return {"renamed": old_clean, "target": new_clean, "mode": "api"}

    misc = json_request(f"{base}/reqMisc", timeout=10.0)
    active_plan_type = str(misc.get("planType") or "").strip().lower()
    active_file = str(misc.get("planFile") or "")
    active_name = str(misc.get("sudname") or "")
    expected_type = "mash" if kind == "mashplans" else "ferm"
    is_active_recipe = active_plan_type == expected_type and (
        source == active_file if active_file else old_clean == f"{active_name}.json"
    )

    if is_active_recipe:
        new_recipe_name = pathlib.PurePosixPath(new_clean).stem
        post_empty(f"{base}/setSudRen?ren={parse.quote(new_recipe_name)}", timeout=30.0)
        return {"renamed": old_clean, "target": new_clean, "mode": "api"}

    put_form(f"{base}/edit", {"src": source, "path": target}, timeout=30.0)
    return {"renamed": old_clean, "target": new_clean, "mode": "fs"}


# ---------------------------------------------------------------------------
# Flash / firmware-backup / migration jobs
# The actual Job targets run in background threads: flash_job() shells out to
# esptool, backup_firmware_job() reads back the flashed firmware, and
# migration_job() drives the pre-1.67 layout migration sequence (WiFi capture,
# flash, wait-for-ready, WiFi restore).
# ---------------------------------------------------------------------------
def ensure_esptool_port_available(port: str) -> None:
    ensure_migration_port_unlocked(port)
    port = normalize_serial_port_name(port)
    if not port:
        raise RuntimeError("Serial port missing.")


def ensure_serial_command_port_available(port: str, allow_running_monitor: bool = False) -> None:
    ensure_migration_port_unlocked(port)
    port = normalize_serial_port_name(port)
    if not port:
        raise RuntimeError("Serial port missing.")
    active = STATE.active_serial_config(port)
    if active and active.get("running") and not allow_running_monitor:
        raise RuntimeError("Serial log is active on the selected COM port. Stop Log before accessing the device over serial.")


def prepare_esptool_serial_handover(port: str, fallback_baud: int, reason: str) -> dict[str, Any]:
    port = normalize_serial_port_name(port)
    ensure_esptool_port_available(port)
    active = STATE.active_serial_config(port)
    if active and active.get("running"):
        monitor_baud = int(active.get("baud") or fallback_baud)
        STATE.stop_serial()
        STATE.append_serial_line(f"{reason}: handover serial port to esptool")
        return {"restart": True, "port": port, "baud": monitor_baud}
    return {"restart": False, "port": port, "baud": fallback_baud}


def flash_job(
    job: Job,
    port: str,
    baud: int,
    package_source: str,
    package_dir: str,
    package_ref: str,
    erase_flash: bool,
    include_littlefs: bool,
    restart_monitor_after: bool = True,
    handover_state: dict[str, Any] | None = None,
    source_firmware: str = "",
    guided_device: dict | None = None,
) -> dict[str, Any]:
    package = resolve_package(job, package_source, package_dir, include_littlefs, package_ref, require_base_files=True)
    flash_files = usb_flash_plan(package, include_littlefs, source_firmware)
    esptool_path = ensure_esptool_available(job)
    job.set_progress(1)
    handover = prepare_esptool_serial_handover(port, baud, "Firmware flash")
    if handover_state is not None:
        handover_state.clear()
        handover_state.update(handover)
    try:
        serial_guard = exclusive_serial_access(timeout=30.0)
        serial_guard.__enter__()
        if guided_device:
            guided_check_binding(guided_device)
        if erase_flash:
            if guided_device:
                job.phase = "erase"
            erase_args = [
                str(esptool_path),
                "--chip",
                "esp32",
                "--port",
                port,
                "--baud",
                str(baud),
                "--before",
                "default-reset",
                "--after",
                "hard-reset",
                "erase-flash",
            ]
            job.log("Erase flash before write")
            STATE.append_serial_line("Erase flash before write")
            erase_process = subprocess.Popen(
                erase_args,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                cwd=str(DATA_ROOT),
            )
            assert erase_process.stdout is not None
            error_detail = ""
            for line in erase_process.stdout:
                clean = line.rstrip()
                if clean.startswith("ERROR:"):
                    error_detail = clean.removeprefix("ERROR:").strip()
                job.log(clean)
                STATE.append_serial_line(clean)
            erase_rc = erase_process.wait()
            if erase_rc != 0:
                raise RuntimeError(error_detail or f"esptool erase-flash failed with exit code {erase_rc}")
            job.set_progress(8)

        args = [
            str(esptool_path),
            "--chip",
            "esp32",
            "--port",
            port,
            "--baud",
            str(baud),
            "--before",
            "default-reset",
            "--after",
            "hard-reset",
            "write-flash",
            "-z",
        ]
        for filename, _, offset in flash_files:
            args.extend([hex(offset), str(package / filename)])
        job.log(f"Flash package: {package}")
        job.log(f"Package source: {package_source}")
        job.log(f"Port: {port} Baud: {baud}")
        STATE.append_serial_line(f"Flash package: {package}")
        if flash_files:
            job.set_current_file(flash_files[0][0])
        if guided_device:
            job.phase = "write"
        progress_state = {"index": 0, "overall": job.progress, "write_start": job.progress, "write_end": 99}
        process = subprocess.Popen(
            args,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            cwd=str(DATA_ROOT),
        )
        assert process.stdout is not None
        error_detail = ""
        for line in process.stdout:
            clean = line.rstrip()
            if clean.startswith("ERROR:"):
                error_detail = clean.removeprefix("ERROR:").strip()
            update_flash_progress(job, clean, flash_files, progress_state)
            job.log(clean)
            STATE.append_serial_line(clean)
        rc = process.wait()
        if rc != 0:
            raise RuntimeError(error_detail or f"esptool failed with exit code {rc}")
        job.set_progress(100)
        job.set_current_file(None)
        STATE.append_serial_line("Firmware flash completed")
        return {
            "package_dir": str(package),
            "package_source": package_source,
            "package_ref": package_ref,
            "erase_flash": erase_flash,
            "include_littlefs": include_littlefs,
        }
    finally:
        try:
            serial_guard.__exit__(None, None, None)
        except Exception:
            pass
        if handover.get("restart") and restart_monitor_after:
            STATE.append_serial_line("Restart serial monitor")
            schedule_serial_restart(str(handover["port"]), int(handover["baud"]), delay_seconds=2.5)


def backup_firmware_job(job: Job, base_url: str, port: str, baud: int) -> dict[str, Any]:
    esptool_path = ensure_esptool_available(job)
    job.set_progress(1)
    job.set_current_file("firmware.bin")
    slot = firmware_slot(base_url)
    label = str(slot.get("label", "app")).strip() or "app"
    address = slot.get("address")
    size = slot.get("size")
    version = str(slot.get("firmware", "unknown")).strip()
    version_token = sanitize_version_for_filename(version)
    if address is None or size is None:
        raise RuntimeError("running partition info incomplete")

    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    target = BACKUP_DIR / f"brautomat-fw-{label}-{version_token}-{stamp}.bin"
    job.log(f"Firmware backup from slot {label} address={hex(int(address))} size={hex(int(size))}")
    handover = prepare_esptool_serial_handover(port, baud, "Firmware backup")
    try:
        serial_guard = exclusive_serial_access(timeout=30.0)
        serial_guard.__enter__()
        STATE.append_serial_line(f"Firmware backup from slot {label}")
        baud_candidates: list[int] = [115200]

        last_error = "esptool read-flash failed"
        for attempt_baud in baud_candidates:
            if target.exists():
                try:
                    target.unlink()
                except OSError:
                    pass
            args = [
                str(esptool_path),
                "--chip",
                "esp32",
                "--port",
                port,
                "--baud",
                str(attempt_baud),
                "read-flash",
                hex(int(address)),
                hex(int(size)),
                str(target),
            ]
            if attempt_baud != int(baud):
                job.log(f"Retry firmware backup with baud {attempt_baud}")
                STATE.append_serial_line(f"Retry firmware backup with baud {attempt_baud}")
            process = subprocess.Popen(
                args,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                cwd=str(DATA_ROOT),
            )
            assert process.stdout is not None
            attempt_logs: list[str] = []
            for line in process.stdout:
                clean = line.rstrip()
                attempt_logs.append(clean)
                update_progress_from_line(job, clean)
                job.log(clean)
                STATE.append_serial_line(clean)
            rc = process.wait()
            if rc == 0:
                break
            last_error = f"esptool read-flash failed with exit code {rc}"
            transient = any("Packet content transfer stopped" in entry for entry in attempt_logs)
            if not transient or attempt_baud == baud_candidates[-1]:
                raise RuntimeError(last_error)
        else:
            raise RuntimeError(last_error)
        job.set_progress(100)
        STATE.append_serial_line("Firmware backup completed")
        return {"backup_file": str(target), "slot": slot}
    finally:
        try:
            serial_guard.__exit__(None, None, None)
        except Exception:
            pass
        if handover.get("restart"):
            STATE.append_serial_line("Restart serial monitor")
            schedule_serial_restart(str(handover["port"]), int(handover["baud"]), delay_seconds=2.0)


MIGRATION_LOCK = threading.Lock()
MIGRATION_CONTEXT = threading.local()


def ensure_migration_port_unlocked(port: str) -> None:
    if getattr(MIGRATION_CONTEXT, "active", False):
        return
    if MIGRATION_LOCK.locked():
        raise RuntimeError("Serial access blocked while migration/recovery is running")
    for session in migration_sessions():
        if session.get("phase") == "unreadable":
            raise RuntimeError("Migration report is unreadable; inspect saved recovery data before serial access")
        if (normalize_serial_port_name(str(session.get("port") or "")) == normalize_serial_port_name(port)
                and session.get("phase") in ("writing", "verifying", "flash-verified", "booting", "updating-webfiles", "restoring-api", "restoring", "recovery-verified")):
            raise RuntimeError("Incomplete migration on this port; use Migration resume/recovery first")


def maintenance_status(base_url: str, port: str) -> dict:
    if not port:
        return {"active": None, "reason": "serial_port_missing"}
    if MIGRATION_LOCK.locked():
        return {"active": None, "reason": "operation_busy"}
    try:
        return maintenance_job(Job(id="maintenance-status", type="maintenance", title="Status"),
                               base_url, port, 115200, "status")
    except (OSError, RuntimeError, ValueError) as exc:
        return {"active": None, "reason": "state_unknown", "error": str(exc)}


def maintenance_http(base_url: str, path: str, payload: bytes | None = None) -> dict:
    headers = {}
    if payload is not None:
        headers.update({"Content-Length": str(len(payload)), "Content-Type": "application/octet-stream",
                        "X-SHA256": hashlib.sha256(payload).hexdigest()})
    req = request.Request(normalize_base_url(base_url) + path, data=payload,
                          headers=headers, method="PUT" if payload is not None else "POST")
    # Never retry a repair request automatically: its writes may already have begun.
    try:
        with request.urlopen(req, timeout=200 if payload is not None else 15, context=ssl_context()) as response:
            response.read()
            return {"ok": response.status == 200, "status": response.status}
    except error.HTTPError as exc:
        return {"ok": False, "status": exc.code}


@contextmanager
def maintenance_operation(port: str):
    port = normalize_serial_port_name(port)
    if not port:
        raise ValueError("Serial port required for ServiceApp")
    ensure_migration_port_unlocked(port)
    if not MIGRATION_LOCK.acquire(blocking=False):
        raise RuntimeError("Another device operation is running")
    try:
        yield port
    finally:
        MIGRATION_LOCK.release()


@contextmanager
def maintenance_target(base_url: str, port: str):
    """Check both transports under one reservation. ServiceApp v1 has no shared hardware ID."""
    handover = {}
    try:
        MIGRATION_CONTEXT.active = True
        handover = prepare_esptool_serial_handover(port, 115200, "Check ServiceApp")
        with exclusive_serial_access(timeout=30), open_serial_port(port, 115200, timeout=0.1) as handle:
            state = maintenance_engine.detect(handle)
            service = state.get("service") or {}
            if state.get("active") is not True or service.get("running") != "app1" or service.get("update_active") is not False:
                raise RuntimeError("ServiceApp not ready on USB")
            base = normalize_base_url(base_url)
            parts = parse.urlsplit(base)
            if parts.scheme == "http" and parts.hostname:
                base = pinned_http_url(base, socket.gethostbyname(parts.hostname))
            status = download_bytes(base + "/api/status", timeout=15)
            fields = dict(line.split("=", 1) for line in status.decode().splitlines() if "=" in line)
            if (fields.get("api") != "1" or fields.get("layout_safe") != "1" or
                    any(not service.get(key) or fields.get(key) != service[key] for key in ("running", "boot", "state")) or
                    any(not isinstance(service.get(key), bool) or fields.get(key) != str(int(service[key]))
                        for key in ("app_dirty", "fs_dirty"))):
                raise RuntimeError("ServiceApp status mismatch between USB and HTTP")
            yield base, status, handle
    finally:
        MIGRATION_CONTEXT.active = False
        if handover.get("restart"):
            schedule_serial_restart(handover["port"], handover["baud"], delay_seconds=2)


def maintenance_firmware_job(job: Job, base_url: str, source: str, directory: str, ref: str, port: str = "") -> dict:
    with maintenance_operation(port) as port:
        package = resolve_package(job, source, directory, False, ref, require_base_files=False, firmware_only=True)
        payload = (package / "firmware.bin").read_bytes()
        if len(payload) > 0x210000:
            raise ValueError("Firmware exceeds App0 partition size")
        migration_engine.check_image(payload, "BrautomatMain")
        major = migration_engine.image_idf_major(payload)
        with maintenance_target(base_url, port) as (base, status, handle):
            if major is not None:
                match = re.search(rb"(?m)^app1=2228224,(\d+)\r?$", status)
                if match is None:
                    raise ValueError("ServiceApp partition size unavailable")
                limit = int(match.group(1))
                if limit not in (0x120000, 0x130000) or (major == 6) != (limit == 0x130000):
                    raise ValueError("Use a firmware package matching the installed ServiceApp layout")
            job.set_current_file("firmware.bin")
            job.log("Repair App0 via ServiceApp HTTP; filesystem and partition table are not uploaded")
            result = maintenance_http(base, "/api/firmware", payload)
            if not result["ok"]:
                raise RuntimeError(f"ServiceApp firmware repair: HTTP {result['status']}")
            state = maintenance_engine.detect(handle)
            if state.get("active") is not True or state.get("service", {}).get("app_dirty") is not False:
                raise RuntimeError("Firmware transferred, but clearing app_dirty was not confirmed. Check maintenance status before starting main firmware.")
            result["maintenance"] = state
            job.log("ServiceApp confirms app_dirty=0; remaining boot blockers are shown in maintenance status")
            job.set_progress(100)
            job.log("App0 verified by ServiceApp; maintenance mode remains active")
            return result


def maintenance_reset_brew_state(base_url: str, port: str) -> dict:
    with maintenance_operation(port) as port, maintenance_target(base_url, port) as (base, _, _handle):
        return maintenance_http(base, "/api/brew-state/reset")


def maintenance_job(job: Job, base_url: str, port: str, baud: int, action: str) -> dict:
    if action not in ("start", "stop", "status"):
        raise ValueError("Unknown maintenance action")
    ensure_migration_port_unlocked(port)
    changes_device = action != "status"
    if changes_device and not MIGRATION_LOCK.acquire(blocking=False):
        raise RuntimeError("Another device operation is running")
    MIGRATION_CONTEXT.active = changes_device
    handover = {}
    restart_monitor = True
    port = normalize_serial_port_name(port)
    try:
        handover = prepare_esptool_serial_handover(port, 115200, "Maintenance")
        with exclusive_serial_access(timeout=30):
            if not changes_device:
                ensure_migration_port_unlocked(port)
            job.set_current_file("maintenanceDetecting")
            with open_serial_port(port, 115200, timeout=0.1) as handle:
                if action == "stop":
                    result = maintenance_engine.leave_service(handle, job.set_current_file)
                    job.set_progress(100)
                    return result
                mode = maintenance_engine.detect(handle)
            if action == "status" or mode.get("active") is True:
                return mode
            # Entry still works with a crashing/offline main application. Process
            # state, layout, pending updates and target image are checked from flash.
            try:
                migration_require_idle(normalize_base_url(base_url))
            except (OSError, ValueError):
                pass
            executable = ensure_esptool_available(job)
            directory = CACHE_DIR / "maintenance" / uuid.uuid4().hex
            directory.mkdir(parents=True)
            job.log(f"Maintenance boot selection backup: {directory}")
            device = migration_engine.Esptool(executable, port, baud, job.log)
            restart_monitor = False
            maintenance_engine.select_service(device, directory, job.set_current_file)
            job.set_current_file("maintenanceStarting")
            device.boot()
            restart_monitor = True
            with open_serial_port(port, 115200, timeout=0.1) as handle:
                result = maintenance_engine.wait_for_mode(handle, True)
            job.set_progress(100)
            return result
    finally:
        if restart_monitor and handover.get("restart"):
            schedule_serial_restart(handover["port"], handover["baud"], delay_seconds=2)
        MIGRATION_CONTEXT.active = False
        if changes_device:
            MIGRATION_LOCK.release()


def migration_root() -> pathlib.Path:
    return BACKUP_DIR / "migrations"


def migration_sessions() -> list[dict[str, Any]]:
    root = migration_root()
    if not root.exists():
        return []
    entries = []
    for path in sorted(root.glob("*/report.json"), key=lambda item: item.stat().st_mtime, reverse=True):
        try:
            report = migration_engine.Session.load(root, path.parent.name).report
            entries.append({key: report.get(key) for key in
                            ("id", "phase", "source_version", "target_version", "backup_verified", "error", "port")})
        except (ValueError, OSError):
            entries.append({"id": path.parent.name, "phase": "unreadable", "backup_verified": False,
                            "error": "Migration report cannot be read; keep the recovery directory"})
    return entries


def guided_usb_ports() -> list[dict]:
    return [item for item in list_serial_ports() if
            re.search(r"USB|CP210|CH34|CH91|FTDI|Silicon Labs|VID(?:_|:)|ttyACM|ttyUSB|cu\.usb",
                      " ".join(item.values()), re.I)]


def guided_serial_probe(port: dict) -> dict:
    try:
        return serial_firmware_version(port["port"], timeout=3)
    except (OSError, RuntimeError):
        return {}

def guided_ip_url(ip: str) -> str:
    try:
        return "http://" + socket.inet_ntoa(socket.inet_aton(ip)) if ip != "0.0.0.0" else ""
    except OSError:
        return ""


def guided_network_addresses() -> set[str]:
    config = load_app_config()
    addresses = {config.get("device_url", ""), DEFAULT_DEVICE_URL, "http://192.168.4.1"}
    if config.get("profiles_enabled"):
        addresses.update(profile["url"] for profile in config["device_profiles"])
    if Zeroconf is not None:
        from zeroconf import ServiceBrowser

        service_type = "_http._tcp.local."
        names = set()
        with Zeroconf(ip_version=IPVersion.V4Only) as zeroconf:
            def collect(zeroconf, service_type, name, state_change):
                if state_change.name != "Removed":
                    names.add(name)

            browser = ServiceBrowser(zeroconf, service_type, handlers=[collect])
            try:
                time.sleep(1.2)
                for name in tuple(names):
                    service = zeroconf.get_service_info(service_type, name, timeout=400)
                    if service:
                        addresses.update(f"http://{ip}:{service.port}" for ip in service.parsed_addresses())
            finally:
                browser.cancel()
    return {address for address in addresses if address}


def guided_http_device(address: str) -> dict | None:
    try:
        url = parse.urlparse(normalize_base_url(address))
        ip = socket.gethostbyname(url.hostname)
        base = f"{url.scheme}://{ip}" + (f":{url.port}" if url.port and url.port != 80 else "")
        raw = json_request(f"{base}/reqVis", timeout=2.5)
        firmware = str(raw.get("firm") or "") if isinstance(raw, dict) else ""
        if parse_version_tuple(firmware) and (re.search(r"brautomat", firmware, re.I) or "lang" in raw):
            return {"base_url": base, "firmware": firmware, "dev": bool(raw.get("dev")),
                    "updatechannel": raw.get("updatechannel"), "raw": {"updateSource": raw.get("updateSource")}}
    except (OSError, ValueError, TypeError):
        pass
    return None


def guided_unique_device(kind: str, selected_port: str = "") -> dict:
    from concurrent.futures import ThreadPoolExecutor

    ports = guided_usb_ports()
    if selected_port:
        if kind != "setup":
            raise ValueError("USB selection is only available in setup")
        ports = [port for port in ports if port["port"] == selected_port]
        if not ports:
            raise RuntimeError("guided_device_changed")
    usb_required = kind in ("setup", "migration")
    if usb_required and not ports:
        raise RuntimeError("guided_usb_required")
    if len(ports) == 1 and usb_required and STATE.active_serial_config(ports[0]["port"]):
        raise RuntimeError("guided_serial_monitor")
    detected = [(port, guided_serial_probe(port)) for port in ports]
    recognized = [(port, info) for port, info in detected if extract_firmware_banner(info.get("firmware"))]
    if len(recognized) > 1:
        raise RuntimeError("guided_multiple")
    if recognized:
        port, serial_info = recognized[0]
    elif len(detected) == 1 and (usb_required or detected[0][1].get("ip")):
        port, serial_info = detected[0]
    elif usb_required:
        raise RuntimeError("guided_usb_ambiguous")
    else:
        port, serial_info = {}, {}
    if port and STATE.active_serial_config(port["port"]):
        raise RuntimeError("guided_serial_monitor")
    usb_address = guided_ip_url(str(serial_info.get("ip") or ""))
    addresses = ({usb_address} if usb_address else set())
    if kind != "setup":
        addresses |= guided_network_addresses()
    with ThreadPoolExecutor(max_workers=8) as pool:
        online = {item["base_url"]: item for item in pool.map(guided_http_device, addresses) if item}
    if len(online) > 1 or (port and online and usb_address not in online):
        raise RuntimeError("guided_multiple")
    device = next(iter(online.values()), {})
    if port:
        serial_version = str(serial_info.get("firmware") or "")
        return {"port": port["port"], "device_id": port["deviceId"], "base_url": "",
                "firmware": serial_version, **device,
                **({"selected_usb": True} if selected_port else {})}
    if device:
        return {"port": "", "device_id": "", **device}
    if ports:
        raise RuntimeError("guided_usb_ambiguous")
    raise RuntimeError("guided_not_found")


def guided_check_binding(device: dict, *, network: bool = False, reconnect: bool = False) -> dict:
    ports = guided_usb_ports()
    port = next((item for item in ports if item["port"] == device["port"]), {})
    if device["port"] and port.get("deviceId") != device["device_id"]:
        raise RuntimeError("guided_device_changed")
    for other in ports:
        if device.get("selected_usb") or other["port"] == device["port"]:
            continue
        info = guided_serial_probe(other)
        if extract_firmware_banner(info.get("firmware")) and (
                port or guided_ip_url(str(info.get("ip") or "")) != device["base_url"]):
            raise RuntimeError("guided_multiple")
    if not network:
        return {}
    address = device["base_url"]
    if port:
        info = serial_firmware_version(port["port"], timeout=3)
        serial_address = guided_ip_url(str(info.get("ip") or ""))
        if not serial_address:
            raise RuntimeError("guided_network_required")
        if not reconnect and serial_address != address:
            raise RuntimeError("guided_device_changed")
        address = serial_address
    status = guided_http_device(address)
    if not status or status["base_url"] != address:
        raise RuntimeError("guided_network_required")
    status["active_process"] = device_process_status(device["base_url"])
    return status


def guided_flash_table(device: dict, executable: pathlib.Path, log) -> tuple[str, str]:
    guided_check_binding(device)
    prepare_esptool_serial_handover(device["port"], 115200, "Start assistant")
    with exclusive_serial_access(timeout=30), tempfile.TemporaryDirectory() as directory:
        reader = migration_engine.Esptool(executable, device["port"], 921600, log)
        # Inspect flash without an extra connection attempt to reboot.
        mac = reader.identity()
        table = reader.read(0x8000, 0x1000, pathlib.Path(directory) / "partitions.bin")
        if table == b"\xff" * len(table):
            header = reader.read(0x10000, 0x1000, pathlib.Path(directory) / "app-header.bin")
            if header == b"\xff" * len(header):
                return "blank", mac
        for name, layout in (("legacy", migration_engine.OLD_LAYOUT),
                             ("idf5", migration_engine.NEW_LAYOUT), ("idf6", migration_engine.IDF6_LAYOUT)):
            try:
                migration_engine.check_layout(table, layout)
            except ValueError:
                continue
            return name, mac
        return "unknown", mac


def guided_release(source: str) -> dict:
    root = "build" if source in ("release", "development") else "Updates"
    result = package_location(source, "", root)
    if source.startswith("release") and str(result.get("type", "")).lower() != "release":
        raise ValueError("Unexpected public firmware variant")
    return result


GUIDED_DEVELOPMENT_FILES = (*migration_engine.IMAGES, "Littlefs.bin")


def guided_development_archive() -> pathlib.Path | None:
    settings = DATA_ROOT / "development-firmware.json"
    try:
        config = json.loads(settings.read_text(encoding="utf-8-sig"))
    except FileNotFoundError:
        return None
    archive = pathlib.Path(config.get("package", "")).expanduser()
    if not archive.is_absolute() or archive.suffix.lower() != ".zip":
        raise ValueError("Development firmware must point to an absolute ZIP path")
    return archive


def guided_setup_package(action: str, *, allow_legacy: bool) -> dict:
    archive = guided_development_archive()
    if archive is not None:
        payload = archive.read_bytes()
        with ZipFile(io.BytesIO(payload)) as package:
            manifest = json.loads(package.read("version.json"))
            for filename in GUIDED_DEVELOPMENT_FILES:
                package.getinfo(filename)
        version = str(manifest.get("version") or "").strip()
        require_version_tuple(version, "Development package")
        if str(manifest.get("type", "")).strip().lower() not in ("develop", "development"):
            raise ValueError("Expected a Development firmware package")
        return {"action": action, "source": "local_development", "version": version,
                "sha256": hashlib.sha256(payload).hexdigest()}
    source = "release_idf6"
    try:
        target = guided_release(source)
    except error.HTTPError as exc:
        if exc.code != 404 or not allow_legacy:
            raise
        source = "release"
        target = guided_release(source)
    return {"action": action, "source": source, "version": target["version"]}


def guided_configured_update_plan(device: dict, target: dict) -> dict:
    decision = target["decision"]
    if decision == "no_newer":
        return {"action": "current", "channel": target["type"]}
    if decision == "migration_required":
        action = "migration" if device["port"] and device["base_url"] else "migration_connection"
    elif decision == "usb_required":
        action = "usb" if device["port"] else "usb_connection"
    elif decision == "same_generation":
        action = "web"
    else:
        raise RuntimeError("guided_unknown_firmware")
    return {"action": action, "source": target["target_source"], "version": target["version"], "channel": target["type"]}


def guided_target(kind: str, device: dict, *, reset: bool = False, log=None) -> dict:
    version = parse_version_tuple(device["firmware"])
    if kind == "setup":
        if log is None:
            log = lambda message: None
        if reset:
            if not device["port"]:
                raise RuntimeError("guided_unknown_firmware")
            if not version:
                _, device["mac"] = guided_flash_table(device, ensure_esptool_available(None), log)
            return guided_setup_package("reset", allow_legacy=bool(version and version < migration_engine.SERVICEAPP_MIN_VERSION))
        if version:
            return {"action": "setup_existing"}
        if device["firmware"]:
            raise RuntimeError("guided_unknown_firmware")
        layout, mac = guided_flash_table(device, ensure_esptool_available(None), log)
        device["mac"] = mac
        if layout != "blank":
            return {"action": "setup_unknown"}
        return guided_setup_package("install", allow_legacy=True)
    if not version:
        raise RuntimeError("guided_unknown_firmware")
    legacy = version < migration_engine.SERVICEAPP_MIN_VERSION
    beta = version[:2] == (1, 70)
    if kind == "migration" or beta:
        if beta:
            if not device["base_url"]:
                return {"action": "migration_connection"}
            info = read_firmware_update_info(device["base_url"], device["firmware"])
            if info is not None:
                target = configured_firmware_update_status(device, info, device["base_url"])
                return guided_configured_update_plan(device, target)
        if not (beta or MIGRATION_MIN_VERSION <= version < migration_engine.SERVICEAPP_MIN_VERSION):
            raise RuntimeError("guided_migration_unsupported")
        source = "development_idf6" if beta and device.get("dev") else "release_idf6"
        target = guided_release(source)
        if require_version_tuple(target["version"], "Target") <= version:
            raise RuntimeError("guided_migration_unsupported")
        action = "migration" if device["port"] and device["base_url"] else "migration_connection"
        return {"action": action, "source": source, "version": target["version"]}
    if not legacy and version[:2] < (1, 71):
        raise RuntimeError("guided_unknown_firmware")
    if device["base_url"]:
        target = firmware_update_status(device["base_url"], verified_device=device)
        if target.get("target_source"):
            return guided_configured_update_plan(device, target)
        decision = target["decision"]
        if decision == "migration_required" or (decision == "no_newer" and legacy and version >= MIGRATION_MIN_VERSION):
            try:
                return guided_target("migration", device)
            except error.HTTPError as exc:
                if exc.code != 404 or decision != "no_newer":
                    raise
        if decision == "no_newer":
            return {"action": "current"}
        if decision != "same_generation":
            raise RuntimeError("guided_unknown_firmware")
        return {"action": "web", "version": target["version"]}
    if not legacy:
        return {"action": "update_network_connection"}
    development = device.get("dev") or "develop" in device["firmware"].lower()
    source = "development" if development else "release"
    target = guided_release(source)
    if require_version_tuple(target["version"], "Target") <= version:
        if legacy and version >= MIGRATION_MIN_VERSION:
            try:
                return guided_target("migration", device)
            except error.HTTPError as exc:
                if exc.code != 404:
                    raise
        return {"action": "current"}
    return {"action": "usb", "source": source, "version": target["version"]}


def guided_run(job: Job, device: dict, plan: dict) -> dict:
    action, version = plan["action"], plan["version"]
    if action == "web":
        return firmware_webupdate_job(job, device["base_url"], True,
                                      guided_check=lambda: guided_check_binding(device, network=True),
                                      expected_version=version, expected_source=plan.get("source", ""))
    if action == "migration":
        guided_check_binding(device, network=True)
        return migration_job(job, device["base_url"], True, device["port"], 921600,
                             plan["source"], "", "", True, True, guided_device=device,
                             expected_version=version)
    source = plan["source"]
    job.phase = "package"
    if source == "local_development":
        archive = guided_development_archive()
        if archive is None:
            raise RuntimeError("guided_package_changed")
        payload = archive.read_bytes()
        if hashlib.sha256(payload).hexdigest() != plan["sha256"]:
            raise RuntimeError("guided_package_changed")
        with tempfile.TemporaryDirectory(prefix="servicetool-development-") as directory:
            staged = pathlib.Path(directory)
            with ZipFile(io.BytesIO(payload)) as package:
                for filename in GUIDED_DEVELOPMENT_FILES:
                    (staged / filename).write_bytes(package.read(filename))
            check_remote_package_layout(staged, True)
            check_idf6_package_main((staged / "firmware.bin").read_bytes(),
                                    REMOTE_PACKAGES["development_idf6"]["base_url"], version)
            check_idf6_package_channel((staged / "serviceapp.bin").read_bytes(),
                                       REMOTE_PACKAGES["development_idf6"]["base_url"], "ServiceApp")
            job.log(f"Using local Development firmware {version}: {archive}")
            return guided_flash_package(job, device, plan, staged)
    include_littlefs = action in ("install", "reset")
    package = prepare_remote_package(job, source, include_littlefs)
    metadata = json.loads((package / "package.json").read_text(encoding="utf-8"))
    if require_version_tuple(metadata["version"], "Package") != require_version_tuple(version, "Target"):
        raise RuntimeError("guided_package_changed")
    return guided_flash_package(job, device, plan, package)


def guided_flash_package(job: Job, device: dict, plan: dict, package: pathlib.Path) -> dict:
    action, source = plan["action"], plan["source"]
    erase_flash = action == "reset"
    include_littlefs = action in ("install", "reset")
    job.phase = "device"
    executable = ensure_esptool_available(job)
    if erase_flash and device["base_url"]:
        guided_check_binding(device, network=True)
        migration_require_idle(device["base_url"])
    if action == "usb" and plan.get("channel"):
        checked = guided_check_binding(device, network=True)
        info = read_firmware_update_info(device["base_url"], checked["firmware"])
        if info is None or info["source"] != source or info["transport"] != "usb":
            raise RuntimeError("guided_package_changed")
        migration_require_idle(device["base_url"])
    layout, mac = guided_flash_table(device, executable, job.log)
    expected = "blank" if action == "install" else ("legacy" if source in ("release", "development") else "idf6")
    allowed_layouts = ("blank", "unknown", "legacy", "idf5", "idf6") if erase_flash else (expected,)
    if layout not in allowed_layouts or (device.get("mac") and mac != device["mac"]):
        raise RuntimeError("guided_device_changed")
    guided_check_binding(device)
    return flash_job(job, device["port"], 921600, "open", str(package), "", erase_flash, include_littlefs,
                     source_firmware=device["firmware"], guided_device=device)


GUIDED_LOCK = threading.Lock()


def guided_request(data: dict, log=None) -> dict:
    kind, action = data.get("kind"), data.get("action")
    if kind not in ("setup", "update", "migration", "backup"):
        raise ValueError("Unknown assistant")
    if kind == "backup" and action not in ("probe", "verify", "scan", "wifi", "backup"):
        raise ValueError("Unknown backup assistant action")
    with GUIDED_LOCK:
        if MIGRATION_LOCK.locked() or any(
            item["status"] in ("queued", "running") and item["type"] in
            ("guided", "flash", "firmware-webupdate", "migration", "firmware-backup", "webfiles", "restore")
            for item in STATE.jobs.snapshot()
        ):
            raise RuntimeError("guided_busy")
        def discover(selected_kind=kind):
            selected = (data.get("port") or (data.get("device") or {}).get("port")) if selected_kind == "setup" else ""
            if selected and (data.get("port") or (data.get("device") or {}).get("selected_usb")):
                return guided_unique_device(selected_kind, selected)
            return guided_unique_device(selected_kind)

        if action == "ports":
            return {"ports": guided_usb_ports()}
        if action == "probe":
            device = discover()
            if kind == "backup":
                plan = {"action": "backup" if device["base_url"] else "backup_connection"}
            else:
                plan = guided_target(kind, device, log=log)
            return {"device": device, "plan": plan}
        device = data["device"]
        if action == "verify":
            guided_check_binding(device)
            current = discover()
            if (current["port"], current["device_id"]) != (device["port"], device["device_id"]):
                raise RuntimeError("guided_device_changed")
            if not device["port"] and current["base_url"] != device["base_url"]:
                raise RuntimeError("guided_device_changed")
            return current
        if action == "scan" and data.get("refresh") is False:
            if not device["port"] or not parse_version_tuple(device["firmware"]):
                raise RuntimeError("guided_device_changed")
            guided_check_binding(device)
            return wifi_scan("", False, device["port"])
        if action in ("scan", "wifi"):
            current = discover("setup")
            if (current["port"] != device["port"]
                    or current["device_id"] != device["device_id"] or not parse_version_tuple(current["firmware"])):
                raise RuntimeError("guided_device_changed")
            if action == "scan":
                return wifi_scan("", True, current["port"])
            return wifi_save("", str(data.get("ssid") or ""), str(data.get("password") or ""), current["port"])
        if action in ("prepare_reset", "backup", "start"):
            current = discover()
            if any(current.get(key) != device.get(key) for key in ("port", "device_id", "firmware", "base_url")):
                raise RuntimeError("guided_device_changed")
            if action == "prepare_reset":
                if kind != "setup":
                    raise ValueError("Flash reset is only available in setup")
                return guided_target(kind, current, reset=True, log=log)
            if action == "backup":
                if kind not in ("setup", "backup") or not current["base_url"] or (kind == "setup" and not current["port"]):
                    raise RuntimeError("guided_network_required")
                job = STATE.jobs.create("guided", "Konfigurationsbackup")
                run_job(job, create_backup_job, current["base_url"], True)
                return {"job_id": job.id}
            requested = data["plan"]
            if requested.get("action") == "reset":
                if kind != "setup" or data.get("confirm_erase") is not True:
                    raise RuntimeError("guided_erase_confirmation")
                plan = guided_target(kind, current, reset=True, log=log)
            else:
                plan = guided_target(kind, current, log=log)
            if plan != requested or plan["action"] not in ("install", "reset", "usb", "web", "migration"):
                raise RuntimeError("guided_package_changed")
            if current.get("mac") != device.get("mac"):
                raise RuntimeError("guided_device_changed")
            job = STATE.jobs.create("guided", "Start assistant")
            run_job(job, guided_run, current, plan)
            return {"job_id": job.id}
        if action == "resume":
            guided_check_binding(device)
            session = migration_engine.Session.load(migration_root(), str(data["session_id"]))
            if session.report.get("guided_device") != device:
                raise RuntimeError("guided_device_changed")
            job = STATE.jobs.create("guided", "Migration recovery")
            run_job(job, migration_recovery_job, session.report["id"], device["port"], 921600, "resume")
            return {"job_id": job.id}
    raise ValueError("Unknown assistant action")




def discard_migration_session(session_id: str) -> dict[str, Any]:
    if not MIGRATION_LOCK.acquire(blocking=False):
        raise RuntimeError("Cannot discard a session while migration or recovery is running")
    try:
        session = migration_engine.Session.load(migration_root(), session_id)
        if session.report["phase"] in ("complete", "restored", "cancelled"):
            raise ValueError("Migration session is already closed")
        session.save("cancelled", previous_phase=session.report["phase"])
        return {"cancelled": True, "backup_preserved": True}
    finally:
        MIGRATION_LOCK.release()


def migration_require_idle(base_url: str) -> None:
    # Do not use device_process_status(): its legacy fallback treats errors as idle.
    base = normalize_base_url(base_url)
    try:
        data = json_request(f"{base}/reqProcessStatus", timeout=5.0)
    except error.HTTPError as exc:
        if exc.code != 404:
            raise
        # Older firmware reports the live process state through /reqVis.
        vis = json_request(f"{base}/reqVis", timeout=5.0)
        if not isinstance(vis, dict) or vis.get("brauen") is not False:
            raise RuntimeError("Legacy device process state is active or unknown")
        return
    if not isinstance(data, dict) or data.get("state") != "idle":
        raise RuntimeError("Migration requires a confirmed idle device; process active or status unknown")


def prepare_migration_package(job: Job, source: str, directory: str, ref: str) -> tuple[pathlib.Path, dict]:
    if source == "open":
        if not directory:
            raise ValueError("Select a migration package directory in the Firmware tab")
        package = pathlib.Path(directory).expanduser().resolve()
        version, _ = local_package_version(package)
    else:
        if source not in REMOTE_PACKAGES:
            raise ValueError("Unsupported migration package source")
        branch = ref.strip() if source == "special" else package_branch(source, "Updates")
        if not branch:
            raise ValueError("Special Version requires a selected ref for migration")
        commit = json_request(f"https://api.github.com/repos/InnuendoPi/Brautomat32/commits/{parse.quote(branch, safe='')}")
        sha = str(commit.get("sha", ""))
        if not re.fullmatch(r"[0-9a-f]{40}", sha):
            raise ValueError("Unable to pin migration source to a commit")
        idf6 = selected_idf6(source, directory)
        location = package_location(source, ref, "Updates", sha,
                                    **({"idf6": True} if source == "special" and idf6 else {}))
        base = location["base_url"]
        if directory and directory.rstrip("/") != base.replace(f"/{sha}/", f"/{branch}/", 1):
            raise ValueError("Package selection changed. Reload the migration package list.")
        package = CACHE_DIR / ("migration-" + uuid.uuid4().hex)
        package.mkdir(parents=True)
        version = location["version"]
        for name in migration_engine.IMAGES:
            target = package / name
            target.write_bytes(download_bytes(f"{base}/{name}", timeout=120.0))
        if idf6:
            check_idf6_package_main((package / REQUIRED_FIRMWARE_FILE).read_bytes(), base, version)
            check_idf6_package_channel((package / "serviceapp.bin").read_bytes(), base, "ServiceApp")
        for name in WEBUPDATE_TOOL_FILES:
            target = package / "webfiles" / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(download_bytes(github_raw_language_base(sha) + "Updates/data/" + name, timeout=120.0))
    metadata = migration_engine.validate_package(package, version)
    if source == "open" and metadata.get("idf6"):
        check_idf6_image_pair((package / REQUIRED_FIRMWARE_FILE).read_bytes(), (package / "serviceapp.bin").read_bytes())
    if source != "open" and idf6 != bool(metadata.get("idf6")):
        raise ValueError("Partition layout does not match the selected firmware package")
    migration_webfiles(package)
    job.log("Migration package validated: " + str(package))
    return package, metadata


def migration_webfile_allowed(name: str) -> bool:
    if not isinstance(name, str) or not name.startswith("webfiles/"):
        return False
    relative = name[len("webfiles/"):]
    return relative in WEBUPDATE_TOOL_FILES or bool(re.fullmatch(r"language/[A-Za-z0-9_-]+\.json", relative))


def migration_webfiles(package: pathlib.Path) -> dict[str, bytes]:
    candidates = [package / "webfiles", package / "data"]
    project = package.parent.parent
    if package.parent.name == "Updates":
        candidates.append(package.parent / "data")
    if package.parent.name == "build" and (project / "platformio.ini").is_file():
        candidates.append(project / "data")
    root = next((path for path in candidates if path.is_dir()), None)
    if root is None:
        return migration_image_webfiles(package)
    entries = set(WEBUPDATE_TOOL_FILES)
    entries.update("language/" + path.name for path in (root / "language").glob("*.json"))
    result = {}
    for name in sorted(entries):
        if not migration_webfile_allowed("webfiles/" + name):
            raise ValueError("Migration webfiles must not overwrite user configuration or plans")
        path = root / name
        if not path.resolve().is_relative_to(root.resolve()) or path.is_symlink():
            raise ValueError("Unsafe migration webfile path")
        content = path.read_bytes()
        if not content:
            raise ValueError(f"Invalid migration webfile: {name}")
        result["/" + name] = content
    return result


def migration_image_webfiles(package: pathlib.Path) -> dict[str, bytes]:
    """Read only allowed web assets from a ZIP's filesystem, never user data."""
    from littlefs import LittleFS

    image = package / "Littlefs.bin"
    if not image.is_file() or image.is_symlink():
        raise ValueError("Matching webfiles missing: select a package containing webfiles, data or Littlefs.bin")
    if not 4096 <= image.stat().st_size <= 0xB0000 or image.stat().st_size % 4096:
        raise ValueError("Invalid Littlefs.bin size for the migration filesystem")
    payload = image.read_bytes()
    fs = LittleFS(block_size=4096, block_count=len(payload) // 4096, mount=False)
    fs.context.buffer = bytearray(payload)
    mounted = False
    try:
        fs.mount()
        mounted = True
        entries = set(WEBUPDATE_TOOL_FILES)
        entries.update("language/" + name for name in fs.listdir("/language")
                       if re.fullmatch(r"[A-Za-z0-9_-]+\.json", name))
        result = {}
        for name in sorted(entries):
            if not migration_webfile_allowed("webfiles/" + name):
                raise ValueError("Unsafe migration webfile path")
            with fs.open("/" + name, "rb") as handle:
                content = handle.read(len(payload) + 1)
            if not content or len(content) > len(payload):
                raise ValueError(f"Invalid migration webfile: {name}")
            result["/" + name] = content
        return result
    except Exception as exc:
        raise ValueError("Cannot read required webfiles from Littlefs.bin. Select a complete, intact firmware package.") from exc
    finally:
        if mounted:
            fs.unmount()


def migration_read_file(base_url: str, path: str) -> bytes:
    try:
        return download_fs_file(base_url, path)
    except error.HTTPError as exc:
        if exc.code != 500 or exc.read(256).strip() != b"Invalid data in handler":
            raise RuntimeError(f"Migration download failed for {path}: HTTP {exc.code}") from exc
        # Older firmware cannot stream an empty file. Confirm its current
        # existence and zero size rather than ignoring a failed download.
        parent, name = path.rsplit("/", 1)
        entries = json_request(f"{base_url}/list?dir={parse.quote(parent or '/', safe='')}")
        matches = [entry for entry in entries if entry.get("type") == "file"
                   and entry.get("name") in (name, path, path.lstrip("/"))] if isinstance(entries, list) else []
        if len(matches) == 1 and type(matches[0].get("size")) is int and matches[0]["size"] == 0:
            return b""
        raise RuntimeError(f"Migration download failed for {path}: HTTP 500; empty file not confirmed") from exc


def migration_user_files(base_url: str, webfiles: dict[str, bytes]) -> dict[str, str]:
    result: dict[str, str] = {}
    pending = ["/"]
    seen = set()
    while pending:
        directory = pending.pop()
        if directory in seen or len(seen) > 128 or len(result) > 4096:
            raise RuntimeError("Invalid or excessive device directory listing")
        seen.add(directory)
        entries = json_request(f"{base_url}/list?dir={parse.quote(directory, safe='')}")
        if not isinstance(entries, list):
            raise RuntimeError("Unable to inventory user files before migration")
        for entry in entries:
            name = str(entry.get("name", ""))
            if not name or ".." in name.split("/") or "\\" in name:
                raise RuntimeError("Invalid device filename")
            full = "/" + name.lstrip("/")
            if directory != "/" and not full.startswith(directory.rstrip("/") + "/"):
                full = directory.rstrip("/") + "/" + name
            if entry.get("type") == "dir":
                pending.append(full)
            elif entry.get("type") == "file" and full not in webfiles:
                result[full] = migration_engine.digest(migration_read_file(base_url, full))
            elif entry.get("type") not in ("dir", "file"):
                raise RuntimeError("Unknown device file entry type")
    if "/config.txt" not in result:
        raise RuntimeError("Required config.txt could not be secured")
    return result


def finish_migration(job: Job, session: migration_engine.Session, base_url: str) -> dict[str, Any]:
    package = session.work / "package"
    if migration_engine.validate_package(package, session.report["package"]["version"]) != session.report["package"]:
        raise RuntimeError("Saved migration package changed")
    files = migration_webfiles(package)
    if {name: migration_engine.digest(data) for name, data in files.items()} != session.report["webfiles"]:
        raise RuntimeError("Saved migration webfiles changed")
    job.set_current_file("migrationStepReconnect")
    expected_version = migration_engine.version_tuple(session.report["target_version"])
    guided_device = session.report.get("guided_device")
    deadline = time.time() + 120
    while True:
        try:
            if guided_device:
                guided_check_binding(guided_device)
                verified = guided_unique_device("migration")
                if not verified["base_url"]:
                    raise RuntimeError("guided_network_required")
                if (verified["port"], verified["device_id"]) != (guided_device["port"], guided_device["device_id"]):
                    raise RuntimeError("guided_device_changed")
                base_url, firmware = verified["base_url"], verified["firmware"]
            else:
                vis = json_request(f"{base_url}/reqVis", timeout=3.0)
                firmware = str(vis.get("firm", ""))
            if require_version_tuple(firmware, "Target") != expected_version:
                raise RuntimeError("Unexpected target firmware")
            migration_require_idle(base_url)
            break
        except Exception as exc:
            if str(exc) in ("guided_multiple", "guided_device_changed"):
                raise
            if time.time() >= deadline:
                raise RuntimeError("Target is not reachable with the expected version and idle state; keep recovery backup")
            time.sleep(3)
    if guided_device:
        guided_device = {**guided_device, "base_url": base_url}
        guided_check_binding(guided_device, network=True)
    expected_files = session.report["user_files"]
    if expected_files:
        job.set_current_file("migrationStepUserCheck")
    for name, expected in expected_files.items():
        if migration_engine.digest(migration_read_file(base_url, name)) != expected:
            raise RuntimeError(f"User file changed after target boot: {name}; recovery available")
    job.set_current_file("migrationStepWebfiles")
    session.save("updating-webfiles")
    for index, (name, content) in enumerate(files.items()):
        # Retry is idempotent; already verified files are not written again.
        try:
            matches = download_fs_file(base_url, name) == content
        except error.HTTPError as exc:
            if exc.code != 404:
                raise
            matches = False
        if not matches:
            post_file_to_fs(base_url, name, content)
        if download_fs_file(base_url, name) != content:
            raise RuntimeError(f"Webfile verification failed: {name}")
        job.set_progress(75 + round(20 * (index + 1) / len(files)))
    if expected_files:
        job.set_current_file("migrationStepUserCheck")
    for name, expected in expected_files.items():
        if migration_engine.digest(migration_read_file(base_url, name)) != expected:
            raise RuntimeError(f"User file changed during webfile update: {name}")
    migration_require_idle(base_url)
    if (isinstance(session, migration_engine.ApiSession) and session.report.get("restore_after_flash")
            and not session.report.get("restore_completed")):
        job.set_current_file("migrationStepRestore")
        if guided_device:
            guided_check_binding(guided_device, network=True)
        session.save("restoring-api")
        restore_job(job, base_url, "backup.json", session.backup(), progress_start=95)
        session.save(restore_type="api", restore_completed=True)
    legacy_backup = not isinstance(session, migration_engine.ApiSession)
    session.save("complete", user_files_verified=legacy_backup, webfiles_verified=True, error="",
                 service_image_verified=True, service_runtime_tested=False)
    job.set_progress(100)
    return {"migration_id": session.report["id"], "backup_dir": str(session.directory),
            "target_version": session.report["target_version"], "preserved_verified": legacy_backup,
            "backup_type": session.report.get("backup_type", "flash"),
            "user_files_verified": legacy_backup, "service_image_verified": True,
            "service_runtime_tested": False}


MIGRATION_WEBUPDATE_MARKERS = (
    "/updateService.txt", "/updateSys.txt", "/updateTools.txt",
    "/updateService.log", "/updateSys.log", "/updateTools.log",
    "/serviceUpdate.tmp",
)


def clear_migration_webupdate_markers(job: Job, base_url: str) -> list[str]:
    """Cancel stale file-based WebUpdate phases before a new USB migration."""
    def present():
        rows = json_request(f"{normalize_base_url(base_url)}/list?dir=/", timeout=20.0)
        if not isinstance(rows, list) or any(
                not isinstance(row, dict) or row.get("type") not in ("file", "dir")
                or not isinstance(row.get("name"), str) for row in rows):
            raise RuntimeError("WebUpdate marker check failed: invalid device file list; flash not started")
        names = {"/" + row["name"].lstrip("/") for row in rows}
        return [name for name in MIGRATION_WEBUPDATE_MARKERS if name in names]

    found = present()
    for name in found:
        job.log(f"Migration: stale WebUpdate marker found: {name}")
    for name in found:
        delete_fs_path(base_url, name)
        job.log(f"Migration: WebUpdate marker deletion requested: {name}")
    remaining = present()
    if remaining:
        raise RuntimeError("WebUpdate marker cleanup failed; flash not started: " + ", ".join(remaining))
    for name in found:
        job.log(f"Migration: WebUpdate marker removal verified: {name}")
    return found


def migration_job(job: Job, base_url: str, include_api: bool, port: str, baud: int,
                  package_source: str, package_dir: str, package_ref: str,
                  include_littlefs: bool, create_backup: bool, *, guided_device: dict | None = None,
                  expected_version: str = "") -> dict[str, Any]:
    ensure_migration_port_unlocked(port)
    if not MIGRATION_LOCK.acquire(blocking=False):
        raise RuntimeError("Another migration or recovery is running")
    MIGRATION_CONTEXT.active = True
    session = None
    handover = {}
    safe_restart = True
    try:
        job.set_current_file("migrationStepPrerequisites")
        ensure_esptool_port_available(port)
        base = normalize_base_url(base_url)
        if guided_device:
            source = guided_check_binding(guided_device, network=True)["firmware"]
            parsed = require_version_tuple(source, "Device")
        else:
            source, parsed = current_firmware_version(base)
        source_is_idf5_beta = parsed[:2] == (1, 70)
        if not (MIGRATION_MIN_VERSION <= parsed < migration_engine.SERVICEAPP_MIN_VERSION or source_is_idf5_beta):
            raise RuntimeError("Migration source must be 1.62.0 through 1.66.x or the 1.70 IDF5 beta")
        migration_require_idle(base)
        job.set_current_file("migrationStepPackage")
        package, metadata = prepare_migration_package(job, package_source, package_dir, package_ref)
        if expected_version and require_version_tuple(metadata["version"], "Package") != require_version_tuple(expected_version, "Target"):
            raise RuntimeError("guided_package_changed")
        restore_after_flash = bool(metadata.get("idf6"))
        if source_is_idf5_beta and not restore_after_flash:
            raise ValueError("The 1.70 IDF5 beta must migrate to an IDF6 package")
        webfiles = migration_webfiles(package)
        job.set_current_file("migrationStepApiBackup")
        if guided_device:
            guided_check_binding(guided_device, network=True)
        backup_payload = download_config_backup(base, include_api)
        job.set_current_file("migrationStepTool")
        executable = ensure_esptool_available(job)
        session = migration_engine.ApiSession.create(migration_root(), package, metadata, webfiles, source, CACHE_DIR / "migration-work")
        session.status = job.set_current_file
        session.save(source_version=source, target_version=metadata["version"], port=port,
                     base_url=base, user_files={}, backup_type="api",
                     restore_after_flash=restore_after_flash,
                     source_layout=("idf5" if source_is_idf5_beta else "legacy") if restore_after_flash else "")
        session.capture_api(backup_payload)
        if guided_device:
            session.save(guided_device=guided_device)
        job.log(f"Migration backup and report: {session.directory}")
        migration_require_idle(base)
        removed_markers = clear_migration_webupdate_markers(job, base)
        session.save(webupdate_markers_cleared=True, webupdate_markers_removed=removed_markers)
        if guided_device:
            guided_check_binding(guided_device, network=True)
        handover = prepare_esptool_serial_handover(port, 115200, "Migration")
        with exclusive_serial_access(timeout=30):
            safe_restart = False
            device = migration_engine.Esptool(executable, port, baud, job.log)
            job.set_progress(25)
            session.install(device, job.set_progress, fresh_capture=True)
            session.save("booting")
            job.set_current_file("migrationStepRestart")
            device.boot()
            safe_restart = True
        return finish_migration(job, session, base)
    except Exception as exc:
        if session:
            session.save(error=str(exc))
            if guided_device:
                job.result = {"migration_id": session.report["id"], "backup_dir": str(session.directory)}
            job.log(f"Migration incomplete. Recovery session: {session.report['id']}")
        raise
    finally:
        if safe_restart and handover.get("restart"):
            schedule_serial_restart(handover["port"], handover["baud"], delay_seconds=2.0)
        MIGRATION_CONTEXT.active = False
        MIGRATION_LOCK.release()


def migration_recovery_job(job: Job, session_id: str, port: str, baud: int, action: str, backup_dir: str = "", base_url: str = "") -> dict[str, Any]:
    if action not in ("resume", "restore"):
        raise ValueError("Unknown migration recovery action")
    if not MIGRATION_LOCK.acquire(blocking=False):
        raise RuntimeError("Another migration or recovery is running")
    MIGRATION_CONTEXT.active = True
    session = None
    handover = {}
    safe_restart = False
    try:
        session = (migration_engine.Session.load_directory(pathlib.Path(backup_dir)) if backup_dir and action == "restore"
                   else migration_engine.Session.load(migration_root(), session_id))
        if action == "resume" and session.report.get("guided_device"):
            guided_check_binding(session.report["guided_device"])
        if action == "resume" and session.report["phase"] == "cancelled":
            raise ValueError("Migration session was discarded; start a new migration")
        session.status = job.set_current_file
        job.set_current_file("migrationStepBackupCheck")
        payload = session.backup()
        api_backup = isinstance(session, migration_engine.ApiSession)
        if api_backup and action == "restore":
            base = normalize_base_url(base_url or session.report["base_url"])
            migration_require_idle(base)
            result = restore_job(job, base, "backup.json", payload)
            session.save("restored", error="", restore_type="api")
            return {"restored": True, "backup_type": "api",
                    "backup_dir": str(session.directory), "result": result}
        if action == "restore":
            session.report["work_dir"] = str((CACHE_DIR / "migration-work" / uuid.uuid4().hex).resolve())
        if session.report["phase"] == "complete" and action == "resume":
            raise RuntimeError("Migration is already complete")
        guided_booted = (session.report.get("guided_device") and session.report.get("write_verification")
                         and session.report["phase"] == "booting")
        if api_backup and action == "resume" and (guided_booted or session.report["phase"] in ("updating-webfiles", "restoring-api")):
            return finish_migration(job, session, session.report["base_url"])
        session.save(port=port)
        # A pre-flash retry must repeat cleanup. Once writing has begun, the
        # recovery path must remain usable without a running HTTP firmware.
        if api_backup and action == "resume" and session.report["phase"] == "backup-verified" and not session.report.get("write_started"):
            base = normalize_base_url(session.report["base_url"])
            migration_require_idle(base)
            removed_markers = clear_migration_webupdate_markers(job, base)
            session.save(webupdate_markers_cleared=True, webupdate_markers_removed=removed_markers)
        job.set_current_file("migrationStepTool")
        executable = ensure_esptool_available(job)
        handover = prepare_esptool_serial_handover(port, 115200, "Migration recovery")
        device = migration_engine.Esptool(executable, port, baud, job.log)
        with exclusive_serial_access(timeout=30):
            if not api_backup and device.identity() != session.report["mac"]:
                raise RuntimeError("Backup belongs to another device")
            if action == "restore":
                session.restore(device, job.set_progress)
                job.set_current_file("migrationStepRestart")
                device.boot()
                safe_restart = True
                session.save("restored", error="")
                job.set_progress(100)
                return {"restored": True, "backup_dir": str(session.directory)}
            phase = session.report["phase"]
            if api_backup and phase in ("backup-verified", "writing", "verifying", "flash-verified", "booting"):
                session.install(device, job.set_progress)
            elif phase in ("backup-verified", "writing", "verifying", "flash-verified"):
                session.install(device, job.set_progress)
            elif phase in ("booting", "updating-webfiles"):
                session.verify_installed(device)
            else:
                raise RuntimeError("Cannot resume this phase; use verified full backup recovery")
            session.save("booting")
            job.set_current_file("migrationStepRestart")
            device.boot()
            safe_restart = True
        return finish_migration(job, session, session.report["base_url"])
    except Exception as exc:
        if session:
            session.save(error=str(exc))
        raise
    finally:
        if safe_restart and handover.get("restart"):
            schedule_serial_restart(handover["port"], handover["baud"], delay_seconds=2.0)
        MIGRATION_CONTEXT.active = False
        MIGRATION_LOCK.release()


# ---------------------------------------------------------------------------
# HTTP request handler / API routing
# One handler instance per request (ThreadingHTTPServer spawns a thread per
# connection). Serves the static frontend and dispatches /api/* routes via
# manual if-chains in _route_api_get() (GET) and do_POST(); all real work is
# delegated to the module-level functions defined above.
# ---------------------------------------------------------------------------
class AppHandler(BaseHTTPRequestHandler):
    server_version = "BrautomatServiceTool/0.1"

    def log_message(self, format: str, *args) -> None:  # noqa: A003
        return

    def _send_json(self, payload: Any, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        try:
            self.wfile.write(body)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            # The browser polls these JSON endpoints constantly and routinely
            # drops a connection mid-response (tab reload, navigation). That is
            # not an application error, so swallow it instead of letting it
            # bubble up as a noisy traceback from the socketserver thread.
            pass

    def _send_file(self, path: pathlib.Path) -> None:
        if not path.exists() or not path.is_file():
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        content = path.read_bytes()
        mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def _read_json(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length else b"{}"
        return json.loads(raw.decode("utf-8"))

    def _route_api_get(self, path: str) -> None:
        if path == "/api/info":
            config = load_app_config()
            self._send_json(
                {
                    "tool": "Brautomat32 ServiceTool",
                    "version": SERVICE_TOOL_VERSION,
                    "python": sys.version,
                    "runtime_root": str(DATA_ROOT),
                    "app_root": str(APP_ROOT),
                    "data_root": str(DATA_ROOT),
                    "bundle_root": str(BUNDLE_ROOT),
                    "esptool": str(ESPTOOL_SELECTED_PATH or bundled_esptool_path() or cached_esptool_path()),
                    "esptool_version": ESPTOOL_SELECTED_VERSION or "not checked",
                    "telegraf": STATE.telegraf.snapshot(),
                    "telegraf_cached": str(cached_telegraf_path()),
                    "telegraf_version": TELEGRAF_VERSION,
                    "default_package_source": config["package_source"],
                    "default_package": config["package_dir"],
                    "preferred_url": preferred_url(PORT),
                    "fallback_url": fallback_url(PORT),
                    "mdns_hostname": SERVICE_HOSTNAME,
                    "mdns_resolved": hostname_resolves(SERVICE_HOSTNAME),
                    "config": public_app_config(config),
                    "jobs": STATE.jobs.snapshot(),
                    "serial": STATE.serial_snapshot(),
                }
            )
            return
        if path == "/api/config":
            self._send_json(public_app_config(load_app_config()))
            return
        if path == "/api/inventory/root":
            config = load_app_config()
            root = inventory_root_dir(config)
            self._send_json({"inventory_root": str(root), "default_inventory_root": str(DEFAULT_INVENTORY_DIR)})
            return
        if path == "/api/ports":
            try:
                self._send_json({"ports": list_serial_ports()})
            except Exception as exc:  # noqa: BLE001
                self._send_json({"error": str(exc)}, status=500)
            return
        if path == "/api/migration/sessions":
            self._send_json({"sessions": migration_sessions()})
            return
        if path == "/api/jobs":
            self._send_json({"jobs": STATE.jobs.snapshot()})
            return
        if path.startswith("/api/jobs/"):
            job_id = path.rsplit("/", 1)[-1]
            job = STATE.jobs.get(job_id)
            if not job:
                self._send_json({"error": "job not found"}, status=404)
                return
            self._send_json(job.__dict__)
            return
        if path == "/api/serial":
            self._send_json(STATE.serial_snapshot())
            return
        if path == "/api/telegraf/status":
            self._send_json(STATE.telegraf.snapshot())
            return
        if path == "/api/languages/repo":
            query = parse.parse_qs(parse.urlparse(self.path).query)
            source = (query.get("source") or ["release"])[0]
            package_ref = (query.get("ref") or [""])[0]
            try:
                if source == "special" and not package_ref.strip():
                    raise ValueError("Please select a firmware version first.")
                languages = list_remote_languages(source, package_ref, query.get("package_root", ["build"])[0],
                                                  query.get("package_idf6", ["0"])[0] == "1")
            except ValueError as exc:
                self._send_json({"error": str(exc)}, status=400)
                return
            except (OSError, RuntimeError) as exc:
                self._send_json({"error": str(exc)}, status=502)
                return
            self._send_json({"languages": languages})
            return
        if path in ("/api/explorer/list", "/api/explorer/preview", "/api/explorer/download"):
            try:
                query = parse.parse_qs(parse.urlparse(self.path).query)
                value = lambda key, default="": (query.get(key) or [default])[0]
                explorer = file_explorer(value("base_url"), value("local_folder") if value("side") == "local" else "")
                side, location = value("side", "device"), value("path", "/")
                if path.endswith("/list"):
                    self._send_json(explorer.list(side, location, value("view", "all")))
                elif path.endswith("/preview"):
                    self._send_json(explorer.preview(side, location))
                else:
                    content = explorer.read(side, location)
                    self.send_response(200)
                    self.send_header("Content-Type", "application/octet-stream")
                    self.send_header("Content-Disposition", "attachment; filename*=UTF-8''" + parse.quote(pathlib.PurePosixPath(location).name, safe=""))
                    self.send_header("Content-Length", str(len(content)))
                    self.send_header("Cache-Control", "no-store")
                    self.end_headers()
                    self.wfile.write(content)
            except ValueError as exc:
                self._send_json({"error": str(exc)}, status=400)
            except FileNotFoundError as exc:
                self._send_json({"error": str(exc)}, status=404)
            except (OSError, RuntimeError) as exc:
                self._send_json({"error": str(exc)}, status=500)
            return
        if path == "/api/inventory/list":
            query = parse.parse_qs(parse.urlparse(self.path).query)
            kind = (query.get("kind") or ["mashplans"])[0]
            base_url = (query.get("base_url") or [""])[0]
            include_device = (query.get("device") or ["1"])[0] not in {"0", "false", "False"}
            local_dir = (query.get("local_dir") or [""])[0]
            self._send_json(inventory_snapshot(base_url, kind, include_device=include_device, local_dir=local_dir))
            return
        if path == "/api/inventory/local/detail":
            query = parse.parse_qs(parse.urlparse(self.path).query)
            kind = (query.get("kind") or ["mashplans"])[0]
            filename = (query.get("filename") or [""])[0]
            self._send_json(local_inventory_detail(kind, filename))
            return
        if path == "/api/inventory/device/detail":
            query = parse.parse_qs(parse.urlparse(self.path).query)
            kind = (query.get("kind") or ["mashplans"])[0]
            filename = (query.get("filename") or [""])[0]
            base_url = (query.get("base_url") or [""])[0]
            self._send_json(device_inventory_detail(base_url, kind, filename))
            return
        if path == "/api/backups":
            self._send_json({"files": list_config_backups()})
            return
        if path == "/api/backups/detail":
            query = parse.parse_qs(parse.urlparse(self.path).query)
            filename = (query.get("filename") or [""])[0]
            self._send_json(backup_detail(filename))
            return
        if path == "/api/test-runner/catalog":
            self._send_json(detect_test_runner_environment())
            return
        if path == "/api/test-runner/status":
            self._send_json(test_runner_status())
            return
        if path.startswith("/api/test-runner/reports/"):
            try:
                report = test_runner_report_file(parse.unquote(path.removeprefix("/api/test-runner/reports/")))
            except FileNotFoundError:
                self.send_error(HTTPStatus.NOT_FOUND)
                return
            content = report.read_bytes()
            if report.suffix.lower() in (".html", ".htm"):
                # Apply the viewer layout to saved reports without rewriting them.
                layout = b"""<style id="servicetool-report-layout">
html body { margin: 0; padding-left: 0; padding-right: 0; }
body .wrap { width: 100%; max-width: none; margin-left: 0; margin-right: 0; }
body .panel { box-sizing: border-box; width: 100%; min-width: 0; overflow-wrap: anywhere; }
body .panel table { width: 100%; }
body .panel th, body .panel td { overflow-wrap: anywhere; }
body .panel pre { max-width: 100%; overflow-x: auto; }
</style>"""
                closing_head = re.search(br"</head\s*>", content, re.IGNORECASE)
                offset = closing_head.start() if closing_head else len(content)
                content = content[:offset] + layout + content[offset:]
            self.send_response(200)
            self.send_header("Content-Type", (mimetypes.guess_type(report.name)[0] or "application/octet-stream") + "; charset=utf-8")
            self.send_header("Content-Security-Policy", "sandbox allow-scripts; default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'")
            self.send_header("Content-Length", str(len(content)))
            self.end_headers()
            self.wfile.write(content)
            return
        if path == "/api/test-runner/public-results":
            try:
                self._send_json(fetch_public_test_results())
            except Exception as exc:  # noqa: BLE001
                self._send_json({"error": str(exc)}, status=500)
            return
        if path == "/api/servicetool/update/check":
            try:
                self._send_json(service_tool_update_status())
            except Exception as exc:  # noqa: BLE001
                self._send_json({"error": str(exc)}, status=502)
            return
        self._send_json({"error": "not found"}, status=404)

    def do_GET(self) -> None:  # noqa: N802
        path = parse.urlparse(self.path).path
        if path.startswith("/api/"):
            self._route_api_get(path)
            return
        if path == "/favicon.ico":
            self._send_file(FAVICON_FILE)
            return
        if path == "/":
            self._send_file(STATIC_DIR / "index.html")
            return
        rel = path.lstrip("/")
        self._send_file(STATIC_DIR / rel)

    def do_POST(self) -> None:  # noqa: N802
        path = parse.urlparse(self.path).path
        debug_fields = {}
        try:
            if MIGRATION_LOCK.locked() and path.startswith((
                "/api/wifi/", "/api/flash", "/api/firmware/backup", "/api/firmware/update/start",
                "/api/webfiles/", "/api/language/install", "/api/device/reboot",
                "/api/inventory/", "/api/explorer/", "/api/backups/restore", "/api/backup", "/api/restore",
                "/api/test-runner/start", "/api/servicetool/update/download",
            )):
                raise RuntimeError("Device changes are blocked while migration/recovery is running")
            if path.startswith("/api/designer/"):
                if int(self.headers.get("Content-Length", "0")) > 8 * 1024 * 1024:
                    raise ValueError("Designer request exceeds 8 MB")
                data = self._read_json()
                action = path.removeprefix("/api/designer/")
                store = DesignerStore(DATA_ROOT / "designer", CONFIG_FILE)
                if action in ("inventory-load", "inventory-publish", "inventory-delete"):
                    with EXPLORER_WRITE_LOCK:
                        self._send_json(store.inventory(action, data, inventory_local_dir("mashplans"), inventory_root=inventory_root_dir()))
                elif action == "pick-kbh":
                    self._send_json({"path": pick_file("KBH2 SQLite") or ""})
                elif action in ("snapshot-load", "snapshot-save"):
                    if data.get("profile") != designer_profile(load_app_config()):
                        raise ValueError("Device profile changed")
                    self._send_json(store.handle(action, data))
                elif action == "snapshot-device":
                    if MIGRATION_LOCK.locked() or STATE.serial_access_lock.locked():
                        raise ValueError("Device busy")
                    config = load_app_config()
                    profile = designer_profile(config)
                    if data.get("profile") != profile:
                        raise ValueError("Device profile changed")
                    profile_url = normalize_base_url(config["device_url"])
                    if normalize_base_url(data.get("profile_url", profile_url)) != profile_url:
                        raise ValueError("Device profile changed")
                    base = normalize_base_url(data.get("base_url", profile_url))
                    fs = file_explorer(base)
                    payload = json.loads(fs.read("device", "/config.txt").decode("utf-8-sig"))
                    profiles = None
                    try:
                        profiles = {}
                        for row in fs.entries("device", "/Profile"):
                            if row["type"] == "file" and row["name"].endswith(".json"):
                                profiles[row["name"]] = json.loads(fs.read("device", row["path"]).decode("utf-8-sig"))
                    except Exception:
                        profiles = None
                    remote = None
                    try:
                        status = json_request(f"{base}/api/multidevice/status", timeout=10.0)
                        # Keep the configured workers even when their telemetry is unavailable.
                        try:
                            telemetry = json_request(f"{base}/api/multidevice/sensors", timeout=10.0)
                        except Exception:
                            telemetry = {}
                        feeds = {row["id"]: row for row in telemetry.get("workers", []) if row.get("id")}
                        remote = {"workers": [dict(row, **{k: v for k, v in feeds.get(row.get("id"), {}).items() if k != "id"})
                                               for row in status.get("workers", [])],
                                  "kettleRoles": status.get("kettleRoles", []),
                                  "master_id": status.get("id", ""), "mode": status.get("role") }
                    except Exception:
                        pass
                    if remote:
                        for worker in remote["workers"]:
                            if worker.get("enabled") is False or not worker.get("host") or not worker.get("id"):
                                continue
                            if not (worker.get("online") is True or worker.get("actorsFresh") or worker.get("kettlesFresh")):
                                continue
                            try:
                                worker_base = normalize_base_url(worker["host"])
                                identity = json_request(f"{worker_base}/api/multidevice/status", timeout=5.0)
                                if identity.get("id") != worker["id"]:
                                    continue
                                worker_fs = file_explorer(worker_base)
                                worker_config = json.loads(worker_fs.read("device", "/config.txt").decode("utf-8-sig"))
                                worker_profiles = None
                                try:
                                    worker_profiles = {}
                                    for entry in worker_fs.entries("device", "/Profile"):
                                        if entry["type"] == "file" and entry["name"].endswith(".json"):
                                            worker_profiles[entry["name"]] = json.loads(worker_fs.read("device", entry["path"]).decode("utf-8-sig"))
                                except Exception:
                                    worker_profiles = None
                                worker["configuration"] = designer_snapshot(worker_config, worker_profiles)
                                if worker_profiles is not None:
                                    worker["profiles"] = worker_profiles
                                    worker["profilesFresh"] = True
                                worker["sensors"] = worker["configuration"]["sensors"]
                                worker["sensorsFresh"] = True
                            except Exception:
                                # One unavailable worker must not invalidate the master's inventory.
                                pass
                    latest = load_app_config()
                    if (designer_profile(latest) != profile or
                            normalize_base_url(latest["device_url"]) != profile_url):
                        raise ValueError("Device profile changed")
                    result = store.handle("snapshot-save", {"profile": profile, "config": payload,
                                                            "profiles": profiles, "remote": remote})
                    self._send_json(result)
                else:
                    self._send_json(store.handle(action, data))
                return
            if path == "/api/start-assistant":
                try:
                    data = self._read_json()
                    if data.get("debug") is True:
                        logs = []
                        debug_fields = {"debug_logs": logs}
                        result = guided_request(data, lambda line: logs.append(f"[{now_iso()}] {line}"))
                    else:
                        result = guided_request(data)
                    self._send_json({**result, **debug_fields})
                except error.HTTPError as exc:
                    if exc.code != 404:
                        raise
                    self._send_json({"error": "guided_no_package", **debug_fields}, status=404)
                return
            if path == "/api/device/status":
                data = self._read_json()
                self._send_json(
                    combined_device_status(
                        data["base_url"],
                        data.get("serial_port", ""),
                        int(data.get("serial_baud", 115200)),
                        float(data.get("serial_timeout", 12.0)),
                        bool(data.get("prefer_serial", False)),
                        profile_bound=bool(data.get("profile_bound", False)),
                    )
                )
                return
            if path == "/api/device/process":
                data = self._read_json()
                self._send_json(device_process_status(str(data.get("base_url") or "")))
                return
            if path == "/api/firmware/update/check":
                data = self._read_json()
                self._send_json(firmware_update_status(str(data.get("base_url") or "")))
                return
            if path == "/api/firmware/update/start":
                data = self._read_json()
                base = normalize_base_url(data.get("base_url", ""))
                preview = data.get("preview")
                if not isinstance(preview, dict) or normalize_base_url(preview.get("base_url", "")) != base:
                    raise ValueError("Device changed")
                job = STATE.jobs.create("firmware-webupdate", "Firmware WebUpdate")
                run_job(job, firmware_webupdate_job, base, bool(data.get("include_api", True)), preview=preview)
                self._send_json({"job_id": job.id})
                return
            if path == "/api/firmware/slot":
                data = self._read_json()
                self._send_json(firmware_slot(data["base_url"]))
                return
            if path == "/api/packages":
                data = self._read_json()
                self._send_json(package_catalog(str(data.get("firmware", "")), bool(data.get("include_special")), str(data.get("purpose", "firmware"))))
                return
            if path == "/api/config":
                data = self._read_json()
                current = load_app_config()
                if current.get("active_device_id") and data.get("active_device_id") != current["active_device_id"]:
                    raise ValueError("Das aktive Geräteprofil wurde geändert. Bitte die Seite neu laden.")
                if data.get("profiles_enabled", current["profiles_enabled"]) != current["profiles_enabled"]:
                    raise ValueError("Der Profilmodus wurde geändert. Bitte die Seite neu laden.")
                # Profiles are managed by their dedicated route, not stale form snapshots.
                data["device_profiles"] = current["device_profiles"]
                data["active_device_id"] = current["active_device_id"]
                data["profiles_enabled"] = current["profiles_enabled"]
                config = save_app_config(data)
                ensure_runtime_dirs()
                self._send_json(public_app_config(config))
                return
            if path == "/api/device-profiles":
                self._send_json(public_app_config(change_device_profile(self._read_json())))
                return
            if path == "/api/telegraf/test-device":
                data = self._read_json()
                self._send_json(test_telegraf_device(str(data.get("device_url") or "")))
                return
            if path == "/api/telegraf/resolve-binary":
                data = self._read_json()
                self._send_json(describe_telegraf_binary({"binary": str(data.get("binary") or "")}))
                return
            if path == "/api/telegraf/start":
                data = self._read_json()
                config = normalize_telegraf_config(data.get("config"))
                app_config = load_app_config()
                app_config["telegraf"] = config
                save_app_config(app_config)
                self._send_json(STATE.telegraf.start(config))
                return
            if path == "/api/telegraf/stop":
                self._send_json(STATE.telegraf.stop())
                return
            if path == "/api/telegraf/clear":
                self._send_json(STATE.telegraf.clear())
                return
            if path == "/api/telegraf/binary/pick":
                selected = pick_file("Telegraf-Programmdatei wählen")
                self._send_json({"selected": selected})
                return
            if path == "/api/telegraf/templates/pick":
                selected = pick_directory("Verzeichnis mit eigenen Telegraf-Templates wählen")
                self._send_json({"selected": selected})
                return
            if path == "/api/telegraf/export-templates":
                selected = pick_directory("Zielverzeichnis für die Telegraf-Templates wählen")
                written = export_telegraf_templates(selected) if selected else []
                self._send_json({"selected": selected, "written": written})
                return
            if path == "/api/telegraf/download":
                job = STATE.jobs.create("telegraf-download", "Telegraf herunterladen")
                run_job(job, telegraf_download_job)
                self._send_json({"job_id": job.id})
                return
            if path == "/api/package/pick":
                selected = pick_directory()
                self._send_json({"selected": selected, "details": package_details(pathlib.Path(selected)) if selected else None})
                return
            if path == "/api/explorer/folder/remove":
                data = self._read_json()
                self._send_json(remove_explorer_folder(str(data.get("token", ""))))
                return
            if path == "/api/explorer/inventory-destination/pick":
                self._send_json(pick_inventory_destination())
                return
            if path == "/api/explorer/folder/pick":
                self._send_json(pick_explorer_folder())
                return
            if path == "/api/inventory/root/pick":
                selected = pick_directory("Select local inventory root", inventory_root_dir())
                self._send_json({"selected": selected})
                return
            if path == "/api/backup":
                data = self._read_json()
                job = STATE.jobs.create("backup", "Backup erstellen")
                run_job(job, create_backup_job, data["base_url"], bool(data.get("include_api")))
                self._send_json({"job_id": job.id})
                return
            if path == "/api/test-runner/start":
                data = self._read_json()
                catalog = detect_test_runner_environment()
                suite = next((item for item in catalog["suites"] if item["id"] == data.get("suite_id")), None)
                if not suite:
                    self._send_json({"error": "suite not found"}, status=404)
                    return
                snapshot = STATE.test_runner.start(
                    suite,
                    str(data.get("base_url") or "http://brautomat.local").strip(),
                    str(data.get("device_key") or "brautomat-servicetool").strip() or "brautomat-servicetool",
                )
                self._send_json(snapshot)
                return
            if path == "/api/test-runner/stop":
                self._send_json(STATE.test_runner.stop())
                return
            if path == "/api/restore":
                data = self._read_json()
                content = base64.b64decode(data["content_b64"])
                job = STATE.jobs.create("restore", "Restore ausführen")
                run_job(job, restore_job, data["base_url"], data["filename"], content)
                self._send_json({"job_id": job.id})
                return
            if path == "/api/backups/restore":
                data = self._read_json()
                path_obj = backup_file_path(data["filename"])
                job = STATE.jobs.create("restore", "Restore ausführen")
                run_job(job, restore_job, data["base_url"], path_obj.name, path_obj.read_bytes())
                self._send_json({"job_id": job.id})
                return
            if path == "/api/wifi/reset":
                data = self._read_json()
                self._send_json(wifi_reset(data["base_url"], data.get("serial_port", ""), int(data.get("serial_baud", 115200))))
                return
            if path == "/api/device/reboot":
                data = self._read_json()
                self._send_json(reboot_device(data["base_url"], data.get("serial_port", ""), int(data.get("serial_baud", 115200))))
                return
            if path == "/api/wifi/scan":
                data = self._read_json()
                self._send_json(wifi_scan(data["base_url"], bool(data.get("refresh")), data.get("serial_port", ""), int(data.get("serial_baud", 115200))))
                return
            if path == "/api/wifi/host-scan":
                self._send_json(host_wifi_scan())
                return
            if path == "/api/wifi/credentials":
                data = self._read_json()
                self._send_json(wifi_credentials(data["base_url"], data.get("serial_port", ""), int(data.get("serial_baud", 115200))))
                return
            if path == "/api/wifi/save":
                data = self._read_json()
                self._send_json(wifi_save(data["base_url"], data.get("ssid", ""), data.get("password", ""), data.get("serial_port", ""), int(data.get("serial_baud", 115200)), bool(data.get("maintenance", False))))
                return
            if path == "/api/flash":
                data = self._read_json()
                ensure_esptool_port_available(data["port"])
                job = STATE.jobs.create("flash", "Firmware flashen")
                run_job(
                    job,
                    flash_job,
                    data["port"],
                    int(data.get("baud", 460800)),
                    data.get("package_source", "release"),
                    data["package_dir"],
                    data.get("package_ref", ""),
                    bool(data.get("erase_flash", True)),
                    bool(data.get("include_littlefs", True)),
                    source_firmware=str(data.get("source_firmware") or ""),
                )
                self._send_json({"job_id": job.id})
                return
            if path == "/api/firmware/backup":
                data = self._read_json()
                ensure_esptool_port_available(data["port"])
                job = STATE.jobs.create("firmware-backup", "Firmware sichern")
                run_job(
                    job,
                    backup_firmware_job,
                    data["base_url"],
                    data["port"],
                    int(data.get("baud", 460800)),
                )
                self._send_json({"job_id": job.id})
                return
            if path == "/api/webfiles/update":
                data = self._read_json()
                job = STATE.jobs.create("webfiles-update", "Webdateien aktualisieren")
                run_job(
                    job,
                    update_webfiles_job,
                    data["base_url"],
                    data.get("package_source", "release"),
                    data.get("package_ref", ""),
                    data.get("package_root", "build"),
                    data.get("package_idf6", False),
                )
                self._send_json({"job_id": job.id})
                return
            if path == "/api/language/install":
                data = self._read_json()
                job = STATE.jobs.create("language-install", "Sprache installieren")
                run_job(
                    job,
                    install_language_job,
                    data["base_url"],
                    data.get("package_source", "release"),
                    data["filename"],
                    data.get("package_ref", ""),
                    data.get("package_root", "build"),
                    data.get("package_idf6", False),
                )
                self._send_json({"job_id": job.id})
                return
            if path == "/api/inventory/device-to-local":
                data = self._read_json()
                self._send_json(copy_device_to_local(data["base_url"], data["kind"], data["filename"], data.get("local_dir", ""), data.get("conflict", "overwrite")))
                return
            if path == "/api/inventory/local-to-device":
                data = self._read_json()
                self._send_json(copy_local_to_device(
                    data["base_url"], data["kind"], data["filename"],
                    overwrite=bool(data.get("overwrite")),
                    acknowledge_legacy_recipe_name=bool(data.get("acknowledge_legacy_recipe_name")),
                ))
                return
            if path == "/api/explorer/action":
                data = self._read_json()
                with EXPLORER_WRITE_LOCK:
                    if data.get("designer_context") is not None:
                        context = data["designer_context"]
                        config = load_app_config()
                        profile_base = normalize_base_url(config["device_url"])
                        base = normalize_base_url(data.get("base_url", ""))
                        # The selected session may target another USB device or the ServiceApp.
                        # Compare saved profile state separately from the captured upload target.
                        expected_profile = normalize_base_url(context.get("profile_url", base))
                        expected_target = normalize_base_url(context.get("target_url", base))
                        if context.get("profile") != designer_profile(config) or expected_profile != profile_base or expected_target != base:
                            raise ValueError("Gerät wurde gewechselt. Upload abgebrochen.")
                        plan = json.loads(base64.b64decode(data.get("content", ""), validate=True))
                        snap = context.get("snapshot") or {}
                        if requires_master_validation(plan):
                            status = json_request(f"{base}/api/multidevice/status", timeout=10.0)
                            validate_master_target(snap, context["profile"], status)
                        latest = load_app_config()
                        if designer_profile(latest) != context["profile"] or normalize_base_url(latest["device_url"]) != profile_base:
                            raise ValueError("Gerät wurde gewechselt. Upload abgebrochen.")
                    self._send_json(file_explorer(data.get("base_url", ""), data.get("local_folder", "") if data.get("side") == "local" else "").action(data))
                return
            if path == "/api/inventory/device/delete":
                data = self._read_json()
                self._send_json(delete_device_inventory(data["base_url"], data["kind"], data["filename"]))
                return
            if path == "/api/inventory/local/delete":
                data = self._read_json()
                self._send_json(delete_local_inventory(data["kind"], data["filename"]))
                return
            if path == "/api/inventory/device/rename":
                data = self._read_json()
                self._send_json(rename_device_inventory(data["base_url"], data["kind"], data["filename"], data["new_name"], bool(data.get("maintenance", False))))
                return
            if path == "/api/inventory/local/rename":
                data = self._read_json()
                self._send_json(rename_local_inventory(data["kind"], data["filename"], data["new_name"]))
                return
            if path == "/api/inventory/local/create-dir":
                data = self._read_json()
                self._send_json(create_local_inventory_dir(data["kind"], data.get("local_dir", ""), data["name"]))
                return
            if path == "/api/inventory/local/create-file":
                data = self._read_json()
                self._send_json(create_local_inventory_file(data["kind"], data.get("local_dir", ""), data["name"]))
                return
            if path == "/api/inventory/local/user-info":
                data = self._read_json()
                self._send_json(update_inventory_user_info(data["kind"], data["filename"], data.get("user_info", "")))
                return
            if path == "/api/backups/delete":
                data = self._read_json()
                self._send_json(delete_config_backup(data["filename"]))
                return
            if path == "/api/backups/rename":
                data = self._read_json()
                self._send_json(rename_config_backup(data["filename"], data["new_name"]))
                return
            if path == "/api/backups/user-info":
                data = self._read_json()
                self._send_json(update_backup_user_info(data["filename"], data.get("user_info", "")))
                return
            if path == "/api/maintenance/brew-state/reset":
                data = self._read_json()
                self._send_json(maintenance_reset_brew_state(data["base_url"], data.get("port", "")))
                return
            if path == "/api/maintenance/firmware":
                data = self._read_json()
                if data.get("erase_flash") or data.get("include_littlefs"):
                    raise ValueError("Maintenance repair only supports App0")
                job = STATE.jobs.create("flash", "Firmware repair")
                run_job(job, maintenance_firmware_job, data["base_url"],
                        data.get("package_source", "release"), data.get("package_dir", ""), data.get("package_ref", ""), data.get("port", ""))
                self._send_json({"job_id": job.id})
                return
            if path == "/api/maintenance/status":
                data = self._read_json()
                self._send_json(maintenance_status(data["base_url"], data.get("port", "")))
                return
            if path == "/api/maintenance":
                data = self._read_json()
                job = STATE.jobs.create("maintenance", "Maintenance")
                run_job(job, maintenance_job, data["base_url"], data["port"],
                        int(data.get("baud", 460800)), data["action"])
                self._send_json({"job_id": job.id})
                return
            if path == "/api/migration/backup/pick":
                selected = pick_directory("Restore Backup", migration_root())
                if selected:
                    session = migration_engine.Session.load_directory(pathlib.Path(selected))
                    session.backup()
                self._send_json({"directory": selected,
                                 "backup_type": session.report.get("backup_type", "flash") if selected else None})
                return
            if path == "/api/migration/discard":
                data = self._read_json()
                self._send_json(discard_migration_session(data.get("session_id", "")))
                return
            if path == "/api/migration/recovery":
                data = self._read_json()
                job = STATE.jobs.create("migration", "Migration recovery")
                run_job(job, migration_recovery_job, data.get("session_id", ""), data["port"],
                        int(data.get("baud", 460800)), data["action"], **({key: data[key] for key in ("backup_dir", "base_url") if data.get(key)}))
                self._send_json({"job_id": job.id})
                return
            if path == "/api/migration":
                data = self._read_json()
                job = STATE.jobs.create("migration", "Migration ausführen")
                run_job(
                    job,
                    migration_job,
                    data["base_url"],
                    bool(data.get("include_api")),
                    data["port"],
                    int(data.get("baud", 460800)),
                    data.get("package_source", "release"),
                    data["package_dir"],
                    data.get("package_ref", ""),
                    bool(data.get("include_littlefs", True)),
                    bool(data.get("create_backup", True)),
                )
                self._send_json({"job_id": job.id})
                return
            if path == "/api/serial/start":
                data = self._read_json()
                snapshot = STATE.start_serial(data["port"], int(data.get("baud", 115200)))
                self._send_json(snapshot)
                return
            if path == "/api/serial/stop":
                self._send_json(STATE.stop_serial())
                return
            if path == "/api/serial/clear":
                self._send_json(STATE.clear_serial_log())
                return
            if path == "/api/servicetool/update/download":
                status = service_tool_update_status()
                self._send_json(install_service_tool_update() if status.get("install_supported") else download_service_tool_update())
                return
            self._send_json({"error": "not found"}, status=404)
        except error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="replace")
            self._send_json({"error": f"{exc.code} {exc.reason}", "body": body, **debug_fields}, status=502)
        except Exception as exc:  # noqa: BLE001
            self._send_json({"error": str(exc), **debug_fields}, status=500)


# ---------------------------------------------------------------------------
# Startup
# main() wires everything together: pick a free port, start the threaded
# HTTP server, advertise via mDNS, and open the default browser.
# ---------------------------------------------------------------------------
def choose_listen_port(host: str, preferred_port: int) -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        probe_host = "127.0.0.1" if host == "0.0.0.0" else host
        if sock.connect_ex((probe_host, preferred_port)) != 0:
            return preferred_port

    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind((host, 0))
        return int(sock.getsockname()[1])


def wait_until_local_server_ready(port: int, timeout: float = 10.0) -> bool:
    deadline = time.time() + timeout
    target = f"{fallback_url(port)}/api/info"
    while time.time() < deadline:
        try:
            req = request.Request(target, method="GET")
            with request.urlopen(req, timeout=1.5, context=ssl_context()) as response:
                if response.status == 200:
                    return True
        except Exception:
            time.sleep(0.2)
    return False


def start_browser(port: int) -> None:
    def opener() -> None:
        if not wait_until_local_server_ready(port, timeout=10.0):
            log_runtime_error(f"Local UI did not become ready on {fallback_url(port)} before browser open")
        webbrowser.open(fallback_url(port))

    threading.Thread(target=opener, daemon=True).start()


def main() -> None:
    global HTTP_SERVER, PORT
    ensure_runtime_dirs()
    PORT = choose_listen_port(HOST, DEFAULT_PORT)
    server = ThreadingHTTPServer((HOST, PORT), AppHandler)
    HTTP_SERVER = server
    advertiser = MdnsAdvertiser(SERVICE_HOSTNAME, PORT)
    mdns_active = advertiser.start()
    print(f"Brautomat32 ServiceTool running on {fallback_url(PORT)}")
    print(f"Preferred URL: {preferred_url(PORT)} ({'mDNS active' if mdns_active else 'mDNS unavailable'})")
    start_browser(PORT)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        advertiser.stop()
        for session in (STATE.telegraf, STATE.test_runner, STATE.serial):
            if session is not None:
                try:
                    session.stop()
                except Exception as exc:
                    log_runtime_error(f"Session shutdown failed: {exc}")
        server.server_close()
        HTTP_SERVER = None


if __name__ == "__main__":
    try:
        main()
    except Exception:  # noqa: BLE001
        log_runtime_error(traceback.format_exc())
        raise
