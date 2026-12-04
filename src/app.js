// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const csrfGuard = require('./middleware/csrfGuard');
const errorHandler = require('./middleware/errorHandler');
require('./events/listeners'); // registers the event listeners

const app = express();
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1); // running behind a hosting proxy

// Security headers. Puzzle images come from another site, so allow https images.
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      'img-src': ["'self'", 'data:', 'https:'],
      'upgrade-insecure-requests': null,
    },
  },
}));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api', csrfGuard);
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/games', require('./routes/game.routes'));
app.use('/api', require('./routes/leaderboard.routes'));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);

module.exports = app;
