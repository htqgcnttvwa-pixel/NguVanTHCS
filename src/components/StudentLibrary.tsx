import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  GRADE_LEVELS,
  TOPIC_LABELS,
  type GradeLevel,
  type Lesson,
  type LessonProgress,
  type Quiz,
  type QuizAttempt,
  type TopicKey,
  type UserProfile,
} from '../types';

interface StudentLibraryProps {
  profile: UserProfile;
  lessons: Lesson[];
  quizzes: Quiz[];
  progressList: LessonProgress[];
  attempts: QuizAttempt[];
  initialTab?: 'all' | 'quizzes';
  onOpenLesson: (lesson: Lesson) => void;
  onStartQuiz: (quiz: Quiz) => void;
  onSeedSamples?: () => Promise<void>;
  isSeeding?: boolean;
}

export function StudentLibrary({
  profile,
  lessons,
  quizzes,
  progressList,
  attempts,
  initialTab = 'all',
  onOpenLesson,
  onStartQuiz,
  onSeedSamples,
  isSeeding = false,
}: StudentLibraryProps) {
  const [selectedGrade, setSelectedGrade] = useState<'all' | GradeLevel>(profile.grade);
  const [selectedTopic, setSelectedTopic] = useState<'all' | TopicKey>('all');

  const completedLessonIds = useMemo(
    () => new Set(progressList.filter((p) => p.completed).map((p) => p.lessonId)),
    [progressList]
  );

  const bestScoreByQuiz = useMemo(() => {
    const map = new Map<string, number>();
    for (const att of attempts) {
      const prev = map.get(att.quizId);
      if (prev === undefined || att.score > prev) {
        map.set(att.quizId, att.score);
      }
    }
    return map;
  }, [attempts]);

  const filteredLessons = useMemo(
    () =>
      lessons.filter((l) => {
        if (selectedGrade !== 'all' && l.grade !== selectedGrade) return false;
        if (selectedTopic !== 'all' && l.topic !== selectedTopic) return false;
        return true;
      }),
    [lessons, selectedGrade, selectedTopic]
  );

  const filteredQuizzes = useMemo(
    () =>
      quizzes.filter((q) => {
        if (selectedGrade !== 'all' && q.grade !== selectedGrade) return false;
        if (selectedTopic !== 'all' && q.topic !== selectedTopic) return false;
        return true;
      }),
    [quizzes, selectedGrade, selectedTopic]
  );

  const avgScore = useMemo(() => {
    if (attempts.length === 0) return null;
    const sum = attempts.reduce((acc, a) => acc + a.score, 0);
    return (sum / attempts.length).toFixed(1);
  }, [attempts]);

  const totalPublishedLessons = lessons.length;
  const completedCount = lessons.filter((l) => completedLessonIds.has(l.id)).length;
  const completionPct =
    totalPublishedLessons > 0 ? Math.round((completedCount / totalPublishedLessons) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Greeting + 4-column KPI strip */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#0284C7] dark:text-[#7DD3FC]">
              Xin chào, {profile.displayName} · Lớp {profile.grade}
              {profile.className ? ` (${profile.className})` : ''}
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
              {initialTab === 'quizzes' ? 'Kho bài tập trắc nghiệm Ngữ văn' : 'Không gian học tập Ngữ văn'}
            </h1>
          </div>

          {profile.role === 'teacher' && lessons.length === 0 && onSeedSamples && (
            <button
              type="button"
              onClick={onSeedSamples}
              disabled={isSeeding}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isSeeding ? 'Đang tạo học liệu mẫu...' : 'Khởi tạo học liệu mẫu (Lớp 6–9)'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
            <p className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Bài giảng đã học</p>
            <p className="mt-1.5 text-2xl font-bold font-numeric">
              {completedCount}/{totalPublishedLessons}
            </p>
          </div>
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
            <p className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Lần làm trắc nghiệm</p>
            <p className="mt-1.5 text-2xl font-bold font-numeric">{attempts.length}</p>
          </div>
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
            <p className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Điểm trung bình</p>
            <p className="mt-1.5 text-2xl font-bold font-numeric text-[#0284C7] dark:text-[#7DD3FC]">
              {avgScore !== null ? `${avgScore}/10` : 'Chưa có'}
            </p>
          </div>
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
            <p className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Tiến độ bài giảng</p>
            <p className="mt-1.5 text-2xl font-bold font-numeric text-[#EA580C] dark:text-[#FDBA74]">
              {completionPct}%
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#DCE7F3] dark:border-[#22344B]">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EBF3FC] dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedGrade('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedGrade === 'all'
                ? 'bg-white dark:bg-[#0284C7] text-[#0369A1] dark:text-white shadow-xs'
                : 'text-[#475B73] dark:text-[#9BB0C9] hover:text-[#172536] dark:hover:text-white'
            }`}
          >
            Tất cả khối
          </button>
          {GRADE_LEVELS.map((g) => (
            <button
              key={g.value}
              type="button"
              onClick={() => setSelectedGrade(g.value)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedGrade === g.value
                  ? 'bg-white dark:bg-[#0284C7] text-[#0369A1] dark:text-white shadow-xs'
                  : 'text-[#475B73] dark:text-[#9BB0C9] hover:text-[#172536] dark:hover:text-white'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EBF3FC] dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedTopic('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedTopic === 'all'
                ? 'bg-white dark:bg-[#EA580C] text-[#C2410C] dark:text-white shadow-xs'
                : 'text-[#475B73] dark:text-[#9BB0C9] hover:text-[#172536] dark:hover:text-white'
            }`}
          >
            Mọi chuyên đề
          </button>
          {(Object.keys(TOPIC_LABELS) as TopicKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedTopic(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedTopic === key
                  ? 'bg-white dark:bg-[#EA580C] text-[#C2410C] dark:text-white shadow-xs'
                  : 'text-[#475B73] dark:text-[#9BB0C9] hover:text-[#172536] dark:hover:text-white'
              }`}
            >
              {TOPIC_LABELS[key]}
            </button>
          ))}
        </div>
      </section>

      {/* Lessons section (hidden if user clicked specifically 'quizzes' tab, or shown first in 'all') */}
      {initialTab === 'all' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Bài giảng Ngữ văn</h2>
            <span className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9] tabular-nums">
              {filteredLessons.length} bài giảng
            </span>
          </div>

          {filteredLessons.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] text-center space-y-3">
              <BookOpen className="w-8 h-8 mx-auto text-[#60A5FA]" />
              <p className="font-semibold">Chưa có bài giảng phù hợp với bộ lọc này</p>
              <p className="text-sm text-[#5B7088] dark:text-[#9BB0C9]">
                Hãy thử chọn "Tất cả khối" hoặc chờ giáo viên xuất bản thêm bài học mới.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredLessons.map((lesson) => {
                const isDone = completedLessonIds.has(lesson.id);
                return (
                  <article
                    key={lesson.id}
                    className="p-6 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] flex flex-col justify-between gap-5 hover:border-[#60A5FA] dark:hover:border-[#38BDF8] transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-3 text-xs text-[#5B7088] dark:text-[#9BB0C9]">
                        <span>
                          Lớp {lesson.grade} · {TOPIC_LABELS[lesson.topic]} · {lesson.readingMinutes} phút đọc
                          {lesson.attachmentType === 'pptx'
                            ? ` · PowerPoint (${lesson.sections.length} slide)`
                            : lesson.attachmentType === 'docx'
                              ? ' · Word (.docx)'
                              : ''}
                        </span>
                        {isDone && (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#059669] dark:text-[#34D399] whitespace-nowrap shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Đã học xong</span>
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold leading-snug">{lesson.title}</h3>
                      <p className="text-xs font-medium text-[#0284C7] dark:text-[#7DD3FC]">
                        Tác giả / Nguồn: {lesson.authorName}
                      </p>
                      <p className="text-sm text-[#475B73] dark:text-[#9BB0C9] leading-relaxed line-clamp-2">
                        {lesson.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-[#EBF2FA] dark:border-[#22344B]">
                      <span className="text-xs text-[#5B7088] dark:text-[#9BB0C9]">
                        {lesson.keyNotes.length} ghi chú trọng tâm
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenLesson(lesson)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>
                          {lesson.attachmentType === 'pptx'
                            ? isDone
                              ? 'Xem lại slide'
                              : 'Xem slide trực tuyến'
                            : isDone
                              ? 'Đọc lại bài'
                              : 'Vào học ngay'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Quizzes section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Bài tập trắc nghiệm tương tác</h2>
          <span className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9] tabular-nums">
            {filteredQuizzes.length} đề luyện tập
          </span>
        </div>

        {filteredQuizzes.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] text-center space-y-3">
            <ClipboardCheck className="w-8 h-8 mx-auto text-[#FB923C]" />
            <p className="font-semibold">Chưa có bài trắc nghiệm cho bộ lọc hiện tại</p>
            <p className="text-sm text-[#5B7088] dark:text-[#9BB0C9]">
              Hãy chuyển sang khối lớp khác hoặc quay lại sau khi giáo viên đăng đề mới.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredQuizzes.map((quiz) => {
              const bestScore = bestScoreByQuiz.get(quiz.id);
              return (
                <article
                  key={quiz.id}
                  className="p-6 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] flex flex-col justify-between gap-5 hover:border-[#FB923C] dark:hover:border-[#FDBA74] transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3 text-xs text-[#5B7088] dark:text-[#9BB0C9]">
                      <span>
                        Lớp {quiz.grade} · {TOPIC_LABELS[quiz.topic]}
                      </span>
                      {bestScore !== undefined && (
                        <span className="font-semibold font-numeric text-[#C2410C] dark:text-[#FDBA74] whitespace-nowrap shrink-0">
                          Điểm cao nhất: {bestScore.toFixed(1)}/10
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold leading-snug">{quiz.title}</h3>
                    <div className="flex items-center gap-4 text-xs text-[#475B73] dark:text-[#9BB0C9]">
                      <span className="inline-flex items-center gap-1.5">
                        <ClipboardCheck className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FDBA74]" />
                        <span className="tabular-nums">{quiz.questionCount} câu hỏi</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#7DD3FC]" />
                        <span className="tabular-nums">{quiz.durationMinutes} phút làm bài</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[#EBF2FA] dark:border-[#22344B]">
                    <span className="text-xs text-[#5B7088] dark:text-[#9BB0C9]">
                      Chấm điểm tự động · Có giải thích
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartQuiz(quiz)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{bestScore !== undefined ? 'Làm lại đề' : 'Bắt đầu làm bài'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
