// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
require('dotenv').config(); // load .env BEFORE anything reads process.env

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error('JWT_SECRET is missing or too short (min 16 characters). Check your .env file.');
  process.exit(1);
}

const app = require('./app');
const db = require('./config/db');
const banana = require('./services/banana.service');

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await db.query('SELECT 1'); // fail fast if MySQL settings are wrong
    console.log('Connected to MySQL');
  } catch (err) {
    console.error('Cannot connect to MySQL. Check your .env file:', err.message);
    process.exit(1);
  }
  banana.warmUp(); // pre-fetch puzzles in the background
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
})();
