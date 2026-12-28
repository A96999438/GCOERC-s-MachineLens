"""Model load time, inference time and memory.  Run:  python -m tools.benchmark"""
import time
from pathlib import Path

from app.core.model_manager import model_manager

ROOT = Path(__file__).resolve().parents[1]


def memory_mb():
    try:  # Linux only
        for line in open("/proc/self/status"):
            if line.startswith("VmRSS"):
                return f"{int(line.split()[1]) / 1024:.0f} MB"
    except OSError:
        pass
    return "n/a"


def main():
    import cv2
    print("Memory before PyTorch:", memory_mb())
    for path in sorted(ROOT.glob("app/machines/*/model/*.pt")):
        if path.name == "lathe_v1_best.pt":
            continue
        slug = path.parts[-3].replace("_", "-")
        image = cv2.imread(str(ROOT / f"app/home/frontend/static/images/{slug}.jpg"))
        start = time.perf_counter()
        model_manager.predict(path, image, 0.4, {})
        first = time.perf_counter() - start
        start = time.perf_counter()
        for _ in range(3):
            model_manager.predict(path, image, 0.4, {})
        warm = (time.perf_counter() - start) / 3
        print(f"{slug:20s} first {first:5.2f}s   warm {warm * 1000:4.0f} ms   memory {memory_mb()}")


if __name__ == "__main__":
    main()
