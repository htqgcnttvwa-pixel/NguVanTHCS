import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  type GradeLevel,
  type Lesson,
  type LessonProgress,
  type Quiz,
  type QuizAttempt,
  type TopicKey,
  type UserProfile,
  type UserRole,
} from '../types';
import { SAMPLE_LESSONS, SAMPLE_QUIZZES } from '../data/seedData';

function toDateOrNull(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return null;
}

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function clampGrade(grade: number): GradeLevel {
  if (grade === 6 || grade === 7 || grade === 8 || grade === 9) return grade;
  return 6;
}

export async function ensureUserProfile(firebaseUser: User): Promise<UserProfile> {
  const path = `users/${firebaseUser.uid}`;
  try {
    const ref = doc(db, 'users', firebaseUser.uid);
    const snap = await getDoc(ref);

    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: data.uid,
        displayName: data.displayName,
        email: data.email,
        role: data.role as UserRole,
        grade: clampGrade(Number(data.grade)),
        className: data.className ?? '',
        createdAt: toDateOrNull(data.createdAt),
        updatedAt: toDateOrNull(data.updatedAt),
      };
    }

    const isDefaultAdmin =
      firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() &&
      firebaseUser.emailVerified;

    const newProfile = {
      uid: firebaseUser.uid,
      displayName: clampString(firebaseUser.displayName || 'Học sinh Ngữ văn', 80) || 'Học sinh Ngữ văn',
      email: clampString(firebaseUser.email || '', 120),
      role: (isDefaultAdmin ? 'teacher' : 'student') as UserRole,
      grade: 6 as GradeLevel,
      className: isDefaultAdmin ? 'Giáo viên' : '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, newProfile);
    const createdSnap = await getDoc(ref);
    const createdData = createdSnap.data() ?? newProfile;
    return {
      uid: createdData.uid,
      displayName: createdData.displayName,
      email: createdData.email,
      role: createdData.role as UserRole,
      grade: clampGrade(Number(createdData.grade)),
      className: createdData.className ?? '',
      createdAt: toDateOrNull(createdData.createdAt),
      updatedAt: toDateOrNull(createdData.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: { displayName: string; grade: GradeLevel; className: string }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampString(updates.displayName, 80) || 'Học sinh Ngữ văn',
      grade: clampGrade(updates.grade),
      className: clampString(updates.className, 30),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserRoleByTeacher(uid: string, role: UserRole): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchLessons(isTeacher: boolean): Promise<Lesson[]> {
  const path = 'lessons';
  try {
    const q = isTeacher
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('isPublished', '==', true), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: data.title,
          grade: clampGrade(Number(data.grade)),
          topic: data.topic as TopicKey,
          authorName: data.authorName,
          readingMinutes: Number(data.readingMinutes) || 5,
          summary: data.summary,
          sections: Array.isArray(data.sections) ? data.sections : [],
          keyNotes: Array.isArray(data.keyNotes) ? data.keyNotes : [],
          isPublished: Boolean(data.isPublished),
          attachmentType:
            data.attachmentType === 'docx' || data.attachmentType === 'pptx'
              ? data.attachmentType
              : 'none',
          attachmentName: typeof data.attachmentName === 'string' ? data.attachmentName : '',
          createdBy: data.createdBy,
          createdAt: toDateOrNull(data.createdAt),
          updatedAt: toDateOrNull(data.updatedAt),
        } satisfies Lesson;
      })
      .sort((a, b) => a.grade - b.grade || a.title.localeCompare(b.title, 'vi'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchQuizzes(isTeacher: boolean): Promise<Quiz[]> {
  const path = 'quizzes';
  try {
    const q = isTeacher
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('isPublished', '==', true), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: data.title,
          grade: clampGrade(Number(data.grade)),
          topic: data.topic as TopicKey,
          lessonId: data.lessonId ?? '',
          durationMinutes: Number(data.durationMinutes) || 10,
          questionCount: Number(data.questionCount) || 0,
          questions: Array.isArray(data.questions) ? data.questions : [],
          isPublished: Boolean(data.isPublished),
          createdBy: data.createdBy,
          createdAt: toDateOrNull(data.createdAt),
          updatedAt: toDateOrNull(data.updatedAt),
        } satisfies Quiz;
      })
      .sort((a, b) => a.grade - b.grade || a.title.localeCompare(b.title, 'vi'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchLessonProgress(uid: string): Promise<LessonProgress[]> {
  const path = 'lessonProgress';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: data.userId,
        lessonId: data.lessonId,
        grade: clampGrade(Number(data.grade)),
        completed: Boolean(data.completed),
        completedAt: toDateOrNull(data.completedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchQuizAttempts(uid: string): Promise<QuizAttempt[]> {
  const path = 'quizAttempts';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(150));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: data.userId,
          studentName: data.studentName,
          studentGrade: clampGrade(Number(data.studentGrade)),
          quizId: data.quizId,
          quizTitle: data.quizTitle,
          quizGrade: clampGrade(Number(data.quizGrade)),
          quizTopic: data.quizTopic as TopicKey,
          score: Number(data.score),
          correctCount: Number(data.correctCount),
          totalQuestions: Number(data.totalQuestions),
          durationSeconds: Number(data.durationSeconds),
          answers: Array.isArray(data.answers) ? data.answers : [],
          submittedAt: toDateOrNull(data.submittedAt),
        } satisfies QuizAttempt;
      })
      .sort((a, b) => (b.submittedAt?.getTime() ?? 0) - (a.submittedAt?.getTime() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleLessonCompleted(
  uid: string,
  lesson: Lesson,
  completed: boolean
): Promise<void> {
  const progressId = `${uid}_${lesson.id}`.slice(0, 128);
  const path = `lessonProgress/${progressId}`;
  try {
    const ref = doc(db, 'lessonProgress', progressId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        completed,
        completedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        lessonId: lesson.id,
        grade: lesson.grade,
        completed,
        completedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitQuizAttempt(params: {
  user: UserProfile;
  quiz: Quiz;
  answers: number[];
  durationSeconds: number;
}): Promise<QuizAttempt> {
  const { user, quiz, answers, durationSeconds } = params;
  const totalQuestions = quiz.questions.length;
  let correctCount = 0;
  const normalizedAnswers = quiz.questions.map((q, idx) => {
    const chosen = typeof answers[idx] === 'number' ? answers[idx] : -1;
    if (chosen === q.correctIndex) {
      correctCount += 1;
    }
    return chosen >= 0 && chosen <= 3 ? chosen : -1;
  });

  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) / 10 : 0;
  const safeDuration = Math.max(0, Math.min(7200, Math.round(durationSeconds)));

  const path = 'quizAttempts';
  try {
    const payload = {
      userId: user.uid,
      studentName: clampString(user.displayName, 80) || 'Học sinh',
      studentGrade: user.grade,
      quizId: quiz.id,
      quizTitle: clampString(quiz.title, 160),
      quizGrade: quiz.grade,
      quizTopic: quiz.topic,
      score,
      correctCount,
      totalQuestions,
      durationSeconds: safeDuration,
      answers: normalizedAnswers,
      submittedAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, path), payload);
    return {
      id: docRef.id,
      ...payload,
      submittedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveLesson(
  teacherUid: string,
  lessonData: Omit<Lesson, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const cleanSections = lessonData.sections
    .slice(0, 60)
    .map((s) => ({
      heading: clampString(s.heading, 160),
      body: clampString(s.body, 8000) || 'Nội dung đang cập nhật.',
      isVerse: Boolean(s.isVerse),
    }));

  const cleanNotes = lessonData.keyNotes
    .map((n) => clampString(n, 400))
    .filter((n) => n.length > 0)
    .slice(0, 15);

  const sanitized = {
    title: clampString(lessonData.title, 160),
    grade: clampGrade(lessonData.grade),
    topic: lessonData.topic,
    authorName: clampString(lessonData.authorName, 100) || 'Sách giáo khoa Ngữ văn',
    readingMinutes: Math.max(1, Math.min(120, Math.round(lessonData.readingMinutes))),
    summary: clampString(lessonData.summary, 500),
    sections: cleanSections.length > 0 ? cleanSections : [{ heading: 'Nội dung', body: 'Đang cập nhật.', isVerse: false }],
    keyNotes: cleanNotes.length > 0 ? cleanNotes : ['Ghi nhớ kiến thức trọng tâm của bài học.'],
    isPublished: Boolean(lessonData.isPublished),
    attachmentType:
      lessonData.attachmentType === 'docx' || lessonData.attachmentType === 'pptx'
        ? lessonData.attachmentType
        : 'none',
    attachmentName: clampString(lessonData.attachmentName || '', 160),
  };

  if (existingId) {
    const path = `lessons/${existingId}`;
    try {
      await updateDoc(doc(db, 'lessons', existingId), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
      return existingId;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const path = 'lessons';
    try {
      const ref = await addDoc(collection(db, path), {
        ...sanitized,
        createdBy: teacherUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return ref.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteLesson(lessonId: string): Promise<void> {
  const path = `lessons/${lessonId}`;
  try {
    await deleteDoc(doc(db, 'lessons', lessonId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveQuiz(
  teacherUid: string,
  quizData: Omit<Quiz, 'id' | 'questionCount' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const cleanQuestions = quizData.questions.slice(0, 50).map((q, idx) => ({
    id: clampString(q.id || `q_${idx + 1}`, 128).replace(/[^a-zA-Z0-9_-]/g, '_') || `q_${idx + 1}`,
    prompt: clampString(q.prompt, 600),
    quote: clampString(q.quote || '', 1200),
    options: [
      clampString(q.options[0] || 'Phương án A', 300),
      clampString(q.options[1] || 'Phương án B', 300),
      clampString(q.options[2] || 'Phương án C', 300),
      clampString(q.options[3] || 'Phương án D', 300),
    ] as [string, string, string, string],
    correctIndex: ([0, 1, 2, 3].includes(q.correctIndex) ? q.correctIndex : 0) as 0 | 1 | 2 | 3,
    explanation: clampString(q.explanation || 'Xem lại nội dung bài giảng liên quan.', 1000),
  }));

  const sanitized = {
    title: clampString(quizData.title, 160),
    grade: clampGrade(quizData.grade),
    topic: quizData.topic,
    lessonId: clampString(quizData.lessonId || '', 128),
    durationMinutes: Math.max(1, Math.min(120, Math.round(quizData.durationMinutes))),
    questionCount: cleanQuestions.length,
    questions: cleanQuestions,
    isPublished: Boolean(quizData.isPublished),
  };

  if (existingId) {
    const path = `quizzes/${existingId}`;
    try {
      await updateDoc(doc(db, 'quizzes', existingId), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
      return existingId;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const path = 'quizzes';
    try {
      const ref = await addDoc(collection(db, path), {
        ...sanitized,
        createdBy: teacherUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return ref.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteQuiz(quizId: string): Promise<void> {
  const path = `quizzes/${quizId}`;
  try {
    await deleteDoc(doc(db, 'quizzes', quizId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllUsersForTeacher(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          uid: data.uid,
          displayName: data.displayName,
          email: data.email,
          role: data.role as UserRole,
          grade: clampGrade(Number(data.grade)),
          className: data.className ?? '',
          createdAt: toDateOrNull(data.createdAt),
          updatedAt: toDateOrNull(data.updatedAt),
        } satisfies UserProfile;
      })
      .sort((a, b) => a.grade - b.grade || a.displayName.localeCompare(b.displayName, 'vi'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllProgressForTeacher(): Promise<LessonProgress[]> {
  const path = 'lessonProgress';
  try {
    const q = query(collection(db, path), limit(300));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: data.userId,
        lessonId: data.lessonId,
        grade: clampGrade(Number(data.grade)),
        completed: Boolean(data.completed),
        completedAt: toDateOrNull(data.completedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAttemptsForTeacher(): Promise<QuizAttempt[]> {
  const path = 'quizAttempts';
  try {
    const q = query(collection(db, path), limit(300));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: data.userId,
          studentName: data.studentName,
          studentGrade: clampGrade(Number(data.studentGrade)),
          quizId: data.quizId,
          quizTitle: data.quizTitle,
          quizGrade: clampGrade(Number(data.quizGrade)),
          quizTopic: data.quizTopic as TopicKey,
          score: Number(data.score),
          correctCount: Number(data.correctCount),
          totalQuestions: Number(data.totalQuestions),
          durationSeconds: Number(data.durationSeconds),
          answers: Array.isArray(data.answers) ? data.answers : [],
          submittedAt: toDateOrNull(data.submittedAt),
        } satisfies QuizAttempt;
      })
      .sort((a, b) => (b.submittedAt?.getTime() ?? 0) - (a.submittedAt?.getTime() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function seedSampleCurriculum(teacherUid: string): Promise<void> {
  const path = 'lessons/seed';
  try {
    const batch = writeBatch(db);
    for (const lesson of SAMPLE_LESSONS) {
      const ref = doc(db, 'lessons', lesson.id);
      const existingSnap = await getDoc(ref);
      const baseFields = {
        title: lesson.title,
        grade: lesson.grade,
        topic: lesson.topic,
        authorName: lesson.authorName,
        readingMinutes: lesson.readingMinutes,
        summary: lesson.summary,
        sections: lesson.sections,
        keyNotes: lesson.keyNotes,
        isPublished: true,
        attachmentType: 'none',
        attachmentName: '',
        updatedAt: serverTimestamp(),
      };
      if (existingSnap.exists()) {
        batch.update(ref, baseFields);
      } else {
        batch.set(ref, {
          ...baseFields,
          createdBy: teacherUid,
          createdAt: serverTimestamp(),
        });
      }
    }
    for (const quiz of SAMPLE_QUIZZES) {
      const ref = doc(db, 'quizzes', quiz.id);
      const existingSnap = await getDoc(ref);
      const baseFields = {
        title: quiz.title,
        grade: quiz.grade,
        topic: quiz.topic,
        lessonId: quiz.lessonId,
        durationMinutes: quiz.durationMinutes,
        questionCount: quiz.questions.length,
        questions: quiz.questions,
        isPublished: true,
        updatedAt: serverTimestamp(),
      };
      if (existingSnap.exists()) {
        batch.update(ref, baseFields);
      } else {
        batch.set(ref, {
          ...baseFields,
          createdBy: teacherUid,
          createdAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
