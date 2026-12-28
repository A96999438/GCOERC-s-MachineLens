"""Offline tests (no Gemini key or internet needed):  python -m unittest -v tests.test_app"""
import io
import re
import unittest
from pathlib import Path
from unittest import mock
from urllib.parse import urljoin

from fastapi.testclient import TestClient
from PIL import Image

from app.assistant import config
from app.assistant.services import gemini, rag_engine
from app.machines import MACHINE_MODULES
from app.main import app

ROOT = Path(__file__).resolve().parents[1]
client = TestClient(app)


def jpeg(path=None):
    buffer = io.BytesIO()
    image = Image.open(path).convert("RGB") if path else Image.new("RGB", (64, 64))
    image.save(buffer, "JPEG")
    return buffer.getvalue()


class Pages(unittest.TestCase):
    def test_pages_and_every_local_link(self):
        pages = ["/", "/assistant/"]
        for slug in MACHINE_MODULES:
            base = f"/machines/{slug}"
            pages += [f"{base}/", f"{base}/machine-lens", f"{base}/specifications",
                      f"{base}/maintenance", f"{base}/safety"]
        pages += [f"/machines/lathe/specifications/Lathe_{n}" for n in range(1, 13)]
        links = set()
        for page in pages:
            reply = client.get(page)
            self.assertEqual(reply.status_code, 200, page)
            for url in re.findall(r'(?:href|src)="([^"]*)"|url\(["\']?([^"\')]+)', reply.text):
                url = (url[0] or url[1]).split("#")[0]
                if url and not url.startswith(("http", "data:", "'", "$", "{")):
                    links.add(urljoin(page, url))
        for css in [u for u in links if u.endswith(".css")]:
            for url in re.findall(r'url\(["\']?([^"\')]+)', client.get(css).text):
                if not url.startswith(("data:", "http", "#")):
                    links.add(urljoin(css, url))
        broken = [u for u in sorted(links) if client.get(u).status_code != 200]
        self.assertEqual(broken, [])
        print(f"\n  checked {len(pages)} pages and {len(links)} local links")

    def test_short_urls_redirect_and_health(self):
        for url in ["/assistant", "/machines/shaper"]:
            self.assertEqual(client.get(url).status_code, 200)
        for slug in MACHINE_MODULES:
            self.assertEqual(client.get(f"/machines/{slug}/api/health").json()["status"], "online")
        self.assertEqual(client.get("/health").status_code, 200)

    def test_no_private_files_served(self):
        for url in ["/.env", "/app/main.py", "/machines/lathe/model/lathe_best.pt",
                    "/assistant/data/vector_db/metadata.json", "/assistant/%2e%2e/config.py"]:
            self.assertEqual(client.get(url).status_code, 404, url)


class Detection(unittest.TestCase):
    def test_all_seven_models(self):
        for slug, package in MACHINE_MODULES.items():
            images = ROOT / "app/home/frontend/static/images"
            reply = client.post(f"/machines/{slug}/api/detect",
                                files={"file": ("a.jpg", jpeg(images / f"{slug}.jpg"), "image/jpeg")})
            self.assertEqual(reply.status_code, 200, slug)
            body = reply.json()
            self.assertTrue(body["success"] and body["image"].startswith("data:image/jpeg;base64,"))
            print(f"\n  {slug}: {[d['name'] for d in body['detections']]}", end="")

    def test_bad_uploads(self):
        url = "/machines/lathe/api/detect"
        post = lambda data: client.post(url, files={"file": ("x.jpg", data, "image/jpeg")}).status_code
        self.assertEqual(post(b""), 400)
        self.assertEqual(post(b"not an image"), 400)
        self.assertEqual(post(b"0" * (10 * 1024 * 1024 + 10)), 413)
        self.assertEqual(post(b"0" * (12 * 1024 * 1024)), 413)


class Assistant(unittest.TestCase):
    """Gemini is replaced by fakes; the real FAISS index and metadata are used."""

    def setUp(self):
        from app.assistant.services import vector_store
        index, metadata = vector_store.load_vector_database()
        row = next(i for i, m in enumerate(metadata)
                   if m["machine_type"] == "vertical_milling" and m["document_type"] == "safety")
        self.match = index.reconstruct(row)
        self.patches = [
            mock.patch.object(gemini, "get_client"),
            mock.patch.object(vector_store, "embed_query", return_value=self.match),
        ]
        self.embed = [p.start() for p in self.patches][1]

    def tearDown(self):
        mock.patch.stopall()

    def ask(self, question, reply, machine=None):
        with mock.patch.object(gemini, "generate", return_value=reply) as generate:
            result = client.post("/api/chat", json={"question": question, "selected_machine": machine})
        self.prompt = generate.call_args[0][0] if generate.called else ""
        return result.json()

    def test_documents(self):
        r = self.ask("Safety precautions for the Vertical Milling Machine?",
                     "SOURCE: DOCUMENTS | USED: 1\nWear goggles.")
        self.assertEqual((r["mode"], r["answer"]), ("college_documents", "Wear goggles."))
        self.assertEqual(r["sources"][0]["machine"], "Vertical Milling Machine")
        self.assertIn("PASSAGES:", self.prompt)

    def test_general_when_irrelevant(self):
        import numpy as np
        self.embed.return_value = -np.array(self.match)
        r = self.ask("What is Artificial Intelligence?", "AI is ...")
        self.assertEqual((r["mode"], r["sources"], r["machine"]), ("general_knowledge", [], None))
        self.assertNotIn("PASSAGES:", self.prompt)

    def test_model_rejects_passages(self):
        r = self.ask("What is Artificial Intelligence?", "SOURCE: GENERAL | USED: none\nAI is ...", "lathe")
        self.assertEqual((r["mode"], r["sources"], r["machine"]), ("general_knowledge", [], None))

    def test_mixed(self):
        r = self.ask("Explain the Vertical Milling Machine and compare it with a CNC Milling Machine",
                     "SOURCE: MIXED | USED: 1, 2, 99\nBoth ...")
        self.assertEqual(r["mode"], "combined")
        self.assertTrue(1 <= len(r["sources"]) <= 2)

    def test_clarification(self):
        with mock.patch.object(rag_engine, "get_relevant_machines", return_value=["lathe", "shaper"]):
            r = self.ask("What are the safety precautions?", "SOURCE: CLARIFY | USED: none")
        self.assertEqual(r["status"], "clarification_required")
        self.assertEqual(len(r["choices"]), 2)

    def test_search_failure_falls_back(self):
        self.embed.side_effect = RuntimeError("down")
        r = self.ask("What does a lathe do?", "A lathe turns work.")
        self.assertEqual(r["mode"], "general_knowledge")
        self.assertIn("could not be searched", r["notice"])

    def test_unreadable_header_claims_no_source(self):
        r = self.ask("Vertical milling safety?", "Wear goggles.")
        self.assertEqual((r["mode"], r["sources"]), (None, []))

    def test_gemini_errors(self):
        for code, status in [(429, 429), (403, 503), (500, 503), (None, 503)]:
            error = Exception("boom")
            error.code = code
            with mock.patch.object(gemini, "generate", side_effect=gemini.explain(error)):
                reply = client.post("/api/chat", json={"question": "What is AI?"})
            self.assertEqual(reply.status_code, status)
            self.assertIn("Gemini", reply.json()["detail"])

    def test_missing_key(self):
        mock.patch.stopall()
        with mock.patch.object(config, "GEMINI_API_KEY", ""):
            reply = client.post("/api/chat", json={"question": "What is AI?"})
        self.assertEqual(reply.status_code, 503)
        self.assertIn("GEMINI_API_KEY", reply.json()["detail"])


if __name__ == "__main__":
    unittest.main()
