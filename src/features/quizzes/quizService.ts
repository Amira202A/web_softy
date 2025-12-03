import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/config/constants";
import type {
  Quiz,
  CreateQuizInput,
  UpdateQuizInput,
  Question,
  QuizResult,
  CreateQuizResultInput,
  QuizAnswer,
} from "@/types";

// ============================================
// Quiz Service
// ============================================

/**
 * Get a single quiz by ID
 */
export async function getQuiz(quizId: string): Promise<Quiz | null> {
  const docRef = doc(db, COLLECTIONS.QUIZZES, quizId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as Quiz;
}

/**
 * Get quiz by module ID
 */
export async function getQuizByModule(moduleId: string): Promise<Quiz | null> {
  const q = query(
    collection(db, COLLECTIONS.QUIZZES),
    where("moduleId", "==", moduleId)
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
  } as Quiz;
}

/**
 * Get all quizzes for a course
 */
export async function getQuizzesByCourse(courseId: string): Promise<Quiz[]> {
  const q = query(
    collection(db, COLLECTIONS.QUIZZES),
    where("courseId", "==", courseId)
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Quiz[];
}

/**
 * Get all quizzes for a teacher (across all their courses)
 */
export async function getQuizzesByTeacher(
  courseIds: string[]
): Promise<Quiz[]> {
  if (courseIds.length === 0) return [];

  // Firestore 'in' query is limited to 30 items, so we chunk if needed
  const chunks: string[][] = [];
  for (let i = 0; i < courseIds.length; i += 30) {
    chunks.push(courseIds.slice(i, i + 30));
  }

  const allQuizzes: Quiz[] = [];

  for (const chunk of chunks) {
    const q = query(
      collection(db, COLLECTIONS.QUIZZES),
      where("courseId", "in", chunk)
    );

    const snapshot = await getDocs(q);
    const quizzes = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Quiz[];

    allQuizzes.push(...quizzes);
  }

  return allQuizzes;
}

/**
 * Create a new quiz
 */
export async function createQuiz(
  data: CreateQuizInput,
  customId?: string
): Promise<string> {
  const docRef = customId
    ? doc(db, COLLECTIONS.QUIZZES, customId)
    : doc(collection(db, COLLECTIONS.QUIZZES));

  // Ensure questions have IDs
  const questions = data.questions.map((q, index) => ({
    ...q,
    id: q.id || `q_${Date.now()}_${index}`,
    order: q.order ?? index,
  }));

  await setDoc(docRef, {
    ...data,
    questions,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Update module's quizId if moduleId is provided
  if (data.moduleId) {
    const moduleRef = doc(db, COLLECTIONS.MODULES, data.moduleId);
    await updateDoc(moduleRef, {
      quizId: docRef.id,
      updatedAt: serverTimestamp(),
    });
  }

  return docRef.id;
}

/**
 * Update a quiz
 */
export async function updateQuiz(
  quizId: string,
  data: UpdateQuizInput
): Promise<void> {
  const docRef = doc(db, COLLECTIONS.QUIZZES, quizId);

  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Delete a quiz
 */
export async function deleteQuiz(quizId: string): Promise<void> {
  const quiz = await getQuiz(quizId);
  if (!quiz) return;

  // Remove quizId from module
  if (quiz.moduleId) {
    const moduleRef = doc(db, COLLECTIONS.MODULES, quiz.moduleId);
    await updateDoc(moduleRef, {
      quizId: null,
      updatedAt: serverTimestamp(),
    });
  }

  await deleteDoc(doc(db, COLLECTIONS.QUIZZES, quizId));
}

/**
 * Add a question to a quiz
 */
export async function addQuestion(
  quizId: string,
  question: Omit<Question, "id">
): Promise<string> {
  const quiz = await getQuiz(quizId);
  if (!quiz) throw new Error("Quiz not found");

  const questionId = `q_${Date.now()}`;
  const newQuestion: Question = {
    ...question,
    id: questionId,
    order: quiz.questions.length,
  };

  await updateDoc(doc(db, COLLECTIONS.QUIZZES, quizId), {
    questions: [...quiz.questions, newQuestion],
    updatedAt: serverTimestamp(),
  });

  return questionId;
}

/**
 * Update a question in a quiz
 */
export async function updateQuestion(
  quizId: string,
  questionId: string,
  updates: Partial<Question>
): Promise<void> {
  const quiz = await getQuiz(quizId);
  if (!quiz) throw new Error("Quiz not found");

  const questions = quiz.questions.map((q) =>
    q.id === questionId ? { ...q, ...updates } : q
  );

  await updateDoc(doc(db, COLLECTIONS.QUIZZES, quizId), {
    questions,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Delete a question from a quiz
 */
export async function deleteQuestion(
  quizId: string,
  questionId: string
): Promise<void> {
  const quiz = await getQuiz(quizId);
  if (!quiz) throw new Error("Quiz not found");

  const questions = quiz.questions
    .filter((q) => q.id !== questionId)
    .map((q, index) => ({ ...q, order: index }));

  await updateDoc(doc(db, COLLECTIONS.QUIZZES, quizId), {
    questions,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Reorder questions in a quiz
 */
export async function reorderQuestions(
  quizId: string,
  questionIds: string[]
): Promise<void> {
  const quiz = await getQuiz(quizId);
  if (!quiz) throw new Error("Quiz not found");

  const questionMap = new Map(quiz.questions.map((q) => [q.id, q]));
  const reorderedQuestions = questionIds
    .map((id, index) => {
      const question = questionMap.get(id);
      return question ? { ...question, order: index } : null;
    })
    .filter((q): q is Question => q !== null);

  await updateDoc(doc(db, COLLECTIONS.QUIZZES, quizId), {
    questions: reorderedQuestions,
    updatedAt: serverTimestamp(),
  });
}

// ============================================
// Quiz Result Service
// ============================================

/**
 * Get quiz result by ID
 */
export async function getQuizResult(
  resultId: string
): Promise<QuizResult | null> {
  const docRef = doc(db, COLLECTIONS.QUIZ_RESULTS, resultId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as QuizResult;
}

/**
 * Get user's result for a specific quiz
 */
export async function getUserQuizResult(
  userId: string,
  quizId: string
): Promise<QuizResult | null> {
  const q = query(
    collection(db, COLLECTIONS.QUIZ_RESULTS),
    where("userId", "==", userId),
    where("quizId", "==", quizId),
    orderBy("submittedAt", "desc")
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
  } as QuizResult;
}

/**
 * Get all results for a user
 */
export async function getUserQuizResults(
  userId: string
): Promise<QuizResult[]> {
  const q = query(
    collection(db, COLLECTIONS.QUIZ_RESULTS),
    where("userId", "==", userId),
    orderBy("submittedAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as QuizResult[];
}

/**
 * Get all results for a quiz
 */
export async function getQuizResults(quizId: string): Promise<QuizResult[]> {
  const q = query(
    collection(db, COLLECTIONS.QUIZ_RESULTS),
    where("quizId", "==", quizId),
    orderBy("submittedAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as QuizResult[];
}

/**
 * Submit a quiz and calculate score
 */
export async function submitQuiz(
  quizId: string,
  userId: string,
  answers: Array<{ questionId: string; answer: string | string[] }>,
  timeSpentSeconds?: number
): Promise<QuizResult> {
  const quiz = await getQuiz(quizId);
  if (!quiz) throw new Error("Quiz not found");

  // Grade the answers
  const gradedAnswers: QuizAnswer[] = answers.map((answer) => {
    const question = quiz.questions.find((q) => q.id === answer.questionId);
    if (!question) {
      return {
        questionId: answer.questionId,
        answer: answer.answer,
        isCorrect: false,
        pointsEarned: 0,
      };
    }

    const isCorrect = checkAnswer(answer.answer, question.correctAnswer);
    return {
      questionId: answer.questionId,
      answer: answer.answer,
      isCorrect,
      pointsEarned: isCorrect ? question.points : 0,
    };
  });

  const score = gradedAnswers.reduce(
    (sum, a) => sum + (a.pointsEarned ?? 0),
    0
  );
  const maxScore = quiz.questions.reduce((sum, q) => sum + q.points, 0);
  const percentageScore =
    maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const passed = percentageScore >= quiz.passingScore;

  const resultData: CreateQuizResultInput = {
    quizId,
    moduleId: quiz.moduleId,
    courseId: quiz.courseId,
    userId,
    answers: gradedAnswers,
    score,
    maxScore,
    percentageScore,
    passed,
    submittedAt: new Date(),
  };

  if (timeSpentSeconds !== undefined) {
    resultData.timeSpentSeconds = timeSpentSeconds;
  }

  const docRef = doc(collection(db, COLLECTIONS.QUIZ_RESULTS));
  await setDoc(docRef, {
    ...resultData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    ...resultData,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

/**
 * Check if an answer is correct
 */
function checkAnswer(
  userAnswer: string | string[],
  correctAnswer: string | string[]
): boolean {
  const normalize = (val: string) => val.trim().toLowerCase();

  if (Array.isArray(correctAnswer)) {
    if (Array.isArray(userAnswer)) {
      // Both are arrays - check if all correct answers are present
      const normalizedCorrect = correctAnswer.map(normalize).sort();
      const normalizedUser = userAnswer.map(normalize).sort();
      return (
        normalizedCorrect.length === normalizedUser.length &&
        normalizedCorrect.every((val, idx) => val === normalizedUser[idx])
      );
    }
    // correctAnswer is array but userAnswer is string
    return correctAnswer.map(normalize).includes(normalize(userAnswer));
  }

  // correctAnswer is string
  if (Array.isArray(userAnswer)) {
    return userAnswer.map(normalize).includes(normalize(correctAnswer));
  }

  return normalize(userAnswer) === normalize(correctAnswer);
}

// ============================================
// Quiz Analytics
// ============================================

/**
 * Get quiz analytics
 */
export async function getQuizAnalytics(quizId: string) {
  const results = await getQuizResults(quizId);
  const quiz = await getQuiz(quizId);

  if (!quiz || results.length === 0) {
    return {
      quizId,
      attemptCount: 0,
      passRate: 0,
      averageScore: 0,
      averageTimeSeconds: 0,
      questionStats: [],
    };
  }

  const attemptCount = results.length;
  const passCount = results.filter((r) => r.passed).length;
  const passRate = Math.round((passCount / attemptCount) * 100);
  const averageScore = Math.round(
    results.reduce((sum, r) => sum + r.percentageScore, 0) / attemptCount
  );
  const averageTimeSeconds = Math.round(
    results.reduce((sum, r) => sum + (r.timeSpentSeconds ?? 0), 0) /
      attemptCount
  );

  // Question-level stats
  const questionStats = quiz.questions.map((question) => {
    let correctCount = 0;
    let totalAttempts = 0;

    results.forEach((result) => {
      const answer = result.answers.find((a) => a.questionId === question.id);
      if (answer) {
        totalAttempts++;
        if (answer.isCorrect) correctCount++;
      }
    });

    return {
      questionId: question.id,
      correctCount,
      incorrectCount: totalAttempts - correctCount,
      correctRate:
        totalAttempts > 0
          ? Math.round((correctCount / totalAttempts) * 100)
          : 0,
    };
  });

  return {
    quizId,
    attemptCount,
    passRate,
    averageScore,
    averageTimeSeconds,
    questionStats,
  };
}
