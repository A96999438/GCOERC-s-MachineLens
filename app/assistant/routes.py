"""Assistant web routes: page, /api/chat and health."""
import logging
from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from app.assistant.services.gemini import GeminiError
from app.assistant.services.rag_engine import answer_question

FRONTEND_DIR = Path(__file__).resolve().parent / "frontend"
router = APIRouter()
log = logging.getLogger("machinelens.assistant")


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1500)
    selected_machine: str | None = None


@router.get("/assistant/", include_in_schema=False)
def assistant_page():
    return FileResponse(FRONTEND_DIR / "assistant.html")


@router.get("/health")
@router.get("/api/health")
def health():
    return {"status": "healthy"}


@router.post("/api/chat", tags=["Chat"])
def chat(request: ChatRequest):
    question = request.question.strip()
    if not question:
        raise HTTPException(422, "Please type a question.")
    try:
        return answer_question(question, request.selected_machine)
    except GeminiError as error:
        raise HTTPException(error.status_code, error.message)
    except Exception:
        log.exception("Chat failed")
        raise HTTPException(500, "An error occurred while processing your question.")
