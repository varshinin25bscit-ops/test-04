export type AppView =
  | 'landing'
  | 'dashboard'
  | 'library'
  | 'reader'
  | 'vocabulary'
  | 'challenges'
  | 'quiz-results'
  | 'progress'
  | 'admin'
  | 'profile';

export type AuthMode = 'login' | 'signup' | 'forgot-password';
export type AvatarColor = 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  bio: string;
  preferredLevel: DifficultyLevel;
  avatarColor: AvatarColor;
  createdAt: string;
  updatedAt: string;
}

export interface StoredUserAccount {
  profile: UserProfile;
  passwordSalt: string;
  passwordHash: string;
}

export interface AuthSession {
  userId: string;
  token: string;
  rememberMe: boolean;
  signedInAt: string;
}

export interface PasswordResetChallenge {
  email: string;
  code: string;
  expiresAt: number;
}

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type PassageCategory =
  | 'Science'
  | 'Technology'
  | 'History'
  | 'Literature'
  | 'Environment'
  | 'Culture'
  | 'Health'
  | 'General Knowledge'
  | 'Custom';

export type ComprehensionSkill =
  | 'Main Idea'
  | 'Inference'
  | 'Vocabulary'
  | 'Evidence & Logic'
  | 'Structure & Tone';

export type QuestionFormat = 'multiple-choice' | 'claim-check';

export type HighlightColor = 'amber' | 'emerald' | 'indigo' | 'rose';

export type ReaderTheme = 'paper' | 'light' | 'sepia' | 'dark';
export type ReaderFont = 'serif' | 'sans' | 'readable';
export type ReaderWidth = 'compact' | 'balanced' | 'wide';

export interface VocabTerm {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: string;
  contextSentence: string;
  synonyms: string[];
  passageId?: string;
  passageTitle?: string;
}

export type MasteryLevel = 'new' | 'learning' | 'reviewing' | 'mastered';

export interface FlashcardItem extends VocabTerm {
  masteryLevel: MasteryLevel;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewAt: string;
  lastReviewedAt?: string;
  addedAt: string;
}

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface ComprehensionQuestion {
  id: string;
  skill: ComprehensionSkill;
  format: QuestionFormat;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  evidenceParagraphIndex: number;
  evidenceQuote: string;
}

export interface SummaryRubricPoint {
  id: string;
  label: string;
  keywords: string[];
}

export interface Passage {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  category: PassageCategory;
  difficulty: DifficultyLevel;
  cefr: string;
  estimatedMinutes: number;
  paragraphs: string[];
  vocabulary: VocabTerm[];
  questions: ComprehensionQuestion[];
  keyTakeaways: string[];
  summaryRubric: SummaryRubricPoint[];
  modelSummary: string;
  isCustom?: boolean;
  createdAt?: string;
}

export interface TextHighlight {
  id: string;
  passageId: string;
  paragraphIndex: number;
  selectedText: string;
  color: HighlightColor;
  note: string;
  createdAt: string;
}

export interface QuizAttemptRecord {
  passageId: string;
  answers: Record<string, number>;
  submitted: boolean;
  score: number;
  total: number;
  completedAt?: string;
}

export interface SummaryDraftRecord {
  passageId: string;
  summaryText: string;
  reflectionTakeaway: string;
  reflectionQuestion: string;
  checkedRubricIds: string[];
  revealedModel: boolean;
  updatedAt: string;
}

export interface PassageProgress {
  passageId: string;
  status: 'new' | 'in_progress' | 'mastered';
  timeSpentSeconds: number;
  readingCompleted: boolean;
  wpm?: number;
  lastReadAt: string;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  minutesRead: number;
  questionsAnswered: number;
  questionsCorrect: number;
  wordsReviewed: number;
}

export interface ReaderSettings {
  theme: ReaderTheme;
  font: ReaderFont;
  fontSize: number;
  lineHeight: number;
  width: ReaderWidth;
  focusMode: boolean;
  showVocabUnderlines: boolean;
}

export type MilestoneMetric =
  | 'mastered_passages'
  | 'minutes_read'
  | 'highlights'
  | 'summaries'
  | 'flashcards'
  | 'quizzes_passed'
  | 'streak_days'
  | 'points';

export interface LearningMilestone {
  id: string;
  title: string;
  description: string;
  metric: MilestoneMetric;
  target: number;
  pointsReward: number;
  isCustom?: boolean;
}

export interface ReadoraState {
  customPassages: Passage[];
  editedCuratedPassages?: Record<string, Passage>;
  deletedCuratedPassageIds?: string[];
  passageProgress: Record<string, PassageProgress>;
  bookmarkedPassageIds: string[];
  favoritePassageIds: string[];
  highlights: TextHighlight[];
  quizAttempts: Record<string, QuizAttemptRecord>;
  summaries: Record<string, SummaryDraftRecord>;
  flashcards: FlashcardItem[];
  dailyActivity: Record<string, DailyActivity>;
  dailyGoalMinutes: number;
  readerSettings: ReaderSettings;
  claimedRewards?: Record<string, string>;
  bonusPoints?: number;
  customMilestones?: LearningMilestone[];
  deletedDefaultMilestoneIds?: string[];
}
