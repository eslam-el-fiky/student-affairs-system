const page = (res, status, message) =>
  res.status(status).render('error', { status, message, currentUser: res.locals.currentUser || null, flash: res.locals.flash || null });

exports.notFound = (req, res) => page(res, 404, 'Page not found.');

exports.handler = (err, req, res, next) => {
  if (err.name && err.name.startsWith('Sequelize') && err.errors && err.errors.length) {
    return page(res, 400, err.errors[0].message);
  }
  console.error(err);
  page(res, 500, 'Server error. Please try again.');
};
