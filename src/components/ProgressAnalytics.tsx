import { useMemo } from 'react';
import { Award, BarChart3, BookOpen, Eye, History } from 'lucide-react';
import {
  GRADE_LEVELS,
  TOPIC_LABELS,
  type Lesson,
  type LessonProgress,
  type QuizAttempt,
  type TopicKey,
  type UserProfile,
} from '../types';

interface ProgressAnalyticsProps {
  profile: UserProfile;
  lessons: Lesson[];
  progressList: LessonProgress[];
  attempts: QuizAttempt[];
  onReviewAttempt: (attempt: QuizAttempt) => void;
}

export function ProgressAnalytics({
  profile,
  lessons,
  progressList,
  attempts,
  onReviewAttempt,
}: ProgressAnalyticsProps) {
  const completedIds = useMemo(
    () => new Set(progressList.filter((p) => p.completed).map((p) => p.lessonId)),
    [progressList]
  );

  const recentAttemptsChronological = useMemo(() => {
    return [...attempts].slice(0, 10).reverse();
  }, [attempts]);

  const statsByTopic = useMemo(() => {
    return (Object.keys(TOPIC_LABELS) as TopicKey[]).map((key) => {
      const topicAttempts = attempts.filter((a) => a.quizTopic === key);
      const avg =
        topicAttempts.length > 0
          ? topicAttempts.reduce((sum, a) => sum + a.score, 0) / topicAttempts.length
          : 0;
      return {
        topic: key,
        label: TOPIC_LABELS[key],
        count: topicAttempts.length,
        avg,
      };
    });
  }, [attempts]);

  const statsByGrade = useMemo(() => {
    return GRADE_LEVELS.map((g) => {
      const totalL = lessons.filter((l) => l.grade === g.value).length;
      const doneL = lessons.filter((l) => l.grade === g.value && completedIds.has(l.id)).length;
      const pct = totalL > 0 ? Math.round((doneL / totalL) * 100) : 0;
      return {
        grade: g.value,
        label: g.label,
        totalL,
        doneL,
        pct,
      };
    });
  }, [lessons, completedIds]);

  const avgScore =
    attempts.length > 0
      ? (attempts.reduce((s, a) => s + a.score, 0) / attempts.length).toFixed(1)
      : '—';

  const bestScore =
    attempts.length > 0 ? Math.max(...attempts.map((a) => a.score)).toFixed(1) : '—';

  // Build SVG line chart points
  const chartWidth = 640;
  const chartHeight = 200;
  const padX = 36;
  const padY = 24;
  const innerW = chartWidth - padX * 2;
  const innerH = chartHeight - padY * 2;

  const chartPoints = recentAttemptsChronological.map((att, idx) => {
    const x =
      recentAttemptsChronological.length === 1
        ? padX + innerW / 2
        : padX + (idx / (recentAttemptsChronological.length - 1)) * innerW;
    const y = padY + innerH - (Math.min(10, Math.max(0, att.score)) / 10) * innerH;
    return { x, y, att };
  });

  const polylinePoints = chartPoints.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-[#0284C7] dark:text-[#7DD3FC]">
          Hồ sơ học tập · {profile.displayName}
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold">Thống kê tiến độ & Lịch sử làm bài</h1>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
          <p className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Điểm trung bình</p>
          <p className="mt-1.5 text-2xl font-bold font-numeric text-[#0284C7] dark:text-[#7DD3FC]">
            {avgScore === '—' ? '—' : `${avgScore}/10`}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
          <p className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Điểm cao nhất</p>
          <p className="mt-1.5 text-2xl font-bold font-numeric text-[#EA580C] dark:text-[#FDBA74]">
            {bestScore === '—' ? '—' : `${bestScore}/10`}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
          <p className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Số bài kiểm tra đã nộp</p>
          <p className="mt-1.5 text-2xl font-bold font-numeric">{attempts.length}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
          <p className="text-xs font-medium text-[#5B7088] dark:text-[#9BB0C9]">Bài giảng hoàn thành</p>
          <p className="mt-1.5 text-2xl font-bold font-numeric">
            {lessons.filter((l) => completedIds.has(l.id)).length}/{lessons.length}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Line chart: Score Progression */}
        <section className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#0284C7] dark:text-[#7DD3FC]" />
              <h2 className="text-lg font-bold">Xu hướng điểm số 10 bài gần nhất</h2>
            </div>
            <span className="text-xs text-[#5B7088] dark:text-[#9BB0C9]">Thang điểm 0 – 10</span>
          </div>

          {chartPoints.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-sm text-[#5B7088] dark:text-[#9BB0C9] bg-[#F8FBFF] dark:bg-[#0D1827] rounded-xl">
              Hãy hoàn thành ít nhất 1 bài trắc nghiệm để hiển thị biểu đồ tiến bộ.
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full min-w-[420px] h-auto"
                role="img"
                aria-label="Biểu đồ điểm số các bài trắc nghiệm gần nhất"
              >
                {[0, 2.5, 5, 7.5, 10].map((tick) => {
                  const y = padY + innerH - (tick / 10) * innerH;
                  return (
                    <g key={tick}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={chartWidth - padX}
                        y2={y}
                        className="stroke-[#E2ECF7] dark:stroke-[#23354D]"
                        strokeWidth="1"
                      />
                      <text
                        x={padX - 10}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-[#64748B] dark:fill-[#94A3B8] text-[10px] font-numeric"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                {chartPoints.length > 1 && (
                  <polyline
                    fill="none"
                    className="stroke-[#0284C7] dark:stroke-[#38BDF8]"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylinePoints}
                  />
                )}

                {chartPoints.map((pt, i) => (
                  <g key={pt.att.id || i}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="5"
                      className="fill-[#EA580C] dark:fill-[#FDBA74] stroke-white dark:stroke-[#132032]"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 10}
                      textAnchor="middle"
                      className="fill-[#172536] dark:fill-[#EDF4FC] text-[11px] font-bold font-numeric"
                    >
                      {pt.att.score.toFixed(1)}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          )}
        </section>

        {/* Breakdown by Grade & Topic */}
        <section className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#7DD3FC]" />
              <h2 className="text-base font-bold">Hoàn thành bài giảng theo khối</h2>
            </div>
            <div className="space-y-3">
              {statsByGrade.map((g) => (
                <div key={g.grade} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span>{g.label}</span>
                    <span className="font-numeric text-[#475B73] dark:text-[#9BB0C9]">
                      {g.doneL}/{g.totalL} bài ({g.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EBF3FC] dark:bg-[#1C2D44] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0284C7] dark:bg-[#38BDF8] transition-all"
                      style={{ width: `${g.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#EBF2FA] dark:border-[#22344B] space-y-3">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#EA580C] dark:text-[#FDBA74]" />
              <h2 className="text-base font-bold">Điểm trung bình theo chuyên đề</h2>
            </div>
            <div className="space-y-3">
              {statsByTopic.map((t) => (
                <div key={t.topic} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span>{t.label}</span>
                    <span className="font-numeric text-[#475B73] dark:text-[#9BB0C9]">
                      {t.count > 0 ? `${t.avg.toFixed(1)}/10 · ${t.count} lượt` : 'Chưa làm'}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#FFF3E8] dark:bg-[#2A1D14] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#EA580C] dark:bg-[#FDBA74] transition-all"
                      style={{ width: `${(t.avg / 10) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Attempt History Table */}
      <section className="rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] overflow-hidden">
        <div className="p-6 border-b border-[#EBF2FA] dark:border-[#22344B] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[#EA580C] dark:text-[#FDBA74]" />
            <h2 className="text-lg font-bold">Lịch sử các lần làm bài</h2>
          </div>
          <span className="text-xs text-[#5B7088] dark:text-[#9BB0C9] tabular-nums">
            {attempts.length} lượt nộp bài
          </span>
        </div>

        {attempts.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5B7088] dark:text-[#9BB0C9]">
            Bạn chưa hoàn thành bài kiểm tra trắc nghiệm nào.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#EBF2FA] dark:border-[#22344B] text-xs font-semibold text-[#5B7088] dark:text-[#9BB0C9]">
                  <th className="py-3.5 px-6">Bài kiểm tra</th>
                  <th className="py-3.5 px-4">Khối / Chuyên đề</th>
                  <th className="py-3.5 px-4 text-right">Số câu đúng</th>
                  <th className="py-3.5 px-4 text-right">Điểm số</th>
                  <th className="py-3.5 px-4">Ngày nộp</th>
                  <th className="py-3.5 px-6 text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBF2FA] dark:divide-[#22344B]">
                {attempts.map((att) => (
                  <tr key={att.id} className="hover:bg-[#F8FBFF] dark:hover:bg-[#18283D] transition-colors">
                    <td className="py-4 px-6 font-semibold">{att.quizTitle}</td>
                    <td className="py-4 px-4 text-xs text-[#5B7088] dark:text-[#9BB0C9]">
                      Lớp {att.quizGrade} · {TOPIC_LABELS[att.quizTopic]}
                    </td>
                    <td className="py-4 px-4 text-right font-numeric">
                      {att.correctCount}/{att.totalQuestions}
                    </td>
                    <td className="py-4 px-4 text-right font-numeric font-bold text-[#0284C7] dark:text-[#7DD3FC]">
                      {att.score.toFixed(1)}
                    </td>
                    <td className="py-4 px-4 text-xs text-[#5B7088] dark:text-[#9BB0C9] tabular-nums">
                      {att.submittedAt
                        ? att.submittedAt.toLocaleString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Vừa xong'}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onReviewAttempt(att)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E6F3FF] dark:bg-[#152E47] text-[#0369A1] dark:text-[#7DD3FC] text-xs font-semibold hover:bg-[#D0E8FF] dark:hover:bg-[#1D3E5E] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Xem lại bài làm</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
