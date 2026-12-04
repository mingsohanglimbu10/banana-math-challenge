
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const csrfGuard = require('./middleware/csrfGuard');
const errorHandler = require('./middleware/errorHandler');
require('./events/listeners'); // registers the event listeners

// Create an Express application instance to configure the backend server.
const app = express();

// Enable trust proxy settings in production when the application runs behind a hosting proxy.
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1); // running behind a hosting proxy

// Configure security headers using Helmet to protect the application from common web vulnerabilities.
// Puzzle images are loaded from external HTTPS sources, so the Content Security Policy allows them.
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      // Retain Helmet's default Content Security Policy directives.
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),

      // Allow images from the application's own origin, embedded data, and HTTPS sources.
      'img-src': ["'self'", 'data:', 'https:'],

      // Disable automatic upgrading of insecure requests.
      'upgrade-insecure-requests': null,
    },
  },
}));

// Parse incoming JSON request bodies with a maximum size limit of 10 KB.
app.use(express.json({ limit: '10kb' }));

// Parse cookies attached to incoming HTTP requests.
app.use(cookieParser());

// Serve static frontend files from the public directory.
app.use(express.static(path.join(__dirname, '..', 'public')));

// Apply CSRF protection middleware to incoming API requests.
app.use('/api', csrfGuard);

// Register authentication-related API routes for login and account management.
app.use('/api/auth', require('./routes/auth.routes'));

// Register game-related API routes for gameplay operations.
app.use('/api/games', require('./routes/game.routes'));

// Register API routes responsible for leaderboard functionality.
app.use('/api', require('./routes/leaderboard.routes'));

// Handle requests to undefined API endpoints by returning a 404 JSON response.
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Register the centralized error-handling middleware for application errors.
app.use(errorHandler);

// Export the configured Express application so it can be started by the server entry point.
module.exports = app;
