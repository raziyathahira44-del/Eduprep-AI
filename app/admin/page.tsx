'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import ProgressCard from '@/components/ProgressCard';
import {
  Shield,
  Users,
  BookOpen,
  FileText,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Trash2,
  Plus,
  Layers,
  Sparkles,
  AlertCircle,
  Filter,
} from 'lucide-react';

interface QuestionItem {
  id: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: number;
  explanation: string;
  difficulty: string;
  source: string;
  status: string;
  createdAt: string;
  topic: {
    name: string;
    chapter: {
      name: string;
      subject: {
        name: string;
      };
    };
  };
}

interface SubjectItem {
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

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<'QUESTIONS' | 'CURRICULUM'>('QUESTIONS');
  const [statusFilter, setStatusFilter] = useState<string>('PENDING');

  const [stats, setStats] = useState<any>(null);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [curriculum, setCurriculum] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);

  // New curriculum form states
  const [newItemType, setNewItemType] = useState<'SUBJECT' | 'CHAPTER' | 'TOPIC'>('SUBJECT');
  const [newItemName, setNewItemName] = useState('');
  const [selectedParentId, setSelectedParentId] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      // Load stats
      const statsRes = await fetch('/api/admin/stats');
      const statsData = await statsRes.json();
      if (statsData.stats) setStats(statsData.stats);

      // Load questions
      const qRes = await fetch(`/api/admin/questions?status=${statusFilter}`);
      const qData = await qRes.json();
      if (qData.questions) setQuestions(qData.questions);

      // Load curriculum
      const cRes = await fetch('/api/curriculum');
      const cData = await cRes.json();
      if (cData.subjects) setCurriculum(cData.subjects);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleUpdateStatus = async (questionId: string, newStatus: string) => {
    try {
      const res = await fetch('/api/admin/questions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, status: newStatus }),
      });

      if (res.ok) {
        loadData();
      }
    } catch (err) {
      console.error('Error updating question status:', err);
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    try {
      const res = await fetch(`/api/admin/questions?id=${questionId}`, {
        method: 'DELETE',
      });
      if (res.ok) loadData();
    } catch (err) {
      console.error('Error deleting question:', err);
    }
  };

  const handleAddCurriculumItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName) return;

    try {
      const res = await fetch('/api/admin/curriculum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: newItemType,
          name: newItemName,
          parentId: selectedParentId,
          className: 'Class 10',
          board: 'CBSE',
        }),
      });

      if (res.ok) {
        setNewItemName('');
        loadData();
      }
    } catch (err) {
      console.error('Error creating curriculum item:', err);
    }
  };

  const handleDeleteCurriculumItem = async (type: string, id: string) => {
    if (!confirm(`Are you sure you want to delete this ${type}?`)) return;
    try {
      const res = await fetch(`/api/admin/curriculum?type=${type}&id=${id}`, {
        method: 'DELETE',
      });
      if (res.ok) loadData();
    } catch (err) {
      console.error('Error deleting curriculum item:', err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-white">
      <Navbar user={{ name: 'Admin Panel', email: 'admin@eduprep.ai', role: 'ADMIN' }} />

      <div className="flex-1 flex">
        <Sidebar role="ADMIN" />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-8">
          {/* Admin Header */}
          <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
                <Shield className="w-6 h-6 text-indigo-400" />
                EduPrep Admin Control Center
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Human-in-the-loop AI question quality approval, curriculum management, and usage statistics.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1">
              <button
                onClick={() => setActiveTab('QUESTIONS')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'QUESTIONS'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                AI Question Quality Control
              </button>
              <button
                onClick={() => setActiveTab('CURRICULUM')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'CURRICULUM'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Curriculum Management
              </button>
            </div>
          </div>

          {/* Admin Stats Grid */}
          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <ProgressCard
                title="Students"
                value={stats.totalStudents}
                subtitle="Registered"
                iconName="users"
                color="sky"
              />
              <ProgressCard
                title="Subjects"
                value={stats.totalSubjects}
                subtitle="Active"
                iconName="book"
                color="indigo"
              />
              <ProgressCard
                title="Topics"
                value={stats.totalTopics}
                subtitle="Curriculum"
                iconName="layers"
                color="emerald"
              />
              <ProgressCard
                title="Question Bank"
                value={stats.totalQuestions}
                subtitle="Total Stored"
                iconName="help"
                color="purple"
              />
              <ProgressCard
                title="Pending AI"
                value={stats.pendingQuestionsCount}
                subtitle="Needs Review"
                iconName="sparkles"
                color="amber"
              />
              <ProgressCard
                title="Tests Taken"
                value={stats.totalAttempts}
                subtitle="Student Runs"
                iconName="file"
                color="sky"
              />
            </div>
          )}

          {/* TAB 1: AI QUESTION QUALITY CONTROL */}
          {activeTab === 'QUESTIONS' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    AI-Generated Question Review Queue
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Demonstrates Human-in-the-Loop Quality Control: Approve questions to add them to the reusable question bank.
                  </p>
                </div>

                {/* Filter buttons */}
                <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl p-1">
                  {['PENDING', 'APPROVED', 'REJECTED'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        statusFilter === st
                          ? st === 'PENDING'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : st === 'APPROVED'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-red-500/20 text-red-300 border border-red-500/30'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <div className="p-8 text-center text-slate-400">Loading AI questions queue...</div>
              ) : questions.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-sm space-y-2">
                  <p>No questions found under status &quot;{statusFilter}&quot;.</p>
                  <p className="text-xs text-slate-600">Students generating practice questions will populate the PENDING queue.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {questions.map((q) => (
                    <div
                      key={q.id}
                      className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4 hover:border-slate-700 transition-all"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                        <div>
                          <span className="text-xs font-bold text-sky-400">
                            {q.topic.chapter.subject.name} → {q.topic.chapter.name} → {q.topic.name}
                          </span>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Source: {q.source} • Created: {new Date(q.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                              q.status === 'APPROVED'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : q.status === 'REJECTED'
                                ? 'bg-red-500/10 text-red-400 border-red-500/20'
                                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            }`}
                          >
                            {q.status}
                          </span>
                          <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-slate-800 border border-slate-700 text-slate-300">
                            {q.difficulty}
                          </span>
                        </div>
                      </div>

                      <h3 className="font-bold text-white text-base leading-relaxed">{q.questionText}</h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className={`p-2.5 rounded-xl border ${q.correctAnswer === 0 ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200' : 'bg-slate-900 border-slate-800 text-slate-300'}`}>
                          <strong className="text-sky-400">A:</strong> {q.optionA}
                        </div>
                        <div className={`p-2.5 rounded-xl border ${q.correctAnswer === 1 ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200' : 'bg-slate-900 border-slate-800 text-slate-300'}`}>
                          <strong className="text-sky-400">B:</strong> {q.optionB}
                        </div>
                        <div className={`p-2.5 rounded-xl border ${q.correctAnswer === 2 ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200' : 'bg-slate-900 border-slate-800 text-slate-300'}`}>
                          <strong className="text-sky-400">C:</strong> {q.optionC}
                        </div>
                        <div className={`p-2.5 rounded-xl border ${q.correctAnswer === 3 ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200' : 'bg-slate-900 border-slate-800 text-slate-300'}`}>
                          <strong className="text-sky-400">D:</strong> {q.optionD}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
                        <strong className="text-indigo-400 block mb-1">Explanation:</strong>
                        {q.explanation}
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center justify-end gap-2 pt-2">
                        {q.status !== 'APPROVED' && (
                          <button
                            onClick={() => handleUpdateStatus(q.id, 'APPROVED')}
                            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve Question
                          </button>
                        )}
                        {q.status !== 'REJECTED' && (
                          <button
                            onClick={() => handleUpdateStatus(q.id, 'REJECTED')}
                            className="px-3.5 py-1.5 rounded-xl bg-amber-600/80 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-red-500/10 text-slate-400 hover:text-red-400 border border-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CURRICULUM MANAGEMENT */}
          {activeTab === 'CURRICULUM' && (
            <div className="space-y-8">
              {/* Add Item Form */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="border-b border-slate-800 pb-3">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Plus className="w-5 h-5 text-indigo-400" />
                    Add Curriculum Entity
                  </h2>
                  <p className="text-xs text-slate-400">Add new Subjects, Chapters, or Topics to the Class 10 CBSE database.</p>
                </div>

                <form onSubmit={handleAddCurriculumItem} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Entity Type
                    </label>
                    <select
                      value={newItemType}
                      onChange={(e: any) => setNewItemType(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none"
                    >
                      <option value="SUBJECT">New Subject</option>
                      <option value="CHAPTER">New Chapter</option>
                      <option value="TOPIC">New Topic</option>
                    </select>
                  </div>

                  {newItemType !== 'SUBJECT' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                        {newItemType === 'CHAPTER' ? 'Parent Subject' : 'Parent Chapter'}
                      </label>
                      <select
                        value={selectedParentId}
                        onChange={(e) => setSelectedParentId(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none"
                      >
                        <option value="">Select Parent...</option>
                        {newItemType === 'CHAPTER'
                          ? curriculum.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))
                          : curriculum.flatMap((s) =>
                              s.chapters.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {s.name} → {c.name}
                                </option>
                              ))
                            )}
                      </select>
                    </div>
                  )}

                  <div className={newItemType === 'SUBJECT' ? 'md:col-span-2' : ''}>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      placeholder="e.g. Social Science or Triangles"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition-all"
                    >
                      <Plus className="w-4 h-4" />
                      Add Entity
                    </button>
                  </div>
                </form>
              </div>

              {/* Curriculum Hierarchy Tree */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
                <div className="border-b border-slate-800 pb-3">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-sky-400" />
                    Existing Curriculum Tree
                  </h2>
                </div>

                <div className="space-y-6">
                  {curriculum.map((sub) => (
                    <div key={sub.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <h3 className="font-bold text-sky-400 text-base flex items-center gap-2">
                          <BookOpen className="w-4 h-4" />
                          {sub.name} <span className="text-xs text-slate-500 font-normal">({sub.class} - {sub.board})</span>
                        </h3>
                        <button
                          onClick={() => handleDeleteCurriculumItem('SUBJECT', sub.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="pl-4 space-y-3">
                        {sub.chapters.map((ch) => (
                          <div key={ch.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800/80 space-y-2">
                            <div className="flex items-center justify-between">
                              <h4 className="font-semibold text-indigo-300 text-sm flex items-center gap-2">
                                <Layers className="w-3.5 h-3.5" />
                                {ch.name}
                              </h4>
                              <button
                                onClick={() => handleDeleteCurriculumItem('CHAPTER', ch.id)}
                                className="p-1 rounded text-slate-400 hover:text-red-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="flex flex-wrap gap-2 pl-4 pt-1">
                              {ch.topics.map((top) => (
                                <div
                                  key={top.id}
                                  className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center gap-2"
                                >
                                  <span>{top.name}</span>
                                  <button
                                    onClick={() => handleDeleteCurriculumItem('TOPIC', top.id)}
                                    className="text-slate-400 hover:text-red-400"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
