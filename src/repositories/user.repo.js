// All SQL for users. Parameterised (?) to prevent SQL injection.
// This module handles database operations related to user accounts,
// including account creation, user retrieval, login security, and password updates.

const db = require('../config/db');

// Creates a new user account by inserting the username, email,
// and hashed password into the users table.
// Returns the automatically generated user ID.
exports.create = async (username, email, hash) => {
  const [r] = await db.query('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)', [username, email, hash]);
  return r.insertId;
};

// is_locked is computed by MySQL itself so server/Node time zones can't disagree
// Retrieves a user account using the supplied username.
// Also calculates whether the account is currently locked by comparing
// the locked_until timestamp with the database server's current time.
// Returns the first matching user record.
exports.findByUsername = async (username) => {
  const [rows] = await db.query(
    `SELECT *, (locked_until IS NOT NULL AND locked_until > NOW()) AS is_locked FROM users WHERE username = ?`, [username]);
  return rows[0];
};

// Retrieves a user account using its unique user ID.
// Returns the first matching user record.
exports.findById = async (id) => {
  const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0];
};

// 5 failed logins in a row locks the account for 10 minutes
// Increments the failed login attempt counter for the specified user.
// If the previous number of failed attempts has reached the configured
// threshold, sets the account lock expiration time to 10 minutes ahead.
exports.recordFailure = (id) => db.query(
  `UPDATE users SET failed_attempts = failed_attempts + 1,
   locked_until = IF(failed_attempts >= 5, DATE_ADD(NOW(), INTERVAL 10 MINUTE), locked_until) WHERE id = ?`, [id]);

// Resets the failed login attempt counter and removes any active account lock.
// This can be used after a successful login.
exports.resetFailures = (id) => db.query('UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?', [id]);

// Updates the password hash stored for the specified user account.
// Receives a hashed password rather than a plain-text password.
exports.updatePassword = (id, hash) => db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, id]);