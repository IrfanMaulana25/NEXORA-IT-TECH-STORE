
import { supabase } from '../lib/supabase'

// ========================================
// CUSTOMER: GET FEATURED PRODUCTS
// ========================================

export async function getFeaturedProducts() {
  const { data, error } = await supabase
    .from('products')
    .select(`
      id,
      category_id,
      name,
      description,
      image_url,
      selling_price,
      stock
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(4)

  if (error) {
    console.error('Failed to fetch featured products:', error)
    return { data: [], error }
  }

  return { data: data ?? [], error: null }
}

// ========================================
// CUSTOMER: GET ALL ACTIVE PRODUCTS
// ========================================

export async function getProducts({
  search = '',
  categoryId = '',
  minPrice = '',
  maxPrice = '',
  inStockOnly = false,
  sortBy = 'newest',
} = {}) {
  let query = supabase
    .from('products')
    .select(`
      id,
      category_id,
      name,
      description,
      image_url,
      selling_price,
      stock,
      created_at
    `)
    .eq('is_active', true)

  if (search.trim()) {
    query = query.ilike('name', `%${search.trim()}%`)
  }

  if (categoryId) {
    query = query.eq('category_id', categoryId)
  }

  if (minPrice !== '' && Number.isFinite(Number(minPrice))) {
    query = query.gte('selling_price', Number(minPrice))
  }

  if (maxPrice !== '' && Number.isFinite(Number(maxPrice))) {
    query = query.lte('selling_price', Number(maxPrice))
  }

  if (inStockOnly) {
    query = query.gt('stock', 0)
  }

  switch (sortBy) {
    case 'price-low':
      query = query.order('selling_price', { ascending: true })
      break

    case 'price-high':
      query = query.order('selling_price', { ascending: false })
      break

    case 'name':
      query = query.order('name', { ascending: true })
      break

    default:
      query = query.order('created_at', { ascending: false })
  }

  const { data, error } = await query

  if (error) {
    console.error('Failed to fetch products:', error)
    return { data: [], error }
  }

  return { data: data ?? [], error: null }
}

// ========================================
// CUSTOMER: GET PRODUCT CATEGORIES
// ========================================

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name')
    .order('name', { ascending: true })

  if (error) {
    console.error('Failed to fetch categories:', error)
    return { data: [], error }
  }

  return { data: data ?? [], error: null }
}

// ========================================
// CUSTOMER: GET PRODUCT DETAIL
// ========================================

export async function getProductById(productId) {
  if (!productId) {
    return {
      data: null,
      error: new Error('Product ID is required.'),
    }
  }

  const { data, error } = await supabase
    .from('products')
    .select(`
      id,
      category_id,
      name,
      description,
      specifications,
      image_url,
      selling_price,
      stock,
      created_at
    `)
    .eq('id', productId)
    .eq('is_active', true)
    .maybeSingle()

  if (error) {
    console.error('Failed to fetch product detail:', error)
    return { data: null, error }
  }

  if (!data) {
    return {
      data: null,
      error: new Error('Product not found.'),
    }
  }

  return { data, error: null }
}

// ========================================
// CUSTOMER: GET RELATED PRODUCTS
// ========================================

export async function getRelatedProducts(categoryId, productId) {
  if (!categoryId || !productId) {
    return { data: [], error: null }
  }

  const { data, error } = await supabase
    .from('products')
    .select(`
      id,
      category_id,
      name,
      description,
      image_url,
      selling_price,
      stock
    `)
    .eq('category_id', categoryId)
    .eq('is_active', true)
    .neq('id', productId)
    .order('created_at', { ascending: false })
    .limit(4)

  if (error) {
    console.error('Failed to fetch related products:', error)
    return { data: [], error }
  }

  return { data: data ?? [], error: null }
}


