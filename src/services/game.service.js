// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// Game rules: modes, lives, hints, server-side answer checking and timing.
const repo = require('../repositories/game.repo');
const banana = require('./banana.service');
const events = require('../events/gameEvents');
const achievements = require('./achievements.service');
const { SETTINGS, MODES, calculateScore } = require('./scoring');

const START_LIVES = 3;
const GRACE_MS = 1500;        // allowance for network delay
const MAX_HINTS = 3;
const TA_TOTAL_MS = 60000;    // Time Attack: 60 seconds in total
const TA_PENALTY_MS = 5000;   // wrong answer costs 5 seconds

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

// What the browser is allowed to know about a game (never the solution)
function publicState(game, extra = {}) {
  return {
    gameId: game.id, mode: game.mode, difficulty: game.difficulty,
    timeLimit: game.mode === 'classic' ? SETTINGS[game.difficulty].timeLimit : null,
    score: game.score, lives: game.lives_left, streak: game.streak, bestStreak: game.best_streak,
    hintsLeft: MAX_HINTS - game.hints_used,
    remainingMs: game.mode === 'timeattack' ? Math.max(0, Number(game.ends_at_ms) - Date.now()) : null,
    ...extra,
  };
}

async function newRound(gameId) {
  const puzzle = await banana.fetchPuzzle();
  const roundId = await repo.createRound(gameId, puzzle.imageUrl, puzzle.solution, Date.now());
  return { roundId, imageUrl: puzzle.imageUrl };
}

async function loadActiveGame(userId, gameId) {
  const game = await repo.getGame(gameId);
  if (!game || game.user_id !== userId) throw httpError(404, 'Game not found');
  if (game.status !== 'active') throw httpError(400, 'Game already finished');
  return game;
}

async function loadOpenRound(game, roundId) {
  const round = await repo.getRound(roundId);
  if (!round || round.game_id !== game.id) throw httpError(404, 'Round not found');
  if (round.is_correct !== null) throw httpError(400, 'Round already answered');
  return round;
}

// Announces the end of a game (EVENT-DRIVEN) and awards end-of-game achievements
async function completeGame(game, username) {
  events.emit('game:over', {
    userId: game.user_id, username, gameId: game.id,
    score: game.score, mode: game.mode, difficulty: game.difficulty,
  });
  return achievements.award(game.user_id, {
    event: 'over', mode: game.mode, difficulty: game.difficulty, score: game.score,
  });
}

async function startGame({ userId, mode, difficulty }) {
  if (!MODES.includes(mode)) throw httpError(400, 'Invalid mode');
  if (!SETTINGS[difficulty]) throw httpError(400, 'Invalid difficulty');
  const endsAt = mode === 'timeattack' ? Date.now() + TA_TOTAL_MS : null;
  const gameId = await repo.createGame(userId, mode, difficulty, START_LIVES, endsAt);
  const game = await repo.getGame(gameId);
  const round = await newRound(gameId);
  events.emit('game:started', { userId, gameId, mode, difficulty });
  return publicState(game, { round });
}

async function finishGame({ userId, username, gameId }) {
  const game = await loadActiveGame(userId, gameId);
  await repo.updateGame(game.id, {
    score: game.score, lives: game.lives_left, streak: game.streak, bestStreak: game.best_streak,
    endsAtMs: game.ends_at_ms, finished: true,
  });
  const newAchievements = await completeGame(game, username);
  return publicState(game, { gameOver: true, newAchievements, round: null });
}

async function submitAnswer({ userId, username, gameId, roundId, guess, timedOut }) {
  const game = await loadActiveGame(userId, gameId);
  if (timedOut && game.mode !== 'classic') throw httpError(400, 'Only Classic mode has per-puzzle timeouts');

  // Time Attack clock already ran out: end the game instead of counting this answer
  if (game.mode === 'timeattack' && Date.now() > Number(game.ends_at_ms) + GRACE_MS) {
    return { ...(await finishGame({ userId, username, gameId })), correct: false, solution: null };
  }

  const round = await loadOpenRound(game, roundId);

  // The SERVER measures time, so the browser can't cheat
  const timeMs = Date.now() - Number(round.issued_at_ms);
  const limitMs = SETTINGS[game.difficulty].timeLimit * 1000;
  const tooSlow = game.mode === 'classic' && (timedOut || timeMs > limitMs + GRACE_MS);
  const correct = !tooSlow && guess === round.solution;
  const hinted = !!round.hint_used;

  let { score, lives_left: lives, streak, best_streak: bestStreak } = game;
  let endsAtMs = game.ends_at_ms;
  if (correct) {
    streak += 1;
    bestStreak = Math.max(bestStreak, streak);
    score += calculateScore({ difficulty: game.difficulty, timeMs, streak, hinted });
  } else {
    streak = 0;
    if (game.mode === 'classic') lives -= 1;
    if (game.mode === 'timeattack') endsAtMs = Number(game.ends_at_ms) - TA_PENALTY_MS;
  }

  let gameOver = false;
  if (game.mode === 'classic') gameOver = lives <= 0;
  if (game.mode === 'timeattack') gameOver = Date.now() >= endsAtMs;

  await repo.answerRound(roundId, timedOut ? null : guess, correct, timeMs);
  await repo.updateGame(game.id, { score, lives, streak, bestStreak, endsAtMs, finished: gameOver });

  const updated = { ...game, score, lives_left: lives, streak, best_streak: bestStreak, ends_at_ms: endsAtMs };
  events.emit('answer:submitted', { userId, gameId: game.id, mode: game.mode, correct, timeMs });

  let newAchievements = await achievements.award(userId, {
    event: 'answer', mode: game.mode, difficulty: game.difficulty, correct, timeMs, streak, score,
  });
  if (gameOver) newAchievements = newAchievements.concat(await completeGame(updated, username));

  const nextRound = gameOver ? null : await newRound(game.id);
  return publicState(updated, { correct, solution: round.solution, gameOver, newAchievements, round: nextRound });
}

// Hint: keep the right digit + 4 random wrong ones (5 options). Costs half points.
async function useHint({ userId, gameId, roundId }) {
  const game = await loadActiveGame(userId, gameId);
  const round = await loadOpenRound(game, roundId);
  if (game.hints_used >= MAX_HINTS) throw httpError(400, 'No hints left');
  if (round.hint_used) throw httpError(400, 'Hint already used on this puzzle');

  const wrong = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== round.solution);
  for (let i = wrong.length - 1; i > 0; i--) {           // Fisher-Yates shuffle
    const j = Math.floor(Math.random() * (i + 1));
    [wrong[i], wrong[j]] = [wrong[j], wrong[i]];
  }
  const options = [round.solution, ...wrong.slice(0, 4)].sort((a, b) => a - b);
  await repo.markHint(round.id, game.id);
  return { options, hintsLeft: MAX_HINTS - game.hints_used - 1 };
}

module.exports = { startGame, submitAnswer, useHint, finishGame };
