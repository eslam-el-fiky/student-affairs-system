// Wraps every async controller function so errors reach the Express error handler.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const wrapAll = (controller) => Object.fromEntries(Object.entries(controller).map(([k, fn]) => [k, wrap(fn)]));
module.exports = { wrap, wrapAll };
