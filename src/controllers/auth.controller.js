// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
const auth = require('../services/auth.service');

const cookieOptions = () => ({
  httpOnly: true,                                   // JavaScript can't read it (XSS protection)
  sameSite: 'strict',                               // not sent on cross-site requests (CSRF protection)
  secure: process.env.NODE_ENV === 'production',    // HTTPS only when deployed
});

exports.register = async (req, res) => res.status(201).json({ user: await auth.register(req.body) });

exports.login = async (req, res) => {
  const { token, user } = await auth.login(req.body);
  res.cookie('token', token, { ...cookieOptions(), maxAge: 2 * 60 * 60 * 1000 });
  res.json({ user });
};

exports.logout = (req, res) => {
  res.clearCookie('token', cookieOptions());
  res.json({ ok: true });
};

exports.me = (req, res) => res.json({ user: req.user });

exports.changePassword = async (req, res) => {
  await auth.changePassword(req.user.id, req.body);
  res.json({ ok: true });
};
