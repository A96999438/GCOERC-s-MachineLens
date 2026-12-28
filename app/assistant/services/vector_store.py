
import json
from functools import lru_cache
import faiss
import numpy as np

from app.assistant.config import (
    VECTOR_DB_DIR,
    FAISS_INDEX_PATH,
    METADATA_PATH,
    EMBEDDING_DIMENSION,
    TOP_K
)

from app.assistant.services.embedding import generate_embeddings, embed_query


def build_vector_database(chunks):

    VECTOR_DB_DIR.mkdir(parents=True, exist_ok=True)

    if not chunks:
        raise ValueError("No document chunks available.")

    print(f"\nGenerating embeddings for {len(chunks)} chunks...")

    texts = [chunk["text"] for chunk in chunks]

    embeddings = generate_embeddings(
        texts,
        task_type="RETRIEVAL_DOCUMENT"
    )

    vectors = np.asarray(embeddings, dtype=np.float32)

    if vectors.shape != (len(chunks), EMBEDDING_DIMENSION):
        raise ValueError("Embedding dimensions or counts do not match.")

    # Normalize vectors for cosine similarity
    faiss.normalize_L2(vectors)

    # Create one common FAISS index
    index = faiss.IndexFlatIP(EMBEDDING_DIMENSION)

    index.add(vectors)

    # Save FAISS index
    faiss.write_index(
        index,
        str(FAISS_INDEX_PATH)
    )

    # Save corresponding document metadata
    with open(METADATA_PATH, "w", encoding="utf-8") as file:

        json.dump(
            chunks,
            file,
            ensure_ascii=False,
            indent=2
        )

    print("\nVector database successfully created!")
    print(f"Total vectors: {index.ntotal}")
    print(f"Index saved: {FAISS_INDEX_PATH}")
    print(f"Metadata saved: {METADATA_PATH}")
    load_vector_database.cache_clear()


@lru_cache(maxsize=1)
def load_vector_database():

    if not FAISS_INDEX_PATH.exists():
        raise FileNotFoundError("FAISS index not found.")

    if not METADATA_PATH.exists():
        raise FileNotFoundError("Metadata file not found.")

    index = faiss.read_index(str(FAISS_INDEX_PATH))

    with open(METADATA_PATH, "r", encoding="utf-8") as file:
        metadata = json.load(file)

    if index.ntotal != len(metadata):
        raise ValueError("FAISS index and metadata mismatch.")

    return index, metadata


def search_vectors(query, top_k=None):

    index, metadata = load_vector_database()

    if index.ntotal == 0:
        return []

    query_embedding = [embed_query(query)]

    query_vector = np.asarray(
        query_embedding,
        dtype=np.float32
    )

    faiss.normalize_L2(query_vector)

    k = min(top_k or TOP_K, index.ntotal)

    scores, indices = index.search(query_vector, k)

    results = []

    for score, idx in zip(scores[0], indices[0]):

        if idx < 0:
            continue

        if idx >= len(metadata):
            continue

        result = metadata[idx].copy()
        result["similarity"] = float(score)

        results.append(result)

    return results
