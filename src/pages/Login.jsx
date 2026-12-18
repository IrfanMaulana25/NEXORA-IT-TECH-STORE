
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setLoading(true)

    try {
      const { data, error } = await login(
        email.trim(),
        password
      )

      if (error) {
        setErrorMessage(error.message)
        return
      }

      if (data?.user) {
        // Redirect awal setelah login berhasil.
        // Pengarahan berdasarkan role akan kita sempurnakan
        // setelah integrasi ProtectedRoute.
        navigate('/')
      }
    } catch {
      setErrorMessage(
        'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-soft-white flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">

        <div className="mb-8 text-center">
          <Link
            to="/"
            className="text-3xl font-extrabold tracking-tight text-forest"
          >
            NEXORA
          </Link>

          <h1 className="mt-8 text-3xl font-bold text-charcoal">
            Welcome Back
          </h1>

          <p className="mt-2 text-secondary">
            Sign in to continue shopping at NEXORA.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-border bg-white p-7 shadow-sm space-y-5"
        >
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-charcoal"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              required
              disabled={loading}
              className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none transition focus:border-forest disabled:opacity-60"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-charcoal"
              >
                Password
              </label>

              <Link
                to="/forgot-password"
                className="text-sm font-medium text-forest hover:text-fresh"
              >
                Forgot Password?
              </Link>
            </div>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              disabled={loading}
              className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none transition focus:border-forest disabled:opacity-60"
            />
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-danger"
            >
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-forest px-5 py-3 font-semibold text-white transition hover:bg-fresh disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>

          <p className="text-center text-sm text-secondary">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-forest hover:text-fresh"
            >
              Create Account
            </Link>
          </p>
        </form>

        <p className="mt-6 text-center text-xs text-secondary">
          Your technology, your choice.
        </p>
      </div>
    </main>
  )
}

export default Login
