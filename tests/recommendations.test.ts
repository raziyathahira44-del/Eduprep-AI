import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildRecommendations, classifyAccuracy, recommendForTopic } from '../lib/recommendations.ts';

const topic = (topicId: string, scores: number[]) => ({
  topicId,
  topicName: `Topic ${topicId}`,
  subjectName: 'Mathematics',
  chapterName: 'Polynomials',
  scores,
});

test('accuracy thresholds: below 60 weak, 60-80 moderate, above 80 strong', () => {
  assert.equal(classifyAccuracy(0), 'WEAK');
  assert.equal(classifyAccuracy(59), 'WEAK');
  assert.equal(classifyAccuracy(60), 'MODERATE');
  assert.equal(classifyAccuracy(80), 'MODERATE');
  assert.equal(classifyAccuracy(81), 'STRONG');
  assert.equal(classifyAccuracy(100), 'STRONG');
});

test('accuracy is the rounded average of all attempts on a topic', () => {
  assert.equal(recommendForTopic(topic('a', [50, 70, 71])).accuracy, 64);   // 63.67 -> 64
  assert.equal(recommendForTopic(topic('b', [59, 60])).accuracy, 60);       // 59.5 -> 60, moderate
  assert.equal(recommendForTopic(topic('b', [59, 60])).status, 'MODERATE');
});

test('weak topic suggests easy practice and mentions the chapter', () => {
  const rec = recommendForTopic(topic('w', [40]));
  assert.equal(rec.status, 'WEAK');
  assert.equal(rec.suggestedAction, 'Practice Topic w (Easy)');
  assert.match(rec.recommendationText, /Polynomials/);
  assert.match(rec.recommendationText, /40%/);
});

test('moderate and strong topics get medium practice and an advanced test', () => {
  assert.equal(recommendForTopic(topic('m', [75])).suggestedAction, 'Practice Topic m (Medium)');
  assert.equal(recommendForTopic(topic('s', [95])).suggestedAction, 'Take Advanced Test on Topic s');
});

test('topic details are passed through unchanged', () => {
  const rec = recommendForTopic(topic('x', [90]));
  assert.deepEqual(
    { id: rec.topicId, topic: rec.topicName, subject: rec.subjectName, chapter: rec.chapterName },
    { id: 'x', topic: 'Topic x', subject: 'Mathematics', chapter: 'Polynomials' },
  );
});

test('recommendations are sorted weakest first', () => {
  const recs = buildRecommendations([topic('strong', [90]), topic('weak', [30]), topic('mid', [70])]);
  assert.deepEqual(recs.map((r) => r.topicId), ['weak', 'mid', 'strong']);
  assert.deepEqual(recs.map((r) => r.status), ['WEAK', 'MODERATE', 'STRONG']);
});

test('no topics gives no recommendations', () => {
  assert.deepEqual(buildRecommendations([]), []);
});
