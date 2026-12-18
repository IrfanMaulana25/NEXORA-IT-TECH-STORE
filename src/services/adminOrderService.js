
import { supabase } from '../lib/supabase'

// Get all orders for admin
export async function getAdminOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      user_id,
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
        product_id,
        product_name,
        quantity,
        unit_price,
        subtotal
      )
    `)
    .order('created_at', { ascending: false })

  if (error) {
    throw error
  }

  return data || []
}

// Complete a paid order
export async function completeOrder(orderId) {
  const { data, error } = await supabase.rpc('complete_order', {
    p_order_id: orderId,
  })

  if (error) {
    throw error
  }

  return data
}
