"""Shared image validation and detection. Uploads are never saved by the app."""
import base64
import io
import logging
import warnings
from pathlib import Path

from fastapi import HTTPException, UploadFile

from app.core import settings
from app.core.model_manager import model_manager

log = logging.getLogger("machinelens.detection")

ALLOWED_FORMATS = {"JPEG", "MPO", "PNG", "WEBP", "BMP", "TIFF"}
MAX_PIXELS = 40_000_000


def read_image(file: UploadFile):
    import cv2
    import numpy as np
    from PIL import Image

    limit = settings.MAX_UPLOAD_MB * 1024 * 1024
    data = file.file.read(limit + 1)
    if not data:
        raise HTTPException(400, "No image received.")
    if len(data) > limit:
        raise HTTPException(413, f"Image is larger than {settings.MAX_UPLOAD_MB} MB.")

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(data)) as probe:
                image_format, width, height = probe.format, *probe.size
    except Exception:
        raise HTTPException(400, "Invalid image received.")

    if image_format not in ALLOWED_FORMATS:
        raise HTTPException(415, "Unsupported image type. Use JPG, PNG, WEBP or BMP.")
    if width * height > MAX_PIXELS:
        raise HTTPException(413, "Image dimensions are too large.")

    image = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise HTTPException(400, "Invalid image received.")
    return image


def run_detection(model_path: Path, image, confidence: float, name_fixes: dict) -> dict:
    """Return the same response shape the machine frontends already use."""
    import cv2

    names, result = model_manager.predict(model_path, image, confidence, name_fixes)

    detections = []
    if result.boxes is not None:
        for box in result.boxes:
            detections.append({
                "name": names[int(box.cls[0])],
                "confidence": round(float(box.conf[0]), 3),
                "box": [int(v) for v in box.xyxy[0].tolist()],
            })

    ok, encoded = cv2.imencode(".jpg", result.plot())
    if not ok:
        raise ValueError("Could not encode detection image.")

    return {
        "success": True,
        "detections": detections,
        "image": "data:image/jpeg;base64," + base64.b64encode(encoded.tobytes()).decode("ascii"),
    }
