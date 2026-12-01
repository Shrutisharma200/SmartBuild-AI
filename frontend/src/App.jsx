import { useState, useEffect, useRef } from 'react'
import './App.css'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Projects from './components/Projects'
import Contractors from './components/Contractors'
import Workers from './components/Workers'
import Tasks from './components/Tasks'
import Materials from './components/Materials'
import Expenses from './components/Expenses'
import Documents from './components/Documents'
import DailyReports from './components/DailyReports'
import AIInsights from './components/AIInsights'
import Login from './components/Login'
import Signup from './components/Signup'
import EditProfile from './components/EditProfile'
import ChangePassword from './components/ChangePassword'

function App() {

  const [activePage, setActivePage] = useState('Dashboard')
  const [taskFilter, setTaskFilter] = useState('All')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [authpage, setAuthPage] = useState('login')
  const [projects, setProjects] = useState([])

  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem('token')
  )

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('user')) || null
  )

  const mainContentRef = useRef(null)
  const [mainContentHeight, setMainContentHeight] = useState(0)

  // Login
  const [showLoginPopup, setShowLoginPopup] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  // Profile Popups
  const [showProfilePopup, setShowProfilePopup] = useState(false)
  const [profileError, setProfileError] = useState('')

  // Password Popups
  const [showPasswordPopup, setShowPasswordPopup] = useState(false)
  const [passwordError, setPasswordError] = useState('')


  // Fetch Projects
  useEffect(() => {
    if (!isLoggedIn) return

    fetch('https://smartbuild-ai-backend.onrender.com/api/projects', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(async res => {
        const data = await res.json()

        if (!res.ok) {
          throw new Error(data.message || 'Failed to fetch projects')
        }

        setProjects(Array.isArray(data) ? data : data.projects || [])
      })
      .catch(err => console.log('Projects Error:', err.message))

  }, [isLoggedIn])


  // Observe Main Content Height
  useEffect(() => {
    const element = mainContentRef.current
    if (!element) return

    const observe = new ResizeObserver(() => {
      setMainContentHeight(element.offsetHeight)
    })

    observe.observe(element)
    setMainContentHeight(element.offsetHeight)

    return () => observe.disconnect()
  }, [])


  // Login Popup Timer
  useEffect(() => {
    if (!showLoginPopup) return

    const timer = setTimeout(() => {
      setShowLoginPopup(false)
    }, 3000)

    return () => clearTimeout(timer)
  }, [showLoginPopup])


  // Profile Success Popup Timer
  useEffect(() => {
    if (!showProfilePopup) return

    const timer = setTimeout(() => {
      setShowProfilePopup(false)
    }, 3000)

    return () => clearTimeout(timer)
  }, [showProfilePopup])


  // Profile Error Popup Timer
  useEffect(() => {
    if (!profileError) return

    const timer = setTimeout(() => {
      setProfileError('')
    }, 3000)

    return () => clearTimeout(timer)
  }, [profileError])


  // Password Success Popup Timer
  useEffect(() => {
    if (!showPasswordPopup) return

    const timer = setTimeout(() => {
      setShowPasswordPopup(false)
    }, 3000)

    return () => clearTimeout(timer)
  }, [showPasswordPopup])


  // Password Error Popup Timer
  useEffect(() => {
    if (!passwordError) return

    const timer = setTimeout(() => {
      setPasswordError('')
    }, 3000)

    return () => clearTimeout(timer)
  }, [passwordError])


  // Login / Signup
  if (!isLoggedIn) {
    return (
      <div>
        {authpage === 'login'
          ? (
            <Login
              onLogin={() => {
                setUser(JSON.parse(localStorage.getItem('user')))
                setIsLoggedIn(true)
                setShowLoginPopup(true)
              }}
              onSignup={() => setAuthPage('signup')}
            />
          )
          : (
            <Signup
              onLogin={() => {
                setUser(JSON.parse(localStorage.getItem('user')))
                setActivePage('Dashboard')
                setIsLoggedIn(true)
                setShowLoginPopup(true)
              }}
            />
          )
        }
      </div>
    )
  }


  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setIsLoggedIn(false)
    setAuthPage('login')
  }


  return (
    <div className='container-fluid px-0 min-vh-100 overflow-x-hidden'>

      {/* Login Success Popup */}
      {showLoginPopup && (
        <div
          className="position-fixed top-25 start-50 translate-middle-x alert alert-success shadow-lg text-center p-4"
          style={{
            zIndex: 1500,
            width: '250px',
            fontSize: '15px',
            borderRadius: '15px'
          }}
        >
          <h4 className="mb-2">✓ Login Successful!</h4>
        </div>
      )}


      {/* Profile Success Popup */}
      {showProfilePopup && (
        <div
          className="position-fixed top-25 start-50 translate-middle-x alert alert-success shadow-lg text-center p-4"
          style={{
            zIndex: 1500,
            width: '300px',
            fontSize: '15px',
            borderRadius: '15px'
          }}
        >
          <h4 className="mb-2">✓ Profile Updated!</h4>
          <p className="mb-0">Your profile has been saved.</p>
        </div>
      )}


      {/* Profile Error Popup */}
      {profileError && (
        <div
          className="position-fixed top-25 start-50 translate-middle-x alert alert-danger shadow-lg text-center p-4"
          style={{
            zIndex: 1500,
            width: '300px',
            fontSize: '15px',
            borderRadius: '15px'
          }}
        >
          <h5 className="mb-2">✕ Update Failed!</h5>
          <p className="mb-0">{profileError}</p>
        </div>
      )}


      {/* Password Success Popup */}
      {showPasswordPopup && (
        <div
          className="position-fixed top-25 start-50 translate-middle-x alert alert-success shadow-lg text-center p-4"
          style={{
            zIndex: 1500,
            width: '300px',
            fontSize: '15px',
            borderRadius: '15px'
          }}
        >
          <h5 className="mb-2">✓ Password Changed!</h5>
          <p className="mb-0">Your password has been updated.</p>
        </div>
      )}


      {/* Password Error Popup */}
      {passwordError && (
        <div
          className="position-fixed top-25 start-50 translate-middle-x alert alert-danger shadow-lg text-center p-4"
          style={{
            zIndex: 1500,
            width: '300px',
            fontSize: '15px',
            borderRadius: '15px'
          }}
        >
          <h5 className="mb-2">✕ Password Update Failed!</h5>
          <p className="mb-0">{passwordError}</p>
        </div>
      )}


      {/* Navbar */}
      <div
        className="d-flex justify-content-between align-items-center position-fixed top-0 start-0 w-100 px-3"
        style={{
          background: 'linear-gradient(180deg, #172d4a, #10162d)',
          height: '70px',
          zIndex: 1000
        }}
      >

        {/* Logo */}
        <img
          src="/smartbuild.logo.png"
          alt="SmartBuild-AI Logo"
          style={{
            height: '65px',
            width: '180px',
            objectFit: 'contain'
          }}
        />


        {/* Menu and Page Title */}
        <div className="d-flex align-items-center gap-3">

          <button
            className="btn btn-outline-light"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title="Toggle Sidebar"
          >
            ☰
          </button>


          {/* Profile Dropdown */}
          <div className="dropdown">

            <button
              className="btn btn-outline-light btn-sm dropdown-toggle"
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <i className="bi bi-person-circle me-2"></i>
              Profile
            </button>

            {profileOpen && (
              <div className="dropdown-menu show dropdown-menu-end">

                <button
                  className="dropdown-item"
                  onClick={() => {
                    setProfileOpen(false)
                    setActivePage('Edit Profile')
                  }}
                >
                  Edit Profile
                </button>

                <button
                  className="dropdown-item"
                  onClick={() => {
                    setProfileOpen(false)
                    setActivePage('Change Password')
                  }}
                >
                  Change Password
                </button>

              </div>
            )}

          </div>


          <span className='text-white-50 small ms-2'>
            {new Date().toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            })}
          </span>

        </div>
      </div>


      {/* Sidebar and Main Content */}
      <div
        className="d-flex flex-grow-1"
        style={{
          paddingTop: '70px',
          minHeight: '100vh'
        }}
      >

        {/* Sidebar */}
        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          collapsed={sidebarCollapsed}
          height={mainContentHeight}
          user={user}
          setUser={setUser}
          onLogout={handleLogout}
        />


        {/* Main Content Area */}
        <div
          className="flex-grow-1 d-flex flex-column"
          style={{ minWidth: 0 }}
        >

          {/* Page Content */}
          <div
            ref={mainContentRef}
            className="main-content flex-grow-1 p-4"
            style={{
              minWidth: 0,
              backgroundImage: "linear-gradient(rgba(12,25,45,0.25), rgba(12,25,45,0.25)), url('/ai-construction-bg.png')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              backgroundAttachment: 'fixed'
            }}
          >
            {activePage !== 'Dashboard' && (
              <div className="d-flex align-items-center gap-3 mb-4">

                {['Projects', 'Contractors', 'Workers', 'Tasks', 'Materials', 'Expenses', 'Documents', 'Daily Reports', 'AI Insights', 'Edit Profile', 'Change Password'].includes(activePage) && (
                  <button
                    onClick={() => setActivePage('Dashboard')}
                    className="btn p-0 border-0 bg-transparent"
                    style={{
                      fontSize: '28px',
                      color: '#172d4a',
                      cursor: 'pointer'
                    }}
                  >
                    ←
                  </button>
                )}

                <h3 className="text-dark fw-bold mb-0">
                  {activePage}
                </h3>

              </div>
            )}


            {/* Dashboard */}
            {activePage === 'Dashboard' && (
              <div id="home">
                <Dashboard
                  projects={projects}
                  setActivePage={setActivePage}
                  setTaskFilter={setTaskFilter}
                />
              </div>
            )}


            {/* About Page */}
            {activePage === 'About' && (
              <section className="p-4">
                <h3>About SmartBuild-AI</h3>
                <br />

                <p>
                  SmartBuild-AI is a smart construction project
                  management platform designed to simplify and
                  organize construction work.
                </p>

                <p>
                  It helps manage projects, workers, contractors,
                  daily tasks, materials, expenses, and reports
                  from a single dashboard.
                </p>

                <p>
                  Our goal is to make construction management
                  easier, more organized, and more efficient.
                </p>
              </section>
            )}


            {/* Contact Page */}
            {activePage === 'Contact' && (
              <section className="p-4">
                <h3>Contact for help</h3>
                <br />

                <p>
                  Have questions or feedback about SmartBuild-AI?
                  We would love to hear from you.
                </p>

                <p>
                  You can reach out to us for project-related
                  queries, suggestions, or support.
                </p>

                <p>
                  Your feedback helps us improve the platform
                  and make construction management easier.
                </p>
              </section>
            )}


            {/* Other Pages */}
            {activePage === 'Projects' && (
              <Projects setActivePage={setActivePage} />
            )}

            {activePage === 'Contractors' && <Contractors />}
            {activePage === 'Workers' && <Workers />}
            {activePage === 'Tasks' && <Tasks filterStatus={taskFilter} />}
            {activePage === 'Materials' && <Materials />}
            {activePage === 'Expenses' && <Expenses />}
            {activePage === 'Documents' && <Documents />}
            {activePage === 'Daily Reports' && <DailyReports />}

            {activePage === 'AI Insights' && (
              <AIInsights setActivePage={setActivePage} />
            )}


            {/* Edit Profile */}
            {activePage === 'Edit Profile' && (
              <EditProfile
                user={user}
                setUser={setUser}
                setActivePage={setActivePage}

                onProfileUpdated={() => {
                  setProfileError('')
                  setShowProfilePopup(true)
                }}

                onProfileError={(message) => {
                  setShowProfilePopup(false)
                  setProfileError(message)
                }}
              />
            )}


            {/* Change Password */}
            {activePage === 'Change Password' && (
              <ChangePassword
                onPasswordChanged={() => {
                  setPasswordError('')
                  setShowPasswordPopup(true)
                  setActivePage('Dashboard')
                }}
                onPasswordError={(message) => {
                  setShowPasswordPopup(false)
                  setPasswordError(message)
                }}
              />
            )}

          </div>
        </div>
      </div>
    </div>
  )
}

export default App
