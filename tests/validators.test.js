// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
const { validateRegistration, validatePassword } = require('../src/services/validators');

test('valid registration passes', () => {
  expect(validateRegistration({ username: 'banana_1', email: 'a@b.co', password: 'longenough' })).toBeNull();
});
test('short username is rejected', () => {
  expect(validateRegistration({ username: 'ab', email: 'a@b.co', password: 'longenough' })).not.toBeNull();
});
test('username with symbols is rejected', () => {
  expect(validateRegistration({ username: 'bad name!', email: 'a@b.co', password: 'longenough' })).not.toBeNull();
});
test('bad email is rejected', () => {
  expect(validateRegistration({ username: 'banana', email: 'nope', password: 'longenough' })).not.toBeNull();
});
test('short password is rejected', () => {
  expect(validatePassword('short')).not.toBeNull();
});
