// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// Pure scoring rules (no database), so they are easy to unit test.
const SETTINGS = {
  easy:   { timeLimit: 30, multiplier: 1 },
  medium: { timeLimit: 20, multiplier: 2 },
  hard:   { timeLimit: 10, multiplier: 3 },
};
const MODES = ['classic', 'timeattack', 'practice'];
const BASE_POINTS = 100;

// (base + time bonus) x difficulty x streak bonus; half points if a hint was used
function calculateScore({ difficulty, timeMs, streak, hinted = false }) {
  const { timeLimit, multiplier } = SETTINGS[difficulty];
  const limitMs = timeLimit * 1000;
  const t = Math.max(0, timeMs);
  const timeBonus = Math.max(0, Math.round(((limitMs - t) / limitMs) * 50));
  const streakMultiplier = 1 + Math.min(streak, 5) * 0.1;
  const points = Math.round((BASE_POINTS + timeBonus) * multiplier * streakMultiplier);
  return hinted ? Math.round(points / 2) : points;
}

module.exports = { SETTINGS, MODES, BASE_POINTS, calculateScore };
