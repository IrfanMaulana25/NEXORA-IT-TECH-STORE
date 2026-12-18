
import { NavLink, Outlet } from 'react-router'

import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  ChartNoAxesCombined,
  Store,
  LogOut,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

const navigation = [
  {
    label: 'Dashboard',
    path: '/admin',
    icon: LayoutDashboard,
  },
  {
    label: 'Products & Categories',
    path: '/admin/products',
    icon: Package,
  },
  {
    label: 'Orders',
    path: '/admin/orders',
    icon: ShoppingBag,
  },
  {
    label: 'Sales Reports',
    path: '/admin/reports',
    icon: ChartNoAxesCombined,
  },
]

function AdminLayout() {
  const { profile, logout } = useAuth()

  async function handleLogout() {
    const { error } = await logout()

    if (error) {
      alert(error.message)
    }
  }

  return (
    <div className="min-h-screen bg-soft-white md:flex">

      {/* Sidebar */}
      <aside className="flex w-full flex-col border-r border-border bg-white md:fixed md:inset-y-0 md:w-64">

        {/* Brand */}
        <div className="flex h-20 items-center gap-3 border-b border-border px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-forest text-white">
            <Store size={21} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-forest">
              NEXORA
            </h1>

            <p className="text-xs text-secondary">
              Store Administration
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-5 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-secondary">
            Main Menu
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/admin'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-forest text-white'
                        : 'text-secondary hover:bg-soft-white hover:text-forest'
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Admin Account */}
        <div className="mt-auto border-t border-border p-5">
          <div className="mb-4">
            <p className="text-sm font-semibold text-charcoal">
              {profile?.full_name || 'Administrator'}
            </p>

            <p className="mt-1 text-xs text-secondary">
              {profile?.email || 'Admin Account'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-danger transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1 md:ml-64">

        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-border bg-white px-6 md:px-8">
          <div>
            <p className="text-sm font-medium text-charcoal">
              Administration Panel
            </p>

            <p className="text-xs text-secondary">
              Manage your NEXORA store
            </p>
          </div>

          <span className="rounded-full bg-green-50 px-4 py-2 text-xs font-semibold text-forest">
            Administrator
          </span>
        </header>

        {/* Page Content */}
        <main className="p-5 md:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  )
}

export default AdminLayout
