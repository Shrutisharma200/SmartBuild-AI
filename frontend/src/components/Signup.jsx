import { useState } from 'react'

function Signup({ onLogin }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [photo, setPhoto] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSignup = async (e) => {
    e.preventDefault()

    if (!name.trim() || !email.trim() || !password) {
      alert('Please fill all fields')
      return
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email.trim())) {
      alert('Please enter a valid email address')
      return
    }

    if (password.length < 8) {
      alert('Password must be at least 8 characters')
      return
    }

    if (photo && !photo.type.startsWith('image/')) {
      alert('Please select a valid image')
      return
    }

    try {
      setLoading(true)

      const formData = new FormData()

      formData.append('name', name.trim())
      formData.append('email', email.trim())
      formData.append('password', password)

      if (photo) {
        formData.append('photo', photo)
      }

      const response = await fetch(
        'https://smartbuild-ai-backend.onrender.com/api/auth/signup',
        {
          method: 'POST',
          body: formData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Signup failed')
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user',JSON.stringify(data.user))

      alert('Signup successful!')
      onLogin()

    } catch (error) {
      console.error(error)
      alert(error.message || 'Server error. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-vh-100 d-flex justify-content-center align-items-center p-3"
      style={{
        backgroundImage: "linear-gradient(rgba(7,14,29,0.55), rgba(7,14,29,0.55)), url('/ai-background.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div
        className="card shadow-lg border-0 p-5"
        style={{
          width: '550px',
          maxWidth: '100%',
          borderRadius: '20px',
          backgroundColor: 'rgba(51, 54, 62, 0.85)',
          color: 'white'
        }}
      >
        <h3 className="text-center fw-bold mb-1">
          SmartBuild-AI
        </h3>

        <p className="text-center text-white mb-4">
          Smart Construction Project Management
        </p>

        <h2 className="text-center fw-semibold mb-4">
          Create Account
        </h2>

        <form onSubmit={handleSignup}>
          <label className="form-label fw-semibold">
            Full Name
          </label>

          <input
            type="text"
            className="form-control mb-3"
            placeholder="Enter Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label className="form-label fw-semibold">
            Profile Photo
          </label>

          <input
            type="file"
            className="form-control mb-3"
            accept="image/*"
            onChange={(e) => setPhoto(e.target.files[0] || null)}
          />

          <label className="form-label fw-semibold">
            Email Address
          </label>

          <input
            type="email"
            className="form-control mb-3"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label className="form-label fw-semibold">
            Password
          </label>

          <input
            type="password"
            className="form-control mb-3"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          <button
            type="submit"
            className="btn w-100 mb-3 text-white mt-3 fw-bold"
            style={{
              backgroundColor: '#ff813d',
              borderColor: '#ff813d'
            }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center mb-0 text-white fw-bold">
          Already Have an account?

          <button
            type="button"
            className="btn btn-link text-primary text-decoration-none fw-bold"
            onClick={onLogin}
            disabled={loading}
          >
            Login
          </button>
        </p>
      </div>
    </div>
  )
}

export default Signup
