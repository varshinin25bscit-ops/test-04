import { useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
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
  DifficultyLevel,
  LearningMilestone,
  Passage,
  PassageProgress,
  ReadoraState,
} from '../../types';
import { getMilestoneMetricValue } from '../../utils/challenges';
import { triggerDownload } from '../../utils/exportNotes';
import { getLastNDays } from '../../utils/readingMetrics';
import { getQuizScoreRecords } from '../../utils/studentDashboard';
import { Badge } from '../common/Badge';
import { SkillMasteryBars } from '../dashboard/SkillMasteryBars';
import { PageHeader } from '../layout/PageHeader';

interface ProgressViewProps {
  state: ReadoraState;
  passages: Passage[];
  milestones: LearningMilestone[];
  metrics: {
    todayMinutes: number;
    streakDays: number;
    masteredPassages: number;
    avgAccuracy: number;
    avgWpm: number;
    totalAnswered: number;
    masteredFlashcards: number;
    totalMinutesRead: number;
    totalPoints: number;
    skillBreakdown: Record<
      ComprehensionSkill,
      { correct: number; total: number; accuracy: number }
    >;
  };
  onSetDailyGoal: (minutes: number) => void;
  onOpenQuizResults?: (passageId?: string) => void;
  onResetProgress: () => void;
}

export function ProgressView({
  state,
  passages,
  milestones,
  metrics,
  onSetDailyGoal,
  onOpenQuizResults,
  onResetProgress,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [rangeDays, setRangeDays] = useState<7 | 14>(7);

  const dayKeys = getLastNDays(rangeDays);
  const activitySeries: DailyActivity[] = dayKeys.map(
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

  const quizScores = getQuizScoreRecords(passages, state.quizAttempts);

  const levelBreakdown: Array<{
    level: DifficultyLevel;
    completed: number;
    total: number;
    color: string;
  }> = (['Beginner', 'Intermediate', 'Advanced'] as DifficultyLevel[]).map(
    (level) => {
      const inLevel = passages.filter((p) => p.difficulty === level);
      const completed = inLevel.filter(
        (p) =>
          state.passageProgress[p.id]?.status === 'mastered' ||
          state.passageProgress[p.id]?.readingCompleted
      ).length;
      const color =
        level === 'Beginner'
          ? 'bg-emerald-500'
          : level === 'Intermediate'
          ? 'bg-amber-500'
          : 'bg-rose-500';
      return { level, completed, total: inLevel.length, color };
    }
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

  const handleExportBackup = () => {
    triggerDownload(
      `readora-study-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(state, null, 2),
      'application/json'
    );
  };

  const chartWidth = 440;
  const barGap = rangeDays === 7 ? 58 : 29;
  const barWidth = rangeDays === 7 ? 32 : 18;
  const startX = rangeDays === 7 ? 20 : 14;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Progress Tracking"
        title="Comprehension Progress & Analytics"
        description="Visual insights into your reading activity, quiz performance trends, completed lessons, and learning milestones."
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
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Total Study Time</span>
            <Target className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {metrics.totalMinutesRead}{' '}
            <span className="text-xs font-normal text-zinc-500">min</span>
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Active Streak</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {metrics.streakDays}{' '}
            <span className="text-xs font-normal text-zinc-500">days</span>
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-medium">Quiz Accuracy</span>
            <Award className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {metrics.totalAnswered > 0 ? `${metrics.avgAccuracy}%` : '—'}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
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

      {/* Reading Activity Chart (7D / 14D) + Skill Mastery */}
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs lg:col-span-3">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-zinc-900">
                Reading Activity ({rangeDays}-Day Chart)
              </h2>
              <p className="text-xs text-zinc-500">
                Minutes spent reading vs. {state.dailyGoalMinutes}-min daily target
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-0.5 text-xs font-semibold">
              {([7, 14] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setRangeDays(days)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    rangeDays === days
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {days}D
                </button>
              ))}
            </div>
          </div>

          <svg
            viewBox={`0 0 ${chartWidth} 170`}
            className="w-full overflow-visible"
            role="img"
            aria-label={`${rangeDays} day reading activity bar chart`}
          >
            {(() => {
              const goalY = 130 - (state.dailyGoalMinutes / maxMinutes) * 108;
              return (
                <g>
                  <line
                    x1="6"
                    y1={goalY}
                    x2={chartWidth - 6}
                    y2={goalY}
                    stroke="#A5B4FC"
                    strokeDasharray="4 4"
                    strokeWidth="1.5"
                  />
                  <text
                    x={chartWidth - 6}
                    y={goalY - 4}
                    textAnchor="end"
                    fontSize="9"
                    fontWeight="600"
                    fill="#6366F1"
                  >
                    Goal {state.dailyGoalMinutes}m
                  </text>
                </g>
              );
            })()}

            {activitySeries.map((day, idx) => {
              const barHeight = Math.max(
                4,
                (day.minutesRead / maxMinutes) * 108
              );
              const x = startX + idx * barGap;
              const y = 130 - barHeight;
              const dateObj = new Date(`${day.date}T12:00:00`);
              const label =
                rangeDays === 7
                  ? dateObj.toLocaleDateString(undefined, { weekday: 'short' })
                  : idx % 2 === 0
                  ? `${dateObj.getDate()}`
                  : '';
              const hitGoal = day.minutesRead >= state.dailyGoalMinutes;

              return (
                <g key={day.date}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    rx={rangeDays === 7 ? 8 : 5}
                    fill={
                      hitGoal
                        ? '#059669'
                        : day.minutesRead > 0
                        ? '#4338CA'
                        : '#E4E4E7'
                    }
                  />
                  {day.minutesRead > 0 && rangeDays === 7 && (
                    <text
                      x={x + barWidth / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="#52525B"
                    >
                      {day.minutesRead.toFixed(0)}m
                    </text>
                  )}
                  {label && (
                    <text
                      x={x + barWidth / 2}
                      y="152"
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="500"
                      fill="#71717A"
                    >
                      {label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </section>

        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="text-base font-bold text-zinc-900">Skill Breakdown</h2>
          <p className="mb-4 text-xs text-zinc-500">
            Performance across reading comprehension dimensions
          </p>
          <SkillMasteryBars skillBreakdown={metrics.skillBreakdown} />
        </section>
      </div>

      {/* Quiz Performance Chart + Completed Lessons by Level */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
              <div>
                <h2 className="text-base font-bold text-zinc-900">Quiz Performance</h2>
                <p className="text-xs text-zinc-500">Accuracy percentage per completed quiz</p>
              </div>
            </div>
            {onOpenQuizResults && quizScores.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenQuizResults()}
                className="text-xs font-semibold text-indigo-700 hover:text-indigo-900"
              >
                Full Review →
              </button>
            )}
          </div>

          {quizScores.length === 0 ? (
            <p className="rounded-2xl bg-[#FAF8F5] p-5 text-center text-xs text-zinc-500">
              Submit any reading quiz to visualize your score history here.
            </p>
          ) : (
            <div className="space-y-3">
              {quizScores.slice(0, 6).map(({ passage, percentage, passed, attempt }) => (
                <button
                  key={passage.id}
                  type="button"
                  onClick={() => onOpenQuizResults?.(passage.id)}
                  className="block w-full text-left group"
                >
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-zinc-800 group-hover:text-indigo-700">
                      {passage.title}
                    </span>
                    <span className="shrink-0 font-bold text-zinc-700">
                      {attempt.score}/{attempt.total} ({percentage}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        passed ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.max(4, percentage)}%` }}
                    />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <div>
              <h2 className="text-base font-bold text-zinc-900">Completed Lessons</h2>
              <p className="text-xs text-zinc-500">Curriculum progress across difficulty levels</p>
            </div>
          </div>

          <div className="space-y-4">
            {levelBreakdown.map(({ level, completed, total, color }) => {
              const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
              return (
                <div key={level}>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                    <span className="text-zinc-800">{level} Track</span>
                    <span className="text-zinc-600">
                      {completed} / {total} completed ({pct}%)
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Milestones & Reading Log */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              <h2 className="text-base font-bold text-zinc-900">Learning Milestones</h2>
            </div>
            <Badge tone="indigo">{milestones.length} active</Badge>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {milestones.map((m) => {
              const val = getMilestoneMetricValue(
                m.metric,
                state,
                passages,
                metrics.totalPoints
              );
              const unlocked = val >= m.target;
              const pct = Math.min(100, Math.round((val / Math.max(1, m.target)) * 100));

              return (
                <div
                  key={m.id}
                  className={`rounded-2xl border p-4 transition ${
                    unlocked
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-zinc-200 bg-zinc-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-zinc-900">{m.title}</p>
                    <Badge tone={unlocked ? 'emerald' : 'slate'}>
                      {unlocked ? 'Unlocked' : `${pct}%`}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-600">{m.description}</p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/80">
                    <div
                      className={`h-full rounded-full ${
                        unlocked ? 'bg-emerald-500' : 'bg-indigo-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] font-medium text-zinc-500">
                    {Math.min(val, m.target)}/{m.target} · +{m.pointsReward} XP
                  </p>
                </div>
              );
            })}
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
              {completedHistory.slice(0, 6).map(({ passage, progress }) => (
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
