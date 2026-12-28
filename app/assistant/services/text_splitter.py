
from app.assistant.config import CHUNK_SIZE, CHUNK_OVERLAP


def split_documents(documents):

    chunks = []

    for document in documents:

        text = document["text"]
        start = 0

        while start < len(text):

            end = min(start + CHUNK_SIZE, len(text))

            # Avoid cutting a sentence when a nearby
            # paragraph or sentence boundary is available.
            if end < len(text):
                boundary = max(
                    text.rfind("\n", start, end),
                    text.rfind(". ", start, end),
                    text.rfind("? ", start, end),
                    text.rfind("! ", start, end)
                )

                if boundary > start + CHUNK_SIZE // 2:
                    end = boundary + 1

            chunk_text = text[start:end].strip()

            if chunk_text:

                chunks.append({
                    "text": chunk_text,
                    "machine_type": document["machine_type"],
                    "machine_name": document["machine_name"],
                    "document_type": document["document_type"],
                    "source": document["source"],
                    "page": document["page"]
                })

            if end >= len(text):
                break

            start = max(end - CHUNK_OVERLAP, start + 1)

    print(f"Total chunks created: {len(chunks)}")

    return chunks
