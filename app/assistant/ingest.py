"""Rebuild the knowledge base after changing PDFs:  python -m app.assistant.ingest"""
from app.assistant.config import DOCUMENTS_DIR
from app.assistant.services.pdf_loader import load_all_pdfs
from app.assistant.services.text_splitter import split_documents
from app.assistant.services.vector_store import build_vector_database


def main():
    print("Extracting PDF documents...")
    documents = load_all_pdfs(DOCUMENTS_DIR)
    if not documents:
        print("No readable PDF pages found.")
        return
    build_vector_database(split_documents(documents))
    print("Ingestion completed.")


if __name__ == "__main__":
    main()
