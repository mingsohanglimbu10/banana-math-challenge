// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// Sends errors from async route handlers to the error handler
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
