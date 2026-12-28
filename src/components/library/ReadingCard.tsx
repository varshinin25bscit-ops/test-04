import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  FlaskConical,
  Globe,
  Heart,
  HeartPulse,
  Landmark,
  Leaf,
  Lightbulb,
  Target,
  Trash2,
} from 'lucide-react';
import type {
  DifficultyLevel,
  Passage,
  PassageCategory,
  PassageProgress,
  QuizAttemptRecord,
} from '../../types';
import { CATEGORY_THEMES, getDifficultyRank } from '../../utils/libraryHelpers';
import { getPassageWordCount } from '../../utils/readingMetrics';
import { Badge } from '../common/Badge';

interface ReadingCardProps {
  passage: Passage;
  progress?: PassageProgress;
  quizAttempt?: QuizAttemptRecord;
  isBookmarked?: boolean;
  isFavorite?: boolean;
  layout?: 'grid' | 'list';
  onOpen: (passageId: string) => void;
  onToggleBookmark?: (passageId: string) => void;
  onToggleFavorite?: (passageId: string) => void;
  onDeleteCustom?: (passageId: string) => void;
}

const CATEGORY_ICONS: Record<PassageCategory, typeof Cpu> = {
  Science: FlaskConical,
  Technology: Cpu,
  History: Landmark,
  Literature: BookOpen,
  Environment: Leaf,
  Culture: Globe,
  Health: HeartPulse,
  'General Knowledge': Lightbulb,
  Custom: FileText,
};

function DifficultyMeter({ level }: { level: DifficultyLevel }) {
  const rank = getDifficultyRank(level);
  const barActive =
    level === 'Beginner'
      ? 'bg-emerald-500'
      : level === 'Intermediate'
      ? 'bg-amber-500'
      : 'bg-rose-500';

  return (
    <span className="inline-flex items-center gap-1.5" title={`Difficulty: ${level}`}>
      <span className="inline-flex items-end gap-0.5">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={`w-1 rounded-full ${
              step === 1 ? 'h-2' : step === 2 ? 'h-2.5' : 'h-3.5'
            } ${step <= rank ? barActive : 'bg-zinc-200'}`}
          />
        ))}
      </span>
      <span className="text-xs font-semibold text-zinc-700">{level}</span>
    </span>
  );
}

export function ReadingCard({
  passage,
  progress,
  quizAttempt,
  isBookmarked = false,
  isFavorite = false,
  layout = 'grid',
  onOpen,
  onToggleBookmark,
  onToggleFavorite,
  onDeleteCustom,
}: ReadingCardProps) {
  const theme = CATEGORY_THEMES[passage.category];
  const Icon = CATEGORY_ICONS[passage.category];
  const wordCount = getPassageWordCount(passage);
  const status = progress?.status ?? 'new';
  const uniqueSkills = Array.from(new Set(passage.questions.map((q) => q.skill)));

  if (layout === 'list') {
    return (
      <article
        className={`group flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200/90 bg-white p-4 shadow-xs transition hover:shadow-md sm:flex-row sm:items-center ${theme.borderAccent}`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div
            className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-xs ${theme.gradient}`}
          >
            <Icon className="h-6 w-6 opacity-95" />
            <span className="mt-1 text-[10px] font-bold tracking-wider opacity-90">
              {passage.cefr}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={theme.badgeTone}>{passage.category}</Badge>
              <DifficultyMeter level={passage.difficulty} />
              <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
                <Clock className="h-3.5 w-3.5" />
                {passage.estimatedMinutes} min
              </span>
              {status === 'mastered' && <Badge tone="emerald">Mastered</Badge>}
              {status === 'in_progress' && <Badge tone="amber">In Progress</Badge>}
            </div>

            <h3 className="font-editorial mt-2 text-xl font-semibold leading-snug text-zinc-900 group-hover:text-indigo-700">
              {passage.title}
            </h3>
            <p className="mt-1 line-clamp-2 text-sm text-zinc-600">
              {passage.subtitle}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
              <span>By {passage.author}</span>
              <span>· {wordCount} words</span>
              <span>· {passage.questions.length} checks</span>
              {passage.vocabulary.length > 0 && (
                <span>· {passage.vocabulary.length} key terms</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-zinc-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          {quizAttempt?.submitted && (
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              Quiz {quizAttempt.score}/{quizAttempt.total}
            </span>
          )}
          <div className="flex items-center gap-1.5">
            {onToggleBookmark && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleBookmark(passage.id);
                }}
                className={`rounded-xl p-2 transition ${
                  isBookmarked
                    ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                    : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700'
                }`}
                aria-label={isBookmarked ? `Remove bookmark for ${passage.title}` : `Bookmark ${passage.title}`}
                aria-pressed={isBookmarked}
                title={isBookmarked ? 'Bookmarked' : 'Save bookmark'}
              >
                <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>
            )}
            {onToggleFavorite && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(passage.id);
                }}
                className={`rounded-xl p-2 transition ${
                  isFavorite
                    ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                    : 'text-zinc-400 hover:bg-rose-50 hover:text-rose-500'
                }`}
                aria-label={isFavorite ? `Remove ${passage.title} from favourites` : `Add ${passage.title} to favourites`}
                aria-pressed={isFavorite}
                title={isFavorite ? 'Favourited' : 'Add to favourites'}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
            {passage.isCustom && onDeleteCustom && (
              <button
                type="button"
                onClick={() => onDeleteCustom(passage.id)}
                className="rounded-xl p-2 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
                aria-label={`Delete ${passage.title}`}
                title="Delete custom passage"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpen(passage.id)}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition group-hover:bg-indigo-700"
            >
              {status === 'mastered'
                ? 'Review'
                : status === 'in_progress'
                ? 'Continue'
                : 'Read'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border border-zinc-200/90 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:shadow-lg ${theme.borderAccent}`}
    >
      {/* Editorial Category Banner */}
      <div
        className={`relative overflow-hidden bg-gradient-to-br p-5 text-white ${theme.gradient}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full bg-white/10 blur-xl"
        />

        <div className="relative flex items-start justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            <Icon className="h-3.5 w-3.5" />
            <span>{passage.category}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
              <Clock className="h-3 w-3" />
              {passage.estimatedMinutes} min
            </span>
            {onToggleBookmark && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleBookmark(passage.id);
                }}
                className={`rounded-full p-1.5 backdrop-blur-xs transition ${
                  isBookmarked
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'bg-black/25 text-white/85 hover:bg-white/25 hover:text-white'
                }`}
                aria-label={isBookmarked ? `Remove bookmark for ${passage.title}` : `Bookmark ${passage.title}`}
                aria-pressed={isBookmarked}
                title={isBookmarked ? 'Bookmarked' : 'Bookmark for later'}
              >
                <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>
            )}
            {onToggleFavorite && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(passage.id);
                }}
                className={`rounded-full p-1.5 backdrop-blur-xs transition ${
                  isFavorite
                    ? 'bg-white text-rose-600 shadow-xs'
                    : 'bg-black/25 text-white/85 hover:bg-rose-500/80 hover:text-white'
                }`}
                aria-label={isFavorite ? `Remove ${passage.title} from favourites` : `Add ${passage.title} to favourites`}
                aria-pressed={isFavorite}
                title={isFavorite ? 'Favourited' : 'Add to favourites'}
              >
                <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
            {passage.isCustom && onDeleteCustom && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteCustom(passage.id);
                }}
                className="rounded-full bg-black/25 p-1.5 text-white/80 transition hover:bg-rose-600 hover:text-white"
                aria-label={`Delete ${passage.title}`}
                title="Delete custom passage"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="relative mt-5 flex items-center justify-between text-xs text-white/85">
          <span className="font-medium">By {passage.author}</span>
          <span className="rounded-md bg-white/20 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
            CEFR {passage.cefr}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <DifficultyMeter level={passage.difficulty} />

            {status === 'mastered' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Mastered
              </span>
            ) : status === 'in_progress' ? (
              <Badge tone="amber">In Progress</Badge>
            ) : (
              <span className="text-xs font-medium text-zinc-400">Unread</span>
            )}
          </div>

          <h3 className="font-editorial mt-3 text-xl font-bold leading-snug text-zinc-900 transition group-hover:text-indigo-700">
            {passage.title}
          </h3>

          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600">
            {passage.subtitle}
          </p>

          {/* Skill / Topic Tags */}
          {uniqueSkills.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {uniqueSkills.slice(0, 3).map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-zinc-200/80 bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-medium text-zinc-600"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Card Footer */}
        <div className="mt-5 border-t border-zinc-100 pt-4">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span className="inline-flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5 text-zinc-400" />
                {wordCount} words
              </span>
              <span className="inline-flex items-center gap-1">
                <Target className="h-3.5 w-3.5 text-zinc-400" />
                {passage.questions.length} checks
              </span>
            </span>

            {quizAttempt?.submitted ? (
              <span className="font-bold text-emerald-700">
                {quizAttempt.score}/{quizAttempt.total}
              </span>
            ) : passage.vocabulary.length > 0 ? (
              <span className="font-medium text-zinc-500">
                {passage.vocabulary.length} terms
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => onOpen(passage.id)}
            className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition group-hover:bg-indigo-700"
          >
            {status === 'mastered'
              ? 'Review Passage'
              : status === 'in_progress'
              ? 'Continue Reading'
              : 'Read & Analyze'}
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
