# EduPrep AI

[![tests](https://github.com/raziyathahira44-del/Eduprep-AI/actions/workflows/tests.yml/badge.svg)](https://github.com/raziyathahira44-del/Eduprep-AI/actions/workflows/tests.yml)

> **AI-Powered Personalized Student Preparation Platform**  
> *A full-stack AI exam-preparation platform built with Next.js, TypeScript, Tailwind CSS, Prisma ORM, Recharts, and Groq API.*

---

## 📌 Problem Statement

School students (Class 10 CBSE / State Boards) and competitive exam aspirants often struggle with fragmented learning tools—using separate applications for reading concepts, solving practice questions, taking timed tests, and attempting to track their weak areas manually. 

**EduPrep AI** solves this problem by providing a single, unified preparation platform where students can:
1. Select any subject, chapter, or topic from their curriculum.
2. Generate instant AI-crafted practice questions tailored to their target difficulty.
3. Take timed mock exams with automatic real-time evaluation.
4. Visualize score trends and topic performance through intuitive charts.
5. Receive personalized, rule-based recommendations on what to study next based on their weak topics.

---

## 🎯 Objectives

- **Automated AI Content Generation**: Leverage the Groq API (`llama-3.3-70b-versatile`) with server-side prompt engineering to dynamically generate multiple-choice questions matching Indian curriculum standards.
- **Strict Data Validation & Resilience**: Validate AI responses using Zod schemas. If the AI service fails or no API key is provided, seamlessly fallback to pre-seeded sample questions so practice sessions and demos never break.
- **Human-in-the-Loop Quality Control**: Provide an Admin Panel where administrators can audit, approve, or reject AI-generated questions (`PENDING` → `APPROVED`/`REJECTED`) before adding them to the permanent question bank.
- **Real-Time Exam Engine**: Implement practice mode and timed mock test mode with a live countdown timer and automatic test submission.
- **Rule-Based Recommendation System**: Compute per-topic accuracy thresholds (<60% Weak, 60-80% Moderate, >80% Strong) and deliver personalized study advice.

---

## ✨ Features

- 🔐 **Authentication & Role-Based Access**: Secure JWT cookie-based session authentication (`jose`, `bcryptjs`) supporting both **Student** and **Admin** roles.
- 📚 **Curriculum Selection**: Interactive cascading dropdowns for Class 10 CBSE Mathematics (Real Numbers, Polynomials, Linear Equations, Quadratic Equations, Statistics) and Science (Chemical Reactions, Acids Bases & Salts, Life Processes, Light, Electricity).
- 🤖 **Groq AI Question Generator**: Dynamic server-side AI generation with customizable difficulty levels (Easy, Medium, Hard) and question counts.
- 🛡️ **AI Fallback System**: Automatic graceful fallback to database sample questions if Groq API key is missing or encounters rate limits.
- 📝 **Practice & Timed Mock Test Modes**: Interactive question card navigation, live countdown timer with auto-submission, and backend-calculated scores (1 mark per correct answer).
- 📊 **Performance Analytics**: Interactive score trend line charts and topic accuracy bar charts powered by **Recharts**.
- 💡 **Weak-Topic Recommendations**: Automated identification of weak topics with targeted study advice.
- 🛡️ **Admin Quality Control Dashboard**: Comprehensive admin portal for curriculum CRUD and AI question approval/rejection.

---

## 🛠️ Technology Stack

| Category | Technology |
| :--- | :--- |
| **Frontend** | Next.js 14/15 (App Router), TypeScript, Tailwind CSS, Lucide Icons |
| **Analytics** | Recharts |
| **Backend** | Next.js API Routes, Server Actions |
| **Database & ORM** | PostgreSQL / SQLite, Prisma ORM |
| **AI Integration** | Groq API (`llama-3.3-70b-versatile`) |
| **Validation** | Zod |
| **Authentication** | Custom JWT Session (`jose`, `bcryptjs`) |

---

## 🏗️ System Architecture

```
                 ┌──────────────────────────────────────┐
                 │       Student / Admin Browser        │
                 └──────────────────┬───────────────────┘
                                    │
                                    ▼
                 ┌──────────────────────────────────────┐
                 │   Next.js App Router (Frontend UI)   │
                 └──────────────────┬───────────────────┘
                                    │
                                    ▼
                 ┌──────────────────────────────────────┐
                 │       Auth & API Route Handlers      │
                 └──────────┬────────────────┬──────────┘
                            │                │
             ┌──────────────┘                └──────────────┐
             ▼                                              ▼
┌──────────────────────────────┐              ┌───────────────────────────┐
│       Groq AI Service        │              │  Prisma ORM & Database    │
│  (JSON Prompt + Zod Schema)  │              │    (SQLite / PostgreSQL)  │
└──────────────┬───────────────┘              └───────────────────────────┘
               │ (Fallback if error)                        ▲
               └────────────────────────────────────────────┘
```

---

## 🚀 Quick Setup & Installation

### 1. Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables Setup
Create a `.env` file in the root directory:
```env
DATABASE_URL="file:./dev.db"
GROQ_API_KEY="your_groq_api_key_here"
AUTH_SECRET="replace-with-a-long-random-secret"
```
*(Note: If `GROQ_API_KEY` is left blank, the application will gracefully use pre-seeded fallback sample questions).*

### 4. Database Setup & Seeding
Push the database schema and populate with sample CBSE Class 10 curriculum, approved questions, and demo student/admin accounts:
```bash
npx prisma generate
npx prisma db push
node prisma/seed.js
```

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Tests
Unit tests cover the rule-based recommendation engine (accuracy thresholds, averaging, weakest-first ordering) and the Zod schemas that validate AI-generated questions and user input. They use Node's built-in test runner, need no database or API key, and run on every push via GitHub Actions.
```bash
npm test
```

## 🔑 Local Demo Login Credentials (development only)

| Role | Email | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| **Student** | `student@example.com` | `student123` | Student Dashboard, Practice, Mock Test, Analytics, Recommendations |
| **Admin** | `admin@eduprep.ai` | `admin123` | Admin Dashboard, AI Question Approval Queue, Curriculum CRUD |

---

## 🔮 Future Scope

The following advanced capabilities are documented for future platform iterations:
- **PDF & Previous Year Paper Parsing**: Automatic extraction of questions from uploaded CBSE Board paper PDFs using OCR/RAG pipelines.
- **Expanded Examination Boards**: Support for ICSE, State Boards, and competitive entrance exams (JEE Main, NEET, UPSC).
- **RAG-based AI Tutor / Chatbot**: Interactive conversational study assistant for step-by-step doubt resolution.
- **Mobile Application**: Native mobile experience using React Native / Flutter.
- **Gamification**: Leaderboards, daily practice streaks, and achievement badges.

## 📄 License
MIT — see [LICENSE](LICENSE).
