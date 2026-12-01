import { useState, useEffect } from 'react'

export default function Contractors() {

  // 1. States
  const [contractorName, setContractorName] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [phone, setPhone] = useState('')
  const [workType, setWorkType] = useState('')
  const [contractAmount, setContractAmount] = useState('')
  const [projectName, setProjectName] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [contractors, setContractors] = useState([])
  const [editIndex, setEditIndex] = useState(null)

  // 2. Get Contractors
  useEffect(() => {
    fetch('https://smartbuild-ai-backend.onrender.com/api/contractors', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch contractors')
        }
        return res.json()
      })
      .then(data => {
        setContractors(data.contractors || [])
      })
      .catch(err => {
        console.error(err)
        alert('Unable to load contractors.')
      })
  }, [])

  // 3. Reset Form
  const resetForm = () => {
    setContractorName('')
    setCompanyName('')
    setPhone('')
    setWorkType('')
    setContractAmount('')
    setProjectName('')
    setEditIndex(null)
  }

  // 4. Save Contractor
  const handleSave = async () => {

    if (
      !contractorName.trim() ||
      !companyName.trim() ||
      !phone.trim() ||
      !workType.trim() ||
      !contractAmount ||
      !projectName.trim()
    ) {
      alert('Please fill all fields')
      return
    }

    if (
      !Number.isFinite(Number(contractAmount)) ||
      Number(contractAmount) <= 0
    ) {
      alert('Contract amount must be greater than 0.')
      return
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
      alert('Please enter a valid 10-digit phone number.')
      return
    }

    const newContractor = {
      contractorName: contractorName.trim(),
      companyName: companyName.trim(),
      phone: phone.trim(),
      workType: workType.trim(),
      contractAmount: Number(contractAmount),
      projectName: projectName.trim()
    }

    try {
      if (editIndex !== null) {

        const response = await fetch(
          `https://smartbuild-ai-backend.onrender.com/api/contractors/${contractors[editIndex]._id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(newContractor)
          }
        )

        if (!response.ok) {
          throw new Error('Failed to update contractor')
        }

        const data = await response.json()

        const updatedContractors = [...contractors]
        updatedContractors[editIndex] = data.contractor
        setContractors(updatedContractors)

      } else {

        const response = await fetch('https://smartbuild-ai-backend.onrender.com/api/contractors', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(newContractor)
        })

        if (!response.ok) {
          throw new Error('Failed to save contractor')
        }

        const data = await response.json()
        setContractors([...contractors, data.contractor])
      }

      resetForm()
      setShowForm(false)

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 5. Delete Contractor
  const handleDelete = async (index) => {
    try {
      const response = await fetch(
        `https://smartbuild-ai-backend.onrender.com/api/contractors/${contractors[index]._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete contractor')
      }

      setContractors(contractors.filter((_, i) => i !== index))

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 6. Edit Contractor
  const handleEdit = (index) => {
    const selectedContractor = contractors[index]

    setContractorName(selectedContractor.contractorName)
    setCompanyName(selectedContractor.companyName)
    setPhone(selectedContractor.phone)
    setWorkType(selectedContractor.workType)
    setContractAmount(selectedContractor.contractAmount)
    setProjectName(selectedContractor.projectName)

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
        Manage contractor details, work assignments, and contract amounts.
      </h4>

      <br />

      {/* Add Button */}
      <button
        className="btn text-dark fw-bold"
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
        Add Contractor
      </button>

      {/* Form Card */}
      {showForm && (
        <div
          className="card shadow-lg border-0 rounded-4 p-4 mt-4"
          style={{ backgroundColor: '#eff2f7' }}
        >

          <div className="mb-3">
            <label className="form-label fw-bold">Contractor Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter contractor name"
              value={contractorName}
              onChange={(e) => setContractorName(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Company Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter company name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Phone</label>
            <input
              type="tel"
              className="form-control"
              placeholder="Enter phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Work Type</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Plumbing, Electrical"
              value={workType}
              onChange={(e) => setWorkType(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Contract Amount</label>
            <input
              type="number"
              className="form-control"
              placeholder="Enter contract amount"
              value={contractAmount}
              onChange={(e) => setContractAmount(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Project</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter project name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
          </div>

          <div>
            <button
              className="btn btn-primary"
              onClick={handleSave}
            >
              {editIndex !== null ? 'Update Contractor' : 'Save Contractor'}
            </button>

            <button
              className="btn btn-secondary ms-2"
              onClick={handleCancel}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Contractors Display */}
      {!showForm && (
        <table
          className="table table-secondary m-0 align-middle mt-4"
          style={{ '--bs-table-bg': '#eff2f7' }}
        >
          <thead>
            <tr>
              <th>Name</th>
              <th>Company</th>
              <th>Phone</th>
              <th>Work Type</th>
              <th>Contract Amount</th>
              <th>Project</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {contractors.map((contractor, index) => (
              <tr key={contractor._id}>
                <td>{contractor.contractorName}</td>
                <td>{contractor.companyName}</td>
                <td>{contractor.phone}</td>
                <td>{contractor.workType}</td>
                <td>₹{contractor.contractAmount}</td>
                <td>{contractor.projectName}</td>

                <td>
                  <span
                    className="me-3"
                    role="button"
                    style={{
                      cursor: 'pointer',
                      color: '#a87900',
                      fontWeight: '600'
                    }}
                    onClick={() => handleEdit(index)}
                  >
                    Edit
                  </span>

                  <span
                    className="text-danger"
                    role="button"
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
