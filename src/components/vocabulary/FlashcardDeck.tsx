import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCw,
  Shuffle,
  Turtle,
  Volume2,
} from 'lucide-react';
import type { FlashcardItem, SrsRating } from '../../types';
import { countSyllables } from '../../utils/readingMetrics';
import { Badge } from '../common/Badge';

interface FlashcardDeckProps {
  cards: FlashcardItem[];
  onRateCard: (cardId: string, rating: SrsRating) => void;
  onSpeakWord: (word: string, rate?: number) => void;
  onExitPractice: () => void;
}

const RATING_OPTIONS: Array<{
  rating: SrsRating;
  key: string;
  label: string;
  hint: string;
  style: string;
}> = [
  {
    rating: 'again',
    key: '1',
    label: 'Again',
    hint: '10 min',
    style: 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100',
  },
  {
    rating: 'hard',
    key: '2',
    label: 'Hard',
    hint: '1–2 days',
    style: 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100',
  },
  {
    rating: 'good',
    key: '3',
    label: 'Good',
    hint: '4+ days',
    style: 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100',
  },
  {
    rating: 'easy',
    key: '4',
    label: 'Easy',
    hint: '7+ days',
    style: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
  },
];

function highlightWordInSentence(sentence: string, word: string) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(\\b${escaped}\\b)`, 'gi');
  const parts = sentence.split(regex);
  return parts.map((part, idx) =>
    part.toLowerCase() === word.toLowerCase() ? (
      <mark
        key={idx}
        className="rounded bg-amber-200/80 px-1 py-0.5 font-semibold text-zinc-950"
      >
        {part}
      </mark>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

export function FlashcardDeck({
  cards,
  onRateCard,
  onSpeakWord,
  onExitPractice,
}: FlashcardDeckProps) {
  const [sessionQueue, setSessionQueue] = useState<FlashcardItem[]>(cards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showContextHint, setShowContextHint] = useState(false);
  const [stats, setStats] = useState<Record<SrsRating, number>>({
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });

  const totalReviewed = stats.again + stats.hard + stats.good + stats.easy;
  const currentCard = sessionQueue[currentIndex];

  const handleRate = useCallback(
    (rating: SrsRating) => {
      if (!currentCard) return;
      onRateCard(currentCard.id, rating);
      setStats((prev) => ({ ...prev, [rating]: prev[rating] + 1 }));
      setFlipped(false);
      setShowContextHint(false);

      setSessionQueue((prev) => {
        const next = prev.filter((c) => c.id !== currentCard.id);
        setCurrentIndex((idx) => (idx >= next.length ? Math.max(0, next.length - 1) : idx));
        return next;
      });
    },
    [currentCard, onRateCard]
  );

  const handleShuffle = () => {
    setSessionQueue((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setCurrentIndex(0);
    setFlipped(false);
    setShowContextHint(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!currentCard) return;

      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key.toLowerCase() === 'a') {
        onSpeakWord(currentCard.word, 0.95);
      } else if (e.key.toLowerCase() === 's') {
        onSpeakWord(currentCard.word, 0.65);
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const opt = RATING_OPTIONS[idx];
        if (opt) handleRate(opt.rating);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, flipped, handleRate, onSpeakWord]);

  if (!currentCard) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="font-editorial mt-4 text-2xl font-bold text-zinc-900">
          Review session complete!
        </h3>
        <p className="mt-2 text-sm text-zinc-600">
          You reviewed <strong>{totalReviewed}</strong>{' '}
          {totalReviewed === 1 ? 'word' : 'words'}. Spaced repetition intervals have been updated automatically.
        </p>

        <div className="mt-6 grid grid-cols-4 gap-2 text-xs">
          <div className="rounded-xl bg-rose-50 p-2.5 text-rose-800">
            <p className="text-lg font-bold">{stats.again}</p>
            <p>Again</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-2.5 text-amber-900">
            <p className="text-lg font-bold">{stats.hard}</p>
            <p>Hard</p>
          </div>
          <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-800">
            <p className="text-lg font-bold">{stats.good}</p>
            <p>Good</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-800">
            <p className="text-lg font-bold">{stats.easy}</p>
            <p>Easy</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExitPractice}
          className="mt-6 rounded-xl bg-indigo-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
        >
          Back to Vocabulary Deck
        </button>
      </div>
    );
  }

  const totalSessionCards = sessionQueue.length + totalReviewed;
  const progressPct =
    totalSessionCards > 0
      ? Math.round((totalReviewed / totalSessionCards) * 100)
      : 0;
  const syllables = countSyllables(currentCard.word);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Progress & Shuffle Header */}
      <div className="space-y-2 rounded-2xl border border-zinc-200/80 bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-zinc-600">
          <span>
            Card <strong className="text-zinc-900">{currentIndex + 1}</strong> of{' '}
            {sessionQueue.length} remaining · {totalReviewed} reviewed
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-50"
              title="Shuffle remaining cards"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Shuffle
            </button>
            <button
              type="button"
              disabled={sessionQueue.length <= 1}
              onClick={() => {
                setCurrentIndex((i) => (i - 1 + sessionQueue.length) % sessionQueue.length);
                setFlipped(false);
                setShowContextHint(false);
              }}
              className="rounded-lg border border-zinc-200 p-1 text-zinc-600 hover:bg-zinc-50 disabled:opacity-40"
              aria-label="Previous card"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={sessionQueue.length <= 1}
              onClick={() => {
                setCurrentIndex((i) => (i + 1) % sessionQueue.length);
                setFlipped(false);
                setShowContextHint(false);
              }}
              className="rounded-lg border border-zinc-200 p-1 text-zinc-600 hover:bg-zinc-50 disabled:opacity-40"
              aria-label="Next card"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* 3D Flip Card */}
      <div className="perspective-1000">
        <div
          className={`relative min-h-[380px] w-full transition-transform duration-500 transform-style-3d ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* FRONT FACE */}
          <div
            onClick={() => setFlipped(true)}
            className="backface-hidden absolute inset-0 flex cursor-pointer flex-col justify-between rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-md sm:p-8"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge tone="indigo">{currentCard.partOfSpeech}</Badge>
                <Badge tone="slate">
                  {syllables} {syllables === 1 ? 'syllable' : 'syllables'}
                </Badge>
              </div>
              {currentCard.passageTitle && (
                <span className="max-w-[200px] truncate text-xs text-zinc-400">
                  {currentCard.passageTitle}
                </span>
              )}
            </div>

            <div className="my-6 text-center">
              <h2 className="font-editorial text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
                {currentCard.word}
              </h2>

              {currentCard.phonetic && (
                <p className="mt-2 font-mono text-sm text-indigo-700">
                  {currentCard.phonetic}
                </p>
              )}

              {/* Pronunciation Guidance Buttons */}
              <div
                className="mt-5 flex flex-wrap items-center justify-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => onSpeakWord(currentCard.word, 0.95)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                >
                  <Volume2 className="h-4 w-4" />
                  Listen
                </button>
                <button
                  type="button"
                  onClick={() => onSpeakWord(currentCard.word, 0.65)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50"
                  title="Hear slow pronunciation"
                >
                  <Turtle className="h-4 w-4 text-amber-600" />
                  Slow (0.65x)
                </button>
              </div>

              {showContextHint && currentCard.contextSentence && (
                <div
                  className="mx-auto mt-5 max-w-lg rounded-2xl bg-[#FAF8F5] p-3.5 text-sm italic text-zinc-700"
                  onClick={(e) => e.stopPropagation()}
                >
                  “{highlightWordInSentence(currentCard.contextSentence, currentCard.word)}”
                </div>
              )}
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-4"
              onClick={(e) => e.stopPropagation()}
            >
              {!showContextHint && currentCard.contextSentence ? (
                <button
                  type="button"
                  onClick={() => setShowContextHint(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Context Hint
                </button>
              ) : (
                <span className="text-[11px] text-zinc-400">
                  Press <kbd className="rounded border border-zinc-300 px-1 py-0.5 font-mono text-[10px]">Space</kbd> to flip
                </span>
              )}

              <button
                type="button"
                onClick={() => setFlipped(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-800"
              >
                <RotateCw className="h-3.5 w-3.5" />
                Flip for Definition
              </button>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-indigo-200 bg-white p-6 shadow-md sm:p-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-editorial text-2xl font-bold text-zinc-900">
                    {currentCard.word}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSpeakWord(currentCard.word, 0.95)}
                    className="rounded-full bg-indigo-50 p-1.5 text-indigo-700 hover:bg-indigo-100"
                    aria-label={`Pronounce ${currentCard.word}`}
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setFlipped(false)}
                  className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 px-2.5 py-1 text-[11px] font-semibold text-zinc-600 hover:bg-zinc-50"
                >
                  <RotateCw className="h-3 w-3" />
                  Front
                </button>
              </div>

              <div>
                <p className="text-[11px] font-bold tracking-wider text-indigo-600 uppercase">
                  Definition ({currentCard.partOfSpeech})
                </p>
                <p className="mt-1 text-base leading-relaxed text-zinc-900">
                  {currentCard.definition}
                </p>
              </div>

              {currentCard.contextSentence && (
                <div className="rounded-2xl bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-zinc-700">
                  <span className="font-semibold text-zinc-900">Example: </span>“
                  {highlightWordInSentence(currentCard.contextSentence, currentCard.word)}”
                </div>
              )}

              {currentCard.synonyms.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                    Synonyms
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {currentCard.synonyms.map((syn) => (
                      <Badge key={syn} tone="slate">
                        {syn}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-zinc-100 pt-4">
              <p className="mb-2 text-center text-[11px] font-semibold text-zinc-500">
                Rate recall confidence (or press 1–4)
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {RATING_OPTIONS.map((opt) => (
                  <button
                    key={opt.rating}
                    type="button"
                    onClick={() => handleRate(opt.rating)}
                    className={`rounded-xl border px-2.5 py-2 text-center transition ${opt.style}`}
                  >
                    <p className="text-xs font-bold">
                      {opt.label}{' '}
                      <span className="font-mono text-[10px] opacity-60">
                        [{opt.key}]
                      </span>
                    </p>
                    <p className="text-[10px] opacity-80">{opt.hint}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shortcuts Hint */}
      <p className="text-center text-[11px] text-zinc-400">
        Shortcuts: <strong className="text-zinc-600">Space</strong> flip ·{' '}
        <strong className="text-zinc-600">A</strong> listen ·{' '}
        <strong className="text-zinc-600">S</strong> slow audio ·{' '}
        <strong className="text-zinc-600">1–4</strong> rate recall
      </p>
    </div>
  );
}
