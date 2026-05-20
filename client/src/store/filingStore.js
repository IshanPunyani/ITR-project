import { create } from 'zustand'
import { supabase } from '../config/supabase'

const useFilingStore = create((set, get) => ({
  filings: [],
  currentFiling: null,
  filingMode: 'standard', // 'standard' or 'ai_assisted'
  loading: false,
  error: null,

  setFilingMode: (mode) => set({ filingMode: mode }),

  fetchFilings: async (clientId) => {
    set({ loading: true })
    const query = supabase
      .from('filings')
      .select('*, clients(name, pan)')
      .order('created_at', { ascending: false })

    if (clientId) query.eq('client_id', clientId)

    const { data, error } = await query
    if (error) {
      set({ error: error.message, loading: false })
    } else {
      set({ filings: data, loading: false })
    }
  },

  createFiling: async (filingData) => {
    set({ loading: true })
    const { data, error } = await supabase
      .from('filings')
      .insert(filingData)
      .select()
      .single()
    if (error) {
      set({ error: error.message, loading: false })
      return { error }
    }
    set((state) => ({
      filings: [data, ...state.filings],
      currentFiling: data,
      loading: false,
    }))
    return { data }
  },

  updateFiling: async (id, updates) => {
    const { data, error } = await supabase
      .from('filings')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) return { error }
    set((state) => ({
      filings: state.filings.map((f) => (f.id === id ? data : f)),
      currentFiling: state.currentFiling?.id === id ? data : state.currentFiling,
    }))
    return { data }
  },

  setCurrentFiling: (filing) => set({ currentFiling: filing }),

  clearError: () => set({ error: null }),
}))

export default useFilingStore
