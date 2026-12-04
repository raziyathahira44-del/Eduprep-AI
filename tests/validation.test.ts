import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  AiQuestionResponseSchema,
  GenerateQuestionsSchema,
  LoginSchema,
  RegisterSchema,
  SubmitTestSchema,
} from '../lib/validation.ts';

const goodQuestion = {
  questionText: 'What is the degree of x^2 + 3x + 2?',
  optionA: '1',
  optionB: '2',
  optionC: '3',
  optionD: '0',
  correctAnswer: 1,
  explanation: 'The highest power of x is 2.',
  difficulty: 'Easy',
};

test('AI response with valid questions is accepted', () => {
  const result = AiQuestionResponseSchema.safeParse({ questions: [goodQuestion] });
  assert.equal(result.success, true);
});

test('AI response is rejected when correctAnswer is outside 0-3 or not an integer', () => {
  for (const correctAnswer of [-1, 4, 1.5, '1']) {
    const result = AiQuestionResponseSchema.safeParse({ questions: [{ ...goodQuestion, correctAnswer }] });
    assert.equal(result.success, false, `correctAnswer=${JSON.stringify(correctAnswer)} should be rejected`);
  }
});

test('AI response is rejected when an option is missing or there are no questions', () => {
  const { optionD, ...missingOption } = goodQuestion;
  assert.equal(AiQuestionResponseSchema.safeParse({ questions: [missingOption] }).success, false);
  assert.equal(AiQuestionResponseSchema.safeParse({ questions: [] }).success, false);
  assert.equal(AiQuestionResponseSchema.safeParse({}).success, false);
});

test('AI question difficulty defaults to Medium', () => {
  const { difficulty, ...noDifficulty } = goodQuestion;
  const parsed = AiQuestionResponseSchema.parse({ questions: [noDifficulty] });
  assert.equal(parsed.questions[0].difficulty, 'Medium');
});

test('question generation request applies defaults and limits the count', () => {
  const ids = { subjectId: 's1', chapterId: 'c1', topicId: 't1' };
  const parsed = GenerateQuestionsSchema.parse(ids);
  assert.equal(parsed.difficulty, 'Medium');
  assert.equal(parsed.count, 5);
  assert.equal(GenerateQuestionsSchema.safeParse({ ...ids, count: 16 }).success, false);
  assert.equal(GenerateQuestionsSchema.safeParse({ ...ids, count: 0 }).success, false);
  assert.equal(GenerateQuestionsSchema.safeParse({ ...ids, difficulty: 'Extreme' }).success, false);
});

test('registration requires a valid email and a 6+ character password', () => {
  const user = { name: 'Asha', email: 'asha@example.com', password: 'secret1' };
  const parsed = RegisterSchema.parse(user);
  assert.equal(parsed.class, 'Class 10');
  assert.equal(parsed.board, 'CBSE');
  assert.equal(RegisterSchema.safeParse({ ...user, email: 'not-an-email' }).success, false);
  assert.equal(RegisterSchema.safeParse({ ...user, password: '12345' }).success, false);
  assert.equal(RegisterSchema.safeParse({ ...user, name: 'A' }).success, false);
});

test('login requires an email and a non-empty password', () => {
  assert.equal(LoginSchema.safeParse({ email: 'asha@example.com', password: 'x' }).success, true);
  assert.equal(LoginSchema.safeParse({ email: 'asha@example.com', password: '' }).success, false);
});

test('test submission only accepts answer indexes 0-3 and non-negative time', () => {
  const ok = { testId: 't1', answers: [{ questionId: 'q1', selectedAnswer: 3 }], timeTaken: 120 };
  assert.equal(SubmitTestSchema.safeParse(ok).success, true);
  assert.equal(SubmitTestSchema.safeParse({ ...ok, answers: [{ questionId: 'q1', selectedAnswer: 4 }] }).success, false);
  assert.equal(SubmitTestSchema.safeParse({ ...ok, timeTaken: -1 }).success, false);
});
