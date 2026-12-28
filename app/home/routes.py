"""Main homepage."""
from pathlib import Path

from fastapi import APIRouter
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

FRONTEND_DIR = Path(__file__).resolve().parent / "frontend"
router = APIRouter()


@router.get("/")
def homepage():
    return FileResponse(FRONTEND_DIR / "index.html")


@router.get("/machines.json")
def machine_list():
    return FileResponse(FRONTEND_DIR / "machines.json", headers={"Cache-Control": "no-store"})


static_files = StaticFiles(directory=FRONTEND_DIR / "static")
