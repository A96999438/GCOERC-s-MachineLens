"""Common configuration. Values come from environment variables or the root .env file."""
import os
from pathlib import Path

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parents[2]
load_dotenv(ROOT_DIR / ".env")

MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "10"))
MODEL_CACHE_SIZE = max(1, int(os.getenv("MODEL_CACHE_SIZE", "7")))
MAX_CONCURRENT_INFERENCE = max(1, int(os.getenv("MAX_CONCURRENT_INFERENCE", "1")))
TORCH_THREADS = int(os.getenv("TORCH_THREADS", "0"))  # 0 = PyTorch default
ENABLE_API_DOCS = os.getenv("ENABLE_API_DOCS", "false").lower() == "true"
