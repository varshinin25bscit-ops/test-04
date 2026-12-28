import { useCallback, useMemo } from 'react';
import { CURATED_PASSAGES, INITIAL_STARTER_FLASHCARDS } from '../data/passages';
import type {
  ComprehensionSkill,
  DailyActivity,
  FlashcardItem,
  HighlightColor,
  LearningMilestone,
  Passage,
  PassageCategory,
  PassageProgress,
  ReaderSettings,
  ReadoraState,
  SrsRating,
  SummaryDraftRecord,
  TextHighlight,
  VocabTerm,
} from '../types';
import {
  calculateBasePoints,
  DEFAULT_MILESTONES,
  getAchievementBadges,
  getActiveMilestones,
  getDailyChallenges,
  getLearnerLevel,
} from '../utils/challenges';
import {
  calculateStreakDays,
  calculateWpm,
  createCustomPassage,
  getPassageWordCount,
  isCardDue,
  scheduleFlashcard,
  toLocalDateKey,
} from '../utils/readingMetrics';
import { useLocalStorage } from './useLocalStorage';

const BASE_STORAGE_KEY = 'readora.studio.v1';

export function getStudioStorageKey(scopeId?: string): string {
  return scopeId ? `${BASE_STORAGE_KEY}.${scopeId}` : BASE_STORAGE_KEY;
}

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  theme: 'paper',
  font: 'serif',
  fontSize: 18,
  lineHeight: 1.75,
  width: 'balanced',
  focusMode: false,
  showVocabUnderlines: true,
};

function createInitialState(): ReadoraState {
  return {
    customPassages: [],
    editedCuratedPassages: {},
    deletedCuratedPassageIds: [],
    passageProgress: {},
    bookmarkedPassageIds: [],
    favoritePassageIds: [],
    highlights: [],
    quizAttempts: {},
    summaries: {},
    flashcards: INITIAL_STARTER_FLASHCARDS,
    dailyActivity: {},
    dailyGoalMinutes: 20,
    readerSettings: DEFAULT_READER_SETTINGS,
    claimedRewards: {},
    bonusPoints: 0,
    customMilestones: [],
    deletedDefaultMilestoneIds: [],
  };
}

function emptyDay(date: string): DailyActivity {
  return {
    date,
    minutesRead: 0,
    questionsAnswered: 0,
    questionsCorrect: 0,
    wordsReviewed: 0,
  };
}

export function useReadoraStore(storageScopeId?: string) {
  const storageKey = getStudioStorageKey(storageScopeId);
  const [state, setState] = useLocalStorage<ReadoraState>(
    storageKey,
    createInitialState()
  );

  const allPassages = useMemo<Passage[]>(() => {
    const deletedSet = new Set(state.deletedCuratedPassageIds ?? []);
    const editedMap = state.editedCuratedPassages ?? {};
    const curated = CURATED_PASSAGES.filter((p) => !deletedSet.has(p.id)).map(
      (p) => editedMap[p.id] ?? p
    );
    return [...state.customPassages, ...curated];
  }, [
    state.customPassages,
    state.deletedCuratedPassageIds,
    state.editedCuratedPassages,
  ]);

  const recordReadingTick = useCallback((passageId: string, deltaSeconds: number) => {
    if (deltaSeconds <= 0) return;
    const todayKey = toLocalDateKey();
    setState((prev) => {
      const existing = prev.passageProgress[passageId];
      const nextSeconds = (existing?.timeSpentSeconds ?? 0) + deltaSeconds;
      const status: PassageProgress['status'] =
        existing?.status === 'mastered' ? 'mastered' : 'in_progress';

      const prevDay = prev.dailyActivity[todayKey] ?? emptyDay(todayKey);

      return {
        ...prev,
        passageProgress: {
          ...prev.passageProgress,
          [passageId]: {
            passageId,
            status,
            timeSpentSeconds: nextSeconds,
            readingCompleted: existing?.readingCompleted ?? false,
            wpm: existing?.wpm,
            lastReadAt: new Date().toISOString(),
          },
        },
        dailyActivity: {
          ...prev.dailyActivity,
          [todayKey]: {
            ...prevDay,
            minutesRead: Number((prevDay.minutesRead + deltaSeconds / 60).toFixed(2)),
          },
        },
      };
    });
  }, [setState]);

  const markPassageReadCompleted = useCallback(
    (passage: Passage, elapsedSeconds: number) => {
      const wordCount = getPassageWordCount(passage);
      const computedWpm = calculateWpm(wordCount, elapsedSeconds);
      setState((prev) => {
        const existing = prev.passageProgress[passage.id];
        const quiz = prev.quizAttempts[passage.id];
        const passedQuiz =
          quiz?.submitted && quiz.total > 0 && quiz.score / quiz.total >= 0.75;

        return {
          ...prev,
          passageProgress: {
            ...prev.passageProgress,
            [passage.id]: {
              passageId: passage.id,
              status: passedQuiz ? 'mastered' : 'in_progress',
              timeSpentSeconds: Math.max(
                existing?.timeSpentSeconds ?? 0,
                elapsedSeconds
              ),
              readingCompleted: true,
              wpm: computedWpm > 0 ? computedWpm : existing?.wpm,
              lastReadAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [setState]
  );

  const addHighlight = useCallback(
    (payload: {
      passageId: string;
      paragraphIndex: number;
      selectedText: string;
      color: HighlightColor;
      note?: string;
    }) => {
      const trimmed = payload.selectedText.trim();
      if (!trimmed) return;
      const item: TextHighlight = {
        id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        passageId: payload.passageId,
        paragraphIndex: payload.paragraphIndex,
        selectedText: trimmed,
        color: payload.color,
        note: payload.note?.trim() ?? '',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        highlights: [item, ...prev.highlights],
      }));
    },
    [setState]
  );

  const updateHighlightNote = useCallback(
    (id: string, note: string, color?: HighlightColor) => {
      setState((prev) => ({
        ...prev,
        highlights: prev.highlights.map((h) =>
          h.id === id ? { ...h, note, color: color ?? h.color } : h
        ),
      }));
    },
    [setState]
  );

  const deleteHighlight = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        highlights: prev.highlights.filter((h) => h.id !== id),
      }));
    },
    [setState]
  );

  const selectQuizAnswer = useCallback(
    (passageId: string, questionId: string, optionIndex: number) => {
      setState((prev) => {
        const current = prev.quizAttempts[passageId] ?? {
          passageId,
          answers: {},
          submitted: false,
          score: 0,
          total: 0,
        };
        if (current.submitted || current.answers[questionId] !== undefined) {
          return prev;
        }
        return {
          ...prev,
          quizAttempts: {
            ...prev.quizAttempts,
            [passageId]: {
              ...current,
              answers: {
                ...current.answers,
                [questionId]: optionIndex,
              },
            },
          },
        };
      });
    },
    [setState]
  );

  const submitQuiz = useCallback(
    (passage: Passage) => {
      const todayKey = toLocalDateKey();
      setState((prev) => {
        const current = prev.quizAttempts[passage.id] ?? {
          passageId: passage.id,
          answers: {},
          submitted: false,
          score: 0,
          total: passage.questions.length,
        };
        const total = passage.questions.length;
        const score = passage.questions.reduce(
          (acc, q) => (current.answers[q.id] === q.correctIndex ? acc + 1 : acc),
          0
        );
        const passed = total > 0 && score / total >= 0.75;
        const prevProgress = prev.passageProgress[passage.id];
        const prevDay = prev.dailyActivity[todayKey] ?? emptyDay(todayKey);

        return {
          ...prev,
          quizAttempts: {
            ...prev.quizAttempts,
            [passage.id]: {
              ...current,
              submitted: true,
              score,
              total,
              completedAt: new Date().toISOString(),
            },
          },
          passageProgress: {
            ...prev.passageProgress,
            [passage.id]: {
              passageId: passage.id,
              status: passed
                ? 'mastered'
                : prevProgress?.status === 'mastered'
                ? 'mastered'
                : 'in_progress',
              timeSpentSeconds: prevProgress?.timeSpentSeconds ?? 0,
              readingCompleted: prevProgress?.readingCompleted ?? true,
              wpm: prevProgress?.wpm,
              lastReadAt: new Date().toISOString(),
            },
          },
          dailyActivity: current.submitted
            ? prev.dailyActivity
            : {
                ...prev.dailyActivity,
                [todayKey]: {
                  ...prevDay,
                  questionsAnswered: prevDay.questionsAnswered + total,
                  questionsCorrect: prevDay.questionsCorrect + score,
                },
              },
        };
      });
    },
    [setState]
  );

  const resetQuiz = useCallback(
    (passageId: string) => {
      setState((prev) => ({
        ...prev,
        quizAttempts: {
          ...prev.quizAttempts,
          [passageId]: {
            passageId,
            answers: {},
            submitted: false,
            score: 0,
            total: 0,
          },
        },
      }));
    },
    [setState]
  );

  const saveSummaryDraft = useCallback(
    (passageId: string, patch: Partial<SummaryDraftRecord>) => {
      setState((prev) => {
        const existing = prev.summaries[passageId] ?? {
          passageId,
          summaryText: '',
          reflectionTakeaway: '',
          reflectionQuestion: '',
          checkedRubricIds: [],
          revealedModel: false,
          updatedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          summaries: {
            ...prev.summaries,
            [passageId]: {
              ...existing,
              ...patch,
              passageId,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [setState]
  );

  const saveVocabToDeck = useCallback(
    (term: VocabTerm) => {
      setState((prev) => {
        const exists = prev.flashcards.some(
          (c) => c.word.toLowerCase() === term.word.toLowerCase()
        );
        if (exists) return prev;
        const newCard: FlashcardItem = {
          ...term,
          id: term.id || `vocab-${Date.now()}`,
          masteryLevel: 'new',
          intervalDays: 0,
          easeFactor: 2.5,
          repetitions: 0,
          nextReviewAt: new Date().toISOString(),
          addedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          flashcards: [newCard, ...prev.flashcards],
        };
      });
    },
    [setState]
  );

  const removeFlashcard = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        flashcards: prev.flashcards.filter((c) => c.id !== id),
      }));
    },
    [setState]
  );

  const reviewFlashcard = useCallback(
    (cardId: string, rating: SrsRating) => {
      const todayKey = toLocalDateKey();
      setState((prev) => {
        const prevDay = prev.dailyActivity[todayKey] ?? emptyDay(todayKey);
        return {
          ...prev,
          flashcards: prev.flashcards.map((card) =>
            card.id === cardId ? scheduleFlashcard(card, rating) : card
          ),
          dailyActivity: {
            ...prev.dailyActivity,
            [todayKey]: {
              ...prevDay,
              wordsReviewed: prevDay.wordsReviewed + 1,
            },
          },
        };
      });
    },
    [setState]
  );

  const importCustomPassage = useCallback(
    (input: {
      title: string;
      author?: string;
      category: PassageCategory;
      rawText: string;
    }): Passage => {
      const passage = createCustomPassage(input);
      setState((prev) => ({
        ...prev,
        customPassages: [passage, ...prev.customPassages],
      }));
      return passage;
    },
    [setState]
  );

  const deleteCustomPassage = useCallback(
    (passageId: string) => {
      setState((prev) => ({
        ...prev,
        customPassages: prev.customPassages.filter((p) => p.id !== passageId),
        bookmarkedPassageIds: (prev.bookmarkedPassageIds ?? []).filter(
          (id) => id !== passageId
        ),
        favoritePassageIds: (prev.favoritePassageIds ?? []).filter(
          (id) => id !== passageId
        ),
      }));
    },
    [setState]
  );

  const toggleBookmark = useCallback(
    (passageId: string) => {
      setState((prev) => {
        const current = prev.bookmarkedPassageIds ?? [];
        const exists = current.includes(passageId);
        return {
          ...prev,
          bookmarkedPassageIds: exists
            ? current.filter((id) => id !== passageId)
            : [passageId, ...current],
        };
      });
    },
    [setState]
  );

  const toggleFavorite = useCallback(
    (passageId: string) => {
      setState((prev) => {
        const current = prev.favoritePassageIds ?? [];
        const exists = current.includes(passageId);
        return {
          ...prev,
          favoritePassageIds: exists
            ? current.filter((id) => id !== passageId)
            : [passageId, ...current],
        };
      });
    },
    [setState]
  );

  const claimReward = useCallback(
    (rewardKey: string, points: number) => {
      if (!rewardKey || points <= 0) return;
      setState((prev) => {
        const claimed = prev.claimedRewards ?? {};
        if (claimed[rewardKey]) return prev;
        return {
          ...prev,
          claimedRewards: {
            ...claimed,
            [rewardKey]: new Date().toISOString(),
          },
          bonusPoints: (prev.bonusPoints ?? 0) + points,
        };
      });
    },
    [setState]
  );

  const savePassageAdmin = useCallback(
    (passage: Passage, isNew: boolean) => {
      setState((prev) => {
        if (isNew) {
          return {
            ...prev,
            customPassages: [
              { ...passage, isCustom: true, createdAt: new Date().toISOString() },
              ...prev.customPassages,
            ],
          };
        }
        const isCustom = prev.customPassages.some((p) => p.id === passage.id);
        if (isCustom) {
          return {
            ...prev,
            customPassages: prev.customPassages.map((p) =>
              p.id === passage.id ? passage : p
            ),
          };
        }
        return {
          ...prev,
          editedCuratedPassages: {
            ...(prev.editedCuratedPassages ?? {}),
            [passage.id]: passage,
          },
        };
      });
    },
    [setState]
  );

  const deletePassageAdmin = useCallback(
    (passageId: string) => {
      setState((prev) => {
        const isCustom = prev.customPassages.some((p) => p.id === passageId);
        const deletedCurated = new Set(prev.deletedCuratedPassageIds ?? []);
        if (!isCustom) {
          deletedCurated.add(passageId);
        }
        return {
          ...prev,
          customPassages: prev.customPassages.filter((p) => p.id !== passageId),
          deletedCuratedPassageIds: Array.from(deletedCurated),
          bookmarkedPassageIds: (prev.bookmarkedPassageIds ?? []).filter(
            (id) => id !== passageId
          ),
          favoritePassageIds: (prev.favoritePassageIds ?? []).filter(
            (id) => id !== passageId
          ),
        };
      });
    },
    [setState]
  );

  const saveMilestoneAdmin = useCallback(
    (milestone: LearningMilestone) => {
      setState((prev) => {
        const isDefault = DEFAULT_MILESTONES.some((m) => m.id === milestone.id);
        const existingCustom = prev.customMilestones ?? [];
        if (isDefault) {
          const withoutDefault = new Set(prev.deletedDefaultMilestoneIds ?? []);
          withoutDefault.add(milestone.id);
          return {
            ...prev,
            deletedDefaultMilestoneIds: Array.from(withoutDefault),
            customMilestones: [
              { ...milestone, isCustom: true },
              ...existingCustom.filter((m) => m.id !== milestone.id),
            ],
          };
        }
        const exists = existingCustom.some((m) => m.id === milestone.id);
        return {
          ...prev,
          customMilestones: exists
            ? existingCustom.map((m) => (m.id === milestone.id ? milestone : m))
            : [{ ...milestone, isCustom: true }, ...existingCustom],
        };
      });
    },
    [setState]
  );

  const deleteMilestoneAdmin = useCallback(
    (milestoneId: string) => {
      setState((prev) => {
        const isDefault = DEFAULT_MILESTONES.some((m) => m.id === milestoneId);
        const nextDeletedDefaults = new Set(prev.deletedDefaultMilestoneIds ?? []);
        if (isDefault) nextDeletedDefaults.add(milestoneId);
        return {
          ...prev,
          deletedDefaultMilestoneIds: Array.from(nextDeletedDefaults),
          customMilestones: (prev.customMilestones ?? []).filter(
            (m) => m.id !== milestoneId
          ),
        };
      });
    },
    [setState]
  );

  const updateReaderSettings = useCallback(
    (patch: Partial<ReaderSettings>) => {
      setState((prev) => ({
        ...prev,
        readerSettings: {
          ...prev.readerSettings,
          ...patch,
        },
      }));
    },
    [setState]
  );

  const setDailyGoalMinutes = useCallback(
    (minutes: number) => {
      setState((prev) => ({
        ...prev,
        dailyGoalMinutes: Math.max(5, Math.min(120, minutes)),
      }));
    },
    [setState]
  );

  const resetAllProgress = useCallback(() => {
    setState(createInitialState());
  }, [setState]);

  const metrics = useMemo(() => {
    const todayKey = toLocalDateKey();
    const today = state.dailyActivity[todayKey] ?? emptyDay(todayKey);
    const streakDays = calculateStreakDays(state.dailyActivity);

    const masteredPassages = allPassages.filter(
      (p) => state.passageProgress[p.id]?.status === 'mastered'
    ).length;

    const inProgressPassages = allPassages.filter(
      (p) => state.passageProgress[p.id]?.status === 'in_progress'
    ).length;

    const submittedQuizzes = Object.values(state.quizAttempts).filter(
      (q) => q.submitted && q.total > 0
    );
    const totalAnswered = submittedQuizzes.reduce((acc, q) => acc + q.total, 0);
    const totalCorrect = submittedQuizzes.reduce((acc, q) => acc + q.score, 0);
    const avgAccuracy =
      totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    const wpmEntries = Object.values(state.passageProgress)
      .map((p) => p.wpm)
      .filter((w): w is number => typeof w === 'number' && w > 0);
    const avgWpm =
      wpmEntries.length > 0
        ? Math.round(wpmEntries.reduce((a, b) => a + b, 0) / wpmEntries.length)
        : 0;

    const skillBreakdown: Record<
      ComprehensionSkill,
      { correct: number; total: number; accuracy: number }
    > = {
      'Main Idea': { correct: 0, total: 0, accuracy: 0 },
      Inference: { correct: 0, total: 0, accuracy: 0 },
      Vocabulary: { correct: 0, total: 0, accuracy: 0 },
      'Evidence & Logic': { correct: 0, total: 0, accuracy: 0 },
      'Structure & Tone': { correct: 0, total: 0, accuracy: 0 },
    };

    allPassages.forEach((passage) => {
      const attempt = state.quizAttempts[passage.id];
      if (!attempt?.submitted) return;
      passage.questions.forEach((q) => {
        skillBreakdown[q.skill].total += 1;
        if (attempt.answers[q.id] === q.correctIndex) {
          skillBreakdown[q.skill].correct += 1;
        }
      });
    });

    (Object.keys(skillBreakdown) as ComprehensionSkill[]).forEach((skill) => {
      const item = skillBreakdown[skill];
      item.accuracy =
        item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
    });

    const dueFlashcards = state.flashcards.filter((c) => isCardDue(c)).length;
    const masteredFlashcards = state.flashcards.filter(
      (c) => c.masteryLevel === 'mastered'
    ).length;

    const totalMinutesRead = Number(
      Object.values(state.dailyActivity)
        .reduce((sum, d) => sum + d.minutesRead, 0)
        .toFixed(1)
    );

    const bookmarkedIds = state.bookmarkedPassageIds ?? [];
    const favoriteIds = state.favoritePassageIds ?? [];
    const bookmarkedCount = allPassages.filter((p) =>
      bookmarkedIds.includes(p.id)
    ).length;
    const favoriteCount = allPassages.filter((p) =>
      favoriteIds.includes(p.id)
    ).length;

    const totalPoints = calculateBasePoints(state, allPassages);
    const learnerLevel = getLearnerLevel(totalPoints);
    const dailyChallenges = getDailyChallenges(state);
    const achievementBadges = getAchievementBadges(state, allPassages);
    const milestones = getActiveMilestones(state);

    return {
      todayMinutes: Number(today.minutesRead.toFixed(1)),
      streakDays,
      masteredPassages,
      inProgressPassages,
      avgAccuracy,
      avgWpm,
      totalAnswered,
      totalCorrect,
      skillBreakdown,
      dueFlashcards,
      masteredFlashcards,
      totalMinutesRead,
      bookmarkedCount,
      favoriteCount,
      totalPoints,
      learnerLevel,
      dailyChallenges,
      achievementBadges,
      milestones,
    };
  }, [allPassages, state]);

  return {
    state,
    allPassages,
    metrics,
    recordReadingTick,
    markPassageReadCompleted,
    addHighlight,
    updateHighlightNote,
    deleteHighlight,
    selectQuizAnswer,
    submitQuiz,
    resetQuiz,
    saveSummaryDraft,
    saveVocabToDeck,
    removeFlashcard,
    reviewFlashcard,
    importCustomPassage,
    deleteCustomPassage,
    toggleBookmark,
    toggleFavorite,
    claimReward,
    savePassageAdmin,
    deletePassageAdmin,
    saveMilestoneAdmin,
    deleteMilestoneAdmin,
    updateReaderSettings,
    setDailyGoalMinutes,
    resetAllProgress,
  };
}
