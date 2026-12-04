// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// EVENT-DRIVEN: one shared EventEmitter. Services emit events,
// listeners react, so the game logic doesn't know about logging/live updates.
const { EventEmitter } = require('events');
module.exports = new EventEmitter();
