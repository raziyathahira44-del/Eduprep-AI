'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import QuestionCard, { QuestionData } from '@/components/QuestionCard';
import { Clock, AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';

interface TestDetail {
  id: string;
  title: string;
  duration: number; // minutes
  subject: { name: string };
  topic: { name: string };
  testQuestions: {
    question: QuestionData & { id: string };
  }[];
}

export default function MockTestPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const testId = params.id;

  const [test, setTest] = useState<TestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(600); // 10 minutes default
  const [initialTime, setInitialTime] = useState(600);

  // Fetch test payload
  useEffect(() => {
    async function loadTest() {
      try {
        const res = await fetch(`/api/tests/${testId}`);
        const data = await res.json();

        if (!res.ok || !data.test) {
          setError(data.error || 'Failed to load test parameters');
          setLoading(false);
          return;
        }

        setTest(data.test);
        const durationSecs = (data.test.duration || 10) * 60;
        setTimeLeftSeconds(durationSecs);
        setInitialTime(durationSecs);
      } catch (err) {
        setError('Connection error loading test.');
      } finally {
        setLoading(false);
      }
    }
    loadTest();
  }, [testId]);

  // Countdown timer effect
  useEffect(() => {
    if (loading || submitting || timeLeftSeconds <= 0 || !test) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, submitting, timeLeftSeconds, test]);

  const handleSelectOption = (optionIndex: number) => {
    if (!test) return;
    const currentQ = test.testQuestions[currentIndex].question;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionIndex,
    }));
  };

  const handleAutoSubmit = () => {
    handleSubmitTest();
  };

  const handleSubmitTest = async () => {
    if (!test || submitting) return;
    setSubmitting(true);

    const answersArray = test.testQuestions.map((tq) => ({
      questionId: tq.question.id,
      selectedAnswer: selectedAnswers[tq.question.id] ?? -1,
    }));

    const timeTakenSecs = initialTime - timeLeftSeconds;

    try {
      const res = await fetch('/api/attempts/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testId: test.id,
          answers: answersArray,
          timeTaken: timeTakenSecs,
        }),
      });

      const data = await res.json();

      if (data.success && data.attemptId) {
        router.push(`/results/${data.attemptId}`);
      } else {
        setError(data.error || 'Failed to submit test');
        setSubmitting(false);
      }
    } catch (err) {
      setError('Failed to submit test. Network error.');
      setSubmitting(false);
    }
  };

  // Format time (MM:SS)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-950 text-white">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-8 text-slate-400 gap-2">
          <Sparkles className="w-5 h-5 animate-spin text-sky-400" />
          <span>Preparing Timed Mock Test Environment...</span>
        </div>
      </div>
    );
  }

  if (error || !test) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-950 text-white">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md text-center space-y-4">
            <AlertTriangle className="w-8 h-8 text-red-400 mx-auto" />
            <h2 className="text-lg font-bold text-white">Error Loading Test</h2>
            <p className="text-xs text-slate-400">{error || 'Test not found'}</p>
            <button
              onClick={() => router.push('/dashboard')}
              className="px-4 py-2 bg-sky-600 hover:bg-sky-500 rounded-xl text-xs font-bold text-white"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const questions = test.testQuestions.map((tq) => tq.question);
  const currentQ = questions[currentIndex];
  const isTimeCritical = timeLeftSeconds < 120; // less than 2 mins

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-white">
      <Navbar />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full space-y-6">
        {/* Test Header & Countdown Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
          <div>
            <h1 className="text-xl font-extrabold text-white">{test.title}</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {test.subject.name} • {test.topic.name} • {questions.length} Questions
            </p>
          </div>

          {/* Countdown Clock */}
          <div
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border font-mono text-lg font-bold transition-colors ${
              isTimeCritical
                ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse'
                : 'bg-slate-800 text-sky-400 border-slate-700'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span>{formatTime(timeLeftSeconds)}</span>
          </div>
        </div>

        {/* Question Drawer Navigation Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <div className="flex flex-wrap gap-2">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-all border ${
                  currentIndex === idx
                    ? 'bg-sky-500 text-white border-sky-400 shadow-md shadow-sky-500/30'
                    : selectedAnswers[q.id] !== undefined
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Active Question Card */}
        <QuestionCard
          question={currentQ}
          index={currentIndex}
          total={questions.length}
          selectedIndex={selectedAnswers[currentQ.id]}
          onSelectOption={handleSelectOption}
          showResult={false}
          reviewMode={false}
        />

        {/* Bottom Controls */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-white text-xs font-semibold flex items-center gap-2 disabled:opacity-40 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </button>
            <button
              onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
              disabled={currentIndex === questions.length - 1}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-white text-xs font-semibold flex items-center gap-2 disabled:opacity-40 transition-colors"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleSubmitTest}
            disabled={submitting}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition-all disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Evaluating Test...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Submit Mock Test</span>
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
