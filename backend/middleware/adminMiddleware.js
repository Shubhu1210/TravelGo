/* adminMiddleware.js — checks if req.user has admin role */
function adminMiddleware(req, res, next) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin only' });
    }
    next();
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = adminMiddleware;