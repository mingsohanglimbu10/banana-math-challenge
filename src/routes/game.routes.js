// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
const router = require('express').Router();
const wrap = require('../middleware/asyncHandler');
const requireAuth = require('../middleware/requireAuth');
const { gameLimiter } = require('../middleware/rateLimit');
const c = require('../controllers/game.controller');

router.use(requireAuth, gameLimiter); // every game route needs a logged-in user
router.post('/', wrap(c.start));
router.post('/:id/answer', wrap(c.answer));
router.post('/:id/timeout', wrap(c.timeout));
router.post('/:id/hint', wrap(c.hint));
router.post('/:id/finish', wrap(c.finish));

module.exports = router;
