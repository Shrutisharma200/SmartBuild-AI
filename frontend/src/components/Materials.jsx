import { useEffect, useState } from 'react'

export default function Materials() {

  // 1. States
  const [showForm, setShowForm] = useState(false)
  const [materialName, setMaterialname] = useState('')
  const [quantity, setQuantity] = useState('')
  const [unit, setUnit] = useState('')
  const [cost, setCost] = useState('')
  const [materials, setMaterials] = useState([])
  const [editIndex, setEditIndex] = useState(null)

  // 2. Get Materials
  useEffect(() => {
    fetch('https://smartbuild-ai-backend.onrender.com/api/materials', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch materials')
        }
        return res.json()
      })
      .then(data => setMaterials(data.materials || []))
      .catch(err => {
        console.error(err)
        alert('Unable to load materials.')
      })
  }, [])

  // 3. Reset Form
  const resetForm = () => {
    setMaterialname('')
    setQuantity('')
    setUnit('')
    setCost('')
    setEditIndex(null)
  }

  // 4. Save Material
  const handleSave = async (e) => {
    e.preventDefault()

    const cleanedName = materialName.trim()
    const cleanedUnit = unit.trim()
    const numericQuantity = Number(quantity)
    const numericCost = Number(cost)

    if (!cleanedName || !cleanedUnit || quantity === '' || cost === '') {
      alert('Please fill all fields.')
      return
    }

    if (!Number.isFinite(numericQuantity) || numericQuantity <= 0) {
      alert('Quantity must be greater than 0.')
      return
    }

    if (!Number.isFinite(numericCost) || numericCost <= 0) {
      alert('Cost must be greater than 0.')
      return
    }

    const newMaterial = {
      materialName: cleanedName,
      quantity: numericQuantity,
      unit: cleanedUnit,
      cost: numericCost
    }

    try {
      if (editIndex !== null) {
        const response = await fetch(
          `https://smartbuild-ai-backend.onrender.com/api/materials/${materials[editIndex]._id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(newMaterial)
          }
        )

        if (!response.ok) {
          throw new Error('Failed to update material')
        }

        const data = await response.json()

        const updatedMaterials = [...materials]
        updatedMaterials[editIndex] = data.material
        setMaterials(updatedMaterials)

      } else {
        const response = await fetch('https://smartbuild-ai-backend.onrender.com/api/materials', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(newMaterial)
        })

        if (!response.ok) {
          throw new Error('Failed to save material')
        }

        const data = await response.json()
        setMaterials([...materials, data.material])
      }

      resetForm()
      setShowForm(false)

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 5. Delete Material
  const handleDelete = async (index) => {
    try {
      const response = await fetch(
        `https://smartbuild-ai-backend.onrender.com/api/materials/${materials[index]._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete material')
      }

      setMaterials(materials.filter((_, i) => i !== index))

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 6. Edit Material
  const handleEdit = (index) => {
    const material = materials[index]

    setMaterialname(material.materialName)
    setQuantity(material.quantity)
    setUnit(material.unit)
    setCost(material.cost)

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
        Track construction materials, quantities, and usage.
      </h4>

      <br />

      {/* Add Button */}
      <button
        className="btn text-dark mb-2 fw-bold"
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
        Add Material
      </button>

      {/* Form Card */}
      {showForm && (
        <div
          className="card shadow-lg border-0 rounded-4 p-4 mt-2"
          style={{ backgroundColor: '#eff2f7' }}
        >
          <form onSubmit={handleSave}>

            <label className="form-label fw-bold">
              Material Name
            </label>
            <input
              type="text"
              className="form-control mb-3"
              placeholder="Enter Material Name"
              value={materialName}
              onChange={(e) => setMaterialname(e.target.value)}
              required
            />

            <label className="form-label fw-bold">
              Quantity
            </label>
            <input
              type="number"
              min="0"
              step="any"
              className="form-control mb-3"
              placeholder="Enter Quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />

            <label className="form-label fw-bold">
              Unit
            </label>
            <input
              type="text"
              className="form-control mb-3"
              placeholder="Unit (e.g. Bags)"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              required
            />

            <label className="form-label fw-bold">
              Cost
            </label>
            <input
              type="number"
              min="0"
              step="any"
              className="form-control mb-3"
              placeholder="Enter Cost"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              required
            />

            <button
              type="submit"
              className="btn btn-success mb-3"
            >
              {editIndex !== null ? 'Update Material' : 'Save Material'}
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

      {/* Materials Display */}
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
                <th>Material</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Cost</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {materials.map((material, index) => (
                <tr key={material._id}>
                  <td>{material.materialName}</td>
                  <td>{material.quantity}</td>
                  <td>{material.unit}</td>
                  <td>
                    ₹{Number(material.cost).toLocaleString('en-IN')}
                  </td>

                  <td>
                    <span
                      className="fw-semibold"
                      style={{ color: '#a87900', cursor: 'pointer' }}
                      role="button"
                      onClick={() => handleEdit(index)}
                    >
                      Edit
                    </span>

                    <span
                      className="text-danger fw-semibold ms-3"
                      role="button"
                      onClick={() => handleDelete(index)}
                    >
                      Delete
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
