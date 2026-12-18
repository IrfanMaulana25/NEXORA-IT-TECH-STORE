
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
)

export async function testSupabaseConnection() {
  const { data, error } = await supabase
    .from('categories')
    .select('id')
    .limit(1)

  if (error) {
    console.error('Supabase connection failed:', error.message)
    return false
  }

  console.log('Supabase connection successful!')
  console.log('Test result:', data)

  return true
}
