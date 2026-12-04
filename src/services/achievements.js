// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// Pure achievement rules (no database).
const DEFS = {
  FIRST_GAME:  { name: 'First Peel',      description: 'Finish your first game',            icon: '🍌' },
  STREAK_5:    { name: 'On a Roll',       description: 'Get 5 correct answers in a row',    icon: '🔥' },
  STREAK_10:   { name: 'Unstoppable',     description: 'Get 10 correct answers in a row',   icon: '⚡' },
  SPEED_DEMON: { name: 'Speed Demon',     description: 'Answer correctly in under 2 seconds', icon: '🚀' },
  HIGH_SCORER: { name: 'Big Bunch',       description: 'Score 1000+ points in one game',    icon: '🏆' },
  HARD_HERO:   { name: 'Hard Hero',       description: '5 in a row on Hard difficulty',     icon: '💪' },
  TIME_MASTER: { name: 'Beat the Clock',  description: 'Score 800+ in Time Attack',         icon: '⏱️' },
};

// ctx: { event: 'answer'|'over', mode, difficulty, correct, timeMs, streak, score }
function evaluate(ctx) {
  if (ctx.mode === 'practice') return []; // practice never awards
  const out = [];
  if (ctx.event === 'answer' && ctx.correct) {
    if (ctx.timeMs < 2000) out.push('SPEED_DEMON');
    if (ctx.streak >= 5) out.push('STREAK_5');
    if (ctx.streak >= 10) out.push('STREAK_10');
    if (ctx.difficulty === 'hard' && ctx.streak >= 5) out.push('HARD_HERO');
  }
  if (ctx.score >= 1000) out.push('HIGH_SCORER');
  if (ctx.event === 'over') {
    out.push('FIRST_GAME');
    if (ctx.mode === 'timeattack' && ctx.score >= 800) out.push('TIME_MASTER');
  }
  return out;
}

module.exports = { DEFS, evaluate };
