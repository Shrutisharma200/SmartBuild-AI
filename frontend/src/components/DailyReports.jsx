import { useState, useEffect } from 'react'

export default function DailyReports() {

  // 1. States
  const [showForm, setShowForm] = useState(false)
  const [date, setDate] = useState('')
  const [summary, setSummary] = useState('')
  const [reportedBy, setReportedBy] = useState('')
  const [project, setProject] = useState('')
  const [editIndex, setEditIndex] = useState(null)
  const [reports, setReports] = useState([])
  const [aiLoading, setAiLoading] = useState(false)

  // 2. Get Daily Reports
  useEffect(() => {
    fetch('https://smartbuild-ai-backend.onrender.com/api/daily-reports', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch reports')
        }
        return res.json()
      })
      .then(data => {
        setReports(
          Array.isArray(data.dailyReports) ? data.dailyReports : []
        )
      })
      .catch(err => {
        console.error(err)
        alert('Unable to load daily reports.')
      })
  }, [])

  // 3. Reset Form
  const resetForm = () => {
    setDate('')
    setSummary('')
    setReportedBy('')
    setProject('')
    setEditIndex(null)
  }

  // 4. AI Summary
  const handleAISummary = async () => {
    if (!summary.trim()) {
      alert('Please enter a report first.')
      return
    }

    try {
      setAiLoading(true)

      const response = await fetch(
        'https://smartbuild-ai-backend.onrender.com/api/ai/summarize-report',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ report: summary.trim() })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'AI summarization failed')
      }

      if (!data.summary) {
        throw new Error('AI summary was not received.')
      }

      setSummary(data.summary.summary)

    } catch (error) {
      console.error(error)
      alert(error.message || 'AI summarization failed.')
    } finally {
      setAiLoading(false)
    }
  }

  // 5. Save Report
  const handleSave = async (e) => {
    e.preventDefault()

    const cleanedData = {
      date,
      summary: summary.trim(),
      reportedBy: reportedBy.trim(),
      project: project.trim()
    }

    if (
      !cleanedData.date ||
      !cleanedData.summary ||
      !cleanedData.reportedBy ||
      !cleanedData.project
    ) {
      alert('Please fill all fields.')
      return
    }

    try {
      if (editIndex !== null) {

        const response = await fetch(
          `https://smartbuild-ai-backend.onrender.com/api/daily-reports/${reports[editIndex]._id}`,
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
          throw new Error('Failed to update report')
        }

        const data = await response.json()
        const updatedReport = data.dailyReport || data.report

        if (!updatedReport) {
          throw new Error('Updated report not received from backend.')
        }

        const updatedReports = [...reports]
        updatedReports[editIndex] = updatedReport
        setReports(updatedReports)

      } else {

        const response = await fetch(
          'https://smartbuild-ai-backend.onrender.com/api/daily-reports',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(cleanedData)
          }
        )

        if (!response.ok) {
          throw new Error('Failed to save report')
        }

        const data = await response.json()
        const createdReport = data.dailyReport || data.report

        if (!createdReport) {
          throw new Error('Created report not received from backend.')
        }

        setReports([...reports, createdReport])
      }

      resetForm()
      setShowForm(false)

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 6. Delete Report
  const handleDelete = async (index) => {
    try {
      const response = await fetch(
        `https://smartbuild-ai-backend.onrender.com/api/daily-reports/${reports[index]._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete report')
      }

      setReports(reports.filter((_, i) => i !== index))

    } catch (error) {
      console.error(error)
      alert(error.message || 'Something went wrong.')
    }
  }

  // 7. Edit Report
  const handleEdit = (report, index) => {
    setDate(report.date?.slice(0, 10) || '')
    setSummary(report.summary)
    setReportedBy(report.reportedBy)
    setProject(report.project)
    setEditIndex(index)
    setShowForm(true)
  }

  // 8. Cancel Form
  const handleCancel = () => {
    resetForm()
    setShowForm(false)
  }

  // 9. UI
  return (
    <>
      <h4 className="text-dark fw-bold">
        Record daily construction progress, work completed, and site updates.
      </h4>

      <br />

      <button
        className="btn text-dark fw-bold mb-3"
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
        Add Report
      </button>

      {/* Form Card */}
      {showForm && (
        <div
          className="card shadow-lg border-0 rounded-4 p-4 mt-2"
          style={{ backgroundColor: '#eff2f7' }}
        >
          <h4 className="text-dark fw-bold mb-3">
            {editIndex !== null ? 'Edit Daily Report' : 'Add Daily Report'}
          </h4>

          <form onSubmit={handleSave}>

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
              Summary
            </label>
            <textarea
              className="form-control mb-3"
              placeholder="Write Summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows="3"
              required
            />

            <div className="mt-3 mb-3">
              <button
                type="button"
                onClick={handleAISummary}
                className="btn text-white fw-bold"
                style={{ backgroundColor: '#0b65f5', border: 'none' }}
                disabled={aiLoading}
              >
                ✨ {aiLoading ? 'Generating...' : 'Generate AI Summary'}
              </button>
            </div>

            <label className="form-label fw-bold">
              Reported By
            </label>
            <input
              type="text"
              className="form-control mb-3"
              placeholder="Enter Reported By"
              value={reportedBy}
              onChange={(e) => setReportedBy(e.target.value)}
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
              onChange={(e) => setProject(e.target.value)}
              required
            />

            <button
              type="submit"
              className="btn btn-success mb-3"
            >
              {editIndex !== null ? 'Update Report' : 'Save Report'}
            </button>

            <button
              type="button"
              className="btn btn-secondary ms-2 mb-3"
              onClick={handleCancel}
            >
              Cancel
            </button>

          </form>
        </div>
      )}

      {/* Reports Display */}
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
                <th>Date</th>
                <th>Summary</th>
                <th>Reported By</th>
                <th>Project</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {reports.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center">
                    No daily reports added yet.
                  </td>
                </tr>
              ) : (
                reports.map((report, index) => (
                  <tr key={report._id}>
                    <td>{report.date?.slice(0, 10)}</td>
                    <td>{report.summary}</td>
                    <td>{report.reportedBy}</td>
                    <td>{report.project}</td>

                    <td>
                      <span
                        className="me-3"
                        style={{
                          cursor: 'pointer',
                          color: '#a87900',
                          fontWeight: '600'
                        }}
                        onClick={() => handleEdit(report, index)}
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
