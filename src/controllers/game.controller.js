
const game = require('../services/game.service');

// Creates an error with HTTP status code 400 for invalid client requests.
function badRequest(message) {
  const e = new Error(message);
  e.status = 400;
  return e;
}

// Extracts and validates the game ID and round ID from the request parameters and body.
const ids = (req) => {
  const gameId = Number(req.params.id);
  const roundId = Number(req.body.roundId);
  if (!Number.isInteger(gameId)) throw badRequest('Invalid game id');
  return { gameId, roundId };
};

// Validates that the provided round ID is a valid integer before processing a round-related request.
const needRound = ({ roundId }) => { if (!Number.isInteger(roundId)) throw badRequest('Invalid round id'); };

// Handles requests to start a new game using the selected mode and difficulty.
exports.start = async (req, res) => {
  // Retrieve the selected game mode and difficulty from the request body.
  const { mode, difficulty } = req.body;

  // Start a new game for the authenticated user and return the game details with HTTP status 201.
  res.status(201).json(await game.startGame({ userId: req.user.id, mode, difficulty }));
};

// Handles player answer submissions for the current game round.
exports.answer = async (req, res) => {
  // Extract the game and round IDs, then validate the round ID.
  const i = ids(req); needRound(i);

  // Retrieve the player's submitted answer from the request body.
  const guess = req.body.guess;

  // Ensure the submitted answer is a whole number between 0 and 9.
  if (!Number.isInteger(guess) || guess < 0 || guess > 9) throw badRequest('Guess must be a whole number from 0 to 9');

  // Submit the answer to the game service and return the updated game state.
  res.json(await game.submitAnswer({ userId: req.user.id, username: req.user.username, ...i, guess, timedOut: false }));
};

// Handles requests when a player runs out of time to answer a puzzle.
exports.timeout = async (req, res) => {
  // Extract the game and round IDs, then validate the round ID.
  const i = ids(req); needRound(i);

  // Submit the round as timed out without a submitted guess.
  res.json(await game.submitAnswer({ userId: req.user.id, username: req.user.username, ...i, guess: null, timedOut: true }));
};

// Handles requests to use a hint during an active game round.
exports.hint = async (req, res) => {
  // Extract the game and round IDs, then validate the round ID.
  const i = ids(req); needRound(i);

  // Request a hint from the game service and return the resulting game information.
  res.json(await game.useHint({ userId: req.user.id, ...i }));
};

// Handles requests to finish an active game.
exports.finish = async (req, res) => {
  // Extract and validate the game ID from the request.
  const { gameId } = ids(req);

  // Finish the game for the authenticated user and return the final game result.
  res.json(await game.finishGame({ userId: req.user.id, username: req.user.username, gameId }));
};
