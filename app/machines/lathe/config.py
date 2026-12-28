"""
GCOERC's MachineLens - MACHINE SETTINGS
=======================================

THIS IS THE ONLY FILE YOU EDIT TO TURN THIS WEBSITE INTO A WEBSITE
FOR ANOTHER MACHINE (Surface Grinder, Radial Drilling, Milling ...).

Step by step for a new machine:
  1. Change the values in the "MACHINE SETTINGS" block below.
  2. Put the new model file in      model/
  3. Put the new hero photo in      frontend/static/images/
  4. Put the PDFs in                documents/specifications/
                                    documents/maintenance/
                                    documents/safety/
  5. Edit frontend/static/js/machine-data.js (component descriptions).

Nothing else in the website mentions the machine name - every page reads
it from here.
"""

import re
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DOCUMENTS_DIR = BASE_DIR / "documents"


# =========================================================
# MACHINE SETTINGS  (edit these for every new machine)
# =========================================================

# Name shown everywhere on the website.
MACHINE_NAME = "Lathe Machine"

# Small label shown above the name on the home page.
MACHINE_CATEGORY = "CENTRE LATHE MACHINE"

# YOLO model file inside the  model/  folder.
MODEL_FILE = "lathe_best.pt"

# Hero photo inside  frontend/static/images/
HERO_IMAGE = "lathe-hero.jpg"

# --- Specification PDFs -----------------------------------
# Every PDF in  documents/specifications/  whose file name STARTS WITH
# this prefix is listed on the Specifications page, in number order.
#   Lathe_1.pdf ... Lathe_12.pdf  ->  "Lathe Machine 1" ... "Lathe Machine 12"
# For a new machine just use e.g. "Surface_Grinder_" and name the files
# Surface_Grinder_1.pdf, Surface_Grinder_2.pdf ...
SPEC_FILE_PREFIX = "Lathe_"

# --- One PDF per machine type -----------------------------
MAINTENANCE_PDF = "Functions_and_Maintenance_Lathe.pdf"   # documents/maintenance/
SAFETY_PDF = "Safety_and_Precautions_Lathe.pdf"           # documents/safety/

# --- Optional short details shown on each specification card ----
# Key = PDF file name without ".pdf".  Leave as {} to show no details.
# Format: "File_Name": ("Make / supplier", "Distance between centres", "Motor")
SPEC_CARD_DETAILS = {
    "Lathe_1":  ("Storebrow, Sweden (V gap)",   "1470 mm", "4 HP"),
    "Lathe_2":  ("Peasant & Mullar",            "1500 mm", "3 HP"),
    "Lathe_3":  ("Jkok, Spain (V gap)",         "1140 mm", "3 HP"),
    "Lathe_4":  ("Storebro, Sweden",            "1000 mm", "4 HP"),
    "Lathe_5":  ("Storebrow, Sweden (V gap)",   "1470 mm", "4 HP"),
    "Lathe_6":  ("Storebro, Sweden",            "1900 mm", "3 HP"),
    "Lathe_7":  ("Modig Version, Sweden (V gap)", "1900 mm", "3 HP"),
    "Lathe_8":  ("Gronewegan",                  "500 mm",  "2 HP"),
    "Lathe_9":  ("Gronewegan",                  "720 mm",  "3 HP"),
    "Lathe_10": ("Torshalla",                   "900 mm",  "3 HP"),
    "Lathe_11": ("Dainichi, Japan",             "1000 mm", "3 HP"),
    "Lathe_12": ("Daiwa, Japan",                "900 mm",  "3 HP"),
}


# =========================================================
# HELPERS  (no need to edit below this line)
# =========================================================

def _natural_key(text: str):
    """Sort Lathe_2 before Lathe_10."""
    return [int(p) if p.isdigit() else p.lower()
            for p in re.split(r"(\d+)", text)]


def _label_for(stem: str) -> str:
    number = re.search(r"(\d+)$", stem)
    if number:
        return f"{MACHINE_NAME} {number.group(1)}"
    return stem.replace("_", " ").strip()


def get_specification_documents() -> list[dict]:
    """Scan documents/specifications/ and return the list shown on the page."""
    folder = DOCUMENTS_DIR / "specifications"
    if not folder.is_dir():
        return []

    files = [
        f for f in folder.iterdir()
        if f.is_file()
        and f.suffix.lower() == ".pdf"
        and f.name.lower().startswith(SPEC_FILE_PREFIX.lower())
    ]
    files.sort(key=lambda f: _natural_key(f.stem))

    documents = []
    for f in files:
        details = SPEC_CARD_DETAILS.get(f.stem)
        documents.append({
            "id": f.stem,
            "file": f.name,
            "label": _label_for(f.stem),
            "url": f"/documents/specifications/{f.name}",
            "make": details[0] if details else None,
            "centres": details[1] if details else None,
            "motor": details[2] if details else None,
        })
    return documents


def get_specification_document(doc_id: str) -> dict | None:
    for doc in get_specification_documents():
        if doc["id"] == doc_id:
            return doc
    return None
