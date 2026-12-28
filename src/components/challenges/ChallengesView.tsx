import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Gift,
  Layers,
  Lock,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import type { AppView } from '../../types';
import type {
  AchievementBadgeItem,
  DailyChallengeItem,
  LearnerLevelInfo,
} from '../../utils/challenges';
import { toLocalDateKey } from '../../utils/readingMetrics';
import { Badge } from '../common/Badge';
import { PageHeader } from '../layout/PageHeader';

interface ChallengesViewProps {
  totalPoints: number;
  streakDays: number;
  learnerLevel: LearnerLevelInfo;
  dailyChallenges: DailyChallengeItem[];
  achievementBadges: AchievementBadgeItem[];
  claimedRewards: Record<string, string>;
  onClaimReward: (rewardKey: string, points: number) => void;
  onNavigate: (view: AppView) => void;
}

const TIER_STYLES: Record<AchievementBadgeItem['tier'], { bg: string; border: string; badge: 'amber' | 'slate' | 'indigo' | 'emerald' }> = {
  bronze: { bg: 'bg-amber-50/80', border: 'border-amber-200', badge: 'amber' },
  silver: { bg: 'bg-slate-50', border: 'border-slate-300', badge: 'slate' },
  gold: { bg: 'bg-indigo-50/70', border: 'border-indigo-200', badge: 'indigo' },
  platinum: { bg: 'bg-emerald-50/70', border: 'border-emerald-200', badge: 'emerald' },
};

const CHALLENGE_ICONS = {
  book: BookOpen,
  quiz: ClipboardCheck,
  vocab: Layers,
  highlight: Sparkles,
};

export function ChallengesView({
  totalPoints,
  streakDays,
  learnerLevel,
  dailyChallenges,
  achievementBadges,
  claimedRewards,
  onClaimReward,
  onNavigate,
}: ChallengesViewProps) {
  const completedCount = dailyChallenges.filter((c) => c.completed).length;
  const allCompleted = completedCount === dailyChallenges.length && dailyChallenges.length > 0;
  const todaySweepKey = `daily-sweep:${toLocalDateKey()}`;
  const sweepClaimed = Boolean(claimedRewards[todaySweepKey]);
  const unlockedBadgesCount = achievementBadges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Daily Reading Challenges"
        title="Streaks, Badges & Rewards"
        description="Complete focused reading, comprehension, and vocabulary challenges each day to earn XP points, climb learner ranks, and unlock achievement badges."
        actions={
          <button
            type="button"
            onClick={() => onNavigate('library')}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800"
          >
            <BookOpen className="h-4 w-4" />
            Start Reading
          </button>
        }
      />

      {/* XP Level & Streak Hero */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 p-6 text-white shadow-md lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
                <Zap className="h-3.5 w-3.5 text-amber-300" />
                Level {learnerLevel.level} · {learnerLevel.title}
              </span>
              <h2 className="font-editorial mt-3 text-3xl font-bold sm:text-4xl">
                {totalPoints.toLocaleString()} XP
              </h2>
              <p className="mt-1 text-xs text-indigo-200">
                {Math.max(0, learnerLevel.nextLevelXp - learnerLevel.currentXp)} XP to Level{' '}
                {learnerLevel.level + 1}
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 px-4 py-3 text-center backdrop-blur-xs">
              <p className="text-[11px] font-semibold text-indigo-200 uppercase">Badges</p>
              <p className="mt-0.5 text-2xl font-bold text-white">
                {unlockedBadgesCount}/{achievementBadges.length}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs text-indigo-200">
              <span>Rank Progress</span>
              <span>{learnerLevel.progressPct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${learnerLevel.progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Streak Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-amber-200/90 bg-gradient-to-br from-amber-50 to-orange-50/70 p-6 shadow-xs">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold tracking-wider text-amber-800 uppercase">
                Learning Streak
              </p>
              <h3 className="mt-1 text-4xl font-extrabold text-amber-950">
                {streakDays}{' '}
                <span className="text-base font-semibold text-amber-800">
                  {streakDays === 1 ? 'day' : 'days'}
                </span>
              </h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-sm">
              <Flame className="h-6 w-6" />
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-amber-900/80">
            {streakDays > 0
              ? 'Keep reading, answering questions, or reviewing vocabulary daily to extend your streak multiplier.'
              : 'Complete any reading session, quiz, or flashcard review today to start your streak!'}
          </p>

          <div className="mt-4 flex items-center justify-between border-t border-amber-200/70 pt-3 text-xs font-semibold text-amber-900">
            <span>Today’s challenges</span>
            <span>
              {completedCount} / {dailyChallenges.length} done
            </span>
          </div>
        </div>
      </div>

      {/* Daily Challenges List + Sweep Reward */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <Trophy className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900">Today’s Missions</h2>
              <p className="text-xs text-zinc-500">
                Claim bonus XP points immediately as you finish each daily goal
              </p>
            </div>
          </div>

          <Badge tone={allCompleted ? 'emerald' : 'indigo'}>
            {completedCount}/{dailyChallenges.length} completed
          </Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {dailyChallenges.map((challenge) => {
            const Icon = CHALLENGE_ICONS[challenge.iconKey];
            const pct = Math.min(
              100,
              Math.round((challenge.current / Math.max(1, challenge.target)) * 100)
            );

            return (
              <div
                key={challenge.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                  challenge.completed
                    ? 'border-emerald-200 bg-emerald-50/45'
                    : 'border-zinc-200/90 bg-[#FAF8F5]/60'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        challenge.completed
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-100 text-indigo-700'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge tone="amber">+{challenge.pointsReward} XP</Badge>
                  </div>

                  <h3 className="mt-3.5 text-sm font-bold text-zinc-900">
                    {challenge.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                    {challenge.description}
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-zinc-600">
                      <span>
                        {challenge.current} / {challenge.target} {challenge.unit}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200/70">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          challenge.completed ? 'bg-emerald-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {challenge.claimed ? (
                    <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      Reward Claimed
                    </span>
                  ) : challenge.completed ? (
                    <button
                      type="button"
                      onClick={() =>
                        onClaimReward(challenge.rewardKey, challenge.pointsReward)
                      }
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
                    >
                      <Gift className="h-4 w-4" />
                      Claim +{challenge.pointsReward} XP
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          challenge.iconKey === 'vocab' ? 'vocabulary' : 'library'
                        )
                      }
                      className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 transition hover:border-indigo-300 hover:text-indigo-700"
                    >
                      Work on this goal →
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Daily Sweep Bonus Banner */}
        <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/75 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-700 text-white">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-indigo-950">
                Daily Completion Sweep Bonus (+100 XP)
              </p>
              <p className="text-xs text-indigo-800">
                Finish all 3 daily missions today to unlock an extra reward chest.
              </p>
            </div>
          </div>

          {sweepClaimed ? (
            <Badge tone="emerald">Sweep Claimed ✓</Badge>
          ) : (
            <button
              type="button"
              disabled={!allCompleted}
              onClick={() => onClaimReward(todaySweepKey, 100)}
              className="shrink-0 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
            >
              {allCompleted ? 'Claim +100 XP Chest' : `Complete ${dailyChallenges.length - completedCount} More`}
            </button>
          )}
        </div>
      </section>

      {/* Achievement Badges Grid */}
      <section className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs">
        <div className="mb-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Award className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900">Achievement Badges</h2>
              <p className="text-xs text-zinc-500">
                Collect badges by hitting consistency, quiz, annotation, and vocabulary milestones
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-zinc-600">
            {unlockedBadgesCount} of {achievementBadges.length} unlocked
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievementBadges.map((badge) => {
            const style = TIER_STYLES[badge.tier];
            const pct = Math.min(
              100,
              Math.round((badge.progress / Math.max(1, badge.target)) * 100)
            );
            const rewardKey = `badge:${badge.id}`;
            const badgeClaimed = Boolean(claimedRewards[rewardKey]);

            return (
              <div
                key={badge.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  badge.unlocked
                    ? `${style.bg} ${style.border}`
                    : 'border-zinc-200 bg-zinc-50/60 opacity-85'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={badge.unlocked ? style.badge : 'slate'}>
                      {badge.tier.toUpperCase()}
                    </Badge>
                    {badge.unlocked ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Lock className="h-4 w-4 text-zinc-400" />
                    )}
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-zinc-900">
                    {badge.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                    {badge.description}
                  </p>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-600">
                    <span>
                      {Math.min(badge.progress, badge.target)} / {badge.target}
                    </span>
                    <span>+{badge.pointsReward} XP</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/80">
                    <div
                      className={`h-full rounded-full ${
                        badge.unlocked ? 'bg-emerald-500' : 'bg-zinc-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {badge.unlocked && !badgeClaimed && (
                    <button
                      type="button"
                      onClick={() => onClaimReward(rewardKey, badge.pointsReward)}
                      className="mt-1 w-full rounded-xl bg-zinc-900 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700"
                    >
                      Claim Badge Bonus (+{badge.pointsReward} XP)
                    </button>
                  )}
                  {badge.unlocked && badgeClaimed && (
                    <p className="text-center text-[11px] font-semibold text-emerald-700">
                      Bonus claimed ✓
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
