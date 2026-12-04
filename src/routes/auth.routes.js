// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
const router = require('express').Router();
const wrap = require('../middleware/asyncHandler');
const requireAuth = require('../middleware/requireAuth');
const { loginLimiter, registerLimiter } = require('../middleware/rateLimit');
const c = require('../controllers/auth.controller');

router.post('/register', registerLimiter, wrap(c.register));
router.post('/login', loginLimiter, wrap(c.login));
router.post('/logout', requireAuth, c.logout);
router.get('/me', requireAuth, c.me);
router.post('/password', requireAuth, wrap(c.changePassword));

module.exports = router;
