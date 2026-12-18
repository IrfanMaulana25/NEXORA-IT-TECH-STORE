
import { useEffect, useState } from 'react'
import {
  getAdminSalesReport,
} from '../services/adminReportService'

import {
  RefreshCw,
  TrendingUp,
  ShoppingBag,
  Wallet,
  ChartNoAxesCombined,
  ArrowUpRight,
  CalendarDays,
  ReceiptText,
  CircleDollarSign,
  ChartPie,
  AlertCircle,
  CheckCircle2,
  PackageCheck,
} from 'lucide-react'

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)
}

function formatDate(value) {
  if (!value) return '-'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '-'

  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function AdminReports() {
  const [report, setReport] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalCost: 0,
    grossProfit: 0,
    averageOrderValue: 0,
    orders: [],
  })

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  async function loadReport(isRefresh = false) {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const data = await getAdminSalesReport()
      setReport(data)
    } catch (err) {
      console.error('Failed to load sales report:', err)
      setError(err.message || 'Failed to load sales report.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadReport()
  }, [])

  const profitMargin =
    report.totalRevenue > 0
      ? (report.grossProfit / report.totalRevenue) * 100
      : 0

  const summaryCards = [
    {
      label: 'Total Revenue',
      value: formatRupiah(report.totalRevenue),
      description: 'Revenue from completed orders',
      icon: CircleDollarSign,
      iconStyle: 'bg-blue-50 text-blue-600',
      accent: 'border-l-blue-500',
    },
    {
      label: 'Total Orders',
      value: report.totalOrders,
      description: 'Paid and completed orders',
      icon: ShoppingBag,
      iconStyle: 'bg-violet-50 text-violet-600',
      accent: 'border-l-violet-500',
    },
    {
      label: 'Total Cost (COGS)',
      value: formatRupiah(report.totalCost),
      description: 'Total product cost',
      icon: Wallet,
      iconStyle: 'bg-amber-50 text-amber-600',
      accent: 'border-l-amber-500',
    },
    {
      label: 'Gross Profit',
      value: formatRupiah(report.grossProfit),
      description: 'Revenue minus product cost',
      icon: TrendingUp,
      iconStyle: 'bg-emerald-50 text-emerald-600',
      accent: 'border-l-emerald-500',
    },
  ]

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-[#f5f8f6]">
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <RefreshCw
            size={28}
            className="animate-spin text-emerald-700"
          />
        </div>
        <p className="text-sm font-medium text-gray-500">
          Loading sales reports...
        </p>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-[#f5f8f6] px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-[1500px] space-y-7">

        {/* PAGE HEADER */}
        <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Store Analytics
              </p>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#173e33] md:text-4xl">
              Sales Reports
            </h1>

            <p className="mt-2 text-sm text-gray-500 md:text-base">
              Monitor your NEXORA store sales performance.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadReport(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />
            {refreshing ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Unable to load report</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon

            return (
              <div
                key={card.label}
                className={`rounded-2xl border border-gray-100 border-l-4 ${card.accent} bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-500">
                      {card.label}
                    </p>

                    <h2 className="mt-3 break-words text-2xl font-bold tracking-tight text-[#173e33]">
                      {card.value}
                    </h2>

                    <p className="mt-2 text-xs text-gray-400">
                      {card.description}
                    </p>
                  </div>

                  <div className={`shrink-0 rounded-xl p-3 ${card.iconStyle}`}>
                    <Icon size={22} />
                  </div>
                </div>
              </div>
            )
          })}
        </section>

        {/* SALES OVERVIEW */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5 md:px-7">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                <ChartNoAxesCombined size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#173e33]">
                  Sales Overview
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Summary of completed and paid orders.
                </p>
              </div>
            </div>

            <div className="hidden rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 sm:block">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} />
                Sales Summary
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 md:p-7">
            {/* AVERAGE ORDER VALUE */}
            <div className="rounded-2xl border border-gray-100 bg-[#f8faf9] p-5">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <ReceiptText size={21} />
                </div>

                <ArrowUpRight
                  size={19}
                  className="text-gray-300"
                />
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                Average Order Value
              </p>

              <p className="mt-2 text-2xl font-bold tracking-tight text-[#173e33]">
                {formatRupiah(report.averageOrderValue)}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                Average revenue per completed order.
              </p>
            </div>

            {/* GROSS PROFIT MARGIN */}
            <div className="rounded-2xl border border-gray-100 bg-[#f8faf9] p-5">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                  <ChartPie size={21} />
                </div>

                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  Profit Margin
                </span>
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                Gross Profit Margin
              </p>

              <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-700">
                {profitMargin.toFixed(2)}%
              </p>

              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                  style={{
                    width: `${Math.min(Math.max(profitMargin, 0), 100)}%`,
                  }}
                />
              </div>

              <p className="mt-2 text-xs text-gray-400">
                Gross profit compared to total revenue.
              </p>
            </div>
          </div>

          {/* REVENUE AND COST BREAKDOWN */}
          <div className="grid grid-cols-1 gap-3 border-t border-gray-100 bg-[#fbfcfb] p-5 sm:grid-cols-2 md:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-gray-400">
                  Total Revenue
                </p>
                <p className="mt-1 text-sm font-bold text-[#173e33]">
                  {formatRupiah(report.totalRevenue)}
                </p>
              </div>

              <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                <TrendingUp size={19} />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-gray-400">
                  Total Product Cost
                </p>
                <p className="mt-1 text-sm font-bold text-[#173e33]">
                  {formatRupiah(report.totalCost)}
                </p>
              </div>

              <div className="rounded-lg bg-amber-50 p-2.5 text-amber-600">
                <Wallet size={19} />
              </div>
            </div>
          </div>
        </section>

        {/* COMPLETED ORDERS */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center md:px-7">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <PackageCheck size={21} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#173e33]">
                  Completed Orders
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {report.orders.length} completed orders recorded.
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 size={14} />
              Completed
            </span>
          </div>

          {report.orders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead className="bg-[#f8faf9]">
                  <tr>
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Order Number
                    </th>

                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Completed Date
                    </th>

                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Revenue
                    </th>

                    <th className="px-6 py-4 text-center text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {report.orders.map((order) => {
                    const orderRevenue = order.order_items?.reduce(
                      (total, item) =>
                        total + Number(item.subtotal || 0),
                      0
                    ) || 0

                    return (
                      <tr
                        key={order.id}
                        className="transition hover:bg-[#f9fbfa]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-gray-500">
                              <ReceiptText size={18} />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-gray-800">
                                {order.order_number}
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                Order transaction
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <CalendarDays
                              size={15}
                              className="shrink-0 text-gray-400"
                            />
                            {formatDate(order.completed_at)}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-[#174b3b]">
                            {formatRupiah(orderRevenue)}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Completed
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50 text-gray-400">
                <ReceiptText size={26} />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-gray-700">
                No completed orders yet
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                Completed transactions will appear here.
              </p>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4 md:px-7">
            <p className="text-xs text-gray-400">
              NEXORA Sales Analytics
            </p>

            <p className="text-xs font-semibold text-emerald-700">
              {report.orders.length} Transactions
            </p>
          </div>
        </section>

      </div>
    </main>
  )
}
