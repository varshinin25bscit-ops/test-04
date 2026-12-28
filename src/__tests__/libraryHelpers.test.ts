import { describe, expect, it } from 'vitest';
import { CURATED_PASSAGES } from '../data/passages';
import {
  CATEGORY_THEMES,
  filterAndSortPassages,
  getCategoryCounts,
  getDifficultyCounts,
  getLibrarySummaryStats,
  LEVEL_PROGRESSION,
  matchesReadTime,
} from '../utils/libraryHelpers';

describe('Reading library helpers', () => {
  it('defines themes for every passage category', () => {
    for (const passage of CURATED_PASSAGES) {
      expect(CATEGORY_THEMES[passage.category]).toBeDefined();
      expect(CATEGORY_THEMES[passage.category].gradient.length).toBeGreaterThan(0);
    }
  });

  it('computes accurate category counts and summary statistics', () => {
    const counts = getCategoryCounts(CURATED_PASSAGES);
    expect(counts.All).toBe(CURATED_PASSAGES.length);
    expect(counts.Science).toBe(1);
    expect(counts.Technology).toBe(1);
    expect(counts.History).toBe(1);
    expect(counts.Literature).toBe(1);
    expect(counts.Environment).toBe(2);
    expect(counts.Culture).toBe(1);
    expect(counts.Health).toBe(2);
    expect(counts['General Knowledge']).toBe(1);

    const levels = getDifficultyCounts(CURATED_PASSAGES);
    expect(levels.Beginner).toBe(3);
    expect(levels.Intermediate).toBe(4);
    expect(levels.Advanced).toBe(3);
    expect(LEVEL_PROGRESSION.map((m) => m.level)).toEqual([
      'Beginner',
      'Intermediate',
      'Advanced',
    ]);

    const stats = getLibrarySummaryStats(CURATED_PASSAGES, {
      [CURATED_PASSAGES[0].id]: {
        passageId: CURATED_PASSAGES[0].id,
        status: 'mastered',
        timeSpentSeconds: 300,
        readingCompleted: true,
        lastReadAt: '2026-12-28T10:00:00Z',
      },
    });
    expect(stats.totalPassages).toBe(CURATED_PASSAGES.length);
    expect(stats.masteredCount).toBe(1);
    expect(stats.categoriesCovered).toBeGreaterThanOrEqual(5);
    expect(stats.totalMinutes).toBeGreaterThan(0);
  });

  it('matches reading time buckets correctly', () => {
    expect(matchesReadTime(4, 'quick')).toBe(true);
    expect(matchesReadTime(5, 'quick')).toBe(false);
    expect(matchesReadTime(5, 'standard')).toBe(true);
    expect(matchesReadTime(6, 'standard')).toBe(true);
    expect(matchesReadTime(7, 'deep')).toBe(true);
    expect(matchesReadTime(6, 'deep')).toBe(false);
    expect(matchesReadTime(10, 'all')).toBe(true);
  });

  it('filters by search, vocabulary term, category, difficulty, and sorts cleanly', () => {
    const byVocab = filterAndSortPassages({
      passages: CURATED_PASSAGES,
      passageProgress: {},
      search: 'biomimicry',
      category: 'All',
      difficulty: 'All',
      status: 'All',
      readTime: 'all',
      sortBy: 'recommended',
    });
    expect(byVocab.length).toBe(1);
    expect(byVocab[0].id).toBe('biomimicry-cities');

    // Multi-word full-text & synonym search
    const byFullText = filterAndSortPassages({
      passages: CURATED_PASSAGES,
      passageProgress: {},
      search: 'greenwich longitude',
      category: 'All',
      difficulty: 'All',
      status: 'All',
      readTime: 'quick',
      sortBy: 'recommended',
    });
    expect(byFullText.length).toBe(1);
    expect(byFullText[0].id).toBe('time-zones-world');

    const bySynonym = filterAndSortPassages({
      passages: CURATED_PASSAGES,
      passageProgress: {},
      search: 'homeostasis',
      category: 'All',
      difficulty: 'All',
      status: 'All',
      readTime: 'all',
      sortBy: 'recommended',
    });
    expect(bySynonym.some((p) => p.id === 'biomimicry-cities')).toBe(true);

    const byShortest = filterAndSortPassages({
      passages: CURATED_PASSAGES,
      passageProgress: {},
      search: '',
      category: 'All',
      difficulty: 'All',
      status: 'All',
      readTime: 'all',
      sortBy: 'shortest',
    });
    expect(byShortest[0].estimatedMinutes).toBeLessThanOrEqual(
      byShortest[byShortest.length - 1].estimatedMinutes
    );

    const byRecommended = filterAndSortPassages({
      passages: CURATED_PASSAGES,
      passageProgress: {
        [CURATED_PASSAGES[2].id]: {
          passageId: CURATED_PASSAGES[2].id,
          status: 'in_progress',
          timeSpentSeconds: 45,
          readingCompleted: false,
          lastReadAt: '2026-12-28T11:00:00Z',
        },
        [CURATED_PASSAGES[0].id]: {
          passageId: CURATED_PASSAGES[0].id,
          status: 'mastered',
          timeSpentSeconds: 300,
          readingCompleted: true,
          lastReadAt: '2026-12-28T09:00:00Z',
        },
      },
      search: '',
      category: 'All',
      difficulty: 'All',
      status: 'All',
      readTime: 'all',
      sortBy: 'recommended',
    });
    expect(byRecommended[0].id).toBe(CURATED_PASSAGES[2].id);
    expect(byRecommended[byRecommended.length - 1].id).toBe(CURATED_PASSAGES[0].id);

    // Filter by Bookmarked and Favourites collections
    const bookmarkedOnly = filterAndSortPassages({
      passages: CURATED_PASSAGES,
      passageProgress: {},
      bookmarkedIds: [CURATED_PASSAGES[1].id, CURATED_PASSAGES[3].id],
      favoriteIds: [CURATED_PASSAGES[3].id],
      collection: 'bookmarked',
      search: '',
      category: 'All',
      difficulty: 'All',
      status: 'All',
      readTime: 'all',
      sortBy: 'recommended',
    });
    expect(bookmarkedOnly.map((p) => p.id)).toEqual([
      CURATED_PASSAGES[1].id,
      CURATED_PASSAGES[3].id,
    ]);

    const favoritesOnly = filterAndSortPassages({
      passages: CURATED_PASSAGES,
      passageProgress: {},
      bookmarkedIds: [CURATED_PASSAGES[1].id, CURATED_PASSAGES[3].id],
      favoriteIds: [CURATED_PASSAGES[3].id],
      collection: 'favorites',
      search: '',
      category: 'All',
      difficulty: 'All',
      status: 'All',
      readTime: 'all',
      sortBy: 'recommended',
    });
    expect(favoritesOnly.map((p) => p.id)).toEqual([CURATED_PASSAGES[3].id]);
  });
});
