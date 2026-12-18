
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  MapPin,
  Package,
  PackageCheck,
  ShoppingBag,
  User,
  Phone,
  ShieldCheck,
  Truck,
  Sparkles,
} from 'lucide-react'

import { getCartItems } from '../services/cartService'
import { createOrder } from '../services/orderService'

function formatPrice(price) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price || 0)
}

function Checkout() {
  const [items, setItems] = useState([])
  const [recipientName, setRecipientName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [orderId, setOrderId] = useState(null)

  useEffect(() => {
    let active = true

    async function loadCheckout() {
      setLoading(true)
      setErrorMessage('')

      try {
        const result = await getCartItems()

        if (!active) return

        if (!result.authenticated) {
          window.location.replace('/login')
          return
        }

        setItems(result.items)
      } catch (error) {
        if (!active) return

        console.error('Failed to load checkout:', error)
        setErrorMessage(
          error.message || 'Unable to load your shopping cart.'
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    loadCheckout()

    return () => {
      active = false
    }
  }, [])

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

  async function handleSubmit(event) {
    event.preventDefault()

    if (submitting || items.length === 0) return

    const cleanName = recipientName.trim()
    const cleanPhone = phone.trim()
    const cleanAddress = address.trim()

    if (cleanName.length < 2 || cleanName.length > 150) {
      setErrorMessage('Recipient name must contain 2–150 characters.')
      return
    }

    const phoneDigits = cleanPhone.replace(/\D/g, '')

    if (
      !/^[+0-9\s()-]+$/.test(cleanPhone) ||
      phoneDigits.length < 8 ||
      phoneDigits.length > 15
    ) {
      setErrorMessage('Please enter a valid phone number.')
      return
    }

    if (cleanAddress.length < 10 || cleanAddress.length > 1000) {
      setErrorMessage('Delivery address must contain 10–1000 characters.')
      return
    }

    setErrorMessage('')
    setSubmitting(true)

    try {
      const newOrderId = await createOrder({
        recipientName: cleanName,
        phone: cleanPhone,
        address: cleanAddress,
      })

      setOrderId(newOrderId)
      setItems([])
    } catch (error) {
      console.error('Checkout failed:', error)
      setErrorMessage(
        error.message || 'Unable to create your order. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  // Loading State
  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f7faf8]">
        <div className="flex items-center gap-3 text-[#249c69]">
          <LoaderCircle size={23} className="animate-spin" />
          <span className="text-sm font-medium">
            Loading checkout...
          </span>
        </div>
      </main>
    )
  }

  // Successful Order
  if (orderId) {
    return (
      <main className="flex min-h-[80vh] items-center justify-center bg-[#f7faf8] px-5 py-12">

        <section className="w-full max-w-xl overflow-hidden rounded-[28px] border border-[#e8eee9] bg-white p-8 text-center shadow-[0_15px_50px_rgba(20,50,35,0.06)] sm:p-12">

          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[28px] bg-[#edf7f0] text-[#249c69]">
            <PackageCheck size={45} strokeWidth={1.5} />
          </div>

          <p className="mt-8 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#249c69]">
            NEXORA Order Confirmation
          </p>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#18251f] sm:text-3xl">
            Order Created Successfully!
          </h1>

          <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-[#89958d]">
            Thank you for shopping with NEXORA. Your order has been
            created successfully and is waiting for payment.
          </p>

          <div className="mt-8 rounded-2xl border border-[#e8eee9] bg-[#f7faf8] p-6 text-left">

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#89958d]">
                Order ID
              </span>

              <Package size={17} className="text-[#249c69]" />
            </div>

            <p className="mt-2 break-all text-sm font-extrabold text-[#26372d]">
              {orderId}
            </p>

            <div className="my-5 border-t border-dashed border-[#dfe9e2]" />

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#89958d]">
                Payment Status
              </span>

              <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-600">
                Pending Payment
              </span>
            </div>

            <p className="mt-3 text-xs leading-6 text-[#89958d]">
              Continue to My Orders to review your order and complete
              the simulated payment process.
            </p>

          </div>

          <Link
            to="/my-orders"
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#249c69] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#176b45]"
          >
            View My Orders
            <ArrowRight size={18} />
          </Link>

          <Link
            to="/products"
            className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#829087] transition hover:text-[#249c69]"
          >
            Continue Shopping
            <ArrowRight size={14} />
          </Link>

        </section>
      </main>
    )
  }

  // Empty Cart
  if (items.length === 0) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#f7faf8] px-5 py-12">

        <section className="w-full max-w-xl rounded-[28px] border border-[#e8eee9] bg-white px-6 py-16 text-center shadow-sm">

          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[28px] bg-[#edf7f0] text-[#249c69]">
            <ShoppingBag size={40} strokeWidth={1.5} />
          </div>

          <h1 className="mt-7 text-2xl font-extrabold text-[#18251f]">
            Your Cart is Empty
          </h1>

          <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#89958d]">
            Add your favorite technology products to your cart before
            proceeding to checkout.
          </p>

          <Link
            to="/products"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#249c69] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#176b45]"
          >
            Explore Products
            <ArrowRight size={18} />
          </Link>

        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#f7faf8] text-[#18251f]">

      {/* Page Header */}
      <section className="border-b border-[#e8eee9] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">

          <Link
            to="/cart"
            className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#829087] transition hover:text-[#249c69]"
          >
            <ArrowLeft size={16} />
            Back to Cart
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-5">

            <div>
              <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#249c69]">
                <span className="h-[3px] w-6 rounded-full bg-[#249c69]" />
                Almost There
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Checkout
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#89958d]">
                Complete your delivery information to create your order.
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

      {/* Checkout Content */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-12">

        {errorMessage && (
          <div className="mb-7 rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-6 text-red-600">
            {errorMessage}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_390px]"
        >

          {/* Delivery Information */}
          <section className="overflow-hidden rounded-[24px] border border-[#e8eee9] bg-white shadow-[0_8px_35px_rgba(20,50,35,0.03)]">

            <div className="border-b border-[#edf1ed] px-6 py-6 sm:px-8">

              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf7f0] text-[#249c69]">
                  <MapPin size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-[#18251f]">
                    Delivery Information
                  </h2>

                  <p className="mt-1 text-xs text-[#89958d]">
                    Where should we deliver your order?
                  </p>
                </div>

              </div>

            </div>

            <div className="space-y-6 px-6 py-7 sm:px-8 sm:py-8">

              {/* Recipient Name */}
              <div>
                <label
                  htmlFor="recipientName"
                  className="mb-2.5 block text-sm font-bold text-[#34443b]"
                >
                  Recipient Name
                </label>

                <div className="relative">

                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#89958d]"
                  />

                  <input
                    id="recipientName"
                    type="text"
                    value={recipientName}
                    onChange={(event) => setRecipientName(event.target.value)}
                    placeholder="Enter recipient name"
                    maxLength={150}
                    required
                    className="w-full rounded-xl border border-[#e5ece7] bg-[#fcfdfc] py-4 pl-12 pr-4 text-sm text-[#26372d] outline-none transition placeholder:text-[#a5afa8] focus:border-[#249c69] focus:bg-white focus:ring-4 focus:ring-[#249c69]/5"
                  />

                </div>
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2.5 block text-sm font-bold text-[#34443b]"
                >
                  Phone Number
                </label>

                <div className="relative">

                  <Phone
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#89958d]"
                  />

                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="Enter phone number"
                    maxLength={30}
                    required
                    className="w-full rounded-xl border border-[#e5ece7] bg-[#fcfdfc] py-4 pl-12 pr-4 text-sm text-[#26372d] outline-none transition placeholder:text-[#a5afa8] focus:border-[#249c69] focus:bg-white focus:ring-4 focus:ring-[#249c69]/5"
                  />

                </div>

                <p className="mt-2 text-[11px] text-[#a0aaa3]">
                  Include your active phone number.
                </p>
              </div>

              {/* Address */}
              <div>
                <label
                  htmlFor="address"
                  className="mb-2.5 block text-sm font-bold text-[#34443b]"
                >
                  Delivery Address
                </label>

                <div className="relative">

                  <MapPin
                    size={18}
                    className="absolute left-4 top-4 text-[#89958d]"
                  />

                  <textarea
                    id="address"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="Enter your complete delivery address..."
                    rows={6}
                    maxLength={1000}
                    required
                    className="w-full resize-y rounded-xl border border-[#e5ece7] bg-[#fcfdfc] py-4 pl-12 pr-4 text-sm leading-6 text-[#26372d] outline-none transition placeholder:text-[#a5afa8] focus:border-[#249c69] focus:bg-white focus:ring-4 focus:ring-[#249c69]/5"
                  />

                </div>

                <p className="mt-2 text-[11px] text-[#a0aaa3]">
                  Minimum 10 characters. Maximum 1000 characters.
                </p>
              </div>

              {/* Information Note */}
              <div className="rounded-2xl border border-[#e8eee9] bg-[#f7faf8] p-5">

                <div className="flex items-start gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#249c69]">
                    <ShieldCheck size={19} />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#34443b]">
                      Delivery Details
                    </p>

                    <p className="mt-1.5 text-xs leading-6 text-[#89958d]">
                      Please ensure your recipient name, phone number,
                      and delivery address are correct before creating
                      your order.
                    </p>
                  </div>

                </div>

              </div>

            </div>
          </section>

          {/* Order Summary */}
          <aside className="space-y-5 lg:sticky lg:top-24">

            <div className="overflow-hidden rounded-[24px] border border-[#e8eee9] bg-white shadow-[0_8px_35px_rgba(20,50,35,0.03)]">

              <div className="border-b border-[#edf1ed] px-6 py-6">

                <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#249c69]">
                  <span className="h-[3px] w-5 rounded-full bg-[#249c69]" />
                  Your Selection
                </div>

                <h2 className="mt-3 text-xl font-extrabold text-[#18251f]">
                  Order Summary
                </h2>

                <p className="mt-2 text-xs text-[#89958d]">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart
                </p>

              </div>

              {/* Products */}
              <div className="max-h-[380px] space-y-5 overflow-y-auto px-6 py-6">

                {items.map((item) => {
                  const product = item.products

                  return (
                    <div key={item.id} className="flex gap-4">

                      <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#edf1ed] bg-[#f2f6f3] p-2">

                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <ShoppingBag
                            size={25}
                            className="text-[#9aaa9f]"
                          />
                        )}

                        <span className="absolute left-1.5 top-1.5 rounded-full bg-white px-1.5 py-0.5 text-[7px] font-extrabold text-[#176b45] shadow-sm">
                          NEXORA
                        </span>

                      </div>

                      <div className="min-w-0 flex-1">

                        <h3 className="line-clamp-2 text-sm font-bold leading-5 text-[#26372d]">
                          {product.name}
                        </h3>

                        <p className="mt-1.5 text-xs text-[#89958d]">
                          Quantity: {item.quantity}
                        </p>

                        <p className="mt-2 text-sm font-extrabold text-[#176b45]">
                          {formatPrice(
                            product.selling_price * item.quantity
                          )}
                        </p>

                      </div>

                    </div>
                  )
                })}

              </div>

              {/* Price Summary */}
              <div className="border-t border-[#edf1ed] px-6 py-6">

                <div className="space-y-4">

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#89958d]">
                      Subtotal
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
                      Not included
                    </span>
                  </div>

                </div>

                <div className="my-5 border-t border-dashed border-[#e5ece7]" />

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-bold text-[#26372d]">
                    Order Total
                  </span>

                  <span className="text-xl font-extrabold text-[#176b45]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting || items.length === 0}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#249c69] px-5 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#176b45] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Creating Order...
                    </>
                  ) : (
                    <>
                      Create Order
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <p className="mt-4 text-center text-[10px] leading-5 text-[#9aa59d]">
                  Payment will be simulated after your order is created.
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

        </form>

      </section>

    </main>
  )
}

export default Checkout
