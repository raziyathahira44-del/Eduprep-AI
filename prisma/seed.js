const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting EduPrep AI Database Seeding...');

  // Clean existing data
  await prisma.attemptAnswer.deleteMany();
  await prisma.attempt.deleteMany();
  await prisma.testQuestion.deleteMany();
  await prisma.test.deleteMany();
  await prisma.question.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.chapter.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany();

  // Create Admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@eduprep.ai',
      passwordHash: adminPassword,
      role: 'ADMIN',
      class: 'Class 10',
      board: 'CBSE',
    },
  });
  console.log('✅ Created Admin user: admin@eduprep.ai');

  // Create Student
  const studentPassword = await bcrypt.hash('student123', 10);
  const student = await prisma.user.create({
    data: {
      name: 'Rahul Sharma',
      email: 'student@example.com',
      passwordHash: studentPassword,
      role: 'STUDENT',
      class: 'Class 10',
      board: 'CBSE',
    },
  });
  console.log('✅ Created Student user: student@example.com');

  // Create Subjects
  const math = await prisma.subject.create({
    data: {
      name: 'Mathematics',
      class: 'Class 10',
      board: 'CBSE',
    },
  });

  const science = await prisma.subject.create({
    data: {
      name: 'Science',
      class: 'Class 10',
      board: 'CBSE',
    },
  });

  // Math Chapters & Topics
  const mathChaptersData = [
    {
      name: 'Real Numbers',
      topics: ["Euclid's Division Lemma", 'Fundamental Theorem of Arithmetic'],
    },
    {
      name: 'Polynomials',
      topics: ['Zeros of Polynomials', 'Relationship between Zeros and Coefficients'],
    },
    {
      name: 'Linear Equations',
      topics: ['Pair of Linear Equations in Two Variables', 'Graphical & Algebraic Methods'],
    },
    {
      name: 'Quadratic Equations',
      topics: ['Standard Form & Factorization', 'Quadratic Formula & Nature of Roots'],
    },
    {
      name: 'Statistics',
      topics: ['Mean of Grouped Data', 'Median & Mode of Grouped Data'],
    },
  ];

  const createdTopics = {};

  for (const ch of mathChaptersData) {
    const chapter = await prisma.chapter.create({
      data: {
        name: ch.name,
        subjectId: math.id,
      },
    });

    for (const topName of ch.topics) {
      const topic = await prisma.topic.create({
        data: {
          name: topName,
          chapterId: chapter.id,
        },
      });
      createdTopics[topName] = topic;
    }
  }

  // Science Chapters & Topics
  const scienceChaptersData = [
    {
      name: 'Chemical Reactions',
      topics: ['Chemical Equations & Balancing', 'Types of Chemical Reactions'],
    },
    {
      name: 'Acids, Bases and Salts',
      topics: ['Properties of Acids & Bases', 'pH Scale & Importance'],
    },
    {
      name: 'Life Processes',
      topics: ['Nutrition & Respiration', 'Transportation & Excretion'],
    },
    {
      name: 'Light',
      topics: ['Reflection & Spherical Mirrors', 'Refraction & Lens Formula'],
    },
    {
      name: 'Electricity',
      topics: ["Ohm's Law & Resistance", 'Electric Power & Heating Effect'],
    },
  ];

  for (const ch of scienceChaptersData) {
    const chapter = await prisma.chapter.create({
      data: {
        name: ch.name,
        subjectId: science.id,
      },
    });

    for (const topName of ch.topics) {
      const topic = await prisma.topic.create({
        data: {
          name: topName,
          chapterId: chapter.id,
        },
      });
      createdTopics[topName] = topic;
    }
  }

  console.log('✅ Created Chapters and Topics for Math & Science');

  // Seed Approved Sample Questions
  const sampleQuestions = [
    // Real Numbers
    {
      topicName: "Euclid's Division Lemma",
      questionText: 'What is the HCF of 135 and 225 using Euclid’s division algorithm?',
      optionA: '15',
      optionB: '45',
      optionC: '75',
      optionD: '90',
      correctAnswer: 1,
      explanation: 'Applying Euclid division algorithm: 225 = 135 × 1 + 90, 135 = 90 × 1 + 45, 90 = 45 × 2 + 0. Thus HCF is 45.',
      difficulty: 'Easy',
    },
    {
      topicName: 'Fundamental Theorem of Arithmetic',
      questionText: 'Which of the following is the prime factorization of 140?',
      optionA: '2 × 3 × 5 × 7',
      optionB: '2² × 5 × 7',
      optionC: '2³ × 5',
      optionD: '2 × 5² × 7',
      correctAnswer: 1,
      explanation: '140 = 2 × 70 = 2 × 2 × 35 = 2² × 5 × 7.',
      difficulty: 'Easy',
    },
    // Quadratic Equations
    {
      topicName: 'Standard Form & Factorization',
      questionText: 'What are the roots of the quadratic equation x² - 3x - 10 = 0?',
      optionA: '5 and -2',
      optionB: '-5 and 2',
      optionC: '5 and 2',
      optionD: '-5 and -2',
      correctAnswer: 0,
      explanation: 'x² - 5x + 2x - 10 = 0 => x(x - 5) + 2(x - 5) = 0 => (x - 5)(x + 2) = 0. Hence x = 5 or x = -2.',
      difficulty: 'Medium',
    },
    {
      topicName: 'Quadratic Formula & Nature of Roots',
      questionText: 'If the discriminant b² - 4ac of a quadratic equation is zero, what is the nature of its roots?',
      optionA: 'Two distinct real roots',
      optionB: 'Two equal real roots',
      optionC: 'No real roots',
      optionD: 'Imaginary roots only',
      correctAnswer: 1,
      explanation: 'When D = b² - 4ac = 0, the quadratic equation has two equal and real roots given by x = -b / (2a).',
      difficulty: 'Easy',
    },
    {
      topicName: 'Quadratic Formula & Nature of Roots',
      questionText: 'Find the discriminant of 2x² - 4x + 3 = 0.',
      optionA: '-8',
      optionB: '8',
      optionC: '-16',
      optionD: '0',
      correctAnswer: 0,
      explanation: 'D = b² - 4ac = (-4)² - 4(2)(3) = 16 - 24 = -8.',
      difficulty: 'Medium',
    },
    // Electricity
    {
      topicName: "Ohm's Law & Resistance",
      questionText: 'According to Ohm’s law, if voltage V across a conductor increases while resistance R remains constant, the current I will:',
      optionA: 'Decrease proportionally',
      optionB: 'Increase proportionally',
      optionC: 'Remain unchanged',
      optionD: 'Become zero',
      correctAnswer: 1,
      explanation: 'V = I × R => I = V / R. Current I is directly proportional to Voltage V when Resistance R is constant.',
      difficulty: 'Easy',
    },
    {
      topicName: "Ohm's Law & Resistance",
      questionText: 'Two resistors of 6 Ω and 12 Ω are connected in parallel. What is their equivalent resistance?',
      optionA: '18 Ω',
      optionB: '4 Ω',
      optionC: '8 Ω',
      optionD: '2 Ω',
      correctAnswer: 1,
      explanation: '1/Req = 1/6 + 1/12 = (2+1)/12 = 3/12 = 1/4. Req = 4 Ω.',
      difficulty: 'Medium',
    },
    {
      topicName: 'Electric Power & Heating Effect',
      questionText: 'What is the SI unit of electric power?',
      optionA: 'Joule',
      optionB: 'Watt',
      optionC: 'Ampere',
      optionD: 'Volt',
      correctAnswer: 1,
      explanation: 'The SI unit of electric power is Watt (W), defined as 1 Joule per second.',
      difficulty: 'Easy',
    },
    // Light
    {
      topicName: 'Reflection & Spherical Mirrors',
      questionText: 'What is the focal length of a concave mirror having a radius of curvature of 30 cm?',
      optionA: '15 cm',
      optionB: '-15 cm',
      optionC: '60 cm',
      optionD: '-30 cm',
      correctAnswer: 1,
      explanation: 'Focal length f = R/2. By sign convention for concave mirror, f = -30 / 2 = -15 cm.',
      difficulty: 'Medium',
    },
    {
      topicName: 'Refraction & Lens Formula',
      questionText: 'A convex lens forms a real, inverted, and equal-sized image when the object is placed at:',
      optionA: 'Focus F1',
      optionB: 'At 2F1',
      optionC: 'Between F1 and Optical Center',
      optionD: 'At Infinity',
      correctAnswer: 1,
      explanation: 'When object is placed at 2F1, convex lens forms real, inverted and same-size image at 2F2.',
      difficulty: 'Medium',
    },
  ];

  const seededQuestions = [];
  for (const q of sampleQuestions) {
    const topic = createdTopics[q.topicName];
    if (topic) {
      const question = await prisma.question.create({
        data: {
          questionText: q.questionText,
          optionA: q.optionA,
          optionB: q.optionB,
          optionC: q.optionC,
          optionD: q.optionD,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          difficulty: q.difficulty,
          topicId: topic.id,
          source: 'MANUAL',
          status: 'APPROVED',
        },
      });
      seededQuestions.push(question);
    }
  }

  console.log(`✅ Seeded ${seededQuestions.length} Approved Questions`);

  // Create Sample Mock Test & Attempt for student
  const quadTopic = createdTopics['Quadratic Formula & Nature of Roots'];
  const test1 = await prisma.test.create({
    data: {
      title: 'Quadratic Equations Practice Test',
      subjectId: math.id,
      topicId: quadTopic.id,
      totalQuestions: 2,
      duration: 10,
    },
  });

  // Attach questions to test
  for (const q of seededQuestions.filter((item) => item.topicId === quadTopic.id)) {
    await prisma.testQuestion.create({
      data: {
        testId: test1.id,
        questionId: q.id,
      },
    });
  }

  // Create Sample Attempt 1 (Score: 50%)
  const attempt1 = await prisma.attempt.create({
    data: {
      userId: student.id,
      testId: test1.id,
      score: 50.0,
      correctAnswers: 1,
      totalQuestions: 2,
      timeTaken: 180,
    },
  });

  // Electricity test & attempt (Score: 85%)
  const ohmTopic = createdTopics["Ohm's Law & Resistance"];
  const test2 = await prisma.test.create({
    data: {
      title: 'Electricity & Resistance Diagnostic',
      subjectId: science.id,
      topicId: ohmTopic.id,
      totalQuestions: 2,
      duration: 15,
    },
  });

  for (const q of seededQuestions.filter((item) => item.topicId === ohmTopic.id)) {
    await prisma.testQuestion.create({
      data: {
        testId: test2.id,
        questionId: q.id,
      },
    });
  }

  await prisma.attempt.create({
    data: {
      userId: student.id,
      testId: test2.id,
      score: 85.0,
      correctAnswers: 2,
      totalQuestions: 2,
      timeTaken: 240,
    },
  });

  console.log('✅ Created Sample Tests & Student Attempt History');
  console.log('🎉 Seeding Completed Successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
