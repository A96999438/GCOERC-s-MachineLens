"""
============================================================
GCOERC'S MACHINELENS - MACHINE CONFIGURATION
============================================================

THIS IS THE MAIN FILE YOU EDIT WHEN MAKING A WEB FOR A
DIFFERENT MACHINE.

For a new machine:
1. Keep model/best.pt as the filename and replace the file.
2. Keep the three PDF filenames unchanged and replace them.
3. Replace frontend/static/images/machine-hero.jpg if desired.
4. Change ONLY the values in this file.

The rest of the project should normally remain unchanged.
============================================================
"""

MACHINE = {
    # --------------------------------------------------------
    # BASIC MACHINE INFORMATION
    # --------------------------------------------------------
    "id": "SURFACE GRINDING MACHINE",
    "name": "Surface Grinding Machine",
    "category": "SURFACE GRINDING MACHINE",
    "description": (
        "Explore the machine, identify its components and understand "
        "its technical information through GCOERC's MachineLens."
    ),
    "guide_description": (
        "Access MachineLens detection, technical specifications, "
        "maintenance information and essential safety guidance."
    ),
    "upload_text": "Choose an image of the machine to begin component detection.",
    "safety_description": (
        "Review the essential PPE, pre-start checks, operating precautions, "
        "machine hazards, safety signs and emergency procedures before using the machine."
    ),
    "specification_description": (
        "Explore the technical specifications and important information of this machine."
    ),
    "maintenance_description": (
        "Learn about the major machine functions, operating procedure, routine maintenance, "
        "lubrication points and common operating problems."
    ),

    # --------------------------------------------------------
    # DETECTION MODEL
    # --------------------------------------------------------
    # Keep the filename exactly "best.pt" for every machine.
    "model_file": "best.pt",
    "confidence": 0.40,

    # Optional: fix spelling/capitalization coming from YOLO.
    # Example: "Lead_Srew": "Lead_Screw"
    "name_fixes": {
        "Lead_Srew": "Lead_Screw",
    },

    # --------------------------------------------------------
    # COMPONENT INFORMATION
    # --------------------------------------------------------
    # Keys should match the YOLO class names after converting
    # underscores to spaces and lowercase.
    "components": {
    "base": "The base is the main supporting structure of the surface grinding machine. It provides stability to the machine and supports major components such as the column, table, and other assemblies. It also helps absorb vibrations generated during grinding operations.",

    "column": "The column is the vertical supporting structure of the surface grinding machine. It supports the grinding head assembly and provides structural stability. It guides and supports the vertical movement of the grinding mechanism, depending on the machine design.",

    "electromagnetic table": "The electromagnetic table is used to hold ferromagnetic workpieces securely during grinding operations. It generates a magnetic field when energized, preventing the workpiece from moving while the grinding wheel removes material. It is especially useful for holding flat metal components.",

    "grinding wheel": "The grinding wheel is the main cutting tool of the surface grinding machine. It consists of abrasive particles bonded together and rotates at high speed to remove small amounts of material from the workpiece. It produces smooth surfaces with high dimensional accuracy.",

    "hydraulic autosystem": "The hydraulic autosystem uses hydraulic pressure to operate automatic machine movements, particularly the reciprocating movement of the table. It helps provide smooth, controlled, and consistent movement during grinding operations, depending on the machine configuration.",

    "spindle motor": "The spindle motor supplies rotational power to the grinding spindle. It drives the spindle and enables the grinding wheel to rotate at the required speed for material removal and surface finishing operations.",

    "wheel": "The wheel is the rotating grinding component used to perform material removal from the workpiece. It makes contact with the workpiece surface and removes small amounts of material through abrasive action to achieve the required surface finish and accuracy.",

    "wheel guard": "The wheel guard is a protective covering installed around the grinding wheel. It helps protect the operator from sparks, abrasive particles, and fragments in case of wheel damage. It also provides an important safety barrier during grinding operations."
    },
}
