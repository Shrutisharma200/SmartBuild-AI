import { useState } from 'react'

function Login({ onLogin, onSignup }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()

    if (!email.trim() || !password) {
      alert('Please fill all fields')
      return
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email.trim())) {
      alert('Please enter a valid email address')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        'https://smartbuild-ai-backend.onrender.com/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: email.trim(),
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed')
      }

      if (!data.token || !data.user) {
        throw new Error('Invalid login response from server')
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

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
          width: '500px',
          maxWidth: '100%',
          borderRadius: '15px',
          backgroundColor: 'rgba(6, 10, 20, 0.85)',
          color: 'white'
        }}
      >
        <h3 className="text-center fw-bold mb-1">
          SmartBuild-AI
        </h3>

        <p className="text-center text-white mb-4 fw-bold">
          Smart Construction Project Management
        </p>

        <h2 className="text-center fw-semibold mb-4">
          Welcome Back
        </h2>

        <form onSubmit={handleLogin}>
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
            required
          />

          <button
            type="submit"
            className="btn w-100 mb-3 text-white fw-bold"
            style={{
              backgroundColor: '#ff813d',
              borderColor: '#ff813d'
            }}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="text-center mb-0 text-white fw-bold">
          Don't have an account?

          <button
            className="btn btn-link text-primary text-decoration-none fw-bold"
            onClick={onSignup}
            disabled={loading}
          >
            Signup
          </button>
        </p>
      </div>
    </div>
  )
}

export default Login
