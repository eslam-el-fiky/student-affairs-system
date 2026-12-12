// One-time messages shown after a redirect (stored in a short-lived cookie).
module.exports = (req, res, next) => {
  res.locals.flash = null;
  if (req.cookies && req.cookies.flash) {
    try { res.locals.flash = JSON.parse(req.cookies.flash); } catch (e) { /* ignore */ }
    res.clearCookie('flash');
  }
  res.flash = (type, msg) => res.cookie('flash', JSON.stringify({ type, msg }), { httpOnly: true, sameSite: 'strict', maxAge: 15000 });
  next();
};
