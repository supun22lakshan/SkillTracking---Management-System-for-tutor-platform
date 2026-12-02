function levelFromPercentage(value) {
  const score = Number(value);
  if (!Number.isFinite(score) || score < 0 || score > 100) throw new RangeError('Score must be between 0 and 100.');
  if (score >= 85) return 'advanced';
  if (score >= 70) return 'proficient';
  if (score >= 45) return 'developing';
  return 'beginner';
}
module.exports = { levelFromPercentage };