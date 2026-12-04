// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// SECURITY: rate limiting against brute force and spam
const rateLimit = require('express-rate-limit');

const make = (windowMs, max, error) => rateLimit({
  windowMs, max, standardHeaders: true, legacyHeaders: false, message: { error },
});

exports.loginLimiter = make(15 * 60 * 1000, 30, 'Too many login attempts, try again later');
exports.registerLimiter = make(60 * 60 * 1000, 20, 'Too many accounts created, try again later');
exports.gameLimiter = make(60 * 1000, 120, 'Slow down a little!');
