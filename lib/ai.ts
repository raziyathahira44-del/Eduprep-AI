import { db } from './db';
import { AiQuestionResponseSchema, SingleQuestionType } from './validation';

export interface GenerateAiQuestionsParams {
  className?: string;
  board?: string;
  subjectName: string;
  chapterName: string;
  topicName: string;
  topicId: string;
  difficulty: string;
  count: number;
}

export interface AiQuestionsResult {
  questions: SingleQuestionType[];
  isFallback: boolean;
  message?: string;
}

export async function generateQuestionsWithGroq(
  params: GenerateAiQuestionsParams
): Promise<AiQuestionsResult> {
  const apiKey = process.env.GROQ_API_KEY;

  // If no Groq API Key is configured, fallback cleanly to database or generated sample questions
  if (!apiKey || apiKey.trim() === '' || apiKey.includes('your_groq_api_key')) {
    console.warn('⚠️ GROQ_API_KEY is missing or unconfigured. Triggering fallback sample question generator.');
    return await getFallbackQuestions(params, 'Sample questions are being used because AI generation is temporarily unavailable.');
  }

  const prompt = `You are an educational question generator for Indian school students (${params.board || 'CBSE'} ${params.className || 'Class 10'}).
Generate strictly ${params.count} multiple-choice questions for:
Subject: ${params.subjectName}
Chapter: ${params.chapterName}
Topic: ${params.topicName}
Target Difficulty: ${params.difficulty}

Return ONLY valid JSON matching this exact structure:
{
  "questions": [
    {
      "questionText": "Clear, precise question string?",
      "optionA": "Option A text",
      "optionB": "Option B text",
      "optionC": "Option C text",
      "optionD": "Option D text",
      "correctAnswer": 0,
      "explanation": "Clear step-by-step educational explanation.",
      "difficulty": "${params.difficulty}"
    }
  ]
}

Rules:
1. "correctAnswer" MUST be an integer between 0 and 3 (0 for optionA, 1 for optionB, 2 for optionC, 3 for optionD).
2. Do not create ambiguous questions.
3. Ensure exactly one correct option.
4. Do not include markdown around JSON unless it is raw JSON.
`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You output strictly valid JSON matching the user schema.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.5,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Groq API HTTP Error:', response.status, errText);
      return await getFallbackQuestions(params, 'AI service returned an error. Pre-seeded questions loaded instead.');
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return await getFallbackQuestions(params, 'Empty AI response. Pre-seeded questions loaded.');
    }

    const parsedJson = JSON.parse(content);
    const validated = AiQuestionResponseSchema.safeParse(parsedJson);

    if (!validated.success) {
      console.error('Zod Validation Error on AI Response:', validated.error);
      return await getFallbackQuestions(params, 'AI output structure validation failed. Pre-seeded questions loaded.');
    }

    return {
      questions: validated.data.questions,
      isFallback: false,
    };
  } catch (error) {
    console.error('Failed to communicate with Groq API:', error);
    return await getFallbackQuestions(params, 'Unable to connect to AI server. Pre-seeded questions loaded.');
  }
}

// Fallback logic retrieving database questions or generating sample fallback questions
async function getFallbackQuestions(
  params: GenerateAiQuestionsParams,
  fallbackMessage: string
): Promise<AiQuestionsResult> {
  // Attempt to fetch approved questions from database for this topic
  const dbQuestions = await db.question.findMany({
    where: {
      topicId: params.topicId,
      status: 'APPROVED',
    },
    take: params.count,
  });

  if (dbQuestions.length > 0) {
    const mapped: SingleQuestionType[] = dbQuestions.map((q) => ({
      questionText: q.questionText,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      difficulty: q.difficulty,
    }));

    return {
      questions: mapped,
      isFallback: true,
      message: fallbackMessage,
    };
  }

  // Generic procedural sample fallback questions if DB has no questions for this topic yet
  const fallbackQuestions: SingleQuestionType[] = Array.from({ length: params.count }).map((_, idx) => ({
    questionText: `[Sample Question ${idx + 1}] What is a key fundamental concept of ${params.topicName} in ${params.subjectName}?`,
    optionA: `Primary principle of ${params.topicName}`,
    optionB: `Secondary phenomenon of ${params.chapterName}`,
    optionC: `Non-standard theorem in ${params.subjectName}`,
    optionD: `None of the above`,
    correctAnswer: 0,
    explanation: `Option A is correct because it directly defines the core principle of ${params.topicName}.`,
    difficulty: params.difficulty,
  }));

  return {
    questions: fallbackQuestions,
    isFallback: true,
    message: fallbackMessage,
  };
}
