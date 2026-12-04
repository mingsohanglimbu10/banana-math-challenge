// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
const { calculateScore } = require('../src/services/scoring');

test('instant answer on easy, streak 1 gives max time bonus', () => {
  expect(calculateScore({ difficulty: 'easy', timeMs: 0, streak: 1 })).toBe(165); // (100+50)*1*1.1
});
test('answer at the time limit gets no time bonus', () => {
  expect(calculateScore({ difficulty: 'easy', timeMs: 30000, streak: 1 })).toBe(110);
});
test('hard scores more than easy for the same speed', () => {
  const easy = calculateScore({ difficulty: 'easy', timeMs: 5000, streak: 1 });
  const hard = calculateScore({ difficulty: 'hard', timeMs: 5000, streak: 1 });
  expect(hard).toBeGreaterThan(easy);
});
test('streak bonus is capped at 5', () => {
  const a = calculateScore({ difficulty: 'medium', timeMs: 1000, streak: 5 });
  const b = calculateScore({ difficulty: 'medium', timeMs: 1000, streak: 50 });
  expect(a).toBe(b);
});
test('using a hint halves the points', () => {
  const full = calculateScore({ difficulty: 'easy', timeMs: 0, streak: 1 });
  const hinted = calculateScore({ difficulty: 'easy', timeMs: 0, streak: 1, hinted: true });
  expect(hinted).toBe(Math.round(full / 2));
});
