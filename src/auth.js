const { AppError } = require('./errors');

function requireLogin(req, res, next) {
  if (!req.session.user) return next(new AppError(401, 'Please log in first.'));
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user) return next(new AppError(401, 'Please log in first.'));
    if (!roles.includes(req.session.user.role)) {
      return next(new AppError(403, `This action needs the ${roles.join(' or ')} role.`));
    }
    next();
  };
}

function pageGuard(allowedRoles) {
  return (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const u = req.session.user;
    if (!u) return res.redirect('/login.html');
    if (allowedRoles && !allowedRoles.includes(u.role)) return res.redirect(u.role === 'guest' ? '/portal.html' : '/dashboard.html');
    next();
  };
}

module.exports = { requireLogin, requireRole, pageGuard };
