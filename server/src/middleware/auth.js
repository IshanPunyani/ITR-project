const { supabaseAdmin } = require('../config/supabase')

// Verify JWT token from Supabase Auth
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: 'No token provided' })
    }

    const token = authHeader.split(' ')[1]
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)

    if (error || !user) {
      return res.status(401).json({ success: false, error: 'Invalid or expired token' })
    }

    // Fetch profile for role info
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    req.user = { ...user, profile }
    next()
  } catch (error) {
    res.status(401).json({ success: false, error: 'Authentication failed' })
  }
}

// Role-based access control
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.profile) {
      return res.status(403).json({ success: false, error: 'Access denied' })
    }

    if (!roles.includes(req.user.profile.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Required roles: ${roles.join(', ')}`,
      })
    }

    next()
  }
}

module.exports = { authenticate, authorize }
