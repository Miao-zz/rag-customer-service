import uuid
import json
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import DATA_DIR
from app.models import ChatRequest, ChatResponse, DocumentInfo, UploadResponse
from app.rag.loader import load_document
from app.rag.chunker import split_text
from app.rag.store import add_chunks, delete_by_doc_id, count
from app.rag.retriever import retrieve
from app.rag.generator import generate_answer

app = FastAPI(title="RAG Knowledge Base Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MANIFEST_PATH = DATA_DIR / "manifest.json"

ALLOWED_EXTENSIONS = {".pdf", ".txt", ".md", ".docx"}


def _load_manifest() -> list[dict]:
    if MANIFEST_PATH.exists():
        return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    return []


def _save_manifest(docs: list[dict]):
    MANIFEST_PATH.write_text(json.dumps(docs, ensure_ascii=False, indent=2), encoding="utf-8")


@app.post("/api/upload", response_model=UploadResponse)
async def upload_document(file: UploadFile = File(...)):
    suffix = Path(file.filename).suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, f"Unsupported file type: {suffix}. Allowed: {ALLOWED_EXTENSIONS}")

    doc_id = uuid.uuid4().hex[:12]
    save_path = DATA_DIR / f"{doc_id}_{file.filename}"
    content = await file.read()
    save_path.write_bytes(content)

    text = load_document(str(save_path))
    chunks = split_text(text)

    if not chunks:
        save_path.unlink(missing_ok=True)
        raise HTTPException(400, "Document is empty or could not be parsed.")

    add_chunks(doc_id, file.filename, chunks)

    manifest = _load_manifest()
    manifest.append({
        "doc_id": doc_id,
        "filename": file.filename,
        "chunk_count": len(chunks),
        "file_size": len(content),
        "path": str(save_path),
    })
    _save_manifest(manifest)

    return UploadResponse(
        doc_id=doc_id,
        filename=file.filename,
        chunk_count=len(chunks),
        message=f"Successfully processed {file.filename} into {len(chunks)} chunks.",
    )


@app.post("/api/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    if not req.question.strip():
        raise HTTPException(400, "Question cannot be empty.")

    docs = retrieve(req.question)
    result = generate_answer(req.question, docs)
    return ChatResponse(answer=result["answer"], sources=result["sources"])


@app.get("/api/documents", response_model=list[DocumentInfo])
async def list_documents():
    manifest = _load_manifest()
    return [
        DocumentInfo(
            doc_id=d["doc_id"],
            filename=d["filename"],
            chunk_count=d["chunk_count"],
            file_size=d["file_size"],
        )
        for d in manifest
    ]


@app.delete("/api/documents/{doc_id}")
async def delete_document(doc_id: str):
    manifest = _load_manifest()
    doc = next((d for d in manifest if d["doc_id"] == doc_id), None)
    if not doc:
        raise HTTPException(404, "Document not found.")

    delete_by_doc_id(doc_id)
    Path(doc["path"]).unlink(missing_ok=True)
    manifest = [d for d in manifest if d["doc_id"] != doc_id]
    _save_manifest(manifest)

    return {"message": f"Document {doc['filename']} deleted."}


@app.get("/api/stats")
async def stats():
    return {"total_chunks": count(), "total_documents": len(_load_manifest())}
