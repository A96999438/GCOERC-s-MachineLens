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
    "id": "SHAPER MACHINE",
    "name": "Shaper Machine",
    "category": "SHAPER MACHINE",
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

    "base": "The base is the main supporting structure of the shaper machine. It provides stability to the entire machine and supports major components such as the column and worktable. It also helps absorb vibrations generated during machining operations.",

    "cross rail": "The cross rail is a horizontal supporting component mounted on the front of the column. It can be adjusted vertically to position the worktable at the required height. It supports the saddle and helps provide accurate positioning of the workpiece.",

    "cutting tool": "The cutting tool is a single-point cutting tool used to remove material from the workpiece. It is mounted in the tool head and removes material during the forward cutting stroke of the reciprocating ram. It is commonly used for producing flat surfaces, slots, grooves, and other shapes.",

    "feed mechanism": "The feed mechanism controls the movement of the worktable or workpiece after each cutting stroke. It provides controlled incremental movement, allowing the cutting tool to remove material from different portions of the workpiece and produce the required dimensions.",

    "handwheel": "The handwheel is a manually operated control used to adjust the position of machine components such as the worktable, cross rail, or tool head, depending on its location and function. It allows the operator to make precise manual adjustments during machine setup.",

    "motor": "The motor supplies mechanical power to the shaper machine. It drives the machine's operating mechanism through a transmission system, which converts rotary motion into the reciprocating motion required by the ram for cutting operations.",

    "ram": "The ram is the reciprocating component of the shaper machine that moves back and forth along the top of the column. It carries the tool head and cutting tool. During the forward stroke, the cutting tool removes material from the workpiece, while the return stroke brings the tool back for the next cutting cycle.",

    "tool head": "The tool head is mounted at the front end of the ram and holds the cutting tool in the required position. It allows vertical and angular adjustment of the cutting tool and generally includes a clapper mechanism that allows the tool to lift slightly during the return stroke to prevent unnecessary contact with the workpiece.",

    "vice": "The vice is a work-holding device used to securely grip the workpiece during shaping operations. It prevents unwanted movement and maintains the correct position of the workpiece while the cutting tool removes material. It is generally mounted on the worktable.",

    "work table": "The worktable provides a supporting surface for holding the workpiece or vice during machining operations. It can be adjusted to position the workpiece accurately relative to the cutting tool. Its movement helps in machining different surfaces and dimensions."
    
    },
}
