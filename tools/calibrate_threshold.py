"""Show real similarity scores for sample questions (uses your Gemini key).
Run:  python -m tools.calibrate_threshold
"""
from app.assistant.config import RAG_MIN_SIMILARITY
from app.assistant.services.vector_store import search_vectors

RELATED = [
    "What are the safety precautions for the Vertical Milling Machine?",
    "What is the function of the lathe tailstock?",
    "How should the power hack saw be maintained?",
    "What are the specifications of the radial drilling machine?",
]
UNRELATED = [
    "What is Artificial Intelligence?",
    "Who wrote Romeo and Juliet?",
    "How do I cook rice?",
    "What is the capital of France?",
]


def best(question):
    score = search_vectors(question, top_k=1)[0]["similarity"]
    print(f"  {score:.3f}  {question}")
    return score


print("Related questions:")
low = min(best(q) for q in RELATED)
print("Unrelated questions:")
high = max(best(q) for q in UNRELATED)
print(f"\nCurrent RAG_MIN_SIMILARITY = {RAG_MIN_SIMILARITY}")
if low > high:
    print(f"Suggested value: {(low + high) / 2:.2f}")
else:
    print("Scores overlap; keep a low value and let Gemini judge relevance.")
