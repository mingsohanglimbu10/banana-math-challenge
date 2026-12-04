
const repo = require('../repositories/game.repo');
const achievements = require('../services/achievements.service');

// Only allow known values (whitelist) from the query string
// Validates a query parameter against an allowed list and returns a fallback value if it is invalid.
const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

// Handles requests to retrieve the leaderboard based on the selected filters.
exports.top = async (req, res) => {
  // Retrieve and validate the requested game mode, defaulting to classic if invalid.
  const mode = pick(req.query.mode, ['classic', 'timeattack'], 'classic');

  // Retrieve and validate the requested difficulty level, defaulting to all levels if invalid.
  const difficulty = pick(req.query.difficulty, ['all', 'easy', 'medium', 'hard'], 'all');

  // Retrieve and validate the requested time period, defaulting to all-time results if invalid.
  const period = pick(req.query.period, ['all', 'week'], 'all');

  // Fetch the leaderboard using the selected filters and return the results as JSON.
  res.json({ mode, difficulty, period, leaderboard: await repo.leaderboard(mode, difficulty, period) });
};

// Handles requests to retrieve statistics and achievements for the authenticated user.
exports.myStats = async (req, res) => {
  // Retrieve the user's game statistics from the game repository.
  const stats = await repo.userStats(req.user.id);

  // Return the user's statistics along with their list of earned achievements.
  res.json({ ...stats, achievements: await achievements.listFor(req.user.id) });
};
