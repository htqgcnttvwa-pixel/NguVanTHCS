import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Moon,
  Sun,
} from 'lucide-react';
import { GRADE_LEVELS, HERO_IMAGE } from '../types';

interface LandingScreenProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onSignIn: () => void;
  isSigningIn: boolean;
  authError: string | null;
}

export function LandingScreen({
  isDark,
  onToggleTheme,
  onSignIn,
  isSigningIn,
  authError,
}: LandingScreenProps) {
  const [heroBroken, setHeroBroken] = useState(false);
  const [brokenGrades, setBrokenGrades] = useState<Record<number, boolean>>({});

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAFE] dark:bg-[#0B1420] text-[#172536] dark:text-[#EDF4FC] transition-colors">
      {/* Top Bar Contract: 3 zones */}
      <header className="w-full border-b border-[#DCE7F3] dark:border-[#22344B] bg-white/90 dark:bg-[#101C2B]/90 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-6 lg:gap-8">
          <a
            href="#top"
            className="text-xs sm:text-sm lg:text-base font-extrabold tracking-tight text-[#0369A1] dark:text-[#7DD3FC] whitespace-nowrap shrink-0 truncate max-w-[200px] sm:max-w-[300px] lg:max-w-none"
          >
            HỆ THỐNG HỖ TRỢ HỌC TẬP NGỮ VĂN THCS
          </a>

          <nav className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-[#475B73] dark:text-[#9BB0C9]">
            <a
              href="#khoi-lop"
              className="hover:text-[#0284C7] dark:hover:text-[#7DD3FC] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Khối lớp 6–9
            </a>
            <a
              href="#phuong-phap"
              className="hover:text-[#0284C7] dark:hover:text-[#7DD3FC] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Phương pháp học
            </a>
            <a
              href="#tinh-nang"
              className="hover:text-[#0284C7] dark:hover:text-[#7DD3FC] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Trắc nghiệm & Tiến độ
            </a>
            <a
              href="#giao-vien"
              className="hover:text-[#0284C7] dark:hover:text-[#7DD3FC] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Dành cho giáo viên
            </a>
          </nav>

          <button
            type="button"
            onClick={onSignIn}
            disabled={isSigningIn}
            className="px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSigningIn ? 'Đang đăng nhập...' : 'Đăng nhập Google'}
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split Section */}
        <section className="max-w-7xl mx-auto px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="flex items-center justify-between gap-4 mb-8">
            <p className="text-sm font-medium text-[#475B73] dark:text-[#9BB0C9]">
              Chương trình Ngữ văn Trung học cơ sở · Lớp 6 đến Lớp 9
            </p>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#DCE7F3] dark:border-[#23354D] bg-white dark:bg-[#132032] text-sm font-medium text-[#31455C] dark:text-[#CBD9EA] hover:border-[#60A5FA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#FDBA74]" /> : <Moon className="w-4 h-4 text-[#0284C7]" />}
              <span>{isDark ? 'Chế độ sáng' : 'Chế độ tối ban đêm'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] text-[#172536] dark:text-[#EDF4FC]">
                Học Ngữ văn mạch lạc, luyện trắc nghiệm chấm điểm tức thì
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-[#475B73] dark:text-[#A9BCD2] max-w-2xl">
                Đọc văn bản trình bày chuẩn sách in kèm ghi chú trọng tâm, làm đề trắc nghiệm có đồng hồ đếm ngược, xem giải thích chi tiết từng câu và theo dõi biểu đồ tiến bộ mỗi ngày.
              </p>

              {authError && (
                <div className="p-4 rounded-xl bg-[#FFF3E8] dark:bg-[#2A1D14] border border-[#FDBA74]/60 dark:border-[#FB923C]/40 text-sm text-[#9A3412] dark:text-[#FED7AA]">
                  {authError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={isSigningIn}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-white text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{isSigningIn ? 'Đang kết nối...' : 'Bắt đầu học với Google'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#khoi-lop"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#DCE7F3] dark:border-[#23354D] bg-white dark:bg-[#132032] hover:border-[#60A5FA] text-sm font-semibold text-[#1E3A5F] dark:text-[#D5E6F7] transition-colors whitespace-nowrap shrink-0"
                >
                  Xem lộ trình 4 khối lớp
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-[#DCE7F3] dark:border-[#23354D] bg-[#E6F3FF] dark:bg-[#132032]">
                {heroBroken ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#E6F3FF] to-[#FFF3E8] dark:from-[#132032] dark:to-[#231D18]">
                    <BookOpen className="w-12 h-12 text-[#0284C7] dark:text-[#7DD3FC] mb-3" />
                    <p className="font-literature text-lg font-semibold">Không gian học Ngữ văn THCS</p>
                  </div>
                ) : (
                  <img
                    src={HERO_IMAGE}
                    alt="Bàn học Ngữ văn THCS với sách mở, bút mực và tách trà ấm"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroBroken(true)}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>
          </div>

          {/* 4-column summary strip below hero */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
              <p className="text-xs font-semibold text-[#0284C7] dark:text-[#7DD3FC]">Phạm vi kiến thức</p>
              <p className="mt-1.5 text-2xl font-bold tabular-nums">Khối 6 – 9</p>
              <p className="mt-1 text-sm text-[#5B7088] dark:text-[#9BB0C9]">Đọc hiểu, Tiếng Việt, Tập làm văn</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
              <p className="text-xs font-semibold text-[#C2410C] dark:text-[#FDBA74]">Đọc bài giảng</p>
              <p className="mt-1.5 text-2xl font-bold">Ghi chú trọng tâm</p>
              <p className="mt-1 text-sm text-[#5B7088] dark:text-[#9BB0C9]">Phân đoạn rõ ràng kèm từ khóa cốt lõi</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
              <p className="text-xs font-semibold text-[#0284C7] dark:text-[#7DD3FC]">Trắc nghiệm tương tác</p>
              <p className="mt-1.5 text-2xl font-bold">Chấm điểm tự động</p>
              <p className="mt-1 text-sm text-[#5B7088] dark:text-[#9BB0C9]">Đếm ngược giờ làm bài và giải thích chi tiết</p>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D]">
              <p className="text-xs font-semibold text-[#C2410C] dark:text-[#FDBA74]">Học tập ban đêm</p>
              <p className="mt-1.5 text-2xl font-bold">Chế độ tối dịu mắt</p>
              <p className="mt-1 text-sm text-[#5B7088] dark:text-[#9BB0C9]">Đồng bộ tiến độ và lịch sử lên đám mây</p>
            </div>
          </div>
        </section>

        {/* Grade Showcase */}
        <section id="khoi-lop" className="max-w-7xl mx-auto px-6 py-12 border-t border-[#DCE7F3] dark:border-[#22344B]">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold">Lộ trình học tập đầy đủ 4 khối THCS</h2>
            <p className="mt-2 text-[#475B73] dark:text-[#9BB0C9]">
              Mỗi khối lớp được sắp xếp theo mạch bài đọc văn bản, kiến thức tiếng Việt và bộ đề luyện tập tương ứng.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {GRADE_LEVELS.map((item) => (
              <article
                key={item.value}
                className="rounded-2xl overflow-hidden bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#E6F3FF] dark:bg-[#18283D] overflow-hidden">
                  {brokenGrades[item.value] ? (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#E6F3FF] to-[#FFF3E8] dark:from-[#18283D] dark:to-[#2A1D14]">
                      <GraduationCap className="w-10 h-10 text-[#0284C7] dark:text-[#7DD3FC]" />
                    </div>
                  ) : (
                    <img
                      src={item.image}
                      alt={`Minh họa chương trình Ngữ văn ${item.label}`}
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenGrades((prev) => ({ ...prev, [item.value]: true }))}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs font-medium text-[#0284C7] dark:text-[#7DD3FC]">
                    Ngữ văn THCS · {item.label}
                  </p>
                  <h3 className="mt-1 text-lg font-bold">{item.label}</h3>
                  <p className="mt-1.5 text-sm text-[#475B73] dark:text-[#9BB0C9] leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Features for Student & Teacher */}
        <section id="phuong-phap" className="max-w-7xl mx-auto px-6 py-12 border-t border-[#DCE7F3] dark:border-[#22344B]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div id="tinh-nang" className="p-6 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#E6F3FF] dark:bg-[#152E47] text-[#0284C7] dark:text-[#7DD3FC] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold">Bài đọc & Ghi chú trọng tâm</h3>
              <p className="text-sm leading-relaxed text-[#475B73] dark:text-[#9BB0C9]">
                Văn bản thơ và truyện trình bày theo kiểu chữ sách văn học, đi kèm bảng tóm tắt nghệ thuật và từ khóa dễ ôn tập.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFF3E8] dark:bg-[#2A1D14] text-[#EA580C] dark:text-[#FDBA74] flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold">Trắc nghiệm đếm ngược & Giải thích</h3>
              <p className="text-sm leading-relaxed text-[#475B73] dark:text-[#9BB0C9]">
                Đồng hồ đếm ngược thời gian làm bài rõ ràng, chấm điểm ngay sau khi nộp và hiển thị lời giải thích cặn kẽ cho từng câu.
              </p>
            </div>

            <div id="giao-vien" className="p-6 rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#E6F3FF] dark:bg-[#152E47] text-[#0284C7] dark:text-[#7DD3FC] flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold">Thống kê & Quản trị Giáo viên</h3>
              <p className="text-sm leading-relaxed text-[#475B73] dark:text-[#9BB0C9]">
                Học sinh xem lại toàn bộ lịch sử làm bài và biểu đồ điểm số; giáo viên chủ động tạo bài giảng, đề thi và theo dõi kết quả lớp.
              </p>
            </div>
          </div>

          <div className="mt-8 p-6 sm:p-8 rounded-2xl bg-[#EBF5FF] dark:bg-[#132032] border border-[#CBE2FA] dark:border-[#23354D] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0369A1] dark:text-[#7DD3FC]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Sẵn sàng bắt đầu năm học mới</span>
              </div>
              <h3 className="text-xl font-bold">Đăng nhập bằng tài khoản Google để lưu tiến độ học tập</h3>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="px-6 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSigningIn ? 'Đang đăng nhập...' : 'Đăng nhập ngay'}
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#DCE7F3] dark:border-[#22344B] py-6 px-6 text-center text-xs text-[#5B7088] dark:text-[#8BA2BC]">
        HỆ THỐNG HỖ TRỢ HỌC TẬP NGỮ VĂN THCS · Lớp 6, 7, 8 và 9
      </footer>
    </div>
  );
}
