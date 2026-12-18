
import { useEffect, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Power,
  X,
  Package,
  RefreshCw,
  Tags,
  Trash2,
  Boxes,
  Layers3,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react'

import {
  getAdminProducts,
  getAdminCategories,
  createProduct,
  updateProduct,
  updateProductStatus,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../services/adminCatalogService'

const initialProductForm = {
  category_id: '',
  name: '',
  description: '',
  image_url: '',
  selling_price: '',
  cost_price: '',
  stock: '',
  specifications: '{}',
}

const initialCategoryForm = {
  name: '',
  description: '',
}

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)
}

function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [productForm, setProductForm] = useState(initialProductForm)

  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [categoryForm, setCategoryForm] = useState(initialCategoryForm)

  async function loadData() {
    setLoading(true)
    setErrorMessage('')

    const [productResult, categoryResult] = await Promise.all([
      getAdminProducts(),
      getAdminCategories(),
    ])

    if (productResult.error) {
      setErrorMessage(productResult.error.message)
    } else {
      setProducts(productResult.data)
    }

    if (categoryResult.error) {
      setErrorMessage(categoryResult.error.message)
    } else {
      setCategories(categoryResult.data)
    }

    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  function openCreateProductForm() {
    setEditingProduct(null)
    setProductForm({
      ...initialProductForm,
      category_id: categories[0]?.id ?? '',
    })
    setErrorMessage('')
    setSuccessMessage('')
    setShowProductForm(true)
  }

  function openEditProductForm(product) {
    setEditingProduct(product)
    setProductForm({
      category_id: product.category_id ?? '',
      name: product.name ?? '',
      description: product.description ?? '',
      image_url: product.image_url ?? '',
      selling_price: String(product.selling_price ?? ''),
      cost_price: String(product.cost_price ?? ''),
      stock: String(product.stock ?? ''),
      specifications: JSON.stringify(
        product.specifications ?? {},
        null,
        2
      ),
    })
    setErrorMessage('')
    setSuccessMessage('')
    setShowProductForm(true)
  }

  function handleProductChange(event) {
    const { name, value } = event.target
    setProductForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  async function handleProductSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (!productForm.category_id) {
      setErrorMessage('Please select a product category.')
      return
    }

    if (
      !productForm.name.trim() ||
      productForm.selling_price === '' ||
      productForm.cost_price === '' ||
      productForm.stock === ''
    ) {
      setErrorMessage('Please complete all required fields.')
      return
    }

    const sellingPrice = Number(productForm.selling_price)
    const costPrice = Number(productForm.cost_price)
    const stock = Number(productForm.stock)

    if (
      !Number.isFinite(sellingPrice) ||
      !Number.isFinite(costPrice) ||
      !Number.isInteger(stock) ||
      sellingPrice < 0 ||
      costPrice < 0 ||
      stock < 0
    ) {
      setErrorMessage(
        'Enter valid prices and a non-negative whole stock number.'
      )
      return
    }

    let specifications

    try {
      specifications = JSON.parse(productForm.specifications || '{}')

      if (
        specifications === null ||
        Array.isArray(specifications) ||
        typeof specifications !== 'object'
      ) {
        throw new Error('Specifications must be a JSON object.')
      }
    } catch {
      setErrorMessage(
        'Specifications must contain valid JSON, for example: {"RAM":"16GB"}.'
      )
      return
    }

    const productData = {
      category_id: productForm.category_id,
      name: productForm.name.trim(),
      description: productForm.description.trim(),
      image_url: productForm.image_url.trim() || null,
      selling_price: sellingPrice,
      cost_price: costPrice,
      stock,
      specifications,
    }

    setSaving(true)

    const result = editingProduct
      ? await updateProduct(editingProduct.id, productData)
      : await createProduct({
          ...productData,
          is_active: true,
        })

    setSaving(false)

    if (result.error) {
      setErrorMessage(result.error.message)
      return
    }

    setShowProductForm(false)
    setSuccessMessage(
      editingProduct
        ? 'Product updated successfully.'
        : 'Product created successfully.'
    )

    await loadData()
  }

  async function handleToggleProductStatus(product) {
    const nextStatus = !product.is_active

    const confirmed = window.confirm(
      nextStatus
        ? `Activate "${product.name}"?`
        : `Deactivate "${product.name}"?`
    )

    if (!confirmed) return

    setErrorMessage('')
    setSuccessMessage('')

    const { error } = await updateProductStatus(
      product.id,
      nextStatus
    )

    if (error) {
      setErrorMessage(error.message)
      return
    }

    setSuccessMessage(
      nextStatus
        ? 'Product activated successfully.'
        : 'Product deactivated successfully.'
    )

    await loadData()
  }

  function openCreateCategoryForm() {
    setEditingCategory(null)
    setCategoryForm(initialCategoryForm)
    setErrorMessage('')
    setSuccessMessage('')
    setShowCategoryForm(true)
  }

  function openEditCategoryForm(category) {
    setEditingCategory(category)
    setCategoryForm({
      name: category.name ?? '',
      description: category.description ?? '',
    })
    setErrorMessage('')
    setSuccessMessage('')
    setShowCategoryForm(true)
  }

  function handleCategoryChange(event) {
    const { name, value } = event.target
    setCategoryForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  async function handleCategorySubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (!categoryForm.name.trim()) {
      setErrorMessage('Category name is required.')
      return
    }

    const categoryData = {
      name: categoryForm.name.trim(),
      description: categoryForm.description.trim(),
    }

    setSaving(true)

    const result = editingCategory
      ? await updateCategory(editingCategory.id, categoryData)
      : await createCategory(categoryData)

    setSaving(false)

    if (result.error) {
      setErrorMessage(result.error.message)
      return
    }

    setShowCategoryForm(false)
    setSuccessMessage(
      editingCategory
        ? 'Category updated successfully.'
        : 'Category created successfully.'
    )

    await loadData()
  }

  async function handleDeleteCategory(category) {
    const productCount = products.filter(
      (product) => product.category_id === category.id
    ).length

    if (productCount > 0) {
      setErrorMessage(
        `Cannot delete "${category.name}" because it is used by ${productCount} product(s). Move those products to another category first.`
      )
      setSuccessMessage('')
      return
    }

    const confirmed = window.confirm(
      `Delete category "${category.name}"? This action cannot be undone.`
    )

    if (!confirmed) return

    setErrorMessage('')
    setSuccessMessage('')

    const { error } = await deleteCategory(category.id)

    if (error) {
      setErrorMessage(error.message)
      return
    }

    setSuccessMessage('Category deleted successfully.')
    await loadData()
  }

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.trim().toLowerCase())
  )

  const activeProducts = products.filter(
    (product) => product.is_active
  ).length

  const lowStockProducts = products.filter(
    (product) => product.is_active && Number(product.stock) <= 5
  ).length

  return (
    <main className="min-h-screen bg-[#f5f8f6] px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-[1500px] space-y-7">

        {/* PAGE HEADER */}
        <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Store Management
              </p>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#173e33] md:text-4xl">
              Products & Categories
            </h1>

            <p className="mt-2 text-sm text-gray-500 md:text-base">
              Manage your product catalog, categories, and inventory.
            </p>
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh Data
          </button>
        </section>

        {/* ALERT MESSAGES */}
        {errorMessage && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'Total Products',
              value: products.length,
              icon: Package,
              color: 'bg-blue-50 text-blue-600',
              accent: 'border-l-blue-500',
            },
            {
              label: 'Total Categories',
              value: categories.length,
              icon: Layers3,
              color: 'bg-violet-50 text-violet-600',
              accent: 'border-l-violet-500',
            },
            {
              label: 'Active Products',
              value: activeProducts,
              icon: CheckCircle2,
              color: 'bg-emerald-50 text-emerald-600',
              accent: 'border-l-emerald-500',
            },
            {
              label: 'Low Stock Products',
              value: lowStockProducts,
              icon: AlertCircle,
              color: 'bg-amber-50 text-amber-600',
              accent: 'border-l-amber-500',
            },
          ].map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.label}
                className={`rounded-2xl border border-gray-100 border-l-4 ${item.accent} bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {item.label}
                    </p>
                    <p className="mt-3 text-3xl font-bold text-[#173e33]">
                      {item.value}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${item.color}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            )
          })}
        </section>

        {/* CATEGORY MANAGEMENT */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-5 py-5 md:flex-row md:items-center md:px-7">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                <Tags size={21} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#173e33]">
                  Category Management
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {categories.length} categories registered
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openCreateCategoryForm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174b3b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103a2d]"
            >
              <Plus size={17} />
              Add Category
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-gray-500">
              Loading categories...
            </div>
          ) : categories.length === 0 ? (
            <div className="py-14 text-center">
              <Tags size={34} className="mx-auto text-gray-300" />
              <p className="mt-3 font-semibold text-gray-700">
                No categories found
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Add your first category to organize products.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left">
                <thead className="bg-[#f8faf9]">
                  <tr>
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Category Name
                    </th>
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Description
                    </th>
                    <th className="px-6 py-4 text-center text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Products
                    </th>
                    <th className="px-6 py-4 text-right text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {categories.map((category) => {
                    const productCount = products.filter(
                      (product) => product.category_id === category.id
                    ).length

                    return (
                      <tr
                        key={category.id}
                        className="transition hover:bg-[#f9fbfa]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                              <Tags size={18} />
                            </div>
                            <span className="text-sm font-semibold text-gray-800">
                              {category.name}
                            </span>
                          </div>
                        </td>

                        <td className="max-w-md px-6 py-4 text-sm text-gray-500">
                          {category.description || 'No description'}
                        </td>

                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex min-w-9 justify-center rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                            {productCount}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditCategoryForm(category)}
                              title="Edit category"
                              className="rounded-lg border border-gray-200 p-2.5 text-gray-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(category)}
                              title="Delete category"
                              className="rounded-lg border border-gray-200 p-2.5 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-gray-100 px-6 py-4">
            <p className="text-xs text-gray-400">
              Manage the categories available in your NEXORA store.
            </p>
          </div>
        </section>

        {/* PRODUCT CATALOG */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-5 py-5 md:px-7 lg:flex-row lg:items-center">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Boxes size={21} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#173e33]">
                  Product Catalog
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {products.length} products registered
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50 sm:w-64"
                />
              </div>

              <button
                type="button"
                onClick={openCreateProductForm}
                disabled={categories.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174b3b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103a2d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={17} />
                Add Product
              </button>
            </div>
          </div>

          {categories.length === 0 && !loading && (
            <div className="mx-5 mt-5 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800 md:mx-7">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p>
                Create at least one category before adding a product.
              </p>
            </div>
          )}

          {loading ? (
            <div className="py-16 text-center">
              <RefreshCw
                size={26}
                className="mx-auto animate-spin text-emerald-600"
              />
              <p className="mt-3 text-sm text-gray-500">
                Loading products...
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-16 text-center">
              <Package size={36} className="mx-auto text-gray-300" />
              <p className="mt-3 font-semibold text-gray-700">
                No products found
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Try another search or add a new product.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-[#f8faf9]">
                  <tr>
                    <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Product
                    </th>
                    <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Category
                    </th>
                    <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Selling Price
                    </th>
                    <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Cost Price
                    </th>
                    <th className="px-5 py-4 text-center text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Stock
                    </th>
                    <th className="px-5 py-4 text-center text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="transition hover:bg-[#f9fbfa]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-[#f8faf9]">
                            {product.image_url ? (
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="h-full w-full object-contain p-1"
                              />
                            ) : (
                              <ImageIcon
                                size={22}
                                className="text-gray-400"
                              />
                            )}
                          </div>

                          <div className="max-w-[240px]">
                            <p className="text-sm font-semibold text-gray-800">
                              {product.name}
                            </p>
                            <p className="mt-1 line-clamp-2 text-xs text-gray-400">
                              {product.description || 'No description'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
                          {product.categories?.name || '-'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm font-bold text-[#174b3b]">
                          {formatRupiah(product.selling_price)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-500">
                        {formatRupiah(product.cost_price)}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <span
                          className={`inline-flex min-w-9 justify-center rounded-lg px-3 py-1.5 text-xs font-bold ${
                            Number(product.stock) <= 5
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            product.is_active
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              product.is_active
                                ? 'bg-emerald-500'
                                : 'bg-gray-400'
                            }`}
                          />
                          {product.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditProductForm(product)}
                            title="Edit product"
                            className="rounded-lg border border-gray-200 p-2.5 text-gray-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleToggleProductStatus(product)
                            }
                            title={
                              product.is_active
                                ? 'Deactivate product'
                                : 'Activate product'
                            }
                            className={`rounded-lg border p-2.5 transition ${
                              product.is_active
                                ? 'border-gray-200 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            <Power size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4 md:px-7">
            <p className="text-xs text-gray-400">
              Showing {filteredProducts.length} of {products.length} products
            </p>
            <span className="text-xs font-semibold text-emerald-700">
              NEXORA Inventory
            </span>
          </div>
        </section>
      </div>

      {/* PRODUCT FORM MODAL */}
      {showProductForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102d24]/50 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Product Management
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#173e33]">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Enter the product information below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleProductSubmit}
              className="max-h-[75vh] space-y-5 overflow-y-auto p-6"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Product Name *
                </label>
                <input
                  name="name"
                  value={productForm.name}
                  onChange={handleProductChange}
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50"
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category *
                </label>
                <select
                  name="category_id"
                  value={productForm.category_id}
                  onChange={handleProductChange}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50"
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={productForm.description}
                  onChange={handleProductChange}
                  rows={3}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50"
                  placeholder="Describe the product"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Image URL
                </label>
                <input
                  name="image_url"
                  type="url"
                  value={productForm.image_url}
                  onChange={handleProductChange}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50"
                  placeholder="https://example.com/product.jpg"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { name: 'selling_price', label: 'Selling Price *' },
                  { name: 'cost_price', label: 'Cost Price *' },
                  { name: 'stock', label: 'Stock *' },
                ].map((field) => (
                  <div key={field.name}>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      {field.label}
                    </label>
                    <input
                      name={field.name}
                      type="number"
                      min="0"
                      step="1"
                      value={productForm[field.name]}
                      onChange={handleProductChange}
                      required
                      className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Specifications (JSON)
                </label>
                <textarea
                  name="specifications"
                  value={productForm.specifications}
                  onChange={handleProductChange}
                  rows={4}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono text-xs outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50"
                  placeholder={'{"RAM":"16GB","Storage":"1TB"}'}
                />
              </div>

              {errorMessage && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMessage}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#174b3b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#103a2d] disabled:opacity-50"
                >
                  {saving
                    ? 'Saving...'
                    : editingProduct
                      ? 'Save Changes'
                      : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY FORM MODAL */}
      {showCategoryForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102d24]/50 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Category Management
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#173e33]">
                  {editingCategory ? 'Edit Category' : 'Add New Category'}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Enter the category information below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCategoryForm(false)}
                className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleCategorySubmit}
              className="space-y-5 p-6"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category Name *
                </label>
                <input
                  name="name"
                  value={categoryForm.name}
                  onChange={handleCategoryChange}
                  required
                  maxLength={80}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50"
                  placeholder="For example: Accessories"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={categoryForm.description}
                  onChange={handleCategoryChange}
                  rows={4}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-50"
                  placeholder="Describe this category"
                />
              </div>

              {errorMessage && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMessage}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => setShowCategoryForm(false)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#174b3b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#103a2d] disabled:opacity-50"
                >
                  {saving
                    ? 'Saving...'
                    : editingCategory
                      ? 'Save Changes'
                      : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}

export default AdminProducts
