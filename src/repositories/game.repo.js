// All SQL for games, rounds, leaderboard and stats. Parameterised (?) everywhere.
// This module handles database operations related to game sessions, individual
// rounds, player answers, hints, leaderboards, and user performance statistics.

const db = require('../config/db');

// Creates a new game record in the database with the player's selected settings.
// Returns the automatically generated ID of the newly created game.
exports.createGame = async (userId, mode, difficulty, lives, endsAtMs) => {
  const [r] = await db.query(
    'INSERT INTO games (user_id, mode, difficulty, lives_left, ends_at_ms) VALUES (?, ?, ?, ?, ?)',
    [userId, mode, difficulty, lives, endsAtMs]);
  return r.insertId;
};

// Retrieves a game record using its unique game ID.
// Returns the first matching game record.
exports.getGame = async (id) => {
  const [rows] = await db.query('SELECT * FROM games WHERE id = ?', [id]);
  return rows[0];
};

// Updates the current state of a game, including its score, remaining lives,
// streak information, timer, and status. If the game is finished, records the
// ending timestamp; otherwise, keeps ended_at as NULL.
exports.updateGame = (id, g) => db.query(
  `UPDATE games SET score = ?, lives_left = ?, streak = ?, best_streak = ?, ends_at_ms = ?,
   status = ?, ended_at = IF(?, NOW(), NULL) WHERE id = ?`,
  [g.score, g.lives, g.streak, g.bestStreak, g.endsAtMs, g.finished ? 'finished' : 'active', g.finished ? 1 : 0, id]);

// Creates a new round associated with a specific game.
// Stores the banana image, correct solution, and issue timestamp.
// Returns the automatically generated round ID.
exports.createRound = async (gameId, imageUrl, solution, issuedAtMs) => {
  const [r] = await db.query(
    'INSERT INTO rounds (game_id, image_url, solution, issued_at_ms) VALUES (?, ?, ?, ?)',
    [gameId, imageUrl, solution, issuedAtMs]);
  return r.insertId;
};

// Retrieves the details of a specific round using its unique ID.
// Returns the first matching round record.
exports.getRound = async (id) => {
  const [rows] = await db.query('SELECT * FROM rounds WHERE id = ?', [id]);
  return rows[0];
};

// Records the player's submitted answer, whether it was correct,
// and the time taken to answer the round.
exports.answerRound = (id, guess, correct, timeMs) =>
  db.query('UPDATE rounds SET guess = ?, is_correct = ?, time_ms = ? WHERE id = ?', [guess, correct ? 1 : 0, timeMs, id]);

// Marks a hint as used for the specified round and increments the total
// number of hints used in the associated game.
exports.markHint = async (roundId, gameId) => {
  await db.query('UPDATE rounds SET hint_used = 1 WHERE id = ?', [roundId]);
  await db.query('UPDATE games SET hints_used = hints_used + 1 WHERE id = ?', [gameId]);
};

// Filters are whitelisted in the controller; only fixed SQL fragments are joined here.
// Retrieves the top 20 players based on their best scores for the selected
// game mode, difficulty, and time period. Optional filters are applied
// depending on the selected difficulty and leaderboard period.
exports.leaderboard = async (mode, difficulty, period) => {
  const where = ["g.status = 'finished'", 'g.mode = ?'];
  const params = [mode];
  if (difficulty !== 'all') { where.push('g.difficulty = ?'); params.push(difficulty); }
  if (period === 'week') where.push('g.ended_at >= (NOW() - INTERVAL 7 DAY)');
  const [rows] = await db.query(
    `SELECT u.username, MAX(g.score) AS best_score, COUNT(*) AS games_played
     FROM games g JOIN users u ON u.id = g.user_id
     WHERE ${where.join(' AND ')}
     GROUP BY u.id, u.username
     ORDER BY best_score DESC, games_played ASC
     LIMIT 20`, params);
  return rows;
};

// Retrieves performance statistics for a specific user, including completed
// games, highest score, best streak, answer accuracy data, and average response time.
// Also collects the user's best scores for each game mode and their 10 most
// recent completed games.
exports.userStats = async (userId) => {
  // Retrieves the user's overall game performance statistics.
  const [[t]] = await db.query(
    `SELECT COUNT(*) AS games_played, COALESCE(MAX(score),0) AS best_score, COALESCE(MAX(best_streak),0) AS best_streak
     FROM games WHERE user_id = ? AND status = 'finished'`, [userId]);

  // Calculates the total number of answered rounds, correct answers,
  // and average response time for correctly answered rounds.
  const [[a]] = await db.query(
    `SELECT COUNT(*) AS answered, COALESCE(SUM(r.is_correct),0) AS correct,
            COALESCE(AVG(CASE WHEN r.is_correct = 1 THEN r.time_ms END),0) AS avg_ms
     FROM rounds r JOIN games g ON g.id = r.game_id
     WHERE g.user_id = ? AND r.is_correct IS NOT NULL`, [userId]);

  // Retrieves the highest score achieved by the user in each game mode.
  const [modes] = await db.query(
    `SELECT mode, MAX(score) AS best FROM games WHERE user_id = ? AND status = 'finished' GROUP BY mode`, [userId]);

  // Retrieves the user's 10 most recently completed games, ordered by
  // completion date and game ID.
  const [recent] = await db.query(
    `SELECT mode, difficulty, score, ended_at FROM games
     WHERE user_id = ? AND status = 'finished' ORDER BY ended_at DESC, id DESC LIMIT 10`, [userId]);

  // Converts database numeric values into JavaScript numbers and organizes
  // the collected statistics into a structured object for the application.
  return {
    gamesPlayed: Number(t.games_played), bestScore: Number(t.best_score), bestStreak: Number(t.best_streak),
    answered: Number(a.answered), correct: Number(a.correct), avgMs: Math.round(Number(a.avg_ms)),
    modeBests: modes.map((m) => ({ mode: m.mode, best: Number(m.best) })),
    recent,
  };
};