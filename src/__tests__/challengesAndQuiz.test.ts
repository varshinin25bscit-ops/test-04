import { describe, expect, it } from 'vitest';
import { CURATED_PASSAGES } from '../data/passages';
import type { ReadoraState } from '../types';
import {
  calculateBasePoints,
  getAchievementBadges,
  getDailyChallenges,
  getLearnerLevel,
} from '../utils/challenges';
import { buildQuizResultDetail } from '../utils/quizResults';

function createSampleState(): ReadoraState {
  return {
    customPassages: [],
    passageProgress: {
      [CURATED_PASSAGES[0].id]: {
        passageId: CURATED_PASSAGES[0].id,
        status: 'mastered',
        timeSpentSeconds: 360,
        readingCompleted: true,
        wpm: 200,
        lastReadAt: '2026-12-28T10:00:00Z',
      },
    },
    bookmarkedPassageIds: [CURATED_PASSAGES[0].id, CURATED_PASSAGES[1].id],
    favoritePassageIds: [CURATED_PASSAGES[0].id],
    highlights: [
      {
        id: 'h1',
        passageId: CURATED_PASSAGES[0].id,
        paragraphIndex: 0,
        selectedText: 'biomimicry',
        color: 'amber',
        note: 'Core term',
        createdAt: '2026-12-28T10:00:00Z',
      },
    ],
    quizAttempts: {
      [CURATED_PASSAGES[0].id]: {
        passageId: CURATED_PASSAGES[0].id,
        answers: {
          [CURATED_PASSAGES[0].questions[0].id]:
            CURATED_PASSAGES[0].questions[0].correctIndex,
          [CURATED_PASSAGES[0].questions[1].id]:
            (CURATED_PASSAGES[0].questions[1].correctIndex + 1) % 4,
          [CURATED_PASSAGES[0].questions[2].id]:
            CURATED_PASSAGES[0].questions[2].correctIndex,
        },
        submitted: true,
        score: 2,
        total: CURATED_PASSAGES[0].questions.length,
        completedAt: '2026-12-28T10:05:00Z',
      },
    },
    summaries: {},
    flashcards: [],
    dailyActivity: {
      '2026-12-28': {
        date: '2026-12-28',
        minutesRead: 22,
        questionsAnswered: 5,
        questionsCorrect: 4,
        wordsReviewed: 4,
      },
    },
    dailyGoalMinutes: 20,
    readerSettings: {
      theme: 'paper',
      font: 'serif',
      fontSize: 18,
      lineHeight: 1.75,
      width: 'balanced',
      focusMode: false,
      showVocabUnderlines: true,
    },
    claimedRewards: {},
    bonusPoints: 50,
  };
}

describe('Daily challenges, points, and badges', () => {
  it('calculates points and learner rank progression', () => {
    const state = createSampleState();
    const pts = calculateBasePoints(state, CURATED_PASSAGES);
    expect(pts).toBeGreaterThan(200);
    const level = getLearnerLevel(pts);
    expect(level.level).toBeGreaterThanOrEqual(2);
    expect(level.progressPct).toBeGreaterThanOrEqual(0);
    expect(level.progressPct).toBeLessThanOrEqual(100);
  });

  it('evaluates daily challenge completion and achievement badges', () => {
    const state = createSampleState();
    const anchor = new Date('2026-12-28T15:00:00');
    const daily = getDailyChallenges(state, anchor);
    expect(daily.length).toBe(3);
    expect(daily.every((c) => c.completed)).toBe(true);

    const badges = getAchievementBadges(state, CURATED_PASSAGES, anchor);
    expect(badges.find((b) => b.id === 'badge-first-step')?.unlocked).toBe(true);
    expect(badges.find((b) => b.id === 'badge-curator')?.unlocked).toBe(true);
  });
});

describe('Quiz results diagnostic builder', () => {
  it('computes correct, incorrect, skipped counts, percentage, and improvement tips', () => {
    const state = createSampleState();
    const passage = CURATED_PASSAGES[0];
    const attempt = state.quizAttempts[passage.id];
    const detail = buildQuizResultDetail(passage, attempt);

    expect(detail.correctCount).toBe(2);
    expect(detail.incorrectCount).toBe(1);
    expect(detail.skippedCount).toBe(passage.questions.length - 3);
    expect(detail.percentage).toBe(
      Math.round((2 / passage.questions.length) * 100)
    );
    expect(detail.suggestions.length).toBeGreaterThanOrEqual(1);
    expect(detail.items.length).toBe(passage.questions.length);
  });
});
