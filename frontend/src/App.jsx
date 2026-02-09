import { useState, useEffect } from 'react'
import ChatWindow from './components/ChatWindow'
import FileUpload from './components/FileUpload'
import { getDocuments, uploadDocument, deleteDocument } from './api'

export default function App() {
  const [documents, setDocuments] = useState([])

  const fetchDocs = async () => {
    try {
      const docs = await getDocuments()
      setDocuments(docs)
    } catch (e) {
      console.error('Failed to fetch documents:', e)
    }
  }

  useEffect(() => { fetchDocs() }, [])

  const handleUpload = async (file) => {
    try {
      await uploadDocument(file)
      await fetchDocs()
    } catch (e) {
      alert(`上传失败: ${e.message}`)
    }
  }

  const handleDelete = async (docId) => {
    if (!confirm('确定要删除这个文档吗？')) return
    try {
      await deleteDocument(docId)
      await fetchDocs()
    } catch (e) {
      alert(`删除失败: ${e.message}`)
    }
  }

  return (
    <div className="h-screen flex bg-gray-100">
      {/* Left sidebar - File management */}
      <div className="w-80 bg-white border-r border-gray-200 p-4 flex flex-col">
        <FileUpload documents={documents} onUploaded={handleUpload} onDelete={handleDelete} />
      </div>

      {/* Right - Chat window */}
      <div className="flex-1 flex flex-col">
        <ChatWindow />
      </div>
    </div>
  )
}