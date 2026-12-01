import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { SubmitTestSchema } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validated = SubmitTestSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0].message },
        { status: 400 }
      );
    }

    const { testId, answers, timeTaken } = validated.data;

    const test = await db.test.findUnique({
      where: { id: testId },
      include: {
        testQuestions: {
          include: {
            question: true,
          },
        },
      },
    });

    if (!test) {
      return NextResponse.json({ error: 'Test not found' }, { status: 404 });
    }

    let correctCount = 0;
    const answerRecords = [];

    for (const item of test.testQuestions) {
      const q = item.question;
      const userSubmission = answers.find((a) => a.questionId === q.id);
      const selected = userSubmission ? userSubmission.selectedAnswer : -1;
      const isCorrect = selected === q.correctAnswer;

      if (isCorrect) {
        correctCount += 1;
      }

      answerRecords.push({
        questionId: q.id,
        selectedAnswer: selected,
        isCorrect,
      });
    }

    const totalQuestions = test.testQuestions.length;
    const scorePercentage = Math.round((correctCount / (totalQuestions || 1)) * 100 * 10) / 10;

    // Save Attempt and AttemptAnswers in database
    const attempt = await db.attempt.create({
      data: {
        userId: user.id,
        testId: test.id,
        score: scorePercentage,
        correctAnswers: correctCount,
        totalQuestions,
        timeTaken,
        answers: {
          create: answerRecords,
        },
      },
      include: {
        answers: {
          include: {
            question: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      attemptId: attempt.id,
      score: scorePercentage,
      correctAnswers: correctCount,
      totalQuestions,
      timeTaken,
    });
  } catch (error) {
    console.error('Submit Attempt API Error:', error);
    return NextResponse.json(
      { error: 'Failed to submit test' },
      { status: 500 }
    );
  }
}
