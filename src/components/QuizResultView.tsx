import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Lightbulb,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { TOPIC_LABELS, type Lesson, type Quiz, type QuizAttempt } from '../types';

interface QuizResultViewProps {
  attempt: QuizAttempt;
  quiz?: Quiz;
  linkedLesson?: Lesson;
  onRetryQuiz?: (quiz: Quiz) => void;
  onOpenLesson?: (lesson: Lesson) => void;
  onViewProgress: () => void;
  onBack: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m} phút ${s} giây`;
}

function getEncouragement(score: number): string {
  if (score >= 9) return 'Xuất sắc! Bạn nắm rất chắc kiến thức và cảm thụ văn học sâu sắc.';
  if (score >= 7.5) return 'Kết quả rất tốt! Hãy xem lại các câu chưa đúng để đạt điểm tuyệt đối.';
  if (score >= 5) return 'Bạn đã đạt yêu cầu. Đọc kỹ phần giải thích bên dưới để củng cố kiến thức nhé.';
  return 'Đừng nản lòng! Hãy đọc lại bài giảng và phần giải thích chi tiết rồi thử làm lại nhé.';
}

export function QuizResultView({
  attempt,
  quiz,
  linkedLesson,
  onRetryQuiz,
  onOpenLesson,
  onViewProgress,
  onBack,
}: QuizResultViewProps) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0284C7] dark:text-[#7DD3FC] hover:underline underline-offset-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại</span>
        </button>

        <button
          type="button"
          onClick={onViewProgress}
          className="text-sm font-semibold text-[#C2410C] dark:text-[#FDBA74] hover:underline underline-offset-4 cursor-pointer"
        >
          Xem thống kê tiến độ
        </button>
      </div>

      {/* Score Summary Card */}
      <section className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#0284C7] dark:text-[#7DD3FC]">
            Kết quả bài làm · Lớp {attempt.quizGrade} · {TOPIC_LABELS[attempt.quizTopic]}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{attempt.quizTitle}</h1>
          <p className="text-sm sm:text-base text-[#475B73] dark:text-[#9BB0C9]">
            {getEncouragement(attempt.score)}
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-2 text-xs sm:text-sm text-[#364A61] dark:text-[#CBD9EA]">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399]" />
              <span>
                Đúng {attempt.correctCount}/{attempt.totalQuestions} câu
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="w-4 h-4 text-[#0284C7] dark:text-[#7DD3FC]" />
              <span>Thời gian làm: {formatDuration(attempt.durationSeconds)}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-4 shrink-0">
          <div className="px-7 py-5 rounded-2xl bg-[#FFF7F0] dark:bg-[#241B14] border border-[#FED7AA] dark:border-[#4A3222] text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#C2410C] dark:text-[#FDBA74]">
              <Award className="w-4 h-4" />
              <span>Điểm số tự động</span>
            </div>
            <p className="mt-1 text-4xl font-extrabold font-numeric text-[#EA580C] dark:text-[#FDBA74]">
              {attempt.score.toFixed(1)}
              <span className="text-lg font-semibold text-[#9A3412]/70 dark:text-[#FDBA74]/70">/10</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {linkedLesson && onOpenLesson && (
              <button
                type="button"
                onClick={() => onOpenLesson(linkedLesson)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] text-xs font-semibold hover:border-[#60A5FA] transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#0284C7]" />
                <span>Ôn lại bài giảng</span>
              </button>
            )}
            {quiz && onRetryQuiz && (
              <button
                type="button"
                onClick={() => onRetryQuiz(quiz)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Làm lại đề</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Detailed Question-by-Question Review */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Giải thích đáp án chi tiết từng câu</h2>

        {!quiz ? (
          <div className="p-6 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] text-sm text-[#5B7088] dark:text-[#9BB0C9]">
            Đề trắc nghiệm gốc hiện không còn khả dụng để hiển thị chi tiết từng câu hỏi.
          </div>
        ) : (
          <div className="space-y-5">
            {quiz.questions.map((q, qIdx) => {
              const chosenIndex = attempt.answers[qIdx] ?? -1;
              const isCorrect = chosenIndex === q.correctIndex;

              return (
                <article
                  key={q.id || qIdx}
                  className="p-6 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold tabular-nums text-[#0284C7] dark:text-[#7DD3FC]">
                      Câu {qIdx + 1}
                    </span>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] dark:text-[#34D399]">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Trả lời đúng</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] dark:text-[#FCA5A5]">
                        <XCircle className="w-4 h-4" />
                        <span>{chosenIndex === -1 ? 'Chưa chọn đáp án' : 'Chưa chính xác'}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-base sm:text-lg font-bold leading-snug">{q.prompt}</h3>

                  {q.quote && (
                    <div className="p-4 rounded-xl bg-[#F2F8FF] dark:bg-[#17273C] border border-[#DCE7F3] dark:border-[#243952]">
                      <p className="font-literature italic whitespace-pre-line text-sm sm:text-base text-[#1E334B] dark:text-[#E6F0FA]">
                        {q.quote}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const isTarget = optIdx === q.correctIndex;
                      const isStudentChoice = optIdx === chosenIndex;

                      let boxStyle =
                        'bg-[#F8FBFF] dark:bg-[#0D1827] border-[#DCE7F3] dark:border-[#23354D] text-[#364A61] dark:text-[#CBD9EA]';
                      if (isTarget) {
                        boxStyle =
                          'bg-[#ECFDF5] dark:bg-[#112E24] border-[#34D399] text-[#065F46] dark:text-[#A7F3D0]';
                      } else if (isStudentChoice && !isTarget) {
                        boxStyle =
                          'bg-[#FEF2F2] dark:bg-[#35181B] border-[#F87171] text-[#991B1B] dark:text-[#FECACA]';
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`p-3.5 rounded-xl border text-sm flex items-start justify-between gap-3 ${boxStyle}`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="font-bold shrink-0">{OPTION_LETTERS[optIdx]}.</span>
                            <span>{opt}</span>
                          </div>
                          <span className="text-[11px] font-semibold whitespace-nowrap shrink-0">
                            {isTarget
                              ? isStudentChoice
                                ? 'Đúng · Bạn chọn'
                                : 'Đáp án đúng'
                              : isStudentChoice
                                ? 'Bạn chọn'
                                : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded-xl bg-[#FFF7F0] dark:bg-[#241B14] border border-[#FED7AA] dark:border-[#4A3222] flex items-start gap-3">
                    <Lightbulb className="w-5 h-5 text-[#EA580C] dark:text-[#FDBA74] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#C2410C] dark:text-[#FDBA74]">
                        Giải thích đáp án
                      </p>
                      <p className="text-sm leading-relaxed text-[#3F2E21] dark:text-[#F3E2D4]">
                        {q.explanation}
                      </p>
                    </div>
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
