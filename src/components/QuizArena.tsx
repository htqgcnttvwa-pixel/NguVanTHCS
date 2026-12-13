import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Flag,
  Send,
} from 'lucide-react';
import { TOPIC_LABELS, type Quiz } from '../types';

interface QuizArenaProps {
  quiz: Quiz;
  onSubmit: (answers: number[], durationSeconds: number) => Promise<void>;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizArena({ quiz, onSubmit, onExit }: QuizArenaProps) {
  const totalSeconds = Math.max(60, quiz.durationMinutes * 60);
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>(() =>
    new Array(quiz.questions.length).fill(-1)
  );
  const [flagged, setFlagged] = useState<boolean[]>(() =>
    new Array(quiz.questions.length).fill(false)
  );
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const answersRef = useRef(answers);
  answersRef.current = answers;

  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;

  const hasSubmittedRef = useRef(false);

  const handleFinalizeSubmit = useCallback(async () => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;
    setSubmitting(true);
    setConfirmOpen(false);
    const elapsed = Math.max(1, totalSeconds - secondsLeftRef.current);
    try {
      await onSubmit(answersRef.current, elapsed);
    } catch (err) {
      hasSubmittedRef.current = false;
      setSubmitting(false);
      throw err;
    }
  }, [onSubmit, totalSeconds]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void handleFinalizeSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [handleFinalizeSubmit]);

  const currentQuestion = quiz.questions[currentIndex];
  const answeredCount = answers.filter((a) => a !== -1).length;
  const unansweredCount = quiz.questions.length - answeredCount;
  const isUrgent = secondsLeft <= 60;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  function selectOption(optionIdx: number) {
    if (submitting) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = optionIdx;
      return next;
    });
  }

  function toggleFlag() {
    setFlagged((prev) => {
      const next = [...prev];
      next[currentIndex] = !next[currentIndex];
      return next;
    });
  }

  return (
    <div className="space-y-6">
      {/* Quiz Header Bar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-medium text-[#0284C7] dark:text-[#7DD3FC]">
            Lớp {quiz.grade} · {TOPIC_LABELS[quiz.topic]} · Câu {currentIndex + 1}/{quiz.questions.length}
          </p>
          <h1 className="text-lg sm:text-xl font-bold truncate">{quiz.title}</h1>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold font-numeric ${
              isUrgent
                ? 'bg-[#FEF2F2] dark:bg-[#35181B] border-[#FCA5A5] dark:border-[#7F1D1D] text-[#B91C1C] dark:text-[#FCA5A5]'
                : 'bg-[#FFF7F0] dark:bg-[#241B14] border-[#FED7AA] dark:border-[#4A3222] text-[#C2410C] dark:text-[#FDBA74]'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span>{formattedTime}</span>
            {isUrgent && <span className="font-sans text-xs font-semibold">· Sắp hết giờ</span>}
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            disabled={submitting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Đang chấm bài...' : 'Nộp bài'}</span>
          </button>
        </div>
      </div>

      {/* Main Split: Question Card + Navigator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] space-y-6">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-bold text-[#0284C7] dark:text-[#7DD3FC] tabular-nums">
              Câu hỏi {currentIndex + 1} / {quiz.questions.length}
            </span>
            <button
              type="button"
              onClick={toggleFlag}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                flagged[currentIndex]
                  ? 'bg-[#FFF3E8] dark:bg-[#2A1D14] text-[#C2410C] dark:text-[#FDBA74] border border-[#FDBA74]'
                  : 'border border-[#DCE7F3] dark:border-[#283C57] text-[#5B7088] dark:text-[#9BB0C9] hover:border-[#FB923C]'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{flagged[currentIndex] ? 'Đã đánh dấu xem lại' : 'Đánh dấu xem lại'}</span>
            </button>
          </div>

          <h2 className="text-lg sm:text-xl font-bold leading-relaxed">
            {currentQuestion.prompt}
          </h2>

          {currentQuestion.quote && (
            <div className="p-5 rounded-xl bg-[#F2F8FF] dark:bg-[#17273C] border border-[#DCE7F3] dark:border-[#243952]">
              <p className="font-literature italic whitespace-pre-line text-base leading-relaxed text-[#1E334B] dark:text-[#E6F0FA]">
                {currentQuestion.quote}
              </p>
            </div>
          )}

          <div className="space-y-3 pt-1">
            {currentQuestion.options.map((opt, idx) => {
              const selected = answers[currentIndex] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectOption(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3.5 cursor-pointer min-h-[52px] ${
                    selected
                      ? 'bg-[#E6F3FF] dark:bg-[#173352] border-[#0284C7] dark:border-[#38BDF8] text-[#0C2D48] dark:text-white'
                      : 'bg-[#F8FBFF] dark:bg-[#0D1827] border-[#DCE7F3] dark:border-[#23354D] hover:border-[#60A5FA] text-[#172536] dark:text-[#DCE8F5]'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                      selected
                        ? 'bg-[#0284C7] text-white'
                        : 'bg-white dark:bg-[#132032] border border-[#CBD9EA] dark:border-[#2D435F] text-[#475B73] dark:text-[#9BB0C9]'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="flex-1 text-sm sm:text-base leading-relaxed">{opt}</span>
                  {selected && (
                    <Check className="w-5 h-5 text-[#0284C7] dark:text-[#7DD3FC] shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#EBF2FA] dark:border-[#22344B] flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] disabled:opacity-40 text-sm font-semibold hover:bg-[#F0F7FF] dark:hover:bg-[#1B2C42] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Câu trước</span>
            </button>

            {currentIndex < quiz.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(quiz.questions.length - 1, i + 1))}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Câu tiếp theo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Hoàn thành & Nộp bài</span>
              </button>
            )}
          </div>
        </div>

        {/* Question Navigator */}
        <aside className="lg:col-span-4 p-6 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] space-y-5">
          <div className="space-y-1">
            <h3 className="text-base font-bold">Bảng điều hướng câu hỏi</h3>
            <p className="text-xs text-[#5B7088] dark:text-[#9BB0C9] tabular-nums">
              Đã trả lời {answeredCount}/{quiz.questions.length} câu
            </p>
          </div>

          <div className="grid grid-cols-5 gap-2.5">
            {quiz.questions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = answers[idx] !== -1;
              const isFlag = flagged[idx];

              let style =
                'bg-[#F8FBFF] dark:bg-[#0D1827] border-[#DCE7F3] dark:border-[#283C57] text-[#475B73] dark:text-[#9BB0C9]';
              if (isAnswered) {
                style =
                  'bg-[#E6F3FF] dark:bg-[#15314F] border-[#60A5FA] text-[#0369A1] dark:text-[#7DD3FC]';
              }
              if (isFlag) {
                style =
                  'bg-[#FFF3E8] dark:bg-[#2A1D14] border-[#FB923C] text-[#C2410C] dark:text-[#FDBA74]';
              }
              if (isCurrent) {
                style = 'bg-[#0284C7] border-[#0284C7] text-white';
              }

              return (
                <button
                  key={q.id || idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-10 rounded-xl border text-xs font-bold font-numeric transition-colors cursor-pointer ${style}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#EBF2FA] dark:border-[#22344B] space-y-2 text-xs text-[#5B7088] dark:text-[#9BB0C9]">
            <p>Xanh dương đậm: Câu đang xem · Xanh nhạt: Đã chọn đáp án · Cam: Đánh dấu xem lại</p>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="w-full py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] text-xs font-semibold text-[#5B7088] dark:text-[#9BB0C9] hover:text-[#172536] dark:hover:text-white transition-colors cursor-pointer"
          >
            Thoát phòng thi (không lưu bài)
          </button>
        </aside>
      </div>

      {/* Confirm Submit Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] p-6 space-y-5">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-[#EA580C] dark:text-[#FDBA74] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-lg font-bold">Xác nhận nộp bài?</h3>
                <p className="text-sm text-[#475B73] dark:text-[#9BB0C9]">
                  {unansweredCount > 0
                    ? `Bạn còn ${unansweredCount} câu chưa chọn đáp án. Bạn có muốn nộp bài ngay bây giờ không?`
                    : `Bạn đã trả lời đủ ${quiz.questions.length} câu. Nộp bài để xem điểm và giải thích chi tiết nhé!`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] text-sm font-semibold cursor-pointer"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={() => void handleFinalizeSubmit()}
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
              >
                {submitting ? 'Đang chấm điểm...' : 'Nộp bài ngay'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
