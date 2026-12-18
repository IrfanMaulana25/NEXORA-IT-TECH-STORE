
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Package,
  ShieldCheck,
  ShoppingCart,
  Truck,
  LoaderCircle,
  Sparkles,
  RotateCcw,
  ArrowUpRight,
} from 'lucide-react'

import {
  getProductById,
  getRelatedProducts,
} from '../services/productService'

import { addToCart } from '../services/cartService'

function formatPrice(price) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price ?? 0)
}

function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [cartMessage, setCartMessage] = useState('')
  const [cartError, setCartError] = useState('')
  const [addingToCart, setAddingToCart] = useState(false)

  useEffect(() => {
    let active = true

    async function loadProduct() {
      setLoading(true)
      setErrorMessage('')
      setCartMessage('')
      setCartError('')
      setProduct(null)
      setRelatedProducts([])

      try {
        const { data, error } = await getProductById(id)

        if (!active) return

        if (error) {
          setErrorMessage(error.message)
          setLoading(false)
          return
        }

        if (!data) {
          setErrorMessage(
            'This product is unavailable or no longer exists.'
          )
          setLoading(false)
          return
        }

        setProduct(data)

        const {
          data: relatedData,
          error: relatedError,
        } = await getRelatedProducts(data.category_id, data.id)

        if (!active) return

        if (relatedError) {
          console.error('Failed to load related products:', relatedError)
        } else {
          setRelatedProducts(relatedData || [])
        }

        setLoading(false)
      } catch (error) {
        if (!active) return

        console.error('Failed to load product:', error)
        setErrorMessage(error.message || 'Unable to load product.')
        setLoading(false)
      }
    }

    loadProduct()

    return () => {
      active = false
    }
  }, [id])

  async function handleAddToCart() {
    if (!product || addingToCart || product.stock < 1) return

    setAddingToCart(true)
    setCartMessage('')
    setCartError('')

    try {
      const result = await addToCart(product.id, 1)

      setCartMessage(
        `${result.productName} added to your cart successfully.`
      )
    } catch (error) {
      console.error('Add to cart failed:', error)

      if (
        error.message?.toLowerCase().includes('log in') ||
        error.message?.toLowerCase().includes('authenticated')
      ) {
        navigate('/login')
        return
      }

      setCartError(
        error.message || 'Unable to add this product to cart.'
      )
    } finally {
      setAddingToCart(false)
    }
  }

  // Loading State
  if (loading) {
    return (
      <main className="min-h-[70vh] bg-[#f7faf8] px-5 py-16">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-3xl bg-[#e9f0eb]" />

          <div className="flex flex-col justify-center gap-5">
            <div className="h-5 w-40 animate-pulse rounded-full bg-[#e9f0eb]" />
            <div className="h-10 w-3/4 animate-pulse rounded-lg bg-[#e9f0eb]" />
            <div className="h-8 w-1/3 animate-pulse rounded-lg bg-[#e9f0eb]" />
            <div className="h-24 animate-pulse rounded-xl bg-[#e9f0eb]" />
            <div className="h-14 animate-pulse rounded-xl bg-[#e9f0eb]" />
          </div>
        </div>
      </main>
    )
  }

  // Error State
  if (errorMessage || !product) {
    return (
      <main className="flex min-h-[65vh] flex-col items-center justify-center bg-[#f7faf8] px-6 text-center">

        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-[#249c69] shadow-sm">
          <Package size={38} strokeWidth={1.4} />
        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-[#18251f]">
          Product Not Found
        </h1>

        <p className="mt-3 max-w-md text-sm leading-6 text-[#89958d]">
          {errorMessage || 'This product is unavailable or no longer exists.'}
        </p>

        <Link
          to="/products"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#249c69] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#176b45]"
        >
          <ArrowLeft size={17} />
          Back to Products
        </Link>

      </main>
    )
  }

  const specifications =
    product.specifications &&
    typeof product.specifications === 'object'
      ? product.specifications
      : {}

  const inStock = Number(product.stock) > 0

  return (
    <main className="min-h-screen bg-[#f7faf8] text-[#18251f]">

      {/* Breadcrumb */}
      <div className="border-b border-[#e8eee9] bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-hidden px-5 py-5 text-xs sm:px-8 sm:text-sm">

          <Link
            to="/"
            className="shrink-0 text-[#8b9890] transition hover:text-[#249c69]"
          >
            Home
          </Link>

          <ChevronRight size={14} className="shrink-0 text-[#b4beb7]" />

          <Link
            to="/products"
            className="shrink-0 text-[#8b9890] transition hover:text-[#249c69]"
          >
            Products
          </Link>

          <ChevronRight size={14} className="shrink-0 text-[#b4beb7]" />

          <span className="truncate font-semibold text-[#26372d]">
            {product.name}
          </span>

        </div>
      </div>

      {/* Product Information */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-16">

        {/* Product Image */}
        <div className="relative">

          <div className="absolute -right-5 -top-5 h-40 w-40 rounded-full bg-[#dff4e7] opacity-70 blur-3xl" />

          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-[28px] border border-[#e8eee9] bg-white p-7 shadow-[0_10px_40px_rgba(20,50,35,0.04)] sm:p-12">

            <div className="absolute left-6 top-6 flex items-center gap-2 rounded-full border border-[#e5eee7] bg-white px-4 py-2 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#249c69]" />
              <span className="text-[10px] font-extrabold tracking-wider text-[#176b45]">
                NEXORA
              </span>
            </div>

            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="relative z-10 max-h-full w-full object-contain transition duration-500 hover:scale-105"
              />
            ) : (
              <Package
                size={100}
                strokeWidth={1.2}
                className="text-[#b7c5ba]"
              />
            )}

            <div className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f0f8f2] text-[#249c69]">
              <Sparkles size={20} />
            </div>

          </div>
        </div>

        {/* Product Details */}
        <div className="relative flex flex-col justify-center">

          <div className="flex flex-wrap items-center gap-3">

            <span className="inline-flex items-center gap-2 rounded-full bg-[#eaf7ef] px-4 py-2 text-[10px] font-extrabold tracking-[0.15em] text-[#249c69]">
              <Sparkles size={13} />
              NEXORA COLLECTION
            </span>

            <span className={`rounded-full px-4 py-2 text-[10px] font-bold ${
              inStock
                ? 'bg-[#eaf7ef] text-[#249c69]'
                : 'bg-red-50 text-red-600'
            }`}>
              {inStock ? 'In Stock' : 'Out of Stock'}
            </span>

          </div>

          <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-[#18251f] sm:text-4xl lg:text-[42px]">
            {product.name}
          </h1>

          <p className="mt-6 text-3xl font-extrabold tracking-tight text-[#176b45]">
            {formatPrice(product.selling_price)}
          </p>

          <div className="my-8 h-px bg-[#e5ece7]" />

          {/* Description */}
          <div>
            <h2 className="text-sm font-bold text-[#26372d]">
              Product Description
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#829087]">
              {product.description || 'No product description available.'}
            </p>
          </div>

          {/* Stock Information */}
          <div className="mt-7 flex items-center gap-4 rounded-2xl border border-[#e8eee9] bg-white p-4">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf7f0] text-[#249c69]">
              <Package size={21} />
            </div>

            <div className="flex-1">
              <p className="text-xs text-[#8b9890]">
                Available Stock
              </p>

              <p className="mt-1 text-sm font-bold text-[#26372d]">
                {product.stock} units
              </p>
            </div>

            <span className={`h-2.5 w-2.5 rounded-full ${
              inStock ? 'bg-[#2db579]' : 'bg-red-500'
            }`} />

          </div>

          {/* Benefits */}
          <div className="mt-7 grid grid-cols-2 gap-4 border-y border-[#e5ece7] py-6">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf7f0] text-[#249c69]">
                <ShieldCheck size={21} />
              </div>

              <span className="text-xs font-semibold text-[#637168]">
                Quality Products
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf7f0] text-[#249c69]">
                <Truck size={21} />
              </div>

              <span className="text-xs font-semibold text-[#637168]">
                Reliable Delivery
              </span>
            </div>

          </div>

          {/* Purchase Actions */}
          <div className="mt-7 grid gap-3 sm:grid-cols-2">

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!inStock || addingToCart}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#249c69] bg-white px-5 py-4 text-sm font-bold text-[#249c69] transition hover:bg-[#edf8f1] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {addingToCart ? (
                <LoaderCircle size={19} className="animate-spin" />
              ) : (
                <ShoppingCart size={19} />
              )}

              {addingToCart ? 'Adding...' : 'Add to Cart'}
            </button>

            <button
              type="button"
              disabled
              className="flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[#176b45] px-5 py-4 text-sm font-bold text-white opacity-60"
              title="Checkout integration will be implemented in the Checkout stage."
            >
              Buy Now
              <ArrowRight size={19} />
            </button>

          </div>

          {/* Cart Success */}
          {cartMessage && (
            <div className="mt-5 rounded-2xl border border-[#ccebd7] bg-[#eff9f2] p-4">

              <div className="flex items-start gap-3 text-[#20784e]">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white">
                  <Check size={17} />
                </div>

                <div>
                  <p className="text-sm font-bold">
                    Successfully Added!
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#668c75]">
                    {cartMessage}
                  </p>

                  <Link
                    to="/cart"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#176b45] underline"
                  >
                    View Shopping Cart
                    <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>

            </div>
          )}

          {/* Cart Error */}
          {cartError && (
            <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
              {cartError}
            </div>
          )}

          <p className="mt-4 text-center text-[11px] text-[#9aa59d]">
            Secure shopping experience with NEXORA.
          </p>

        </div>
      </section>

      {/* Specifications */}
      <section className="border-y border-[#e8eee9] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-16">

          <div className="max-w-3xl">

            <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#249c69]">
              <span className="h-[3px] w-6 rounded-full bg-[#249c69]" />
              Technical Information
            </div>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#18251f] sm:text-3xl">
              Product Specifications
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#89958d]">
              Detailed technical information about this product.
            </p>

            {Object.keys(specifications).length > 0 ? (
              <div className="mt-8 overflow-hidden rounded-2xl border border-[#e8eee9] bg-white">

                {Object.entries(specifications).map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-1 gap-2 border-b border-[#edf1ed] px-5 py-5 last:border-b-0 sm:grid-cols-2 sm:gap-6"
                  >
                    <span className="text-sm font-bold capitalize text-[#34443b]">
                      {key.replaceAll('_', ' ')}
                    </span>

                    <span className="break-words text-sm leading-6 text-[#829087]">
                      {typeof value === 'object'
                        ? JSON.stringify(value)
                        : String(value)}
                    </span>
                  </div>
                ))}

              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-[#dce8df] bg-[#f7faf8] px-6 py-10 text-center">
                <Package
                  size={30}
                  className="mx-auto text-[#9aaa9f]"
                />

                <p className="mt-3 text-sm text-[#89958d]">
                  No technical specifications available.
                </p>
              </div>
            )}

          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-16">

          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

            <div>
              <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#249c69]">
                <span className="h-[3px] w-6 rounded-full bg-[#249c69]" />
                You May Also Like
              </div>

              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#18251f] sm:text-3xl">
                Related Products
              </h2>

              <p className="mt-2 text-sm text-[#89958d]">
                Discover more products from NEXORA.
              </p>
            </div>

            <Link
              to="/products"
              className="hidden items-center gap-2 text-sm font-bold text-[#176b45] transition hover:text-[#249c69] sm:flex"
            >
              Browse all
              <ArrowRight size={17} />
            </Link>

          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">

            {relatedProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  navigate(`/products/${item.id}`)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="group overflow-hidden rounded-2xl border border-[#e8eee9] bg-white text-left transition duration-300 hover:-translate-y-1 hover:border-[#cce6d5] hover:shadow-[0_14px_35px_rgba(25,80,48,0.09)]"
              >

                <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[#f0f5f1] p-5">

                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <Package
                      size={40}
                      className="text-[#a0aea4]"
                    />
                  )}

                  <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[9px] font-extrabold tracking-wider text-[#176b45] shadow-sm">
                    NEXORA
                  </span>

                </div>

                <div className="p-4">

                  <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-[#26372d] transition group-hover:text-[#249c69]">
                    {item.name}
                  </h3>

                  <p className="mt-3 text-sm font-extrabold text-[#176b45]">
                    {formatPrice(item.selling_price)}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#edf1ed] pt-3">
                    <span className="text-[10px] font-semibold text-[#89958d]">
                      View Details
                    </span>

                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#edf7f0] text-[#249c69] transition group-hover:bg-[#249c69] group-hover:text-white">
                      <ArrowUpRight size={14} />
                    </span>
                  </div>

                </div>

              </button>
            ))}

          </div>

        </section>
      )}

      {/* Continue Shopping */}
      <div className="mx-auto max-w-7xl px-5 pb-14 sm:px-8">

        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#176b45] transition hover:text-[#249c69]"
        >
          <ArrowLeft size={17} />
          Continue Exploring Products
        </Link>

      </div>

    </main>
  )
}

export default ProductDetail
