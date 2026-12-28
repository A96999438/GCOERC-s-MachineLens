/*
    GCOERC's MachineLens - MACHINE COMPONENT INFORMATION
    ====================================================

    EDIT THIS FILE when you reuse the website for another machine
    (Surface Grinder, Radial Drilling ...).

    - Left side  = component name exactly as the YOLO model detects it,
               written in lower case with spaces instead of "_"
               (Compound_Rest -> "compound rest").
    - Right side = the explanation shown when the component is clicked.

    The machine name itself is NOT written here - it comes from
    backend/app/config.py.
*/

window.MACHINE_COMPONENTS = {


    "bed":
        "The bed is the main supporting structure of the lathe. It supports the headstock, tailstock and carriage and provides accurate movement along the machine.",

    "headstock":
        "The headstock contains the spindle and drive mechanism. It rotates the workpiece during machining operations.",

    "tailstock":
        "The tailstock supports the free end of long workpieces and can hold tools such as drills and reamers.",

    "carriage":
        "The carriage supports and moves the cutting tool along the bed. It provides controlled longitudinal and cross movement.",

    "chuck":
        "The chuck securely holds the workpiece and transfers rotational motion from the spindle to the workpiece.",

    "tray":
        "The tray collects chips and cutting fluid generated during machining and helps keep the working area clean.",

    "tool post":
        "The tool post securely holds the cutting tool and allows the tool to be positioned accurately for machining.",

    "compound rest":
        "The compound rest supports the cutting tool and allows angular movement of the tool for operations such as taper turning.",

    "cross slide":
        "The cross slide moves the cutting tool toward or away from the workpiece and provides controlled cross movement.",

    "gearbox":
        "The gearbox contains gears used to provide different feed rates and thread-cutting settings during lathe operations.",

    "feed rod":
        "The feed rod transfers motion from the drive mechanism to the carriage for automatic feeding of the cutting tool.",

    "lead screw":
        "The lead screw provides precise movement of the carriage and is mainly used for thread-cutting operations.",


    "lead srew":
        "The lead screw provides precise movement of the carriage and is mainly used for thread-cutting operations."

};
