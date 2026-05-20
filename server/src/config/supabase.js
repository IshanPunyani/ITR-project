const { createClient } = require('@supabase/supabase-js')
const config = require('./index')

// Service role client (admin access)
const supabaseAdmin = createClient(
  config.supabase.url,
  config.supabase.serviceKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
)

// Anon client for regular operations
const supabaseAnon = createClient(
  config.supabase.url,
  config.supabase.anonKey
)

module.exports = { supabaseAdmin, supabaseAnon }
