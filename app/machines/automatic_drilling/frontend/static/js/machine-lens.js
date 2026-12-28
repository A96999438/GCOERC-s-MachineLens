/* =========================================================
   GCOERC'S MACHINELENSE
   MACHINE LENS CONTROLLER
   ========================================================= */

console.log("🔥 MACHINE LENS STABLE VERSION LOADED");

document.addEventListener(
    "DOMContentLoaded",
    () => {

        
        /* =====================================================
           ELEMENTS
           ===================================================== */

        const video =
            document.getElementById(
                "cameraVideo"
            );

        const previewImage =
            document.getElementById(
                "previewImage"
            );

        const canvas =
            document.getElementById(
                "detectionCanvas"
            );

        const cameraPlaceholder =
            document.getElementById(
                "cameraPlaceholder"
            );

        const processingOverlay =
            document.getElementById(
                "processingOverlay"
            );

        const startCameraBtn =
            document.getElementById(
                "startCameraBtn"
            );

        const captureBtn =
            document.getElementById(
                "captureBtn"
            );

        const clearImageBtn =
            document.getElementById(
                "clearImageBtn"
            );

        const imageUpload =
            document.getElementById(
                "imageUpload"
            );

        const componentList =
            document.getElementById(
                "componentList"
            );

        const componentEmpty =
            document.getElementById(
                "componentEmpty"
            );

        const componentCount =
            document.getElementById(
                "componentCount"
            );

        const statusText =
            document.getElementById(
                "statusText"
            );

        const workspaceTitle =
            document.getElementById(
                "workspaceTitle"
            );

        const detailModal =
            document.getElementById(
                "detailModal"
            );

        const modalClose =
            document.getElementById(
                "modalClose"
            );

        const modalBackdrop =
            document.getElementById(
                "modalBackdrop"
            );

        const modalDone =
            document.getElementById(
                "modalDone"
            );

        const detailTitle =
            document.getElementById(
                "detailTitle"
            );

        const detailDescription =
            document.getElementById(
                "detailDescription"
            );


        /* =====================================================
           STATE
           ===================================================== */

        let currentMode =
            "capture";

        let capturedImage =
            null;

        let detectedComponents =
            new Set();

        let realtimeDetectedComponents =
            new Map();

        let realtimeTimer =
            null;

        let realtimeBusy =
            false;


        /*
         * Detection interval.
         *
         * We intentionally do NOT send every video frame.
         * That would overload the Python/YOLO backend.
         *
         * One request approximately every 900 ms.
         */

        const REALTIME_INTERVAL =
            900;


        /* =====================================================
           CREATE SWITCH CAMERA BUTTON
           ===================================================== */

        let switchCameraBtn =
            document.getElementById(
                "switchCameraBtn"
            );


        if (
            !switchCameraBtn &&
            startCameraBtn
        ) {

            switchCameraBtn =
                document.createElement(
                    "button"
                );


            switchCameraBtn.id =
                "switchCameraBtn";

            switchCameraBtn.type =
                "button";

            switchCameraBtn.className =
                "secondary-btn camera-switch-btn";

            switchCameraBtn.innerHTML =
                "↻ Switch Camera";


            startCameraBtn
                .parentElement
                .appendChild(
                    switchCameraBtn
                );
        }


        /* =====================================================
           SCROLL TO CAMERA PANEL (MOBILE / STACKED LAYOUT)
           =====================================================
           On phones the camera panel sits BELOW the mode cards.
           After the user picks a mode we scroll it into view.
           Only runs on a user action - never on page load.
           ===================================================== */

        function scrollToCameraPanel() {

            /* Only needed when the layout is stacked (phone / tablet) */
            if (
                !window.matchMedia(
                    "(max-width: 900px)"
                ).matches
            ) {
                return;
            }

            const panel =
                document.querySelector(
                    ".camera-panel"
                );

            if (!panel) {
                return;
            }

            /* Small delay lets the workspace finish updating first */
            setTimeout(
                () => {

                    const header =
                        document.querySelector(
                            ".ml-header"
                        );

                    const headerHeight =
                        header
                            ? header.offsetHeight
                            : 0;

                    const top =
                        panel.getBoundingClientRect().top +
                        window.pageYOffset -
                        headerHeight -
                        12;

                    window.scrollTo({
                        top: Math.max(top, 0),
                        behavior: "smooth"
                    });

                },
                120
            );
        }


        /* =====================================================
           DETECTION MODES
           ===================================================== */

        const modeCards =
            document.querySelectorAll(
                ".mode-card"
            );


        modeCards.forEach(
            card => {

                card.addEventListener(
                    "click",
                    () => {

                        modeCards.forEach(
                            item => {

                                item.classList.remove(
                                    "active"
                                );
                            }
                        );


                        card.classList.add(
                            "active"
                        );


                        currentMode =
                            card.dataset.mode;


                        updateMode();


                        /*
                         * Capture / Real-time: go straight to the camera.
                         * Upload: waits until an image is selected.
                         */
                        if (currentMode !== "upload") {

                            scrollToCameraPanel();
                        }
                    }
                );
            }
        );


        /* =====================================================
           UPDATE MODE
           ===================================================== */

        function updateMode() {

            stopRealtimeDetection();

            stopMachineLensCamera();

            clearWorkspace();


            /* =================================================
               CAPTURE MODE
               ================================================= */

            if (
                currentMode ===
                "capture"
            ) {

                workspaceTitle.textContent =
                    "Camera Workspace";


                startCameraBtn.style.display =
                    "inline-flex";


                captureBtn.style.display =
                    "inline-flex";


                captureBtn.disabled =
                    true;


                if (switchCameraBtn) {

                    switchCameraBtn.style.display =
                        "inline-flex";
                }


                statusText.textContent =
                    "Ready";
            }


            /* =================================================
               UPLOAD MODE
               ================================================= */

            if (
                currentMode ===
                "upload"
            ) {

                workspaceTitle.textContent =
                    "Image Upload Workspace";


                startCameraBtn.style.display =
                    "none";


                captureBtn.style.display =
                    "none";


                if (switchCameraBtn) {

                    switchCameraBtn.style.display =
                        "none";
                }


                cameraPlaceholder.innerHTML = `

                    <div class="camera-placeholder-icon">
                        ↑
                    </div>

                    <h3>
                        Select Machine Image
                    </h3>

                    <p>
                        Choose an image of the machine to begin component detection.
                    </p>

                `;


                cameraPlaceholder.style.display =
                    "flex";


                statusText.textContent =
                    "Waiting for image";


                /*
                 * Small delay prevents browser problems
                 * when the file selector is opened after
                 * clicking the mode card.
                 */

                setTimeout(
                    () => {

                        imageUpload.click();

                    },
                    150
                );
            }


            /* =================================================
               REAL-TIME MODE
               ================================================= */

            if (
                currentMode ===
                "realtime"
            ) {

                workspaceTitle.textContent =
                    "Real-Time Detection";


                startCameraBtn.style.display =
                    "inline-flex";


                captureBtn.style.display =
                    "none";


                if (switchCameraBtn) {

                    switchCameraBtn.style.display =
                        "inline-flex";
                }


                statusText.textContent =
                    "Camera required";
            }
        }


        /* =====================================================
           START CAMERA
           ===================================================== */

        startCameraBtn.addEventListener(
            "click",
            async () => {

                if (
                    !window.MachineLensCamera
                ) {

                    alert(
                        "Camera controller is not loaded.\n\n" +
                        "Please make sure camera.js is loaded before machine-lens.js."
                    );

                    return;
                }


                const success =
                    await window.MachineLensCamera.start(
                        video
                    );


                if (!success) {
                    return;
                }


                document.getElementById("cameraArea").style.aspectRatio = "";

                video.style.display =
                    "block";


                previewImage.style.display =
                    "none";


                cameraPlaceholder.style.display =
                    "none";


                captureBtn.disabled =
                    currentMode !==
                    "capture";


                statusText.textContent =
                    currentMode ===
                    "realtime"
                        ? "Real-time detection active"
                        : "Camera active";


                /*
                 * Start continuous detection only
                 * for real-time mode.
                 */

                if (
                    currentMode ===
                    "realtime"
                ) {

                    startRealtimeDetection();
                }
            }
        );


        /* =====================================================
           SWITCH CAMERA
           ===================================================== */

        if (switchCameraBtn) {

            switchCameraBtn.addEventListener(
                "click",
                async () => {

                    if (
                        !window.MachineLensCamera
                    ) {

                        alert(
                            "Camera controller is not loaded."
                        );

                        return;
                    }


                    if (
                        !window.MachineLensCamera.isRunning()
                    ) {

                        alert(
                            "Please start the camera first."
                        );

                        return;
                    }


                    statusText.textContent =
                        "Switching camera...";


                    const success =
                        await window.MachineLensCamera.switch(
                            video
                        );


                    if (success) {

                        statusText.textContent =
                            currentMode ===
                            "realtime"
                                ? "Real-time detection active"
                                : "Camera active";

                    } else {

                        statusText.textContent =
                            "Camera unavailable";
                    }
                }
            );
        }


        /* =====================================================
           CAPTURE & DETECT
           ===================================================== */

        captureBtn.addEventListener(
            "click",
            async () => {

                if (
                    !window.MachineLensCamera
                ) {
                    return;
                }


                capturedImage =
                    window.MachineLensCamera.capture(
                        video
                    );


                if (!capturedImage) {

                    alert(
                        "Unable to capture image. Please wait for the camera to start."
                    );

                    return;
                }


                previewImage.src =
                    capturedImage;


                previewImage.style.display =
                    "block";


                video.style.display =
                    "none";


                stopMachineLensCamera();


                statusText.textContent =
                    "Image captured";


                const imageBlob =
                    dataURLToBlob(
                        capturedImage
                    );


                await runDetection(
                    imageBlob
                );
            }
        );


        /* =====================================================
           UPLOAD IMAGE
           ===================================================== */

        imageUpload.addEventListener(
            "change",
            async event => {

                const file =
                    event.target.files[0];


                if (!file) {
                    return;
                }


                if (
                    !file.type.startsWith(
                        "image/"
                    )
                ) {

                    alert(
                        "Please select a valid image."
                    );

                    return;
                }


                capturedImage =
                    await fileToDataURL(
                        file
                    );


                previewImage.src =
                    capturedImage;


                previewImage.style.display =
                    "block";


                video.style.display =
                    "none";


                cameraPlaceholder.style.display =
                    "none";


                statusText.textContent =
                    "Image selected";


                /* Bring the image / result panel into view */
                scrollToCameraPanel();


                /*
                 * Send the ORIGINAL FILE to FastAPI.
                 */

                await runDetection(
                    file
                );
            }
        );


        /* =====================================================
           RUN DETECTION
           ===================================================== */

        async function runDetection(
            imageBlob
        ) {

            try {

                showDetectionLoading();


                statusText.textContent =
                    "Analysing machine...";


                const result =
                    await detectImage(
                        imageBlob
                    );


                if (!result) {
                    return;
                }


                statusText.textContent =
                    "Detection complete";


            } catch (error) {

                console.error(
                    "Detection error:",
                    error
                );


                statusText.textContent =
                    "Detection failed";


                alert(
                    "Unable to detect components.\n\n" +
                    error.message
                );


            } finally {

                hideDetectionLoading();
            }
        }


        /* =====================================================
           SEND IMAGE TO FASTAPI
           ===================================================== */

        async function detectImage(
            imageBlob
        ) {

            const formData =
                new FormData();


            formData.append(
                "file",
                imageBlob,
                "machine-image.jpg"
            );


            const response =
                await fetch(
                    (window.MACHINE_BASE || "") + "/api/detect",
                    {
                        method:
                            "POST",

                        body:
                            formData
                    }
                );


            const text =
                await response.text();


            let data;


            try {

                data =
                    JSON.parse(text);

            } catch {

                data = {
                    detail: text
                };
            }


            if (!response.ok) {

                throw new Error(
                    data.detail ||
                    "Detection request failed."
                );
            }


            console.log(
                "MachineLens Detection:",
                data
            );


            await displayDetectionResult(
                data
            );


            return data;
        }


        /* =====================================================
           EXTRACT DETECTIONS
           ===================================================== */

        function extractDetections(
            data
        ) {

            let detections =
                data.detections ||
                data.predictions ||
                data.results ||
                [];


            if (
                !Array.isArray(
                    detections
                ) &&
                data.result
            ) {

                detections =
                    data.result.detections ||
                    data.result.predictions ||
                    data.result.results ||
                    [];
            }


            if (
                !Array.isArray(
                    detections
                )
            ) {

                detections = [];
            }


            return detections;
        }


        /* =====================================================
           DISPLAY DETECTION RESULT
           ===================================================== */

        async function displayDetectionResult(
            data
        ) {

            const detections =
                extractDetections(
                    data
                );


            console.log(
                "Detected components:",
                detections
            );


            /*
             * Real-time mode uses the video directly.
             */

            if (
                currentMode ===
                "realtime" &&
                window.MachineLensCamera &&
                window.MachineLensCamera.isRunning()
            ) {

                drawRealtimeDetections(
                    detections
                );

                updateComponentPanel(
                    detections
                );

                return;
            }


            /*
             * Capture / upload mode
             */

            await waitForPreviewImage();


            clearCanvas();


            updateComponentPanel(
                detections
            );


            drawImageDetections(
                detections
            );


            if (
                detections.length === 0
            ) {

                statusText.textContent =
                    "No components detected";
            }
        }


        /* =====================================================
           COMPONENT PANEL
           ===================================================== */

        function updateComponentPanel(
            detections
        ) {

            /*
            * =========================================================
            * REAL-TIME MODE
            * =========================================================
            *
            * Real-time detection is cumulative.
            *
            * Once a component has been detected during the current
            * real-time session, it remains in the component list.
            *
            * A component disappearing from a later camera frame
            * DOES NOT remove it.
            */

            if (currentMode === "realtime") {

                /*
                * Add every newly detected component to the
                * persistent real-time collection.
                */
                detections.forEach(
                    detection => {

                        const name =
                            detection.name ||
                            detection.class_name ||
                            detection.class ||
                            detection.label ||
                            "Unknown Component";

                        const confidence =
                            Number(
                                detection.confidence ??
                                detection.score ??
                                0
                            );

                        const componentKey =
                            name
                                .toLowerCase()
                                .trim()
                                .replace(/_/g, " ");

                        /*
                        * Only add the component if it has not
                        * already been detected in this session.
                        */
                        if (
                            !realtimeDetectedComponents.has(
                                componentKey
                            )
                        ) {

                            realtimeDetectedComponents.set(
                                componentKey,
                                {
                                    name:
                                        name,

                                    description:
                                        getComponentDescription(
                                            name
                                        ),

                                    confidence:
                                        confidence
                                }
                            );
                        }
                    }
                );


                /*
                * If this frame contains no detections,
                * simply keep the existing list.
                */
                if (
                    detections.length === 0
                ) {

                    return;
                }


                /*
                * Add only the newly discovered components
                * to the visible component panel.
                */
                realtimeDetectedComponents.forEach(
                    component => {

                        if (
                            !detectedComponents.has(
                                component.name
                                    .toLowerCase()
                                    .trim()
                                    .replace(/_/g, " ")
                            )
                        ) {

                            addComponent(
                                component.name,
                                component.description,
                                component.confidence
                            );
                        }
                    }
                );

                return;
            }


            /*
            * =========================================================
            * CAPTURE / UPLOAD MODE
            * =========================================================
            *
            * These modes are NOT cumulative.
            *
            * Every new image replaces the previous result.
            */

            clearComponents();


            if (
                detections.length === 0
            ) {

                componentEmpty.style.display =
                    "flex";

                componentCount.textContent =
                    "0";

                return;
            }


            detections.forEach(
                detection => {

                    const name =
                        detection.name ||
                        detection.class_name ||
                        detection.class ||
                        detection.label ||
                        "Unknown Component";

                    const confidence =
                        Number(
                            detection.confidence ??
                            detection.score ??
                            0
                        );

                    const description =
                        getComponentDescription(
                            name
                        );

                    addComponent(
                        name,
                        description,
                        confidence
                    );
                }
            );
        }

        /* =====================================================
           DRAW IMAGE DETECTIONS
           ===================================================== */

        function drawImageDetections(
            detections
        ) {

            if (
                !canvas ||
                !previewImage ||
                !previewImage.naturalWidth ||
                !previewImage.naturalHeight
            ) {
                return;
            }


            canvas.width =
                previewImage.naturalWidth;


            canvas.height =
                previewImage.naturalHeight;


            const ctx =
                canvas.getContext(
                    "2d"
                );


            ctx.clearRect(
                0,
                0,
                canvas.width,
                canvas.height
            );


            detections.forEach(
                detection => {

                    const name =
                        detection.name ||
                        detection.class_name ||
                        detection.class ||
                        detection.label ||
                        "Component";


                    const confidence =
                        Number(
                            detection.confidence ??
                            detection.score ??
                            0
                        );


                    const box =
                        getDetectionBox(
                            detection
                        );


                    if (!box) {
                        return;
                    }


                    drawBox(
                        ctx,
                        box,
                        name,
                        confidence
                    );
                }
            );
        }


        /* =====================================================
           DRAW REAL-TIME DETECTIONS
           ===================================================== */

        function drawRealtimeDetections(
            detections,
            frameSize
        ) {

            if (
                !video ||
                !video.videoWidth ||
                !video.videoHeight
            ) {
                return;
            }


            /* Canvas must match the CROPPED frame that was sent to the server */

            canvas.width =
                (frameSize && frameSize.width) || video.videoWidth;


            canvas.height =
                (frameSize && frameSize.height) || video.videoHeight;


            const ctx =
                canvas.getContext(
                    "2d"
                );


            ctx.clearRect(
                0,
                0,
                canvas.width,
                canvas.height
            );


            detections.forEach(
                detection => {

                    const name =
                        detection.name ||
                        detection.class_name ||
                        detection.class ||
                        detection.label ||
                        "Component";


                    const confidence =
                        Number(
                            detection.confidence ??
                            detection.score ??
                            0
                        );


                    const box =
                        getDetectionBox(
                            detection
                        );


                    if (!box) {
                        return;
                    }


                    drawBox(
                        ctx,
                        box,
                        name,
                        confidence
                    );
                }
            );
        }


        /* =====================================================
           DRAW ONE BOX
           ===================================================== */

/* =====================================================
   DRAW ONE BOX
   ===================================================== */

function drawBox(
    ctx,
    box,
    name,
    confidence
) {
    let x1 =
        Number(box.x1);

    let y1 =
        Number(box.y1);

    let x2 =
        Number(box.x2);

    let y2 =
        Number(box.y2);


    /*
     * =====================================================
     * NORMALIZED COORDINATES
     * =====================================================
     *
     * If the backend sends coordinates between 0 and 1,
     * convert them to the actual canvas resolution.
     */

    if (
        x1 >= 0 &&
        y1 >= 0 &&
        x2 <= 1 &&
        y2 <= 1
    ) {
        x1 *= canvas.width;
        x2 *= canvas.width;

        y1 *= canvas.height;
        y2 *= canvas.height;
    }


    /*
     * =====================================================
     * KEEP BOX INSIDE IMAGE
     * =====================================================
     */

    x1 =
        Math.max(
            0,
            Math.min(
                x1,
                canvas.width
            )
        );

    y1 =
        Math.max(
            0,
            Math.min(
                y1,
                canvas.height
            )
        );

    x2 =
        Math.max(
            0,
            Math.min(
                x2,
                canvas.width
            )
        );

    y2 =
        Math.max(
            0,
            Math.min(
                y2,
                canvas.height
            )
        );


    if (
        x2 <= x1 ||
        y2 <= y1
    ) {
        return;
    }


    /*
     * =====================================================
     * RESPONSIVE SCALE
     * =====================================================
     */

    const canvasRect =
        canvas.getBoundingClientRect();

    const displayWidth =
        canvasRect.width || canvas.width;

    const scale =
        displayWidth / canvas.width;


    /*
     * =====================================================
     * DETECTION BOX
     * =====================================================
     */

    ctx.strokeStyle =
        "#c24a1b";

    ctx.lineWidth =
        Math.max(
            2,
            Math.min(
                8,
                2 / scale
            )
        );

    ctx.strokeRect(
        x1,
        y1,
        x2 - x1,
        y2 - y1
    );


    /*
     * =====================================================
     * COMPONENT NAME
     * =====================================================
     */

    const percentage =
        Math.round(
            confidence * 100
        );


    /*
     * Convert model names such as:
     *
     * Compound_Rest → Compound Rest
     * Feed_Rod      → Feed Rod
     * Lead_Screw    → Lead Screw
     */

    const displayName =
        String(name)
            .replace(/_/g, " ");


    const label =
        `${displayName} ${percentage}%`;


    /*
     * =====================================================
     * MOBILE-FIRST LABEL SIZE
     * =====================================================
     *
     * The canvas can have a very large internal resolution
     * while being displayed much smaller on a phone.
     *
     * Therefore the font must be increased internally so
     * that it remains readable after the canvas is scaled.
     */

    const isMobile =
        displayWidth <= 700;


    const targetVisualFontSize =
        isMobile
            ? 6
            : 20;


    const fontSize =
        Math.max(
            5,
            Math.min(
                140,
                targetVisualFontSize / scale
            )
        );


    ctx.font =
        `600 ${fontSize}px Arial`;


    /*
     * =====================================================
     * LABEL SIZE
     * =====================================================
     */

    const textWidth =
        ctx.measureText(
            label
        ).width;


    const paddingX =
    Math.max(
        4,
        (isMobile ? 5 : 10) / scale
    );

    const paddingY =
        Math.max(
            2,
            (isMobile ? 2 : 5) / scale
        );

    const labelHeight =
        fontSize +
        (paddingY * 2);


    const labelWidth =
        textWidth +
        (paddingX * 2);


    /*
     * =====================================================
     * KEEP LABEL INSIDE IMAGE
     * =====================================================
     */

    const labelX =
        Math.max(
            0,
            Math.min(
                x1,
                canvas.width - labelWidth
            )
        );


    /*
     * Put label above the detection box.
     * If there is not enough room, place it
     * inside the top of the box.
     */

    let labelY =
        y1 - labelHeight;


    if (labelY < 0) {
        labelY = y1;
    }


    /*
     * =====================================================
     * LABEL BACKGROUND
     * =====================================================
     */

    ctx.fillStyle =
        "#c24a1b";

    ctx.fillRect(
        labelX,
        labelY,
        labelWidth,
        labelHeight
    );


    /*
     * =====================================================
     * LABEL TEXT
     * =====================================================
     */

    ctx.fillStyle =
        "#FFFFFF";

    ctx.fillText(
        label,
        labelX + paddingX,
        labelY +
        labelHeight -
        paddingY
    );
}


        /* =====================================================
           GET DETECTION BOX
           ===================================================== */

        function getDetectionBox(
            detection
        ) {

            /*
             * Format:
             * x1 y1 x2 y2
             */

            if (
                detection.x1 !== undefined &&
                detection.y1 !== undefined &&
                detection.x2 !== undefined &&
                detection.y2 !== undefined
            ) {

                return {

                    x1:
                        Number(
                            detection.x1
                        ),

                    y1:
                        Number(
                            detection.y1
                        ),

                    x2:
                        Number(
                            detection.x2
                        ),

                    y2:
                        Number(
                            detection.y2
                        )
                };
            }


            /*
             * Format:
             * bbox: [x1,y1,x2,y2]
             */

            if (
                Array.isArray(
                    detection.bbox
                ) &&
                detection.bbox.length >= 4
            ) {

                return {

                    x1:
                        Number(
                            detection.bbox[0]
                        ),

                    y1:
                        Number(
                            detection.bbox[1]
                        ),

                    x2:
                        Number(
                            detection.bbox[2]
                        ),

                    y2:
                        Number(
                            detection.bbox[3]
                        )
                };
            }


            /*
             * Format:
             * box: [x1,y1,x2,y2]
             */

            if (
                Array.isArray(
                    detection.box
                ) &&
                detection.box.length >= 4
            ) {

                return {

                    x1:
                        Number(
                            detection.box[0]
                        ),

                    y1:
                        Number(
                            detection.box[1]
                        ),

                    x2:
                        Number(
                            detection.box[2]
                        ),

                    y2:
                        Number(
                            detection.box[3]
                        )
                };
            }


            /*
             * Format:
             * x, y, width, height
             */

            if (
                detection.x !== undefined &&
                detection.y !== undefined &&
                detection.width !== undefined &&
                detection.height !== undefined
            ) {

                return {

                    x1:
                        Number(
                            detection.x
                        ),

                    y1:
                        Number(
                            detection.y
                        ),

                    x2:
                        Number(
                            detection.x
                        ) +
                        Number(
                            detection.width
                        ),

                    y2:
                        Number(
                            detection.y
                        ) +
                        Number(
                            detection.height
                        )
                };
            }


            return null;
        }


        /* =====================================================
           WAIT FOR IMAGE
           ===================================================== */

        function waitForPreviewImage() {

            return new Promise(
                resolve => {

                    if (
                        previewImage.complete &&
                        previewImage.naturalWidth > 0
                    ) {

                        resolve();
                        return;
                    }


                    previewImage.onload =
                        () => {
                            resolve();
                        };


                    previewImage.onerror =
                        () => {
                            resolve();
                        };
                }
            );
        }


        /* =====================================================
           REAL-TIME DETECTION
           ===================================================== */

        function startRealtimeDetection() {

            stopRealtimeDetection();


            realtimeTimer =
                setInterval(
                    async () => {

                        if (
                            realtimeBusy
                        ) {
                            return;
                        }


                        if (
                            !window.MachineLensCamera ||
                            !window.MachineLensCamera.isRunning()
                        ) {
                            return;
                        }


                        if (
                            !video.videoWidth ||
                            !video.videoHeight
                        ) {
                            return;
                        }


                        realtimeBusy =
                            true;


                        try {

                            const imageData =
                                window.MachineLensCamera.capture(
                                    video
                                );


                            if (!imageData) {
                                return;
                            }


                            const frameSize =
                                window.MachineLensCamera.getLastCaptureSize();


                            const blob =
                                dataURLToBlob(
                                    imageData
                                );


                            const formData =
                                new FormData();


                            formData.append(
                                "file",
                                blob,
                                "realtime.jpg"
                            );


                            const response =
                                await fetch(
                                    (window.MACHINE_BASE || "") + "/api/detect",
                                    {
                                        method:
                                            "POST",

                                        body:
                                            formData
                                    }
                                );


                            if (!response.ok) {
                                return;
                            }


                            const data =
                                await response.json();


                            const detections =
                                extractDetections(
                                    data
                                );


                            updateComponentPanel(
                                detections
                            );


                            drawRealtimeDetections(
                                detections,
                                frameSize
                            );


                            statusText.textContent =
                                "Real-time detection active";


                        } catch (error) {

                            console.error(
                                "Real-time detection error:",
                                error
                            );

                        } finally {

                            realtimeBusy =
                                false;
                        }

                    },
                    REALTIME_INTERVAL
                );
        }


        /* =====================================================
           STOP REAL-TIME DETECTION
           ===================================================== */

        function stopRealtimeDetection() {

            if (
                realtimeTimer
            ) {

                clearInterval(
                    realtimeTimer
                );

                realtimeTimer =
                    null;
            }


            realtimeBusy =
                false;
        }


        /* =====================================================
           COMPONENT LIST
           ===================================================== */

        function clearComponents() {

            detectedComponents.clear();

            realtimeDetectedComponents.clear();

            componentList.innerHTML =
                "";

            componentList.appendChild(
                componentEmpty
        );

        componentEmpty.style.display =
            "flex";

        componentCount.textContent =
            "0";
    }


        function addComponent(
            name,
            description,
            confidence
        ) {

            const componentKey =
                name
                    .toLowerCase()
                    .trim();


            /*
             * Prevent duplicate names.
             */

            if (
                detectedComponents.has(
                    componentKey
                )
            ) {
                return;
            }


            detectedComponents.add(
                componentKey
            );


            componentEmpty.style.display =
                "none";


            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "component-card";


            card.innerHTML = `

                <span
                    class="component-marker">
                </span>

                <span
                    class="component-name">
                    ${escapeHTML(name)}
                </span>

                <span
                    class="component-confidence">
                    ${Math.round(
                        confidence * 100
                    )}%
                </span>

                <button
                    class="component-menu"
                    type="button"
                    aria-label="View details"
                    title="View details"
                >
                    ⋮
                </button>

            `;


            const menu =
                card.querySelector(
                    ".component-menu"
                );


            menu.addEventListener(
                "click",
                event => {

                    event.stopPropagation();


                    openComponentDetails(
                        name,
                        description
                    );
                }
            );


            componentList.appendChild(
                card
            );


            componentCount.textContent =
                detectedComponents.size;
        }


        /* =====================================================
           COMPONENT DETAILS
           ===================================================== */

        function openComponentDetails(
            name,
            description
        ) {

            detailTitle.textContent =
                name;


            detailDescription.textContent =
                description;


            detailModal.classList.add(
                "active"
            );


            detailModal.setAttribute(
                "aria-hidden",
                "false"
            );
        }


        function closeComponentDetails() {

            detailModal.classList.remove(
                "active"
            );


            detailModal.setAttribute(
                "aria-hidden",
                "true"
            );
        }


        modalClose.addEventListener(
            "click",
            closeComponentDetails
        );


        modalBackdrop.addEventListener(
            "click",
            closeComponentDetails
        );


        modalDone.addEventListener(
            "click",
            closeComponentDetails
        );


      /* =====================================================
   COMPONENT INFORMATION
   ===================================================== */

function getComponentDescription(name) {

    // Component information comes from config/machine_config.py.
    // This keeps the UI code identical for every machine.
    const components = (window.MACHINE_CONFIG && window.MACHINE_CONFIG.components) || {};

    const key = name
        .toLowerCase()
        .trim()
        .replace(/_/g, " ");

    return (
        components[key] ||
        "Information about this component is not available yet."
    );
}

        /* =====================================================
           CLEAR WORKSPACE
           ===================================================== */

        clearImageBtn.addEventListener(
            "click",
            clearWorkspace
        );


        /* Make the preview box match the captured image's shape */
        previewImage.addEventListener("load", () => {
            if (previewImage.naturalWidth && previewImage.naturalHeight) {
                document.getElementById("cameraArea").style.aspectRatio =
                    previewImage.naturalWidth + " / " + previewImage.naturalHeight;
            }
        });

        function clearWorkspace() {

            document.getElementById("cameraArea").style.aspectRatio = "";

            stopRealtimeDetection();

            stopMachineLensCamera();


            capturedImage =
                null;


            previewImage.src =
                "";


            previewImage.style.display =
                "none";


            video.style.display =
                "none";


            clearCanvas();


            clearComponents();


            processingOverlay.classList.remove(
                "active"
            );


            cameraPlaceholder.style.display =
                "flex";


            statusText.textContent =
                "Ready";


            if (imageUpload) {

                imageUpload.value =
                    "";
            }


            if (
                currentMode ===
                "upload"
            ) {

                cameraPlaceholder.innerHTML = `

                    <div class="camera-placeholder-icon">
                        ↑
                    </div>

                    <h3>
                        Select Machine Image
                    </h3>

                    <p>
                        Choose an image of the machine to begin component detection.
                    </p>

                `;
            }

            else {

                cameraPlaceholder.innerHTML = `

                    <div class="camera-placeholder-icon">
                        ⌾
                    </div>

                    <h3>
                        Camera Ready
                    </h3>

                    <p>
                        Start the camera to capture
                        a machine image.
                    </p>

                `;
            }
        }


        /* =====================================================
           CLEAR CANVAS
           ===================================================== */

        function clearCanvas() {

            if (!canvas) {
                return;
            }


            const ctx =
                canvas.getContext(
                    "2d"
                );


            ctx.clearRect(
                0,
                0,
                canvas.width,
                canvas.height
            );
        }


        /* =====================================================
           LOADING
           ===================================================== */

        function showDetectionLoading() {

            if (
                processingOverlay
            ) {

                processingOverlay.classList.add(
                    "active"
                );
            }
        }


        function hideDetectionLoading() {

            if (
                processingOverlay
            ) {

                processingOverlay.classList.remove(
                    "active"
                );
            }
        }


        /* =====================================================
           STOP MACHINE CAMERA
           ===================================================== */

        function stopMachineLensCamera() {

            stopRealtimeDetection();


            if (
                window.MachineLensCamera
            ) {

                window.MachineLensCamera.stop();
            }
        }


        /* =====================================================
           DATA URL → BLOB
           ===================================================== */

        function dataURLToBlob(
            dataURL
        ) {

            const parts =
                dataURL.split(",");


            const mime =
                parts[0]
                    .match(
                        /:(.*?);/
                    )[1];


            const binary =
                atob(
                    parts[1]
                );


            const array =
                new Uint8Array(
                    binary.length
                );


            for (
                let i = 0;
                i < binary.length;
                i++
            ) {

                array[i] =
                    binary.charCodeAt(
                        i
                    );
            }


            return new Blob(
                [array],
                {
                    type: mime
                }
            );
        }


        /* =====================================================
           FILE → DATA URL
           ===================================================== */

        function fileToDataURL(
            file
        ) {

            return new Promise(
                (
                    resolve,
                    reject
                ) => {

                    const reader =
                        new FileReader();


                    reader.onload =
                        () => {

                            resolve(
                                reader.result
                            );
                        };


                    reader.onerror =
                        reject;


                    reader.readAsDataURL(
                        file
                    );
                }
            );
        }


        /* =====================================================
           SECURITY
           ===================================================== */

        function escapeHTML(
            value
        ) {

            return String(value)
                .replace(
                    /[&<>"']/g,
                    character => ({

                        "&":
                            "&amp;",

                        "<":
                            "&lt;",

                        ">":
                            "&gt;",

                        '"':
                            "&quot;",

                        "'":
                            "&#039;"

                    }[character])
                );
        }


        /* =====================================================
           ESC KEY
           ===================================================== */

        document.addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "Escape" &&
                    detailModal.classList.contains(
                        "active"
                    )
                ) {

                    closeComponentDetails();
                }
            }
        );


        /* =====================================================
           INITIAL STATE
           ===================================================== */

        clearComponents();

    }
);