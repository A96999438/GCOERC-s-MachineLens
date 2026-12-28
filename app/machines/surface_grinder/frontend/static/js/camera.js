/* =========================================================
   GCOERC'S MACHINELENSE
   CAMERA CONTROLLER
   ========================================================= */

let cameraStream = null;
let currentFacingMode = "environment";
let currentDeviceIndex = 0;
let availableCameras = [];
let currentVideoElement = null;
let lastCaptureSize = null;


/* =========================================================
   DEVICE TYPE
   ========================================================= */

function isMobileDevice() {
    return /Android|iPhone|iPad|iPod/i.test(
        navigator.userAgent
    );
}


/* =========================================================
   GET AVAILABLE CAMERAS
   ========================================================= */

async function getAvailableCameras() {

    if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices.enumerateDevices
    ) {
        return [];
    }

    try {

        const devices =
            await navigator.mediaDevices.enumerateDevices();

        availableCameras =
            devices.filter(
                device =>
                    device.kind === "videoinput"
            );

        console.log(
            "Available cameras:",
            availableCameras
        );

        return availableCameras;

    } catch (error) {

        console.error(
            "Camera enumeration error:",
            error
        );

        return [];
    }
}


/* =========================================================
   STOP CAMERA
   ========================================================= */

function stopCamera() {

    if (cameraStream) {

        cameraStream
            .getTracks()
            .forEach(track => {
                track.stop();
            });

        cameraStream = null;
    }

    if (currentVideoElement) {
        currentVideoElement.srcObject = null;
    }
}


/* =========================================================
   START CAMERA
   ========================================================= */

async function startCamera(videoElement) {

    try {

        if (
            !navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia
        ) {

            alert(
                "Camera access is not supported by this browser."
            );

            return false;
        }


        currentVideoElement =
            videoElement;


        /* Stop previous stream */

        stopCamera();


        let constraints = {};


        /* =====================================================
           MOBILE
           ===================================================== */

            if (isMobileDevice()) {
                constraints = {
                    facingMode: {
                        ideal: currentFacingMode
                    },

                    width: {
                        ideal: 1280
                    },

                    height: {
                        ideal: 720
                    }
                };
            }


        /* =====================================================
           DESKTOP / LAPTOP
           ===================================================== */

        else {

            await getAvailableCameras();


            if (availableCameras.length > 0) {

                const selectedCamera =
                    availableCameras[
                        currentDeviceIndex %
                        availableCameras.length
                    ];


                constraints = {

                    deviceId: {
                        exact:
                            selectedCamera.deviceId
                    },

                    width: {
                        ideal: 1280
                    },

                    height: {
                        ideal: 720
                    }
                };

            } else {

                constraints = {

                    width: {
                        ideal: 1280
                    },

                    height: {
                        ideal: 720
                    }
                };
            }
        }


        /* =====================================================
           OPEN CAMERA
           ===================================================== */
           
        cameraStream =
            await navigator.mediaDevices.getUserMedia({
                video: constraints,
                audio: false
            });

 
        videoElement.srcObject =
            cameraStream;


        videoElement.setAttribute(
            "playsinline",
            ""
        );

        videoElement.muted = true;

        await videoElement.play();


        /*
         * Refresh device list after permission.
         * Browser may reveal camera names only
         * after permission has been granted.
         */

        await getAvailableCameras();


        console.log(
            "Camera started successfully."
        );


        return true;


    } catch (error) {

        console.error(
            "Camera error:",
            error
        );


        cameraStream = null;


        alert(
            "Unable to access the camera.\n\n" +
            "Please allow camera permission and try again."
        );


        return false;
    }
}


/* =========================================================
   SWITCH CAMERA
   ========================================================= */

async function switchCamera(videoElement) {

    try {

        currentVideoElement =
            videoElement;


        /* =====================================================
           MOBILE
           FRONT ↔ REAR
           ===================================================== */

        if (isMobileDevice()) {

            currentFacingMode =
                currentFacingMode === "environment"
                    ? "user"
                    : "environment";


            console.log(
                "Switching mobile camera to:",
                currentFacingMode
            );


            return await startCamera(
                videoElement
            );
        }


        /* =====================================================
           DESKTOP
           CAMERA 1 ↔ CAMERA 2 ↔ CAMERA 3
           ===================================================== */

        await getAvailableCameras();


        if (availableCameras.length <= 1) {

            alert(
                "Only one camera is available on this device."
            );

            return false;
        }


        currentDeviceIndex =
            (
                currentDeviceIndex + 1
            ) %
            availableCameras.length;


        console.log(
            "Switching to desktop camera:",
            currentDeviceIndex
        );


        return await startCamera(
            videoElement
        );


    } catch (error) {

        console.error(
            "Camera switch error:",
            error
        );

        return false;
    }
}


/* =========================================================
   CAPTURE IMAGE
   ========================================================= */

function captureImage(videoElement) {

    if (!videoElement) {
        return null;
    }

    const vw = videoElement.videoWidth;
    const vh = videoElement.videoHeight;

    if (!vw || !vh) {
        console.error("Camera video is not ready.");
        return null;
    }

    /*
     * WYSIWYG capture: crop the frame to exactly the part the
     * student sees in the on-screen box (the video uses
     * object-fit: cover), so the captured image = what was framed.
     */
    let sx = 0, sy = 0, sw = vw, sh = vh;

    const box = videoElement.parentElement;

    if (box && box.clientWidth && box.clientHeight) {

        const boxRatio = box.clientWidth / box.clientHeight;
        const videoRatio = vw / vh;

        if (videoRatio > boxRatio) {
            sw = vh * boxRatio;
            sx = (vw - sw) / 2;
        } else {
            sh = vw / boxRatio;
            sy = (vh - sh) / 2;
        }
    }

    const canvas = document.createElement("canvas");

    canvas.width = Math.round(sw);
    canvas.height = Math.round(sh);

    lastCaptureSize = { width: canvas.width, height: canvas.height };

    canvas.getContext("2d").drawImage(
        videoElement,
        sx, sy, sw, sh,
        0, 0, canvas.width, canvas.height
    );

    return canvas.toDataURL("image/jpeg", 0.92);
}


/* =========================================================
   CAMERA STATUS
   ========================================================= */

function isCameraRunning() {

    return (
        cameraStream !== null &&
        cameraStream.active
    );
}


/* =========================================================
   EXPOSE CONTROLLER
   ========================================================= */

window.MachineLensCamera = {

    start:
        startCamera,

    stop:
        stopCamera,

    switch:
        switchCamera,

    capture:
        captureImage,

    isRunning:
        isCameraRunning,

    getCameras:
        getAvailableCameras,

    getLastCaptureSize:
        function () { return lastCaptureSize; }
};