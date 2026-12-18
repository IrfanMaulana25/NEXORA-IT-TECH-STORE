
import { useCallback, useEffect, useState } from 'react'
import {
  Package,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ShoppingBag,
  CreditCard,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'
import { getMyOrders } from '../services/orderService'

function formatPrice(price) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price || 0)
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getStatusLabel(status) {
  const labels = {
    pending_payment: 'Pending Payment',
    completed: 'Completed',
    cancelled: 'Cancelled',
    processing: 'Processing',
    shipped: 'Shipped',
  }

  return labels[status] || status
}

function getPaymentLabel(status) {
  const labels = {
    unpaid: 'Unpaid',
    paid: 'Paid',
    failed: 'Failed',
  }

  return labels[status] || status
}

function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [expandedOrder, setExpandedOrder] = useState(null)
  const [processingOrder, setProcessingOrder] = useState(null)

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setErrorMessage('')

    try {
      const data = await getMyOrders()
      setOrders(data)
    } catch (error) {
      console.error('Failed to load orders:', error)
      setErrorMessage(
        error.message || 'Unable to load your orders.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  function toggleOrder(orderId) {
    setExpandedOrder((current) =>
      current === orderId ? null : orderId
    )
  }

  async function handlePayment(order) {
    if (
      order.order_status !== 'pending_payment' ||
      order.payment_status !== 'unpaid'
    ) {
      return
    }

    const confirmed = window.confirm(
      `Proceed with simulated payment for order ${order.order_number}?`
    )

    if (!confirmed) return

    setProcessingOrder(order.id)
    setErrorMessage('')
    setActionMessage('')

    try {
      const { error } = await supabase.rpc('simulate_payment', {
        p_order_id: order.id,
      })

      if (error) throw error

      setActionMessage(
        'Simulated payment completed successfully.'
      )

      await loadOrders()
    } catch (error) {
      console.error('Payment failed:', error)
      setErrorMessage(
        error.message || 'Unable to process payment.'
      )
    } finally {
      setProcessingOrder(null)
    }
  }

  async function handleCancel(order) {
    if (
      order.order_status !== 'pending_payment' ||
      order.payment_status !== 'unpaid'
    ) {
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${order.order_number}?`
    )

    if (!confirmed) return

    setProcessingOrder(order.id)
    setErrorMessage('')
    setActionMessage('')

    try {
      const { error } = await supabase.rpc('cancel_order', {
        p_order_id: order.id,
      })

      if (error) throw error

      setActionMessage('Your order has been cancelled.')
      await loadOrders()
    } catch (error) {
      console.error('Order cancellation failed:', error)
      setErrorMessage(
        error.message || 'Unable to cancel this order.'
      )
    } finally {
      setProcessingOrder(null)
    }
  }

  return (
    <main className="min-h-screen bg-soft-white px-5 py-12">
      <div className="mx-auto max-w-5xl">

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-fresh">
              Purchase History
            </p>

            <h1 className="text-3xl font-bold text-charcoal">
              My Orders
            </h1>

            <p className="mt-2 text-sm text-secondary">
              Track and manage your purchases.
            </p>
          </div>

          <button
            type="button"
            onClick={loadOrders}
            disabled={loading || processingOrder !== null}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-medium text-forest transition-colors hover:bg-soft-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {actionMessage && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
            {actionMessage}
          </div>
        )}

        {loading && (
          <div className="rounded-xl border border-border bg-white p-12 text-center">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-fresh"
            />

            <p className="mt-4 text-sm text-secondary">
              Loading your orders...
            </p>
          </div>
        )}

        {!loading && errorMessage && (
          <div className="rounded-xl border border-red-200 bg-white p-6">
            <p className="font-medium text-danger">
              Unable to process request
            </p>

            <p className="mt-2 text-sm text-secondary">
              {errorMessage}
            </p>

            <button
              type="button"
              onClick={loadOrders}
              className="mt-4 rounded-lg bg-fresh px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !errorMessage && orders.length === 0 && (
          <div className="rounded-xl border border-border bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-soft-white">
              <ShoppingBag
                size={30}
                className="text-forest"
              />
            </div>

            <h2 className="mt-5 text-xl font-semibold text-charcoal">
              No Orders Yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-secondary">
              You have not placed any orders. Explore our products
              and find something you like.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-flex items-center rounded-lg bg-fresh px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest"
            >
              Explore Products
            </Link>
          </div>
        )}

        {!loading && !errorMessage && orders.length > 0 && (
          <div className="space-y-5">
            <p className="text-sm text-secondary">
              {orders.length} {orders.length === 1 ? 'order' : 'orders'} found
            </p>

            {orders.map((order) => {
              const isExpanded = expandedOrder === order.id
              const canManageOrder =
                order.order_status === 'pending_payment' &&
                order.payment_status === 'unpaid'

              const isProcessing = processingOrder === order.id

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-xl border border-border bg-white"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border p-5">
                    <div>
                      <p className="text-xs text-secondary">
                        Order Number
                      </p>

                      <h2 className="mt-1 font-semibold text-forest">
                        {order.order_number}
                      </h2>

                      <p className="mt-2 flex items-center gap-2 text-xs text-secondary">
                        <CalendarDays size={14} />
                        {formatDate(order.created_at)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-soft-white px-3 py-1.5 text-xs font-medium text-forest">
                        {getStatusLabel(order.order_status)}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                          order.payment_status === 'paid'
                            ? 'bg-green-50 text-green-700'
                            : order.payment_status === 'failed'
                              ? 'bg-red-50 text-red-600'
                              : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {getPaymentLabel(order.payment_status)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <div>
                      <p className="text-xs text-secondary">
                        Recipient
                      </p>

                      <p className="mt-1 font-medium text-charcoal">
                        {order.recipient_name}
                      </p>

                      <p className="mt-1 text-sm text-secondary">
                        {order.order_items?.length || 0} product types
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-xs text-secondary">
                        Order Total
                      </p>

                      <p className="mt-1 text-lg font-bold text-forest">
                        {formatPrice(order.total_amount)}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-border px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleOrder(order.id)}
                      className="flex w-full items-center justify-between text-sm font-medium text-forest transition-colors hover:text-fresh"
                    >
                      {isExpanded
                        ? 'Hide Order Details'
                        : 'View Order Details'}

                      {isExpanded
                        ? <ChevronUp size={18} />
                        : <ChevronDown size={18} />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="space-y-5 border-t border-border bg-soft-white p-5">

                      <div>
                        <h3 className="mb-3 flex items-center gap-2 font-semibold text-charcoal">
                          <Package size={18} />
                          Products
                        </h3>

                        <div className="space-y-3">
                          {(order.order_items || []).map((item) => (
                            <div
                              key={item.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-white p-4"
                            >
                              <div>
                                <p className="font-medium text-charcoal">
                                  {item.product_name}
                                </p>

                                <p className="mt-1 text-xs text-secondary">
                                  {item.quantity} × {formatPrice(item.unit_price)}
                                </p>
                              </div>

                              <p className="font-semibold text-forest">
                                {formatPrice(item.subtotal)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-lg border border-border bg-white p-4">
                        <h3 className="font-semibold text-charcoal">
                          Delivery Information
                        </h3>

                        <p className="mt-3 text-sm text-charcoal">
                          {order.recipient_name}
                        </p>

                        <p className="mt-1 text-sm text-secondary">
                          {order.phone}
                        </p>

                        <p className="mt-1 text-sm text-secondary">
                          {order.address}
                        </p>
                      </div>

                      <div className="rounded-lg border border-border bg-white p-4">
                        <p className="flex justify-between gap-3 text-sm">
                          <span className="text-secondary">
                            Payment Status
                          </span>

                          <span className="font-medium text-charcoal">
                            {getPaymentLabel(order.payment_status)}
                          </span>
                        </p>

                        {order.paid_at && (
                          <p className="mt-3 flex justify-between gap-3 text-sm">
                            <span className="text-secondary">
                              Paid At
                            </span>

                            <span className="text-charcoal">
                              {formatDate(order.paid_at)}
                            </span>
                          </p>
                        )}

                        {order.completed_at && (
                          <p className="mt-3 flex justify-between gap-3 text-sm">
                            <span className="text-secondary">
                              Completed At
                            </span>

                            <span className="text-charcoal">
                              {formatDate(order.completed_at)}
                            </span>
                          </p>
                        )}

                        {order.cancelled_at && (
                          <p className="mt-3 flex justify-between gap-3 text-sm">
                            <span className="text-secondary">
                              Cancelled At
                            </span>

                            <span className="text-charcoal">
                              {formatDate(order.cancelled_at)}
                            </span>
                          </p>
                        )}
                      </div>

                      {canManageOrder && (
                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => handlePayment(order)}
                            disabled={isProcessing}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-fresh px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <CreditCard size={17} />
                            {isProcessing
                              ? 'Processing...'
                              : 'Pay Now'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCancel(order)}
                            disabled={isProcessing}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-danger transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <XCircle size={17} />
                            Cancel Order
                          </button>
                        </div>
                      )}

                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}

export default MyOrders
