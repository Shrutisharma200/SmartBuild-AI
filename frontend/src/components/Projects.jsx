import { useState, useEffect } from 'react'

export default function Projects({ setActivePage }) {

  // 1. States
  const [projectName, setProjectName] = useState('')
  const [projectLocation, setProjectLocation] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [projects, setProjects] = useState([])
  const [editIndex, setEditIndex] = useState(null)
  const [progress, setProgress] = useState('')
  const [status, setStatus] = useState('Pending')
  const [budget, setBudget] = useState('')

  // 2. Get Projects
  useEffect(() => {
    fetch('https://smartbuild-ai-backend.onrender.com/api/projects', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch projects')
        }
        return res.json()
      })
      .then(data => {
        setProjects(Array.isArray(data) ? data : data.projects || [])
      })
      .catch(err => {
        console.error(err)
        alert('Unable to load projects.')
      })
  }, [])

  // 3. Reset Form
  const resetForm = () => {
    setProjectName('')
    setProjectLocation('')
    setEditIndex(null)
    setProgress('')
    setStatus('Pending')
    setBudget('')
  }

  // 4. Save Project
  const handleSaveProject = async () => {
    const trimmedName = projectName.trim()
    const trimmedLocation = projectLocation.trim()

    if (!trimmedName || !trimmedLocation) {
      alert('Please enter project name and location.')
      return
    }
    if (budget === '' || !Number.isFinite(Number(budget)) || Number(budget) <= 0) {
      alert('Please enter a valid project budget.')
      return
    }

    if (
      progress === '' ||
      !Number.isFinite(Number(progress)) ||
      Number(progress) < 0 ||
      Number(progress) > 100
    ) {
      alert('Project progress must be between 0 and 100.')
      return
    }

    const isDuplicate = projects.some((project, index) => {
      return (
        index !== editIndex &&
        project.name.toLowerCase() === trimmedName.toLowerCase() &&
        project.location.toLowerCase() === trimmedLocation.toLowerCase()
      )
    })

    if (isDuplicate) {
      alert('This project already exists!')
      return
    }

    const newProject = {
      name: trimmedName,
      location: trimmedLocation,
      progress: Number(progress),
      status: status,
      budget: Number(budget)
    }

    try {
      if (editIndex !== null) {
        const response = await fetch(
          `https://smartbuild-ai-backend.onrender.com/api/projects/${projects[editIndex]._id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(newProject)
          }
        )

        if (!response.ok) {
          alert('Failed to update project.')
          return
        }

        const data = await response.json()

        const updatedProjects = [...projects]
        updatedProjects[editIndex] = data.project
        setProjects(updatedProjects)

      } else {
        const response = await fetch('https://smartbuild-ai-backend.onrender.com/api/projects', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(newProject)
        })

        if (!response.ok) {
          alert('Failed to add project.')
          return
        }

        const data = await response.json()
        setProjects([...projects, data.project || data])
      }

      resetForm()
      setShowForm(false)

    } catch (error) {
      console.error(error)
      alert('Something went wrong. Please try again.')
    }
  }

  // 5. Delete Project
  const handleDeleteProject = async (index) => {
    try {
      const response = await fetch(
        `https://smartbuild-ai-backend.onrender.com/api/projects/${projects[index]._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      )

      if (!response.ok) {
        alert('Failed to delete project.')
        return
      }

      const updatedProjects = projects.filter((_, i) => i !== index)
      setProjects(updatedProjects)

    } catch (error) {
      console.error(error)
      alert('Something went wrong while deleting project.')
    }
  }

  // 6. Edit Project
  const handleEditProject = (index) => {
    const selectedProject = projects[index]

    setProjectName(selectedProject.name)
    setProjectLocation(selectedProject.location)
    setProgress(selectedProject.progress ?? '')
    setStatus(selectedProject.status || 'Pending')
    setBudget(selectedProject.budget ?? '')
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
    <div>

      {/* Description */}
      <h4 className="text-dark fw-bold">
        Manage your construction project here.
      </h4>

      {/* Add Button */}
      <button
        className="btn text-dark fw-bold mt-2"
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
        Add Project
      </button>

      {/* Form */}
      {showForm && (
        <div
          className="card shadow-lg border-0 rounded-4 p-3 mt-3"
          style={{ backgroundColor: '#eff2f7' }}
        >
          <h4>
            {editIndex !== null ? 'Edit Project' : 'Add New Project'}
          </h4>

          <div className="mb-3">
            <label className="form-label">Project Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter project name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Project Location</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter project location"
              value={projectLocation}
              onChange={(e) => setProjectLocation(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Project Budget (₹)</label>
            <input
              type="number"
              className="form-control"
              placeholder="Enter project budget"
              min="1"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Project Progress (%)</label>
            <input
              type="number"
              className="form-control"
              placeholder='Enter progress'
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(e.target.value)}
            />
          </div>

          {/* Project Status */}
          <div className="mb-3">
            <label className="form-label">Project Status</label>
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Pending">Pending</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="d-flex gap-2">
            <button
              className="btn btn-primary"
              onClick={handleSaveProject}
            >
              {editIndex !== null ? 'Update Project' : 'Save Project'}
            </button>

            <button
              className="btn btn-secondary"
              onClick={handleCancel}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Projects Display */}
      {!showForm && (
        <div className="card p-3 mt-3 shadow-sm border-0 rounded-4">
          <div className="row g-3">
            {projects.map((project, index) => (
              <div className="col-md-6" key={project._id}>
                <div
                  className="card p-3 h-100 shadow-lg rounded-4 border border-secondary text-dark"
                  style={{ backgroundColor: '#eff2f7' }}
                >
                  <h4>{project.name}</h4>
                  <p className="mb-0">{project.location}</p>

                  <div className="d-flex justify-content-between align-items-start mt-3">
                    <span
                      className={`fw-semibold ${project.status === 'Completed'
                          ? 'text-success'
                          : project.status === 'Ongoing'
                            ? 'text-primary'
                            : 'text-warning'
                        }`}
                    >
                      {project.status || 'Pending'}
                    </span>

                    <div className="d-flex flex-column align-items-end gap-2">
                      <button
                        className="btn btn-link p-0"
                        style={{
                          cursor: 'pointer',
                          color: '#a87900',
                          fontWeight: '600'
                        }}
                        onClick={() => handleEditProject(index)}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-link text-danger p-0"
                        onClick={() => handleDeleteProject(index)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}
