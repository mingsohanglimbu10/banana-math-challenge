// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// EVENT-DRIVEN: listeners that react to game events (logging, stats, live feed).
const events = require('./gameEvents');
const live = require('./live');

const counters = { gamesStarted: 0, answers: 0, correct: 0, gamesFinished: 0 };

events.on('game:started', ({ userId, gameId, mode, difficulty }) => {
  counters.gamesStarted++;
  console.log(`[event] game:started user=${userId} game=${gameId} ${mode}/${difficulty}`);
});

events.on('answer:submitted', ({ userId, gameId, correct, timeMs }) => {
  counters.answers++;
  if (correct) counters.correct++;
  console.log(`[event] answer:submitted user=${userId} game=${gameId} correct=${correct} time=${timeMs}ms`);
});

events.on('game:over', ({ userId, username, gameId, score, mode, difficulty }) => {
  counters.gamesFinished++;
  console.log(`[event] game:over user=${userId} game=${gameId} score=${score}`);
  console.log('[stats]', JSON.stringify(counters));
  if (mode !== 'practice') live.broadcast('gameover', { username, score, mode, difficulty });
});

module.exports = counters;
