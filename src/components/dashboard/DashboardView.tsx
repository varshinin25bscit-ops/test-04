import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FilePlus2,
  Gauge,
  Layers,
  Sparkles,
  Target,
} from 'lucide-react';
import type {
  AppView,
  ComprehensionSkill,
  Passage,
  PassageProgress,
  QuizAttemptRecord,
} from '../../types';
import { getPassageWordCount } from '../../utils/readingMetrics';
import { Badge } from '../common/Badge';
import { PageHeader } from '../layout/PageHeader';
import { SkillMasteryBars } from './SkillMasteryBars';

interface DashboardViewProps {
  userName?: string;
  passages: Passage[];
  passageProgress: Record<string, PassageProgress>;
  quizAttempts: Record<string, QuizAttemptRecord>;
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
  userName,
  passages,
  passageProgress,
  quizAttempts,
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

  const featuredPassage =
    passages.find((p) => passageProgress[p.id]?.status === 'in_progress') ??
    passages.find((p) => !passageProgress[p.id]) ??
    passages[0];

  const recommendedPassages = passages
    .filter((p) => p.id !== featuredPassage?.id)
    .slice(0, 3);

  const weakestSkillEntry = (
    Object.entries(metrics.skillBreakdown) as Array<
      [ComprehensionSkill, { correct: number; total: number; accuracy: number }]
    >
  )
    .filter(([, v]) => v.total > 0)
    .sort((a, b) => a[1].accuracy - b[1].accuracy)[0];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          userName
            ? `Welcome back, ${userName.split(' ')[0]}`
            : 'Active Reading Studio'
        }
        title="Sharpen comprehension, one passage at a time."
        description="Read attentively, interrogate arguments with inline annotations, verify claims against evidence, and retain key vocabulary."
        actions={
          <>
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
                Start Reading
              </button>
            )}
          </>
        }
      />

      {/* Top Row: Featured Passage + Daily Goal Ring */}
      <div className="grid gap-5 lg:grid-cols-3">
        {featuredPassage && (
          <div className="relative overflow-hidden rounded-3xl border border-indigo-200/70 bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 p-6 text-white shadow-md lg:col-span-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100 backdrop-blur-xs">
                {passageProgress[featuredPassage.id]?.status === 'in_progress'
                  ? 'Continue Reading'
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
                ~{featuredPassage.estimatedMinutes} min read (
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
                Browse All Passages
              </button>
            </div>
          </div>
        )}

        {/* Daily Goal Ring Card */}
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
                  ? 'Daily goal reached — fantastic consistency!'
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
              <p className="text-xs font-medium text-emerald-800">Streak</p>
              <p className="mt-0.5 text-xl font-bold text-emerald-950">
                {metrics.streakDays} {metrics.streakDays === 1 ? 'day' : 'days'}
              </p>
              <p className="text-[11px] font-medium text-emerald-700">View analytics →</p>
            </button>
          </div>
        </div>
      </div>

      {/* Stat Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Mastered</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {metrics.masteredPassages}
            <span className="text-sm font-normal text-zinc-400"> / {passages.length}</span>
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Accuracy</span>
            <Award className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {metrics.totalAnswered > 0 ? `${metrics.avgAccuracy}%` : '—'}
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
        </div>
      </div>

      {/* Bottom Split: Skill Mastery + Next Readings */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-zinc-900">Comprehension Pillars</h2>
              <p className="text-xs text-zinc-500">
                Accuracy across question types
              </p>
            </div>
            {weakestSkillEntry && (
              <Badge tone="amber">Focus: {weakestSkillEntry[0]}</Badge>
            )}
          </div>
          <SkillMasteryBars skillBreakdown={metrics.skillBreakdown} />
        </section>

        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-zinc-900">Curated Reading Queue</h2>
              <p className="text-xs text-zinc-500">
                Cross-disciplinary essays designed for analytical depth
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="text-xs font-semibold text-indigo-700 hover:text-indigo-900"
            >
              See all →
            </button>
          </div>

          <div className="space-y-3">
            {recommendedPassages.map((passage) => {
              const progress = passageProgress[passage.id];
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
                      {progress?.status === 'mastered' && (
                        <Badge tone="emerald">Mastered</Badge>
                      )}
                      {progress?.status === 'in_progress' && (
                        <Badge tone="amber">In Progress</Badge>
                      )}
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
                      <span>{passage.estimatedMinutes} min</span>
                    )}
                    <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
