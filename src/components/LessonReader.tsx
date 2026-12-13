import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Moon,
  Presentation,
  Sun,
} from 'lucide-react';
import { TOPIC_LABELS, type Lesson, type Quiz } from '../types';

interface LessonReaderProps {
  lesson: Lesson;
  isCompleted: boolean;
  linkedQuiz?: Quiz;
  isDark: boolean;
  onToggleTheme: () => void;
  onToggleComplete: (completed: boolean) => Promise<void>;
  onStartQuiz: (quiz: Quiz) => void;
  onBack: () => void;
}

export function LessonReader({
  lesson,
  isCompleted,
  linkedQuiz,
  isDark,
  onToggleTheme,
  onToggleComplete,
  onStartQuiz,
  onBack,
}: LessonReaderProps) {
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [savingProgress, setSavingProgress] = useState(false);
  const [viewMode, setViewMode] = useState<'slides' | 'article'>(
    lesson.attachmentType === 'pptx' && lesson.sections.length > 0 ? 'slides' : 'article'
  );
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    setViewMode(
      lesson.attachmentType === 'pptx' && lesson.sections.length > 0 ? 'slides' : 'article'
    );
    setCurrentSlideIndex(0);
  }, [lesson.id, lesson.attachmentType, lesson.sections.length]);

  useEffect(() => {
    if (viewMode !== 'slides' || lesson.sections.length <= 1) return;

    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentSlideIndex((prev) => Math.min(lesson.sections.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentSlideIndex((prev) => Math.max(0, prev - 1));
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, lesson.sections.length]);

  const fontSizeClass =
    fontSize === 'sm'
      ? 'text-base leading-relaxed'
      : fontSize === 'lg'
        ? 'text-xl leading-loose'
        : 'text-lg leading-[1.85]';

  const safeSlideIndex = Math.min(
    Math.max(0, currentSlideIndex),
    Math.max(0, lesson.sections.length - 1)
  );
  const activeSlide = lesson.sections[safeSlideIndex];

  async function handleToggleComplete() {
    setSavingProgress(true);
    try {
      await onToggleComplete(!isCompleted);
    } finally {
      setSavingProgress(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Reader Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DCE7F3] dark:border-[#22344B]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0284C7] dark:text-[#7DD3FC] hover:underline underline-offset-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại thư viện</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {lesson.attachmentType === 'pptx' && lesson.sections.length > 0 && (
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EBF3FC] dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
              <button
                type="button"
                onClick={() => setViewMode('slides')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'slides'
                    ? 'bg-white dark:bg-[#0284C7] text-[#0369A1] dark:text-white'
                    : 'text-[#475B73] dark:text-[#9BB0C9]'
                }`}
              >
                <Presentation className="w-3.5 h-3.5" />
                <span>Trình chiếu Slide</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('article')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'article'
                    ? 'bg-white dark:bg-[#0284C7] text-[#0369A1] dark:text-white'
                    : 'text-[#475B73] dark:text-[#9BB0C9]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Đọc toàn văn</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EBF3FC] dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
            <span className="px-2 text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Cỡ chữ</span>
            {(['sm', 'md', 'lg'] as const).map((sz, idx) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontSize(sz)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  fontSize === sz
                    ? 'bg-white dark:bg-[#0284C7] text-[#0369A1] dark:text-white'
                    : 'text-[#475B73] dark:text-[#9BB0C9]'
                }`}
              >
                {idx === 0 ? 'Nhỏ' : idx === 1 ? 'Vừa' : 'Lớn'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#DCE7F3] dark:border-[#23354D] bg-white dark:bg-[#132032] text-xs font-semibold transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-3.5 h-3.5 text-[#FDBA74]" /> : <Moon className="w-3.5 h-3.5 text-[#0284C7]" />}
            <span>{isDark ? 'Nền sáng' : 'Chế độ tối ban đêm'}</span>
          </button>
        </div>
      </div>

      {/* 2-Zone Literature Layout: 65% Main Reading / Slide Viewer + 35% Key Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <article className="lg:col-span-8 p-6 sm:p-10 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] space-y-8">
          <header className="space-y-3 pb-6 border-b border-[#EBF2FA] dark:border-[#22344B]">
            <p className="text-xs font-medium text-[#0284C7] dark:text-[#7DD3FC]">
              Lớp {lesson.grade} · {TOPIC_LABELS[lesson.topic]} · {lesson.readingMinutes} phút đọc
              {lesson.attachmentType === 'pptx'
                ? ` · PowerPoint (.pptx)${lesson.attachmentName ? ` — ${lesson.attachmentName}` : ''}`
                : lesson.attachmentType === 'docx'
                  ? ` · Tài liệu Word (.docx)${lesson.attachmentName ? ` — ${lesson.attachmentName}` : ''}`
                  : ''}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">{lesson.title}</h1>
            <p className="text-sm font-medium text-[#5B7088] dark:text-[#9BB0C9]">
              Tác giả / Nguồn văn bản: {lesson.authorName}
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-[#364A61] dark:text-[#C5D5E6] pt-1">
              {lesson.summary}
            </p>
          </header>

          {viewMode === 'slides' && activeSlide ? (
            <div className="space-y-5">
              {/* Interactive Online Slide Stage */}
              <div className="rounded-2xl border border-[#CFE0F2] dark:border-[#2A415E] bg-[#F6FAFF] dark:bg-[#0D1928] overflow-hidden">
                <div className="px-6 py-3.5 border-b border-[#DCE7F3] dark:border-[#22344B] bg-[#EAF4FF] dark:bg-[#15273D] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold font-numeric text-[#0369A1] dark:text-[#7DD3FC]">
                    Slide {safeSlideIndex + 1} / {lesson.sections.length}
                  </span>
                  <span className="text-[#5B7088] dark:text-[#9BB0C9] truncate max-w-[260px]">
                    {lesson.attachmentName || 'Bài giảng trình chiếu trực tuyến'}
                  </span>
                </div>

                <div className="p-6 sm:p-10 min-h-[340px] flex flex-col justify-center space-y-5">
                  {activeSlide.heading && (
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0369A1] dark:text-[#7DD3FC] leading-snug">
                      {activeSlide.heading}
                    </h2>
                  )}

                  <div className={`space-y-3 text-[#223244] dark:text-[#DCE8F5] ${fontSizeClass}`}>
                    {activeSlide.body
                      .split('\n')
                      .map((line) => line.trim())
                      .filter(Boolean)
                      .map((line, i) => {
                        const isBullet = line.startsWith('•') || line.startsWith('- ');
                        const cleanLine = isBullet ? line.replace(/^[•-]\s*/, '') : line;
                        if (isBullet) {
                          return (
                            <div key={i} className="flex items-start gap-3">
                              <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#EA580C] dark:bg-[#FDBA74] shrink-0" />
                              <p className="flex-1">{cleanLine}</p>
                            </div>
                          );
                        }
                        return (
                          <p key={i} className={activeSlide.isVerse ? 'font-literature italic' : ''}>
                            {line}
                          </p>
                        );
                      })}
                  </div>
                </div>

                {/* Slide Footer Navigation */}
                <div className="px-6 py-3.5 border-t border-[#DCE7F3] dark:border-[#22344B] bg-white dark:bg-[#132032] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={safeSlideIndex === 0}
                    onClick={() => setCurrentSlideIndex((prev) => Math.max(0, prev - 1))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] text-xs font-semibold disabled:opacity-40 hover:border-[#60A5FA] transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Slide trước</span>
                  </button>

                  <span className="text-xs text-[#5B7088] dark:text-[#9BB0C9] font-numeric">
                    Dùng phím ← / → hoặc nhấn chọn slide bên dưới
                  </span>

                  <button
                    type="button"
                    disabled={safeSlideIndex >= lesson.sections.length - 1}
                    onClick={() =>
                      setCurrentSlideIndex((prev) =>
                        Math.min(lesson.sections.length - 1, prev + 1)
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Slide tiếp</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Slide Index Strip */}
              {lesson.sections.length > 1 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#5B7088] dark:text-[#9BB0C9]">
                    Danh sách các slide ({lesson.sections.length})
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                    {lesson.sections.map((sec, idx) => {
                      const active = idx === safeSlideIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCurrentSlideIndex(idx)}
                          className={`p-2.5 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#E6F3FF] dark:bg-[#152E47] border-[#0284C7] dark:border-[#38BDF8] text-[#0369A1] dark:text-white font-semibold'
                              : 'bg-[#F8FBFF] dark:bg-[#0D1827] border-[#DCE7F3] dark:border-[#23354D] text-[#475B73] dark:text-[#9BB0C9] hover:border-[#60A5FA]'
                          }`}
                        >
                          <p className="truncate font-numeric">
                            {sec.heading || `Slide ${idx + 1}`}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              {lesson.sections.map((section, idx) => (
                <section key={idx} className="space-y-3">
                  {section.heading && (
                    <h2 className="text-lg sm:text-xl font-bold text-[#0369A1] dark:text-[#7DD3FC]">
                      {section.heading}
                    </h2>
                  )}

                  {section.isVerse ? (
                    <div className="p-6 rounded-xl bg-[#F2F8FF] dark:bg-[#17273C] border border-[#DCE7F3] dark:border-[#243952]">
                      <p
                        className={`font-literature italic whitespace-pre-line text-[#1E334B] dark:text-[#E6F0FA] ${fontSizeClass}`}
                      >
                        {section.body}
                      </p>
                    </div>
                  ) : (
                    <p
                      className={`font-literature whitespace-pre-line text-[#223244] dark:text-[#DCE8F5] ${fontSizeClass}`}
                    >
                      {section.body}
                    </p>
                  )}
                </section>
              ))}
            </div>
          )}

          <footer className="pt-6 border-t border-[#EBF2FA] dark:border-[#22344B] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleToggleComplete}
              disabled={savingProgress}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                isCompleted
                  ? 'bg-[#ECFDF5] dark:bg-[#123026] text-[#047857] dark:text-[#34D399] border border-[#A7F3D0] dark:border-[#1E523F]'
                  : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {savingProgress
                  ? 'Đang lưu tiến độ...'
                  : isCompleted
                    ? 'Đã hoàn thành bài giảng (Nhấn để bỏ đánh dấu)'
                    : 'Đánh dấu đã học xong bài này'}
              </span>
            </button>

            {linkedQuiz && (
              <button
                type="button"
                onClick={() => onStartQuiz(linkedQuiz)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>Làm bài trắc nghiệm ngay</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </footer>
        </article>

        {/* Key Notes Sticky Panel */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="p-6 rounded-2xl bg-[#FFF7F0] dark:bg-[#221B15] border border-[#FED7AA] dark:border-[#4A3222] space-y-4">
            <div className="flex items-center gap-2.5 text-[#C2410C] dark:text-[#FDBA74]">
              <BookOpen className="w-5 h-5 shrink-0" />
              <h2 className="text-lg font-bold">Ghi chú trọng tâm</h2>
            </div>

            <ol className="space-y-4">
              {lesson.keyNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="text-sm leading-relaxed text-[#3F2E21] dark:text-[#F3E2D4] pb-3 border-b border-[#FDE2C4] dark:border-[#3A281C] last:border-b-0 last:pb-0"
                >
                  <span className="font-bold font-numeric text-[#EA580C] dark:text-[#FDBA74] mr-2">
                    0{idx + 1}.
                  </span>
                  {note}
                </li>
              ))}
            </ol>
          </div>

          {linkedQuiz && (
            <div className="p-6 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] space-y-3">
              <p className="text-xs font-semibold text-[#0284C7] dark:text-[#7DD3FC]">
                Kiểm tra kiến thức ngay
              </p>
              <h3 className="text-base font-bold leading-snug">{linkedQuiz.title}</h3>
              <p className="text-xs text-[#5B7088] dark:text-[#9BB0C9] tabular-nums">
                {linkedQuiz.questionCount} câu hỏi · {linkedQuiz.durationMinutes} phút đếm ngược
              </p>
              <button
                type="button"
                onClick={() => onStartQuiz(linkedQuiz)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Bắt đầu làm trắc nghiệm</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
