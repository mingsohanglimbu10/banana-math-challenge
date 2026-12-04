// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
const db = require('../config/db');

exports.getCodes = async (userId) => {
  const [rows] = await db.query('SELECT code FROM user_achievements WHERE user_id = ?', [userId]);
  return rows.map((r) => r.code);
};

exports.add = (userId, code) =>
  db.query('INSERT IGNORE INTO user_achievements (user_id, code) VALUES (?, ?)', [userId, code]);
