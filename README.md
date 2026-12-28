# GCOERC MachineLens

One FastAPI application, one port: homepage, seven machine websites, seven YOLO detectors and the AI assistant.

## Run locally (Windows, VS Code terminal)

Needs Python 3.12 or newer (64-bit).

```powershell
python -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
copy .env.example .env      # then open .env and set GEMINI_API_KEY
python run.py
```

Open http://127.0.0.1:8000. Stop with Ctrl+C.
If PowerShell blocks activation: `Set-ExecutionPolicy -Scope Process RemoteSigned`.
On Linux/macOS use `source .venv/bin/activate` and `cp`.

| Address | Page |
|---|---|
| `/` | Homepage |
| `/machines/lathe/` | Lathe |
| `/machines/automatic-drilling/` | Automatic drilling |
| `/machines/radial-drilling/` | Radial drilling |
| `/machines/shaper/` | Shaper |
| `/machines/surface-grinder/` | Surface grinder |
| `/machines/vertical-milling/` | Vertical milling |
| `/machines/power-hack-saw/` | Power hack saw |
| `/assistant/` | AI assistant |

Each machine has `POST /machines/<name>/api/detect` and `GET /machines/<name>/api/health`. The assistant uses `POST /api/chat`.

## Layout

```
app/
  main.py              joins all modules into one application
  core/                settings, model manager, upload checks
  home/                homepage
  machines/factory.py  code shared by the seven machine sites
  machines/<machine>/  module.py, settings, frontend/, documents/, model/
  assistant/           chat page, API, RAG services, PDFs, FAISS index
deployment/            optional hosting files (safe to delete for local use)
tests/  tools/
```

To change one machine, edit only its folder. Editing `factory.py` or `core/` affects all seven.

## Environment variables (`.env`)

Required for the assistant: `GEMINI_API_KEY`. Without it the machine sites still work.
See `.env.example` for the optional ones.

## Models

Nothing loads at start-up. A model loads on its first detection, is reused, and is kept in a cache of `MODEL_CACHE_SIZE` models. One inference runs at a time by default. CPU only, confidence 0.40.

## Assistant

1. The question is embedded with `gemini-embedding-001` and compared with the FAISS index (cosine similarity, higher is better).
2. Passages scoring below `RAG_MIN_SIMILARITY` are dropped.
3. With no passages, or if search fails, Gemini answers from general knowledge.
4. Otherwise Gemini receives the passages and labels the answer: documents, combined or general. Sources are listed only for passages it reports using.

The threshold 0.50 is a starting value, not yet calibrated with real queries. Run `python -m tools.calibrate_threshold` to check it.

After changing PDFs in `app/assistant/data/documents/`, run `python -m app.assistant.ingest`. The assistant's PDFs and the machine pages' PDFs are separate copies; update both.

## Tests

```
pip install httpx
python -m unittest -v tests.test_app     # offline, Gemini simulated
python -m tools.benchmark
```

Then try these in the assistant with your real key:
1. "What are the safety precautions for the Vertical Milling Machine?" (documentation badge and sources)
2. "What is Artificial Intelligence?" (general knowledge badge)
3. "Explain the working principle of the Vertical Milling Machine and compare it with a CNC Milling Machine." (combined badge)

## Changing the colours

The theme uses CSS variables at the top of each stylesheet: `app/home/frontend/static/css/home.css`, `app/machines/<machine>/frontend/static/css/global.css` and `app/assistant/frontend/assistant.css`. Change `--accent` (rust orange), `--paper` (background) and `--ink` (text) to retheme a part of the site. Fonts load from Google Fonts and fall back to system fonts offline.
