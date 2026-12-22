"""Refresh local PAK data, validate reviewed placements and scan effective fields."""
import runpy
from pathlib import Path
from sys import argv

extract = runpy.run_path(str(Path(__file__).with_name("extract-details.py")))
extract["collect"](Path(argv[1]), scan=True)
