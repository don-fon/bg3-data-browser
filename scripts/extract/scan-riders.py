"""Refresh local PAK data, validate reviewed placements and scan effective fields."""
import runpy
import subprocess
import sys
from pathlib import Path
from sys import argv

extract = runpy.run_path(str(Path(__file__).with_name("extract-details.py")))
extract["collect"](Path(argv[1]), scan=True)
subprocess.run([sys.executable, "-X", "utf8", str(Path(__file__).with_name("books.py")), argv[1]], check=True)
subprocess.run([sys.executable, "-X", "utf8", str(Path(__file__).with_name("status-events.py")), argv[1]], check=True)
subprocess.run([sys.executable, "-X", "utf8", str(Path(__file__).with_name("surfaces.py")), argv[1]], check=True)
subprocess.run([sys.executable, "-X", "utf8", str(Path(__file__).with_name("summons.py")), argv[1]], check=True)
subprocess.run([sys.executable, "-X", "utf8", str(Path(__file__).with_name("item-availability.py")), argv[1]], check=True)
subprocess.run(["node", "scripts/export/bug-evidence.mjs", argv[1]], check=True)
subprocess.run([sys.executable, "-X", "utf8", str(Path(__file__).with_name("class-grants.py")), argv[1]], check=True)

subprocess.run([sys.executable, "-X", "utf8", str(Path(__file__).with_name("status-origins.py")), argv[1]], check=True)
subprocess.run([sys.executable, "-X", "utf8", str(Path(__file__).with_name("general-origins.py")), argv[1]], check=True)
subprocess.run([sys.executable,"-X","utf8",str(Path(__file__).resolve().parents[2]/"scripts/extract/assets.py"),argv[1]],check=True)
