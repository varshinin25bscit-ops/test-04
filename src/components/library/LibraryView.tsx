import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Clock,
  FilePlus2,
  Heart,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import type {
  DifficultyLevel,
  Passage,
  PassageCategory,
  PassageProgress,
  QuizAttemptRecord,
} from '../../types';
import {
  filterAndSortPassages,
  getCategoryCounts,
  getDifficultyCounts,
  getLibrarySummaryStats,
  LEVEL_PROGRESSION,
  READING_CATEGORIES,
  type LibraryCollectionFilter,
  type LibrarySortOption,
  type ReadTimeFilter,
} from '../../utils/libraryHelpers';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { PageHeader } from '../layout/PageHeader';
import { ReadingCard } from './ReadingCard';

interface LibraryViewProps {
  passages: Passage[];
  passageProgress: Record<string, PassageProgress>;
  quizAttempts: Record<string, QuizAttemptRecord>;
  bookmarkedIds: string[];
  favoriteIds: string[];
  onToggleBookmark: (passageId: string) => void;
  onToggleFavorite: (passageId: string) => void;
  onOpenPassage: (passageId: string) => void;
  onDeleteCustomPassage: (passageId: string) => void;
  onOpenImport: () => void;
}

const CATEGORIES: Array<'All' | PassageCategory> = [
  'All',
  ...READING_CATEGORIES,
];

const DIFFICULTIES: Array<'All' | DifficultyLevel> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

const READ_TIME_OPTIONS: Array<{ id: ReadTimeFilter; label: string }> = [
  { id: 'all', label: 'Any' },
  { id: 'quick', label: '≤ 4m' },
  { id: 'standard', label: '5–6m' },
  { id: 'deep', label: '7m+' },
];

const SUGGESTED_KEYWORDS = [
  'biomimicry',
  'sleep',
  'climate',
  'memory',
  'time',
  'algorithms',
];

export function LibraryView({
  passages,
  passageProgress,
  quizAttempts,
  bookmarkedIds,
  favoriteIds,
  onToggleBookmark,
  onToggleFavorite,
  onOpenPassage,
  onDeleteCustomPassage,
  onOpenImport,
}: LibraryViewProps) {
  const [search, setSearch] = useState('');
  const [collection, setCollection] = useState<LibraryCollectionFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<'All' | PassageCategory>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | DifficultyLevel>('All');
  const [selectedStatus, setSelectedStatus] = useState<
    'All' | 'new' | 'in_progress' | 'mastered'
  >('All');
  const [readTime, setReadTime] = useState<ReadTimeFilter>('all');
  const [sortBy, setSortBy] = useState<LibrarySortOption>('recommended');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  const categoryCounts = useMemo(() => getCategoryCounts(passages), [passages]);
  const difficultyCounts = useMemo(() => getDifficultyCounts(passages), [passages]);
  const summaryStats = useMemo(
    () => getLibrarySummaryStats(passages, passageProgress),
    [passages, passageProgress]
  );

  const bookmarkedCount = useMemo(
    () => passages.filter((p) => bookmarkedIds.includes(p.id)).length,
    [passages, bookmarkedIds]
  );
  const favoriteCount = useMemo(
    () => passages.filter((p) => favoriteIds.includes(p.id)).length,
    [passages, favoriteIds]
  );

  const filtered = useMemo(
    () =>
      filterAndSortPassages({
        passages,
        passageProgress,
        bookmarkedIds,
        favoriteIds,
        collection,
        search,
        category: selectedCategory,
        difficulty: selectedDifficulty,
        status: selectedStatus,
        readTime,
        sortBy,
      }),
    [
      passages,
      passageProgress,
      bookmarkedIds,
      favoriteIds,
      collection,
      search,
      selectedCategory,
      selectedDifficulty,
      selectedStatus,
      readTime,
      sortBy,
    ]
  );

  const hasActiveFilters =
    collection !== 'all' ||
    search.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedDifficulty !== 'All' ||
    selectedStatus !== 'All' ||
    readTime !== 'all';

  const resetFilters = () => {
    setCollection('all');
    setSearch('');
    setSelectedCategory('All');
    setSelectedDifficulty('All');
    setSelectedStatus('All');
    setReadTime('all');
    setSortBy('recommended');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reading Curriculum"
        title="Comprehension Card Library"
        description="Browse categorized readings by topic, difficulty level, and estimated reading time. Every card includes inline vocabulary, evidence-linked checks, and summary rubrics."
        actions={
          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800"
          >
            <FilePlus2 className="h-4 w-4" />
            Import Your Own Text
          </button>
        }
      />

      {/* Library Summary Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 shadow-xs">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <p className="text-lg font-bold text-zinc-900 leading-none">
              {summaryStats.totalPassages}
            </p>
            <p className="mt-1 text-[11px] font-medium text-zinc-500">Reading Cards</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 shadow-xs">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="text-lg font-bold text-zinc-900 leading-none">
              {summaryStats.categoriesCovered}
            </p>
            <p className="mt-1 text-[11px] font-medium text-zinc-500">Topics Covered</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 shadow-xs">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <p className="text-lg font-bold text-zinc-900 leading-none">
              {summaryStats.totalMinutes}m
            </p>
            <p className="mt-1 text-[11px] font-medium text-zinc-500">Total Read Time</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 shadow-xs">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Target className="h-4 w-4" />
          </div>
          <div>
            <p className="text-lg font-bold text-zinc-900 leading-none">
              {summaryStats.masteredCount}/{summaryStats.totalPassages}
            </p>
            <p className="mt-1 text-[11px] font-medium text-zinc-500">Cards Mastered</p>
          </div>
        </div>
      </div>

      {/* Progressive Reading Level Track Cards */}
      <section aria-label="Reading comprehension levels" className="grid gap-3.5 md:grid-cols-3">
        {LEVEL_PROGRESSION.map((meta) => {
          const totalInLevel = difficultyCounts[meta.level];
          const masteredInLevel = passages.filter(
            (p) =>
              p.difficulty === meta.level &&
              passageProgress[p.id]?.status === 'mastered'
          ).length;
          const pct =
            totalInLevel > 0
              ? Math.round((masteredInLevel / totalInLevel) * 100)
              : 0;
          const isSelected = selectedDifficulty === meta.level;

          return (
            <button
              key={meta.level}
              type="button"
              onClick={() =>
                setSelectedDifficulty(isSelected ? 'All' : meta.level)
              }
              className={`group flex flex-col justify-between rounded-3xl border p-5 text-left transition ${
                isSelected
                  ? `ring-2 ring-indigo-500/70 shadow-md ${meta.borderColor} bg-white`
                  : 'border-zinc-200/90 bg-white shadow-xs hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={meta.badgeTone}>
                    {meta.level} · {meta.cefr}
                  </Badge>
                  <span className="text-[11px] font-semibold text-zinc-500">
                    {meta.targetWpm}
                  </span>
                </div>

                <h2 className="mt-3 text-base font-bold text-zinc-900">
                  {meta.tagline}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  {meta.description}
                </p>
                <p className="mt-2.5 text-[11px] font-semibold text-indigo-700">
                  {meta.questionFocus}
                </p>
              </div>

              <div className="mt-4 border-t border-zinc-100 pt-3">
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-zinc-600">
                  <span>
                    {masteredInLevel}/{totalInLevel} passages mastered
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${meta.accentGradient}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Filter & Layout Controls */}
      <div className="space-y-4 rounded-3xl border border-zinc-200/90 bg-white p-4 shadow-xs sm:p-5">
        {/* Collection Tabs: All / Bookmarked / Favourites */}
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-100 pb-3.5">
          <button
            type="button"
            onClick={() => setCollection('all')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              collection === 'all'
                ? 'bg-zinc-900 text-white shadow-xs'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            All Readings
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                collection === 'all' ? 'bg-white/20 text-white' : 'bg-white text-zinc-500'
              }`}
            >
              {passages.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setCollection('bookmarked')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              collection === 'bookmarked'
                ? 'bg-indigo-700 text-white shadow-xs'
                : 'bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${collection === 'bookmarked' ? 'fill-current' : ''}`} />
            Bookmarked
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                collection === 'bookmarked'
                  ? 'bg-white/20 text-white'
                  : 'bg-white text-indigo-700'
              }`}
            >
              {bookmarkedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setCollection('favorites')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              collection === 'favorites'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50/80 text-rose-700 hover:bg-rose-100'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${collection === 'favorites' ? 'fill-current' : ''}`} />
            Favourites
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                collection === 'favorites'
                  ? 'bg-white/20 text-white'
                  : 'bg-white text-rose-700'
              }`}
            >
              {favoriteCount}
            </span>
          </button>
        </div>

        {/* Search + Dropdowns + View Toggle */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles, topics, keywords, passages, or vocabulary..."
              className="w-full rounded-xl border border-zinc-200 bg-[#FAF8F5]/70 py-2.5 pr-9 pl-10 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-800"
                aria-label="Clear search query"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by status"
              value={selectedStatus}
              onChange={(e) =>
                setSelectedStatus(
                  e.target.value as 'All' | 'new' | 'in_progress' | 'mastered'
                )
              }
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 outline-none focus:border-indigo-500"
            >
              <option value="All">All Statuses</option>
              <option value="new">Unread</option>
              <option value="in_progress">In Progress</option>
              <option value="mastered">Mastered</option>
            </select>

            <select
              aria-label="Sort reading cards"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as LibrarySortOption)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 outline-none focus:border-indigo-500"
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="shortest">Sort: Shortest Read</option>
              <option value="longest">Sort: Longest Read</option>
              <option value="difficulty">Sort: Difficulty</option>
              <option value="title">Sort: A → Z</option>
            </select>

            <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-0.5">
              <button
                type="button"
                onClick={() => setLayout('grid')}
                className={`rounded-lg p-1.5 transition ${
                  layout === 'grid'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
                aria-label="Grid view"
                title="Grid card view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setLayout('list')}
                className={`rounded-lg p-1.5 transition ${
                  layout === 'list'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
                aria-label="List view"
                title="List card view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Categorized Topic Pills */}
        <div className="space-y-2.5 border-t border-zinc-100 pt-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((category) => {
              const count = categoryCounts[category];
              if (category === 'Custom' && count === 0 && selectedCategory !== 'Custom') {
                return null;
              }
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-indigo-700 text-white shadow-xs'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80 hover:text-zinc-950'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-zinc-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Suggested Keywords */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Keywords:
            </span>
            {SUGGESTED_KEYWORDS.map((kw) => {
              const active = search.trim().toLowerCase() === kw;
              return (
                <button
                  key={kw}
                  type="button"
                  onClick={() => setSearch(active ? '' : kw)}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                      : 'border-zinc-200 bg-[#FAF8F5] text-zinc-600 hover:border-indigo-300 hover:text-indigo-700'
                  }`}
                >
                  #{kw}
                </button>
              );
            })}
          </div>

          {/* Difficulty Pills + Reading Time Pills + Active Count */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                  Level:
                </span>
                {DIFFICULTIES.map((level) => {
                  const active = selectedDifficulty === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSelectedDifficulty(level)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900'
                      }`}
                    >
                      {level === 'All' ? 'All Levels' : level}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                  <Clock className="h-3 w-3" />
                  Time:
                </span>
                {READ_TIME_OPTIONS.map((opt) => {
                  const active = readTime === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setReadTime(opt.id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-indigo-700 bg-indigo-700 text-white'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-indigo-300 hover:text-indigo-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-zinc-500">
              <span>
                Showing <strong className="text-zinc-900">{filtered.length}</strong> of{' '}
                {passages.length} cards
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:text-indigo-900"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear all
                </button>
              )}
            </div>
          </div>

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-zinc-100 pt-2.5">
              <span className="mr-1 text-[11px] font-semibold text-zinc-400">
                Active filters:
              </span>
              {collection !== 'all' && (
                <button
                  type="button"
                  onClick={() => setCollection('all')}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    collection === 'bookmarked'
                      ? 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                      : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                  }`}
                >
                  {collection === 'bookmarked' ? 'Bookmarked' : 'Favourites'}
                  <X className="h-3 w-3" />
                </button>
              )}
              {search.trim() !== '' && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                >
                  Keyword: “{search.trim()}”
                  <X className="h-3 w-3" />
                </button>
              )}
              {selectedCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                >
                  Topic: {selectedCategory}
                  <X className="h-3 w-3" />
                </button>
              )}
              {selectedDifficulty !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedDifficulty('All')}
                  className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-800 hover:bg-zinc-200"
                >
                  Level: {selectedDifficulty}
                  <X className="h-3 w-3" />
                </button>
              )}
              {readTime !== 'all' && (
                <button
                  type="button"
                  onClick={() => setReadTime('all')}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                >
                  Time: {READ_TIME_OPTIONS.find((o) => o.id === readTime)?.label}
                  <X className="h-3 w-3" />
                </button>
              )}
              {selectedStatus !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedStatus('All')}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  Status: {selectedStatus.replace('_', ' ')}
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Card Grid / List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={
            collection === 'bookmarked' ? (
              <Bookmark className="h-6 w-6" />
            ) : collection === 'favorites' ? (
              <Heart className="h-6 w-6" />
            ) : (
              <BookOpen className="h-6 w-6" />
            )
          }
          title={
            collection === 'bookmarked'
              ? 'No bookmarked passages yet'
              : collection === 'favorites'
              ? 'No favourite passages yet'
              : 'No reading cards match these filters'
          }
          description={
            collection === 'bookmarked'
              ? 'Tap the bookmark icon on any reading card or inside the reader toolbar to save it for later.'
              : collection === 'favorites'
              ? 'Tap the heart icon on passages you enjoy most to build your personal favourites list.'
              : 'Try broadening your search, switching reading time back to Any, or clearing active topic and difficulty filters.'
          }
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
            >
              {collection === 'all' ? 'Reset Filters' : 'Browse All Readings'}
            </button>
          }
        />
      ) : layout === 'list' ? (
        <div className="space-y-3.5">
          {filtered.map((passage) => (
            <ReadingCard
              key={passage.id}
              passage={passage}
              progress={passageProgress[passage.id]}
              quizAttempt={quizAttempts[passage.id]}
              isBookmarked={bookmarkedIds.includes(passage.id)}
              isFavorite={favoriteIds.includes(passage.id)}
              layout="list"
              onOpen={onOpenPassage}
              onToggleBookmark={onToggleBookmark}
              onToggleFavorite={onToggleFavorite}
              onDeleteCustom={onDeleteCustomPassage}
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((passage) => (
            <ReadingCard
              key={passage.id}
              passage={passage}
              progress={passageProgress[passage.id]}
              quizAttempt={quizAttempts[passage.id]}
              isBookmarked={bookmarkedIds.includes(passage.id)}
              isFavorite={favoriteIds.includes(passage.id)}
              layout="grid"
              onOpen={onOpenPassage}
              onToggleBookmark={onToggleBookmark}
              onToggleFavorite={onToggleFavorite}
              onDeleteCustom={onDeleteCustomPassage}
            />
          ))}

          {/* Invite card to import personal material */}
          {!hasActiveFilters && (
            <button
              type="button"
              onClick={onOpenImport}
              className="group flex min-h-[280px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-zinc-300 bg-white/60 p-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 transition group-hover:scale-105 group-hover:bg-indigo-700 group-hover:text-white">
                <FilePlus2 className="h-6 w-6" />
              </div>
              <h3 className="font-editorial mt-4 text-xl font-bold text-zinc-900">
                Add Your Own Reading
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-zinc-500">
                Paste any essay, article, or textbook chapter to analyze readability and study with highlights and summary labs.
              </p>
              <span className="mt-4 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition group-hover:bg-indigo-700">
                Import Text →
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
