
import { useEffect, useState } from 'react'
import {
  DollarSign,
  ShoppingBag,
  Clock,
  Package,
  AlertTriangle,
  RefreshCw,
  ArrowUpRight,
  CalendarDays,
  TrendingUp,
  CheckCircle2,
  XCircle,
  CircleDashed,
  Activity,
  ArrowRight,
} from 'lucide-react'

import { supabase } from '../lib/supabase'

const currencyFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

function formatCurrency(value) {
  return currencyFormatter.format(value || 0)
}

function formatDate(value) {
  return new Date(value).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getStatusStyle(status) {
  const styles = {
    completed: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    processing: 'bg-blue-50 text-blue-700 ring-blue-100',
    pending_payment: 'bg-amber-50 text-amber-700 ring-amber-100',
    cancelled: 'bg-red-50 text-red-700 ring-red-100',
    shipped: 'bg-violet-50 text-violet-700 ring-violet-100',
  }

  return styles[status] || 'bg-gray-100 text-gray-600 ring-gray-200'
}

function getStatusLabel(status) {
  return (status || 'unknown')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function AdminDashboard() {
  const [stats, setStats] = useState({
    revenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    activeProducts: 0,
    lowStock: 0,
  })

  const [recentOrders, setRecentOrders] = useState([])
  const [salesData, setSalesData] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  async function fetchDashboardData() {
    setLoading(true)
    setErrorMessage('')

    try {
      const [
        ordersResult,
        productsResult,
        recentResult,
      ] = await Promise.all([
        supabase
          .from('orders')
          .select(
            'id, total_amount, order_status, payment_status, created_at'
          ),

        supabase
          .from('products')
          .select('id, stock, is_active'),

        supabase
          .from('orders')
          .select(
            'id, order_number, recipient_name, total_amount, order_status, payment_status, created_at'
          )
          .order('created_at', { ascending: false })
          .limit(5),
      ])

      if (ordersResult.error) throw ordersResult.error
      if (productsResult.error) throw productsResult.error
      if (recentResult.error) throw recentResult.error

      const orders = ordersResult.data || []
      const products = productsResult.data || []

      const completedOrders = orders.filter(
        (order) =>
          order.payment_status === 'paid' &&
          order.order_status !== 'cancelled'
      )

      const revenue = completedOrders.reduce(
        (total, order) =>
          total + Number(order.total_amount || 0),
        0
      )

      const pendingOrders = orders.filter(
        (order) =>
          order.order_status === 'pending_payment' &&
          order.payment_status === 'unpaid'
      ).length

      const activeProducts = products.filter(
        (product) => product.is_active
      ).length

      const lowStock = products.filter(
        (product) =>
          product.is_active &&
          Number(product.stock) <= 5
      ).length

      setStats({
        revenue,
        totalOrders: orders.length,
        pendingOrders,
        activeProducts,
        lowStock,
      })

      setRecentOrders(recentResult.data || [])

      const today = new Date()
      const lastSevenDays = []

      for (let i = 6; i >= 0; i--) {
        const date = new Date(today)
        date.setHours(0, 0, 0, 0)
        date.setDate(date.getDate() - i)

        const nextDate = new Date(date)
        nextDate.setDate(nextDate.getDate() + 1)

        const dailyRevenue = completedOrders
          .filter((order) => {
            const orderDate = new Date(order.created_at)
            return orderDate >= date && orderDate < nextDate
          })
          .reduce(
            (total, order) =>
              total + Number(order.total_amount || 0),
            0
          )

        lastSevenDays.push({
          label: date.toLocaleDateString('id-ID', {
            weekday: 'short',
            day: 'numeric',
          }),
          revenue: dailyRevenue,
        })
      }

      setSalesData(lastSevenDays)
    } catch (error) {
      console.error('Dashboard loading failed:', error)
      setErrorMessage(
        error.message || 'Failed to load dashboard data.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const maxRevenue = Math.max(
    ...salesData.map((item) => item.revenue),
    1
  )

  const statCards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.revenue),
      description: 'Total pembayaran berhasil',
      icon: DollarSign,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      accent: 'border-l-emerald-500',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      description: 'Seluruh pesanan tercatat',
      icon: ShoppingBag,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      accent: 'border-l-blue-500',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders,
      description: 'Menunggu pembayaran',
      icon: Clock,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      accent: 'border-l-amber-500',
    },
    {
      label: 'Active Products',
      value: stats.activeProducts,
      description: 'Produk tersedia di toko',
      icon: Package,
      iconBg: 'bg-violet-50',
      iconColor: 'text-violet-600',
      accent: 'border-l-violet-500',
    },
  ]

  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <main className="min-h-screen bg-[#f5f8f6] px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-[1440px]">

        {/* Page Header */}
        <section className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Store Management
              </p>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#153d32] md:text-4xl">
              Dashboard Overview
            </h1>

            <p className="mt-2 text-sm text-gray-500 md:text-base">
              Welcome back, Administrator. Here's what's happening with your store.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 shadow-sm">
              <CalendarDays size={17} className="text-emerald-700" />
              <span>{currentDate}</span>
            </div>

            <button
              type="button"
              onClick={fetchDashboardData}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-[#174b3b] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#103a2d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh Data
            </button>
          </div>
        </section>

        {/* Error Message */}
        {errorMessage && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={19} />
            {errorMessage}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center shadow-sm">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-emerald-600"
            />
            <p className="mt-4 text-sm font-medium text-gray-500">
              Loading dashboard data...
            </p>
          </div>
        ) : (
          <>
            {/* Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statCards.map((card) => {
                const Icon = card.icon

                return (
                  <div
                    key={card.label}
                    className={`group rounded-2xl border border-gray-100 border-l-4 ${card.accent} bg-white p-5 shadow-[0_3px_15px_rgba(20,60,45,0.035)] transition duration-200 hover:-translate-y-1 hover:shadow-lg`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          {card.label}
                        </p>

                        <h2 className="mt-4 break-words text-2xl font-bold tracking-tight text-[#173e33]">
                          {card.value}
                        </h2>
                      </div>

                      <div className={`rounded-xl ${card.iconBg} p-3 ${card.iconColor} transition group-hover:scale-105`}>
                        <Icon size={22} strokeWidth={2} />
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <p className="text-xs text-gray-500">
                        {card.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </section>

            {/* Analytics Section */}
            <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">

              {/* Sales Chart */}
              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_3px_15px_rgba(20,60,45,0.035)] md:p-7 xl:col-span-2">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                        <Activity size={18} />
                      </div>
                      <h2 className="text-lg font-bold text-[#173e33]">
                        Sales Overview
                      </h2>
                    </div>

                    <p className="mt-2 text-sm text-gray-500">
                      Revenue performance over the last 7 days
                    </p>
                  </div>

                  <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                    Last 7 Days
                  </div>
                </div>

                <div className="mt-8">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400">
                        Total revenue
                      </p>
                      <p className="mt-1 text-xl font-bold text-[#173e33]">
                        {formatCurrency(
                          salesData.reduce(
                            (total, item) => total + item.revenue,
                            0
                          )
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                      <TrendingUp size={15} />
                      <span>Daily performance</span>
                    </div>
                  </div>

                  <div className="relative flex h-64 items-end gap-2 border-b border-gray-100 px-1 pb-2 sm:gap-4">
                    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-9">
                      {[1, 2, 3, 4].map((line) => (
                        <div
                          key={line}
                          className="w-full border-t border-dashed border-gray-100"
                        />
                      ))}
                    </div>

                    {salesData.map((item, index) => {
                      const height =
                        item.revenue > 0
                          ? Math.max(
                              (item.revenue / maxRevenue) * 100,
                              5
                            )
                          : 0

                      const isToday = index === salesData.length - 1

                      return (
                        <div
                          key={item.label}
                          className="relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-3"
                        >
                          <div className="flex h-full w-full items-end justify-center">
                            <div
                              title={`${item.label}: ${formatCurrency(item.revenue)}`}
                              className={`w-full max-w-14 rounded-t-lg transition-all duration-500 ${
                                isToday
                                  ? 'bg-[#174b3b]'
                                  : 'bg-emerald-400 hover:bg-emerald-500'
                              }`}
                              style={{
                                height: `${height}%`,
                                minHeight:
                                  item.revenue > 0 ? '5px' : '0',
                              }}
                            />
                          </div>

                          <span className={`whitespace-nowrap text-[10px] sm:text-xs ${
                            isToday
                              ? 'font-bold text-[#174b3b]'
                              : 'text-gray-400'
                          }`}>
                            {item.label}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  {salesData.every((item) => item.revenue === 0) && (
                    <p className="mt-4 text-center text-xs text-gray-400">
                      No revenue recorded during this period.
                    </p>
                  )}
                </div>
              </div>

              {/* Stock Alert */}
              <div className="relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_3px_15px_rgba(20,60,45,0.035)]">
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-amber-50/80" />

                <div className="relative">
                  <div className="flex items-center justify-between">
                    <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                      <AlertTriangle size={22} />
                    </div>

                    <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-700">
                      Inventory
                    </span>
                  </div>

                  <h2 className="mt-6 text-lg font-bold text-[#173e33]">
                    Stock Alert
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Products that need attention
                  </p>

                  <div className="mt-7 flex items-end gap-3">
                    <span className="text-5xl font-bold tracking-tight text-[#173e33]">
                      {stats.lowStock}
                    </span>
                    <span className="mb-2 text-sm text-gray-500">
                      Low stock products
                    </span>
                  </div>

                  <div className="mt-6 rounded-xl bg-amber-50/80 p-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        size={17}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />
                      <p className="text-xs leading-relaxed text-amber-800">
                        {stats.lowStock > 0
                          ? `${stats.lowStock} active product(s) have 5 units or fewer remaining. Consider restocking soon.`
                          : 'All active products currently have sufficient stock.'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">
                    <span className="text-xs text-gray-400">
                      Stock threshold: 5 units
                    </span>
                    <Package size={18} className="text-gray-300" />
                  </div>
                </div>
              </div>
            </section>

            {/* Recent Orders */}
            <section className="mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_3px_15px_rgba(20,60,45,0.035)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 md:px-7">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                      <ShoppingBag size={18} />
                    </div>
                    <h2 className="text-lg font-bold text-[#173e33]">
                      Recent Orders
                    </h2>
                  </div>

                  <p className="mt-2 text-sm text-gray-500">
                    Latest customer transactions
                  </p>
                </div>

                <span className="rounded-lg bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-500">
                  Latest 5 orders
                </span>
              </div>

              {recentOrders.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50 text-gray-400">
                    <ShoppingBag size={25} />
                  </div>
                  <p className="mt-4 font-semibold text-gray-700">
                    No orders yet
                  </p>
                  <p className="mt-1 text-sm text-gray-400">
                    Customer orders will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left">
                    <thead className="bg-[#f8faf9]">
                      <tr>
                        <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                          Order Number
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                          Recipient
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                          Date
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                          Total
                        </th>
                        <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                          Status
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {recentOrders.map((order) => (
                        <tr
                          key={order.id}
                          className="transition hover:bg-[#f9fbfa]"
                        >
                          <td className="px-6 py-5">
                            <span className="text-sm font-bold text-[#174b3b]">
                              {order.order_number}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <span className="text-sm font-medium text-gray-700">
                              {order.recipient_name}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <span className="text-xs text-gray-500">
                              {formatDate(order.created_at)}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <span className="text-sm font-semibold text-gray-800">
                              {formatCurrency(order.total_amount)}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(order.order_status)}`}>
                              {order.order_status === 'completed' && (
                                <CheckCircle2 size={13} />
                              )}
                              {order.order_status === 'cancelled' && (
                                <XCircle size={13} />
                              )}
                              {order.order_status === 'pending_payment' && (
                                <CircleDashed size={13} />
                              )}
                              {getStatusLabel(order.order_status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4 md:px-7">
                <p className="text-xs text-gray-400">
                  Showing the latest 5 transactions
                </p>
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  NEXORA Store Overview
                  <ArrowRight size={14} />
                </span>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  )
}

export default AdminDashboard
