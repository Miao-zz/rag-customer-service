from pathlib import Path
from pypdf import PdfReader
from docx import Document
import markdown
import re


def load_document(file_path: str) -> str:
    path = Path(file_path)
    suffix = path.suffix.lower()

    if suffix == ".pdf":
        return _load_pdf(path)
    elif suffix == ".docx":
        return _load_docx(path)
    elif suffix == ".md":
        return _load_markdown(path)
    elif suffix == ".txt":
        return _load_txt(path)
    else:
        raise ValueError(f"Unsupported file type: {suffix}")


def _load_pdf(path: Path) -> str:
    reader = PdfReader(str(path))
    pages = [page.extract_text() or "" for page in reader.pages]
    return "\n".join(pages)


def _load_docx(path: Path) -> str:
    doc = Document(str(path))
    return "\n".join(p.text for p in doc.paragraphs)


def _load_markdown(path: Path) -> str:
    raw = path.read_text(encoding="utf-8")
    html = markdown.markdown(raw)
    return re.sub(r"<[^>]+>", "", html)


def _load_txt(path: Path) -> str:
    return path.read_text(encoding="utf-8")
