
import { useState, useEffect, useRef } from 'react'

const API = 'https://smartbuild-ai-backend.onrender.com/api/document'
const SERVER = 'https://smartbuild-ai-backend.onrender.com'

export default function Documents() {

  const [showForm, setShowForm] = useState(false)
  const [documentName, setDocumentName] = useState('')
  const [type, setType] = useState('')
  const [uploadedOn, setUploadedOn] = useState('')
  const [project, setProject] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [editIndex, setEditIndex] = useState(null)
  const [documents, setDocuments] = useState([])

  const fileInputRef = useRef(null)

  const headers = {
    Authorization: `Bearer ${localStorage.getItem('token')}`
  }

  // Get Documents
  useEffect(() => {
    fetch(API, { headers })
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch documents')
        return res.json()
      })
      .then(data => setDocuments(data.documents || []))
      .catch(err => {
        console.error(err)
        alert('Unable to load documents.')
      })
  }, [])

  // Reset Form
  const resetForm = () => {
    setDocumentName('')
    setType('')
    setUploadedOn('')
    setProject('')
    setSelectedFile(null)
    setEditIndex(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Save / Update Document
  const handleSave = async (e) => {
    e.preventDefault()

    if (!documentName.trim() || !type.trim() || !uploadedOn || !project.trim()) {
      alert('Please fill all fields.')
      return
    }

    if (editIndex === null && !selectedFile) {
      alert('Please select a document file.')
      return
    }

    const formData = new FormData()

    formData.append('documentName', documentName.trim())
    formData.append('type', type.trim())
    formData.append('uploadedOn', uploadedOn)
    formData.append('project', project.trim())

    if (selectedFile) {
      formData.append('file', selectedFile)
    }

    try {
      const isEditing = editIndex !== null

      const url = isEditing
        ? `${API}/${documents[editIndex]._id}`
        : API

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers,
        body: formData
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to save document')
      }

      if (isEditing) {
        setDocuments(prev =>
          prev.map(doc =>
            doc._id === data.document._id ? data.document : doc
          )
        )
      } else {
        setDocuments(prev => [...prev, data.document])
      }

      resetForm()
      setShowForm(false)

      alert(data.message || 'Document saved successfully.')

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // Delete Document
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) {
      return
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE',
        headers
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete document')
      }

      setDocuments(prev => prev.filter(doc => doc._id !== id))

      alert('Document deleted successfully.')

    } catch (error) {
      console.error(error)
      alert(error.message)
    }
  }

  // Edit Document
  const handleEdit = (doc, index) => {
    setDocumentName(doc.documentName)
    setType(doc.type)
    setUploadedOn(doc.uploadedOn?.slice(0, 10) || '')
    setProject(
      typeof doc.project === 'object'
        ? doc.project?.name || doc.project?._id || ''
        : doc.project || ''
    )

    setSelectedFile(null)
    setEditIndex(index)
    setShowForm(true)
  }

  // Cancel Form
  const handleCancel = () => {
    resetForm()
    setShowForm(false)
  }

  return (
    <>
      <h4 className="text-dark fw-bold">
        Store and manage important project documents.
      </h4>

      <br />

      <button
        className="btn text-dark fw-bold mb-3"
        style={{
          backgroundColor: '#f2a217',
          borderColor: '#f59e0b'
        }}
        onClick={() => {
          if (showForm) {
            handleCancel()
          } else {
            resetForm()
            setShowForm(true)
          }
        }}
      >
        Add Document
      </button>

      {/* Form */}
      {showForm && (
        <div
          className="card shadow-lg border-0 rounded-4 p-4 mt-2"
          style={{ backgroundColor: '#eff2f7' }}
        >
          <form onSubmit={handleSave}>

            <label className="form-label fw-bold">
              Document Name
            </label>

            <input
              type="text"
              className="form-control mb-3"
              placeholder="Enter Document Name"
              value={documentName}
              onChange={e => setDocumentName(e.target.value)}
              required
            />

            <label className="form-label fw-bold">
              Document Type
            </label>

            <input
              type="text"
              className="form-control mb-3"
              placeholder="PDF, Plan, Contract, etc."
              value={type}
              onChange={e => setType(e.target.value)}
              required
            />

            <label className="form-label fw-bold">
              Uploaded On
            </label>

            <input
              type="date"
              className="form-control mb-3"
              value={uploadedOn}
              onChange={e => setUploadedOn(e.target.value)}
              required
            />

            <label className="form-label fw-bold">
              Project Name
            </label>

            <input
              type="text"
              className="form-control mb-3"
              placeholder="Enter Project Name"
              value={project}
              onChange={e => setProject(e.target.value)}
              required
            />

            <label className="form-label fw-bold">
              Upload Document (PDF / Image)
            </label>

            <input
              type="file"
              className="form-control mb-3"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              ref={fileInputRef}
              onChange={e =>
                setSelectedFile(e.target.files[0] || null)
              }
              required={editIndex === null}
            />

            {editIndex !== null && (
              <small className="text-muted d-block mb-3">
                Select a new file only if you want to replace the existing one.
              </small>
            )}

            <button
              type="submit"
              className="btn btn-success mb-3"
            >
              {editIndex !== null ? 'Update Document' : 'Upload Document'}
            </button>

            <button
              type="button"
              className="btn btn-secondary mb-3 ms-2"
              onClick={handleCancel}
            >
              Cancel
            </button>

          </form>
        </div>
      )}

      {/* Documents Table */}
      {!showForm && (
        <div
          className="table-responsive rounded-3 mt-2"
          style={{
            backgroundColor: '#526375',
            border: '1px solid #cbd5e1'
          }}
        >
          <table
            className="table table-secondary m-0 align-middle"
            style={{ '--bs-table-bg': '#eff2f7' }}
          >
            <thead>
              <tr>
                <th>Document Name</th>
                <th>Type</th>
                <th>Uploaded On</th>
                <th>Project</th>
                <th>File</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {documents.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center">
                    No documents added yet.
                  </td>
                </tr>
              ) : (
                documents.map((doc, index) => (
                  <tr key={doc._id}>
                    <td>{doc.documentName}</td>
                    <td>{doc.type}</td>
                    <td>{doc.uploadedOn?.slice(0, 10)}</td>

                    <td>
                      {typeof doc.project === 'object'
                        ? doc.project?.name || doc.project?._id || 'N/A'
                        : doc.project || 'N/A'}
                    </td>

                    <td>
                      {doc.filePath ? (
                        <>
                          <a
                            href={`${SERVER}${doc.filePath}`}
                            target="_blank"
                            rel="noreferrer"
                            className="me-2"
                          >
                            View
                          </a>

                          <a
                            href={`${SERVER}${doc.filePath}`}
                            download
                          >
                            Download
                          </a>
                        </>
                      ) : (
                        'No file'
                      )}
                    </td>

                    <td>
                      <span
                        className="me-3"
                        style={{
                          cursor: 'pointer',
                          color: '#a87900',
                          fontWeight: '600'
                        }}
                        onClick={() => handleEdit(doc, index)}
                      >
                        Edit
                      </span>

                      <span
                        className="text-danger"
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleDelete(doc._id)}
                      >
                        Delete
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
