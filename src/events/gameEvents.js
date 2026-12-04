// EVENT-DRIVEN: one shared EventEmitter. Services emit events,
// listeners react, so the game logic doesn't know about logging/live updates.
const { EventEmitter } = require('events');
module.exports = new EventEmitter();
