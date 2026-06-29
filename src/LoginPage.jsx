import { useState } from 'react'

const initial = { email: '', password: '' }

function LoginPage({ users, onSubmit, onCreate }) {
  const [form, setForm] = useState(initial)
  const [message, setMessage] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = onSubmit(form)
    if (result?.ok) return
    setMessage(result?.message || 'Unable to sign in.')
  }

  return (
    <main className="auth-shell">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Welcome back</h1>
        <p>Sign in as Seller or Client using your account.</p>

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          required
          autoComplete="email"
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          required
          autoComplete="current-password"
        />

        {message && <p className="auth-message">{message}</p>}

        <button type="submit" className="auth-btn">
          Login
        </button>

        <p className="auth-switch">
          New here?
          <button type="button" onClick={onCreate}>
            Create account
          </button>
        </p>

        <div className="user-hint">
          {users && users.length > 0 && (
            <>
              <p>Existing accounts:</p>
              <ul>
                {users.map((user) => (
                  <li key={user.email}>{user.email} — {user.role}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </form>
    </main>
  )
}

export default LoginPage
