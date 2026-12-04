// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// One place that turns errors into JSON responses
module.exports = (err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Server error' : err.message });
};
