---
name: explain-rag
description: Explain how the RAG system works with diagrams and analogies. Use when the user asks how the project works, what RAG is, or wants to understand the architecture.
user-invocable: false
---

When explaining this RAG system, always include:

1. **Analogy**: RAG = a librarian who looks up books before answering, instead of guessing from memory

2. **Two core flows with ASCII diagrams**:

   Upload flow:
   ```
   File → Parse text → Split into chunks → Convert to vectors → Store in ChromaDB
   ```
   Files: loader.py → chunker.py → store.py

   Chat flow:
   ```
   Question → Convert to vector → Search similar chunks → Send to AI with context → Return answer
   ```
   Files: store.py → retriever.py → generator.py

3. **Key concept**: Vector search finds semantically similar content, not just keyword matches. "保修期多久" can match "质保期限为两年" even though the words are different.

4. **Architecture**: Frontend (React:3000) → API proxy → Backend (FastAPI:8000) → ChromaDB + AI model (DashScope/Qwen)
