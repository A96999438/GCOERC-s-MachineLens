"""Assistant (RAG) settings."""
import os
from pathlib import Path

from app.core import settings  # noqa: F401  (loads the root .env)

# Gemini configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "gemini-embedding-001")

# RAG configuration
CHUNK_SIZE = int(os.getenv("CHUNK_SIZE", "1000"))
CHUNK_OVERLAP = int(os.getenv("CHUNK_OVERLAP", "200"))
TOP_K = int(os.getenv("TOP_K", "6"))
# Cosine similarity (FAISS IndexFlatIP on normalised vectors): higher is better.
# This is only a coarse pre-filter; Gemini also judges whether passages answer.
RAG_MIN_SIMILARITY = float(os.getenv("RAG_MIN_SIMILARITY", "0.50"))

# Paths
DATA_DIR = Path(__file__).resolve().parent / "data"
DOCUMENTS_DIR = DATA_DIR / "documents"
VECTOR_DB_DIR = DATA_DIR / "vector_db"
FAISS_INDEX_PATH = VECTOR_DB_DIR / "machine_index.faiss"
METADATA_PATH = VECTOR_DB_DIR / "metadata.json"

# Gemini embedding dimension
EMBEDDING_DIMENSION = 768

# Seven documented machine categories
DOCUMENTED_MACHINES = {
    "lathe": "Lathe Machine",
    "vertical_milling": "Vertical Milling Machine",
    "radial_drilling": "Radial Drilling Machine",
    "surface_grinder": "Surface Grinder",
    "power_saw_14": "Power Hack Saw Machine",
    "automatic_drilling": "Automatic Drilling Machine",
    "shaper": "Shaper Machine"
}

# Three machines without college documentation
GENERAL_KNOWLEDGE_MACHINES = {
    "bench_grinder": "Bench Grinder",
    "power_saw_12": "Power Saw 12",
    "manual_drilling": "Manual Drilling Machine"
}

if CHUNK_OVERLAP >= CHUNK_SIZE:
    raise ValueError("CHUNK_OVERLAP must be smaller than CHUNK_SIZE.")
