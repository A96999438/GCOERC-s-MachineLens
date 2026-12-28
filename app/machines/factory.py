"""Builds one machine website. Each machine module calls this with its own folder."""
import logging
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.core import settings
from app.core.detection import read_image, run_detection

log = logging.getLogger("machinelens.machines")


def create_machine_app(
    module_dir: Path,
    *,
    name: str,
    health_name: str,
    model_file: str,
    confidence: float,
    name_fixes: dict,
    template_context: dict,
):
    """Return (app, templates). The module adds its specification routes itself."""
    frontend = module_dir / "frontend"
    model_path = module_dir / "model" / model_file

    app = FastAPI(
        title=f"MachineLens - {name}",
        docs_url="/docs" if settings.ENABLE_API_DOCS else None,
        redoc_url=None,
        openapi_url="/openapi.json" if settings.ENABLE_API_DOCS else None,
    )
    app.mount("/static", StaticFiles(directory=frontend / "static"), name="static")
    app.mount("/documents", StaticFiles(directory=module_dir / "documents"), name="documents")

    # "root" is the URL prefix of this machine, e.g. /machines/lathe
    templates = Jinja2Templates(
        directory=frontend / "templates",
        context_processors=[lambda request: {"root": request.scope.get("root_path", "")}],
    )
    templates.env.globals.update(template_context)

    def page(request: Request, template: str):
        return templates.TemplateResponse(request=request, name=template)

    @app.get("/", response_class=HTMLResponse)
    def home(request: Request):
        return page(request, "index.html")

    @app.get("/machine-lens", response_class=HTMLResponse)
    def machine_lens(request: Request):
        return page(request, "machine-lens.html")

    @app.get("/maintenance", response_class=HTMLResponse)
    def maintenance(request: Request):
        return page(request, "maintenance.html")

    @app.get("/safety", response_class=HTMLResponse)
    def safety(request: Request):
        return page(request, "safety.html")

    @app.get("/api/health")
    def health():
        return {"status": "online", "project": "GCOERC's MachineLens", "machine": health_name}

    # A normal "def" route runs in a worker thread, so inference never blocks
    # the other pages or the assistant.
    @app.post("/api/detect")
    def detect(file: UploadFile = File(...)):
        try:
            image = read_image(file)
            return run_detection(model_path, image, confidence, name_fixes)
        except HTTPException:
            raise
        except Exception:
            log.exception("Detection failed for %s", name)
            raise HTTPException(500, "Detection failed. Please try again.")

    return app, templates
