import type { ComprehensionSkill } from '../../types';

interface SkillMasteryBarsProps {
  skillBreakdown: Record<
    ComprehensionSkill,
    { correct: number; total: number; accuracy: number }
  >;
}

const SKILL_DESCRIPTIONS: Record<ComprehensionSkill, string> = {
  'Main Idea': 'Distilling central claims across paragraphs',
  Inference: 'Reading subtext and implied consequences',
  Vocabulary: 'Interpreting academic terms in context',
  'Evidence & Logic': 'Verifying claims against textual proof',
  'Structure & Tone': 'Analyzing rhetorical choices & author intent',
};

export function SkillMasteryBars({ skillBreakdown }: SkillMasteryBarsProps) {
  const skills = Object.keys(skillBreakdown) as ComprehensionSkill[];

  return (
    <div className="space-y-4">
      {skills.map((skill) => {
        const stat = skillBreakdown[skill];
        const hasAttempts = stat.total > 0;
        const barColor = !hasAttempts
          ? 'bg-zinc-200'
          : stat.accuracy >= 80
          ? 'bg-emerald-500'
          : stat.accuracy >= 60
          ? 'bg-indigo-600'
          : 'bg-amber-500';

        return (
          <div key={skill}>
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
              <div>
                <span className="text-sm font-semibold text-zinc-900">{skill}</span>
                <p className="text-xs text-zinc-500">{SKILL_DESCRIPTIONS[skill]}</p>
              </div>
              <span className="shrink-0 text-xs font-semibold text-zinc-700">
                {hasAttempts ? `${stat.accuracy}% (${stat.correct}/${stat.total})` : 'Not tested'}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                style={{ width: `${hasAttempts ? Math.max(6, stat.accuracy) : 0}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
