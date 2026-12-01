import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { GenerateQuestionsSchema } from '@/lib/validation';
import { generateQuestionsWithGroq } from '@/lib/ai';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validated = GenerateQuestionsSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0].message },
        { status: 400 }
      );
    }

    const { subjectId, chapterId, topicId, difficulty, count } = validated.data;

    // Fetch entity names for AI context
    const topic = await db.topic.findUnique({
      where: { id: topicId },
      include: {
        chapter: {
          include: {
            subject: true,
          },
        },
      },
    });

    if (!topic) {
      return NextResponse.json({ error: 'Invalid topic selected.' }, { status: 404 });
    }

    const aiResult = await generateQuestionsWithGroq({
      className: user.class || 'Class 10',
      board: user.board || 'CBSE',
      subjectName: topic.chapter.subject.name,
      chapterName: topic.chapter.name,
      topicName: topic.name,
      topicId: topic.id,
      difficulty,
      count,
    });

    const savedQuestions = [];

    // Save AI generated questions into database for audit/quality approval flow
    for (const q of aiResult.questions) {
      const created = await db.question.create({
        data: {
          questionText: q.questionText,
          optionA: q.optionA,
          optionB: q.optionB,
          optionC: q.optionC,
          optionD: q.optionD,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          difficulty: q.difficulty || difficulty,
          topicId: topic.id,
          source: aiResult.isFallback ? 'MANUAL' : 'AI',
          status: aiResult.isFallback ? 'APPROVED' : 'PENDING',
        },
      });
      savedQuestions.push(created);
    }

    return NextResponse.json({
      success: true,
      questions: savedQuestions,
      isFallback: aiResult.isFallback,
      message: aiResult.message,
      topicName: topic.name,
      subjectName: topic.chapter.subject.name,
    });
  } catch (error) {
    console.error('Question Generation API Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate questions. Please try again.' },
      { status: 500 }
    );
  }
}
