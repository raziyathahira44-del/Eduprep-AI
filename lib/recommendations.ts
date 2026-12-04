// Rule-based study recommendations from a student's test scores.
// Kept free of database and framework imports so the rules can be unit-tested.

export type TopicStatus = 'WEAK' | 'MODERATE' | 'STRONG';

export interface TopicScores {
  topicId: string;
  topicName: string;
  subjectName: string;
  chapterName: string;
  scores: number[]; // percentage score of each attempt on this topic
}

export interface TopicRecommendation {
  topicId: string;
  topicName: string;
  subjectName: string;
  chapterName: string;
  accuracy: number;
  status: TopicStatus;
  recommendationText: string;
  suggestedAction: string;
}

/** < 60% is weak, 60–80% moderate, > 80% strong. */
export function classifyAccuracy(accuracy: number): TopicStatus {
  if (accuracy < 60) return 'WEAK';
  if (accuracy <= 80) return 'MODERATE';
  return 'STRONG';
}

export function recommendForTopic(item: TopicScores): TopicRecommendation {
  const accuracy = Math.round(item.scores.reduce((a, b) => a + b, 0) / item.scores.length);
  const status = classifyAccuracy(accuracy);

  let recommendationText: string;
  let suggestedAction: string;
  if (status === 'WEAK') {
    recommendationText = `Your accuracy in ${item.topicName} is ${accuracy}%. Revise the fundamental concepts in ${item.chapterName} and attempt 5 easy questions before attempting timed mock tests.`;
    suggestedAction = `Practice ${item.topicName} (Easy)`;
  } else if (status === 'MODERATE') {
    recommendationText = `You have a moderate understanding of ${item.topicName} (${accuracy}% accuracy). Practice medium-level numericals and conceptual problems to boost your mastery.`;
    suggestedAction = `Practice ${item.topicName} (Medium)`;
  } else {
    recommendationText = `Excellent performance in ${item.topicName} with ${accuracy}% accuracy! Try advanced questions or challenge yourself on another topic.`;
    suggestedAction = `Take Advanced Test on ${item.topicName}`;
  }

  return {
    topicId: item.topicId,
    topicName: item.topicName,
    subjectName: item.subjectName,
    chapterName: item.chapterName,
    accuracy,
    status,
    recommendationText,
    suggestedAction,
  };
}

/** One recommendation per topic, weakest (lowest accuracy) first. */
export function buildRecommendations(topics: TopicScores[]): TopicRecommendation[] {
  return topics.map(recommendForTopic).sort((a, b) => a.accuracy - b.accuracy);
}
