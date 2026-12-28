import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import type { Passage, QuizAttemptRecord } from '../../types';
import { buildQuizResultDetail } from '../../utils/quizResults';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { PageHeader } from '../layout/PageHeader';

interface QuizResultsViewProps {
  passages: Passage[];
  quizAttempts: Record<string, QuizAttemptRecord>;
  initialPassageId?: string;
  onOpenPassage: (passageId: string) => void;
  onRetakeQuiz: (passageId: string) => void;
}

export function QuizResultsView({
  passages,
  quizAttempts,
  initialPassageId,
  onOpenPassage,
  onRetakeQuiz,
}: QuizResultsViewProps) {
  const submittedResults = useMemo(() => {
    return passages
      .flatMap((passage) => {
        const attempt = quizAttempts[passage.id];
        if (!attempt?.submitted && Object.keys(attempt?.answers ?? {}).length === 0) {
          return [];
        }
        return [buildQuizResultDetail(passage, attempt)];
      })
      .sort((a, b) => {
        const tA = a.attempt.completedAt ? new Date(a.attempt.completedAt).getTime() : 0;
        const tB = b.attempt.completedAt ? new Date(b.attempt.completedAt).getTime() : 0;
        return tB - tA;
      });
  }, [passages, quizAttempts]);

  const [selectedId, setSelectedId] = useState<string | undefined>(
    initialPassageId && submittedResults.some((r) => r.passage.id === initialPassageId)
      ? initialPassageId
      : submittedResults[0]?.passage.id
  );

  const activeResult =
    submittedResults.find((r) => r.passage.id === selectedId) ?? submittedResults[0];

  if (!activeResult) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Assessment Review"
          title="Quiz Results & Explanations"
          description="Complete any reading passage quiz to inspect correct and incorrect answers, percentage scores, explanations, and tailored study advice."
        />
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title="No quiz results recorded yet"
          description="Open a reading passage, answer its four-option comprehension checks, and return here for a full diagnostic breakdown."
          action={
            passages[0] && (
              <button
                type="button"
                onClick={() => onOpenPassage(passages[0].id)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                Take a Reading Quiz
                <ArrowRight className="h-4 w-4" />
              </button>
            )
          }
        />
      </div>
    );
  }

  const ringRadius = 40;
  const circumference = 2 * Math.PI * ringRadius;
  const offset = circumference * (1 - activeResult.percentage / 100);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Assessment Review"
        title="Quiz Results & Explanations"
        description="Inspect every answer, review explanations grounded in the text, and follow personalized improvement suggestions."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenPassage(activeResult.passage.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Open Passage
            </button>
            <button
              type="button"
              onClick={() => {
                onRetakeQuiz(activeResult.passage.id);
                onOpenPassage(activeResult.passage.id);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake Quiz
            </button>
          </div>
        }
      />

      {/* Quiz Selector Pills */}
      {submittedResults.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {submittedResults.map((res) => {
            const active = res.passage.id === activeResult.passage.id;
            return (
              <button
                key={res.passage.id}
                type="button"
                onClick={() => setSelectedId(res.passage.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-indigo-700 bg-indigo-700 text-white shadow-xs'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-indigo-300'
                }`}
              >
                <span className="max-w-[180px] truncate">{res.passage.title}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : res.passed
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {res.percentage}%
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Score Overview Card */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs sm:flex-row sm:items-center lg:col-span-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="indigo">{activeResult.passage.category}</Badge>
              <Badge tone={activeResult.passed ? 'emerald' : 'amber'}>
                {activeResult.passed ? 'Passed · Mastered' : 'Needs Review'}
              </Badge>
            </div>
            <h2 className="font-editorial mt-3 text-2xl font-bold text-zinc-900">
              {activeResult.passage.title}
            </h2>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-emerald-50 p-3 text-center">
                <p className="text-xl font-bold text-emerald-700">
                  {activeResult.correctCount}
                </p>
                <p className="text-[11px] font-semibold text-emerald-800">Correct</p>
              </div>
              <div className="rounded-2xl bg-rose-50 p-3 text-center">
                <p className="text-xl font-bold text-rose-700">
                  {activeResult.incorrectCount}
                </p>
                <p className="text-[11px] font-semibold text-rose-800">Incorrect</p>
              </div>
              <div className="rounded-2xl bg-zinc-100 p-3 text-center">
                <p className="text-xl font-bold text-zinc-700">
                  {activeResult.skippedCount}
                </p>
                <p className="text-[11px] font-semibold text-zinc-600">Skipped</p>
              </div>
            </div>
          </div>

          <div className="relative h-28 w-28 shrink-0 self-center">
            <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r={ringRadius}
                stroke="#F4F4F5"
                strokeWidth="10"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r={ringRadius}
                stroke={activeResult.passed ? '#059669' : '#D97706'}
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-zinc-900">
                {activeResult.percentage}%
              </span>
              <span className="text-[10px] font-semibold text-zinc-500">SCORE</span>
            </div>
          </div>
        </div>

        {/* Improvement Suggestions Card */}
        <section className="rounded-3xl border border-amber-200/80 bg-amber-50/55 p-6 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-amber-900">
            <Lightbulb className="h-4 w-4 text-amber-600" />
            <h3 className="text-sm font-bold">Improvement Suggestions</h3>
          </div>
          <ul className="space-y-2.5 text-xs leading-relaxed text-amber-950/90">
            {activeResult.suggestions.map((tip, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 rounded-xl bg-white/80 p-3 shadow-xs"
              >
                <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Question-by-Question Review */}
      <section className="space-y-4">
        <h3 className="text-base font-bold text-zinc-900">
          Detailed Answer Breakdown ({activeResult.items.length} Questions)
        </h3>

        <div className="space-y-4">
          {activeResult.items.map((item, idx) => {
            const { question, selectedIndex, isCorrect, isSkipped } = item;
            return (
              <article
                key={question.id}
                className={`rounded-3xl border bg-white p-5 shadow-xs ${
                  isCorrect
                    ? 'border-emerald-200'
                    : isSkipped
                    ? 'border-zinc-200'
                    : 'border-rose-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-400">
                      Q{idx + 1}
                    </span>
                    <Badge tone="indigo">{question.skill}</Badge>
                  </div>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                      Correct Answer
                    </span>
                  ) : isSkipped ? (
                    <Badge tone="slate">Skipped</Badge>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600">
                      <XCircle className="h-4 w-4" />
                      Incorrect Answer
                    </span>
                  )}
                </div>

                <p className="mt-2.5 text-sm font-semibold text-zinc-900">
                  {question.prompt}
                </p>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {question.options.map((opt, optIdx) => {
                    const isRight = optIdx === question.correctIndex;
                    const isChosen = optIdx === selectedIndex;

                    let style = 'border-zinc-200 bg-zinc-50/50 text-zinc-500';
                    if (isRight) {
                      style = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                    } else if (isChosen && !isRight) {
                      style = 'border-rose-400 bg-rose-50 text-rose-950 font-semibold';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${style}`}
                      >
                        <span className="font-bold">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span className="flex-1">{opt}</span>
                        {isRight && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                        {isChosen && !isRight && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 rounded-2xl bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-zinc-700">
                  <p>
                    <strong className="text-zinc-900">Explanation: </strong>
                    {question.explanation}
                  </p>
                  <p className="mt-1.5 border-l-2 border-indigo-400 pl-2.5 italic text-zinc-600">
                    ¶{question.evidenceParagraphIndex + 1}: “{question.evidenceQuote}”
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
