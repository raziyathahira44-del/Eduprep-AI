'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Layers, BookOpen, FileText, BarChart2 } from 'lucide-react';

export interface SubjectItem {
  id: string;
  name: string;
  class: string;
  board: string;
  chapters: {
    id: string;
    name: string;
    topics: {
      id: string;
      name: string;
    }[];
  }[];
}

interface TopicSelectorProps {
  onGenerate: (selection: {
    subjectId: string;
    chapterId: string;
    topicId: string;
    difficulty: string;
    count: number;
  }) => void;
  loading?: boolean;
}

export default function TopicSelector({ onGenerate, loading = false }: TopicSelectorProps) {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [fetchingCurriculum, setFetchingCurriculum] = useState(true);

  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedChapterId, setSelectedChapterId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [questionCount, setQuestionCount] = useState(5);

  useEffect(() => {
    async function loadCurriculum() {
      try {
        const res = await fetch('/api/curriculum');
        const data = await res.json();
        if (data.subjects && data.subjects.length > 0) {
          setSubjects(data.subjects);
          setSelectedSubjectId(data.subjects[0].id);
        }
      } catch (err) {
        console.error('Failed to load curriculum', err);
      } finally {
        setFetchingCurriculum(false);
      }
    }
    loadCurriculum();
  }, []);

  // Update selected chapter when subject changes
  const activeSubject = subjects.find((s) => s.id === selectedSubjectId);
  const activeChapters = activeSubject?.chapters || [];

  useEffect(() => {
    if (activeChapters.length > 0) {
      setSelectedChapterId(activeChapters[0].id);
    } else {
      setSelectedChapterId('');
    }
  }, [selectedSubjectId, activeChapters]);

  // Update selected topic when chapter changes
  const activeChapter = activeChapters.find((c) => c.id === selectedChapterId);
  const activeTopics = activeChapter?.topics || [];

  useEffect(() => {
    if (activeTopics.length > 0) {
      setSelectedTopicId(activeTopics[0].id);
    } else {
      setSelectedTopicId('');
    }
  }, [selectedChapterId, activeTopics]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId || !selectedChapterId || !selectedTopicId) return;

    onGenerate({
      subjectId: selectedSubjectId,
      chapterId: selectedChapterId,
      topicId: selectedTopicId,
      difficulty,
      count: Number(questionCount),
    });
  };

  if (fetchingCurriculum) {
    return (
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl animate-pulse flex items-center justify-center text-slate-400 gap-2">
        <Sparkles className="w-5 h-5 animate-spin text-sky-400" />
        <span>Loading Indian Class 10 Curriculum...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Select Practice Topic</h2>
            <p className="text-xs text-slate-400">Class 10 CBSE Curriculum • Groq AI Question Generator</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Subject */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-sky-400" />
            Subject
          </label>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl p-3 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
          >
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name} ({sub.class})
              </option>
            ))}
          </select>
        </div>

        {/* Chapter */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            Chapter
          </label>
          <select
            value={selectedChapterId}
            onChange={(e) => setSelectedChapterId(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl p-3 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
          >
            {activeChapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.name}
              </option>
            ))}
          </select>
        </div>

        {/* Topic */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            Topic
          </label>
          <select
            value={selectedTopicId}
            onChange={(e) => setSelectedTopicId(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl p-3 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
          >
            {activeTopics.map((top) => (
              <option key={top.id} value={top.id}>
                {top.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
        {/* Difficulty */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <BarChart2 className="w-3.5 h-3.5 text-amber-400" />
            Difficulty Level
          </label>
          <div className="grid grid-cols-3 gap-2">
            {['Easy', 'Medium', 'Hard'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficulty(lvl)}
                className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                  difficulty === lvl
                    ? 'bg-sky-500 text-white border-sky-400 shadow-md shadow-sky-500/20'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-750'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Question Count */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Number of Questions
          </label>
          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl p-3 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
          >
            <option value={3}>3 Questions (Quick Sprint)</option>
            <option value={5}>5 Questions (Standard Practice)</option>
            <option value={10}>10 Questions (Comprehensive Test)</option>
          </select>
        </div>
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={loading || !selectedTopicId}
          className="w-full md:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-sky-500/25 transition-all disabled:opacity-50"
        >
          {loading ? (
            <>
              <Sparkles className="w-5 h-5 animate-spin" />
              <span>Generating AI Questions...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Generate Practice Questions</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
