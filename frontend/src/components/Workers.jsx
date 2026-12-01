import { useEffect, useState } from 'react'

export default function Workers() {

  // 1. States
  const [showForm, setShowForm] = useState(false)
  const [editIndex, setEditIndex] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    role: '',
    phone: '',
    project: ''
  })

  const [workers, setWorkers] = useState([])

  // 2. Get Workers
  useEffect(() => {
    fetch('https://smartbuild-ai-backend.onrender.com/api/workers', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch workers')
        }
        return res.json()
      })
      .then(data => {
        setWorkers(data.workers || [])
      })
      .catch(err => {
        console.error(err)
        alert('Unable to load workers.')
      })
  }, [])

  // 3. Reset Form
  const resetForm = () => {
    setFormData({
      name: '',
      role: '',
      phone: '',
      project: ''
    })
    setEditIndex(null)
  }

  // 4. Save Worker - POST and PUT
  const handleSave = async (e) => {
    e.preventDefault()

    const cleanedData = {
      name: formData.name.trim(),
      role: formData.role.trim(),
      phone: formData.phone.trim(),
      project: formData.project.trim()
    }

    if (
      !cleanedData.name ||
      !cleanedData.role ||
      !cleanedData.phone ||
      !cleanedData.project
    ) {
      alert('Please fill all fields.')
      return
    }

    if (!/^[0-9]{10}$/.test(cleanedData.phone)) {
      alert('Please enter a valid 10-digit phone number.')
      return
    }

    try {
      if (editIndex !== null) {

        const response = await fetch(
          `https://smartbuild-ai-backend.onrender.com/api/workers/${workers[editIndex]._id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(cleanedData)
          }
        )

        if (!response.ok) {
          throw new Error('Failed to update worker')
        }

        const data = await response.json()

        const updatedWorkers = [...workers]
        updatedWorkers[editIndex] = data.worker
        setWorkers(updatedWorkers)

      } else {

        const response = await fetch('https://smartbuild-ai-backend.onrender.com/api/workers', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(cleanedData)
        })

        if (!response.ok) {
          throw new Error('Failed to save worker')
        }

        const data = await response.json()
        setWorkers([...workers, data.worker])
      }

      resetForm()
      setShowForm(false)

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 5. Delete Worker
  const handleDelete = async (index) => {
    try {
      const response = await fetch(
        `https://smartbuild-ai-backend.onrender.com/api/workers/${workers[index]._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete worker')
      }

      setWorkers(workers.filter((_, i) => i !== index))

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 6. Edit Worker
  const handleEdit = (worker, index) => {
    setFormData({
      name: worker.name,
      role: worker.role,
      phone: worker.phone,
      project: worker.project
    })

    setEditIndex(index)
    setShowForm(true)
  }

  // 7. Cancel Form
  const handleCancel = () => {
    resetForm()
    setShowForm(false)
  }

  // 8. UI
  return (
    <>
      <h4 className="text-dark fw-bold">
        Manage worker details, attendance, and project assignments.
      </h4>

      <br />

      {/* Add Button */}
      <button
        className="btn text-dark mb-3 fw-bold"
        style={{ backgroundColor: '#f2a217', borderColor: '#f59e0b' }}
        onClick={() => {
          if (showForm) {
            handleCancel()
          } else {
            resetForm()
            setShowForm(true)
          }
        }}
      >
        Add Worker
      </button>

      {/* Form Card */}
      {showForm && (
        <div
          className="card shadow-lg border-0 rounded-4 p-4 mt-2"
          style={{ backgroundColor: '#eff2f7' }}
        >
          <form onSubmit={handleSave}>

            <div className="mb-3">
              <label className="form-label fw-bold">Worker Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter worker name"
                value={formData.name}
                onChange={(e) => setFormData({
                  ...formData,
                  name: e.target.value
                })}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">Role</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter role"
                value={formData.role}
                onChange={(e) => setFormData({
                  ...formData,
                  role: e.target.value
                })}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">Phone</label>
              <input
                type="tel"
                className="form-control"
                placeholder="Enter 10-digit phone number"
                value={formData.phone}
                onChange={(e) => setFormData({
                  ...formData,
                  phone: e.target.value
                })}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">Project</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter project name"
                value={formData.project}
                onChange={(e) => setFormData({
                  ...formData,
                  project: e.target.value
                })}
                required
              />
            </div>

            <button className="btn btn-primary" type="submit">
              {editIndex !== null ? 'Update Worker' : 'Save Worker'}
            </button>

            <button
              type="button"
              className="btn btn-secondary ms-2"
              onClick={handleCancel}
            >
              Cancel
            </button>

          </form>
        </div>
      )}

      {/* Workers Display */}
      {!showForm && (
        <table
          className="table table-secondary m-0 align-middle mt-3"
          style={{ '--bs-table-bg': '#eff2f7' }}
        >
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Phone</th>
              <th>Project</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {workers.map((worker, index) => (
              <tr key={worker._id}>
                <td>{worker.name}</td>
                <td>{worker.role}</td>
                <td>{worker.phone}</td>
                <td>{worker.project}</td>

                <td>
                  <span
                    className="me-3"
                    style={{
                      cursor: 'pointer',
                      color: '#a87900',
                      fontWeight: '600'
                    }}
                    onClick={() => handleEdit(worker, index)}
                  >
                    Edit
                  </span>

                  <span
                    className="text-danger"
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleDelete(index)}
                  >
                    Delete
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
