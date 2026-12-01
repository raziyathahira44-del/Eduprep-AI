'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import TopicSelector from '@/components/TopicSelector';
import QuestionCard, { QuestionData } from '@/components/QuestionCard';
import { Sparkles, ArrowLeft, ArrowRight, CheckCircle2, RefreshCw, AlertCircle, Clock } from 'lucide-react';

function PracticeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [questions, setQuestions] = useState<QuestionData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fallbackMessage, setFallbackMessage] = useState('');
  const [isFallback, setIsFallback] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [creatingTest, setCreatingTest] = useState(false);

  const [lastParams, setLastParams] = useState<{
    subjectId: string;
    chapterId: string;
    topicId: string;
    difficulty: string;
    count: number;
  } | null>(null);

  // Auto-generate if query params exist
  useEffect(() => {
    const subjectId = searchParams.get('subjectId');
    const chapterId = searchParams.get('chapterId');
    const topicId = searchParams.get('topicId');
    const difficulty = searchParams.get('difficulty') || 'Medium';
    const count = Number(searchParams.get('count')) || 5;

    if (subjectId && chapterId && topicId) {
      handleGenerateQuestions({ subjectId, chapterId, topicId, difficulty, count });
    }
  }, [searchParams]);

  const handleGenerateQuestions = async (params: {
    subjectId: string;
    chapterId: string;
    topicId: string;
    difficulty: string;
    count: number;
  }) => {
    setLoading(true);
    setError('');
    setFallbackMessage('');
    setIsFallback(false);
    setSubmitted(false);
    setSelectedAnswers({});
    setCurrentIndex(0);
    setLastParams(params);

    try {
      const res = await fetch('/api/questions/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to generate questions');
        setLoading(false);
        return;
      }

      setQuestions(data.questions || []);
      setIsFallback(data.isFallback || false);
      if (data.isFallback && data.message) {
        setFallbackMessage(data.message);
      }
    } catch (err) {
      setError('Unable to generate questions right now. Please check network connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optionIndex: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIndex,
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmitPractice = () => {
    setSubmitted(true);
  };

  // Convert current practice into a timed mock test
  const handleStartMockTest = async () => {
    if (!lastParams || questions.length === 0) return;
    setCreatingTest(true);

    try {
      const questionIds = questions.map((q) => q.id).filter(Boolean);
      const res = await fetch('/api/tests/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: lastParams.subjectId,
          topicId: lastParams.topicId,
          title: `Timed Practice Test (${lastParams.difficulty})`,
          duration: 10,
          questionIds,
        }),
      });

      const data = await res.json();
      if (data.testId) {
        router.push(`/test/${data.testId}`);
      }
    } catch (e) {
      console.error('Failed to create mock test:', e);
    } finally {
      setCreatingTest(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-amber-400" />
            AI Practice Mode
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Topic-wise practice questions powered by Groq AI and validated with Zod.
          </p>
        </div>

        {questions.length > 0 && (
          <button
            onClick={() => setQuestions([])}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-800 flex items-center gap-2 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Select Different Topic
          </button>
        )}
      </div>

      {/* Fallback Notice Banner */}
      {isFallback && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-3 shadow-md">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-400 mt-0.5" />
          <div>
            <p className="font-bold">AI Fallback Mode Active</p>
            <p className="mt-0.5 opacity-90">{fallbackMessage || 'Sample questions are being used because AI generation is temporarily unavailable.'}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* State 1: Topic Selection */}
      {questions.length === 0 ? (
        <TopicSelector onGenerate={handleGenerateQuestions} loading={loading} />
      ) : (
        /* State 2: Interactive Question View */
        <div className="space-y-6 max-w-4xl mx-auto">
          {/* Top Progress bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <div className="flex gap-1.5">
              {questions.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={`w-3 h-3 rounded-full transition-all ${
                    currentIndex === i
                      ? 'bg-sky-400 ring-2 ring-sky-400/50 scale-110'
                      : selectedAnswers[i] !== undefined
                      ? 'bg-slate-600'
                      : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Active Question Card */}
          <QuestionCard
            question={questions[currentIndex]}
            index={currentIndex}
            total={questions.length}
            selectedIndex={selectedAnswers[currentIndex]}
            onSelectOption={handleSelectOption}
            showResult={submitted}
            reviewMode={submitted}
          />

          {/* Controls Footer */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-white text-xs font-semibold flex items-center gap-2 disabled:opacity-40 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                onClick={handleNext}
                disabled={currentIndex === questions.length - 1}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-white text-xs font-semibold flex items-center gap-2 disabled:opacity-40 transition-colors"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              {!submitted ? (
                <button
                  onClick={handleSubmitPractice}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Submit & Review Explanations
                </button>
              ) : (
                <button
                  onClick={handleStartMockTest}
                  disabled={creatingTest}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all"
                >
                  <Clock className="w-4 h-4" />
                  {creatingTest ? 'Preparing Test...' : 'Take Timed Mock Test'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PracticePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-white">
      <Navbar />
      <div className="flex-1 flex">
        <Sidebar role="STUDENT" />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading AI Practice...</div>}>
            <PracticeContent />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
