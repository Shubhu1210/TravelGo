/* adminKeyMiddleware.js — simple header-based protection for admin routes */
function adminKeyMiddleware(req, res, next) {
  const adminKey = req.headers['x-admin-key'];
  
  if (adminKey === 'admin123') {
    return next();
  }
  
  return res.status(403).json({ message: 'Unauthorized: Admin key required' });
}

module.exports = adminKeyMiddleware;
