
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts'

import { useEffect, useState } from 'react'
import ProjectMap from './ProjectMap'

export default function Dashboard({
  projects = [],
  setActivePage,
  setTaskFilter
}) {
  const [workers, setWorkers] = useState([])
  const [tasks, setTasks] = useState([])
  const [expenses, setExpenses] = useState([])
  const [materials, setMaterials] = useState([])

  // Fetch Dashboard Data
  useEffect(() => {
    const token = localStorage.getItem('token')

    fetch('https://smartbuild-ai-backend.onrender.com/api/workers', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setWorkers(data.workers || []))
      .catch(err => console.log(err))

    fetch('https://smartbuild-ai-backend.onrender.com/api/task', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setTasks(data.tasks || []))
      .catch(err => console.log(err))

    fetch('https://smartbuild-ai-backend.onrender.com/api/expenses', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setExpenses(data.expenses || []))
      .catch(err => console.log(err))

    fetch('https://smartbuild-ai-backend.onrender.com/api/materials', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setMaterials(data.materials || []))
      .catch(err => console.log(err))
  }, [])

  // Navigation
  const goToPage = page => {
    if (typeof setActivePage === 'function') {
      setActivePage(page)
    }
  }

  const openTaskList = status => {
    if (typeof setTaskFilter === 'function') {
      setTaskFilter(status)
    }

    goToPage('Tasks')
  }

  const handleCardKeyDown = (event, action) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      action()
    }
  }

  // Currency Format
  const formatAmount = amount =>
    Number(amount || 0).toLocaleString('en-IN')

  // Budget Calculation
  const totalBudget = projects.reduce(
    (total, project) => total + (Number(project.budget) || 0),
    0
  )

  const totalExpenses = expenses.reduce(
    (total, expense) =>
      total + (Number(expense.amount) || 0),
    0
  )

  const remainingBudget = totalBudget - totalExpenses

  // Project Progress Data
  const progressData = projects.map(project => ({
    name: project.name,
    progress: Number(project.progress || 0)
  }))

  // Upcoming Tasks
  const upcomingTasks = tasks
    .filter(task => task.status === 'Pending')
    .slice(0, 3)

  // Completed Tasks
  const completedTasks = tasks
    .filter(task => task.status === 'Completed')
    .slice(0, 3)

  // Monthly Expenses Data
  const expenseData = []

  expenses.forEach(expense => {
    const date = new Date(expense.date)

    if (isNaN(date.getTime())) return

    const month = date.toLocaleString('en-US', {
      month: 'short',
      year: 'numeric'
    })

    const existingMonth = expenseData.find(
      item => item.month === month
    )

    if (existingMonth) {
      existingMonth.expenses += Number(expense.amount) || 0
    } else {
      expenseData.push({
        month,
        date: new Date(date.getFullYear(), date.getMonth(), 1),
        expenses: Number(expense.amount) || 0
      })
    }
  })

  expenseData.sort((a, b) => a.date - b.date)

  // Common Card Style
  const cardStyle = {
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '14px',
    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)'
  }

  // Summary Card Style
  const summaryCardStyle = {
    ...cardStyle,
    borderLeft: '4px solid #ff813d',
    cursor: 'pointer',
    transition: '0.2s'
  }

  return (
    <div
      className="container-fluid px-3 px-lg-4 py-3"
      style={{
        backgroundColor: '#f4f6f8',
        minHeight: '100vh'
      }}
    >

      {/* Dashboard Header */}
      <div
        className="p-3 p-lg-4 mb-3 rounded-3"
        style={{
          backgroundColor: '#eef2f6',
          border: '1px solid #e5e7eb'
        }}
      >
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">

          <div>
            <small
              className="fw-semibold"
              style={{
                color: '#64748b',
                letterSpacing: '1px'
              }}
            >
              WORKSPACE / OVERVIEW
            </small>

            <h2
              className="fw-bold mt-2 mb-2"
              style={{ color: '#1e293b' }}
            >
              Dashboard Overview
            </h2>

            <p className="mb-0 text-secondary">
              Welcome to your construction management dashboard.
            </p>
          </div>

          <span
            className="px-3 py-2 rounded-3 fw-semibold"
            style={{
              backgroundColor: '#fff0e6',
              color: '#ff813d',
              fontSize: '13px'
            }}
          >
            Project Management Workspace
          </span>

        </div>
      </div>

      {/* Dashboard Summary Cards */}
      <div className="row g-3 mb-4">

        {/* Total Projects */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div
            className="card p-3 h-100"
            style={summaryCardStyle}
            role="button"
            tabIndex={0}
            onClick={() => goToPage('Projects')}
            onKeyDown={e =>
              handleCardKeyDown(e, () => goToPage('Projects'))
            }
          >
            <p className="text-secondary fw-semibold mb-2">
              Total Projects
            </p>

            <h3 className="fw-bold mb-1" style={{ color: '#1e293b' }}>
              {projects.length}
            </h3>

            <small className="text-secondary">
              View all projects
            </small>
          </div>
        </div>

        {/* Total Workers */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div
            className="card p-3 h-100"
            style={summaryCardStyle}
            role="button"
            tabIndex={0}
            onClick={() => goToPage('Workers')}
            onKeyDown={e =>
              handleCardKeyDown(e, () => goToPage('Workers'))
            }
          >
            <p className="text-secondary fw-semibold mb-2">
              Total Workers
            </p>

            <h3 className="fw-bold mb-1" style={{ color: '#1e293b' }}>
              {workers.length}
            </h3>

            <small className="text-secondary">
              View workforce
            </small>
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div
            className="card p-3 h-100"
            style={summaryCardStyle}
            role="button"
            tabIndex={0}
            onClick={() => openTaskList('Pending')}
            onKeyDown={e =>
              handleCardKeyDown(e, () => openTaskList('Pending'))
            }
          >
            <p className="text-secondary fw-semibold mb-2">
              Pending Tasks
            </p>

            <h3 className="fw-bold mb-1" style={{ color: '#1e293b' }}>
              {tasks.filter(task => task.status === 'Pending').length}
            </h3>

            <small className="text-secondary">
              View pending tasks
            </small>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div
            className="card p-3 h-100"
            style={summaryCardStyle}
            role="button"
            tabIndex={0}
            onClick={() => goToPage('Expenses')}
            onKeyDown={e =>
              handleCardKeyDown(e, () => goToPage('Expenses'))
            }
          >
            <p className="text-secondary fw-semibold mb-2">
              Total Expenses
            </p>

            <h3 className="fw-bold mb-1" style={{ color: '#1e293b' }}>
              ₹{formatAmount(totalExpenses)}
            </h3>

            <small className="text-secondary">
              View expense records
            </small>
          </div>
        </div>

      </div>

      {/* Main Dashboard Content */}
      <div className="row g-3">

        {/* Left Section */}
        <div className="col-12 col-xl-8">

          {/* Project Progress */}
          <div
            className="card p-3 p-lg-4 mb-3"
            style={cardStyle}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold mb-1">
                  Project Progress
                </h5>

                <small className="text-secondary">
                  Progress overview of your projects
                </small>
              </div>

              <span
                className="badge rounded-pill"
                style={{
                  backgroundColor: '#fff0e6',
                  color: '#ff813d'
                }}
              >
                Overview
              </span>
            </div>

            {progressData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart
                  data={progressData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e5e7eb"
                  />

                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    interval="preserveStartEnd"
                  />

                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="progress"
                    name="Progress"
                    fill="#ff813d"
                    barSize={45}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-5 text-secondary">
                No project progress data available
              </div>
            )}
          </div>

          {/* Project Locations Map */}
          <div className="mb-3">
            <ProjectMap projects={projects} />
          </div>

          {/* Monthly Expenses */}
          <div
            className="card p-3 p-lg-4"
            style={{
              ...cardStyle,
              height: '300px',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div className="mb-2">
              <h5 className="fw-bold mb-1">
                Monthly Expenses
              </h5>

              <small className="text-secondary">
                Monthly expense tracking
              </small>
            </div>

            <div style={{ flex: 1, minHeight: 250 }}>
              {expenseData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={expenseData}
                    margin={{ top: 10, right: 15, left: 5, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e5e7eb"
                    />

                    <XAxis
                      dataKey="month"
                      tick={{ fill: '#64748b', fontSize: 12 }}
                      interval="preserveStartEnd"
                    />

                    <YAxis
                      width={65}
                      tick={{ fill: '#64748b', fontSize: 12 }}
                    />

                    <Tooltip
                      formatter={value => `₹${formatAmount(value)}`}
                    />

                    <Line
                      type="monotone"
                      dataKey="expenses"
                      name="Expenses"
                      stroke="#ff813d"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-5 text-secondary">
                  No monthly expense data available
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Section */}
        <div className="col-12 col-xl-4">

          {/* Upcoming Tasks */}
          <div
            className="card p-3 mb-3"
            style={{
              ...cardStyle,
              cursor: 'pointer'
            }}
            role="button"
            tabIndex={0}
            onClick={() => openTaskList('Pending')}
            onKeyDown={e =>
              handleCardKeyDown(e, () => openTaskList('Pending'))
            }
          >
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h5 className="fw-bold mb-0">
                Upcoming Tasks
              </h5>

              <span
                className="badge rounded-pill"
                style={{
                  backgroundColor: '#fff0e6',
                  color: '#ff813d'
                }}
              >
                {tasks.filter(task => task.status === 'Pending').length} Pending
              </span>
            </div>

            {upcomingTasks.length > 0 ? (
              <ul className="list-group list-group-flush">
                {upcomingTasks.map(task => (
                  <li
                    key={task._id}
                    className="list-group-item px-0 d-flex justify-content-between align-items-center"
                    style={{
                      backgroundColor: 'transparent',
                      borderColor: '#edf0f3'
                    }}
                  >
                    <span className="text-dark">
                      {task.taskName}
                    </span>

                    <span className="badge bg-warning text-dark">
                      Pending
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-secondary mt-3 mb-1">
                No pending tasks
              </p>
            )}

            <small style={{ color: '#ff813d' }} className="mt-2">
              View all pending tasks →
            </small>
          </div>

          {/* Completed Tasks */}
          <div
            className="card p-3 mb-3"
            style={{
              ...cardStyle,
              cursor: 'pointer'
            }}
            role="button"
            tabIndex={0}
            onClick={() => openTaskList('Completed')}
            onKeyDown={e =>
              handleCardKeyDown(e, () => openTaskList('Completed'))
            }
          >
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h5 className="fw-bold mb-0">
                Completed Tasks
              </h5>

              <span className="badge bg-success">
                {tasks.filter(task => task.status === 'Completed').length}
              </span>
            </div>

            {completedTasks.length > 0 ? (
              <ul className="list-group list-group-flush">
                {completedTasks.map(task => (
                  <li
                    key={task._id}
                    className="list-group-item px-0 d-flex justify-content-between align-items-center"
                    style={{
                      backgroundColor: 'transparent',
                      borderColor: '#edf0f3'
                    }}
                  >
                    <span className="text-dark">
                      {task.taskName}
                    </span>

                    <span className="badge bg-success">
                      Completed
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-secondary mt-3 mb-1">
                No completed tasks
              </p>
            )}

            <small style={{ color: '#ff813d' }} className="mt-2">
              View completed tasks →
            </small>
          </div>

          {/* Expense Summary */}
          <div
            className="card p-3 p-md-4 mb-3"
            style={cardStyle}
          >
            <h5 className="fw-bold mb-3">
              Expense Summary
            </h5>

            <div className="d-flex justify-content-between mb-3">
              <span className="text-secondary">
                Total Expenses
              </span>

              <strong>
                ₹{formatAmount(totalExpenses)}
              </strong>
            </div>

            <div className="d-flex justify-content-between mb-3">
              <span className="text-secondary">
                Budget
              </span>

              <strong>
                ₹{formatAmount(totalBudget)}
              </strong>
            </div>

            <hr />

            <div className="d-flex justify-content-between align-items-center">
              <span className="fw-semibold">
                Remaining Budget
              </span>

              <strong
                className={
                  remainingBudget >= 0
                    ? 'text-success'
                    : 'text-danger'
                }
              >
                {remainingBudget < 0
                  ? `-₹${formatAmount(Math.abs(remainingBudget))}`
                  : `₹${formatAmount(remainingBudget)}`}
              </strong>
            </div>
          </div>

          {/* Material Usage */}
          <div
            className="card p-3"
            style={{
              ...cardStyle,
              cursor: 'pointer'
            }}
            role="button"
            tabIndex={0}
            onClick={() => goToPage('Materials')}
            onKeyDown={e =>
              handleCardKeyDown(e, () => goToPage('Materials'))
            }
          >
            <h5 className="fw-bold mb-1">
              Material Usage
            </h5>

            <small className="text-secondary">
              Recently added materials
            </small>

            <div className="mt-3">
              {materials.length > 0 ? (
                materials.slice(0, 4).map(material => (
                  <div
                    key={material._id}
                    className="d-flex justify-content-between align-items-center py-3 border-bottom"
                  >
                    <div>
                      <div className="fw-semibold text-dark">
                        {material.materialName}
                      </div>

                      <small className="text-secondary">
                        Quantity
                      </small>
                    </div>

                    <div className="text-end">
                      <strong>
                        {material.quantity} {material.unit}
                      </strong>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-secondary mt-3">
                  No materials available
                </p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
