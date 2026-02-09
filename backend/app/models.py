from pydantic import BaseModel


class ChatRequest(BaseModel):
    question: str


class SourceInfo(BaseModel):
    filename: str
    chunk_index: int
    distance: float | None = None


class ChatResponse(BaseModel):
    answer: str
    sources: list[str]


class DocumentInfo(BaseModel):
    doc_id: str
    filename: str
    chunk_count: int
    file_size: int


class UploadResponse(BaseModel):
    doc_id: str
    filename: str
    chunk_count: int
    message: str
