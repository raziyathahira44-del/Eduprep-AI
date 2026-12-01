import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const subjects = await db.subject.findMany({
      include: {
        chapters: {
          include: {
            topics: true,
          },
        },
      },
    });

    return NextResponse.json({ subjects });
  } catch (error) {
    console.error('Curriculum API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch curriculum data' }, { status: 500 });
  }
}
