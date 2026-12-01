import { z } from 'zod';

export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  class: z.string().default('Class 10'),
  board: z.string().default('CBSE'),
});

export const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const GenerateQuestionsSchema = z.object({
  subjectId: z.string().min(1, 'Subject is required'),
  chapterId: z.string().min(1, 'Chapter is required'),
  topicId: z.string().min(1, 'Topic is required'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).default('Medium'),
  count: z.number().min(1).max(15).default(5),
});

export const SubmitTestSchema = z.object({
  testId: z.string().min(1, 'Test ID is required'),
  answers: z.array(
    z.object({
      questionId: z.string(),
      selectedAnswer: z.number().min(0).max(3),
    })
  ),
  timeTaken: z.number().min(0),
});

export const CurriculumSubjectSchema = z.object({
  name: z.string().min(2, 'Subject name is required'),
  class: z.string().default('Class 10'),
  board: z.string().default('CBSE'),
});

export const CurriculumChapterSchema = z.object({
  name: z.string().min(2, 'Chapter name is required'),
  subjectId: z.string().min(1, 'Subject ID is required'),
});

export const CurriculumTopicSchema = z.object({
  name: z.string().min(2, 'Topic name is required'),
  chapterId: z.string().min(1, 'Chapter ID is required'),
});

// Single AI generated question schema
export const SingleQuestionSchema = z.object({
  questionText: z.string().min(5),
  optionA: z.string().min(1),
  optionB: z.string().min(1),
  optionC: z.string().min(1),
  optionD: z.string().min(1),
  correctAnswer: z.number().int().min(0).max(3),
  explanation: z.string().min(5),
  difficulty: z.string().default('Medium'),
});

// Full AI JSON Response Schema
export const AiQuestionResponseSchema = z.object({
  questions: z.array(SingleQuestionSchema).min(1),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type GenerateQuestionsInput = z.infer<typeof GenerateQuestionsSchema>;
export type SubmitTestInput = z.infer<typeof SubmitTestSchema>;
export type SingleQuestionType = z.infer<typeof SingleQuestionSchema>;
