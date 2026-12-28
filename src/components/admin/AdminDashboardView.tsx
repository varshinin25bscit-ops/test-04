import { useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import type {
  ComprehensionQuestion,
  ComprehensionSkill,
  DifficultyLevel,
  LearningMilestone,
  MilestoneMetric,
  Passage,
  PassageCategory,
} from '../../types';
import { READING_CATEGORIES } from '../../utils/libraryHelpers';
import { estimateReadMinutes, getPassageWordCount } from '../../utils/readingMetrics';
import { Badge } from '../common/Badge';
import { PageHeader } from '../layout/PageHeader';

interface AdminDashboardViewProps {
  passages: Passage[];
  milestones: LearningMilestone[];
  onSavePassage: (passage: Passage, isNew: boolean) => void;
  onDeletePassage: (passageId: string) => void;
  onSaveMilestone: (milestone: LearningMilestone) => void;
  onDeleteMilestone: (milestoneId: string) => void;
}

type AdminTab = 'passages' | 'questions' | 'milestones';

const SKILLS: ComprehensionSkill[] = [
  'Main Idea',
  'Inference',
  'Vocabulary',
  'Evidence & Logic',
  'Structure & Tone',
];

const MILESTONE_METRICS: Array<{ value: MilestoneMetric; label: string }> = [
  { value: 'mastered_passages', label: 'Mastered Passages' },
  { value: 'minutes_read', label: 'Total Minutes Read' },
  { value: 'highlights', label: 'Highlights Created' },
  { value: 'summaries', label: 'Summaries Written' },
  { value: 'flashcards', label: 'Vocabulary Cards' },
  { value: 'quizzes_passed', label: 'Quizzes Passed (75%+)' },
  { value: 'streak_days', label: 'Active Streak Days' },
  { value: 'points', label: 'Total XP Points' },
];

export function AdminDashboardView({
  passages,
  milestones,
  onSavePassage,
  onDeletePassage,
  onSaveMilestone,
  onDeleteMilestone,
}: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('passages');

  // Passage Form State
  const [editingPassageId, setEditingPassageId] = useState<string | null>(null);
  const [showPassageForm, setShowPassageForm] = useState(false);
  const [pTitle, setPTitle] = useState('');
  const [pSubtitle, setPSubtitle] = useState('');
  const [pAuthor, setPAuthor] = useState('Readora Editorial');
  const [pCategory, setPCategory] = useState<PassageCategory>('Science');
  const [pDifficulty, setPDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [pCefr, setPCefr] = useState('B2');
  const [pBody, setPBody] = useState('');

  // Question Manager State
  const [selectedPassageId, setSelectedPassageId] = useState<string>(
    passages[0]?.id ?? ''
  );
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [qPrompt, setQPrompt] = useState('');
  const [qSkill, setQSkill] = useState<ComprehensionSkill>('Main Idea');
  const [qOptions, setQOptions] = useState<[string, string, string, string]>([
    '',
    '',
    '',
    '',
  ]);
  const [qCorrectIdx, setQCorrectIdx] = useState(0);
  const [qExplanation, setQExplanation] = useState('');
  const [qParaIdx, setQParaIdx] = useState(0);
  const [qQuote, setQQuote] = useState('');

  // Milestone Form State
  const [editingMilestoneId, setEditingMilestoneId] = useState<string | null>(null);
  const [mTitle, setMTitle] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mMetric, setMMetric] = useState<MilestoneMetric>('mastered_passages');
  const [mTarget, setMTarget] = useState(1);
  const [mPoints, setMPoints] = useState(50);

  const [toast, setToast] = useState('');
  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  };

  const resetPassageForm = () => {
    setEditingPassageId(null);
    setShowPassageForm(false);
    setPTitle('');
    setPSubtitle('');
    setPAuthor('Readora Editorial');
    setPCategory('Science');
    setPDifficulty('Intermediate');
    setPCefr('B2');
    setPBody('');
  };

  const startEditPassage = (passage: Passage) => {
    setEditingPassageId(passage.id);
    setShowPassageForm(true);
    setPTitle(passage.title);
    setPSubtitle(passage.subtitle);
    setPAuthor(passage.author);
    setPCategory(passage.category);
    setPDifficulty(passage.difficulty);
    setPCefr(passage.cefr);
    setPBody(passage.paragraphs.join('\n\n'));
  };

  const handleSavePassage = (e: React.FormEvent) => {
    e.preventDefault();
    const paragraphs = pBody
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    if (!pTitle.trim() || paragraphs.length === 0) return;

    const wordCount = paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
    const existing = editingPassageId
      ? passages.find((p) => p.id === editingPassageId)
      : undefined;

    const nextPassage: Passage = existing
      ? {
          ...existing,
          title: pTitle.trim(),
          subtitle: pSubtitle.trim() || `${wordCount} words`,
          author: pAuthor.trim() || 'Readora Editorial',
          category: pCategory,
          difficulty: pDifficulty,
          cefr: pCefr.trim() || 'B2',
          estimatedMinutes: estimateReadMinutes(wordCount),
          paragraphs,
        }
      : {
          id: `admin-${Date.now()}`,
          title: pTitle.trim(),
          subtitle: pSubtitle.trim() || `${wordCount} words · Curated reading`,
          author: pAuthor.trim() || 'Readora Editorial',
          category: pCategory,
          difficulty: pDifficulty,
          cefr: pCefr.trim() || 'B2',
          estimatedMinutes: estimateReadMinutes(wordCount),
          paragraphs,
          vocabulary: [],
          questions: [],
          keyTakeaways: ['Analyze the main claim and supporting evidence.'],
          summaryRubric: [],
          modelSummary: 'Summarize the core thesis and supporting points.',
          isCustom: true,
          createdAt: new Date().toISOString(),
        };

    onSavePassage(nextPassage, !existing);
    flash(existing ? 'Passage updated.' : 'New passage added to Library.');
    resetPassageForm();
  };

  const selectedPassage =
    passages.find((p) => p.id === selectedPassageId) ?? passages[0];

  const resetQuestionForm = () => {
    setEditingQuestionId(null);
    setQPrompt('');
    setQSkill('Main Idea');
    setQOptions(['', '', '', '']);
    setQCorrectIdx(0);
    setQExplanation('');
    setQParaIdx(0);
    setQQuote('');
  };

  const startEditQuestion = (q: ComprehensionQuestion) => {
    setEditingQuestionId(q.id);
    setQPrompt(q.prompt);
    setQSkill(q.skill);
    setQOptions([
      q.options[0] ?? '',
      q.options[1] ?? '',
      q.options[2] ?? '',
      q.options[3] ?? '',
    ]);
    setQCorrectIdx(q.correctIndex);
    setQExplanation(q.explanation);
    setQParaIdx(q.evidenceParagraphIndex);
    setQQuote(q.evidenceQuote);
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPassage || !qPrompt.trim() || qOptions.some((o) => !o.trim())) {
      return;
    }

    const safeParaIdx = Math.max(
      0,
      Math.min(selectedPassage.paragraphs.length - 1, qParaIdx)
    );
    const nextQuestion: ComprehensionQuestion = {
      id: editingQuestionId ?? `${selectedPassage.id}-q-${Date.now()}`,
      skill: qSkill,
      format: 'multiple-choice',
      prompt: qPrompt.trim(),
      options: qOptions.map((o) => o.trim()),
      correctIndex: qCorrectIdx,
      explanation: qExplanation.trim() || 'Review the referenced paragraph carefully.',
      evidenceParagraphIndex: safeParaIdx,
      evidenceQuote:
        qQuote.trim() ||
        selectedPassage.paragraphs[safeParaIdx]?.slice(0, 120) ||
        '',
    };

    const nextQuestions = editingQuestionId
      ? selectedPassage.questions.map((q) =>
          q.id === editingQuestionId ? nextQuestion : q
        )
      : [...selectedPassage.questions, nextQuestion];

    onSavePassage({ ...selectedPassage, questions: nextQuestions }, false);
    flash(editingQuestionId ? 'Question updated.' : 'Question added.');
    resetQuestionForm();
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (!selectedPassage) return;
    onSavePassage(
      {
        ...selectedPassage,
        questions: selectedPassage.questions.filter((q) => q.id !== questionId),
      },
      false
    );
    flash('Question deleted.');
  };

  const resetMilestoneForm = () => {
    setEditingMilestoneId(null);
    setMTitle('');
    setMDesc('');
    setMMetric('mastered_passages');
    setMTarget(1);
    setMPoints(50);
  };

  const startEditMilestone = (m: LearningMilestone) => {
    setEditingMilestoneId(m.id);
    setMTitle(m.title);
    setMDesc(m.description);
    setMMetric(m.metric);
    setMTarget(m.target);
    setMPoints(m.pointsReward);
  };

  const handleSaveMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim() || !mDesc.trim()) return;
    onSaveMilestone({
      id: editingMilestoneId ?? `ms-custom-${Date.now()}`,
      title: mTitle.trim(),
      description: mDesc.trim(),
      metric: mMetric,
      target: Math.max(1, mTarget),
      pointsReward: Math.max(10, mPoints),
      isCustom: true,
    });
    flash(editingMilestoneId ? 'Milestone updated.' : 'Milestone created.');
    resetMilestoneForm();
  };

  const totalQuestions = passages.reduce((sum, p) => sum + p.questions.length, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Curriculum Management"
        title="Admin Dashboard"
        description="Add, edit, delete, and categorize reading passages, four-option comprehension questions, and learning milestones."
        actions={
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800">
            <ShieldCheck className="h-4 w-4" />
            {passages.length} Passages · {totalQuestions} Questions · {milestones.length} Milestones
          </div>
        }
      />

      {toast && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {toast}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xs">
        {(
          [
            { id: 'passages', label: `Passages (${passages.length})`, icon: BookOpen },
            { id: 'questions', label: `Questions (${totalQuestions})`, icon: ClipboardCheck },
            { id: 'milestones', label: `Milestones (${milestones.length})`, icon: Trophy },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-indigo-700 text-white shadow-xs'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* PASSAGES TAB */}
      {activeTab === 'passages' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                resetPassageForm();
                setShowPassageForm(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
            >
              <Plus className="h-4 w-4" />
              Add Reading Passage
            </button>
          </div>

          {showPassageForm && (
            <form
              onSubmit={handleSavePassage}
              className="space-y-4 rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-zinc-900">
                  {editingPassageId ? 'Edit Passage' : 'Create New Passage'}
                </h3>
                <button
                  type="button"
                  onClick={resetPassageForm}
                  className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  required
                  type="text"
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  placeholder="Passage title *"
                  className="rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  value={pAuthor}
                  onChange={(e) => setPAuthor(e.target.value)}
                  placeholder="Author name"
                  className="rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <input
                type="text"
                value={pSubtitle}
                onChange={(e) => setPSubtitle(e.target.value)}
                placeholder="Short description / subtitle"
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />

              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value as PassageCategory)}
                  className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  {READING_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={pDifficulty}
                  onChange={(e) => setPDifficulty(e.target.value as DifficultyLevel)}
                  className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <input
                  type="text"
                  value={pCefr}
                  onChange={(e) => setPCefr(e.target.value)}
                  placeholder="CEFR (e.g., B2)"
                  className="rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <textarea
                required
                rows={6}
                value={pBody}
                onChange={(e) => setPBody(e.target.value)}
                placeholder="Paste paragraphs separated by blank lines *"
                className="w-full rounded-2xl border border-zinc-300 px-4 py-3 text-sm leading-relaxed outline-none focus:border-indigo-500"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={resetPassageForm}
                  className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Passage
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {passages.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="indigo">{p.category}</Badge>
                    <Badge
                      tone={
                        p.difficulty === 'Beginner'
                          ? 'emerald'
                          : p.difficulty === 'Intermediate'
                          ? 'amber'
                          : 'rose'
                      }
                    >
                      {p.difficulty} · {p.cefr}
                    </Badge>
                    <span className="text-[11px] text-zinc-500">
                      {getPassageWordCount(p)}w · {p.estimatedMinutes}m · {p.questions.length} Qs
                    </span>
                  </div>
                  <h3 className="font-editorial mt-1.5 truncate text-lg font-bold text-zinc-900">
                    {p.title}
                  </h3>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEditPassage(p)}
                    className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPassageId(p.id);
                      setActiveTab('questions');
                    }}
                    className="rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    Questions
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeletePassage(p.id);
                      flash('Passage removed.');
                    }}
                    className="rounded-xl p-2 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${p.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QUESTIONS TAB */}
      {activeTab === 'questions' && selectedPassage && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl border border-zinc-200/90 bg-white p-5 shadow-xs">
              <label className="mb-1.5 block text-xs font-bold text-zinc-700">
                Select Passage to Manage Questions
              </label>
              <select
                value={selectedPassage.id}
                onChange={(e) => {
                  setSelectedPassageId(e.target.value);
                  resetQuestionForm();
                }}
                className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                {passages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.questions.length} Qs)
                  </option>
                ))}
              </select>

              <form onSubmit={handleSaveQuestion} className="mt-4 space-y-3">
                <h4 className="text-xs font-bold text-indigo-700 uppercase">
                  {editingQuestionId ? 'Edit Question' : 'Add 4-Option Question'}
                </h4>

                <select
                  value={qSkill}
                  onChange={(e) => setQSkill(e.target.value as ComprehensionSkill)}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                >
                  {SKILLS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <textarea
                  required
                  rows={2}
                  value={qPrompt}
                  onChange={(e) => setQPrompt(e.target.value)}
                  placeholder="Question prompt *"
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />

                <div className="space-y-2">
                  {qOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="correct-option"
                        checked={qCorrectIdx === idx}
                        onChange={() => setQCorrectIdx(idx)}
                        className="accent-emerald-600"
                        title={`Mark Option ${String.fromCharCode(65 + idx)} correct`}
                      />
                      <input
                        required
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const next = [...qOptions] as [string, string, string, string];
                          next[idx] = e.target.value;
                          setQOptions(next);
                        }}
                        placeholder={`Option ${String.fromCharCode(65 + idx)} *`}
                        className="flex-1 rounded-xl border border-zinc-300 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
                      />
                    </div>
                  ))}
                </div>

                <textarea
                  rows={2}
                  value={qExplanation}
                  onChange={(e) => setQExplanation(e.target.value)}
                  placeholder="Explanation shown after answering"
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />

                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={qParaIdx}
                    onChange={(e) => setQParaIdx(Number(e.target.value))}
                    className="rounded-xl border border-zinc-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {selectedPassage.paragraphs.map((_, idx) => (
                      <option key={idx} value={idx}>
                        ¶{idx + 1}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={qQuote}
                    onChange={(e) => setQQuote(e.target.value)}
                    placeholder="Evidence quote (optional)"
                    className="col-span-2 rounded-xl border border-zinc-300 px-3 py-1.5 text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  {editingQuestionId && (
                    <button
                      type="button"
                      onClick={resetQuestionForm}
                      className="rounded-xl border border-zinc-300 px-3 py-1.5 text-xs text-zinc-600"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {editingQuestionId ? 'Update' : 'Add Question'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {selectedPassage.questions.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center text-xs text-zinc-500">
                No questions for this passage yet. Use the form on the left to add one.
              </p>
            ) : (
              selectedPassage.questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-zinc-400">Q{idx + 1}</span>
                      <Badge tone="indigo">{q.skill}</Badge>
                      <span className="text-[11px] font-semibold text-emerald-700">
                        Answer: {String.fromCharCode(65 + q.correctIndex)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEditQuestion(q)}
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-zinc-900">{q.prompt}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* MILESTONES TAB */}
      {activeTab === 'milestones' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveMilestone}
            className="space-y-3 rounded-3xl border border-zinc-200/90 bg-white p-5 shadow-xs lg:col-span-5"
          >
            <h3 className="text-sm font-bold text-zinc-900">
              {editingMilestoneId ? 'Edit Learning Milestone' : 'Create Learning Milestone'}
            </h3>

            <input
              required
              type="text"
              value={mTitle}
              onChange={(e) => setMTitle(e.target.value)}
              placeholder="Milestone title *"
              className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <textarea
              required
              rows={2}
              value={mDesc}
              onChange={(e) => setMDesc(e.target.value)}
              placeholder="Description shown to students *"
              className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-indigo-500"
            />

            <select
              value={mMetric}
              onChange={(e) => setMMetric(e.target.value as MilestoneMetric)}
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
            >
              {MILESTONE_METRICS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Metric: {opt.label}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-zinc-600">
                  Target Count
                </label>
                <input
                  type="number"
                  min={1}
                  value={mTarget}
                  onChange={(e) => setMTarget(Number(e.target.value))}
                  className="w-full rounded-xl border border-zinc-300 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-zinc-600">
                  XP Reward
                </label>
                <input
                  type="number"
                  min={10}
                  step={5}
                  value={mPoints}
                  onChange={(e) => setMPoints(Number(e.target.value))}
                  className="w-full rounded-xl border border-zinc-300 px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              {editingMilestoneId && (
                <button
                  type="button"
                  onClick={resetMilestoneForm}
                  className="rounded-xl border border-zinc-300 px-3 py-1.5 text-xs text-zinc-600"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
              >
                <Save className="h-3.5 w-3.5" />
                {editingMilestoneId ? 'Update' : 'Add Milestone'}
              </button>
            </div>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {milestones.map((m) => (
              <div
                key={m.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-zinc-900">{m.title}</h4>
                    <Badge tone="amber">+{m.pointsReward} XP</Badge>
                    <Badge tone="slate">Target: {m.target}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-zinc-600">{m.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => startEditMilestone(m)}
                    className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteMilestone(m.id);
                      flash('Milestone removed.');
                    }}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
