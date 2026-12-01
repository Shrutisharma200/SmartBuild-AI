import { useRef } from 'react'

export default function Sidebar({
  activePage,
  setActivePage,
  user,
  setUser,
  collapsed,
  onLogout
}) {

  const photoInputRef = useRef(null)

  const handlePhotoChange = async (e) => {
    const photo = e.target.files[0]

    if (!photo) return

    const formData = new FormData()
    formData.append('photo', photo)

    try {
      const response = await fetch(
        'https://smartbuild-ai-backend.onrender.com/api/auth/update-photo',
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: formData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.message)
        return
      }

      setUser(data.user)
      localStorage.setItem('user', JSON.stringify(data.user))

      alert('Profile photo updated successfully!')
    } catch {
      alert('Photo update failed')
    }

    e.target.value = ''
  }

  return (
    <div
      className={`sidebar text-white p-4 d-flex flex-column flex-shrink-0 ${collapsed ? 'd-none' : ''}`}
      style={{
        width: '220px',
        minHeight: '100vh',
        overflowY: 'auto'
      }}
    >
      <h4>Workspace</h4>
      <hr className="border-light opacity-50" />

      {/* Navigation */}
      <div className="d-flex flex-column gap-3">
        {[
          'Dashboard',
          'Projects',
          'Contractors',
          'Workers',
          'Tasks',
          'Materials',
          'Expenses',
          'Documents',
          'Daily Reports',
          'AI Insights'
        ].map(page => (
          <p
            key={page}
            className={`nav-link fw-bold ${activePage === page ? 'active' : ''}`}
            onClick={() => setActivePage(page)}
          >
            {page}
          </p>
        ))}
      </div>

      {/* User Profile & Logout */}
      <div className="mt-auto pt-4 border-top border-secondary">

        <input
          type="file"
          accept="image/*"
          ref={photoInputRef}
          onChange={handlePhotoChange}
          style={{ display: 'none' }}
        />

        <div className="d-flex align-items-center gap-2 mb-3">

          <div
            onClick={() => photoInputRef.current.click()}
            style={{ cursor: 'pointer' }}
            title="Change profile photo"
          >
            {user?.photo ? (
              <img
                src={`https://smartbuild-ai-backend.onrender.com/uploads/${user.photo}`}
                alt="Profile"
                className="rounded-circle"
                style={{
                  width: '38px',
                  height: '38px',
                  objectFit: 'cover'
                }}
              />
            ) : (
              <div
                className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center"
                style={{
                  width: '38px',
                  height: '38px'
                }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div style={{ minWidth: 0 }}>
            <p className="mb-0 fw-bold text-truncate">
              {user?.name}
            </p>

            <small className="text-secondary text-truncate d-block">
              {user?.email}
            </small>
          </div>

        </div>

        <p
          className="nav-link text-danger fw-bold mb-0"
          style={{ cursor: 'pointer' }}
          onClick={onLogout}
        >
          ↪ Logout
        </p>

      </div>
    </div>
  )
}
