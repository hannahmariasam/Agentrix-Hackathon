/**
 * Usage: router.get('/x', protect, allowRoles('ADMIN'), handler)
 */
const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    res.status(403);
    return next(new Error(`Access denied for role: ${req.user?.role || 'UNKNOWN'}`));
  }
  next();
};

/**
 * Blocks PSYCHOLOGIST / CLINIC accounts from any authenticated route
 * until Admin verification is complete.
 */
const requireVerified = (req, res, next) => {
  if (['PSYCHOLOGIST', 'CLINIC'].includes(req.user.role) && !req.user.isVerified) {
    res.status(403);
    return next(new Error('Application submitted. Pending Admin Verification.'));
  }
  next();
};

module.exports = { allowRoles, requireVerified };
