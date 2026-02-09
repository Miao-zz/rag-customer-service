from app.config import TOP_K
from app.rag.store import query


def retrieve(question: str, top_k: int = TOP_K) -> list[dict]:
    results = query(question, top_k=top_k)
    docs = []
    if results["documents"] and results["documents"][0]:
        for i, doc in enumerate(results["documents"][0]):
            meta = results["metadatas"][0][i] if results["metadatas"] else {}
            distance = results["distances"][0][i] if results["distances"] else None
            docs.append({
                "content": doc,
                "filename": meta.get("filename", ""),
                "chunk_index": meta.get("chunk_index", 0),
                "distance": distance,
            })
    return docs
