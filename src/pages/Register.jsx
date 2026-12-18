
import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'

function Register() {
  const { register } = useAuth()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    setErrorMessage('')
    setSuccessMessage('')

    if (password.length < 6) {
      setErrorMessage('Password must contain at least 6 characters.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await register(
        fullName.trim(),
        email.trim(),
        password
      )

      if (error) {
        setErrorMessage(error.message)
        return
      }

      if (data?.user && !data.session) {
        setSuccessMessage(
          'Account created! Please check your email and confirm your account before signing in.'
        )
      } else if (data?.user) {
        setSuccessMessage(
          'Account created successfully! You can now sign in.'
        )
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
            Create Account
          </h1>

          <p className="mt-2 text-secondary">
            Join NEXORA and discover your next technology.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-border bg-white p-7 shadow-sm space-y-5"
        >
          <div>
            <label
              htmlFor="fullName"
              className="mb-2 block text-sm font-semibold text-charcoal"
            >
              Full Name
            </label>

            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              required
              disabled={loading}
              className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none transition focus:border-forest disabled:opacity-60"
            />
          </div>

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
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-charcoal"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Create a password"
              autoComplete="new-password"
              minLength={6}
              required
              disabled={loading}
              className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none transition focus:border-forest disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-semibold text-charcoal"
            >
              Confirm Password
            </label>

            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm your password"
              autoComplete="new-password"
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

          {successMessage && (
            <div
              role="status"
              className="rounded-lg bg-green-50 p-3 text-sm text-forest"
            >
              {successMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-forest px-5 py-3 font-semibold text-white transition hover:bg-fresh disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

          <p className="text-center text-sm text-secondary">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-forest hover:text-fresh"
            >
              Sign In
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

export default Register
