"""GCOERC MachineLens: the whole platform as one FastAPI application on one port."""
import importlib
import logging

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles

from app.core import settings
from app.assistant import routes as assistant
from app.home import routes as home
from app.machines import MACHINE_MODULES

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")


def register(app: FastAPI) -> FastAPI:
    """Attach every module to an app (also used by the optional Hugging Face wrapper)."""

    @app.middleware("http")
    async def limit_upload_size(request: Request, call_next):
        length = request.headers.get("content-length", "")
        limit = (settings.MAX_UPLOAD_MB + 1) * 1024 * 1024
        if request.method == "POST" and length.isdigit() and int(length) > limit:
            return JSONResponse({"detail": "Upload is too large."}, status_code=413)
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        return response

    app.include_router(home.router)
    app.mount("/static", home.static_files, name="home-static")

    app.include_router(assistant.router)

    @app.get("/assistant", include_in_schema=False)
    def assistant_slash():
        return RedirectResponse("assistant/")

    app.mount("/assistant", StaticFiles(directory=assistant.FRONTEND_DIR, html=False), name="assistant")

    for slug, package in MACHINE_MODULES.items():
        module = importlib.import_module(f"app.machines.{package}.module")
        app.mount(f"/machines/{slug}", module.app, name=slug)

    return app


app = register(FastAPI(
    title="GCOERC MachineLens",
    version="2.0.0",
    docs_url="/docs" if settings.ENABLE_API_DOCS else None,
    redoc_url=None,
    openapi_url="/openapi.json" if settings.ENABLE_API_DOCS else None,
))
