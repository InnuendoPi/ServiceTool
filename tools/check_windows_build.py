"""Reject Windows builds missing the Tcl/Tk data required at startup."""
import argparse
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import BadZipFile, ZipFile


def prepare_tk(directory):
    import tkinter

    tcl = tkinter.Tcl()
    if not tcl.eval("info library").startswith("//zipfs:/"):
        return

    # Tcl 9 can load its scripts from ZIPs, but PyInstaller needs directories.
    version = tcl.eval("info patchlevel")
    for lib, script in (("tcl", "init.tcl"), ("tk", "tk.tcl")):
        key = lib.upper() + "_LIBRARY"
        if os.environ.get(key):
            continue
        archive = Path(sys.base_prefix) / "tcl" / f"lib{lib}{version}.zip"
        folder = f"{lib}_library"
        try:
            with ZipFile(archive) as source:
                source.getinfo(f"{folder}/{script}")
                for entry in source.namelist():
                    if entry.startswith(folder + "/"):
                        source.extract(entry, directory)
        except (OSError, BadZipFile, KeyError) as exc:
            raise SystemExit(f"Cannot prepare {archive}: {exc}") from exc
        os.environ[key] = str(Path(directory) / folder)
        print(f"Prepared {folder} from {archive}", flush=True)


def main():
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--exe", type=Path)
    mode.add_argument("--build", nargs=argparse.REMAINDER, metavar="PYINSTALLER_ARG")
    args = parser.parse_args()
    if args.exe:
        from PyInstaller.archive.readers import CArchiveReader
        names = {name.replace("\\", "/") for name in CArchiveReader(str(args.exe)).toc}
        for name in ("_tcl_data/init.tcl", "_tk_data/tk.tcl"):
            if name not in names:
                raise SystemExit(f"Windows package is missing {name}; refusing release")
        print("Packaged Tcl/Tk startup data verified")
    else:
        with TemporaryDirectory(prefix="servicetool-tk-") as directory:
            prepare_tk(directory)
            check_interpreter()
            if args.build is not None:
                command = [sys.executable, "-m", "PyInstaller", *args.build]
                raise SystemExit(subprocess.call(command))


def check_interpreter():
    from PyInstaller.utils.hooks.tcl_tk import tcltk_info
    if not tcltk_info.available or not tcltk_info.data_files:
        raise SystemExit("Tcl/Tk data cannot be packaged with this Python. Check TCL_LIBRARY, TK_LIBRARY and SERVICE_TOOL_BUILD_PYTHON.")
    for name in ("tcl_data_dir", "tk_data_dir"):
        if not Path(getattr(tcltk_info, name)).is_dir():
            raise SystemExit(f"Missing {name}; use a Python installation with Tcl/Tk data files")
    print(f"Build interpreter: {sys.executable}; Tcl/Tk data available", flush=True)


if __name__ == "__main__":
    main()
