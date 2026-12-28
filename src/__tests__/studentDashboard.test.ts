import { describe, expect, it } from 'vitest';
import { CURATED_PASSAGES } from '../data/passages';
import {
  getCompletedReadingCards,
  getDailyActivitySeries,
  getQuizScoreRecords,
  getRecommendedLessons,
} from '../utils/studentDashboard';

describe('Student dashboard data helpers', () => {
  it('returns completed reading cards sorted by recency', () => {
    const cards = getCompletedReadingCards(
      CURATED_PASSAGES,
      {
        [CURATED_PASSAGES[0].id]: {
          passageId: CURATED_PASSAGES[0].id,
          status: 'mastered',
          timeSpentSeconds: 300,
          readingCompleted: true,
          wpm: 210,
          lastReadAt: '2026-12-27T10:00:00Z',
        },
        [CURATED_PASSAGES[1].id]: {
          passageId: CURATED_PASSAGES[1].id,
          status: 'in_progress',
          timeSpentSeconds: 90,
          readingCompleted: false,
          lastReadAt: '2026-12-28T09:00:00Z',
        },
        [CURATED_PASSAGES[3].id]: {
          passageId: CURATED_PASSAGES[3].id,
          status: 'in_progress',
          timeSpentSeconds: 240,
          readingCompleted: true,
          wpm: 185,
          lastReadAt: '2026-12-28T11:00:00Z',
        },
      },
      {}
    );

    expect(cards.map((c) => c.passage.id)).toEqual([
      CURATED_PASSAGES[3].id,
      CURATED_PASSAGES[0].id,
    ]);
  });

  it('summarizes submitted quiz scores with pass status and ordering', () => {
    const scores = getQuizScoreRecords(CURATED_PASSAGES, {
      [CURATED_PASSAGES[0].id]: {
        passageId: CURATED_PASSAGES[0].id,
        answers: {},
        submitted: true,
        score: 4,
        total: 5,
        completedAt: '2026-12-28T12:00:00Z',
      },
      [CURATED_PASSAGES[1].id]: {
        passageId: CURATED_PASSAGES[1].id,
        answers: {},
        submitted: true,
        score: 2,
        total: 5,
        completedAt: '2026-12-27T12:00:00Z',
      },
      [CURATED_PASSAGES[2].id]: {
        passageId: CURATED_PASSAGES[2].id,
        answers: {},
        submitted: false,
        score: 0,
        total: 5,
      },
    });

    expect(scores.length).toBe(2);
    expect(scores[0].passage.id).toBe(CURATED_PASSAGES[0].id);
    expect(scores[0].percentage).toBe(80);
    expect(scores[0].passed).toBe(true);
    expect(scores[1].percentage).toBe(40);
    expect(scores[1].passed).toBe(false);
  });

  it('recommends lessons prioritizing in-progress and preferred difficulty', () => {
    const recommendations = getRecommendedLessons({
      passages: CURATED_PASSAGES,
      passageProgress: {
        [CURATED_PASSAGES[0].id]: {
          passageId: CURATED_PASSAGES[0].id,
          status: 'mastered',
          timeSpentSeconds: 300,
          readingCompleted: true,
          lastReadAt: '2026-12-27T10:00:00Z',
        },
        [CURATED_PASSAGES[4].id]: {
          passageId: CURATED_PASSAGES[4].id,
          status: 'in_progress',
          timeSpentSeconds: 60,
          readingCompleted: false,
          lastReadAt: '2026-12-28T10:00:00Z',
        },
      },
      preferredLevel: 'Advanced',
      weakestSkill: 'Inference',
      excludeId: CURATED_PASSAGES[1].id,
      limit: 3,
    });

    expect(recommendations.length).toBe(3);
    expect(recommendations[0].passage.id).toBe(CURATED_PASSAGES[4].id);
    expect(recommendations[0].reason).toBe('In Progress');
    expect(
      recommendations.some((r) => r.passage.id === CURATED_PASSAGES[1].id)
    ).toBe(false);
  });

  it('builds a 7-day daily activity series', () => {
    const series = getDailyActivitySeries(
      {
        '2026-12-28': {
          date: '2026-12-28',
          minutesRead: 14.5,
          questionsAnswered: 5,
          questionsCorrect: 4,
          wordsReviewed: 6,
        },
      },
      7,
      new Date('2026-12-28T14:00:00')
    );

    expect(series.length).toBe(7);
    expect(series[6].minutesRead).toBe(14.5);
    expect(series[6].hasActivity).toBe(true);
    expect(series[0].hasActivity).toBe(false);
  });
});
