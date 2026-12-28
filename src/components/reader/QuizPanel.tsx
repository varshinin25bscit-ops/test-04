import { CheckCircle2, HelpCircle, RotateCcw, SearchCheck, XCircle } from 'lucide-react';
import type { Passage, QuizAttemptRecord } from '../../types';
import { Badge } from '../common/Badge';

interface QuizPanelProps {
  passage: Passage;
  attempt?: QuizAttemptRecord;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onSubmit: () => void;
  onReset: () => void;
  onJumpToEvidence: (paragraphIndex: number, quote: string) => void;
}

export function QuizPanel({
  passage,
  attempt,
  onSelectAnswer,
  onSubmit,
  onReset,
  onJumpToEvidence,
}: QuizPanelProps) {
  const answers = attempt?.answers ?? {};
  const submitted = attempt?.submitted ?? false;
  const total = passage.questions.length;
  const answeredCount = passage.questions.filter((q) => answers[q.id] !== undefined).length;
  const score = attempt?.score ?? 0;
  const scorePercent = total > 0 ? Math.round((score / total) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Score Summary Banner */}
      {submitted ? (
        <div
          className={`rounded-2xl border p-4 ${
            scorePercent >= 75
              ? 'border-emerald-200 bg-emerald-50/80'
              : 'border-amber-200 bg-amber-50/80'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-wider uppercase text-zinc-500">
                Comprehension Score
              </p>
              <p className="mt-0.5 text-xl font-bold text-zinc-900">
                {score} / {total} correct ({scorePercent}%)
              </p>
              <p className="mt-0.5 text-xs text-zinc-600">
                {scorePercent >= 75
                  ? 'Strong analytical grasp! This passage is now marked Mastered.'
                  : 'Review the explanations and jump to the evidence paragraphs below.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-2xl bg-[#FAF8F5] px-4 py-3 text-xs text-zinc-600">
          <span>
            Answered <strong className="text-zinc-900">{answeredCount}</strong> of{' '}
            <strong className="text-zinc-900">{total}</strong> questions
          </span>
          <span className="font-medium text-indigo-700">75%+ unlocks Mastery</span>
        </div>
      )}

      {/* Question Cards */}
      <div className="space-y-4">
        {passage.questions.map((question, qIndex) => {
          const selectedIdx = answers[question.id];
          const isCorrect = selectedIdx === question.correctIndex;

          return (
            <div
              key={question.id}
              className="rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-zinc-400">
                    Q{qIndex + 1}
                  </span>
                  <Badge tone="indigo">{question.skill}</Badge>
                  {question.format === 'claim-check' && (
                    <Badge tone="amber">Claim Verification</Badge>
                  )}
                </div>

                {submitted && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      isCorrect ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" />
                        Review
                      </>
                    )}
                  </span>
                )}
              </div>

              <p className="text-sm font-semibold leading-snug text-zinc-900">
                {question.prompt}
              </p>

              <div className="mt-3 space-y-2">
                {question.options.map((option, optIndex) => {
                  const isSelected = selectedIdx === optIndex;
                  const isRightAnswer = optIndex === question.correctIndex;

                  let styleClass =
                    'border-zinc-200 bg-white text-zinc-800 hover:border-indigo-300 hover:bg-indigo-50/40';
                  if (!submitted && isSelected) {
                    styleClass =
                      'border-indigo-600 bg-indigo-50 text-indigo-950 ring-1 ring-indigo-500';
                  } else if (submitted) {
                    if (isRightAnswer) {
                      styleClass =
                        'border-emerald-500 bg-emerald-50 text-emerald-950';
                    } else if (isSelected && !isRightAnswer) {
                      styleClass = 'border-rose-400 bg-rose-50 text-rose-950';
                    } else {
                      styleClass = 'border-zinc-200 bg-zinc-50/60 text-zinc-500';
                    }
                  }

                  return (
                    <button
                      key={optIndex}
                      type="button"
                      disabled={submitted}
                      onClick={() => onSelectAnswer(question.id, optIndex)}
                      className={`flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs leading-relaxed transition ${styleClass}`}
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                        {String.fromCharCode(65 + optIndex)}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="mt-3 space-y-2 rounded-xl bg-[#FAF8F5] p-3 text-xs text-zinc-700">
                  <div className="flex items-start gap-2">
                    <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    <p className="leading-relaxed">{question.explanation}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onJumpToEvidence(
                        question.evidenceParagraphIndex,
                        question.evidenceQuote
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-100/80 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 transition hover:bg-indigo-200/80"
                  >
                    <SearchCheck className="h-3.5 w-3.5" />
                    Show evidence in ¶{question.evidenceParagraphIndex + 1}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <button
          type="button"
          disabled={answeredCount === 0}
          onClick={onSubmit}
          className="w-full rounded-2xl bg-indigo-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
        >
          {answeredCount === total
            ? 'Check Comprehension Answers'
            : `Submit (${answeredCount}/${total} Answered)`}
        </button>
      )}
    </div>
  );
}
