// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// VIRTUAL IDENTITY: checks the JWT stored in the httpOnly cookie
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const token = req.cookies && req.cookies.token;
  if (!token) return res.status(401).json({ error: 'Please log in' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, username: payload.username };
    next();
  } catch (err) {
    res.status(401).json({ error: 'Session expired, please log in again' });
  }
};
