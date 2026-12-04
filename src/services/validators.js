// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
// Pure input validation. Each returns an error message, or null if OK.
exports.validatePassword = (password) =>
  typeof password === 'string' && password.length >= 8 && password.length <= 100
    ? null : 'Password must be 8-100 characters';

exports.validateRegistration = ({ username, email, password } = {}) => {
  if (typeof username !== 'string' || !/^[A-Za-z0-9_]{3,30}$/.test(username))
    return 'Username must be 3-30 letters, numbers or underscores';
  if (typeof email !== 'string' || email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return 'Please enter a valid email';
  return exports.validatePassword(password);
};
