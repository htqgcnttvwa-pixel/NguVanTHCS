import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  Eye,
  FileText,
  Plus,
  Presentation,
  Search,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  fetchAllAttemptsForTeacher,
  fetchAllProgressForTeacher,
  fetchAllUsersForTeacher,
  updateUserRoleByTeacher,
} from '../services/firestoreService';
import { downloadSampleQuizDocx, parseQuizDocx } from '../utils/docxQuiz';
import { parseLessonFile, type ParsedLessonFile } from '../utils/lessonFileParser';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  GRADE_LEVELS,
  TOPIC_LABELS,
  type GradeLevel,
  type Lesson,
  type LessonAttachmentType,
  type LessonProgress,
  type LessonSection,
  type Quiz,
  type QuizAttempt,
  type QuizQuestion,
  type TopicKey,
  type UserProfile,
} from '../types';

interface TeacherDashboardProps {
  currentUser: UserProfile;
  lessons: Lesson[];
  quizzes: Quiz[];
  onSaveLesson: (
    data: Omit<Lesson, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
  onDeleteLesson: (id: string) => Promise<void>;
  onSaveQuiz: (
    data: Omit<Quiz, 'id' | 'questionCount' | 'createdBy' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
  onDeleteQuiz: (id: string) => Promise<void>;
  onSeedSamples: () => Promise<void>;
  isSeeding: boolean;
}

type TeacherTab = 'lessons' | 'quizzes' | 'students';

export function TeacherDashboard({
  currentUser,
  lessons,
  quizzes,
  onSaveLesson,
  onDeleteLesson,
  onSaveQuiz,
  onDeleteQuiz,
  onSeedSamples,
  isSeeding,
}: TeacherDashboardProps) {
  const [activeTab, setActiveTab] = useState<TeacherTab>('lessons');
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeLevel>('all');

  // Lesson editor state
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [prefilledLessonFile, setPrefilledLessonFile] = useState<ParsedLessonFile | null>(null);
  const [tabLessonFileError, setTabLessonFileError] = useState<string | null>(null);
  const [importingTabLessonFile, setImportingTabLessonFile] = useState(false);
  const tabLessonFileInputRef = useRef<HTMLInputElement | null>(null);

  // Quiz editor state
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [prefilledQuestions, setPrefilledQuestions] = useState<QuizQuestion[] | null>(null);
  const [tabDocxError, setTabDocxError] = useState<string | null>(null);
  const [importingTabDocx, setImportingTabDocx] = useState(false);
  const tabDocxInputRef = useRef<HTMLInputElement | null>(null);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'lesson' | 'quiz';
    id: string;
    title: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Students management state
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [allProgress, setAllProgress] = useState<LessonProgress[]>([]);
  const [allAttempts, setAllAttempts] = useState<QuizAttempt[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<UserProfile | null>(null);
  const [updatingRoleUid, setUpdatingRoleUid] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === 'students') {
      void loadStudentAnalytics();
    }
  }, [activeTab]);

  async function loadStudentAnalytics() {
    setLoadingStudents(true);
    try {
      const [uList, pList, aList] = await Promise.all([
        fetchAllUsersForTeacher(),
        fetchAllProgressForTeacher(),
        fetchAllAttemptsForTeacher(),
      ]);
      setUsers(uList);
      setAllProgress(pList);
      setAllAttempts(aList);
    } finally {
      setLoadingStudents(false);
    }
  }

  const filteredLessons = useMemo(
    () => lessons.filter((l) => gradeFilter === 'all' || l.grade === gradeFilter),
    [lessons, gradeFilter]
  );

  const filteredQuizzes = useMemo(
    () => quizzes.filter((q) => gradeFilter === 'all' || q.grade === gradeFilter),
    [quizzes, gradeFilter]
  );

  const filteredUsers = useMemo(() => {
    const term = studentSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (gradeFilter !== 'all' && u.grade !== gradeFilter) return false;
      if (!term) return true;
      return (
        u.displayName.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        u.className.toLowerCase().includes(term)
      );
    });
  }, [users, gradeFilter, studentSearch]);

  const studentStats = useMemo(() => {
    const studentsOnly = users.filter((u) => u.role === 'student');
    const avgAll =
      allAttempts.length > 0
        ? (allAttempts.reduce((s, a) => s + a.score, 0) / allAttempts.length).toFixed(1)
        : '—';
    return {
      studentCount: studentsOnly.length,
      teacherCount: users.filter((u) => u.role === 'teacher').length,
      attemptCount: allAttempts.length,
      avgAll,
    };
  }, [users, allAttempts]);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'lesson') {
        await onDeleteLesson(deleteTarget.id);
      } else {
        await onDeleteQuiz(deleteTarget.id);
      }
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  async function handleToggleRole(target: UserProfile) {
    if (target.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) return;
    if (target.uid === currentUser.uid) return;
    setUpdatingRoleUid(target.uid);
    const nextRole = target.role === 'teacher' ? 'student' : 'teacher';
    try {
      await updateUserRoleByTeacher(target.uid, nextRole);
      setUsers((prev) => prev.map((u) => (u.uid === target.uid ? { ...u, role: nextRole } : u)));
    } finally {
      setUpdatingRoleUid(null);
    }
  }

  async function handleQuickImportFromQuizTab(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setTabDocxError(null);
    setImportingTabDocx(true);
    try {
      const parsed = await parseQuizDocx(file);
      setEditingQuiz(null);
      setPrefilledQuestions(parsed.questions);
      setQuizModalOpen(true);
    } catch (err) {
      setTabDocxError(err instanceof Error ? err.message : 'Không thể đọc file Word (.docx).');
    } finally {
      setImportingTabDocx(false);
    }
  }

  async function handleQuickImportLessonFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setTabLessonFileError(null);
    setImportingTabLessonFile(true);
    try {
      const parsed = await parseLessonFile(file);
      setEditingLesson(null);
      setPrefilledLessonFile(parsed);
      setLessonModalOpen(true);
    } catch (err) {
      setTabLessonFileError(
        err instanceof Error
          ? err.message
          : 'Không thể đọc tệp bài giảng (.pptx hoặc .docx).'
      );
    } finally {
      setImportingTabLessonFile(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#0284C7] dark:text-[#7DD3FC]">
            Hệ thống Quản trị Giáo viên · {currentUser.displayName}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold">Biên soạn Học liệu & Quản lý Học sinh</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onSeedSamples}
            disabled={isSeeding}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] hover:border-[#60A5FA] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#EA580C] dark:text-[#FDBA74]" />
            <span>{isSeeding ? 'Đang khởi tạo...' : 'Nạp bộ bài giảng & đề mẫu (Lớp 6–9)'}</span>
          </button>
        </div>
      </div>

      {/* Tabs + Grade Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-[#DCE7F3] dark:border-[#22344B]">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EBF3FC] dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('lessons')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'lessons'
                ? 'bg-white dark:bg-[#0284C7] text-[#0369A1] dark:text-white shadow-xs'
                : 'text-[#475B73] dark:text-[#9BB0C9]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Quản lý Bài giảng ({lessons.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quizzes')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'quizzes'
                ? 'bg-white dark:bg-[#EA580C] text-[#C2410C] dark:text-white shadow-xs'
                : 'text-[#475B73] dark:text-[#9BB0C9]'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Quản lý Trắc nghiệm ({quizzes.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('students')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'students'
                ? 'bg-white dark:bg-[#0284C7] text-[#0369A1] dark:text-white shadow-xs'
                : 'text-[#475B73] dark:text-[#9BB0C9]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Quản lý Học sinh</span>
          </button>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EBF3FC] dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] overflow-x-auto">
          <button
            type="button"
            onClick={() => setGradeFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              gradeFilter === 'all'
                ? 'bg-white dark:bg-[#0284C7] text-[#0369A1] dark:text-white'
                : 'text-[#475B73] dark:text-[#9BB0C9]'
            }`}
          >
            Tất cả khối
          </button>
          {GRADE_LEVELS.map((g) => (
            <button
              key={g.value}
              type="button"
              onClick={() => setGradeFilter(g.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                gradeFilter === g.value
                  ? 'bg-white dark:bg-[#0284C7] text-[#0369A1] dark:text-white'
                  : 'text-[#475B73] dark:text-[#9BB0C9]'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: LESSONS */}
      {activeTab === 'lessons' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold">Danh sách bài giảng Ngữ văn</h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={tabLessonFileInputRef}
                type="file"
                accept=".pptx,.docx"
                onChange={(e) => void handleQuickImportLessonFile(e)}
                className="hidden"
              />
              <button
                type="button"
                disabled={importingTabLessonFile}
                onClick={() => tabLessonFileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#E6F3FF] dark:bg-[#152E47] hover:bg-[#D2EAFF] dark:hover:bg-[#1C3C5C] text-[#0369A1] dark:text-[#7DD3FC] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-4 h-4" />
                <span>
                  {importingTabLessonFile
                    ? 'Đang xử lý tệp...'
                    : 'Tải lên PowerPoint / Word (.pptx, .docx)'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingLesson(null);
                  setPrefilledLessonFile(null);
                  setTabLessonFileError(null);
                  setLessonModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Tạo bài giảng mới</span>
              </button>
            </div>
          </div>

          {tabLessonFileError && (
            <div className="p-3.5 rounded-xl bg-[#FEF2F2] dark:bg-[#35181B] border border-[#FECACA] dark:border-[#6B262C] text-xs text-[#B91C1C] dark:text-[#FCA5A5] flex items-center justify-between gap-3">
              <span>{tabLessonFileError}</span>
              <button
                type="button"
                onClick={() => setTabLessonFileError(null)}
                className="font-semibold underline cursor-pointer shrink-0"
              >
                Đóng
              </button>
            </div>
          )}

          <div className="rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] overflow-hidden">
            {filteredLessons.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#5B7088] dark:text-[#9BB0C9]">
                Chưa có bài giảng nào. Nhấn "Tải lên PowerPoint / Word", "Tạo bài giảng mới" hoặc "Nạp bộ bài giảng & đề mẫu" ở trên.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#EBF2FA] dark:border-[#22344B] text-xs font-semibold text-[#5B7088] dark:text-[#9BB0C9]">
                      <th className="py-3.5 px-6">Tên bài giảng</th>
                      <th className="py-3.5 px-4">Khối / Chuyên đề</th>
                      <th className="py-3.5 px-4">Trạng thái</th>
                      <th className="py-3.5 px-6 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBF2FA] dark:divide-[#22344B]">
                    {filteredLessons.map((lesson) => (
                      <tr key={lesson.id} className="hover:bg-[#F8FBFF] dark:hover:bg-[#18283D]">
                        <td className="py-4 px-6">
                          <p className="font-semibold">{lesson.title}</p>
                          <p className="text-xs text-[#5B7088] dark:text-[#9BB0C9] mt-0.5">
                            {lesson.authorName} ·{' '}
                            {lesson.attachmentType === 'pptx'
                              ? `${lesson.sections.length} slide PowerPoint`
                              : lesson.attachmentType === 'docx'
                                ? `${lesson.sections.length} phần Word (.docx)`
                                : `${lesson.sections.length} đoạn`}
                            {' · '}
                            {lesson.keyNotes.length} ghi chú
                            {lesson.attachmentType !== 'none' && lesson.attachmentName
                              ? ` · Tệp: ${lesson.attachmentName}`
                              : ''}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-xs text-[#475B73] dark:text-[#9BB0C9]">
                          Lớp {lesson.grade} · {TOPIC_LABELS[lesson.topic]}
                        </td>
                        <td className="py-4 px-4 text-xs font-semibold">
                          {lesson.isPublished ? (
                            <span className="text-[#059669] dark:text-[#34D399]">Đang hiển thị</span>
                          ) : (
                            <span className="text-[#D97706] dark:text-[#FDBA74]">Bản nháp (Ẩn)</span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingLesson(lesson);
                                setPrefilledLessonFile(null);
                                setLessonModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E6F3FF] dark:bg-[#152E47] text-[#0369A1] dark:text-[#7DD3FC] text-xs font-semibold cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Sửa</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({ type: 'lesson', id: lesson.id, title: lesson.title })
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FEF2F2] dark:bg-[#35181B] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-semibold cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 2: QUIZZES */}
      {activeTab === 'quizzes' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold">Ngân hàng bài tập trắc nghiệm</h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void downloadSampleQuizDocx()}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] hover:border-[#60A5FA] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-[#0284C7] dark:text-[#7DD3FC]" />
                <span>Tải file mẫu Word (.docx)</span>
              </button>

              <input
                ref={tabDocxInputRef}
                type="file"
                accept=".docx"
                onChange={(e) => void handleQuickImportFromQuizTab(e)}
                className="hidden"
              />
              <button
                type="button"
                disabled={importingTabDocx}
                onClick={() => tabDocxInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#E6F3FF] dark:bg-[#152E47] hover:bg-[#D2EAFF] dark:hover:bg-[#1C3C5C] text-[#0369A1] dark:text-[#7DD3FC] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-4 h-4" />
                <span>{importingTabDocx ? 'Đang đọc file...' : 'Tạo đề từ file Word (.docx)'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingQuiz(null);
                  setPrefilledQuestions(null);
                  setQuizModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Tạo đề trắc nghiệm mới</span>
              </button>
            </div>
          </div>

          {tabDocxError && (
            <div className="p-3.5 rounded-xl bg-[#FEF2F2] dark:bg-[#35181B] border border-[#FCA5A5] dark:border-[#7F1D1D] text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
              {tabDocxError}
            </div>
          )}

          <div className="rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] overflow-hidden">
            {filteredQuizzes.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#5B7088] dark:text-[#9BB0C9]">
                Chưa có bài kiểm tra trắc nghiệm nào. Nhấn "Tạo đề trắc nghiệm mới" để bắt đầu.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#EBF2FA] dark:border-[#22344B] text-xs font-semibold text-[#5B7088] dark:text-[#9BB0C9]">
                      <th className="py-3.5 px-6">Tên đề trắc nghiệm</th>
                      <th className="py-3.5 px-4">Khối / Chuyên đề</th>
                      <th className="py-3.5 px-4 text-right">Số câu · Thời gian</th>
                      <th className="py-3.5 px-4">Trạng thái</th>
                      <th className="py-3.5 px-6 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBF2FA] dark:divide-[#22344B]">
                    {filteredQuizzes.map((quiz) => (
                      <tr key={quiz.id} className="hover:bg-[#F8FBFF] dark:hover:bg-[#18283D]">
                        <td className="py-4 px-6 font-semibold">{quiz.title}</td>
                        <td className="py-4 px-4 text-xs text-[#475B73] dark:text-[#9BB0C9]">
                          Lớp {quiz.grade} · {TOPIC_LABELS[quiz.topic]}
                        </td>
                        <td className="py-4 px-4 text-right font-numeric text-xs">
                          {quiz.questionCount} câu · {quiz.durationMinutes} phút
                        </td>
                        <td className="py-4 px-4 text-xs font-semibold">
                          {quiz.isPublished ? (
                            <span className="text-[#059669] dark:text-[#34D399]">Đang mở thi</span>
                          ) : (
                            <span className="text-[#D97706] dark:text-[#FDBA74]">Bản nháp (Ẩn)</span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingQuiz(quiz);
                                setPrefilledQuestions(null);
                                setQuizModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E6F3FF] dark:bg-[#152E47] text-[#0369A1] dark:text-[#7DD3FC] text-xs font-semibold cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Sửa</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({ type: 'quiz', id: quiz.id, title: quiz.title })
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FEF2F2] dark:bg-[#35181B] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-semibold cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: STUDENTS */}
      {activeTab === 'students' && (
        <section className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
              <p className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Tổng số học sinh</p>
              <p className="mt-1.5 text-2xl font-bold font-numeric">{studentStats.studentCount}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
              <p className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Tài khoản giáo viên</p>
              <p className="mt-1.5 text-2xl font-bold font-numeric">{studentStats.teacherCount}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
              <p className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Tổng lượt nộp bài</p>
              <p className="mt-1.5 text-2xl font-bold font-numeric">{studentStats.attemptCount}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
              <p className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Điểm TB toàn hệ thống</p>
              <p className="mt-1.5 text-2xl font-bold font-numeric text-[#0284C7] dark:text-[#7DD3FC]">
                {studentStats.avgAll === '—' ? '—' : `${studentStats.avgAll}/10`}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#5B7088] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Tìm theo tên học sinh, email hoặc tên lớp..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] text-sm focus:outline-none focus:border-[#0284C7]"
              />
            </div>

            <button
              type="button"
              onClick={() => void loadStudentAnalytics()}
              disabled={loadingStudents}
              className="px-4 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] text-xs font-semibold cursor-pointer"
            >
              {loadingStudents ? 'Đang làm mới...' : 'Làm mới dữ liệu'}
            </button>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] overflow-hidden">
            {loadingStudents ? (
              <div className="p-10 text-center text-sm text-[#5B7088] dark:text-[#9BB0C9]">
                Đang tải danh sách học sinh và kết quả học tập...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#5B7088] dark:text-[#9BB0C9]">
                Không tìm thấy tài khoản phù hợp.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#EBF2FA] dark:border-[#22344B] text-xs font-semibold text-[#5B7088] dark:text-[#9BB0C9]">
                      <th className="py-3.5 px-6">Họ và tên</th>
                      <th className="py-3.5 px-4">Khối / Vai trò</th>
                      <th className="py-3.5 px-4 text-right">Bài giảng đã học</th>
                      <th className="py-3.5 px-4 text-right">Đề đã làm · Điểm TB</th>
                      <th className="py-3.5 px-6 text-right">Quản lý</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBF2FA] dark:divide-[#22344B]">
                    {filteredUsers.map((u) => {
                      const uProg = allProgress.filter((p) => p.userId === u.uid && p.completed);
                      const uAtt = allAttempts.filter((a) => a.userId === u.uid);
                      const uAvg =
                        uAtt.length > 0
                          ? (uAtt.reduce((s, a) => s + a.score, 0) / uAtt.length).toFixed(1)
                          : '—';
                      const isAdminEmail =
                        u.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

                      return (
                        <tr key={u.uid} className="hover:bg-[#F8FBFF] dark:hover:bg-[#18283D]">
                          <td className="py-4 px-6">
                            <p className="font-semibold">{u.displayName}</p>
                            <p className="text-xs text-[#5B7088] dark:text-[#9BB0C9]">{u.email}</p>
                          </td>
                          <td className="py-4 px-4 text-xs">
                            <span className="font-semibold">
                              {u.role === 'teacher' ? 'Giáo viên' : `Học sinh · Lớp ${u.grade}`}
                            </span>
                            {u.className && (
                              <span className="text-[#5B7088] dark:text-[#9BB0C9]"> ({u.className})</span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right font-numeric">
                            {uProg.length} bài
                          </td>
                          <td className="py-4 px-4 text-right font-numeric">
                            {uAtt.length} đề ·{' '}
                            <span className="font-bold text-[#0284C7] dark:text-[#7DD3FC]">
                              {uAvg === '—' ? '—' : `${uAvg}/10`}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedStudent(u)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E6F3FF] dark:bg-[#152E47] text-[#0369A1] dark:text-[#7DD3FC] text-xs font-semibold cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Lịch sử</span>
                              </button>
                              {!isAdminEmail && u.uid !== currentUser.uid && (
                                <button
                                  type="button"
                                  disabled={updatingRoleUid === u.uid}
                                  onClick={() => void handleToggleRole(u)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCE7F3] dark:border-[#283C57] text-xs font-semibold hover:border-[#FB923C] cursor-pointer"
                                >
                                  <UserCheck className="w-3.5 h-3.5" />
                                  <span>
                                    {u.role === 'teacher' ? 'Chuyển Học sinh' : 'Cấp quyền GV'}
                                  </span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Student Detail History Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] overflow-hidden">
            <div className="p-5 border-b border-[#EBF2FA] dark:border-[#22344B] flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold">{selectedStudent.displayName}</h3>
                <p className="text-xs text-[#5B7088] dark:text-[#9BB0C9]">
                  {selectedStudent.email} · Lớp {selectedStudent.grade}
                  {selectedStudent.className ? ` (${selectedStudent.className})` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="p-2 rounded-lg hover:bg-[#EBF3FC] dark:hover:bg-[#1D2F45] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-[#0284C7] dark:text-[#7DD3FC]">
                  Bài giảng đã hoàn thành
                </h4>
                {allProgress.filter((p) => p.userId === selectedStudent.uid && p.completed).length === 0 ? (
                  <p className="text-xs text-[#5B7088] dark:text-[#9BB0C9]">Chưa hoàn thành bài giảng nào.</p>
                ) : (
                  <ul className="space-y-1.5 text-sm">
                    {allProgress
                      .filter((p) => p.userId === selectedStudent.uid && p.completed)
                      .map((p) => {
                        const found = lessons.find((l) => l.id === p.lessonId);
                        return (
                          <li key={p.id} className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                            <span>{found ? found.title : p.lessonId}</span>
                          </li>
                        );
                      })}
                  </ul>
                )}
              </div>

              <div className="space-y-2 pt-4 border-t border-[#EBF2FA] dark:border-[#22344B]">
                <h4 className="text-sm font-bold text-[#EA580C] dark:text-[#FDBA74]">
                  Lịch sử làm bài trắc nghiệm
                </h4>
                {allAttempts.filter((a) => a.userId === selectedStudent.uid).length === 0 ? (
                  <p className="text-xs text-[#5B7088] dark:text-[#9BB0C9]">Chưa nộp bài trắc nghiệm nào.</p>
                ) : (
                  <div className="space-y-2.5">
                    {allAttempts
                      .filter((a) => a.userId === selectedStudent.uid)
                      .map((a) => (
                        <div
                          key={a.id}
                          className="p-3.5 rounded-xl bg-[#F8FBFF] dark:bg-[#0D1827] border border-[#DCE7F3] dark:border-[#23354D] flex items-center justify-between gap-4 text-sm"
                        >
                          <div>
                            <p className="font-semibold">{a.quizTitle}</p>
                            <p className="text-xs text-[#5B7088] dark:text-[#9BB0C9] tabular-nums">
                              Đúng {a.correctCount}/{a.totalQuestions} ·{' '}
                              {a.submittedAt ? a.submittedAt.toLocaleString('vi-VN') : ''}
                            </p>
                          </div>
                          <span className="text-base font-bold font-numeric text-[#0284C7] dark:text-[#7DD3FC]">
                            {a.score.toFixed(1)}/10
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lesson Editor Modal */}
      {lessonModalOpen && (
        <LessonEditorModal
          initial={editingLesson}
          prefilledFile={prefilledLessonFile}
          onClose={() => {
            setLessonModalOpen(false);
            setPrefilledLessonFile(null);
          }}
          onSave={async (payload) => {
            await onSaveLesson(payload, editingLesson?.id);
            setLessonModalOpen(false);
            setPrefilledLessonFile(null);
          }}
        />
      )}

      {/* Quiz Editor Modal */}
      {quizModalOpen && (
        <QuizEditorModal
          initial={editingQuiz}
          prefilledQuestions={prefilledQuestions}
          lessons={lessons}
          onClose={() => {
            setQuizModalOpen(false);
            setPrefilledQuestions(null);
          }}
          onSave={async (payload) => {
            await onSaveQuiz(payload, editingQuiz?.id);
            setQuizModalOpen(false);
            setPrefilledQuestions(null);
          }}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] p-6 space-y-5">
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold">Xác nhận xóa nội dung</h3>
              <p className="text-sm text-[#475B73] dark:text-[#9BB0C9]">
                Bạn có chắc chắn muốn xóa{' '}
                <span className="font-semibold text-[#172536] dark:text-white">
                  "{deleteTarget.title}"
                </span>
                ? Thao tác này không thể hoàn tác.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] text-sm font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold cursor-pointer"
              >
                {deleting ? 'Đang xóa...' : 'Xóa vĩnh viễn'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- Lesson Editor Modal ---
function LessonEditorModal({
  initial,
  prefilledFile,
  onClose,
  onSave,
}: {
  initial: Lesson | null;
  prefilledFile?: ParsedLessonFile | null;
  onClose: () => void;
  onSave: (data: Omit<Lesson, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>) => Promise<void>;
}) {
  const [title, setTitle] = useState(prefilledFile?.suggestedTitle ?? initial?.title ?? '');
  const [grade, setGrade] = useState<GradeLevel>(initial?.grade ?? 6);
  const [topic, setTopic] = useState<TopicKey>(initial?.topic ?? 'doc-hieu');
  const [authorName, setAuthorName] = useState(initial?.authorName ?? '');
  const [readingMinutes, setReadingMinutes] = useState(
    prefilledFile?.suggestedReadingMinutes ?? initial?.readingMinutes ?? 8
  );
  const [summary, setSummary] = useState(prefilledFile?.suggestedSummary ?? initial?.summary ?? '');
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? true);
  const [attachmentType, setAttachmentType] = useState<LessonAttachmentType>(
    prefilledFile?.attachmentType ?? initial?.attachmentType ?? 'none'
  );
  const [attachmentName, setAttachmentName] = useState(
    prefilledFile?.attachmentName ?? initial?.attachmentName ?? ''
  );
  const [sections, setSections] = useState<LessonSection[]>(
    prefilledFile?.sections.length
      ? prefilledFile.sections
      : initial?.sections.length
        ? initial.sections
        : [{ heading: '1. Nội dung chính', body: '', isVerse: false }]
  );
  const [keyNotes, setKeyNotes] = useState<string[]>(
    prefilledFile?.suggestedKeyNotes.length
      ? prefilledFile.suggestedKeyNotes
      : initial?.keyNotes.length
        ? initial.keyNotes
        : ['']
  );
  const [saving, setSaving] = useState(false);
  const [importingFile, setImportingFile] = useState(false);
  const [fileStatus, setFileStatus] = useState<{
    type: 'success' | 'error';
    message: string;
    warnings?: string[];
  } | null>(() =>
    prefilledFile
      ? {
          type: 'success',
          message:
            prefilledFile.attachmentType === 'pptx'
              ? `Đã đọc ${prefilledFile.sections.length} slide từ PowerPoint "${prefilledFile.attachmentName}". Học sinh sẽ xem bài giảng ở chế độ trình chiếu trực tuyến.`
              : `Đã đọc ${prefilledFile.sections.length} phần từ tài liệu Word "${prefilledFile.attachmentName}". Hãy nhập Tên tác giả/nguồn và kiểm tra lại nội dung trước khi lưu.`,
          warnings: prefilledFile.warnings,
        }
      : null
  );
  const lessonFileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleUploadLessonFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImportingFile(true);
    setFileStatus(null);
    try {
      const parsed = await parseLessonFile(file);
      setAttachmentType(parsed.attachmentType);
      setAttachmentName(parsed.attachmentName);
      setSections(parsed.sections);

      if (!title.trim()) {
        setTitle(parsed.suggestedTitle);
      }
      if (!summary.trim()) {
        setSummary(parsed.suggestedSummary);
      }
      setReadingMinutes(parsed.suggestedReadingMinutes);

      const hasOnlyBlankNote = keyNotes.length === 1 && !keyNotes[0].trim();
      if (hasOnlyBlankNote && parsed.suggestedKeyNotes.length > 0) {
        setKeyNotes(parsed.suggestedKeyNotes);
      }

      setFileStatus({
        type: 'success',
        message:
          parsed.attachmentType === 'pptx'
            ? `Đã nạp ${parsed.sections.length} slide từ tệp PowerPoint "${parsed.attachmentName}".`
            : `Đã nạp ${parsed.sections.length} phần nội dung từ tệp Word "${parsed.attachmentName}".`,
        warnings: parsed.warnings,
      });
    } catch (err) {
      setFileStatus({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Không thể đọc tệp PowerPoint (.pptx) hoặc Word (.docx).',
      });
    } finally {
      setImportingFile(false);
    }
  }

  function handleClearAttachment() {
    setAttachmentType('none');
    setAttachmentName('');
    setFileStatus(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        title: title.trim().slice(0, 160),
        grade,
        topic,
        authorName: authorName.trim().slice(0, 100),
        readingMinutes,
        summary: summary.trim().slice(0, 500),
        sections: sections.slice(0, 60),
        keyNotes: keyNotes.filter((n) => n.trim().length > 0).slice(0, 15),
        attachmentType,
        attachmentName: attachmentType === 'none' ? '' : attachmentName.trim().slice(0, 160),
        isPublished,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EBF2FA] dark:border-[#22344B] flex items-center justify-between">
          <h3 className="text-lg font-bold">
            {initial ? 'Chỉnh sửa bài giảng' : 'Tạo bài giảng Ngữ văn mới'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#EBF3FC] dark:hover:bg-[#1D2F45] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {/* Upload PowerPoint / Word Panel */}
          <div className="p-4 rounded-xl bg-[#F2F8FF] dark:bg-[#0D1827] border border-[#DCE7F3] dark:border-[#23354D] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-sm font-bold flex items-center gap-2 text-[#0369A1] dark:text-[#7DD3FC]">
                  {attachmentType === 'pptx' ? (
                    <Presentation className="w-4 h-4 shrink-0" />
                  ) : (
                    <FileText className="w-4 h-4 shrink-0" />
                  )}
                  <span>Tải lên tệp bài giảng PowerPoint (.pptx) hoặc Word (.docx)</span>
                </p>
                <p className="text-xs text-[#5B7088] dark:text-[#9BB0C9]">
                  Hệ thống tự động trích xuất slide PowerPoint hoặc văn bản Word để học sinh xem trực tuyến ngay trên trình duyệt.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={lessonFileInputRef}
                  type="file"
                  accept=".pptx,.docx"
                  onChange={(e) => void handleUploadLessonFile(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={importingFile}
                  onClick={() => lessonFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {importingFile
                      ? 'Đang đọc tệp...'
                      : attachmentType === 'none'
                        ? 'Chọn file .pptx hoặc .docx'
                        : 'Thay tệp khác'}
                  </span>
                </button>
                {attachmentType !== 'none' && (
                  <button
                    type="button"
                    onClick={handleClearAttachment}
                    className="px-3 py-2 rounded-lg border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] text-xs font-semibold text-[#5B7088] dark:text-[#9BB0C9] hover:text-[#DC2626] cursor-pointer"
                  >
                    Gỡ gắn tệp
                  </button>
                )}
              </div>
            </div>

            {attachmentType !== 'none' && (
              <div className="text-xs text-[#364A61] dark:text-[#C5D5E6] pt-2 border-t border-[#DCE7F3] dark:border-[#23354D] flex flex-wrap items-center justify-between gap-2">
                <span>
                  Định dạng trực tuyến:{' '}
                  <strong className="text-[#0369A1] dark:text-[#7DD3FC]">
                    {attachmentType === 'pptx' ? 'Trình chiếu PowerPoint (.pptx)' : 'Tài liệu Word (.docx)'}
                  </strong>
                  {attachmentName ? ` · Tệp: ${attachmentName}` : ''}
                </span>
                <span className="font-numeric">{sections.length} {attachmentType === 'pptx' ? 'slide' : 'phần'}</span>
              </div>
            )}

            {fileStatus && (
              <div
                className={`p-3 rounded-lg text-xs space-y-1 ${
                  fileStatus.type === 'success'
                    ? 'bg-[#ECFDF5] dark:bg-[#123026] text-[#047857] dark:text-[#34D399] border border-[#A7F3D0] dark:border-[#1E523F]'
                    : 'bg-[#FEF2F2] dark:bg-[#35181B] text-[#B91C1C] dark:text-[#FCA5A5] border border-[#FECACA] dark:border-[#6B262C]'
                }`}
              >
                <p className="font-medium">{fileStatus.message}</p>
                {fileStatus.warnings && fileStatus.warnings.length > 0 && (
                  <ul className="list-disc pl-4 space-y-0.5 opacity-90">
                    {fileStatus.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Tiêu đề bài giảng</label>
              <input
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Lặng lẽ Sa Pa — Vẻ đẹp của những con người lao động thầm lặng"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Khối lớp</label>
              <select
                value={grade}
                onChange={(e) => setGrade(Number(e.target.value) as GradeLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Chuyên đề</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as TopicKey)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm"
              >
                {(Object.keys(TOPIC_LABELS) as TopicKey[]).map((k) => (
                  <option key={k} value={k}>
                    {TOPIC_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Tác giả / Nguồn</label>
              <input
                type="text"
                required
                maxLength={100}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Ví dụ: Nguyễn Thành Long"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Thời gian đọc (phút)</label>
              <input
                type="number"
                min={1}
                max={120}
                required
                value={readingMinutes}
                onChange={(e) => setReadingMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm font-numeric"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Tóm tắt ngắn</label>
              <textarea
                rows={2}
                required
                maxLength={500}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Mô tả khái quát mục tiêu và nội dung chính của bài giảng..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm"
              />
            </div>
          </div>

          {/* Sections */}
          <div className="space-y-3 pt-2 border-t border-[#EBF2FA] dark:border-[#22344B]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">
                {attachmentType === 'pptx'
                  ? `Nội dung từng slide (${sections.length}/60)`
                  : `Nội dung bài giảng theo đoạn (${sections.length}/60)`}
              </span>
              {sections.length < 60 && (
                <button
                  type="button"
                  onClick={() =>
                    setSections((prev) => [
                      ...prev,
                      {
                        heading:
                          attachmentType === 'pptx'
                            ? `Slide ${prev.length + 1}: `
                            : `${prev.length + 1}. `,
                        body: '',
                        isVerse: false,
                      },
                    ])
                  }
                  className="text-xs font-semibold text-[#0284C7] dark:text-[#7DD3FC] cursor-pointer"
                >
                  {attachmentType === 'pptx' ? '+ Thêm slide mới' : '+ Thêm đoạn mới'}
                </button>
              )}
            </div>

            {sections.map((sec, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#F8FBFF] dark:bg-[#0D1827] border border-[#DCE7F3] dark:border-[#23354D] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="text"
                    maxLength={160}
                    value={sec.heading}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, heading: e.target.value } : item))
                      )
                    }
                    placeholder="Tiêu đề phần (ví dụ: 1. Nguyên văn tác phẩm)"
                    className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] text-sm font-semibold"
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sec.isVerse}
                      onChange={(e) =>
                        setSections((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, isVerse: e.target.checked } : item
                          )
                        )
                      }
                    />
                    <span>Định dạng thơ / trích dẫn</span>
                  </label>
                  {sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setSections((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-xs text-[#DC2626] cursor-pointer"
                    >
                      Xóa đoạn
                    </button>
                  )}
                </div>
                <textarea
                  rows={4}
                  required
                  value={sec.body}
                  onChange={(e) =>
                    setSections((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, body: e.target.value } : item))
                    )
                  }
                  placeholder="Nhập nội dung đoạn văn hoặc khổ thơ..."
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] text-sm"
                />
              </div>
            ))}
          </div>

          {/* Key Notes */}
          <div className="space-y-3 pt-2 border-t border-[#EBF2FA] dark:border-[#22344B]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Ghi chú trọng tâm</span>
              <button
                type="button"
                onClick={() => setKeyNotes((prev) => [...prev, ''])}
                className="text-xs font-semibold text-[#EA580C] dark:text-[#FDBA74] cursor-pointer"
              >
                + Thêm ghi chú
              </button>
            </div>

            {keyNotes.map((note, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={400}
                  value={note}
                  onChange={(e) =>
                    setKeyNotes((prev) => prev.map((n, i) => (i === idx ? e.target.value : n)))
                  }
                  placeholder={`Ghi chú trọng tâm #${idx + 1}`}
                  className="flex-1 px-3.5 py-2 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm"
                />
                {keyNotes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setKeyNotes((prev) => prev.filter((_, i) => i !== idx))}
                    className="px-2.5 py-2 text-xs text-[#DC2626] cursor-pointer"
                  >
                    Xóa
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#EBF2FA] dark:border-[#22344B] flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>Xuất bản ngay cho học sinh xem</span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] text-sm font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold cursor-pointer"
              >
                {saving ? 'Đang lưu...' : 'Lưu bài giảng'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- Quiz Editor Modal ---
function QuizEditorModal({
  initial,
  prefilledQuestions,
  lessons,
  onClose,
  onSave,
}: {
  initial: Quiz | null;
  prefilledQuestions?: QuizQuestion[] | null;
  lessons: Lesson[];
  onClose: () => void;
  onSave: (
    data: Omit<Quiz, 'id' | 'questionCount' | 'createdBy' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [grade, setGrade] = useState<GradeLevel>(initial?.grade ?? 6);
  const [topic, setTopic] = useState<TopicKey>(initial?.topic ?? 'doc-hieu');
  const [lessonId, setLessonId] = useState(initial?.lessonId ?? '');
  const [durationMinutes, setDurationMinutes] = useState(initial?.durationMinutes ?? 10);
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? true);
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => {
    if (prefilledQuestions && prefilledQuestions.length > 0) {
      return prefilledQuestions;
    }
    if (initial?.questions.length) {
      return initial.questions;
    }
    return [
      {
        id: `q_${Date.now()}`,
        prompt: '',
        quote: '',
        options: ['', '', '', ''],
        correctIndex: 0,
        explanation: '',
      },
    ];
  });
  const [saving, setSaving] = useState(false);
  const [importingDocx, setImportingDocx] = useState(false);
  const [docxStatus, setDocxStatus] = useState<{
    type: 'success' | 'error';
    message: string;
    warnings?: string[];
  } | null>(() =>
    prefilledQuestions && prefilledQuestions.length > 0
      ? {
          type: 'success',
          message: `Đã nạp sẵn ${prefilledQuestions.length} câu hỏi từ tệp Word (.docx). Hãy đặt tên bài kiểm tra và kiểm tra lại đáp án trước khi lưu.`,
        }
      : null
  );
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const docxInputRef = useRef<HTMLInputElement | null>(null);

  function addQuestion() {
    setQuestions((prev) => [
      ...prev,
      {
        id: `q_${Date.now()}_${prev.length + 1}`,
        prompt: '',
        quote: '',
        options: ['', '', '', ''],
        correctIndex: 0,
        explanation: '',
      },
    ]);
  }

  async function handleImportDocxFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImportingDocx(true);
    setDocxStatus(null);
    try {
      const parsed = await parseQuizDocx(file);
      const isSingleBlankPlaceholder =
        questions.length === 1 &&
        !questions[0].prompt.trim() &&
        questions[0].options.every((o) => !o.trim());

      let finalCount = parsed.questions.length;
      if (importMode === 'replace' || isSingleBlankPlaceholder) {
        setQuestions(parsed.questions);
      } else {
        const merged = [...questions, ...parsed.questions].slice(0, 50);
        finalCount = merged.length - questions.length;
        setQuestions(merged);
      }

      setDocxStatus({
        type: 'success',
        message: `Đã thêm ${finalCount} câu hỏi từ tệp "${file.name}".`,
        warnings: parsed.warnings,
      });
    } catch (err) {
      setDocxStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Không thể đọc tệp Word (.docx).',
      });
    } finally {
      setImportingDocx(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        title,
        grade,
        topic,
        lessonId,
        durationMinutes,
        questions,
        isPublished,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EBF2FA] dark:border-[#22344B] flex items-center justify-between">
          <h3 className="text-lg font-bold">
            {initial ? 'Chỉnh sửa đề trắc nghiệm' : 'Tạo đề trắc nghiệm mới'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#EBF3FC] dark:hover:bg-[#1D2F45] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Tên bài kiểm tra</label>
              <input
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Kiểm tra 15 phút: Biện pháp tu từ Ẩn dụ và Hoán dụ"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Khối lớp</label>
              <select
                value={grade}
                onChange={(e) => setGrade(Number(e.target.value) as GradeLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Chuyên đề</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as TopicKey)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm"
              >
                {(Object.keys(TOPIC_LABELS) as TopicKey[]).map((k) => (
                  <option key={k} value={k}>
                    {TOPIC_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Liên kết bài giảng (tùy chọn)</label>
              <select
                value={lessonId}
                onChange={(e) => setLessonId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm"
              >
                <option value="">Đề luyện tập độc lập</option>
                {lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    Lớp {l.grade}: {l.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Thời gian đếm ngược (phút)</label>
              <input
                type="number"
                min={1}
                max={120}
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm font-numeric"
              />
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-[#EBF2FA] dark:border-[#22344B]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold">Danh sách câu hỏi ({questions.length})</span>
              <button
                type="button"
                onClick={addQuestion}
                className="text-xs font-semibold text-[#EA580C] dark:text-[#FDBA74] cursor-pointer"
              >
                + Thêm câu hỏi thủ công
              </button>
            </div>

            {/* Word (.docx) Import Box */}
            <div className="p-4 rounded-xl bg-[#EFF6FD] dark:bg-[#152538] border border-[#CBE2FA] dark:border-[#28415E] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <FileText className="w-4 h-4 text-[#0284C7] dark:text-[#7DD3FC] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-[#0369A1] dark:text-[#7DD3FC]">
                      Thêm nhanh câu hỏi bằng file Word (.docx)
                    </p>
                    <p className="text-[11px] text-[#475B73] dark:text-[#9BB0C9] mt-0.5">
                      Tải file mẫu để soạn theo định dạng chuẩn (Câu 1:, Trích dẫn:, A. B. C. D., Đáp án:, Giải thích:) rồi tải lên.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void downloadSampleQuizDocx()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#132032] border border-[#CBE2FA] dark:border-[#2B435F] text-xs font-semibold text-[#0369A1] dark:text-[#7DD3FC] hover:border-[#0284C7] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải file mẫu (.docx)</span>
                  </button>

                  <input
                    ref={docxInputRef}
                    type="file"
                    accept=".docx"
                    onChange={(e) => void handleImportDocxFile(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={importingDocx}
                    onClick={() => docxInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{importingDocx ? 'Đang nhập...' : 'Chọn file .docx'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#475B73] dark:text-[#9BB0C9]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="docx_import_mode"
                    checked={importMode === 'append'}
                    onChange={() => setImportMode('append')}
                  />
                  <span>Thêm tiếp vào danh sách hiện tại</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="docx_import_mode"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                  />
                  <span>Thay thế toàn bộ câu hỏi hiện tại</span>
                </label>
              </div>

              {docxStatus && (
                <div
                  className={`p-3 rounded-lg text-xs space-y-1 ${
                    docxStatus.type === 'success'
                      ? 'bg-[#ECFDF5] dark:bg-[#123026] text-[#065F46] dark:text-[#A7F3D0]'
                      : 'bg-[#FEF2F2] dark:bg-[#35181B] text-[#991B1B] dark:text-[#FECACA]'
                  }`}
                >
                  <p className="font-semibold">{docxStatus.message}</p>
                  {docxStatus.warnings && docxStatus.warnings.length > 0 && (
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                      {docxStatus.warnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {questions.map((q, qIdx) => (
              <div
                key={q.id}
                className="p-4 rounded-xl bg-[#F8FBFF] dark:bg-[#0D1827] border border-[#DCE7F3] dark:border-[#23354D] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0284C7] dark:text-[#7DD3FC]">
                    Câu hỏi #{qIdx + 1}
                  </span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                      className="text-xs text-[#DC2626] cursor-pointer"
                    >
                      Xóa câu này
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  required
                  maxLength={600}
                  value={q.prompt}
                  onChange={(e) =>
                    setQuestions((prev) =>
                      prev.map((item, i) => (i === qIdx ? { ...item, prompt: e.target.value } : item))
                    )
                  }
                  placeholder="Nhập nội dung câu hỏi..."
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] text-sm"
                />

                <textarea
                  rows={2}
                  maxLength={1200}
                  value={q.quote}
                  onChange={(e) =>
                    setQuestions((prev) =>
                      prev.map((item, i) => (i === qIdx ? { ...item, quote: e.target.value } : item))
                    )
                  }
                  placeholder="Trích đoạn thơ/văn đi kèm (nếu có)..."
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] text-xs"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(['A', 'B', 'C', 'D'] as const).map((letter, optIdx) => (
                    <div key={letter} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct_${q.id}`}
                        checked={q.correctIndex === optIdx}
                        onChange={() =>
                          setQuestions((prev) =>
                            prev.map((item, i) =>
                              i === qIdx
                                ? { ...item, correctIndex: optIdx as 0 | 1 | 2 | 3 }
                                : item
                            )
                          )
                        }
                        title={`Đặt đáp án ${letter} là đáp án đúng`}
                      />
                      <input
                        type="text"
                        required
                        maxLength={300}
                        value={q.options[optIdx]}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((item, i) => {
                              if (i !== qIdx) return item;
                              const nextOpts = [...item.options] as [string, string, string, string];
                              nextOpts[optIdx] = e.target.value;
                              return { ...item, options: nextOpts };
                            })
                          )
                        }
                        placeholder={`Phương án ${letter}`}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] text-xs"
                      />
                    </div>
                  ))}
                </div>

                <textarea
                  rows={2}
                  required
                  maxLength={1000}
                  value={q.explanation}
                  onChange={(e) =>
                    setQuestions((prev) =>
                      prev.map((item, i) =>
                        i === qIdx ? { ...item, explanation: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Lời giải thích chi tiết hiển thị cho học sinh sau khi nộp bài..."
                  className="w-full px-3 py-2 rounded-lg border border-[#DCE7F3] dark:border-[#283C57] bg-white dark:bg-[#132032] text-xs"
                />
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#EBF2FA] dark:border-[#22344B] flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>Mở đề cho học sinh làm bài ngay</span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] text-sm font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
              >
                {saving ? 'Đang lưu...' : 'Lưu đề trắc nghiệm'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
