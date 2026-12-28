import { describe, expect, it } from 'vitest';
import { CURATED_PASSAGES, INITIAL_STARTER_FLASHCARDS } from '../data/passages';
import type { FlashcardItem } from '../types';
import { buildPassageNotesMarkdown } from '../utils/exportNotes';
import {
  analyzeReadability,
  calculateStreakDays,
  calculateWpm,
  countWords,
  createCustomPassage,
  evaluateSummaryCoverage,
  scheduleFlashcard,
} from '../utils/readingMetrics';

describe('Curated reading corpus integrity', () => {
  it('ensures every passage vocabulary word exists in the passage text', () => {
    for (const passage of CURATED_PASSAGES) {
      const fullText = passage.paragraphs.join(' ');
      for (const term of passage.vocabulary) {
        const regex = new RegExp(`\\b${term.word}\\b`, 'i');
        expect(regex.test(fullText), `Missing "${term.word}" in ${passage.id}`).toBe(
          true
        );
      }
    }
  });

  it('ensures every question has valid evidence quotes inside its referenced paragraph', () => {
    for (const passage of CURATED_PASSAGES) {
      for (const q of passage.questions) {
        expect(q.evidenceParagraphIndex).toBeGreaterThanOrEqual(0);
        expect(q.evidenceParagraphIndex).toBeLessThan(passage.paragraphs.length);
        expect(q.options.length, `Expected 4 options in ${passage.id} (${q.id})`).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);

        const targetParagraph = passage.paragraphs[q.evidenceParagraphIndex];
        expect(
          targetParagraph.toLowerCase().includes(q.evidenceQuote.toLowerCase()),
          `Evidence quote mismatch in ${passage.id} (${q.id})`
        ).toBe(true);
      }
    }
  });

  it('seeds valid starter flashcards', () => {
    expect(INITIAL_STARTER_FLASHCARDS.length).toBeGreaterThanOrEqual(3);
  });
});

describe('Reading metrics and active learning utilities', () => {
  it('counts words and calculates WPM safely', () => {
    expect(countWords('  Hello   world  from Readora ')).toBe(4);
    expect(calculateWpm(400, 120)).toBe(200);
    expect(calculateWpm(400, 5)).toBe(0);
  });

  it('evaluates summary concept coverage against rubric keywords', () => {
    const passage = CURATED_PASSAGES[0];
    const result = evaluateSummaryCoverage(
      'Biomimicry transfers biological functions such as termite ventilation in Eastgate while respecting regenerative ecological constraints.',
      passage.summaryRubric
    );
    expect(result.matchedIds.length).toBe(passage.summaryRubric.length);
    expect(result.coveragePercent).toBe(100);
  });

  it('schedules flashcard reviews across SRS ratings', () => {
    const card: FlashcardItem = {
      ...INITIAL_STARTER_FLASHCARDS[0],
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      masteryLevel: 'new',
    };
    const anchor = new Date('2026-12-28T10:00:00Z');

    const good1 = scheduleFlashcard(card, 'good', anchor);
    expect(good1.intervalDays).toBe(1);
    expect(good1.repetitions).toBe(1);

    const good2 = scheduleFlashcard(good1, 'good', anchor);
    expect(good2.intervalDays).toBe(4);
    expect(good2.masteryLevel).toBe('reviewing');

    const reset = scheduleFlashcard(good2, 'again', anchor);
    expect(reset.intervalDays).toBe(0);
    expect(reset.repetitions).toBe(0);
    expect(reset.masteryLevel).toBe('learning');
  });

  it('computes active streaks and readability scores', () => {
    const streak = calculateStreakDays(
      {
        '2026-12-28': {
          date: '2026-12-28',
          minutesRead: 12,
          questionsAnswered: 5,
          questionsCorrect: 4,
          wordsReviewed: 3,
        },
        '2026-12-27': {
          date: '2026-12-27',
          minutesRead: 15,
          questionsAnswered: 0,
          questionsCorrect: 0,
          wordsReviewed: 0,
        },
      },
      new Date('2026-12-28T15:00:00')
    );
    expect(streak).toBe(2);

    const analysis = analyzeReadability(
      'Short clear sentences make reading accessible. Simple words help early learners build confidence steadily.'
    );
    expect(analysis.wordCount).toBe(14);
    expect(analysis.fleschEase).toBeGreaterThan(0);
  });

  it('creates custom passages and exports clean markdown notes', () => {
    const custom = createCustomPassage({
      title: 'Memory Systems',
      category: 'Health',
      rawText:
        'Working memory holds temporary thoughts.\n\nLong term memory consolidates enduring concepts during restful sleep cycles.',
    });
    expect(custom.paragraphs.length).toBe(2);
    expect(custom.isCustom).toBe(true);

    const md = buildPassageNotesMarkdown(custom, [
      {
        id: 'h1',
        passageId: custom.id,
        paragraphIndex: 0,
        selectedText: 'Working memory holds temporary thoughts.',
        color: 'amber',
        note: 'Key distinction',
        createdAt: '2026-12-28T12:00:00Z',
      },
    ]);
    expect(md).toContain('# Memory Systems');
    expect(md).toContain('Working memory holds temporary thoughts.');
    expect(md).toContain('**Note:** Key distinction');
  });
});
