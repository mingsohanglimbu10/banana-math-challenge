// EVENT-DRIVEN: listeners that react to game events (logging, stats, live feed).

// Import the event emitter used to listen for game-related events.
const events = require('./gameEvents');

// Import the live service used to broadcast updates to connected users.
const live = require('./live');

// Store counters for tracking overall game activity.
const counters = { gamesStarted: 0, answers: 0, correct: 0, gamesFinished: 0 };

// Listen for the event triggered whenever a new game starts.
events.on('game:started', ({ userId, gameId, mode, difficulty }) => {
  // Increase the total number of games started.
  counters.gamesStarted++;

  // Log information about the newly started game.
  console.log(`[event] game:started user=${userId} game=${gameId} ${mode}/${difficulty}`);
});

// Listen for the event triggered whenever a player submits an answer.
events.on('answer:submitted', ({ userId, gameId, correct, timeMs }) => {
  // Increase the total number of submitted answers.
  counters.answers++;

  // Increase the correct-answer count only when the submitted answer is correct.
  if (correct) counters.correct++;

  // Log the answer result and the time taken to submit it.
  console.log(`[event] answer:submitted user=${userId} game=${gameId} correct=${correct} time=${timeMs}ms`);
});

// Listen for the event triggered when a game finishes.
events.on('game:over', ({ userId, username, gameId, score, mode, difficulty }) => {
  // Increase the total number of completed games.
  counters.gamesFinished++;

  // Log the final score and game information.
  console.log(`[event] game:over user=${userId} game=${gameId} score=${score}`);

  // Display the current game activity statistics in the console.
  console.log('[stats]', JSON.stringify(counters));

  // Broadcast the game-over update to connected users, except for practice mode.
  if (mode !== 'practice') live.broadcast('gameover', { username, score, mode, difficulty });
});

// Export the counters so other modules can access the game statistics.
module.exports = counters;