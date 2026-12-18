
import { supabase } from '../lib/supabase'

// Get the current customer's cart and its products.
export async function getCartItems() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError) throw authError

  if (!user) {
    return { items: [], authenticated: false }
  }

  const { data: cart, error: cartError } = await supabase
    .from('carts')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (cartError) throw cartError

  if (!cart) {
    return { items: [], authenticated: true }
  }

  const { data, error } = await supabase
    .from('cart_items')
    .select(`
      id,
      cart_id,
      product_id,
      quantity,
      products (
        id,
        name,
        description,
        image_url,
        selling_price,
        stock,
        is_active
      )
    `)
    .eq('cart_id', cart.id)
    .order('created_at', { ascending: false })

  if (error) throw error

  const items = (data || []).filter(
    (item) => item.products?.is_active
  )

  return {
    items,
    authenticated: true,
  }
}

// Add one product or increase its existing quantity.
export async function addToCart(productId, quantity = 1) {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error('Invalid product quantity.')
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError) throw authError

  if (!user) {
    throw new Error('Please log in before adding products to your cart.')
  }

  // Always check the latest product data from Supabase.
  const { data: product, error: productError } = await supabase
    .from('products')
    .select('id, name, stock, is_active')
    .eq('id', productId)
    .maybeSingle()

  if (productError) throw productError

  if (!product || !product.is_active) {
    throw new Error('This product is unavailable.')
  }

  if (product.stock < 1) {
    throw new Error('This product is out of stock.')
  }

  // Find the customer's cart.
  let { data: cart, error: cartError } = await supabase
    .from('carts')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (cartError) throw cartError

  // Create a cart if the customer does not have one.
  if (!cart) {
    const { data: newCart, error: createCartError } = await supabase
      .from('carts')
      .insert({ user_id: user.id })
      .select('id')
      .single()

    if (createCartError) throw createCartError

    cart = newCart
  }

  // Check whether the product already exists in this cart.
  const { data: existingItem, error: itemError } = await supabase
    .from('cart_items')
    .select('id, quantity')
    .eq('cart_id', cart.id)
    .eq('product_id', productId)
    .maybeSingle()

  if (itemError) throw itemError

  const currentQuantity = existingItem?.quantity ?? 0
  const newQuantity = currentQuantity + quantity

  if (newQuantity > product.stock) {
    throw new Error(
      `Only ${product.stock} units are currently available.`
    )
  }

  if (existingItem) {
    const { error: updateError } = await supabase
      .from('cart_items')
      .update({
        quantity: newQuantity,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existingItem.id)
      .eq('cart_id', cart.id)

    if (updateError) throw updateError
  } else {
    const { error: insertError } = await supabase
      .from('cart_items')
      .insert({
        cart_id: cart.id,
        product_id: productId,
        quantity,
      })

    if (insertError) throw insertError
  }

  return {
    productName: product.name,
    quantity: newQuantity,
  }
}

// Update an item's quantity.
export async function updateCartItemQuantity(item, newQuantity) {
  if (!Number.isInteger(newQuantity) || newQuantity < 1) {
    throw new Error('Quantity must be at least 1.')
  }

  const product = item.products

  if (!product || !product.is_active) {
    throw new Error('This product is no longer available.')
  }

  if (newQuantity > product.stock) {
    throw new Error('Requested quantity exceeds available stock.')
  }

  const { error } = await supabase
    .from('cart_items')
    .update({
      quantity: newQuantity,
      updated_at: new Date().toISOString(),
    })
    .eq('id', item.id)
    .eq('cart_id', item.cart_id)

  if (error) throw error

  return newQuantity
}

// Remove an item from the cart.
export async function removeCartItem(item) {
  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('id', item.id)
    .eq('cart_id', item.cart_id)

  if (error) throw error

  return true
}
