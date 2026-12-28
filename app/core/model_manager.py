"""
Central YOLO model manager shared by the seven machine modules.

* Nothing is loaded at start-up; a model loads on its first detection request.
* Each model file is loaded at most once and kept in a small LRU cache.
* Ultralytics models are not thread safe, so every model has its own lock and a
  global semaphore limits how many inferences run at the same time.
* Inference always runs on the CPU.
"""
import logging
import os
import threading
import time
from collections import OrderedDict
from pathlib import Path

from app.core import settings

os.environ.setdefault("YOLO_AUTOINSTALL", "false")  # never pip-install at runtime

log = logging.getLogger("machinelens.models")


class ModelManager:
    def __init__(self, cache_size: int, max_concurrent: int):
        self.cache_size = cache_size
        self._cache: "OrderedDict[str, tuple]" = OrderedDict()
        self._cache_lock = threading.Lock()
        self._slots = threading.BoundedSemaphore(max_concurrent)

    def _get(self, path: Path, name_fixes: dict):
        key = str(path.resolve())
        # Loading happens under the cache lock, so duplicates are impossible.
        with self._cache_lock:
            if key in self._cache:
                self._cache.move_to_end(key)
                return self._cache[key]

            if not path.is_file():
                raise FileNotFoundError(f"YOLO model not found: {path.name}")

            import torch                      # imported lazily: fast start-up
            from ultralytics import YOLO

            if settings.TORCH_THREADS > 0:
                torch.set_num_threads(settings.TORCH_THREADS)

            started = time.perf_counter()
            model = YOLO(str(path))
            # Fix class-name typos from training without retraining the model.
            for class_id, class_name in list(model.names.items()):
                if class_name in name_fixes:
                    model.names[class_id] = name_fixes[class_name]
            log.info("Loaded %s in %.2fs", path, time.perf_counter() - started)

            entry = (model, threading.Lock())
            self._cache[key] = entry
            while len(self._cache) > self.cache_size:
                self._cache.popitem(last=False)
            return entry

    def predict(self, path: Path, image, confidence: float, name_fixes: dict):
        with self._slots:
            model, lock = self._get(path, name_fixes)
            with lock:
                result = model.predict(
                    source=image, conf=confidence, device="cpu", verbose=False
                )[0]
                return model.names, result

    def loaded_count(self) -> int:
        return len(self._cache)


model_manager = ModelManager(settings.MODEL_CACHE_SIZE, settings.MAX_CONCURRENT_INFERENCE)
