// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
const repo = require('../repositories/game.repo');
const achievements = require('../services/achievements.service');

// Only allow known values (whitelist) from the query string
const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

exports.top = async (req, res) => {
  const mode = pick(req.query.mode, ['classic', 'timeattack'], 'classic');
  const difficulty = pick(req.query.difficulty, ['all', 'easy', 'medium', 'hard'], 'all');
  const period = pick(req.query.period, ['all', 'week'], 'all');
  res.json({ mode, difficulty, period, leaderboard: await repo.leaderboard(mode, difficulty, period) });
};

exports.myStats = async (req, res) => {
  const stats = await repo.userStats(req.user.id);
  res.json({ ...stats, achievements: await achievements.listFor(req.user.id) });
};
