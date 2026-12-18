
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  Truck,
  Package,
  Sparkles,
} from 'lucide-react'

import {
  getCartItems,
  updateCartItemQuantity,
  removeCartItem,
} from '../services/cartService'

const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price || 0)

function Cart() {
  const navigate = useNavigate()

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')

  const fetchCart = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const result = await getCartItems()

      if (!result.authenticated) {
        navigate('/login', { replace: true })
        return
      }

      setItems(result.items)
    } catch (err) {
      console.error('Failed to load cart:', err)
      setError(err.message || 'Unable to load your cart.')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const updateQuantity = async (item, newQuantity) => {
    if (newQuantity < 1) return

    setUpdatingId(item.id)
    setError('')

    try {
      await updateCartItemQuantity(item, newQuantity)

      setItems((currentItems) =>
        currentItems.map((current) =>
          current.id === item.id
            ? { ...current, quantity: newQuantity }
            : current
        )
      )
    } catch (err) {
      console.error('Failed to update quantity:', err)
      setError(err.message || 'Unable to update quantity.')
    } finally {
      setUpdatingId(null)
    }
  }

  const removeItem = async (item) => {
    setUpdatingId(item.id)
    setError('')

    try {
      await removeCartItem(item)

      setItems((currentItems) =>
        currentItems.filter((current) => current.id !== item.id)
      )
    } catch (err) {
      console.error('Failed to remove cart item:', err)
      setError(err.message || 'Unable to remove product.')
    } finally {
      setUpdatingId(null)
    }
  }

  const subtotal = items.reduce(
    (total, item) =>
      total +
      Number(item.products?.selling_price || 0) * item.quantity,
    0
  )

  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  )

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f7faf8]">
        <div className="flex items-center gap-3 text-[#249c69]">
          <LoaderCircle className="animate-spin" size={23} />
          <span className="text-sm font-medium">
            Loading your shopping cart...
          </span>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#f7faf8] text-[#18251f]">

      {/* Page Heading */}
      <section className="border-b border-[#e8eee9] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-12">

          <Link
            to="/products"
            className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#829087] transition hover:text-[#249c69]"
          >
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-5">

            <div>
              <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#249c69]">
                <span className="h-[3px] w-6 rounded-full bg-[#249c69]" />
                Your Selection
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Shopping Cart
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#89958d]">
                Review your selected products before checkout.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-[#e8eee9] bg-[#f7faf8] px-4 py-3">
              <ShoppingBag size={19} className="text-[#249c69]" />

              <span className="text-sm font-bold text-[#34443b]">
                {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
              </span>
            </div>

          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-12">

        {/* Error Message */}
        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
            <span>{error}</span>

            <button
              onClick={fetchCart}
              className="inline-flex shrink-0 items-center gap-2 font-bold"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {/* Empty Cart */}
        {items.length === 0 ? (
          <div className="overflow-hidden rounded-[28px] border border-[#e8eee9] bg-white px-6 py-20 text-center shadow-[0_8px_35px_rgba(20,50,35,0.03)]">

            <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-[28px] bg-[#edf7f0] text-[#249c69]">
              <ShoppingBag size={40} strokeWidth={1.4} />

              <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full border-4 border-white bg-[#249c69] text-white">
                <Sparkles size={13} />
              </span>
            </div>

            <p className="mt-8 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#249c69]">
              Your Shopping Journey
            </p>

            <h2 className="mt-3 text-2xl font-extrabold text-[#18251f]">
              Your cart is empty
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#89958d]">
              Looks like you haven't added any products yet.
              Explore our collection and find something you need.
            </p>

            <Link
              to="/products"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#249c69] px-7 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#176b45]"
            >
              Explore Products
              <ArrowRight size={18} />
            </Link>

          </div>
        ) : (

          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_360px]">

            {/* Cart Items */}
            <section className="overflow-hidden rounded-[24px] border border-[#e8eee9] bg-white shadow-[0_8px_35px_rgba(20,50,35,0.03)]">

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1ed] px-5 py-6 sm:px-7">

                <div>
                  <h2 className="text-lg font-extrabold text-[#18251f]">
                    Cart Items
                  </h2>

                  <p className="mt-1 text-xs text-[#89958d]">
                    Manage your selected products.
                  </p>
                </div>

                <span className="rounded-full bg-[#edf7f0] px-4 py-2 text-xs font-bold text-[#249c69]">
                  {items.length} Products
                </span>

              </div>

              <div className="divide-y divide-[#edf1ed]">

                {items.map((item) => {
                  const product = item.products
                  const isUpdating = updatingId === item.id

                  return (
                    <article
                      key={item.id}
                      className="flex flex-col gap-5 p-5 transition hover:bg-[#fcfdfc] sm:flex-row sm:items-center sm:p-7"
                    >

                      {/* Product Image */}
                      <Link
                        to={`/products/${product.id}`}
                        className="relative flex aspect-square w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#edf1ed] bg-[#f2f6f3] p-5 sm:h-32 sm:w-32"
                      >
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="h-full w-full object-contain transition duration-500 hover:scale-105"
                          />
                        ) : (
                          <ShoppingBag
                            size={32}
                            className="text-[#9aaa9f]"
                          />
                        )}

                        <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[8px] font-extrabold tracking-wider text-[#176b45] shadow-sm">
                          NEXORA
                        </span>
                      </Link>

                      {/* Product Information */}
                      <div className="min-w-0 flex-1">

                        <Link
                          to={`/products/${product.id}`}
                          className="text-base font-extrabold leading-6 text-[#26372d] transition hover:text-[#249c69]"
                        >
                          {product.name}
                        </Link>

                        <p className="mt-2 line-clamp-2 text-xs leading-6 text-[#89958d]">
                          {product.description}
                        </p>

                        <p className="mt-3 text-sm font-extrabold text-[#176b45]">
                          {formatPrice(product.selling_price)}
                        </p>

                        <div className="mt-3 flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${
                            product.stock > 0
                              ? 'bg-[#2db579]'
                              : 'bg-red-500'
                          }`} />

                          <span className="text-[11px] font-medium text-[#829087]">
                            {product.stock > 0
                              ? `Stock available: ${product.stock}`
                              : 'Out of stock'}
                          </span>
                        </div>

                      </div>

                      {/* Quantity and Price */}
                      <div className="flex items-center justify-between gap-5 border-t border-[#edf1ed] pt-4 sm:min-w-[175px] sm:flex-col sm:items-end sm:border-0 sm:pt-0">

                        {/* Quantity Selector */}
                        <div className="flex items-center rounded-xl border border-[#e5ece7] bg-white p-1">

                          <button
                            onClick={() =>
                              updateQuantity(item, item.quantity - 1)
                            }
                            disabled={isUpdating || item.quantity <= 1}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#829087] transition hover:bg-[#edf7f0] hover:text-[#249c69] disabled:opacity-30"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={15} />
                          </button>

                          <span className="min-w-9 text-center text-sm font-bold tabular-nums text-[#26372d]">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              updateQuantity(item, item.quantity + 1)
                            }
                            disabled={
                              isUpdating ||
                              item.quantity >= product.stock
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#829087] transition hover:bg-[#edf7f0] hover:text-[#249c69] disabled:opacity-30"
                            aria-label="Increase quantity"
                          >
                            <Plus size={15} />
                          </button>

                        </div>

                        {/* Item Total */}
                        <div className="flex items-center gap-4">

                          <span className="text-sm font-extrabold text-[#26372d]">
                            {formatPrice(
                              product.selling_price * item.quantity
                            )}
                          </span>

                          <button
                            onClick={() => removeItem(item)}
                            disabled={isUpdating}
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#a0aaa3] transition hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
                            aria-label="Remove product"
                            title="Remove product"
                          >
                            {isUpdating ? (
                              <LoaderCircle
                                size={18}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>

                        </div>

                      </div>

                    </article>
                  )
                })}

              </div>

              {/* Continue Shopping */}
              <div className="border-t border-[#edf1ed] bg-[#fcfdfc] px-5 py-5 sm:px-7">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#249c69] transition hover:text-[#176b45]"
                >
                  <ArrowLeft size={15} />
                  Continue Shopping
                </Link>
              </div>

            </section>

            {/* Order Summary */}
            <aside className="space-y-5 lg:sticky lg:top-24">

              <div className="overflow-hidden rounded-[24px] border border-[#e8eee9] bg-white shadow-[0_8px_35px_rgba(20,50,35,0.03)]">

                <div className="border-b border-[#edf1ed] px-6 py-6">
                  <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#249c69]">
                    <span className="h-[3px] w-5 rounded-full bg-[#249c69]" />
                    Your Order
                  </div>

                  <h2 className="mt-3 text-xl font-extrabold text-[#18251f]">
                    Order Summary
                  </h2>
                </div>

                <div className="space-y-5 px-6 py-6">

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#89958d]">
                      Subtotal ({totalItems} items)
                    </span>

                    <span className="font-bold text-[#26372d]">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-[#89958d]">
                      Shipping
                    </span>

                    <span className="text-right text-xs font-semibold text-[#249c69]">
                      Calculated at checkout
                    </span>
                  </div>

                  <div className="border-t border-dashed border-[#e5ece7]" />

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#26372d]">
                      Total
                    </span>

                    <span className="text-xl font-extrabold text-[#176b45]">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <button
                    onClick={() => navigate('/checkout')}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#249c69] px-5 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#176b45]"
                  >
                    Proceed to Checkout
                    <ArrowRight size={18} />
                  </button>

                  <p className="text-center text-[10px] leading-5 text-[#9aa59d]">
                    Your order will be reviewed before completing the simulated payment.
                  </p>

                </div>

              </div>

              {/* Shopping Benefits */}
              <div className="rounded-[20px] border border-[#e8eee9] bg-white p-5">

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf7f0] text-[#249c69]">
                    <ShieldCheck size={20} />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#34443b]">
                      Secure Shopping
                    </p>

                    <p className="mt-1 text-[10px] text-[#89958d]">
                      Shop with confidence at NEXORA.
                    </p>
                  </div>
                </div>

                <div className="my-4 border-t border-[#edf1ed]" />

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf7f0] text-[#249c69]">
                    <Truck size={20} />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#34443b]">
                      Reliable Delivery
                    </p>

                    <p className="mt-1 text-[10px] text-[#89958d]">
                      Convenient shopping experience.
                    </p>
                  </div>
                </div>

              </div>

            </aside>

          </div>
        )}

      </section>

    </main>
  )
}

export default Cart
