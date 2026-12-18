
import { useState } from 'react'
import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
} from 'react-router'

import {
  ShoppingCart,
  Menu,
  X,
  Zap,
  ShieldCheck,
  Truck,
  Headphones,
  ArrowRight,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

function CustomerLayout() {
  const {
    user,
    profile,
    isAuthenticated,
    logout,
  } = useAuth()

  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleLogout() {
    const { error } = await logout()

    if (error) {
      console.error('Logout failed:', error.message)
      return
    }

    setMenuOpen(false)
    navigate('/login', { replace: true })
  }

  const navLinkClass = ({ isActive }) =>
    `relative rounded-full px-4 py-2.5 text-sm font-semibold transition-all ${
      isActive
        ? 'bg-green-50 text-forest'
        : 'text-secondary hover:bg-soft-white hover:text-forest'
    }`

  return (
    <div className="min-h-screen bg-white text-charcoal">

      {/* Announcement Bar */}
      <div className="bg-forest px-4 py-2.5 text-center text-xs font-medium text-white">
        <span className="inline-flex items-center justify-center gap-2">
          <Zap size={13} className="text-green-300" />
          Discover your next technology upgrade with NEXORA.
          <Link
            to="/products"
            className="ml-1 hidden font-bold text-green-200 hover:text-white sm:inline"
          >
            Shop Now →
          </Link>
        </span>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-50 border-b border-border/80 bg-white/95 shadow-sm backdrop-blur-xl">

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 lg:px-8">

          {/* Brand */}
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-white shadow-sm transition group-hover:bg-fresh">
              <Zap size={21} fill="currentColor" />
            </div>

            <div>
              <span className="block text-xl font-extrabold tracking-tight text-forest">
                NEXORA
              </span>
              <span className="hidden text-[9px] font-semibold tracking-[0.2em] text-secondary sm:block">
                TECHNOLOGY MARKETPLACE
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">

            <NavLink
              to="/"
              end
              className={navLinkClass}
            >
              Home
            </NavLink>

            <NavLink
              to="/products"
              className={navLinkClass}
            >
              Products
            </NavLink>

            {isAuthenticated && (
              <NavLink
                to="/my-orders"
                className={navLinkClass}
              >
                My Orders
              </NavLink>
            )}

          </nav>

          {/* Desktop Account Actions */}
          <div className="hidden items-center gap-4 md:flex">

            {isAuthenticated ? (
              <>
                <Link
                  to="/cart"
                  aria-label="Shopping Cart"
                  className="group relative flex h-10 w-10 items-center justify-center rounded-xl border border-border text-secondary transition hover:border-forest hover:bg-green-50 hover:text-forest"
                >
                  <ShoppingCart size={20} />
                </Link>

                <div className="hidden border-l border-border pl-4 text-right xl:block">
                  <p className="max-w-36 truncate text-sm font-bold text-charcoal">
                    {profile?.full_name || 'Customer'}
                  </p>

                  <p className="max-w-36 truncate text-xs text-secondary">
                    {user?.email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:border-red-200 hover:bg-red-50 hover:text-danger"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-soft-white hover:text-forest"
                >
                  Sign In
                </Link>

                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-fresh hover:shadow-md"
                >
                  Create Account
                  <ArrowRight size={15} />
                </Link>
              </>
            )}

          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border text-charcoal transition hover:bg-soft-white md:hidden"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <X size={21} />
            ) : (
              <Menu size={21} />
            )}
          </button>

        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div className="border-t border-border bg-white px-5 py-5 shadow-lg md:hidden">

            <nav className="flex flex-col gap-2">

              <NavLink
                to="/"
                end
                onClick={() => setMenuOpen(false)}
                className={navLinkClass}
              >
                Home
              </NavLink>

              <NavLink
                to="/products"
                onClick={() => setMenuOpen(false)}
                className={navLinkClass}
              >
                Products
              </NavLink>

              {isAuthenticated ? (
                <>
                  <Link
                    to="/cart"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-charcoal hover:bg-soft-white"
                  >
                    <ShoppingCart size={18} />
                    Shopping Cart
                  </Link>

                  <Link
                    to="/my-orders"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-semibold text-charcoal hover:bg-soft-white"
                  >
                    My Orders
                  </Link>

                  <div className="my-2 rounded-xl bg-soft-white p-4">
                    <p className="text-sm font-bold text-charcoal">
                      {profile?.full_name || 'Customer'}
                    </p>

                    <p className="mt-1 break-all text-xs text-secondary">
                      {user?.email}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-danger transition hover:bg-red-50"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-semibold text-forest hover:bg-soft-white"
                  >
                    Sign In
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl bg-forest px-4 py-3 text-center text-sm font-bold text-white"
                  >
                    Create Account
                  </Link>
                </>
              )}

            </nav>

          </div>
        )}

      </header>

      {/* Page Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-border bg-[#f8faf9]">

        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">

            {/* Brand */}
            <div className="lg:col-span-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-white">
                  <Zap size={21} fill="currentColor" />
                </div>

                <span className="text-2xl font-extrabold tracking-tight text-forest">
                  NEXORA
                </span>
              </Link>

              <p className="mt-5 max-w-sm text-sm leading-7 text-secondary">
                Your Technology, Your Choice. Discover reliable
                technology products and build a setup that works
                for your everyday needs.
              </p>
            </div>

            {/* Explore */}
            <div>
              <h3 className="font-bold text-charcoal">
                Explore
              </h3>

              <div className="mt-5 flex flex-col gap-3">
                <Link
                  to="/"
                  className="text-sm text-secondary transition hover:text-forest"
                >
                  Home
                </Link>

                <Link
                  to="/products"
                  className="text-sm text-secondary transition hover:text-forest"
                >
                  All Products
                </Link>

                <Link
                  to="/my-orders"
                  className="text-sm text-secondary transition hover:text-forest"
                >
                  My Orders
                </Link>
              </div>
            </div>

            {/* Benefits */}
            <div>
              <h3 className="font-bold text-charcoal">
                Shopping Benefits
              </h3>

              <div className="mt-5 flex flex-col gap-4">

                <div className="flex items-center gap-3 text-sm text-secondary">
                  <Truck size={18} className="shrink-0 text-forest" />
                  Reliable Delivery
                </div>

                <div className="flex items-center gap-3 text-sm text-secondary">
                  <ShieldCheck size={18} className="shrink-0 text-forest" />
                  Quality Products
                </div>

                <div className="flex items-center gap-3 text-sm text-secondary">
                  <Headphones size={18} className="shrink-0 text-forest" />
                  Customer Support
                </div>

              </div>
            </div>

          </div>

          {/* Copyright */}
          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-border pt-6 text-xs text-secondary sm:flex-row sm:items-center">

            <p>
              © 2026 NEXORA. All rights reserved.
            </p>

            <p>
              Your Technology, Your Choice.
            </p>

          </div>

        </div>

      </footer>

    </div>
  )
}

export default CustomerLayout
