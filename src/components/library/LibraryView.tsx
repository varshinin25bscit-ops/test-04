import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FilePlus2,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  DifficultyLevel,
  Passage,
  PassageCategory,
  PassageProgress,
  QuizAttemptRecord,
} from '../../types';
import { getPassageWordCount } from '../../utils/readingMetrics';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { PageHeader } from '../layout/PageHeader';

interface LibraryViewProps {
  passages: Passage[];
  passageProgress: Record<string, PassageProgress>;
  quizAttempts: Record<string, QuizAttemptRecord>;
  onOpenPassage: (passageId: string) => void;
  onDeleteCustomPassage: (passageId: string) => void;
  onOpenImport: () => void;
}

const CATEGORIES: Array<'All' | PassageCategory> = [
  'All',
  'Science & Tech',
  'Psychology',
  'History & Economics',
  'Environment',
  'Literature & Culture',
  'Philosophy',
  'Custom',
];

const DIFFICULTIES: Array<'All' | DifficultyLevel> = [
  'All',
  'Foundational',
  'Intermediate',
  'Advanced',
];

export function LibraryView({
  passages,
  passageProgress,
  quizAttempts,
  onOpenPassage,
  onDeleteCustomPassage,
  onOpenImport,
}: LibraryViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | PassageCategory>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | DifficultyLevel>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | 'new' | 'in_progress' | 'mastered'>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return passages.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedDifficulty !== 'All' && p.difficulty !== selectedDifficulty) return false;

      const status = passageProgress[p.id]?.status ?? 'new';
      if (selectedStatus !== 'All' && status !== selectedStatus) return false;

      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [passages, passageProgress, search, selectedCategory, selectedDifficulty, selectedStatus]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reading Curriculum"
        title="Passage Library"
        description="Explore curated multi-discipline readings with inline vocabulary, evidence checks, and synthesis labs—or import your own material."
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

      {/* Filter Controls */}
      <div className="space-y-3 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search passages by title, topic, or author..."
              className="w-full rounded-xl border border-zinc-200 bg-[#FAF8F5]/70 py-2 pr-4 pl-10 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by difficulty"
              value={selectedDifficulty}
              onChange={(e) =>
                setSelectedDifficulty(e.target.value as 'All' | DifficultyLevel)
              }
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 outline-none focus:border-indigo-500"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Levels' : d}
                </option>
              ))}
            </select>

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
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-indigo-700 text-white shadow-xs'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80 hover:text-zinc-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No passages match these filters"
          description="Try clearing your search query or switching to All Categories and All Levels."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
                setSelectedDifficulty('All');
                setSelectedStatus('All');
              }}
              className="rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((passage) => {
            const progress = passageProgress[passage.id];
            const attempt = quizAttempts[passage.id];
            const wordCount = getPassageWordCount(passage);

            return (
              <article
                key={passage.id}
                className="group flex flex-col justify-between rounded-3xl border border-zinc-200/90 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="indigo">{passage.category}</Badge>
                      <Badge
                        tone={
                          passage.difficulty === 'Foundational'
                            ? 'emerald'
                            : passage.difficulty === 'Intermediate'
                            ? 'amber'
                            : 'rose'
                        }
                      >
                        {passage.difficulty} · {passage.cefr}
                      </Badge>
                    </div>
                    {passage.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomPassage(passage.id)}
                        className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${passage.title}`}
                        title="Delete custom passage"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="font-editorial mt-3 text-xl font-semibold leading-snug text-zinc-900 group-hover:text-indigo-700">
                    {passage.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-zinc-600">
                    {passage.subtitle}
                  </p>
                </div>

                <div className="mt-5 border-t border-zinc-100 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {passage.estimatedMinutes} min · {wordCount} words
                    </span>
                    {progress?.status === 'mastered' ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mastered {attempt?.submitted ? `(${attempt.score}/${attempt.total})` : ''}
                      </span>
                    ) : progress?.status === 'in_progress' ? (
                      <span className="font-semibold text-amber-700">
                        In Progress
                        {attempt?.submitted ? ` · ${attempt.score}/${attempt.total}` : ''}
                      </span>
                    ) : (
                      <span>{passage.questions.length} checks</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenPassage(passage.id)}
                    className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition group-hover:bg-indigo-700"
                  >
                    {progress ? 'Continue Studying' : 'Read & Analyze'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
