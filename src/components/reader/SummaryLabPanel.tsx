import { CheckCircle2, Eye, EyeOff, Lightbulb, Sparkles } from 'lucide-react';
import type { Passage, SummaryDraftRecord } from '../../types';
import { evaluateSummaryCoverage } from '../../utils/readingMetrics';

interface SummaryLabPanelProps {
  passage: Passage;
  draft?: SummaryDraftRecord;
  onSaveDraft: (patch: Partial<SummaryDraftRecord>) => void;
}

export function SummaryLabPanel({
  passage,
  draft,
  onSaveDraft,
}: SummaryLabPanelProps) {
  const summaryText = draft?.summaryText ?? '';
  const reflectionTakeaway = draft?.reflectionTakeaway ?? '';
  const reflectionQuestion = draft?.reflectionQuestion ?? '';
  const checkedRubricIds = draft?.checkedRubricIds ?? [];
  const revealedModel = draft?.revealedModel ?? false;

  const evaluation = evaluateSummaryCoverage(summaryText, passage.summaryRubric);

  const toggleManualCheck = (id: string) => {
    const exists = checkedRubricIds.includes(id);
    onSaveDraft({
      checkedRubricIds: exists
        ? checkedRubricIds.filter((item) => item !== id)
        : [...checkedRubricIds, id],
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-indigo-50/70 p-4 text-xs leading-relaxed text-indigo-950">
        <p className="font-semibold">Feynman Active Recall</p>
        <p className="mt-1 text-indigo-800">
          Without copying sentences verbatim, synthesize the author’s core thesis and key evidence in 2–4 concise sentences.
        </p>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <label htmlFor="summary-synthesis" className="font-semibold text-zinc-800">
            Your Synthesis
          </label>
          <span className="text-zinc-500">{evaluation.wordCount} words</span>
        </div>
        <textarea
          id="summary-synthesis"
          rows={5}
          value={summaryText}
          onChange={(e) => onSaveDraft({ summaryText: e.target.value })}
          placeholder="Write the main claim, supporting reasoning, and nuance in your own words..."
          className="w-full rounded-2xl border border-zinc-200 bg-white p-3.5 text-sm leading-relaxed text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* Rubric Coverage */}
      {passage.summaryRubric.length > 0 && (
        <div className="rounded-2xl border border-zinc-200/90 bg-white p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-800">
              Key Idea Checklist
            </span>
            <span className="text-xs font-semibold text-indigo-700">
              {evaluation.coveragePercent}% concept match
            </span>
          </div>
          <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${evaluation.coveragePercent}%` }}
            />
          </div>

          <div className="space-y-2">
            {passage.summaryRubric.map((point) => {
              const autoMatched = evaluation.matchedIds.includes(point.id);
              const manuallyChecked = checkedRubricIds.includes(point.id);
              const isDone = autoMatched || manuallyChecked;

              return (
                <button
                  key={point.id}
                  type="button"
                  onClick={() => toggleManualCheck(point.id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition ${
                    isDone
                      ? 'bg-emerald-50/80 text-emerald-950'
                      : 'bg-zinc-50 text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      isDone ? 'text-emerald-600' : 'text-zinc-300'
                    }`}
                  />
                  <span>
                    {point.label}
                    {autoMatched && (
                      <span className="ml-1.5 text-[10px] font-semibold text-emerald-700">
                        (detected)
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Reflection Prompts */}
      <div className="grid gap-3">
        <div>
          <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
            <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
            Single sharpest insight
          </label>
          <input
            type="text"
            value={reflectionTakeaway}
            onChange={(e) => onSaveDraft({ reflectionTakeaway: e.target.value })}
            placeholder="One idea worth remembering next week..."
            className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            Question or critique to explore
          </label>
          <input
            type="text"
            value={reflectionQuestion}
            onChange={(e) => onSaveDraft({ reflectionQuestion: e.target.value })}
            placeholder="Where might this argument face limits or counterexamples?"
            className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Model Summary Reveal */}
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-4">
        <button
          type="button"
          onClick={() => onSaveDraft({ revealedModel: !revealedModel })}
          className="flex w-full items-center justify-between text-xs font-semibold text-indigo-700 hover:text-indigo-900"
        >
          <span>Compare with Model Expert Summary</span>
          {revealedModel ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>

        {revealedModel && (
          <p className="mt-3 border-t border-zinc-100 pt-3 text-xs leading-relaxed text-zinc-700">
            {passage.modelSummary}
          </p>
        )}
      </div>
    </div>
  );
}
