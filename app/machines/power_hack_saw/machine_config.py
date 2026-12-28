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
    "id": "POWER HACK SAW MACHINE",
    "name": "Power Hack Saw Machine",
    "category": "POWER HACK SAW MACHINE",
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
    
    

    "bed": "The bed is the main supporting structure of the power hack saw machine. It provides stability to the machine and supports major components such as the blade frame, vice, and drive mechanism. It also helps absorb vibrations generated during cutting operations.",

    "blade frame": "The blade frame is the movable structure that holds and supports the saw blade. It moves in a reciprocating motion during operation, allowing the saw blade to cut through the workpiece. It also maintains proper alignment of the blade throughout the cutting process.",

    "coolant": "The coolant system supplies cooling fluid to the cutting area during the sawing operation. It helps reduce heat generated due to friction between the saw blade and the workpiece. It also reduces tool wear, improves cutting performance, and helps remove metal chips from the cutting area.",

    "drive mechanism": "The drive mechanism is responsible for producing the reciprocating motion of the saw blade. It transfers mechanical power from the motor through a suitable mechanical arrangement, converting rotary motion into back-and-forth movement of the blade frame. This motion enables the machine to perform cutting operations.",

    "gear housing": "The gear housing is the protective enclosure that contains the gears and transmission components of the power hack saw machine. It protects the internal gears from dust, dirt, and external damage. It also helps maintain proper lubrication and ensures smooth transmission of power during machine operation.",

    "saw blade": "The saw blade is the main cutting tool of the power hack saw machine. It consists of a series of sharp teeth designed to remove material from the workpiece during the cutting operation. The blade moves in a reciprocating motion and cuts metal materials through repeated forward and backward strokes.",

    "tension mechanism": "The tension mechanism is used to maintain proper tension in the saw blade. It holds the blade firmly between the blade supports and prevents excessive looseness during cutting operations. Proper blade tension helps maintain cutting accuracy, prevents blade slipping, and improves the overall cutting performance.",

    "vice": "The vice is the work-holding component used to securely clamp the workpiece during cutting operations. It prevents unwanted movement or vibration of the material while the saw blade is operating. It also helps maintain proper workpiece positioning and ensures accurate and stable cutting."


    },
}
