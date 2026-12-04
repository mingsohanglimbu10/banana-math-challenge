// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
const router = require('express').Router();
const wrap = require('../middleware/asyncHandler');
const requireAuth = require('../middleware/requireAuth');
const c = require('../controllers/leaderboard.controller');
const live = require('../events/live');

router.get('/leaderboard', wrap(c.top));
router.get('/users/me/stats', requireAuth, wrap(c.myStats));
router.get('/live', live.addClient); // Server-Sent Events stream

module.exports = router;
