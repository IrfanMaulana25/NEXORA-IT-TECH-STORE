
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  ArrowUpDown,
  Package,
  X,
  ChevronDown,
  ArrowUpRight,
  Sparkles,
  ShoppingBag,
  CheckCircle2,
} from 'lucide-react'

import {
  getProducts,
  getCategories,
} from '../services/productService'

const currencyFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])

  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sortBy, setSortBy] = useState('newest')

  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  // Load categories
  useEffect(() => {
    async function loadCategories() {
      const { data, error } = await getCategories()

      if (error) {
        console.error('Category loading failed:', error)
        return
      }

      setCategories(data)
    }

    loadCategories()
  }, [])

  // Load products whenever filters change
  useEffect(() => {
    let active = true

    async function loadProducts() {
      setLoading(true)
      setErrorMessage('')

      const { data, error } = await getProducts({
        search,
        categoryId,
        minPrice,
        maxPrice,
        inStockOnly,
        sortBy,
      })

      if (!active) return

      if (error) {
        setProducts([])
        setErrorMessage(
          'Unable to load products. Please try again later.'
        )
      } else {
        setProducts(data)
      }

      setLoading(false)
    }

    loadProducts()

    return () => {
      active = false
    }
  }, [
    search,
    categoryId,
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy,
  ])

  function resetFilters() {
    setSearch('')
    setCategoryId('')
    setMinPrice('')
    setMaxPrice('')
    setInStockOnly(false)
    setSortBy('newest')
  }

  const hasActiveFilters =
    search !== '' ||
    categoryId !== '' ||
    minPrice !== '' ||
    maxPrice !== '' ||
    inStockOnly

  return (
    <main className="min-h-screen bg-[#f7faf8] text-[#18251f]">

      {/* Page Heading */}
      <section className="relative overflow-hidden border-b border-[#e8eee9] bg-white">
        <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#e8f8ef] blur-3xl opacity-70" />

        <div className="relative mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-16">

          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#249c69]">
            <span className="h-[3px] w-6 rounded-full bg-[#249c69]" />
            NEXORA COLLECTION
          </div>

          <div className="mt-4 flex flex-col justify-between gap-5 md:flex-row md:items-end">

            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#18251f] md:text-5xl">
                Explore Our Products
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#84918a] md:text-base">
                Discover reliable technology, computer accessories,
                and essential products for your everyday needs.
              </p>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-full border border-[#e1eee5] bg-[#f2faf5] px-4 py-2.5 text-xs font-semibold text-[#277c54]">
              <Sparkles size={15} />
              Quality Technology
            </div>

          </div>
        </div>
      </section>

      {/* Catalog */}
      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-12">

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">

          {/* Filter Sidebar */}
          <aside className="h-fit rounded-2xl border border-[#e8eee9] bg-white p-5 shadow-[0_4px_20px_rgba(20,50,35,0.03)] lg:sticky lg:top-6">

            <div className="flex items-center justify-between border-b border-[#edf1ed] pb-5">

              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf7ef] text-[#249c69]">
                  <SlidersHorizontal size={17} />
                </div>

                <div>
                  <h2 className="text-sm font-bold text-[#18251f]">
                    Filters
                  </h2>
                  <p className="text-[11px] text-[#94a098]">
                    Refine your search
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#269c68] transition hover:text-[#126b43]"
              >
                <RotateCcw size={13} />
                Reset
              </button>

            </div>

            {/* Category */}
            <div className="mt-6">

              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#34443b]">
                Category
              </h3>

              <div className="space-y-3.5">

                <label className="flex cursor-pointer items-center gap-3 text-sm text-[#65736a] transition hover:text-[#249c69]">
                  <input
                    type="radio"
                    name="category"
                    checked={categoryId === ''}
                    onChange={() => setCategoryId('')}
                    className="h-4 w-4 accent-[#249c69]"
                  />
                  All Categories
                </label>

                {categories.map((category) => (
                  <label
                    key={category.id}
                    className="flex cursor-pointer items-center gap-3 text-sm text-[#65736a] transition hover:text-[#249c69]"
                  >
                    <input
                      type="radio"
                      name="category"
                      checked={categoryId === category.id}
                      onChange={() => setCategoryId(category.id)}
                      className="h-4 w-4 accent-[#249c69]"
                    />

                    {category.name}
                  </label>
                ))}

              </div>
            </div>

            <div className="my-6 border-t border-[#edf1ed]" />

            {/* Price */}
            <div>

              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#34443b]">
                Price Range
              </h3>

              <div className="space-y-3">

                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                  placeholder="Minimum price"
                  className="w-full rounded-xl border border-[#e5ebe6] bg-[#fbfdfb] px-4 py-3 text-sm text-[#34443b] outline-none transition placeholder:text-[#a3ada6] focus:border-[#36a875] focus:ring-4 focus:ring-[#36a875]/10"
                />

                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  placeholder="Maximum price"
                  className="w-full rounded-xl border border-[#e5ebe6] bg-[#fbfdfb] px-4 py-3 text-sm text-[#34443b] outline-none transition placeholder:text-[#a3ada6] focus:border-[#36a875] focus:ring-4 focus:ring-[#36a875]/10"
                />

              </div>
            </div>

            <div className="my-6 border-t border-[#edf1ed]" />

            {/* Stock */}
            <div>

              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#34443b]">
                Availability
              </h3>

              <label className="flex cursor-pointer items-center gap-3 text-sm text-[#65736a]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(event) => setInStockOnly(event.target.checked)}
                  className="h-4 w-4 rounded accent-[#249c69]"
                />

                In Stock Only
              </label>

            </div>

            <div className="mt-7 rounded-xl bg-[#f0f8f2] p-4">
              <div className="flex items-center gap-2 text-[#249c69]">
                <CheckCircle2 size={16} />
                <span className="text-xs font-bold">
                  Shop with confidence
                </span>
              </div>

              <p className="mt-2 text-[11px] leading-5 text-[#84918a]">
                Explore quality technology products from NEXORA.
              </p>
            </div>

          </aside>

          {/* Product Content */}
          <div className="min-w-0">

            {/* Search and Sorting */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

              <div className="group relative flex-1">

                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9aa79e] transition group-focus-within:text-[#249c69]"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search your favorite products..."
                  className="h-12 w-full rounded-xl border border-[#e5ebe6] bg-white pl-12 pr-4 text-sm text-[#34443b] outline-none shadow-sm transition placeholder:text-[#a3ada6] focus:border-[#36a875] focus:ring-4 focus:ring-[#36a875]/10"
                />

              </div>

              <div className="relative flex items-center">

                <ArrowUpDown
                  size={16}
                  className="absolute left-4 z-10 text-[#84918a]"
                />

                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="h-12 w-full min-w-[190px] appearance-none rounded-xl border border-[#e5ebe6] bg-white pl-10 pr-10 text-sm font-medium text-[#34443b] outline-none shadow-sm transition focus:border-[#36a875] focus:ring-4 focus:ring-[#36a875]/10"
                >
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-4 text-[#84918a]"
                />

              </div>

            </div>

            {/* Results */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">

              <div>
                <h2 className="text-base font-bold text-[#18251f]">
                  All Products
                </h2>

                <p className="mt-1 text-xs text-[#89958d]">
                  {loading
                    ? 'Finding the best products for you...'
                    : `${products.length} products found`}
                </p>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="flex items-center gap-1.5 rounded-full bg-[#edf8f1] px-3 py-2 text-xs font-semibold text-[#249c69] transition hover:bg-[#e0f3e7]"
                >
                  <X size={13} />
                  Clear filters
                </button>
              )}

            </div>

            {/* Loading */}
            {loading && (
              <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-2xl border border-[#e8eee9] bg-white"
                  >
                    <div className="aspect-square animate-pulse bg-[#edf3ee]" />

                    <div className="space-y-3 p-4">
                      <div className="h-4 w-3/4 animate-pulse rounded bg-[#edf3ee]" />
                      <div className="h-3 w-1/2 animate-pulse rounded bg-[#edf3ee]" />
                      <div className="h-4 w-2/3 animate-pulse rounded bg-[#edf3ee]" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error */}
            {!loading && errorMessage && (
              <div
                role="alert"
                className="mt-8 rounded-2xl border border-red-100 bg-red-50 p-8 text-center"
              >
                <Package
                  size={36}
                  className="mx-auto text-red-400"
                />

                <p className="mt-4 text-sm font-medium text-red-600">
                  {errorMessage}
                </p>

                <button
                  type="button"
                  onClick={() => setSortBy((value) => value)}
                  className="mt-4 text-sm font-semibold text-[#176b45] underline"
                >
                  Please refresh the page to try again.
                </button>
              </div>
            )}

            {/* Product Grid */}
            {!loading && !errorMessage && products.length > 0 && (
              <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">

                {products.map((product) => (
                  <article
                    key={product.id}
                    className="group overflow-hidden rounded-2xl border border-[#e8eee9] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#cce6d5] hover:shadow-[0_14px_35px_rgba(25,80,48,0.09)]"
                  >

                    <Link
                      to={`/products/${product.id}`}
                      className="block"
                    >

                      {/* Product Image */}
                      <div className="relative aspect-square overflow-hidden bg-[#f0f5f1]">

                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-contain p-2 transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#a0aea4]">
                            <Package size={46} strokeWidth={1.2} />
                          </div>
                        )}

                        <span className="absolute left-3 top-3 rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-[9px] font-extrabold tracking-wider text-[#176b45] shadow-sm">
                          NEXORA
                        </span>

                        <div className="absolute bottom-3 right-3 flex h-8 w-8 translate-y-2 items-center justify-center rounded-full bg-white text-[#249c69] opacity-0 shadow-md transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                          <ArrowUpRight size={16} />
                        </div>

                      </div>

                      {/* Product Information */}
                      <div className="p-3.5 sm:p-4">

                        <h3 className="min-h-10 text-sm font-bold leading-5 text-[#24332a] transition group-hover:text-[#249c69] line-clamp-2">
                          {product.name}
                        </h3>

                        <p className="mt-2 min-h-9 line-clamp-2 text-[11px] leading-5 text-[#8b9890]">
                          {product.description || 'Quality technology product from NEXORA.'}
                        </p>

                        <p className="mt-4 text-sm font-extrabold tracking-tight text-[#176b45]">
                          {currencyFormatter.format(product.selling_price)}
                        </p>

                        <div className="mt-4 flex items-center justify-between gap-1 border-t border-[#edf1ed] pt-3">

                          <span className={`flex items-center gap-1 text-[10px] font-semibold ${
                            product.stock > 0
                              ? 'text-[#269c68]'
                              : 'text-red-500'
                          }`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${
                              product.stock > 0
                                ? 'bg-[#35b879]'
                                : 'bg-red-500'
                            }`} />

                            {product.stock > 0
                              ? `Stock: ${product.stock}`
                              : 'Out of Stock'}
                          </span>

                          <span className="flex items-center gap-1 text-[10px] font-bold text-[#506258] transition group-hover:text-[#249c69]">
                            Details
                            <ArrowUpRight size={12} />
                          </span>

                        </div>

                      </div>

                    </Link>

                  </article>
                ))}

              </div>
            )}

            {/* Empty State */}
            {!loading && !errorMessage && products.length === 0 && (
              <div className="mt-8 rounded-2xl border border-[#e8eee9] bg-white px-5 py-20 text-center shadow-sm">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#edf7f0] text-[#249c69]">
                  <ShoppingBag size={29} strokeWidth={1.5} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-[#24332a]">
                  No Products Found
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#8b9890]">
                  We couldn't find any products matching your search.
                  Try adjusting your search or filters.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 rounded-xl bg-[#249c69] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#176b45]"
                >
                  Reset Filters
                </button>

              </div>
            )}

          </div>
        </div>
      </section>
    </main>
  )
}

export default Products
