"""Lathe website. Edit config.py, frontend/ and documents/ here."""
from pathlib import Path

from fastapi import HTTPException, Request
from fastapi.responses import HTMLResponse

from app.machines.factory import create_machine_app

from . import config

app, templates = create_machine_app(
    Path(__file__).resolve().parent,
    name=config.MACHINE_NAME,
    health_name=config.MACHINE_NAME.upper(),
    model_file=config.MODEL_FILE,
    confidence=0.40,
    name_fixes={"Lead_Srew": "Lead_Screw"},
    template_context={
        "machine_name": config.MACHINE_NAME,
        "machine_id": config.MACHINE_NAME.upper(),
        "machine_category": config.MACHINE_CATEGORY,
        "hero_image": config.HERO_IMAGE,
        "maintenance_pdf": config.MAINTENANCE_PDF,
        "safety_pdf": config.SAFETY_PDF,
    },
)


@app.get("/specifications", response_class=HTMLResponse)
def specifications(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="specifications.html",
        context={"documents": config.get_specification_documents()},
    )


@app.get("/specifications/{doc_id}", response_class=HTMLResponse)
def specification_detail(request: Request, doc_id: str):
    document = config.get_specification_document(doc_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Specification not found.")
    return templates.TemplateResponse(
        request=request,
        name="specification-viewer.html",
        context={"document": document},
    )
