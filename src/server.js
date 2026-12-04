require('dotenv').config(); // load .env BEFORE anything reads process.env

// Validate the JWT secret to ensure it exists and meets the minimum security length.
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error('JWT_SECRET is missing or too short (min 16 characters). Check your .env file.');
  process.exit(1);
}

// Import the Express application, MySQL database connection, and banana puzzle service.
const app = require('./app');
const db = require('./config/db');
const banana = require('./services/banana.service');

// Set the server port using the environment variable or default to port 3000.
const PORT = process.env.PORT || 3000;

// Asynchronous initialization function for checking the database and starting the server.
(async () => {
  try {
    // Execute a simple query to verify that the MySQL database connection is working.
    await db.query('SELECT 1'); // fail fast if MySQL settings are wrong
    console.log('Connected to MySQL');
  } catch (err) {
    // Display the database connection error and stop the application if the connection fails.
    console.error('Cannot connect to MySQL. Check your .env file:', err.message);
    process.exit(1);
  }

  // Pre-fetch banana puzzles in the background to prepare the puzzle service.
  banana.warmUp(); // pre-fetch puzzles in the background

  // Start the Express server and display its local URL once it is running.
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
})();
