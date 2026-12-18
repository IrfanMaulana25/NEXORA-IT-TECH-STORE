
import { supabase } from '../lib/supabase'

// Get sales report for admin
export async function getAdminSalesReport() {
  const { data, error } = await supabase.rpc(
    'admin_get_sales_report'
  )

  if (error) {
    throw error
  }

  return data
}
