import { useState } from 'react'

function EditProfile({
  user,
  setUser,
  setActivePage,
  onProfileUpdated,
  onProfileError
}) {
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [loading, setLoading] = useState(false)

  const handleUpdate = async (e) => {
    e.preventDefault()

    if (!name.trim() || !email.trim()) {
      onProfileError('Please fill all fields.')
      return
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email.trim())) {
      onProfileError('Please enter a valid email address.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        'https://smartbuild-ai-backend.onrender.com/api/auth/update-profile',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim()
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Profile update failed')
      }

      if (!data.user) {
        throw new Error('Updated user data not received.')
      }

      localStorage.setItem('user', JSON.stringify(data.user))
      setUser(data.user)
      setActivePage('Dashboard')
      onProfileUpdated()

    } catch (error) {
      console.error(error)
      onProfileError(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container p-4">
      <div
        className="card p-4 shadow"
        style={{ maxWidth: '500px' }}
      >
        <h4 className="mb-4">Edit Profile</h4>

        <form onSubmit={handleUpdate}>
          <label className="form-label">Name</label>

          <input
            type="text"
            className="form-control mb-3"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label className="form-label">Email</label>

          <input
            type="email"
            className="form-control mb-3"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button
            type="submit"
            className="btn text-white"
            style={{ backgroundColor: '#ff813d' }}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default EditProfile
