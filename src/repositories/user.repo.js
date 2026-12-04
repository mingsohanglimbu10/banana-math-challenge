// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// All SQL for users. Parameterised (?) to prevent SQL injection.
const db = require('../config/db');

exports.create = async (username, email, hash) => {
  const [r] = await db.query('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)', [username, email, hash]);
  return r.insertId;
};

// is_locked is computed by MySQL itself so server/Node time zones can't disagree
exports.findByUsername = async (username) => {
  const [rows] = await db.query(
    `SELECT *, (locked_until IS NOT NULL AND locked_until > NOW()) AS is_locked FROM users WHERE username = ?`, [username]);
  return rows[0];
};

exports.findById = async (id) => {
  const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0];
};

// 5 failed logins in a row locks the account for 10 minutes
exports.recordFailure = (id) => db.query(
  `UPDATE users SET failed_attempts = failed_attempts + 1,
   locked_until = IF(failed_attempts >= 5, DATE_ADD(NOW(), INTERVAL 10 MINUTE), locked_until) WHERE id = ?`, [id]);

exports.resetFailures = (id) => db.query('UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?', [id]);

exports.updatePassword = (id, hash) => db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, id]);
