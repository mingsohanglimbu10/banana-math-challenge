// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
const game = require('../services/game.service');

function badRequest(message) {
  const e = new Error(message);
  e.status = 400;
  return e;
}

const ids = (req) => {
  const gameId = Number(req.params.id);
  const roundId = Number(req.body.roundId);
  if (!Number.isInteger(gameId)) throw badRequest('Invalid game id');
  return { gameId, roundId };
};
const needRound = ({ roundId }) => { if (!Number.isInteger(roundId)) throw badRequest('Invalid round id'); };

exports.start = async (req, res) => {
  const { mode, difficulty } = req.body;
  res.status(201).json(await game.startGame({ userId: req.user.id, mode, difficulty }));
};

exports.answer = async (req, res) => {
  const i = ids(req); needRound(i);
  const guess = req.body.guess;
  if (!Number.isInteger(guess) || guess < 0 || guess > 9) throw badRequest('Guess must be a whole number from 0 to 9');
  res.json(await game.submitAnswer({ userId: req.user.id, username: req.user.username, ...i, guess, timedOut: false }));
};

exports.timeout = async (req, res) => {
  const i = ids(req); needRound(i);
  res.json(await game.submitAnswer({ userId: req.user.id, username: req.user.username, ...i, guess: null, timedOut: true }));
};

exports.hint = async (req, res) => {
  const i = ids(req); needRound(i);
  res.json(await game.useHint({ userId: req.user.id, ...i }));
};

exports.finish = async (req, res) => {
  const { gameId } = ids(req);
  res.json(await game.finishGame({ userId: req.user.id, username: req.user.username, gameId }));
};
