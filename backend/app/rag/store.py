import chromadb
from openai import OpenAI
from app.config import OPENAI_API_KEY, OPENAI_BASE_URL, EMBEDDING_MODEL, CHROMA_DIR

_client = OpenAI(api_key=OPENAI_API_KEY, base_url=OPENAI_BASE_URL)
_chroma = chromadb.PersistentClient(path=str(CHROMA_DIR))
_collection = _chroma.get_or_create_collection(
    name="knowledge_base",
    metadata={"hnsw:space": "cosine"},
)


def get_embedding(text: str) -> list[float]:
    resp = _client.embeddings.create(input=[text], model=EMBEDDING_MODEL)
    return resp.data[0].embedding


def add_chunks(doc_id: str, filename: str, chunks: list[str]):
    ids = [f"{doc_id}_{i}" for i in range(len(chunks))]
    embeddings = []
    for chunk in chunks:
        embeddings.append(get_embedding(chunk))
    metadatas = [{"doc_id": doc_id, "filename": filename, "chunk_index": i} for i in range(len(chunks))]
    _collection.add(
        ids=ids,
        embeddings=embeddings,
        documents=chunks,
        metadatas=metadatas,
    )


def delete_by_doc_id(doc_id: str):
    results = _collection.get(where={"doc_id": doc_id})
    if results["ids"]:
        _collection.delete(ids=results["ids"])


def query(text: str, top_k: int = 5) -> dict:
    embedding = get_embedding(text)
    return _collection.query(
        query_embeddings=[embedding],
        n_results=top_k,
        include=["documents", "metadatas", "distances"],
    )


def count() -> int:
    return _collection.count()
