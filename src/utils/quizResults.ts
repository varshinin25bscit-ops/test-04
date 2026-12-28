import type {
  ComprehensionQuestion,
  ComprehensionSkill,
  Passage,
  QuizAttemptRecord,
} from '../types';

export interface QuestionReviewItem {
  question: ComprehensionQuestion;
  selectedIndex: number | undefined;
  isCorrect: boolean;
  isSkipped: boolean;
}

export interface QuizResultDetail {
  passage: Passage;
  attempt: QuizAttemptRecord;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  percentage: number;
  passed: boolean;
  items: QuestionReviewItem[];
  skillSummary: Array<{
    skill: ComprehensionSkill;
    correct: number;
    total: number;
    accuracy: number;
  }>;
  suggestions: string[];
}

const SKILL_ADVICE: Record<ComprehensionSkill, string> = {
  'Main Idea':
    'Before answering, pause after the opening and closing paragraphs and summarize the author’s core thesis in one short sentence.',
  Inference:
    'Look for subtle clues, contrasts, and implied consequences rather than expecting exact phrasing from the text.',
  Vocabulary:
    'Use surrounding sentences for tone and contrast clues, and tap highlighted terms to save unfamiliar words into flashcards.',
  'Evidence & Logic':
    'Always match each claim directly against the paragraph evidence quote—watch out for extreme words like "only" or "never".',
  'Structure & Tone':
    'Notice transition words (e.g., "however", "consequently") and ask why the author placed each paragraph in that exact order.',
};

export function buildQuizResultDetail(
  passage: Passage,
  attempt: QuizAttemptRecord
): QuizResultDetail {
  let correctCount = 0;
  let incorrectCount = 0;
  let skippedCount = 0;

  const skillMap = new Map<ComprehensionSkill, { correct: number; total: number }>();

  const items: QuestionReviewItem[] = passage.questions.map((question) => {
    const selectedIndex = attempt.answers[question.id];
    const isSkipped = selectedIndex === undefined;
    const isCorrect = !isSkipped && selectedIndex === question.correctIndex;

    if (isSkipped) skippedCount += 1;
    else if (isCorrect) correctCount += 1;
    else incorrectCount += 1;

    const current = skillMap.get(question.skill) ?? { correct: 0, total: 0 };
    current.total += 1;
    if (isCorrect) current.correct += 1;
    skillMap.set(question.skill, current);

    return { question, selectedIndex, isCorrect, isSkipped };
  });

  const total = passage.questions.length;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const skillSummary = Array.from(skillMap.entries()).map(([skill, stat]) => ({
    skill,
    correct: stat.correct,
    total: stat.total,
    accuracy: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
  }));

  const suggestions: string[] = [];
  if (percentage === 100) {
    suggestions.push(
      'Perfect score! Challenge yourself by moving up to the next difficulty level or writing an active-recall summary.'
    );
  } else {
    const weakSkills = skillSummary
      .filter((s) => s.accuracy < 100)
      .sort((a, b) => a.accuracy - b.accuracy);
    weakSkills.forEach((s) => {
      suggestions.push(`${s.skill}: ${SKILL_ADVICE[s.skill]}`);
    });
  }

  if (skippedCount > 0) {
    suggestions.push(
      `You left ${skippedCount} ${skippedCount === 1 ? 'question' : 'questions'} unanswered—use "Show evidence" after reviewing to build confidence on every check.`
    );
  }

  return {
    passage,
    attempt,
    correctCount,
    incorrectCount,
    skippedCount,
    percentage,
    passed: percentage >= 75,
    items,
    skillSummary,
    suggestions,
  };
}
