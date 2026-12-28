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
    "id": "RADIAL DRILLING MACHINE",
    "name": "Radial Drilling Machine",
    "category": "RADIAL DRILLING MACHINE",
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
    "base": "The base is the bottom supporting structure of the radial drilling machine. It provides stability to the machine and supports the column and other major components. It may also support the workpiece or table, depending on the machine design.",

    "column": "The column is the main vertical supporting structure of the radial drilling machine. It supports the radial arm and provides the structural strength required for drilling operations.",

    "control panel": "The control panel contains switches, buttons, and other controls used to operate the radial drilling machine. It allows the operator to start and stop the machine and control its operating functions, depending on the machine configuration.",

    "drill head": "The drill head houses the drilling mechanism and drive components. It can move along the radial arm and provides the power and movement required to perform drilling and related machining operations.",

    "machine vise": "The machine vise securely holds the workpiece during drilling operations. It prevents unwanted movement and helps maintain accurate positioning while the drill bit cuts into the material.",

    "motor": "The motor supplies mechanical power to the radial drilling machine. It drives the spindle through the machine's transmission mechanism, enabling the drill bit to rotate and perform drilling operations.",

    "radial arm": "The radial arm is the horizontal structural component mounted on the column. It supports the drill head and allows it to be positioned at different locations over the workpiece, providing flexibility when drilling holes in large or heavy components.",

    "spindle": "The spindle is the rotating shaft that holds or drives the drilling tool, typically through a chuck or tool holder. It transfers rotational motion to the drill bit and may provide vertical movement during drilling, depending on the machine design.",

    "table": "The table provides a supporting surface for the workpiece or work-holding devices during machining. It helps position the workpiece at the required height and location for accurate drilling operations."
    },
}
