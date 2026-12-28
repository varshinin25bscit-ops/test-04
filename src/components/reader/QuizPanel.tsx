import {
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  SearchCheck,
  XCircle,
} from 'lucide-react';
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

  const answeredCount = passage.questions.filter(
    (q) => answers[q.id] !== undefined
  ).length;

  const liveCorrectCount = passage.questions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const displayScore = submitted ? (attempt?.score ?? liveCorrectCount) : liveCorrectCount;
  const scoreDenominator = submitted ? total : Math.max(1, answeredCount);
  const livePercent =
    answeredCount > 0 ? Math.round((displayScore / scoreDenominator) * 100) : 0;
  const finalPercent = total > 0 ? Math.round((displayScore / total) * 100) : 0;
  const progressPct = total > 0 ? Math.round((answeredCount / total) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Live Score / Final Summary Banner */}
      {submitted ? (
        <div
          className={`rounded-2xl border p-4 ${
            finalPercent >= 75
              ? 'border-emerald-200 bg-emerald-50/85'
              : 'border-amber-200 bg-amber-50/85'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-wider text-zinc-500 uppercase">
                Final Comprehension Score
              </p>
              <p className="mt-0.5 text-xl font-bold text-zinc-900">
                {displayScore} / {total} correct ({finalPercent}%)
              </p>
              <p className="mt-0.5 text-xs text-zinc-600">
                {finalPercent >= 75
                  ? 'Great mastery! This passage is now marked Mastered.'
                  : 'Review the explanations and jump to the evidence quotes below.'}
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
        <div className="space-y-2.5 rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-zinc-600">
              Answered <strong className="text-zinc-900">{answeredCount}</strong>/{total}
              {answeredCount > 0 && (
                <>
                  {' '}
                  ·{' '}
                  <strong className="text-emerald-700">
                    {liveCorrectCount} correct ({livePercent}%)
                  </strong>
                </>
              )}
            </span>

            {answeredCount > 0 ? (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 font-semibold text-zinc-500 hover:text-zinc-900"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            ) : (
              <span className="font-semibold text-indigo-700">
                Instant Validation On
              </span>
            )}
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Question Cards */}
      <div className="space-y-4">
        {passage.questions.map((question, qIndex) => {
          const selectedIdx = answers[question.id];
          const isAnswered = selectedIdx !== undefined;
          const isCorrect = isAnswered && selectedIdx === question.correctIndex;

          return (
            <div
              key={question.id}
              className={`rounded-2xl border bg-white p-4 shadow-xs transition ${
                isAnswered
                  ? isCorrect
                    ? 'border-emerald-200'
                    : 'border-rose-200'
                  : 'border-zinc-200/90'
              }`}
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-zinc-400">
                    Q{qIndex + 1}
                  </span>
                  <Badge tone="indigo">{question.skill}</Badge>
                  {question.format === 'claim-check' && (
                    <Badge tone="amber">Claim Check</Badge>
                  )}
                </div>

                {isAnswered && (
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
                        Incorrect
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
                    'border-zinc-200 bg-white text-zinc-800 hover:border-indigo-300 hover:bg-indigo-50/40 cursor-pointer';
                  if (isAnswered) {
                    if (isRightAnswer) {
                      styleClass =
                        'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                    } else if (isSelected && !isRightAnswer) {
                      styleClass =
                        'border-rose-400 bg-rose-50 text-rose-950';
                    } else {
                      styleClass =
                        'border-zinc-200 bg-zinc-50/60 text-zinc-400';
                    }
                  }

                  return (
                    <button
                      key={optIndex}
                      type="button"
                      disabled={isAnswered || submitted}
                      onClick={() => onSelectAnswer(question.id, optIndex)}
                      className={`flex w-full items-start justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs leading-relaxed transition ${styleClass}`}
                    >
                      <span className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                          {String.fromCharCode(65 + optIndex)}
                        </span>
                        <span>{option}</span>
                      </span>

                      {isAnswered && isRightAnswer && (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      {isAnswered && isSelected && !isRightAnswer && (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`mt-3 space-y-2 rounded-xl p-3 text-xs ${
                    isCorrect
                      ? 'bg-emerald-50/70 text-emerald-950'
                      : 'bg-[#FAF8F5] text-zinc-700'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <HelpCircle
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isCorrect ? 'text-emerald-600' : 'text-indigo-600'
                      }`}
                    />
                    <p className="leading-relaxed">
                      <strong className="mr-1">
                        {isCorrect ? 'Well spotted!' : `Answer ${String.fromCharCode(65 + question.correctIndex)}:`}
                      </strong>
                      {question.explanation}
                    </p>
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

      {!submitted && answeredCount > 0 && (
        <button
          type="button"
          onClick={onSubmit}
          className="w-full rounded-2xl bg-indigo-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800"
        >
          {answeredCount === total
            ? `Save Final Score (${liveCorrectCount}/${total})`
            : `Finish & Save Score (${answeredCount}/${total} Answered)`}
        </button>
      )}
    </div>
  );
}
