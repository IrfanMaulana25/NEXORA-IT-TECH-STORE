
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Laptop,
  Monitor,
  Keyboard,
  Mouse,
  Headphones,
  ShieldCheck,
  Truck,
  CreditCard,
  Headset,
  Sparkles,
  Zap,
  PackageCheck,
} from 'lucide-react'

import { Link } from 'react-router'
import { getFeaturedProducts } from '../services/productService'

const categories = [
  {
    name: 'Laptops',
    description: 'Power for every task',
    icon: Laptop,
  },
  {
    name: 'Monitors',
    description: 'See every detail',
    icon: Monitor,
  },
  {
    name: 'Keyboards',
    description: 'Type with precision',
    icon: Keyboard,
  },
  {
    name: 'Mice',
    description: 'Control with ease',
    icon: Mouse,
  },
  {
    name: 'Accessories',
    description: 'Complete your setup',
    icon: Headphones,
  },
]

const benefits = [
  {
    icon: Truck,
    title: 'Reliable Delivery',
    description: 'Your orders delivered safely.',
  },
  {
    icon: ShieldCheck,
    title: 'Quality Products',
    description: 'Carefully selected technology.',
  },
  {
    icon: CreditCard,
    title: 'Easy Checkout',
    description: 'A simple shopping experience.',
  },
  {
    icon: Headset,
    title: 'Customer Support',
    description: 'We are here to help you.',
  },
]

const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price)
}

function Home() {
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [productError, setProductError] = useState('')

  useEffect(() => {
    let mounted = true

    async function loadProducts() {
      const { data, error } = await getFeaturedProducts()

      if (!mounted) return

      if (error) {
        setProductError(
          'Unable to load products. Please try again later.'
        )
      } else {
        setProducts(data)
      }

      setLoadingProducts(false)
    }

    loadProducts()

    return () => {
      mounted = false
    }
  }, [])

  const heroProduct = products[0]
  const secondaryProduct = products[1]

  return (
    <div className="overflow-hidden bg-white">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#f5f8f5]">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-green-200/30 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-emerald-100/40 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24 lg:px-8">

          {/* Hero Text */}
          <div className="relative z-10">

            <div className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-2 text-xs font-bold tracking-wide text-forest shadow-sm">
              <Sparkles size={14} className="text-fresh" />
              YOUR TECHNOLOGY DESTINATION
            </div>

            <h1 className="mt-7 max-w-xl text-4xl font-extrabold leading-[1.12] tracking-tight text-charcoal sm:text-5xl lg:text-[62px]">
              Technology that
              <span className="block text-fresh">
                moves you forward.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-secondary">
              Discover reliable laptops, computer accessories,
              and essential technology to power your everyday life.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-forest px-7 py-4 text-sm font-bold text-white shadow-lg shadow-green-900/15 transition hover:-translate-y-0.5 hover:bg-fresh hover:shadow-xl"
              >
                Shop Now
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-7 py-4 text-sm font-bold text-charcoal transition hover:border-forest hover:text-forest"
              >
                Explore Products
                <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-4 text-sm font-medium text-secondary">
              <span className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-fresh" />
                Quality products
              </span>

              <span className="flex items-center gap-2">
                <Truck size={18} className="text-fresh" />
                Reliable delivery
              </span>
            </div>

          </div>

          {/* Hero Product Visual */}
          <div className="relative mx-auto w-full max-w-xl">

            <div className="absolute -right-5 top-0 h-40 w-40 rounded-full border border-green-300/50" />
            <div className="absolute -bottom-5 left-0 h-32 w-32 rounded-full bg-green-200/40 blur-2xl" />

            <div className="relative overflow-hidden rounded-[28px] border border-white bg-white p-4 shadow-2xl shadow-green-950/10 sm:p-6">

              <div className="flex items-center justify-between px-1 py-2">
                <div>
                  <p className="text-xs font-bold tracking-[0.18em] text-fresh">
                    NEXORA COLLECTION
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-charcoal">
                    Upgrade your setup.
                  </h2>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-forest">
                  <Zap size={21} fill="currentColor" />
                </div>
              </div>

            <div className="relative mt-5 flex h-[260px] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#092e23] via-[#126044] to-[#0b382b]">

                <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full border border-white/10" />
                <div className="absolute -bottom-20 -left-12 h-64 w-64 rounded-full border border-white/10" />

                {heroProduct?.image_url ? (
                  <img
  src={heroProduct.image_url}
  alt={heroProduct.name}
  className="relative z-10 h-[260px] w-full object-cover object-center drop-shadow-2xl transition duration-500 hover:scale-105"
/>
                ) : (
                  <Laptop
                    size={150}
                    strokeWidth={1}
                    className="relative z-10 text-white/90"
                  />
                )}

                <div className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-wider text-white backdrop-blur-md">
                  TECHNOLOGY FOR EVERYDAY
                </div>

              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">

                <div className="rounded-xl bg-[#f5f8f5] p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-secondary">
                    <PackageCheck size={15} className="text-fresh" />
                    Featured item
                  </div>

                  <p className="mt-2 line-clamp-1 text-sm font-bold text-charcoal">
                    {heroProduct?.name || 'Explore NEXORA'}
                  </p>

                  {heroProduct && (
                    <p className="mt-1 text-xs font-bold text-forest">
                      {formatPrice(heroProduct.selling_price)}
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-[#f5f8f5] p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-secondary">
                    <Sparkles size={15} className="text-fresh" />
                    Discover more
                  </div>

                  <p className="mt-2 line-clamp-1 text-sm font-bold text-charcoal">
                    {secondaryProduct?.name || 'Your next upgrade'}
                  </p>

                  <Link
                    to="/products"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-forest hover:text-fresh"
                  >
                    Explore collection
                    <ArrowRight size={12} />
                  </Link>
                </div>

              </div>

            </div>

            <div className="absolute -bottom-5 -right-3 hidden items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-xl sm:flex">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-forest">
                <ShieldCheck size={21} />
              </div>
              <div>
                <p className="text-xs font-bold text-charcoal">
                  Shop with confidence
                </p>
                <p className="mt-1 text-[10px] text-secondary">
                  Discover NEXORA products
                </p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* CATEGORY SECTION */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">

          <div className="flex flex-wrap items-end justify-between gap-4">

            <div>
              <div className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-fresh">
                <span className="h-1.5 w-6 rounded-full bg-fresh" />
                SHOP BY CATEGORY
              </div>

              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-charcoal sm:text-4xl">
                Explore our categories
              </h2>

              <p className="mt-3 text-sm leading-6 text-secondary">
                Find the right technology for your needs.
              </p>
            </div>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-bold text-forest transition hover:text-fresh"
            >
              View all products
              <ArrowRight size={16} />
            </Link>

          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">

            {categories.map((category) => {
              const Icon = category.icon

              return (
                <Link
                  key={category.name}
                  to="/products"
                  className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl hover:shadow-green-950/5 sm:p-6"
                >

                  <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-green-50 transition duration-300 group-hover:scale-150" />

                  <div className="relative">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0f6f1] text-forest transition duration-300 group-hover:bg-forest group-hover:text-white">
                      <Icon size={25} strokeWidth={1.7} />
                    </div>

                    <h3 className="mt-6 font-bold text-charcoal transition group-hover:text-forest">
                      {category.name}
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-secondary">
                      {category.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-forest">
                        Explore
                      </span>

                      <ArrowUpRight
                        size={17}
                        className="text-secondary transition group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-fresh"
                      />
                    </div>
                  </div>

                </Link>
              )
            })}

          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bg-[#f7f9f7] py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">

          <div className="flex flex-wrap items-end justify-between gap-4">

            <div>
              <div className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-fresh">
                <span className="h-1.5 w-6 rounded-full bg-fresh" />
                OUR COLLECTION
              </div>

              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-charcoal sm:text-4xl">
                Featured Products
              </h2>

              <p className="mt-3 text-sm leading-6 text-secondary">
                Explore technology for work, study, and entertainment.
              </p>
            </div>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-bold text-forest transition hover:text-fresh"
            >
              Browse all
              <ArrowRight size={16} />
            </Link>

          </div>

          {loadingProducts ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 bg-white"
                >
                  <div className="aspect-square bg-gray-100" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-3/4 rounded bg-gray-100" />
                    <div className="h-4 w-1/2 rounded bg-gray-100" />
                    <div className="h-6 w-2/3 rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : productError ? (
            <div className="mt-10 rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
              <p className="text-sm text-danger">
                {productError}
              </p>
            </div>
          ) : products.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-gray-100 bg-white px-6 py-14 text-center">
              <Laptop
                size={42}
                strokeWidth={1.4}
                className="mx-auto text-secondary"
              />

              <h3 className="mt-4 font-bold text-charcoal">
                No products available
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-secondary">
                There are currently no active products to display.
              </p>

              <Link
                to="/products"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-bold text-white transition hover:bg-fresh"
              >
                Browse Products
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

              {products.map((product) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition duration-300 hover:-translate-y-1 hover:border-green-100 hover:shadow-xl hover:shadow-green-950/5"
                >

                  <div className="relative aspect-square overflow-hidden bg-[#f3f6f3]">

                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Laptop
                          size={55}
                          strokeWidth={1.2}
                          className="text-secondary"
                        />
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full border border-white/80 bg-white/95 px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-forest shadow-sm">
                      NEXORA
                    </span>

                    <div className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-forest opacity-0 shadow-md transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <ArrowUpRight size={18} />
                    </div>

                  </div>

                  <div className="p-5">

                    <h3 className="line-clamp-2 min-h-12 font-bold leading-6 text-charcoal transition group-hover:text-fresh">
                      {product.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-secondary">
                      {product.description}
                    </p>

                    <p className="mt-4 text-lg font-extrabold tracking-tight text-forest">
                      {formatPrice(product.selling_price)}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">

                      <span className={`flex items-center gap-1.5 text-xs font-semibold ${
                        product.stock > 0
                          ? 'text-emerald-700'
                          : 'text-danger'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          product.stock > 0
                            ? 'bg-emerald-500'
                            : 'bg-red-500'
                        }`} />

                        {product.stock > 0
                          ? `Stock: ${product.stock}`
                          : 'Out of stock'}
                      </span>

                      <span className="text-xs font-bold text-forest transition group-hover:text-fresh">
                        View Details
                      </span>

                    </div>

                  </div>

                </Link>
              ))}

            </div>
          )}

        </div>
      </section>

      {/* PROMOTIONAL BANNER */}
      <section className="px-5 py-20 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-gradient-to-r from-[#082f23] via-[#10583e] to-[#16734c] px-7 py-14 shadow-xl shadow-green-950/10 md:px-14 md:py-16">

          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -right-5 -top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-36 right-1/4 h-72 w-72 rounded-full bg-green-300/10 blur-3xl" />

          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">

            <div className="max-w-xl">

              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-wider text-green-100 backdrop-blur-sm">
                <Sparkles size={14} />
                FIND YOUR NEXT UPGRADE
              </div>

              <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white md:text-4xl lg:text-5xl">
                Build a setup that works for you.
              </h2>

              <p className="mt-5 max-w-lg text-sm leading-7 text-white/75">
                Explore our technology collection and discover
                products that match your everyday needs.
              </p>

            </div>

            <Link
              to="/products"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-extrabold text-forest shadow-lg transition hover:-translate-y-1 hover:bg-green-50"
            >
              Explore Collection
              <ArrowRight size={17} />
            </Link>

          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="border-t border-gray-100 bg-[#f7f9f7] py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">

          <div className="mb-10 text-center">
            <p className="text-xs font-bold tracking-[0.18em] text-fresh">
              THE NEXORA EXPERIENCE
            </p>

            <h2 className="mt-3 text-2xl font-extrabold text-charcoal sm:text-3xl">
              Shopping made simple
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">

            {benefits.map((benefit) => {
              const Icon = benefit.icon

              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-gray-100 bg-white p-5 text-center transition hover:-translate-y-1 hover:shadow-lg sm:p-7"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-forest">
                    <Icon size={25} strokeWidth={1.7} />
                  </div>

                  <h3 className="mt-5 text-sm font-extrabold text-charcoal">
                    {benefit.title}
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-secondary">
                    {benefit.description}
                  </p>
                </div>
              )
            })}

          </div>
        </div>
      </section>

    </div>
  )
}

export default Home
