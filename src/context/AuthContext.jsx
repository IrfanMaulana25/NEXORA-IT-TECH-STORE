
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function loadProfile(currentUser) {
      if (!currentUser) {
        if (mounted) setProfile(null)
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, phone, role')
        .eq('id', currentUser.id)
        .single()

      if (!mounted) return

      if (error) {
        console.error('Profile fetch failed:', error.message)
        setProfile(null)
        return
      }

      setProfile(data)
    }

    async function initializeAuth() {
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        console.error('Session fetch failed:', error.message)
      }

      if (!mounted) return

      const currentSession = data?.session ?? null

      setSession(currentSession)
      setUser(currentSession?.user ?? null)

      await loadProfile(currentSession?.user ?? null)

      if (mounted) setLoading(false)
    }

    initializeAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        if (!mounted) return

        setSession(currentSession)
        setUser(currentSession?.user ?? null)

        if (!currentSession) {
          setProfile(null)
          setLoading(false)
          return
        }

        setLoading(true)

        Promise.resolve()
          .then(() => loadProfile(currentSession.user))
          .finally(() => {
            if (mounted) setLoading(false)
          })
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // REGISTER
  async function register(fullName, email, password) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    })

    return { data, error }
  }

  // LOGIN
  async function login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    return { data, error }
  }

  // LOGOUT
  async function logout() {
    const { error } = await supabase.auth.signOut()

    return { error }
  }

  const value = {
    session,
    user,
    profile,
    loading,
    isAuthenticated: !!user,
    isAdmin: profile?.role === 'admin',
    register,
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    )
  }

  return context
}
