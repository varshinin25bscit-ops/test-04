import type {
  DailyActivity,
  DifficultyLevel,
  FlashcardItem,
  MasteryLevel,
  Passage,
  PassageCategory,
  SrsRating,
  SummaryRubricPoint,
} from '../types';

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function getPassageWordCount(passage: Pick<Passage, 'paragraphs'>): number {
  return passage.paragraphs.reduce((sum, p) => sum + countWords(p), 0);
}

export function estimateReadMinutes(wordCount: number, wpm = 200): number {
  return Math.max(1, Math.round(wordCount / wpm));
}

export function calculateWpm(wordCount: number, elapsedSeconds: number): number {
  if (elapsedSeconds < 10 || wordCount <= 0) return 0;
  const minutes = elapsedSeconds / 60;
  return Math.min(650, Math.max(40, Math.round(wordCount / minutes)));
}

export function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const stripped = clean
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '');
  const matches = stripped.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

export function analyzeReadability(text: string): {
  wordCount: number;
  sentenceCount: number;
  avgWordsPerSentence: number;
  fleschEase: number;
  suggestedDifficulty: DifficultyLevel;
  suggestedCefr: string;
} {
  const wordCount = countWords(text);
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const sentenceCount = Math.max(1, sentences.length);
  const words = text.trim().split(/\s+/).filter(Boolean);
  const totalSyllables = words.reduce((acc, w) => acc + countSyllables(w), 0);

  const avgWordsPerSentence = wordCount / sentenceCount;
  const avgSyllablesPerWord = wordCount > 0 ? totalSyllables / wordCount : 1.4;
  const rawFlesch = 206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;
  const fleschEase = Math.max(0, Math.min(100, Math.round(rawFlesch)));

  let suggestedDifficulty: DifficultyLevel = 'Intermediate';
  let suggestedCefr = 'B2';

  if (fleschEase >= 65) {
    suggestedDifficulty = 'Foundational';
    suggestedCefr = 'B1';
  } else if (fleschEase < 45) {
    suggestedDifficulty = 'Advanced';
    suggestedCefr = 'C1';
  }

  return {
    wordCount,
    sentenceCount,
    avgWordsPerSentence: Number(avgWordsPerSentence.toFixed(1)),
    fleschEase,
    suggestedDifficulty,
    suggestedCefr,
  };
}

export function evaluateSummaryCoverage(
  summaryText: string,
  rubric: SummaryRubricPoint[]
): {
  matchedIds: string[];
  coveragePercent: number;
  wordCount: number;
} {
  const normalized = summaryText.toLowerCase();
  const wordCount = countWords(summaryText);
  if (rubric.length === 0) {
    return { matchedIds: [], coveragePercent: wordCount >= 20 ? 100 : 0, wordCount };
  }

  const matchedIds = rubric
    .filter((point) =>
      point.keywords.some((kw) => normalized.includes(kw.toLowerCase()))
    )
    .map((point) => point.id);

  const coveragePercent = Math.round((matchedIds.length / rubric.length) * 100);
  return { matchedIds, coveragePercent, wordCount };
}

export function scheduleFlashcard(
  card: FlashcardItem,
  rating: SrsRating,
  now: Date = new Date()
): FlashcardItem {
  let { intervalDays, easeFactor, repetitions } = card;

  if (rating === 'again') {
    repetitions = 0;
    intervalDays = 0;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
  } else if (rating === 'hard') {
    repetitions = repetitions + 1;
    intervalDays = repetitions === 1 ? 1 : Math.max(2, Math.round(intervalDays * 1.2));
    easeFactor = Math.max(1.3, Number((easeFactor - 0.1).toFixed(2)));
  } else if (rating === 'good') {
    repetitions = repetitions + 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 4;
    else intervalDays = Math.round(intervalDays * easeFactor);
  } else {
    // easy
    repetitions = repetitions + 1;
    if (repetitions === 1) intervalDays = 3;
    else if (repetitions === 2) intervalDays = 7;
    else intervalDays = Math.round(intervalDays * easeFactor * 1.3);
    easeFactor = Math.min(2.8, Number((easeFactor + 0.12).toFixed(2)));
  }

  let masteryLevel: MasteryLevel = 'learning';
  if (rating === 'again') {
    masteryLevel = 'learning';
  } else if (intervalDays >= 14 || (repetitions >= 3 && rating === 'easy')) {
    masteryLevel = 'mastered';
  } else if (repetitions >= 2) {
    masteryLevel = 'reviewing';
  }

  const nextDate = new Date(now);
  if (intervalDays === 0) {
    nextDate.setMinutes(nextDate.getMinutes() + 10);
  } else {
    nextDate.setDate(nextDate.getDate() + intervalDays);
  }

  return {
    ...card,
    intervalDays,
    easeFactor,
    repetitions,
    masteryLevel,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextDate.toISOString(),
  };
}

export function isCardDue(card: FlashcardItem, now: Date = new Date()): boolean {
  return new Date(card.nextReviewAt).getTime() <= now.getTime();
}

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLastNDays(n: number, anchor: Date = new Date()): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(anchor);
    d.setDate(d.getDate() - i);
    days.push(toLocalDateKey(d));
  }
  return days;
}

export function calculateStreakDays(
  dailyActivity: Record<string, DailyActivity>,
  anchor: Date = new Date()
): number {
  let streak = 0;
  const cursor = new Date(anchor);

  const todayKey = toLocalDateKey(cursor);
  const todayEntry = dailyActivity[todayKey];
  const hasActivityToday =
    todayEntry &&
    (todayEntry.minutesRead > 0 ||
      todayEntry.questionsAnswered > 0 ||
      todayEntry.wordsReviewed > 0);

  if (!hasActivityToday) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let i = 0; i < 365; i++) {
    const key = toLocalDateKey(cursor);
    const entry = dailyActivity[key];
    const active =
      entry &&
      (entry.minutesRead > 0 ||
        entry.questionsAnswered > 0 ||
        entry.wordsReviewed > 0);
    if (!active) break;
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function createCustomPassage(input: {
  title: string;
  author?: string;
  category: PassageCategory;
  rawText: string;
}): Passage {
  const paragraphs = input.rawText
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 0);

  const safeParagraphs =
    paragraphs.length > 0
      ? paragraphs
      : [input.rawText.replace(/\s+/g, ' ').trim()];

  const metrics = analyzeReadability(safeParagraphs.join(' '));
  const id = `custom-${Date.now()}`;
  const firstQuote = safeParagraphs[0].slice(0, 140);

  const commonStopWords = new Set([
    'about', 'above', 'after', 'again', 'because', 'before', 'being', 'between',
    'could', 'every', 'first', 'found', 'great', 'might', 'never', 'other',
    'should', 'since', 'small', 'still', 'study', 'their', 'there', 'these',
    'thing', 'think', 'those', 'three', 'through', 'under', 'water', 'where',
    'which', 'while', 'world', 'would', 'years',
  ]);

  const keywordCandidates = Array.from(
    new Set(
      safeParagraphs
        .join(' ')
        .toLowerCase()
        .replace(/[^a-z\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 6 && !commonStopWords.has(w))
    )
  ).slice(0, 6);

  return {
    id,
    title: input.title.trim() || 'Untitled Study Passage',
    subtitle: `${metrics.wordCount} words · Imported custom reading`,
    author: input.author?.trim() || 'Personal Library',
    category: input.category,
    difficulty: metrics.suggestedDifficulty,
    cefr: metrics.suggestedCefr,
    estimatedMinutes: estimateReadMinutes(metrics.wordCount),
    paragraphs: safeParagraphs,
    vocabulary: [],
    questions: [
      {
        id: `${id}-q1`,
        skill: 'Main Idea',
        format: 'multiple-choice',
        prompt: 'Which approach best captures the central thesis of an imported text like this?',
        options: [
          'Identifying the recurring claim supported across the opening and closing paragraphs',
          'Memorizing isolated statistics without considering how paragraphs connect',
          'Treating illustrative examples as the primary conclusion',
          'Focusing only on unfamiliar vocabulary definitions',
        ],
        correctIndex: 0,
        explanation:
          'Active readers synthesize the central thesis by linking the opening framing to the evidence and conclusion developed across paragraphs.',
        evidenceParagraphIndex: 0,
        evidenceQuote: firstQuote,
      },
    ],
    keyTakeaways: [
      'Identify the author’s core thesis and supporting evidence in each paragraph.',
      'Highlight unfamiliar terms and summarize key claims in your own words in the Summary Lab.',
    ],
    summaryRubric: [
      {
        id: `${id}-r1`,
        label: 'Captures the central argument or topic',
        keywords: keywordCandidates.slice(0, 3),
      },
      {
        id: `${id}-r2`,
        label: 'References supporting evidence or implications',
        keywords: keywordCandidates.slice(3, 6),
      },
    ],
    modelSummary:
      'Use the Guided Summary Lab to synthesize the main thesis, supporting evidence, and practical conclusion of your imported passage in 2–4 concise sentences.',
    isCustom: true,
    createdAt: new Date().toISOString(),
  };
}
