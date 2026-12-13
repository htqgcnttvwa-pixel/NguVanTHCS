import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { Moon, Settings, ShieldCheck, Sun, User as UserIcon } from 'lucide-react';
import { auth, googleProvider } from './firebase';
import {
  deleteLesson,
  deleteQuiz,
  ensureUserProfile,
  fetchLessonProgress,
  fetchLessons,
  fetchQuizAttempts,
  fetchQuizzes,
  saveLesson,
  saveQuiz,
  seedSampleCurriculum,
  submitQuizAttempt,
  toggleLessonCompleted,
  updateUserProfile,
} from './services/firestoreService';
import {
  type AppView,
  type GradeLevel,
  type Lesson,
  type LessonProgress,
  type Quiz,
  type QuizAttempt,
  type UserProfile,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingScreen } from './components/LandingScreen';
import { OnboardingModal } from './components/OnboardingModal';
import { StudentLibrary } from './components/StudentLibrary';
import { LessonReader } from './components/LessonReader';
import { QuizArena } from './components/QuizArena';
import { QuizResultView } from './components/QuizResultView';
import { ProgressAnalytics } from './components/ProgressAnalytics';
import { TeacherDashboard } from './components/TeacherDashboard';

function AppContent() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vanviet_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isFirstSetup, setIsFirstSetup] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [view, setView] = useState<AppView>('library');
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [progressList, setProgressList] = useState<LessonProgress[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<QuizAttempt | null>(null);
  const [resultOriginView, setResultOriginView] = useState<AppView>('library');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('vanviet_theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage failures
    }
  }, [isDark]);

  const loadWorkspaceData = useCallback(async (userProfile: UserProfile) => {
    setLoadingData(true);
    try {
      const isTeacher = userProfile.role === 'teacher';
      const [loadedLessons, loadedQuizzes, loadedProgress, loadedAttempts] = await Promise.all([
        fetchLessons(isTeacher),
        fetchQuizzes(isTeacher),
        fetchLessonProgress(userProfile.uid),
        fetchQuizAttempts(userProfile.uid),
      ]);
      setLessons(loadedLessons);
      setQuizzes(loadedQuizzes);
      setProgressList(loadedProgress);
      setAttempts(loadedAttempts);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setProfile(null);
        setLessons([]);
        setQuizzes([]);
        setProgressList([]);
        setAttempts([]);
        setView('library');
        setAuthReady(true);
        return;
      }

      try {
        const userProf = await ensureUserProfile(firebaseUser);
        setProfile(userProf);
        if (userProf.role === 'student' && !userProf.className) {
          // Prompt quick grade selection only if user hasn't updated yet
          const seenOnboarding = sessionStorage.getItem(`onboarded_${userProf.uid}`);
          if (!seenOnboarding) {
            setIsFirstSetup(true);
          }
        }
        if (userProf.role === 'teacher') {
          setView('teacher');
        } else {
          setView('library');
        }
        await loadWorkspaceData(userProf);
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : 'Không thể tải thông tin tài khoản.'
        );
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, [loadWorkspaceData]);

  async function handleSignIn() {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Bạn đã đóng cửa sổ đăng nhập. Vui lòng thử lại để tiếp tục.');
      } else if (msg.includes('popup-blocked')) {
        setAuthError('Trình duyệt đang chặn cửa sổ đăng nhập Google. Vui lòng cho phép pop-up cho trang này.');
      } else {
        setAuthError('Không thể đăng nhập lúc này. Vui lòng thử lại.');
      }
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSignOut() {
    await signOut(auth);
  }

  async function handleSaveProfile(updates: {
    displayName: string;
    grade: GradeLevel;
    className: string;
  }) {
    if (!profile) return;
    await updateUserProfile(profile.uid, updates);
    const updated: UserProfile = {
      ...profile,
      displayName: updates.displayName,
      grade: updates.grade,
      className: updates.className,
    };
    setProfile(updated);
    sessionStorage.setItem(`onboarded_${profile.uid}`, '1');
    setIsFirstSetup(false);
    setProfileModalOpen(false);
  }

  async function handleSeedSamples() {
    if (!profile || profile.role !== 'teacher') return;
    setIsSeeding(true);
    try {
      await seedSampleCurriculum(profile.uid);
      await loadWorkspaceData(profile);
    } finally {
      setIsSeeding(false);
    }
  }

  async function handleToggleLessonComplete(lesson: Lesson, completed: boolean) {
    if (!profile) return;
    await toggleLessonCompleted(profile.uid, lesson, completed);
    setProgressList((prev) => {
      const id = `${profile.uid}_${lesson.id}`;
      const exists = prev.some((p) => p.id === id || p.lessonId === lesson.id);
      if (exists) {
        return prev.map((p) =>
          p.lessonId === lesson.id ? { ...p, completed, completedAt: new Date() } : p
        );
      }
      return [
        ...prev,
        {
          id,
          userId: profile.uid,
          lessonId: lesson.id,
          grade: lesson.grade,
          completed,
          completedAt: new Date(),
        },
      ];
    });
  }

  async function handleSubmitQuiz(answers: number[], durationSeconds: number) {
    if (!profile || !activeQuiz) return;
    const newAttempt = await submitQuizAttempt({
      user: profile,
      quiz: activeQuiz,
      answers,
      durationSeconds,
    });
    setAttempts((prev) => [newAttempt, ...prev]);
    setActiveAttempt(newAttempt);
    setResultOriginView('quizzes');
    setView('quiz-result');
  }

  const publishedLessons = useMemo(
    () => lessons.filter((l) => l.isPublished),
    [lessons]
  );

  const publishedQuizzes = useMemo(
    () => quizzes.filter((q) => q.isPublished),
    [quizzes]
  );

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6FAFE] dark:bg-[#0B1420] text-[#172536] dark:text-[#EDF4FC]">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#0284C7] border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-[#475B73] dark:text-[#9BB0C9]">
            Đang tải không gian học Ngữ văn...
          </p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <LandingScreen
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onSignIn={() => void handleSignIn()}
        isSigningIn={isSigningIn}
        authError={authError}
      />
    );
  }

  const completedLessonIds = new Set(
    progressList.filter((p) => p.completed).map((p) => p.lessonId)
  );

  const linkedQuizForActiveLesson = activeLesson
    ? publishedQuizzes.find((q) => q.lessonId === activeLesson.id)
    : undefined;

  const attemptQuiz = activeAttempt
    ? quizzes.find((q) => q.id === activeAttempt.quizId)
    : undefined;

  const attemptLinkedLesson = attemptQuiz?.lessonId
    ? lessons.find((l) => l.id === attemptQuiz.lessonId)
    : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAFE] dark:bg-[#0B1420] text-[#172536] dark:text-[#EDF4FC] transition-colors">
      {/* Top Bar Contract: 3 zones */}
      <header className="w-full border-b border-[#DCE7F3] dark:border-[#22344B] bg-white/95 dark:bg-[#101C2B]/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setView('library')}
            className="text-xs sm:text-sm lg:text-base font-extrabold tracking-tight text-[#0369A1] dark:text-[#7DD3FC] whitespace-nowrap shrink-0 truncate max-w-[190px] sm:max-w-[280px] lg:max-w-none cursor-pointer"
          >
            HỆ THỐNG HỖ TRỢ HỌC TẬP NGỮ VĂN THCS
          </button>

          <nav className="flex items-center gap-5 sm:gap-7 text-sm font-medium text-[#475B73] dark:text-[#9BB0C9] overflow-x-auto">
            <button
              type="button"
              onClick={() => setView('library')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                view === 'library' || view === 'reader'
                  ? 'text-[#0284C7] dark:text-[#7DD3FC] font-semibold underline underline-offset-4'
                  : 'hover:text-[#0284C7] dark:hover:text-[#7DD3FC]'
              }`}
            >
              Bài giảng
            </button>
            <button
              type="button"
              onClick={() => setView('quizzes')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                view === 'quizzes' || view === 'quiz-arena'
                  ? 'text-[#0284C7] dark:text-[#7DD3FC] font-semibold underline underline-offset-4'
                  : 'hover:text-[#0284C7] dark:hover:text-[#7DD3FC]'
              }`}
            >
              Trắc nghiệm
            </button>
            <button
              type="button"
              onClick={() => setView('progress')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                view === 'progress'
                  ? 'text-[#0284C7] dark:text-[#7DD3FC] font-semibold underline underline-offset-4'
                  : 'hover:text-[#0284C7] dark:hover:text-[#7DD3FC]'
              }`}
            >
              Tiến độ
            </button>
            {profile.role === 'teacher' && (
              <button
                type="button"
                onClick={() => setView('teacher')}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  view === 'teacher'
                    ? 'text-[#EA580C] dark:text-[#FDBA74] font-semibold underline underline-offset-4'
                    : 'hover:text-[#EA580C] dark:hover:text-[#FDBA74]'
                }`}
              >
                Quản trị GV
              </button>
            )}
          </nav>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="px-4 py-2 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] hover:border-[#60A5FA] text-xs font-semibold text-[#31455C] dark:text-[#CBD9EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 sm:py-8 space-y-6">
        {/* Workspace Toolbar (hidden during active quiz timer for clean focus) */}
        {view !== 'quiz-arena' && (
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5EEF8] dark:border-[#1D2D42]">
            <div className="flex items-center gap-2.5 text-xs text-[#475B73] dark:text-[#9BB0C9]">
              {profile.role === 'teacher' ? (
                <ShieldCheck className="w-4 h-4 text-[#EA580C] dark:text-[#FDBA74] shrink-0" />
              ) : (
                <UserIcon className="w-4 h-4 text-[#0284C7] dark:text-[#7DD3FC] shrink-0" />
              )}
              <span>
                {profile.role === 'teacher' ? 'Giáo viên quản trị' : `Học sinh · Lớp ${profile.grade}`}
                {profile.className ? ` · ${profile.className}` : ''}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setProfileModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] text-xs font-semibold hover:border-[#60A5FA] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Settings className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#7DD3FC]" />
                <span>Đổi khối lớp / Hồ sơ</span>
              </button>

              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] text-xs font-semibold hover:border-[#FB923C] transition-colors cursor-pointer whitespace-nowrap"
              >
                {isDark ? (
                  <Sun className="w-3.5 h-3.5 text-[#FDBA74]" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[#0284C7]" />
                )}
                <span>{isDark ? 'Chế độ sáng' : 'Chế độ tối ban đêm'}</span>
              </button>
            </div>
          </div>
        )}

        {loadingData ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-7 h-7 mx-auto rounded-full border-2 border-[#0284C7] border-t-transparent animate-spin" />
            <p className="text-sm text-[#5B7088] dark:text-[#9BB0C9]">Đang đồng bộ dữ liệu học tập...</p>
          </div>
        ) : (
          <>
            {(view === 'library' || view === 'quizzes') && (
              <StudentLibrary
                profile={profile}
                lessons={publishedLessons}
                quizzes={publishedQuizzes}
                progressList={progressList}
                attempts={attempts}
                initialTab={view === 'quizzes' ? 'quizzes' : 'all'}
                onOpenLesson={(lesson) => {
                  setActiveLesson(lesson);
                  setView('reader');
                }}
                onStartQuiz={(quiz) => {
                  setActiveQuiz(quiz);
                  setView('quiz-arena');
                }}
                onSeedSamples={profile.role === 'teacher' ? handleSeedSamples : undefined}
                isSeeding={isSeeding}
              />
            )}

            {view === 'reader' && activeLesson && (
              <LessonReader
                lesson={activeLesson}
                isCompleted={completedLessonIds.has(activeLesson.id)}
                linkedQuiz={linkedQuizForActiveLesson}
                isDark={isDark}
                onToggleTheme={() => setIsDark((d) => !d)}
                onToggleComplete={(completed) =>
                  handleToggleLessonComplete(activeLesson, completed)
                }
                onStartQuiz={(quiz) => {
                  setActiveQuiz(quiz);
                  setView('quiz-arena');
                }}
                onBack={() => setView('library')}
              />
            )}

            {view === 'quiz-arena' && activeQuiz && (
              <QuizArena
                quiz={activeQuiz}
                onSubmit={handleSubmitQuiz}
                onExit={() => setView('quizzes')}
              />
            )}

            {view === 'quiz-result' && activeAttempt && (
              <QuizResultView
                attempt={activeAttempt}
                quiz={attemptQuiz}
                linkedLesson={attemptLinkedLesson}
                onRetryQuiz={
                  attemptQuiz
                    ? (q) => {
                        setActiveQuiz(q);
                        setView('quiz-arena');
                      }
                    : undefined
                }
                onOpenLesson={(l) => {
                  setActiveLesson(l);
                  setView('reader');
                }}
                onViewProgress={() => setView('progress')}
                onBack={() => setView(resultOriginView)}
              />
            )}

            {view === 'progress' && (
              <ProgressAnalytics
                profile={profile}
                lessons={publishedLessons}
                progressList={progressList}
                attempts={attempts}
                onReviewAttempt={(att) => {
                  setActiveAttempt(att);
                  setResultOriginView('progress');
                  setView('quiz-result');
                }}
              />
            )}

            {view === 'teacher' && profile.role === 'teacher' && (
              <TeacherDashboard
                currentUser={profile}
                lessons={lessons}
                quizzes={quizzes}
                onSaveLesson={async (data, existingId) => {
                  await saveLesson(profile.uid, data, existingId);
                  await loadWorkspaceData(profile);
                }}
                onDeleteLesson={async (id) => {
                  await deleteLesson(id);
                  await loadWorkspaceData(profile);
                }}
                onSaveQuiz={async (data, existingId) => {
                  await saveQuiz(profile.uid, data, existingId);
                  await loadWorkspaceData(profile);
                }}
                onDeleteQuiz={async (id) => {
                  await deleteQuiz(id);
                  await loadWorkspaceData(profile);
                }}
                onSeedSamples={handleSeedSamples}
                isSeeding={isSeeding}
              />
            )}
          </>
        )}
      </main>

      {(isFirstSetup || profileModalOpen) && (
        <OnboardingModal
          profile={profile}
          isFirstSetup={isFirstSetup}
          onSave={handleSaveProfile}
          onClose={() => setProfileModalOpen(false)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
