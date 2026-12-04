// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// Awards achievements (rules live in achievements.js, storage in the repo)
const { DEFS, evaluate } = require('./achievements');
const repo = require('../repositories/achievement.repo');

async function award(userId, ctx) {
  const codes = evaluate(ctx);
  if (!codes.length) return [];
  const have = await repo.getCodes(userId);
  const fresh = [...new Set(codes)].filter((c) => !have.includes(c));
  for (const code of fresh) await repo.add(userId, code);
  return fresh.map((code) => ({ code, ...DEFS[code] }));
}

async function listFor(userId) {
  const have = await repo.getCodes(userId);
  return Object.entries(DEFS).map(([code, d]) => ({ code, ...d, unlocked: have.includes(code) }));
}

module.exports = { award, listFor };
