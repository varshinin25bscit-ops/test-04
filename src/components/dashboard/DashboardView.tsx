import {
  ArrowRight,
  Award,
  Bookmark,
  BookCheck,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  FilePlus2,
  Flame,
  Gauge,
  Heart,
  Layers,
  Sparkles,
  Target,
} from 'lucide-react';
import type {
  AppView,
  ComprehensionSkill,
  DailyActivity,
  Passage,
  PassageProgress,
  QuizAttemptRecord,
  UserProfile,
} from '../../types';
import { getPassageWordCount } from '../../utils/readingMetrics';
import {
  getCompletedReadingCards,
  getDailyActivitySeries,
  getQuizScoreRecords,
  getRecommendedLessons,
} from '../../utils/studentDashboard';
import { Badge } from '../common/Badge';
import { UserAvatar } from '../common/UserAvatar';
import { PageHeader } from '../layout/PageHeader';
import { SkillMasteryBars } from './SkillMasteryBars';

interface DashboardViewProps {
  user: UserProfile | null;
  passages: Passage[];
  passageProgress: Record<string, PassageProgress>;
  quizAttempts: Record<string, QuizAttemptRecord>;
  bookmarkedIds: string[];
  favoriteIds: string[];
  dailyActivity: Record<string, DailyActivity>;
  dailyGoalMinutes: number;
  metrics: {
    todayMinutes: number;
    streakDays: number;
    masteredPassages: number;
    inProgressPassages: number;
    avgAccuracy: number;
    avgWpm: number;
    totalAnswered: number;
    dueFlashcards: number;
    masteredFlashcards: number;
    totalMinutesRead: number;
    skillBreakdown: Record<
      ComprehensionSkill,
      { correct: number; total: number; accuracy: number }
    >;
  };
  onOpenPassage: (passageId: string) => void;
  onNavigate: (view: AppView) => void;
  onOpenImport: () => void;
}

export function DashboardView({
  user,
  passages,
  passageProgress,
  quizAttempts,
  bookmarkedIds,
  favoriteIds,
  dailyActivity,
  dailyGoalMinutes,
  metrics,
  onOpenPassage,
  onNavigate,
  onOpenImport,
}: DashboardViewProps) {
  const goalPercent = Math.min(
    100,
    Math.round((metrics.todayMinutes / dailyGoalMinutes) * 100)
  );
  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - goalPercent / 100);

  const curriculumProgressPct =
    passages.length > 0
      ? Math.round((metrics.masteredPassages / passages.length) * 100)
      : 0;

  const weakestSkillEntry = (
    Object.entries(metrics.skillBreakdown) as Array<
      [ComprehensionSkill, { correct: number; total: number; accuracy: number }]
    >
  )
    .filter(([, v]) => v.total > 0)
    .sort((a, b) => a[1].accuracy - b[1].accuracy)[0];

  const weakestSkill = weakestSkillEntry?.[0];

  const featuredPassage =
    passages.find((p) => passageProgress[p.id]?.status === 'in_progress') ??
    passages.find(
      (p) => !passageProgress[p.id] && (!user || p.difficulty === user.preferredLevel)
    ) ??
    passages.find((p) => !passageProgress[p.id]) ??
    passages[0];

  const completedCards = getCompletedReadingCards(
    passages,
    passageProgress,
    quizAttempts
  );

  const quizScoreRecords = getQuizScoreRecords(passages, quizAttempts);
  const bestQuizScore =
    quizScoreRecords.length > 0
      ? Math.max(...quizScoreRecords.map((q) => q.percentage))
      : 0;

  const recommendedLessons = getRecommendedLessons({
    passages,
    passageProgress,
    preferredLevel: user?.preferredLevel,
    weakestSkill,
    excludeId: featuredPassage?.id,
    limit: 3,
  });

  const activitySeries = getDailyActivitySeries(dailyActivity, 7);
  const todayActivity = activitySeries[activitySeries.length - 1];
  const maxActivityMinutes = Math.max(
    dailyGoalMinutes,
    ...activitySeries.map((d) => d.minutesRead),
    10
  );

  const savedPassages = passages.filter(
    (p) => bookmarkedIds.includes(p.id) || favoriteIds.includes(p.id)
  );

  const firstName = user?.fullName.split(' ')[0];

  return (
    <div className="space-y-6">
      {/* Personalized Student Header */}
      <PageHeader
        eyebrow={
          firstName
            ? `Student Dashboard · ${user?.preferredLevel ?? 'Intermediate'} Track`
            : 'Student Learning Dashboard'
        }
        title={
          firstName
            ? `Welcome back, ${firstName}.`
            : 'Your Personalized Reading Studio'
        }
        description={
          user?.bio
            ? user.bio
            : 'Track your daily study momentum, completed reading cards, quiz accuracy, and tailored lesson recommendations.'
        }
        actions={
          <>
            {user && (
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white py-1.5 pr-3.5 pl-1.5 text-xs font-semibold text-zinc-800 shadow-xs transition hover:border-indigo-300"
              >
                <UserAvatar
                  name={user.fullName}
                  color={user.avatarColor}
                  size="sm"
                />
                <span>{user.preferredLevel}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenImport}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 shadow-xs transition hover:border-zinc-400 hover:bg-zinc-50"
            >
              <FilePlus2 className="h-4 w-4 text-indigo-600" />
              Import Text
            </button>
            {featuredPassage && (
              <button
                type="button"
                onClick={() => onOpenPassage(featuredPassage.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800"
              >
                <Sparkles className="h-4 w-4" />
                {passageProgress[featuredPassage.id]?.status === 'in_progress'
                  ? 'Resume Lesson'
                  : 'Start Next Lesson'}
              </button>
            )}
          </>
        }
      />

      {/* Hero Row: Next Recommended Lesson + Daily Goal Ring */}
      <div className="grid gap-5 lg:grid-cols-3">
        {featuredPassage && (
          <div className="relative overflow-hidden rounded-3xl border border-indigo-200/70 bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 p-6 text-white shadow-md lg:col-span-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100 backdrop-blur-xs">
                {passageProgress[featuredPassage.id]?.status === 'in_progress'
                  ? 'Continue Reading'
                  : user
                  ? `Picked for Your ${user.preferredLevel} Track`
                  : 'Recommended Next'}
              </span>
              <span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-xs font-medium text-amber-200">
                {featuredPassage.category} · {featuredPassage.cefr}
              </span>
            </div>

            <h2 className="font-editorial mt-4 text-2xl font-semibold leading-snug sm:text-3xl">
              {featuredPassage.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-indigo-100/90">
              {featuredPassage.subtitle}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-indigo-200">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                ~{featuredPassage.estimatedMinutes} min (
                {getPassageWordCount(featuredPassage)} words)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Target className="h-3.5 w-3.5" />
                {featuredPassage.questions.length} comprehension checks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5" />
                {featuredPassage.vocabulary.length} key terms
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenPassage(featuredPassage.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-950 transition hover:bg-indigo-50"
              >
                Open in Studio Reader
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('library')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Browse Curriculum
              </button>
            </div>
          </div>
        )}

        {/* Daily Study Target Ring */}
        <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                Today’s Study Target
              </p>
              <h3 className="mt-1 text-lg font-bold text-zinc-900">
                {metrics.todayMinutes} / {dailyGoalMinutes} minutes
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                {goalPercent >= 100
                  ? 'Daily goal reached — strong consistency!'
                  : `${Math.max(0, Number((dailyGoalMinutes - metrics.todayMinutes).toFixed(1)))} min left to hit today’s target.`}
              </p>
            </div>

            <div className="relative h-24 w-24 shrink-0">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  stroke="#F4F4F5"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  stroke="#4338CA"
                  strokeWidth="8"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-bold text-zinc-900">{goalPercent}%</span>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-zinc-100 pt-4">
            <button
              type="button"
              onClick={() => onNavigate('vocabulary')}
              className="rounded-2xl bg-amber-50/80 p-3 text-left transition hover:bg-amber-100/70"
            >
              <p className="text-xs font-medium text-amber-800">Vocab Due</p>
              <p className="mt-0.5 text-xl font-bold text-amber-950">
                {metrics.dueFlashcards}
              </p>
              <p className="text-[11px] font-medium text-amber-700">Practice deck →</p>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="rounded-2xl bg-emerald-50/80 p-3 text-left transition hover:bg-emerald-100/70"
            >
              <p className="text-xs font-medium text-emerald-800">Active Streak</p>
              <p className="mt-0.5 text-xl font-bold text-emerald-950">
                {metrics.streakDays} {metrics.streakDays === 1 ? 'day' : 'days'}
              </p>
              <p className="text-[11px] font-medium text-emerald-700">Full analytics →</p>
            </button>
          </div>
        </div>
      </div>

      {/* Learning Progress KPI Strip */}
      <section aria-label="Learning progress summary" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Learning Progress</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {curriculumProgressPct}%
            <span className="ml-1.5 text-xs font-normal text-zinc-500">
              ({metrics.masteredPassages}/{passages.length})
            </span>
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${curriculumProgressPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Quiz Average</span>
            <Award className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {metrics.totalAnswered > 0 ? `${metrics.avgAccuracy}%` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            {quizScoreRecords.length} {quizScoreRecords.length === 1 ? 'quiz' : 'quizzes'} scored
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Reading Pace</span>
            <Gauge className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {metrics.avgWpm > 0 ? `${metrics.avgWpm}` : '—'}
            {metrics.avgWpm > 0 && (
              <span className="ml-1 text-xs font-normal text-zinc-500">WPM</span>
            )}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            {metrics.totalMinutesRead} min total study
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Vocab Mastered</span>
            <BookOpen className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {metrics.masteredFlashcards}
            <span className="ml-1 text-xs font-normal text-zinc-500">cards</span>
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            {metrics.dueFlashcards} due for review
          </p>
        </div>
      </section>

      {/* Saved Bookmarks & Favourites Section */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <Bookmark className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900">
                Bookmarks &amp; Favourites
              </h2>
              <p className="text-xs text-zinc-500">
                Quickly revisit interesting passages you saved for later
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('library')}
            className="text-xs font-semibold text-indigo-700 hover:text-indigo-900"
          >
            Manage in Library →
          </button>
        </div>

        {savedPassages.length === 0 ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-zinc-200 bg-[#FAF8F5]/70 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-zinc-900">
                No saved passages yet
              </p>
              <p className="mt-0.5 text-xs text-zinc-600">
                Use the Bookmark or Heart icon on any passage in the Library or Reader to save it here.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              Explore Library
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {savedPassages.slice(0, 6).map((passage) => {
              const isBookmarked = bookmarkedIds.includes(passage.id);
              const isFavorite = favoriteIds.includes(passage.id);
              return (
                <button
                  key={passage.id}
                  type="button"
                  onClick={() => onOpenPassage(passage.id)}
                  className="group flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-[#FAF8F5]/65 p-4 text-left transition hover:border-indigo-300 hover:bg-white"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="indigo">{passage.category}</Badge>
                      <div className="flex items-center gap-1.5">
                        {isBookmarked && (
                          <span
                            className="inline-flex items-center justify-center rounded-full bg-indigo-50 p-1 text-indigo-700"
                            title="Bookmarked"
                          >
                            <Bookmark className="h-3 w-3 fill-current" />
                          </span>
                        )}
                        {isFavorite && (
                          <span
                            className="inline-flex items-center justify-center rounded-full bg-rose-50 p-1 text-rose-600"
                            title="Favourited"
                          >
                            <Heart className="h-3 w-3 fill-current" />
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 className="font-editorial mt-2.5 text-lg font-semibold leading-snug text-zinc-900 group-hover:text-indigo-700">
                      {passage.title}
                    </h3>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
                    <span>
                      {passage.difficulty} · {passage.estimatedMinutes} min
                    </span>
                    <span className="font-semibold text-indigo-700">Revisit →</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Completed Reading Cards Section */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <BookCheck className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900">
                Completed Reading Cards
              </h2>
              <p className="text-xs text-zinc-500">
                Finished and mastered passages with pace and comprehension records
              </p>
            </div>
          </div>

          <Badge tone="emerald">
            {completedCards.length} completed
          </Badge>
        </div>

        {completedCards.length === 0 ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-zinc-200 bg-[#FAF8F5]/70 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-zinc-900">
                No completed reading cards yet
              </p>
              <p className="mt-0.5 text-xs text-zinc-600">
                Open a passage and click “Finish Reading” or score 75%+ on its quiz to earn your first completed card.
              </p>
            </div>
            {featuredPassage && (
              <button
                type="button"
                onClick={() => onOpenPassage(featuredPassage.id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
              >
                Read First Passage
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {completedCards.map(({ passage, progress, quizAttempt, wordCount }) => (
              <article
                key={passage.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-[#FAF8F5]/65 p-4 transition hover:border-emerald-300 hover:bg-white"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <Badge tone="indigo">{passage.category}</Badge>
                    <Badge
                      tone={progress.status === 'mastered' ? 'emerald' : 'slate'}
                    >
                      {progress.status === 'mastered' ? 'Mastered' : 'Read'}
                    </Badge>
                  </div>
                  <h3 className="font-editorial mt-3 text-lg font-semibold leading-snug text-zinc-900">
                    {passage.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-500">
                    {wordCount} words ·{' '}
                    {Math.max(1, Math.round(progress.timeSpentSeconds / 60))} min spent
                    {progress.wpm ? ` · ${progress.wpm} WPM` : ''}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-200/70 pt-3">
                  {quizAttempt?.submitted ? (
                    <span className="text-xs font-semibold text-emerald-700">
                      Quiz: {quizAttempt.score}/{quizAttempt.total} (
                      {Math.round((quizAttempt.score / quizAttempt.total) * 100)}%)
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-amber-700">
                      Quiz pending
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenPassage(passage.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900"
                  >
                    Review
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Quiz Scores & Daily Activities Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quiz Scores Card */}
        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <ClipboardCheck className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-zinc-900">Quiz Scores</h2>
                <p className="text-xs text-zinc-500">
                  Comprehension performance across completed checks
                </p>
              </div>
            </div>
            {quizScoreRecords.length > 0 && (
              <Badge tone="indigo">Best: {bestQuizScore}%</Badge>
            )}
          </div>

          {quizScoreRecords.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-200 bg-[#FAF8F5]/70 p-5 text-center">
              <p className="text-sm font-semibold text-zinc-800">
                No comprehension quizzes submitted yet
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Answer the questions inside any passage’s Learning Studio to track scores by skill.
              </p>
              {featuredPassage && (
                <button
                  type="button"
                  onClick={() => onOpenPassage(featuredPassage.id)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  Try {featuredPassage.title.split(':')[0]} Quiz →
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {quizScoreRecords.map(({ passage, attempt, percentage, passed }) => (
                <div
                  key={passage.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-[#FAF8F5]/60 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-zinc-900">
                      {passage.title}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {passage.category} · {attempt.score}/{attempt.total} correct
                      {attempt.completedAt
                        ? ` · ${new Date(attempt.completedAt).toLocaleDateString()}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <Badge tone={passed ? 'emerald' : 'amber'}>
                      {percentage}%
                    </Badge>
                    <button
                      type="button"
                      onClick={() => onOpenPassage(passage.id)}
                      className="text-xs font-semibold text-indigo-700 hover:text-indigo-900"
                    >
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Daily Activities Card */}
        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <CalendarDays className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-zinc-900">Daily Activities</h2>
                <p className="text-xs text-zinc-500">
                  Today’s study log &amp; 7-day reading rhythm
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              {metrics.streakDays}d streak
            </span>
          </div>

          {/* Today Activity Strip */}
          <div className="grid grid-cols-3 gap-2.5 rounded-2xl bg-[#FAF8F5] p-3 text-center">
            <div>
              <p className="text-base font-bold text-zinc-900">
                {todayActivity?.minutesRead.toFixed(1) ?? '0.0'}m
              </p>
              <p className="text-[11px] text-zinc-500">Read Today</p>
            </div>
            <div className="border-x border-zinc-200/80">
              <p className="text-base font-bold text-zinc-900">
                {todayActivity?.questionsAnswered ?? 0}
              </p>
              <p className="text-[11px] text-zinc-500">Questions</p>
            </div>
            <div>
              <p className="text-base font-bold text-zinc-900">
                {todayActivity?.wordsReviewed ?? 0}
              </p>
              <p className="text-[11px] text-zinc-500">Words Reviewed</p>
            </div>
          </div>

          {/* Compact 7-day Bar Chart */}
          <div className="mt-4">
            <svg
              viewBox="0 0 380 120"
              className="w-full overflow-visible"
              role="img"
              aria-label="7 day daily reading minutes chart"
            >
              {(() => {
                const goalY = 92 - (dailyGoalMinutes / maxActivityMinutes) * 74;
                return (
                  <line
                    x1="6"
                    y1={goalY}
                    x2="374"
                    y2={goalY}
                    stroke="#C7D2FE"
                    strokeDasharray="4 4"
                    strokeWidth="1.5"
                  />
                );
              })()}

              {activitySeries.map((day, idx) => {
                const h = Math.max(4, (day.minutesRead / maxActivityMinutes) * 74);
                const x = 14 + idx * 52;
                const y = 92 - h;
                const hitGoal = day.minutesRead >= dailyGoalMinutes;

                return (
                  <g key={day.date}>
                    <rect
                      x={x}
                      y={y}
                      width="28"
                      height={h}
                      rx="7"
                      fill={
                        hitGoal
                          ? '#059669'
                          : day.hasActivity
                          ? '#4338CA'
                          : '#E4E4E7'
                      }
                    />
                    <text
                      x={x + 14}
                      y={y - 5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="#52525B"
                    >
                      {day.minutesRead > 0 ? `${day.minutesRead.toFixed(0)}m` : ''}
                    </text>
                    <text
                      x={x + 14}
                      y="112"
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="500"
                      fill="#71717A"
                    >
                      {day.weekdayLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>
      </div>

      {/* Bottom Split: Recommended Lessons + Skill Mastery Pillars */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <Compass className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-zinc-900">
                  Recommended Lessons
                </h2>
                <p className="text-xs text-zinc-500">
                  Personalized around your{' '}
                  {user?.preferredLevel ?? 'current'} reading level and skill needs
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="text-xs font-semibold text-indigo-700 hover:text-indigo-900"
            >
              All lessons →
            </button>
          </div>

          <div className="space-y-3">
            {recommendedLessons.map(({ passage, reason, progress, wordCount }) => {
              const attempt = quizAttempts[passage.id];
              return (
                <button
                  key={passage.id}
                  type="button"
                  onClick={() => onOpenPassage(passage.id)}
                  className="group flex w-full flex-col justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-[#FAF8F5]/60 p-4 text-left transition hover:border-indigo-300 hover:bg-white sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="indigo">{passage.category}</Badge>
                      <Badge tone="slate">
                        {passage.difficulty} · {passage.cefr}
                      </Badge>
                      <Badge
                        tone={
                          progress?.status === 'in_progress'
                            ? 'amber'
                            : 'emerald'
                        }
                      >
                        {reason}
                      </Badge>
                    </div>
                    <h3 className="font-editorial mt-2 text-lg font-semibold text-zinc-900 group-hover:text-indigo-700">
                      {passage.title}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-zinc-600">
                      {passage.subtitle}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 text-xs text-zinc-500">
                    {attempt?.submitted ? (
                      <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                        Quiz {attempt.score}/{attempt.total}
                      </span>
                    ) : (
                      <span>
                        {passage.estimatedMinutes} min · {wordCount}w
                      </span>
                    )}
                    <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-zinc-900">
                Comprehension Pillars
              </h2>
              <p className="text-xs text-zinc-500">
                Skill mastery across question types
              </p>
            </div>
            {weakestSkill && (
              <Badge tone="amber">Focus: {weakestSkill}</Badge>
            )}
          </div>
          <SkillMasteryBars skillBreakdown={metrics.skillBreakdown} />
        </section>
      </div>
    </div>
  );
}
