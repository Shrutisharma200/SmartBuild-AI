import { useState, useEffect } from 'react'

export default function Tasks({ filterStatus = 'All' }) {

  // 1. States
  const [showForm, setShowForm] = useState(false)
  const [editIndex, setEditIndex] = useState(null)
  const [taskName, setTaskName] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [tasks, setTasks] = useState([])

  // 2. Get Tasks
  useEffect(() => {
    fetch('https://smartbuild-ai-backend.onrender.com/api/task', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch tasks')
        }
        return res.json()
      })
      .then(data => setTasks(data.tasks || []))
      .catch(err => {
        console.error(err)
        alert('Unable to load tasks.')
      })
  }, [])

  // 3. Filter Tasks
  const filteredTasks =
    filterStatus === 'All'
      ? tasks
      : tasks.filter(task => task.status === filterStatus)

  // 4. Reset Form
  const resetForm = () => {
    setTaskName('')
    setAssignedTo('')
    setDueDate('')
    setEditIndex(null)
  }

  // 5. Save Task - POST and PUT
  const handleSave = async (e) => {
    e.preventDefault()

    const cleanedTask = {
      taskName: taskName.trim(),
      assignedTo: assignedTo.trim(),
      dueDate
    }

    if (
      !cleanedTask.taskName ||
      !cleanedTask.assignedTo ||
      !cleanedTask.dueDate
    ) {
      alert('Please fill all fields.')
      return
    }

    if (new Date(cleanedTask.dueDate + 'T00:00:00') < new Date(new Date().toDateString())) {
      alert('Due date cannot be in the past.')
      return
    }

    try {
      if (editIndex !== null) {
        const response = await fetch(
          `https://smartbuild-ai-backend.onrender.com/api/task/${tasks[editIndex]._id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
              ...cleanedTask,
              status: tasks[editIndex].status
            })
          }
        )

        if (!response.ok) {
          throw new Error('Failed to update task')
        }

        const data = await response.json()

        const updatedTasks = [...tasks]
        updatedTasks[editIndex] = data.task
        setTasks(updatedTasks)

      } else {
        const response = await fetch('https://smartbuild-ai-backend.onrender.com/api/task', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            ...cleanedTask,
            status: 'Pending'
          })
        })

        if (!response.ok) {
          throw new Error('Failed to save task')
        }

        const data = await response.json()
        setTasks([...tasks, data.task])
      }

      resetForm()
      setShowForm(false)

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 6. Delete Task
  const handleDelete = async (index) => {
    const task = tasks[index]

    try {
      const response = await fetch(
        `https://smartbuild-ai-backend.onrender.com/api/task/${task._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete task')
      }

      setTasks(tasks.filter(t => t._id !== task._id))

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 7. Edit Task
  const handleEdit = (index) => {
    const task = filteredTasks[index]

    setTaskName(task.taskName)
    setAssignedTo(task.assignedTo)
    setDueDate(task.dueDate?.slice(0, 10) || '')
    setEditIndex(tasks.findIndex(t => t._id === task._id))
    setShowForm(true)
  }

  // 8. Toggle Task Status
  const handleComplete = async (index) => {
    const task = filteredTasks[index]

    const newStatus =
      task.status === 'Completed' ? 'Pending' : 'Completed'

    try {
      const response = await fetch(
        `https://smartbuild-ai-backend.onrender.com/api/task/${task._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            taskName: task.taskName,
            assignedTo: task.assignedTo,
            dueDate: task.dueDate,
            status: newStatus
          })
        }
      )

      if (!response.ok) {
        throw new Error('Failed to update task status')
      }

      const data = await response.json()

      setTasks(tasks.map(t =>
        t._id === task._id ? data.task : t
      ))

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 9. Cancel Form
  const handleCancel = () => {
    resetForm()
    setShowForm(false)
  }

  // 10. UI
  return (
    <>
      <h4 className="text-dark fw-bold">
        Create, assign, and track daily construction tasks.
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
        Add Task
      </button>

      {/* Form Card */}
      {showForm && (
        <div
          className="card shadow-lg border-0 rounded-4 p-4 mt-2"
          style={{ backgroundColor: '#eff2f7' }}
        >
          <form onSubmit={handleSave}>

            <div className="mb-3">
              <label className="form-label fw-bold">Task Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter task name"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">Assigned To</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter assigned person's name"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">Due Date</label>
              <input
                type="date"
                className="form-control"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>

            <button
              className="btn btn-primary mb-3"
              type="submit"
            >
              {editIndex !== null ? 'Update Task' : 'Save Task'}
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

      {/* Tasks Display */}
      {!showForm && (
        <table
          className="table table-secondary m-0 align-middle mt-3"
          style={{ '--bs-table-bg': '#eff2f7' }}
        >
          <thead>
            <tr>
              <th>Tasks</th>
              <th>Assigned To</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredTasks.map((task, index) => (
              <tr key={task._id}>
                <td>{task.taskName}</td>
                <td>{task.assignedTo}</td>
                <td>{task.dueDate?.slice(0, 10)}</td>

                <td>
                  <button
                    className={`btn btn-link p-0 ${
                      task.status === 'Completed'
                        ? 'text-success'
                        : 'text-primary'
                    }`}
                    onClick={() => handleComplete(index)}
                  >
                    {task.status === 'Completed'
                      ? 'Completed'
                      : 'Complete'}
                  </button>
                </td>

                <td>
                  <div className="d-flex align-items-center gap-3">
                    <button
                      className="btn btn-link p-0"
                      onClick={() => handleEdit(index)}
                      style={{
                        cursor: 'pointer',
                        color: '#a87900',
                        fontWeight: '600'
                      }}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-link p-0 text-danger"
                      onClick={() => handleDelete(tasks.findIndex(t => t._id === task._id))}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredTasks.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center text-muted py-3">
                  No {filterStatus === 'All' ? '' : filterStatus.toLowerCase() + ' '}tasks found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </>
  )
}
