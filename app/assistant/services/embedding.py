
import time

from google.genai import types
from google.genai.errors import ClientError

from app.assistant.config import (
    EMBEDDING_MODEL,
    EMBEDDING_DIMENSION
)
from app.assistant.services.gemini import get_client


def embed_query(text):
    """One fast embedding call for a chat question (no pauses or long retries)."""
    response = get_client().models.embed_content(
        model=EMBEDDING_MODEL,
        contents=[text],
        config=types.EmbedContentConfig(
            task_type="RETRIEVAL_QUERY",
            output_dimensionality=EMBEDDING_DIMENSION
        )
    )
    return response.embeddings[0].values


def generate_embeddings(texts, task_type="RETRIEVAL_DOCUMENT"):
    if not texts:
        return []

    all_embeddings = []

    # Process multiple texts in each API request.
    batch_size = 50

    for start in range(0, len(texts), batch_size):
        batch = texts[start:start + batch_size]

        print(
            f"Embedding batch {start // batch_size + 1} "
            f"of {(len(texts) + batch_size - 1) // batch_size}..."
        )

        # Retry automatically when Gemini rate limits us.
        max_retries = 5

        for attempt in range(max_retries):
            try:
                response = get_client().models.embed_content(
                    model=EMBEDDING_MODEL,
                    contents=batch,
                    config=types.EmbedContentConfig(
                        task_type=task_type,
                        output_dimensionality=EMBEDDING_DIMENSION
                    )
                )

                if not response.embeddings:
                    raise RuntimeError("Gemini returned no embeddings.")

                batch_embeddings = []

                for item in response.embeddings:
                    vector = item.values

                    if len(vector) != EMBEDDING_DIMENSION:
                        raise ValueError(
                            f"Expected {EMBEDDING_DIMENSION} dimensions, "
                            f"received {len(vector)}."
                        )

                    batch_embeddings.append(vector)

                all_embeddings.extend(batch_embeddings)
                break

            except ClientError as error:
                if getattr(error, "code", None) == 429:
                    if attempt == max_retries - 1:
                        raise

                    wait_time = 15 * (attempt + 1)

                    print(
                        f"Rate limit reached. "
                        f"Waiting {wait_time} seconds before retry..."
                    )

                    time.sleep(wait_time)

                else:
                    raise

        # Small pause between successful API requests.
        time.sleep(5)

    print(f"Successfully generated {len(all_embeddings)} embeddings.")

    return all_embeddings
