"""Gemini client and friendly error messages."""
import logging
import threading

from google import genai
from google.genai import types

from app.assistant import config

log = logging.getLogger("machinelens.gemini")
_client = None
_lock = threading.Lock()


class GeminiError(Exception):
    def __init__(self, status_code: int, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.message = message


def get_client():
    """Created on first use, so the machine websites work without a key."""
    global _client
    if not config.GEMINI_API_KEY:
        raise GeminiError(503, "The AI assistant is not configured: GEMINI_API_KEY is missing.")
    with _lock:
        if _client is None:
            _client = genai.Client(
                api_key=config.GEMINI_API_KEY,
                http_options=types.HttpOptions(timeout=45_000),
            )
    return _client


def explain(error: Exception) -> GeminiError:
    code = getattr(error, "code", None)
    text = str(error).lower()
    if code == 429:
        return GeminiError(429, "The Gemini API quota is used up for now. Please try again later.")
    if code in (401, 403) or "api key" in text or "api_key" in text:
        return GeminiError(503, "Gemini rejected the API key. Please check GEMINI_API_KEY.")
    if code == 404:
        return GeminiError(503, "The configured Gemini model is not available. Please check GEMINI_MODEL.")
    if isinstance(code, int) and code >= 500:
        return GeminiError(503, "The Gemini service is temporarily unavailable. Please try again.")
    return GeminiError(503, "Could not reach the Gemini service. Please check the connection and try again.")


def generate(prompt: str) -> str:
    client = get_client()
    try:
        response = client.models.generate_content(model=config.GEMINI_MODEL, contents=prompt)
        text = (response.text or "").strip()
    except Exception as error:
        log.warning("Gemini request failed: %s", type(error).__name__)
        raise explain(error) from error
    if not text:
        raise GeminiError(502, "Gemini returned an empty answer. Please rephrase and try again.")
    return text
