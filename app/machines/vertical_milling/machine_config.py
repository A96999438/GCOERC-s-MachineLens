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
    "id": "VERTICAL MILLING MACHINE",
    "name": "Vertical Milling Machine",
    "category": "VERTICAL MILLING MACHINE",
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
    
    "base": "The base is the bottom supporting structure of the vertical milling machine. It provides stability to the machine and supports the column and other major components. It also helps absorb vibrations generated during milling operations.",

    "column": "The column is the main vertical supporting structure of the vertical milling machine. It supports the milling head, knee, and other major components. It also houses the driving mechanism and provides structural strength to the machine.",

    "cutting tool": "The cutting tool, also known as a milling cutter, is used to remove material from the workpiece. It consists of sharp cutting edges that rotate at high speed to perform operations such as face milling, slot milling, and contour milling.",

    "knee": "The knee is a vertically movable component mounted on the column. It supports the saddle and worktable and can be moved up or down to adjust the height of the workpiece according to the machining requirements.",

    "milling head": "The milling head is mounted on the upper portion of the column and contains the spindle and driving mechanism. It holds and drives the cutting tool and provides the rotational motion required for milling operations.",

    "motor": "The motor supplies mechanical power to the vertical milling machine. It drives the spindle through the machine's transmission mechanism, allowing the cutting tool to rotate and remove material from the workpiece.",

    "saddle": "The saddle is mounted on the knee and supports the worktable. It allows the worktable to move horizontally in the crosswise direction, helping position the workpiece accurately during milling operations.",

    "spindle": "The spindle is the rotating shaft located inside the milling head. It holds the cutting tool through a suitable tool holder and transfers rotational motion from the motor to the cutting tool for performing milling operations.",

    "work table": "The worktable is the flat supporting surface mounted on the saddle. It holds the workpiece using clamps, bolts, or a machine vise. It can move horizontally in different directions to position the workpiece accurately under the rotating cutting tool."

    },
}
