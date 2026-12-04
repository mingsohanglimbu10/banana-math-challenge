// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// All SQL for games, rounds, leaderboard and stats. Parameterised (?) everywhere.
const db = require('../config/db');

exports.createGame = async (userId, mode, difficulty, lives, endsAtMs) => {
  const [r] = await db.query(
    'INSERT INTO games (user_id, mode, difficulty, lives_left, ends_at_ms) VALUES (?, ?, ?, ?, ?)',
    [userId, mode, difficulty, lives, endsAtMs]);
  return r.insertId;
};

exports.getGame = async (id) => {
  const [rows] = await db.query('SELECT * FROM games WHERE id = ?', [id]);
  return rows[0];
};

exports.updateGame = (id, g) => db.query(
  `UPDATE games SET score = ?, lives_left = ?, streak = ?, best_streak = ?, ends_at_ms = ?,
   status = ?, ended_at = IF(?, NOW(), NULL) WHERE id = ?`,
  [g.score, g.lives, g.streak, g.bestStreak, g.endsAtMs, g.finished ? 'finished' : 'active', g.finished ? 1 : 0, id]);

exports.createRound = async (gameId, imageUrl, solution, issuedAtMs) => {
  const [r] = await db.query(
    'INSERT INTO rounds (game_id, image_url, solution, issued_at_ms) VALUES (?, ?, ?, ?)',
    [gameId, imageUrl, solution, issuedAtMs]);
  return r.insertId;
};

exports.getRound = async (id) => {
  const [rows] = await db.query('SELECT * FROM rounds WHERE id = ?', [id]);
  return rows[0];
};

exports.answerRound = (id, guess, correct, timeMs) =>
  db.query('UPDATE rounds SET guess = ?, is_correct = ?, time_ms = ? WHERE id = ?', [guess, correct ? 1 : 0, timeMs, id]);

exports.markHint = async (roundId, gameId) => {
  await db.query('UPDATE rounds SET hint_used = 1 WHERE id = ?', [roundId]);
  await db.query('UPDATE games SET hints_used = hints_used + 1 WHERE id = ?', [gameId]);
};

// Filters are whitelisted in the controller; only fixed SQL fragments are joined here.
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

exports.userStats = async (userId) => {
  const [[t]] = await db.query(
    `SELECT COUNT(*) AS games_played, COALESCE(MAX(score),0) AS best_score, COALESCE(MAX(best_streak),0) AS best_streak
     FROM games WHERE user_id = ? AND status = 'finished'`, [userId]);
  const [[a]] = await db.query(
    `SELECT COUNT(*) AS answered, COALESCE(SUM(r.is_correct),0) AS correct,
            COALESCE(AVG(CASE WHEN r.is_correct = 1 THEN r.time_ms END),0) AS avg_ms
     FROM rounds r JOIN games g ON g.id = r.game_id
     WHERE g.user_id = ? AND r.is_correct IS NOT NULL`, [userId]);
  const [modes] = await db.query(
    `SELECT mode, MAX(score) AS best FROM games WHERE user_id = ? AND status = 'finished' GROUP BY mode`, [userId]);
  const [recent] = await db.query(
    `SELECT mode, difficulty, score, ended_at FROM games
     WHERE user_id = ? AND status = 'finished' ORDER BY ended_at DESC, id DESC LIMIT 10`, [userId]);
  return {
    gamesPlayed: Number(t.games_played), bestScore: Number(t.best_score), bestStreak: Number(t.best_streak),
    answered: Number(a.answered), correct: Number(a.correct), avgMs: Math.round(Number(a.avg_ms)),
    modeBests: modes.map((m) => ({ mode: m.mode, best: Number(m.best) })),
    recent,
  };
};
