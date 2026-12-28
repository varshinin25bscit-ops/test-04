import { useState } from 'react';
import {
  Award,
  Download,
  Flame,
  Gauge,
  RotateCcw,
  Target,
  Trophy,
} from 'lucide-react';
import type {
  ComprehensionSkill,
  DailyActivity,
  Passage,
  PassageProgress,
  ReadoraState,
} from '../../types';
import { triggerDownload } from '../../utils/exportNotes';
import { getLastNDays } from '../../utils/readingMetrics';
import { Badge } from '../common/Badge';
import { SkillMasteryBars } from '../dashboard/SkillMasteryBars';
import { PageHeader } from '../layout/PageHeader';

interface ProgressViewProps {
  state: ReadoraState;
  passages: Passage[];
  metrics: {
    todayMinutes: number;
    streakDays: number;
    masteredPassages: number;
    avgAccuracy: number;
    avgWpm: number;
    totalAnswered: number;
    masteredFlashcards: number;
    totalMinutesRead: number;
    skillBreakdown: Record<
      ComprehensionSkill,
      { correct: number; total: number; accuracy: number }
    >;
  };
  onSetDailyGoal: (minutes: number) => void;
  onResetProgress: () => void;
}

export function ProgressView({
  state,
  passages,
  metrics,
  onSetDailyGoal,
  onResetProgress,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const last7Days = getLastNDays(7);
  const activitySeries: DailyActivity[] = last7Days.map(
    (date) =>
      state.dailyActivity[date] ?? {
        date,
        minutesRead: 0,
        questionsAnswered: 0,
        questionsCorrect: 0,
        wordsReviewed: 0,
      }
  );

  const maxMinutes = Math.max(
    state.dailyGoalMinutes,
    ...activitySeries.map((d) => d.minutesRead),
    10
  );

  const completedHistory: Array<{
    passage: Passage;
    progress: PassageProgress;
  }> = passages
    .map((passage) => ({
      passage,
      progress: state.passageProgress[passage.id],
    }))
    .filter((entry): entry is { passage: Passage; progress: PassageProgress } =>
      Boolean(entry.progress)
    )
    .sort(
      (a, b) =>
        new Date(b.progress.lastReadAt).getTime() -
        new Date(a.progress.lastReadAt).getTime()
    );

  const milestones = [
    {
      id: 'first-mastery',
      title: 'First Passage Mastered',
      desc: 'Score 75%+ on any comprehension check',
      unlocked: metrics.masteredPassages >= 1,
    },
    {
      id: 'note-taker',
      title: 'Active Annotator',
      desc: 'Create at least 3 passage highlights',
      unlocked: state.highlights.length >= 3,
    },
    {
      id: 'summary-architect',
      title: 'Summary Architect',
      desc: 'Draft an active-recall synthesis in the Summary Lab',
      unlocked: Object.values(state.summaries).some(
        (s) => s.summaryText.trim().length >= 40
      ),
    },
    {
      id: 'lexicon-builder',
      title: 'Lexicon Collector',
      desc: 'Build a deck of 8+ vocabulary flashcards',
      unlocked: state.flashcards.length >= 8,
    },
  ];

  const handleExportBackup = () => {
    triggerDownload(
      `readora-study-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(state, null, 2),
      'application/json'
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Learning Analytics"
        title="Comprehension Progress"
        description="Track reading consistency, cognitive skill accuracy, reading speed, and study goals."
        actions={
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
          >
            <Download className="h-4 w-4" />
            Export Study JSON
          </button>
        }
      />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Total Study Time</span>
            <Target className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {metrics.totalMinutesRead} <span className="text-xs font-normal text-zinc-500">min</span>
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Active Streak</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {metrics.streakDays} <span className="text-xs font-normal text-zinc-500">days</span>
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Quiz Accuracy</span>
            <Award className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {metrics.totalAnswered > 0 ? `${metrics.avgAccuracy}%` : '—'}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Avg Reading Speed</span>
            <Gauge className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {metrics.avgWpm > 0 ? metrics.avgWpm : '—'}
            {metrics.avgWpm > 0 && (
              <span className="ml-1 text-xs font-normal text-zinc-500">WPM</span>
            )}
          </p>
        </div>
      </div>

      {/* 7-Day SVG Chart + Skill Mastery */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-zinc-900">
                7-Day Reading Activity
              </h2>
              <p className="text-xs text-zinc-500">
                Minutes spent reading vs. {state.dailyGoalMinutes}-min daily target
              </p>
            </div>
            <Badge tone="indigo">Goal: {state.dailyGoalMinutes}m</Badge>
          </div>

          <div className="mt-4">
            <svg
              viewBox="0 0 420 170"
              className="w-full overflow-visible"
              role="img"
              aria-label="7 day reading activity bar chart"
            >
              {/* Goal dashed line */}
              {(() => {
                const goalY =
                  130 - (state.dailyGoalMinutes / maxMinutes) * 110;
                return (
                  <g>
                    <line
                      x1="10"
                      y1={goalY}
                      x2="410"
                      y2={goalY}
                      stroke="#A5B4FC"
                      strokeDasharray="4 4"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })()}

              {activitySeries.map((day, idx) => {
                const barHeight = Math.max(
                  4,
                  (day.minutesRead / maxMinutes) * 110
                );
                const x = 22 + idx * 56;
                const y = 130 - barHeight;
                const label = new Date(`${day.date}T12:00:00`).toLocaleDateString(
                  undefined,
                  { weekday: 'short' }
                );
                const hitGoal = day.minutesRead >= state.dailyGoalMinutes;

                return (
                  <g key={day.date}>
                    <rect
                      x={x}
                      y={y}
                      width="32"
                      height={barHeight}
                      rx="8"
                      fill={hitGoal ? '#059669' : day.minutesRead > 0 ? '#4338CA' : '#E4E4E7'}
                    />
                    <text
                      x={x + 16}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="#52525B"
                    >
                      {day.minutesRead > 0 ? `${day.minutesRead.toFixed(0)}m` : ''}
                    </text>
                    <text
                      x={x + 16}
                      y="152"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="500"
                      fill="#71717A"
                    >
                      {label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="text-base font-bold text-zinc-900">Skill Breakdown</h2>
          <p className="mb-4 text-xs text-zinc-500">
            Performance across reading comprehension dimensions
          </p>
          <SkillMasteryBars skillBreakdown={metrics.skillBreakdown} />
        </section>
      </div>

      {/* Milestones & Reading Log */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            <h2 className="text-base font-bold text-zinc-900">Study Milestones</h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {milestones.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl border p-4 transition ${
                  m.unlocked
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-zinc-200 bg-zinc-50/60 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-zinc-900">{m.title}</p>
                  <Badge tone={m.unlocked ? 'emerald' : 'slate'}>
                    {m.unlocked ? 'Unlocked' : 'Locked'}
                  </Badge>
                </div>
                <p className="mt-1.5 text-xs text-zinc-600">{m.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-zinc-900">Recent Reading Sessions</h2>
          <p className="mb-4 text-xs text-zinc-500">
            Time, pace, and mastery across opened passages
          </p>

          {completedHistory.length === 0 ? (
            <p className="rounded-2xl bg-[#FAF8F5] p-4 text-xs text-zinc-500">
              Start reading any passage in the Library to populate your reading log.
            </p>
          ) : (
            <div className="space-y-2.5">
              {completedHistory.slice(0, 5).map(({ passage, progress }) => (
                <div
                  key={passage.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-100 bg-[#FAF8F5]/70 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-900">
                      {passage.title}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {Math.max(1, Math.round(progress.timeSpentSeconds / 60))} min spent
                      {progress.wpm ? ` · ${progress.wpm} WPM` : ''}
                    </p>
                  </div>
                  <Badge
                    tone={progress.status === 'mastered' ? 'emerald' : 'amber'}
                  >
                    {progress.status === 'mastered' ? 'Mastered' : 'In Progress'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Preferences & Reset */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-zinc-900">Daily Reading Goal</h2>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={state.dailyGoalMinutes}
              onChange={(e) => onSetDailyGoal(Number(e.target.value))}
              className="w-44 accent-indigo-600"
            />
            <span className="text-xs font-bold text-indigo-700">
              {state.dailyGoalMinutes} min / day
            </span>
          </div>
        </div>

        <div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Study Data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-rose-700">Reset all progress?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-600"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
