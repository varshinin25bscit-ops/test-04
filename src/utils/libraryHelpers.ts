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

export const READING_CATEGORIES: PassageCategory[] = [
  'Science',
  'Technology',
  'History',
  'Literature',
  'Environment',
  'Culture',
  'Health',
  'General Knowledge',
  'Custom',
];

export const CATEGORY_THEMES: Record<PassageCategory, CategoryTheme> = {
  Science: {
    gradient: 'from-indigo-900 via-indigo-700 to-sky-700',
    accentText: 'text-indigo-700',
    softBg: 'bg-indigo-50',
    borderAccent: 'hover:border-indigo-300',
    badgeTone: 'indigo',
  },
  Technology: {
    gradient: 'from-slate-900 via-blue-800 to-cyan-700',
    accentText: 'text-blue-700',
    softBg: 'bg-blue-50',
    borderAccent: 'hover:border-blue-300',
    badgeTone: 'indigo',
  },
  History: {
    gradient: 'from-amber-900 via-amber-700 to-orange-700',
    accentText: 'text-amber-800',
    softBg: 'bg-amber-50',
    borderAccent: 'hover:border-amber-300',
    badgeTone: 'amber',
  },
  Literature: {
    gradient: 'from-violet-900 via-purple-700 to-indigo-700',
    accentText: 'text-purple-700',
    softBg: 'bg-purple-50',
    borderAccent: 'hover:border-purple-300',
    badgeTone: 'indigo',
  },
  Environment: {
    gradient: 'from-emerald-900 via-emerald-700 to-teal-700',
    accentText: 'text-emerald-700',
    softBg: 'bg-emerald-50',
    borderAccent: 'hover:border-emerald-300',
    badgeTone: 'emerald',
  },
  Culture: {
    gradient: 'from-rose-900 via-rose-700 to-pink-700',
    accentText: 'text-rose-700',
    softBg: 'bg-rose-50',
    borderAccent: 'hover:border-rose-300',
    badgeTone: 'rose',
  },
  Health: {
    gradient: 'from-teal-900 via-teal-700 to-emerald-700',
    accentText: 'text-teal-700',
    softBg: 'bg-teal-50',
    borderAccent: 'hover:border-teal-300',
    badgeTone: 'emerald',
  },
  'General Knowledge': {
    gradient: 'from-orange-900 via-amber-700 to-yellow-700',
    accentText: 'text-amber-800',
    softBg: 'bg-amber-50',
    borderAccent: 'hover:border-amber-300',
    badgeTone: 'amber',
  },
  Custom: {
    gradient: 'from-zinc-900 via-zinc-700 to-amber-800',
    accentText: 'text-zinc-700',
    softBg: 'bg-zinc-100',
    borderAccent: 'hover:border-zinc-400',
    badgeTone: 'slate',
  },
};

export interface LevelProgressionMeta {
  level: DifficultyLevel;
  cefr: string;
  tagline: string;
  description: string;
  questionFocus: string;
  targetWpm: string;
  accentGradient: string;
  softBg: string;
  borderColor: string;
  badgeTone: 'emerald' | 'amber' | 'rose';
}

export const LEVEL_PROGRESSION: LevelProgressionMeta[] = [
  {
    level: 'Beginner',
    cefr: 'A2 – B1',
    tagline: 'Build Fluency & Core Recall',
    description:
      'Accessible essays with clear sentence structure, high-frequency vocabulary, and literal comprehension checks.',
    questionFocus: 'Main Idea · Explicit Facts · Basic Vocabulary',
    targetWpm: '140–180 WPM',
    accentGradient: 'from-emerald-600 to-teal-600',
    softBg: 'bg-emerald-50/70',
    borderColor: 'border-emerald-200',
    badgeTone: 'emerald',
  },
  {
    level: 'Intermediate',
    cefr: 'B2',
    tagline: 'Strengthen Inference & Logic',
    description:
      'Multi-paragraph analytical essays introducing nuanced arguments, academic terms, and claim verification.',
    questionFocus: 'Inference · Claim Checks · Context Vocab',
    targetWpm: '180–230 WPM',
    accentGradient: 'from-amber-500 to-orange-600',
    softBg: 'bg-amber-50/70',
    borderColor: 'border-amber-200',
    badgeTone: 'amber',
  },
  {
    level: 'Advanced',
    cefr: 'C1 – C2',
    tagline: 'Master Rhetoric & Synthesis',
    description:
      'Dense, cross-disciplinary arguments demanding critical evaluation of tone, structure, and competing evidence.',
    questionFocus: 'Structure & Tone · Evidence Critique · Synthesis',
    targetWpm: '230+ WPM',
    accentGradient: 'from-rose-600 to-indigo-700',
    softBg: 'bg-rose-50/70',
    borderColor: 'border-rose-200',
    badgeTone: 'rose',
  },
];

const DIFFICULTY_RANK: Record<DifficultyLevel, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

export function getDifficultyCounts(
  passages: Passage[]
): Record<DifficultyLevel, number> {
  return passages.reduce(
    (acc, p) => {
      acc[p.difficulty] += 1;
      return acc;
    },
    { Beginner: 0, Intermediate: 0, Advanced: 0 }
  );
}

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
    Science: 0,
    Technology: 0,
    History: 0,
    Literature: 0,
    Environment: 0,
    Culture: 0,
    Health: 0,
    'General Knowledge': 0,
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

export type LibraryCollectionFilter = 'all' | 'bookmarked' | 'favorites';

export function filterAndSortPassages(input: {
  passages: Passage[];
  passageProgress: Record<string, PassageProgress>;
  bookmarkedIds?: string[];
  favoriteIds?: string[];
  collection?: LibraryCollectionFilter;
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
    bookmarkedIds = [],
    favoriteIds = [],
    collection = 'all',
    search,
    category,
    difficulty,
    status,
    readTime,
    sortBy,
  } = input;

  const query = search.trim().toLowerCase();
  const tokens = query ? query.split(/\s+/).filter(Boolean) : [];

  const filtered = passages.filter((p) => {
    if (collection === 'bookmarked' && !bookmarkedIds.includes(p.id)) return false;
    if (collection === 'favorites' && !favoriteIds.includes(p.id)) return false;
    if (category !== 'All' && p.category !== category) return false;
    if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
    if (!matchesReadTime(p.estimatedMinutes, readTime)) return false;

    const currentStatus = passageProgress[p.id]?.status ?? 'new';
    if (status !== 'All' && currentStatus !== status) return false;

    if (tokens.length === 0) return true;

    const searchableText = [
      p.title,
      p.subtitle,
      p.author,
      p.category,
      p.difficulty,
      p.cefr,
      ...p.paragraphs,
      ...p.keyTakeaways,
      ...p.vocabulary.flatMap((v) => [v.word, v.definition, ...v.synonyms]),
    ]
      .join(' ')
      .toLowerCase();

    return tokens.every((token) => searchableText.includes(token));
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
