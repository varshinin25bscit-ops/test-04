import type {
  DifficultyLevel,
  Passage,
  PassageCategory,
  PassageProgress,
} from '../types';

export type ReadTimeFilter = 'all' | 'quick' | 'standard' | 'deep';
export type LibrarySortOption =
  | 'recommended'
  | 'shortest'
  | 'longest'
  | 'difficulty'
  | 'title';

export interface CategoryTheme {
  gradient: string;
  accentText: string;
  softBg: string;
  borderAccent: string;
  badgeTone: 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';
}

export const CATEGORY_THEMES: Record<PassageCategory, CategoryTheme> = {
  'Science & Tech': {
    gradient: 'from-indigo-900 via-indigo-700 to-sky-700',
    accentText: 'text-indigo-700',
    softBg: 'bg-indigo-50',
    borderAccent: 'hover:border-indigo-300',
    badgeTone: 'indigo',
  },
  Psychology: {
    gradient: 'from-violet-900 via-purple-700 to-fuchsia-700',
    accentText: 'text-purple-700',
    softBg: 'bg-purple-50',
    borderAccent: 'hover:border-purple-300',
    badgeTone: 'indigo',
  },
  'History & Economics': {
    gradient: 'from-amber-900 via-amber-700 to-orange-700',
    accentText: 'text-amber-800',
    softBg: 'bg-amber-50',
    borderAccent: 'hover:border-amber-300',
    badgeTone: 'amber',
  },
  Environment: {
    gradient: 'from-emerald-900 via-emerald-700 to-teal-700',
    accentText: 'text-emerald-700',
    softBg: 'bg-emerald-50',
    borderAccent: 'hover:border-emerald-300',
    badgeTone: 'emerald',
  },
  'Literature & Culture': {
    gradient: 'from-rose-900 via-rose-700 to-pink-700',
    accentText: 'text-rose-700',
    softBg: 'bg-rose-50',
    borderAccent: 'hover:border-rose-300',
    badgeTone: 'rose',
  },
  Philosophy: {
    gradient: 'from-slate-900 via-zinc-800 to-indigo-900',
    accentText: 'text-slate-700',
    softBg: 'bg-slate-100',
    borderAccent: 'hover:border-slate-400',
    badgeTone: 'slate',
  },
  Custom: {
    gradient: 'from-zinc-900 via-zinc-700 to-amber-800',
    accentText: 'text-zinc-700',
    softBg: 'bg-zinc-100',
    borderAccent: 'hover:border-zinc-400',
    badgeTone: 'slate',
  },
};

const DIFFICULTY_RANK: Record<DifficultyLevel, number> = {
  Foundational: 1,
  Intermediate: 2,
  Advanced: 3,
};

export function getDifficultyRank(level: DifficultyLevel): number {
  return DIFFICULTY_RANK[level];
}

export function matchesReadTime(
  estimatedMinutes: number,
  filter: ReadTimeFilter
): boolean {
  if (filter === 'all') return true;
  if (filter === 'quick') return estimatedMinutes <= 4;
  if (filter === 'standard') return estimatedMinutes >= 5 && estimatedMinutes <= 6;
  return estimatedMinutes >= 7;
}

export function getCategoryCounts(
  passages: Passage[]
): Record<'All' | PassageCategory, number> {
  const counts: Record<'All' | PassageCategory, number> = {
    All: passages.length,
    'Science & Tech': 0,
    Psychology: 0,
    'History & Economics': 0,
    Environment: 0,
    'Literature & Culture': 0,
    Philosophy: 0,
    Custom: 0,
  };

  for (const p of passages) {
    counts[p.category] += 1;
  }
  return counts;
}

export function getLibrarySummaryStats(
  passages: Passage[],
  passageProgress: Record<string, PassageProgress>
) {
  const totalPassages = passages.length;
  const totalMinutes = passages.reduce((sum, p) => sum + p.estimatedMinutes, 0);
  const categoriesCovered = new Set(passages.map((p) => p.category)).size;
  const masteredCount = passages.filter(
    (p) => passageProgress[p.id]?.status === 'mastered'
  ).length;
  const totalQuestions = passages.reduce((sum, p) => sum + p.questions.length, 0);

  return {
    totalPassages,
    totalMinutes,
    categoriesCovered,
    masteredCount,
    totalQuestions,
  };
}

export function filterAndSortPassages(input: {
  passages: Passage[];
  passageProgress: Record<string, PassageProgress>;
  search: string;
  category: 'All' | PassageCategory;
  difficulty: 'All' | DifficultyLevel;
  status: 'All' | 'new' | 'in_progress' | 'mastered';
  readTime: ReadTimeFilter;
  sortBy: LibrarySortOption;
}): Passage[] {
  const {
    passages,
    passageProgress,
    search,
    category,
    difficulty,
    status,
    readTime,
    sortBy,
  } = input;

  const query = search.trim().toLowerCase();

  const filtered = passages.filter((p) => {
    if (category !== 'All' && p.category !== category) return false;
    if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
    if (!matchesReadTime(p.estimatedMinutes, readTime)) return false;

    const currentStatus = passageProgress[p.id]?.status ?? 'new';
    if (status !== 'All' && currentStatus !== status) return false;

    if (!query) return true;
    return (
      p.title.toLowerCase().includes(query) ||
      p.subtitle.toLowerCase().includes(query) ||
      p.author.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.vocabulary.some((v) => v.word.toLowerCase().includes(query))
    );
  });

  const sorted = [...filtered];
  if (sortBy === 'shortest') {
    sorted.sort((a, b) => a.estimatedMinutes - b.estimatedMinutes);
  } else if (sortBy === 'longest') {
    sorted.sort((a, b) => b.estimatedMinutes - a.estimatedMinutes);
  } else if (sortBy === 'difficulty') {
    sorted.sort(
      (a, b) =>
        getDifficultyRank(a.difficulty) - getDifficultyRank(b.difficulty) ||
        a.estimatedMinutes - b.estimatedMinutes
    );
  } else if (sortBy === 'title') {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    // recommended: in_progress first, then unread, then mastered
    const statusOrder = { in_progress: 0, new: 1, mastered: 2 };
    sorted.sort((a, b) => {
      const sA = passageProgress[a.id]?.status ?? 'new';
      const sB = passageProgress[b.id]?.status ?? 'new';
      return statusOrder[sA] - statusOrder[sB];
    });
  }

  return sorted;
}
