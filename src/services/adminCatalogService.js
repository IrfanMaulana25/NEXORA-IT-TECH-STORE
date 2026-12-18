
import { supabase } from '../lib/supabase'

// ========================================
// GET ALL PRODUCTS FOR ADMIN
// ========================================

export async function getAdminProducts() {
  const { data, error } = await supabase.rpc('admin_get_products')

  if (error) {
    console.error('Failed to fetch admin products:', error)
    return { data: [], error }
  }

  return { data: data ?? [], error: null }
}

// ========================================
// GET ALL CATEGORIES FOR ADMIN
// ========================================

export async function getAdminCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, description, created_at')
    .order('name', { ascending: true })

  if (error) {
    console.error('Failed to fetch admin categories:', error)
    return { data: [], error }
  }

  return { data: data ?? [], error: null }
}

// ========================================
// CREATE PRODUCT
// ========================================

export async function createProduct(productData) {
  const { data, error } = await supabase.rpc(
    'admin_create_product',
    { p_product: productData }
  )

  return { data, error }
}

// ========================================
// UPDATE PRODUCT
// ========================================

export async function updateProduct(productId, productData) {
  const { data, error } = await supabase.rpc(
    'admin_update_product',
    {
      p_product_id: productId,
      p_product: productData,
    }
  )

  return { data, error }
}

// ========================================
// UPDATE PRODUCT STATUS
// ========================================

export async function updateProductStatus(productId, isActive) {
  const { error } = await supabase.rpc(
    'admin_update_product_status',
    {
      p_product_id: productId,
      p_is_active: isActive,
    }
  )

  return { data: null, error }
}

// CREATE CATEGORY
export async function createCategory(categoryData) {
  const { data, error } = await supabase.rpc(
    'admin_create_category',
    {
      p_name: categoryData.name,
      p_description: categoryData.description || null,
    }
  )

  return { data, error }
}

// UPDATE CATEGORY
export async function updateCategory(categoryId, categoryData) {
  const { data, error } = await supabase.rpc(
    'admin_update_category',
    {
      p_category_id: categoryId,
      p_name: categoryData.name,
      p_description: categoryData.description || null,
    }
  )

  return { data, error }
}

// DELETE CATEGORY
export async function deleteCategory(categoryId) {
  const { error } = await supabase.rpc(
    'admin_delete_category',
    {
      p_category_id: categoryId,
    }
  )

  return { error }
}