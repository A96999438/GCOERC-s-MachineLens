"""This machine's website. Edit machine_config.py, frontend/ and documents/ here."""
from pathlib import Path

from fastapi import Request
from fastapi.responses import HTMLResponse

from app.machines.factory import create_machine_app

from .machine_config import MACHINE

app, templates = create_machine_app(
    Path(__file__).resolve().parent,
    name=MACHINE["name"],
    health_name=MACHINE["id"],
    model_file=MACHINE["model_file"],
    confidence=MACHINE.get("confidence", 0.40),
    name_fixes=MACHINE.get("name_fixes", {}),
    template_context={
        "machine": MACHINE,
        "machine_name": MACHINE["name"],
        "machine_id": MACHINE["id"],
    },
)


@app.get("/specifications", response_class=HTMLResponse)
def specifications(request: Request):
    return templates.TemplateResponse(request=request, name="specifications.html")
