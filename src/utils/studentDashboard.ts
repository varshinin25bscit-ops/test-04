import type {
  ComprehensionSkill,
  DailyActivity,
  DifficultyLevel,
  Passage,
  PassageProgress,
  QuizAttemptRecord,
} from '../types';
import { getLastNDays, getPassageWordCount } from './readingMetrics';

export interface CompletedReadingCard {
  passage: Passage;
  progress: PassageProgress;
  quizAttempt?: QuizAttemptRecord;
  wordCount: number;
}

export interface QuizScoreSummary {
  passage: Passage;
  attempt: QuizAttemptRecord;
  percentage: number;
  passed: boolean;
}

export interface RecommendedLesson {
  passage: Passage;
  reason: string;
  progress?: PassageProgress;
  wordCount: number;
}

export interface DailyActivityDay extends DailyActivity {
  weekdayLabel: string;
  hasActivity: boolean;
}

export function getCompletedReadingCards(
  passages: Passage[],
  passageProgress: Record<string, PassageProgress>,
  quizAttempts: Record<string, QuizAttemptRecord>
): CompletedReadingCard[] {
  return passages
    .flatMap((passage): CompletedReadingCard[] => {
      const progress: PassageProgress | undefined = passageProgress[passage.id];
      if (!progress || (!progress.readingCompleted && progress.status !== 'mastered')) {
        return [];
      }
      return [
        {
          passage,
          progress,
          quizAttempt: quizAttempts[passage.id],
          wordCount: getPassageWordCount(passage),
        },
      ];
    })
    .sort(
      (a, b) =>
        new Date(b.progress.lastReadAt).getTime() -
        new Date(a.progress.lastReadAt).getTime()
    );
}

export function getQuizScoreRecords(
  passages: Passage[],
  quizAttempts: Record<string, QuizAttemptRecord>
): QuizScoreSummary[] {
  return passages
    .map((passage) => {
      const attempt = quizAttempts[passage.id];
      if (!attempt?.submitted || attempt.total <= 0) return null;
      const percentage = Math.round((attempt.score / attempt.total) * 100);
      return {
        passage,
        attempt,
        percentage,
        passed: percentage >= 75,
      };
    })
    .filter((item): item is QuizScoreSummary => item !== null)
    .sort((a, b) => {
      const timeA = a.attempt.completedAt
        ? new Date(a.attempt.completedAt).getTime()
        : 0;
      const timeB = b.attempt.completedAt
        ? new Date(b.attempt.completedAt).getTime()
        : 0;
      return timeB - timeA;
    });
}

export function getRecommendedLessons(input: {
  passages: Passage[];
  passageProgress: Record<string, PassageProgress>;
  preferredLevel?: DifficultyLevel;
  weakestSkill?: ComprehensionSkill;
  excludeId?: string;
  limit?: number;
}): RecommendedLesson[] {
  const {
    passages,
    passageProgress,
    preferredLevel,
    weakestSkill,
    excludeId,
    limit = 3,
  } = input;

  const candidates = passages.filter((p) => p.id !== excludeId);

  const scored = candidates.map((passage) => {
    const progress = passageProgress[passage.id];
    let score = 0;
    let reason = 'Recommended Next';

    if (progress?.status === 'in_progress') {
      score += 65;
      reason = 'In Progress';
    } else if (!progress) {
      score += 25;
    } else if (progress.status === 'mastered') {
      score -= 35;
      reason = 'Review for Retention';
    }

    if (preferredLevel && passage.difficulty === preferredLevel) {
      score += 25;
      if (reason === 'Recommended Next') {
        reason = `Matches ${preferredLevel} track`;
      }
    }

    if (
      weakestSkill &&
      passage.questions.some((q) => q.skill === weakestSkill)
    ) {
      score += 18;
      if (reason === 'Recommended Next') {
        reason = `Sharpens ${weakestSkill}`;
      }
    }

    return {
      passage,
      progress,
      reason,
      score,
      wordCount: getPassageWordCount(passage),
    };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ passage, progress, reason, wordCount }) => ({
      passage,
      progress,
      reason,
      wordCount,
    }));
}

export function getDailyActivitySeries(
  dailyActivity: Record<string, DailyActivity>,
  days = 7,
  anchor: Date = new Date()
): DailyActivityDay[] {
  return getLastNDays(days, anchor).map((date) => {
    const entry = dailyActivity[date] ?? {
      date,
      minutesRead: 0,
      questionsAnswered: 0,
      questionsCorrect: 0,
      wordsReviewed: 0,
    };
    const weekdayLabel = new Date(`${date}T12:00:00`).toLocaleDateString(
      undefined,
      { weekday: 'short' }
    );
    const hasActivity =
      entry.minutesRead > 0 ||
      entry.questionsAnswered > 0 ||
      entry.wordsReviewed > 0;

    return {
      ...entry,
      weekdayLabel,
      hasActivity,
    };
  });
}
