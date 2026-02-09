import { useRef, useState } from 'react'
import { uploadDocument } from '../api'

export default function FileUpload({ documents, onUploaded, onDelete }) {
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef(null)

  const handleFiles = async (files) => {
    setUploading(true)
    try {
      for (const file of files) {
        await onUploaded(file)
      }
    } finally {
      setUploading(false)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-lg font-semibold text-gray-700 mb-3">知识库文档</h2>

      {/* Drop zone */}
      <div
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
          dragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          multiple
          accept=".pdf,.txt,.md,.docx"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {uploading ? (
          <div className="text-blue-600">
            <svg className="animate-spin h-6 w-6 mx-auto mb-1" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            <p className="text-sm">上传处理中...</p>
          </div>
        ) : (
          <>
            <p className="text-2xl mb-1">📄</p>
            <p className="text-sm text-gray-500">拖拽文件到此处或点击上传</p>
            <p className="text-xs text-gray-400 mt-1">支持 PDF / TXT / MD / DOCX</p>
          </>
        )}
      </div>

      {/* Document list */}
      <div className="mt-4 flex-1 overflow-y-auto space-y-2">
        {documents.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">暂无文档</p>
        ) : (
          documents.map((doc) => (
            <div key={doc.doc_id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 group">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-700 truncate">{doc.filename}</p>
                <p className="text-xs text-gray-400">{doc.chunk_count} chunks · {(doc.file_size / 1024).toFixed(1)} KB</p>
              </div>
              <button
                onClick={() => onDelete(doc.doc_id)}
                className="ml-2 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                title="删除文档"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}