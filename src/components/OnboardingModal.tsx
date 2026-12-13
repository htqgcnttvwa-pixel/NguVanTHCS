import { useState, type FormEvent } from 'react';
import { GRADE_LEVELS, type GradeLevel, type UserProfile } from '../types';

interface OnboardingModalProps {
  profile: UserProfile;
  onSave: (updates: { displayName: string; grade: GradeLevel; className: string }) => Promise<void>;
  onClose?: () => void;
  isFirstSetup?: boolean;
}

export function OnboardingModal({
  profile,
  onSave,
  onClose,
  isFirstSetup = false,
}: OnboardingModalProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [grade, setGrade] = useState<GradeLevel>(profile.grade);
  const [className, setClassName] = useState(profile.className);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      await onSave({
        displayName: displayName.trim(),
        grade,
        className: className.trim(),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#132032] border border-[#DCE7F3] dark:border-[#23354D] p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#0284C7] dark:text-[#7DD3FC]">
            {profile.role === 'teacher' ? 'Hồ sơ giáo viên' : 'Thiết lập góc học tập'}
          </p>
          <h2 className="text-2xl font-bold">
            {isFirstSetup ? 'Chào mừng đến với HỆ THỐNG HỖ TRỢ HỌC TẬP NGỮ VĂN THCS' : 'Cập nhật thông tin học tập'}
          </h2>
          <p className="text-sm text-[#475B73] dark:text-[#9BB0C9]">
            Chọn khối lớp và tên hiển thị để hệ thống sắp xếp bài giảng, đề trắc nghiệm và thống kê phù hợp.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-1.5" htmlFor="profile-name">
              Họ và tên hiển thị
            </label>
            <input
              id="profile-name"
              type="text"
              required
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Minh Anh"
              className="w-full px-4 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm focus:outline-none focus:border-[#0284C7]"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold mb-2">
              {profile.role === 'teacher' ? 'Khối lớp phụ trách chính' : 'Khối lớp đang học'}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {GRADE_LEVELS.map((g) => {
                const active = grade === g.value;
                return (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setGrade(g.value)}
                    className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0284C7] border-[#0284C7] text-white'
                        : 'bg-[#F8FBFF] dark:bg-[#0D1827] border-[#DCE7F3] dark:border-[#283C57] text-[#31455C] dark:text-[#CBD9EA] hover:border-[#60A5FA]'
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5" htmlFor="profile-class">
              {profile.role === 'teacher' ? 'Tổ chuyên môn / Trường' : 'Tên lớp (không bắt buộc)'}
            </label>
            <input
              id="profile-class"
              type="text"
              maxLength={30}
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder={profile.role === 'teacher' ? 'Ví dụ: Tổ Ngữ văn' : 'Ví dụ: 7A2'}
              className="w-full px-4 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] bg-[#F8FBFF] dark:bg-[#0D1827] text-sm focus:outline-none focus:border-[#0284C7]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            {onClose && !isFirstSetup && (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#DCE7F3] dark:border-[#283C57] text-sm font-semibold hover:bg-[#F0F7FF] dark:hover:bg-[#1B2C42] transition-colors cursor-pointer"
              >
                Hủy
              </button>
            )}
            <button
              type="submit"
              disabled={saving || !displayName.trim()}
              className="px-6 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {saving ? 'Đang lưu...' : 'Lưu thông tin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
