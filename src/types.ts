export type GradeLevel = 6 | 7 | 8 | 9;

export type TopicKey = 'doc-hieu' | 'tieng-viet' | 'tap-lam-van';

export type UserRole = 'student' | 'teacher';

export type AppView =
  | 'library'
  | 'quizzes'
  | 'reader'
  | 'quiz-arena'
  | 'quiz-result'
  | 'progress'
  | 'profile'
  | 'teacher';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'htqgcntt.vwa@gmail.com';

export const GRADE_LEVELS: { value: GradeLevel; label: string; subtitle: string; image: string }[] = [
  {
    value: 6,
    label: 'Lớp 6',
    subtitle: 'Truyền thuyết, cổ tích & ngôi kể đầu đời',
    image: '/src/assets/images/grade6_folktale_card_1797147834912.jpg',
  },
  {
    value: 7,
    label: 'Lớp 7',
    subtitle: 'Thơ bốn chữ, năm chữ, ca dao & tùy bút',
    image: '/src/assets/images/grade7_poetry_card_1797147836141.jpg',
  },
  {
    value: 8,
    label: 'Lớp 8',
    subtitle: 'Truyện ngắn hiện thực, thơ Đường & nghị luận',
    image: '/src/assets/images/grade8_story_card_1797147835824.jpg',
  },
  {
    value: 9,
    label: 'Lớp 9',
    subtitle: 'Văn học trung đại, thơ hiện đại & ôn thi lớp 10',
    image: '/src/assets/images/grade9_classic_card_1797147836117.jpg',
  },
];

export const HERO_IMAGE = '/src/assets/images/hero_literature_study_1797147834403.jpg';

export const TOPIC_LABELS: Record<TopicKey, string> = {
  'doc-hieu': 'Đọc hiểu văn bản',
  'tieng-viet': 'Thực hành tiếng Việt',
  'tap-lam-van': 'Tập làm văn',
};

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  grade: GradeLevel;
  className: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface LessonSection {
  heading: string;
  body: string;
  isVerse: boolean;
}

export type LessonAttachmentType = 'none' | 'docx' | 'pptx';

export interface Lesson {
  id: string;
  title: string;
  grade: GradeLevel;
  topic: TopicKey;
  authorName: string;
  readingMinutes: number;
  summary: string;
  sections: LessonSection[];
  keyNotes: string[];
  isPublished: boolean;
  attachmentType: LessonAttachmentType;
  attachmentName: string;
  createdBy: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  quote: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  grade: GradeLevel;
  topic: TopicKey;
  lessonId: string;
  durationMinutes: number;
  questionCount: number;
  questions: QuizQuestion[];
  isPublished: boolean;
  createdBy: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface LessonProgress {
  id: string;
  userId: string;
  lessonId: string;
  grade: GradeLevel;
  completed: boolean;
  completedAt?: Date | null;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  studentName: string;
  studentGrade: GradeLevel;
  quizId: string;
  quizTitle: string;
  quizGrade: GradeLevel;
  quizTopic: TopicKey;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  answers: number[];
  submittedAt?: Date | null;
}
