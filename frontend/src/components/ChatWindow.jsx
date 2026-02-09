import { useState, useRef, useEffect } from 'react'
import { sendMessage } from '../api'
import MessageBubble from './MessageBubble'

export default function ChatWindow() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '你好！我是知识库客服助手。请先上传文档到左侧知识库，然后向我提问。\n\n你可以点击下方的快捷技能快速提问。', sources: [] },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  const skills = [
    { label: '总结文档', prompt: '请帮我总结知识库中所有文档的主要内容' },
    { label: '常见问题', prompt: '根据知识库内容，列出最常见的问题和解答' },
    { label: '关键信息', prompt: '请提取知识库文档中的关键信息和要点' },
    { label: '对比分析', prompt: '请对比分析知识库中不同文档的内容异同' },
  ]

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (overrideQuestion) => {
    const q = (overrideQuestion || input).trim()
    if (!q || loading) return

    if (!overrideQuestion) setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: q }])
    setLoading(true)

    try {
      const res = await sendMessage(q)
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: res.answer, sources: res.sources },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `出错了：${err.message}` },
      ])
    } finally {
      setLoading(false)
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-white">
        <h1 className="text-lg font-semibold text-gray-800">智能客服</h1>
        <p className="text-xs text-gray-400">基于知识库的 RAG 问答系统</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 bg-gray-50">
        {messages.map((msg, i) => (
          <MessageBubble key={i} role={msg.role} content={msg.content} sources={msg.sources} />
        ))}
        {loading && (
          <div className="flex justify-start mb-4">
            <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm border border-gray-100">
              <div className="flex space-x-1.5">
                <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-6 py-4 bg-white border-t border-gray-100">
        {/* Skills */}
        <div className="flex flex-wrap gap-2 mb-3">
          {skills.map((skill) => (
            <button
              key={skill.label}
              onClick={() => handleSend(skill.prompt)}
              disabled={loading}
              className="px-3 py-1.5 text-xs bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 disabled:opacity-40 transition-colors border border-blue-100"
            >
              {skill.label}
            </button>
          ))}
        </div>
        <div className="flex items-end gap-3">
          <textarea
            className="flex-1 resize-none border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent max-h-32"
            rows={1}
            placeholder="输入你的问题..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={loading}
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="px-5 py-3 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            发送
          </button>
        </div>
      </div>
    </div>
  )
}