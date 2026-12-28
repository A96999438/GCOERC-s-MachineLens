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
    "id": "AUTOMATIC DRILLING MACHINE",
    "name": "Automatic Drilling Machine",
    "category": "AUTOMATIC DRILLING MACHINE",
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
    
    "base": "The base is the bottom supporting structure of the automatic drilling machine. It provides stability to the machine and supports the column and other major components. It also helps absorb vibrations generated during drilling operations.",

    "column": "The column is the main vertical supporting structure of the automatic drilling machine. It supports the drill head, motor, and other major components. It provides structural strength to the machine and maintains proper alignment during drilling operations.",

    "control panel": "The control panel is used to operate and control the automatic drilling machine. It contains switches, buttons, and other control devices to start and stop the machine, adjust operating settings, and control the drilling process.",

    "drill bit": "The drill bit is the cutting tool used to create circular holes in the workpiece. It rotates at high speed and removes material from the workpiece through its cutting edges during drilling operations.",

    "drill head": "The drill head is the main working component of the automatic drilling machine. It holds the spindle and drill bit and provides the mechanism required for drilling operations. It helps maintain proper positioning and movement of the drill bit during the drilling process.",

    "motor": "The motor supplies mechanical power to the automatic drilling machine. It drives the spindle through the machine's transmission mechanism, allowing the drill bit to rotate and remove material from the workpiece.",

    "spindle": "The spindle is the rotating shaft located inside the drill head. It holds the drill bit through a suitable tool holder and transfers rotational motion from the motor to the drill bit for performing drilling operations.",

    "table adjustment mechanism": "The table adjustment mechanism is used to adjust the position and height of the work table according to the drilling requirements. It helps position the workpiece accurately below the drill bit and provides flexibility for drilling operations.",

    "work table": "The work table is the flat supporting surface used to hold the workpiece during drilling operations. It provides a stable platform for positioning the material and may include slots or clamping arrangements to secure the workpiece and prevent movement during drilling."

    },
}
