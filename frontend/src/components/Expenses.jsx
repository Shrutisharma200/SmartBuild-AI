import { useState, useEffect } from 'react'

export default function Expenses() {

  // 1. States
  const [showForm, setShowForm] = useState(false)
  const [expensesName, setExpensesName] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState('')
  const [project, setProject] = useState('')
  const [editIndex, setEditIndex] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [projects, setProjects] = useState([])


  // 2. Get Expenses
  useEffect(() => {
    fetch('https://smartbuild-ai-backend.onrender.com/api/expenses', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch expenses')
        }
        return res.json()
      })
      .then(data => setExpenses(data.expenses || []))
      .catch(err => {
        console.error(err)
        alert('Unable to load expenses.')
      })

    fetch('https://smartbuild-ai-backend.onrender.com/api/projects', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(res => res.json())
      .then(data => setProjects(Array.isArray(data) ? data : data.projects || []))
      .catch(err => console.error(err))
  }, [])

  // 3. Reset Form
  const resetForm = () => {
    setExpensesName('')
    setAmount('')
    setDate('')
    setProject('')
    setEditIndex(null)
  }

  // 4. Save Expenses
  const handleSave = async (e) => {
    e.preventDefault()

    const cleanedName = expensesName.trim()
    const cleanedProject = project.trim()
    const numericAmount = Number(amount)

    if (!cleanedName || !cleanedProject || !date || amount === '') {
      alert('Please fill all fields.')
      return
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      alert('Amount must be greater than 0.')
      return
    }

    const newExpenses = {
      expensesName: cleanedName,
      amount: numericAmount,
      date,
      project: cleanedProject
    }

    try {
      if (editIndex !== null) {

        const response = await fetch(
          `https://smartbuild-ai-backend.onrender.com/api/expenses/${expenses[editIndex]._id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(newExpenses)
          }
        )

        if (!response.ok) {
          throw new Error('Failed to update expense')
        }

        const data = await response.json()

        const updatedExpenses = [...expenses]
        updatedExpenses[editIndex] = data.expense
        setExpenses(updatedExpenses)

      } else {

        const response = await fetch('https://smartbuild-ai-backend.onrender.com/api/expenses', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(newExpenses)
        })

        if (!response.ok) {
          throw new Error('Failed to save expense')
        }

        const data = await response.json()
        setExpenses([...expenses, data.expenses])
      }

      resetForm()
      setShowForm(false)

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 5. Delete Expenses
  const handleDelete = async (index) => {
    try {
      const response = await fetch(
        `https://smartbuild-ai-backend.onrender.com/api/expenses/${expenses[index]._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete expense')
      }

      setExpenses(expenses.filter((_, i) => i !== index))

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 6. Edit Expenses
  const handleEdit = (index) => {
    const expense = expenses[index]

    setExpensesName(expense.expensesName)
    setAmount(expense.amount)
    setDate(expense.date?.slice(0, 10) || '')
    setProject(
      typeof expense.project === 'object'
        ? expense.project?._id || ''
        : expense.project || ''
    )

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
      <h4 className="text-dark fw-bold mb-2">
        Record and monitor construction and labour expenses.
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
        Add Expenses
      </button>

      {/* Form Card */}
      {showForm && (
        <div
          className="card shadow-lg border-0 rounded-4 p-4 mt-2"
          style={{ backgroundColor: '#eff2f7' }}
        >
          <form onSubmit={handleSave}>

            <label className="form-label fw-bold">
              Expenses Name
            </label>
            <input
              type="text"
              className="form-control mb-3"
              placeholder="Enter Expenses Name"
              value={expensesName}
              onChange={(e) => setExpensesName(e.target.value)}
              required
            />

            <label className="form-label fw-bold">
              Amount
            </label>
            <input
              type="number"
              min="0"
              step="any"
              className="form-control mb-3"
              placeholder="Enter Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />

            <label className="form-label fw-bold">
              Date
            </label>
            <input
              type="date"
              className="form-control mb-3"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />

            <label className="form-label fw-bold">
              Project Name
            </label>
            <select
              className="form-select mb-3"
              value={project}
              onChange={(e) => setProject(e.target.value)}
              required
            >
              <option value="">Select Project</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>


            <button
              type="submit"
              className="btn btn-success mb-3"
            >
              {editIndex !== null ? 'Update Expenses' : 'Save Expenses'}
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

      {/* Expenses Display */}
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
                <th>Expenses</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Project</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center">
                    No expenses added yet
                  </td>
                </tr>
              ) : (
                expenses.map((expense, index) => (
                  <tr key={expense._id}>
                    <td>{expense.expensesName}</td>
                    <td>
                      ₹{Number(expense.amount).toLocaleString('en-IN')}
                    </td>
                    <td>{expense.date?.slice(0, 10)}</td>
                    <td>
                      {typeof expense.project === 'object'
                        ? expense.project?.name || 'N/A'
                        : projects.find(p => p._id === expense.project)?.name || 'N/A'}
                    </td>

                    <td>
                      <span
                        className="me-3"
                        onClick={() => handleEdit(index)}
                        style={{
                          cursor: 'pointer',
                          color: '#a87900',
                          fontWeight: '600'
                        }}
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
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
