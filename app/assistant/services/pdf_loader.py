
import pymupdf
from pathlib import Path

from app.assistant.config import DOCUMENTED_MACHINES


def extract_pdf_text(pdf_path: Path):
    pages = []

    with pymupdf.open(pdf_path) as document:

        for page_number, page in enumerate(document, start=1):

            text = page.get_text("text").strip()

            if text:
                pages.append({
                    "page": page_number,
                    "text": text
                })

    return pages


def load_all_pdfs(documents_dir: Path):

    documents = []

    if not documents_dir.exists():
        raise FileNotFoundError(
            f"Documents folder not found: {documents_dir}"
        )

    for pdf_path in documents_dir.rglob("*.pdf"):

        relative = pdf_path.relative_to(documents_dir)
        machine_type = relative.parts[0]

        # Ignore folders not belonging to documented machines
        if machine_type not in DOCUMENTED_MACHINES:
            continue

        document_type = (
            relative.parts[1]
            if len(relative.parts) > 2
            else "general"
        )

        try:
            pages = extract_pdf_text(pdf_path)

            if not pages:
                print(f"WARNING: No extractable text: {pdf_path.name}")
                continue

            for page in pages:

                documents.append({
                    "text": page["text"],
                    "machine_type": machine_type,
                    "machine_name": DOCUMENTED_MACHINES[machine_type],
                    "document_type": document_type,
                    "source": pdf_path.name,
                    "page": page["page"]
                })

            print(f"SUCCESS: {pdf_path.name}")

        except Exception as error:
            print(f"ERROR: {pdf_path.name}: {error}")

    print(f"\nTotal PDF pages extracted: {len(documents)}")

    return documents
