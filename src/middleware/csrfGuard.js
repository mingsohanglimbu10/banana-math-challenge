// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// VIRTUAL IDENTITY / SECURITY: every state-changing request must carry a custom header.
// A malicious website cannot add custom headers to cross-site requests, so this
// (together with SameSite cookies) blocks CSRF attacks.
module.exports = (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('X-Requested-With') !== 'fetch') return res.status(403).json({ error: 'Blocked by CSRF protection' });
  next();
};
