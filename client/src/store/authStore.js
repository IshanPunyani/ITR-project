import { create } from 'zustand'
import { supabase } from '../config/supabase'

const useAuthStore = create((set, get) => ({
  user: null,
  profile: null,
  session: null,
  loading: true,
  error: null,

  initialize: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        const profile = await get().fetchProfile(session.user.id)
        set({ user: session.user, session, profile, loading: false })
      } else {
        set({ loading: false })
      }

      supabase.auth.onAuthStateChange(async (event, session) => {
        if (session) {
          const profile = await get().fetchProfile(session.user.id)
          set({ user: session.user, session, profile })
        } else {
          set({ user: null, session: null, profile: null })
        }
      })
    } catch (error) {
      set({ error: error.message, loading: false })
    }
  },

  fetchProfile: async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (error) return null
    return data
  },

  login: async (email, password) => {
    set({ loading: true, error: null })
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) {
      set({ error: error.message, loading: false })
      return { error }
    }
    const profile = await get().fetchProfile(data.user.id)
    set({ user: data.user, session: data.session, profile, loading: false })
    return { data }
  },

  signup: async (email, password, metadata) => {
    set({ loading: true, error: null })
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: metadata },
    })
    if (error) {
      set({ error: error.message, loading: false })
      return { error }
    }
    set({ loading: false })
    return { data }
  },

  logout: async () => {
    await supabase.auth.signOut()
    set({ user: null, session: null, profile: null })
  },

  resetPassword: async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    return { error }
  },

  clearError: () => set({ error: null }),
}))

export default useAuthStore
