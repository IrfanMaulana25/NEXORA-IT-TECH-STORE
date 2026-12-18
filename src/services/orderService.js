
import { supabase } from '../lib/supabase'

// Create a new order from the customer's cart.
export async function createOrder({
  recipientName,
  phone,
  address,
}) {
  const { data, error } = await supabase.rpc('create_order', {
    p_recipient_name: recipientName.trim(),
    p_phone: phone.trim(),
    p_address: address.trim(),
  })

  if (error) throw error

  if (!data) {
    throw new Error('Order was not created. Please try again.')
  }

  return data
}

// Get orders belonging to the currently logged-in customer.
export async function getMyOrders() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError) throw authError

  if (!user) {
    throw new Error('Please log in to view your orders.')
  }

  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      order_number,
      recipient_name,
      phone,
      address,
      total_amount,
      order_status,
      payment_status,
      paid_at,
      completed_at,
      cancelled_at,
      created_at,
      order_items (
        id,
        product_name,
        quantity,
        unit_price,
        subtotal
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) throw error

  return data || []
}
