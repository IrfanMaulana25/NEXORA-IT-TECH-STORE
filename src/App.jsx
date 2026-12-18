
import { useEffect } from 'react'
import AppRoutes from './routes/AppRoutes'
import { testSupabaseConnection } from './lib/supabase'
import AIChat from './components/AIChat'

function App() {
  useEffect(() => {
    testSupabaseConnection()
  }, [])

  return (
    <>
      <AppRoutes />
      <AIChat />
    </>
  )
}

export default App
