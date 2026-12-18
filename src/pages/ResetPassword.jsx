
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { supabase } from '../lib/supabase'

function ResetPassword() {
  const navigate = useNavigate()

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
      setErrorMessage(
        'Password must contain at least 6 characters.'
      )
      return
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.updateUser({
        password,
      })

      if (error) {
        setErrorMessage(error.message)
        return
      }

      if (!data.user) {
        setErrorMessage(
          'Unable to update password. Please request a new recovery link.'
        )
        return
      }

      const { error: signOutError } = await supabase.auth.signOut()

      if (signOutError) {
        setErrorMessage(
          'Password updated, but signing out failed. Please sign in again.'
        )
        return
      }

      setSuccessMessage(
        'Your password has been updated successfully. Redirecting to login...'
      )

      setTimeout(() => {
        navigate('/login', { replace: true })
      }, 1500)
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
            Reset Password
          </h1>

          <p className="mt-2 text-secondary">
            Create a new password for your NEXORA account.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-border bg-white p-7 shadow-sm space-y-5"
        >
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-charcoal"
            >
              New Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your new password"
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
              Confirm New Password
            </label>

            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm your new password"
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
            {loading ? 'Updating Password...' : 'Update Password'}
          </button>

          <p className="text-center text-sm text-secondary">
            Remember your password?{' '}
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

export default ResetPassword
