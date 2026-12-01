'use client';

import React from 'react';
import { CheckCircle2, XCircle, HelpCircle, Sparkles } from 'lucide-react';

export interface QuestionData {
  id?: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: number; // 0, 1, 2, 3
  explanation: string;
  difficulty?: string;
}

interface QuestionCardProps {
  question: QuestionData;
  index: number;
  total: number;
  selectedIndex?: number;
  onSelectOption?: (optionIndex: number) => void;
  showResult?: boolean;
  reviewMode?: boolean;
}

export default function QuestionCard({
  question,
  index,
  total,
  selectedIndex,
  onSelectOption,
  showResult = false,
  reviewMode = false,
}: QuestionCardProps) {
  const options = [question.optionA, question.optionB, question.optionC, question.optionD];
  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 font-bold text-sm flex items-center justify-center">
            {index + 1}
          </span>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Question {index + 1} of {total}
          </span>
        </div>
        {question.difficulty && (
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
              question.difficulty === 'Easy'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : question.difficulty === 'Hard'
                ? 'bg-red-500/10 text-red-400 border-red-500/20'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
            }`}
          >
            {question.difficulty}
          </span>
        )}
      </div>

      {/* Question Text */}
      <h3 className="text-lg font-semibold text-white leading-relaxed">
        {question.questionText}
      </h3>

      {/* Options List */}
      <div className="space-y-3">
        {options.map((option, optIdx) => {
          const isSelected = selectedIndex === optIdx;
          const isCorrect = question.correctAnswer === optIdx;

          let cardStyle =
            'bg-slate-800/60 border-slate-700/80 text-slate-200 hover:border-slate-600 hover:bg-slate-800';

          if (reviewMode || showResult) {
            if (isCorrect) {
              cardStyle = 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200 font-medium';
            } else if (isSelected && !isCorrect) {
              cardStyle = 'bg-red-950/40 border-red-500/50 text-red-200';
            } else {
              cardStyle = 'bg-slate-800/30 border-slate-800 text-slate-400 opacity-70';
            }
          } else if (isSelected) {
            cardStyle = 'bg-sky-500/15 border-sky-500 text-white font-medium ring-1 ring-sky-500/30';
          }

          return (
            <button
              key={optIdx}
              type="button"
              disabled={reviewMode || showResult}
              onClick={() => onSelectOption && onSelectOption(optIdx)}
              className={`w-full p-4 rounded-xl border text-left transition-all flex items-start gap-3.5 ${cardStyle}`}
            >
              <div
                className={`w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-xs mt-0.5 border ${
                  reviewMode || showResult
                    ? isCorrect
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : isSelected
                      ? 'bg-red-500 text-white border-red-400'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                    : isSelected
                    ? 'bg-sky-500 text-white border-sky-400'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {optionLabels[optIdx]}
              </div>
              <div className="flex-1 text-sm leading-relaxed">{option}</div>
              {(reviewMode || showResult) && (
                <div>
                  {isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />}
                  {isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation Banner */}
      {(reviewMode || showResult) && (
        <div className="mt-4 p-4 rounded-xl bg-sky-950/30 border border-sky-500/20 space-y-2">
          <div className="flex items-center gap-2 text-sky-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Educational Explanation</span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}
