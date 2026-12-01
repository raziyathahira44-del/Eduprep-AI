'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import TopicSelector from '@/components/TopicSelector';

export default function TopicSelectorClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (selection: {
    subjectId: string;
    chapterId: string;
    topicId: string;
    difficulty: string;
    count: number;
  }) => {
    setLoading(true);
    const query = new URLSearchParams({
      subjectId: selection.subjectId,
      chapterId: selection.chapterId,
      topicId: selection.topicId,
      difficulty: selection.difficulty,
      count: String(selection.count),
      autoStart: 'true',
    });

    router.push(`/practice?${query.toString()}`);
  };

  return <TopicSelector onGenerate={handleGenerate} loading={loading} />;
}
