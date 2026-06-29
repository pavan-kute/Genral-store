import { useState } from 'react'

function RegisterPage({ onSubmit, onSignIn }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'client',
    shopName: '',
  })
  const [message, setMessage] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = onSubmit(form)
    if (result?.ok) return
    setMessage(result?.message || 'Unable to create account.')
  }

  return (
    <main className="auth-shell register-shell">
      <form className="auth-card register-card" onSubmit={handleSubmit}>
        <h1>Create your account</h1>
        <p>Register a separate Seller or Client login.</p>

        <label>Full name</label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          autoComplete="name"
        />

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
          autoComplete="new-password"
        />

        <label>Confirm password</label>
        <input
          type="password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          required
          autoComplete="new-password"
        />

        <label>Account type</label>
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="client">Client</option>
          <option value="seller">Seller</option>
        </select>

        {form.role === 'seller' && (
          <>
            <label>Shop name</label>
            <input
              type="text"
              name="shopName"
              value={form.shopName}
              onChange={handleChange}
              placeholder="Shop name"
              required
            />
          </>
        )}

        {message && <p className="auth-message">{message}</p>}

        <button type="submit" className="auth-btn">
          Register
        </button>

        <p className="auth-switch">
          Already have an account?
          <button type="button" onClick={onSignIn}>
            Sign in
          </button>
        </p>
      </form>
    </main>
  )
}

export default RegisterPage
