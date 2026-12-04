// AI-assisted: scaffold generated with Claude (Anthropic); reviewed and adapted by the student. See README.
const { evaluate } = require('../src/services/achievements');

test('fast correct answer unlocks Speed Demon', () => {
  expect(evaluate({ event: 'answer', mode: 'classic', difficulty: 'easy', correct: true, timeMs: 1500, streak: 1, score: 100 }))
    .toContain('SPEED_DEMON');
});
test('streak of 5 unlocks On a Roll', () => {
  expect(evaluate({ event: 'answer', mode: 'classic', difficulty: 'easy', correct: true, timeMs: 5000, streak: 5, score: 600 }))
    .toContain('STREAK_5');
});
test('wrong answers unlock nothing', () => {
  expect(evaluate({ event: 'answer', mode: 'classic', difficulty: 'easy', correct: false, timeMs: 500, streak: 0, score: 0 })).toEqual([]);
});
test('finishing a game unlocks First Peel', () => {
  expect(evaluate({ event: 'over', mode: 'classic', difficulty: 'easy', score: 50 })).toContain('FIRST_GAME');
});
test('practice mode never awards achievements', () => {
  expect(evaluate({ event: 'over', mode: 'practice', difficulty: 'easy', score: 5000 })).toEqual([]);
});
test('Time Attack 800+ unlocks Beat the Clock', () => {
  expect(evaluate({ event: 'over', mode: 'timeattack', difficulty: 'easy', score: 850 })).toContain('TIME_MASTER');
});
