---
name: add-file-format
description: Add support for a new document file format to the RAG system. Use when the user wants to support new file types like .csv, .html, .xlsx, etc.
argument-hint: [file-extension]
---

Add support for the `$ARGUMENTS` file format. Follow these steps in order:

1. **Add parser in `backend/app/rag/loader.py`**:
   - Create a new function `_load_<format>(path: Path) -> str` that reads the file and returns plain text
   - Add an `elif suffix == ".<ext>"` branch in `load_document()`
   - Install any required Python library and add it to `backend/requirements.txt`

2. **Register the extension in `backend/app/main.py`**:
   - Add `".<ext>"` to the `ALLOWED_EXTENSIONS` set

3. **Update frontend accept filter in `frontend/src/components/FileUpload.jsx`**:
   - Add `.<ext>` to the `accept` attribute of the file input element

4. **Test**: Upload a sample file of the new format and verify it parses correctly.
