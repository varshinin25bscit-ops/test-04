import type {
  DailyActivity,
  LearningMilestone,
  Passage,
  ReadoraState,
} from '../types';
import { calculateStreakDays, toLocalDateKey } from './readingMetrics';

export interface DailyChallengeItem {
  id: string;
  rewardKey: string;
  title: string;
  description: string;
  current: number;
  target: number;
  unit: string;
  pointsReward: number;
  completed: boolean;
  claimed: boolean;
  iconKey: 'book' | 'quiz' | 'vocab' | 'highlight';
}

export interface AchievementBadgeItem {
  id: string;
  title: string;
  description: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  unlocked: boolean;
  progress: number;
  target: number;
  pointsReward: number;
}

export interface LearnerLevelInfo {
  level: number;
  title: string;
  currentXp: number;
  nextLevelXp: number;
  progressPct: number;
}

export const DEFAULT_MILESTONES: LearningMilestone[] = [
  {
    id: 'ms-first-mastery',
    title: 'First Passage Mastered',
    description: 'Score 75% or higher on any reading comprehension quiz.',
    metric: 'mastered_passages',
    target: 1,
    pointsReward: 50,
  },
  {
    id: 'ms-note-taker',
    title: 'Active Annotator',
    description: 'Highlight and save at least 3 key ideas across passages.',
    metric: 'highlights',
    target: 3,
    pointsReward: 40,
  },
  {
    id: 'ms-summary-architect',
    title: 'Summary Architect',
    description: 'Write an active-recall summary of at least 40 characters.',
    metric: 'summaries',
    target: 1,
    pointsReward: 60,
  },
  {
    id: 'ms-lexicon-builder',
    title: 'Lexicon Collector',
    description: 'Build a personal deck of 8 or more vocabulary flashcards.',
    metric: 'flashcards',
    target: 8,
    pointsReward: 50,
  },
  {
    id: 'ms-streak-3',
    title: 'Consistent Reader',
    description: 'Maintain an active reading streak for 3 consecutive days.',
    metric: 'streak_days',
    target: 3,
    pointsReward: 75,
  },
  {
    id: 'ms-quiz-ace',
    title: 'Comprehension Ace',
    description: 'Pass 3 reading comprehension quizzes with 75%+ accuracy.',
    metric: 'quizzes_passed',
    target: 3,
    pointsReward: 100,
  },
];

export function getActiveMilestones(state: ReadoraState): LearningMilestone[] {
  const deleted = new Set(state.deletedDefaultMilestoneIds ?? []);
  const custom = state.customMilestones ?? [];
  const defaults = DEFAULT_MILESTONES.filter((m) => !deleted.has(m.id));
  return [...defaults, ...custom];
}

export function getMilestoneMetricValue(
  metric: LearningMilestone['metric'],
  state: ReadoraState,
  allPassages: Passage[],
  totalPoints: number
): number {
  switch (metric) {
    case 'mastered_passages':
      return allPassages.filter(
        (p) => state.passageProgress[p.id]?.status === 'mastered'
      ).length;
    case 'minutes_read':
      return Math.round(
        Object.values(state.dailyActivity).reduce((s, d) => s + d.minutesRead, 0)
      );
    case 'highlights':
      return state.highlights.length;
    case 'summaries':
      return Object.values(state.summaries).filter(
        (s) => s.summaryText.trim().length >= 40
      ).length;
    case 'flashcards':
      return state.flashcards.length;
    case 'quizzes_passed':
      return Object.values(state.quizAttempts).filter(
        (q) => q.submitted && q.total > 0 && q.score / q.total >= 0.75
      ).length;
    case 'streak_days':
      return calculateStreakDays(state.dailyActivity);
    case 'points':
      return totalPoints;
    default:
      return 0;
  }
}

export function calculateBasePoints(
  state: ReadoraState,
  allPassages: Passage[]
): number {
  const totalMinutes = Object.values(state.dailyActivity).reduce(
    (sum, d) => sum + d.minutesRead,
    0
  );
  const readingPts = Math.floor(totalMinutes) * 5;

  const quizCorrectPts = Object.values(state.quizAttempts)
    .filter((q) => q.submitted)
    .reduce((sum, q) => sum + q.score * 15, 0);

  const masteredPts =
    allPassages.filter((p) => state.passageProgress[p.id]?.status === 'mastered')
      .length * 40;

  const wordsReviewedPts = Object.values(state.dailyActivity).reduce(
    (sum, d) => sum + d.wordsReviewed * 4,
    0
  );

  const highlightPts = state.highlights.length * 10;
  const summaryPts =
    Object.values(state.summaries).filter((s) => s.summaryText.trim().length >= 40)
      .length * 25;

  return (
    readingPts +
    quizCorrectPts +
    masteredPts +
    wordsReviewedPts +
    highlightPts +
    summaryPts +
    (state.bonusPoints ?? 0)
  );
}

export function getLearnerLevel(points: number): LearnerLevelInfo {
  const thresholds = [
    { level: 1, title: 'Curious Reader', min: 0, max: 150 },
    { level: 2, title: 'Attentive Scholar', min: 150, max: 350 },
    { level: 3, title: 'Analytical Thinker', min: 350, max: 650 },
    { level: 4, title: 'Literary Strategist', min: 650, max: 1100 },
    { level: 5, title: 'Master Synthesizer', min: 1100, max: 1800 },
    { level: 6, title: 'Readora Laureate', min: 1800, max: 3000 },
  ];

  const found =
    thresholds.find((t) => points < t.max) ?? thresholds[thresholds.length - 1];
  const span = Math.max(1, found.max - found.min);
  const progressPct = Math.min(
    100,
    Math.max(0, Math.round(((points - found.min) / span) * 100))
  );

  return {
    level: found.level,
    title: found.title,
    currentXp: points,
    nextLevelXp: found.max,
    progressPct,
  };
}

export function getDailyChallenges(
  state: ReadoraState,
  anchor: Date = new Date()
): DailyChallengeItem[] {
  const todayKey = toLocalDateKey(anchor);
  const today: DailyActivity = state.dailyActivity[todayKey] ?? {
    date: todayKey,
    minutesRead: 0,
    questionsAnswered: 0,
    questionsCorrect: 0,
    wordsReviewed: 0,
  };
  const claimed = state.claimedRewards ?? {};

  const minutesTarget = Math.max(5, Math.min(20, state.dailyGoalMinutes));
  const questionsTarget = 3;
  const vocabTarget = 3;

  const dailyDefs = [
    {
      id: 'daily-read',
      title: `Read for ${minutesTarget} Minutes`,
      description: 'Spend focused time inside any reading passage today.',
      current: Number(today.minutesRead.toFixed(1)),
      target: minutesTarget,
      unit: 'min',
      pointsReward: 40,
      iconKey: 'book' as const,
    },
    {
      id: 'daily-quiz',
      title: `Answer ${questionsTarget} Comprehension Questions`,
      description: 'Complete and submit checks inside the Learning Studio.',
      current: today.questionsAnswered,
      target: questionsTarget,
      unit: 'questions',
      pointsReward: 50,
      iconKey: 'quiz' as const,
    },
    {
      id: 'daily-vocab',
      title: `Review ${vocabTarget} Vocabulary Cards`,
      description: 'Reinforce definitions with the spaced repetition deck.',
      current: today.wordsReviewed,
      target: vocabTarget,
      unit: 'cards',
      pointsReward: 35,
      iconKey: 'vocab' as const,
    },
  ];

  return dailyDefs.map((def) => {
    const rewardKey = `${def.id}:${todayKey}`;
    return {
      ...def,
      rewardKey,
      completed: def.current >= def.target,
      claimed: Boolean(claimed[rewardKey]),
    };
  });
}

export function getAchievementBadges(
  state: ReadoraState,
  allPassages: Passage[],
  anchor: Date = new Date()
): AchievementBadgeItem[] {
  const streak = calculateStreakDays(state.dailyActivity, anchor);
  const masteredCount = allPassages.filter(
    (p) => state.passageProgress[p.id]?.status === 'mastered'
  ).length;
  const passedQuizzes = Object.values(state.quizAttempts).filter(
    (q) => q.submitted && q.total > 0 && q.score / q.total >= 0.75
  ).length;
  const totalWordsReviewed = Object.values(state.dailyActivity).reduce(
    (s, d) => s + d.wordsReviewed,
    0
  );
  const highlightsCount = state.highlights.length;
  const bookmarkedCount =
    (state.bookmarkedPassageIds ?? []).length +
    (state.favoritePassageIds ?? []).length;

  const defs = [
    {
      id: 'badge-first-step',
      title: 'First Chapter',
      description: 'Master your very first reading passage.',
      tier: 'bronze' as const,
      progress: masteredCount,
      target: 1,
      pointsReward: 50,
    },
    {
      id: 'badge-streak-3',
      title: 'Spark Streak',
      description: 'Keep an active reading habit for 3 days straight.',
      tier: 'bronze' as const,
      progress: streak,
      target: 3,
      pointsReward: 60,
    },
    {
      id: 'badge-annotator',
      title: 'Margin Scholar',
      description: 'Create 5 color-coded highlights or margin notes.',
      tier: 'silver' as const,
      progress: highlightsCount,
      target: 5,
      pointsReward: 75,
    },
    {
      id: 'badge-curator',
      title: 'Library Curator',
      description: 'Save 3 bookmarks or favourite passages to revisit.',
      tier: 'silver' as const,
      progress: bookmarkedCount,
      target: 3,
      pointsReward: 60,
    },
    {
      id: 'badge-vocab-pro',
      title: 'Wordsmith',
      description: 'Complete 10 spaced repetition flashcard reviews.',
      tier: 'gold' as const,
      progress: totalWordsReviewed,
      target: 10,
      pointsReward: 100,
    },
    {
      id: 'badge-quiz-master',
      title: 'Analytical Ace',
      description: 'Pass 5 reading comprehension quizzes (75%+).',
      tier: 'platinum' as const,
      progress: passedQuizzes,
      target: 5,
      pointsReward: 150,
    },
  ];

  return defs.map((d) => ({
    ...d,
    unlocked: d.progress >= d.target,
  }));
}
