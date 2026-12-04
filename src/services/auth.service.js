// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// VIRTUAL IDENTITY: registration, login (bcrypt + JWT), lockout, password change
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const users = require('../repositories/user.repo');
const { validateRegistration, validatePassword } = require('./validators');

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

async function register(body) {
  const problem = validateRegistration(body);
  if (problem) throw httpError(400, problem);
  const { username, email, password } = body;
  const hash = await bcrypt.hash(password, 10); // never store the plain password
  try {
    const id = await users.create(username, email, hash);
    return { id, username };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') throw httpError(409, 'Username or email already taken');
    throw err;
  }
}

async function login({ username, password }) {
  const user = await users.findByUsername(typeof username === 'string' ? username : '');
  if (user && user.is_locked) throw httpError(423, 'Too many failed attempts. Account locked for 10 minutes.');

  const ok = user && typeof password === 'string' && (await bcrypt.compare(password, user.password_hash));
  if (!ok) {
    if (user) await users.recordFailure(user.id);
    // same message for "no such user" and "wrong password" (don't leak which)
    throw httpError(401, 'Invalid username or password');
  }
  await users.resetFailures(user.id);
  const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '2h' });
  return { token, user: { id: user.id, username: user.username } };
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const problem = validatePassword(newPassword);
  if (problem) throw httpError(400, problem);
  const user = await users.findById(userId);
  const ok = user && typeof currentPassword === 'string' && (await bcrypt.compare(currentPassword, user.password_hash));
  if (!ok) throw httpError(401, 'Current password is incorrect');
  await users.updatePassword(userId, await bcrypt.hash(newPassword, 10));
}

module.exports = { register, login, changePassword };
