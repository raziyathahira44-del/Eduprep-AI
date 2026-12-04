import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { buildRecommendations } from '@/lib/recommendations';

export const dynamic = 'force-dynamic';

export type { TopicRecommendation } from '@/lib/recommendations';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch student's attempt history
    const attempts = await db.attempt.findMany({
      where: { userId: user.id },
      include: {
        test: {
          include: {
            subject: true,
            topic: {
              include: {
                chapter: true,
              },
            },
          },
        },
      },
    });

    if (attempts.length === 0) {
      return NextResponse.json({
        recommendations: [],
        message: 'No test attempts found yet. Complete a practice test to unlock personalized recommendations!',
      });
    }

    // Group scores by topic
    const topicData: Record<
      string,
      {
        topicId: string;
        topicName: string;
        subjectName: string;
        chapterName: string;
        scores: number[];
      }
    > = {};

    attempts.forEach((att) => {
      const top = att.test.topic;
      const sub = att.test.subject;
      const ch = top.chapter;

      if (!topicData[top.id]) {
        topicData[top.id] = {
          topicId: top.id,
          topicName: top.name,
          subjectName: sub.name,
          chapterName: ch.name,
          scores: [],
        };
      }
      topicData[top.id].scores.push(att.score);
    });

    // Weak topics first (lowest accuracy). Thresholds live in lib/recommendations.ts.
    const recommendations = buildRecommendations(Object.values(topicData));

    const weakTopics = recommendations.filter((r) => r.status === 'WEAK');

    return NextResponse.json({
      recommendations,
      weakTopics,
      hasData: true,
    });
  } catch (error) {
    console.error('Recommendations API Error:', error);
    return NextResponse.json({ error: 'Failed to generate recommendations' }, { status: 500 });
  }
}
