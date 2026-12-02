const test = require('node:test');
const assert = require('node:assert/strict');
const { levelFromPercentage } = require('../lib/assessment');
test('maps assessment scores to the expected skill bands', () => {
  assert.equal(levelFromPercentage(0), 'beginner');
  assert.equal(levelFromPercentage(44), 'beginner');
  assert.equal(levelFromPercentage(45), 'developing');
  assert.equal(levelFromPercentage(69), 'developing');
  assert.equal(levelFromPercentage(70), 'proficient');
  assert.equal(levelFromPercentage(84), 'proficient');
  assert.equal(levelFromPercentage(85), 'advanced');
  assert.equal(levelFromPercentage(100), 'advanced');
});
test('rejects scores outside the percentage range', () => {
  assert.throws(() => levelFromPercentage(-1), RangeError);
  assert.throws(() => levelFromPercentage(101), RangeError);
});