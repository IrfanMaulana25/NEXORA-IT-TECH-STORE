
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  RefreshCw,
  Eye,
  X,
  Package,
  CheckCircle,
  Clock,
  ShoppingBag,
  CalendarDays,
  UserRound,
  Phone,
  MapPin,
  CreditCard,
  Truck,
} from 'lucide-react'

import {
  getAdminOrders,
  completeOrder,
} from '../services/adminOrderService'

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount || 0)
}

function formatDate(date) {
  if (!date) return '-'

  return new Date(date).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const statusConfig = {
  paid: {
    label: 'Paid',
    className: 'bg-green-50 text-green-700 ring-green-200',
  },
  unpaid: {
    label: 'Unpaid',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
  },
  pending: {
    label: 'Pending',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
  },
  processing: {
    label: 'Processing',
    className: 'bg-blue-50 text-blue-700 ring-blue-200',
  },
  completed: {
    label: 'Completed',
    className: 'bg-green-50 text-green-700 ring-green-200',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-red-50 text-red-700 ring-red-200',
  },
  failed: {
    label: 'Failed',
    className: 'bg-red-50 text-red-700 ring-red-200',
  },
}

function StatusBadge({ status }) {
  const config = statusConfig[status] || {
    label: status || '-',
    className: 'bg-gray-100 text-gray-600 ring-gray-200',
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${config.className}`}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  )
}

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-[#E5EAE6] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#737B75]">
            {title}
          </p>

          <p className="mt-3 text-3xl font-bold tracking-tight text-[#202522]">
            {value}
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF6EF] text-[#249C69]">
          <Icon size={22} />
        </div>
      </div>

      <p className="mt-4 text-xs text-[#929A94]">
        {description}
      </p>
    </div>
  )
}

function InfoItem({ label, value, icon: Icon }) {
  return (
    <div className="flex gap-3">
      {Icon && (
        <div className="mt-0.5 text-[#249C69]">
          <Icon size={17} />
        </div>
      )}

      <div className="min-w-0">
        <p className="text-xs font-medium text-[#929A94]">
          {label}
        </p>

        <div className="mt-1 break-words text-sm font-medium text-[#202522]">
          {value || '-'}
        </div>
      </div>
    </div>
  )
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [completingId, setCompletingId] = useState(null)

  const [search, setSearch] = useState('')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const [selectedOrder, setSelectedOrder] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadOrders(isRefresh = false) {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const data = await getAdminOrders()
      setOrders(data)

      return data
    } catch (err) {
      console.error('Failed to load orders:', err)
      setError(err.message || 'Failed to load orders.')

      return null
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const keyword = search.toLowerCase().trim()

      const matchesSearch =
        (order.order_number || '').toLowerCase().includes(keyword) ||
        (order.recipient_name || '').toLowerCase().includes(keyword)

      const matchesPayment =
        paymentFilter === 'all' ||
        order.payment_status === paymentFilter

      const matchesStatus =
        statusFilter === 'all' ||
        order.order_status === statusFilter

      return matchesSearch && matchesPayment && matchesStatus
    })
  }, [orders, search, paymentFilter, statusFilter])

  const statistics = useMemo(() => ({
    total: orders.length,
    paid: orders.filter(
      (order) => order.payment_status === 'paid'
    ).length,
    processing: orders.filter(
      (order) => order.order_status === 'processing'
    ).length,
    completed: orders.filter(
      (order) => order.order_status === 'completed'
    ).length,
  }), [orders])

  async function handleComplete(order) {
    const confirmed = window.confirm(
      `Complete order ${order.order_number}?`
    )

    if (!confirmed) return

    try {
      setCompletingId(order.id)
      setError('')
      setSuccess('')

      await completeOrder(order.id)

      setSuccess(
        `Order ${order.order_number} completed successfully.`
      )

      const updatedOrders = await loadOrders(true)

      if (updatedOrders) {
        const updatedOrder = updatedOrders.find(
          (item) => item.id === order.id
        )

        if (updatedOrder && selectedOrder?.id === order.id) {
          setSelectedOrder(updatedOrder)
        }
      }
    } catch (err) {
      console.error('Failed to complete order:', err)
      setError(err.message || 'Failed to complete order.')
    } finally {
      setCompletingId(null)
    }
  }

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#249C69]">
            Store Management
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#202522] md:text-3xl">
            Order Management
          </h1>

          <p className="mt-2 text-sm text-[#737B75]">
            Manage and monitor all customer transactions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadOrders(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#E5EAE6] bg-white px-5 py-3 text-sm font-semibold text-[#202522] shadow-sm transition hover:border-[#249C69] hover:text-[#249C69] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'animate-spin' : ''}
          />
          {refreshing ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError('')}
            className="shrink-0 rounded-lg p-1 hover:bg-red-100"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess('')}
            className="shrink-0 rounded-lg p-1 hover:bg-green-100"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Orders"
          value={statistics.total}
          icon={ShoppingBag}
          description="All recorded customer orders"
        />

        <StatCard
          title="Paid Orders"
          value={statistics.paid}
          icon={CheckCircle}
          description="Successfully paid transactions"
        />

        <StatCard
          title="Processing"
          value={statistics.processing}
          icon={Clock}
          description="Orders waiting to be completed"
        />

        <StatCard
          title="Completed"
          value={statistics.completed}
          icon={Package}
          description="Successfully completed orders"
        />
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E5EAE6] bg-white shadow-sm">

        {/* Table Header */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#E5EAE6] p-5 lg:flex-row lg:items-center lg:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#202522]">
              Customer Orders
            </h2>

            <p className="mt-1 text-sm text-[#929A94]">
              {filteredOrders.length} orders found
            </p>
          </div>

          {/* Search and Filters */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="relative sm:col-span-3 lg:col-span-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929A94]"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search orders..."
                className="w-full rounded-xl border border-[#E5EAE6] bg-white py-2.5 pl-10 pr-3 text-sm text-[#202522] outline-none transition placeholder:text-[#A3AAA5] focus:border-[#249C69] focus:ring-2 focus:ring-[#249C69]/10"
              />
            </div>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="rounded-xl border border-[#E5EAE6] bg-white px-3 py-2.5 text-sm text-[#202522] outline-none focus:border-[#249C69]"
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[#E5EAE6] bg-white px-3 py-2.5 text-sm text-[#202522] outline-none focus:border-[#249C69]"
            >
              <option value="all">All Status</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 p-16">
            <RefreshCw
              size={26}
              className="animate-spin text-[#249C69]"
            />
            <p className="text-sm text-[#737B75]">
              Loading orders...
            </p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F2F7F3] text-[#249C69]">
              <Package size={30} />
            </div>

            <h3 className="font-bold text-[#202522]">
              No Orders Found
            </h3>

            <p className="mt-2 text-sm text-[#929A94]">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <thead className="bg-[#F5F8F5] text-xs font-bold uppercase tracking-wider text-[#737B75]">
                <tr>
                  <th className="px-6 py-4">Order</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4">Order Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5EAE6]">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-[#F9FBF9]"
                  >
                    <td className="px-6 py-5">
                      <p className="font-bold text-[#123C2B]">
                        {order.order_number}
                      </p>

                      <p className="mt-1 text-xs text-[#929A94]">
                        {order.order_items?.length || 0} products
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <p className="font-semibold text-[#202522]">
                        {order.recipient_name || '-'}
                      </p>

                      <p className="mt-1 text-xs text-[#929A94]">
                        {order.phone || '-'}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-sm text-[#737B75]">
                      {formatDate(order.created_at)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-sm font-bold text-[#202522]">
                      {formatRupiah(order.total_amount)}
                    </td>

                    <td className="px-6 py-5">
                      <StatusBadge status={order.payment_status} />
                    </td>

                    <td className="px-6 py-5">
                      <StatusBadge status={order.order_status} />
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          title="View order details"
                          className="rounded-lg border border-[#E5EAE6] p-2.5 text-[#737B75] transition hover:border-[#249C69] hover:bg-[#EAF6EF] hover:text-[#249C69]"
                        >
                          <Eye size={17} />
                        </button>

                        {order.order_status === 'processing' &&
                          order.payment_status === 'paid' && (
                            <button
                              type="button"
                              onClick={() => handleComplete(order)}
                              disabled={completingId === order.id}
                              className="rounded-lg bg-[#123C2B] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1B563D] disabled:opacity-50"
                            >
                              {completingId === order.id
                                ? 'Processing...'
                                : 'Complete'}
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Table Footer */}
        {!loading && filteredOrders.length > 0 && (
          <div className="border-t border-[#E5EAE6] bg-[#FAFBFA] px-6 py-4">
            <p className="text-xs text-[#929A94]">
              Showing {filteredOrders.length} of {orders.length} orders
            </p>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101A14]/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5EAE6] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E5EAE6] bg-white p-5 md:p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#249C69]">
                  Transaction Details
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#202522]">
                  Order Details
                </h2>

                <p className="mt-1 text-xs text-[#737B75]">
                  {selectedOrder.order_number}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-xl border border-[#E5EAE6] p-2.5 text-[#737B75] transition hover:bg-[#F5F7F5]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-7 p-5 md:p-6">

              {/* Customer Information */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 font-bold text-[#202522]">
                  <UserRound size={18} className="text-[#249C69]" />
                  Customer Information
                </h3>

                <div className="grid gap-5 rounded-xl border border-[#E5EAE6] bg-[#FAFBFA] p-4 sm:grid-cols-2">
                  <InfoItem
                    label="Recipient"
                    value={selectedOrder.recipient_name}
                    icon={UserRound}
                  />

                  <InfoItem
                    label="Phone Number"
                    value={selectedOrder.phone}
                    icon={Phone}
                  />

                  <div className="sm:col-span-2">
                    <InfoItem
                      label="Delivery Address"
                      value={selectedOrder.address}
                      icon={MapPin}
                    />
                  </div>
                </div>
              </section>

              {/* Order Information */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 font-bold text-[#202522]">
                  <ShoppingBag size={18} className="text-[#249C69]" />
                  Order Information
                </h3>

                <div className="grid gap-5 rounded-xl border border-[#E5EAE6] p-4 sm:grid-cols-2">
                  <InfoItem
                    label="Order Date"
                    value={formatDate(selectedOrder.created_at)}
                    icon={CalendarDays}
                  />

                  <InfoItem
                    label="Paid At"
                    value={formatDate(selectedOrder.paid_at)}
                    icon={CreditCard}
                  />

                  <div>
                    <p className="mb-2 text-xs font-medium text-[#929A94]">
                      Payment Status
                    </p>
                    <StatusBadge status={selectedOrder.payment_status} />
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-medium text-[#929A94]">
                      Order Status
                    </p>
                    <StatusBadge status={selectedOrder.order_status} />
                  </div>

                  {selectedOrder.completed_at && (
                    <InfoItem
                      label="Completed At"
                      value={formatDate(selectedOrder.completed_at)}
                      icon={CheckCircle}
                    />
                  )}

                  {selectedOrder.cancelled_at && (
                    <InfoItem
                      label="Cancelled At"
                      value={formatDate(selectedOrder.cancelled_at)}
                      icon={X}
                    />
                  )}
                </div>
              </section>

              {/* Ordered Products */}
              <section>
                <h3 className="mb-4 flex items-center gap-2 font-bold text-[#202522]">
                  <Package size={18} className="text-[#249C69]" />
                  Ordered Products
                </h3>

                <div className="overflow-hidden rounded-xl border border-[#E5EAE6]">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F5F8F5] text-xs font-semibold text-[#737B75]">
                      <tr>
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3 text-center">Qty</th>
                        <th className="px-4 py-3 text-right">Subtotal</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#E5EAE6]">
                      {(selectedOrder.order_items || []).map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-4 font-semibold text-[#202522]">
                            {item.product_name}

                            <p className="mt-1 text-xs font-normal text-[#929A94]">
                              {formatRupiah(item.unit_price)} / item
                            </p>
                          </td>

                          <td className="px-4 py-4 text-center text-[#737B75]">
                            {item.quantity}
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-right font-bold text-[#202522]">
                            {formatRupiah(item.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Total */}
                <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F0F7F2] p-4">
                  <div>
                    <p className="text-sm font-semibold text-[#202522]">
                      Total Payment
                    </p>
                    <p className="mt-1 text-xs text-[#737B75]">
                      Final order amount
                    </p>
                  </div>

                  <p className="text-lg font-bold text-[#176B46]">
                    {formatRupiah(selectedOrder.total_amount)}
                  </p>
                </div>
              </section>

              {/* Complete Order */}
              {selectedOrder.order_status === 'processing' &&
                selectedOrder.payment_status === 'paid' && (
                  <button
                    type="button"
                    onClick={() => handleComplete(selectedOrder)}
                    disabled={completingId === selectedOrder.id}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123C2B] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1B563D] disabled:opacity-50"
                  >
                    <Truck size={18} />

                    {completingId === selectedOrder.id
                      ? 'Completing Order...'
                      : 'Complete This Order'}
                  </button>
                )}

            </div>
          </div>
        </div>
      )}

    </div>
  )
}
