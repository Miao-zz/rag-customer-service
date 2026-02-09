from openai import OpenAI
from app.config import OPENAI_API_KEY, OPENAI_BASE_URL, CHAT_MODEL

_client = OpenAI(api_key=OPENAI_API_KEY, base_url=OPENAI_BASE_URL)

SYSTEM_PROMPT = """你是一个专业的知识库客服助手。请根据以下参考资料回答用户的问题。

规则：
1. 只基于提供的参考资料回答，不要编造信息
2. 如果参考资料中没有相关信息，请诚实告知用户
3. 回答时引用来源文件名
4. 使用清晰、专业的语言

参考资料：
{context}"""


def generate_answer(question: str, retrieved_docs: list[dict]) -> dict:
    if not retrieved_docs:
        return {
            "answer": "抱歉，知识库中暂无相关信息。请先上传相关文档。",
            "sources": [],
        }

    context_parts = []
    sources = []
    for i, doc in enumerate(retrieved_docs):
        context_parts.append(f"[{i+1}] 来源: {doc['filename']}\n{doc['content']}")
        if doc["filename"] not in sources:
            sources.append(doc["filename"])

    context = "\n\n".join(context_parts)
    system_msg = SYSTEM_PROMPT.format(context=context)

    resp = _client.chat.completions.create(
        model=CHAT_MODEL,
        messages=[
            {"role": "system", "content": system_msg},
            {"role": "user", "content": question},
        ],
        temperature=0.3,
    )

    return {
        "answer": resp.choices[0].message.content,
        "sources": sources,
    }
