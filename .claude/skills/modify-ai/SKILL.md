---
name: modify-ai
description: Modify the AI's response behavior, style, or parameters. Use when the user wants to change how the AI answers questions, adjust prompts, or tune retrieval settings.
argument-hint: [what-to-change]
---

Modify the AI behavior: $ARGUMENTS

Key files and what they control:

## Response style and rules
Edit `backend/app/rag/generator.py`:
- `SYSTEM_PROMPT`: The system instruction that tells the AI how to behave, what rules to follow, and how to format answers
- `temperature`: Controls creativity (0 = strict/factual, 1 = creative). Currently 0.3
- `model`: Set via `CHAT_MODEL` in `.env` (currently `qwen-plus`)

## Retrieval quality
Edit `.env` configuration:
- `TOP_K`: Number of relevant chunks retrieved per question (default: 5). More = broader context but slower
- `CHUNK_SIZE`: Characters per text chunk (default: 500). Smaller = more precise matching
- `CHUNK_OVERLAP`: Overlap between adjacent chunks (default: 50). Prevents information loss at boundaries
- `EMBEDDING_MODEL`: The model used to convert text to vectors (currently `text-embedding-v4`)

## Chunking strategy
Edit `backend/app/rag/chunker.py`:
- `separators` list in `split_text()`: Controls how text is split (paragraph → line → sentence → word)
- Recursive splitting logic for handling oversized chunks

After changes, restart the backend for `.env` changes to take effect.
