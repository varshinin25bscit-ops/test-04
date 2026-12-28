import { useState } from 'react';
import { CheckCircle2, Eye, RotateCw, Volume2 } from 'lucide-react';
import type { FlashcardItem, SrsRating } from '../../types';
import { Badge } from '../common/Badge';

interface FlashcardDeckProps {
  cards: FlashcardItem[];
  onRateCard: (cardId: string, rating: SrsRating) => void;
  onSpeakWord: (word: string) => void;
  onExitPractice: () => void;
}

const RATING_OPTIONS: Array<{
  rating: SrsRating;
  label: string;
  hint: string;
  style: string;
}> = [
  {
    rating: 'again',
    label: 'Again',
    hint: '10 min',
    style: 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100',
  },
  {
    rating: 'hard',
    label: 'Hard',
    hint: '1–2 days',
    style: 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100',
  },
  {
    rating: 'good',
    label: 'Good',
    hint: '4+ days',
    style: 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100',
  },
  {
    rating: 'easy',
    label: 'Easy',
    hint: '7+ days',
    style: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
  },
];

export function FlashcardDeck({
  cards,
  onRateCard,
  onSpeakWord,
  onExitPractice,
}: FlashcardDeckProps) {
  const [flipped, setFlipped] = useState(false);
  const [showContextHint, setShowContextHint] = useState(false);
  const [reviewedInSession, setReviewedInSession] = useState(0);

  const currentCard = cards[0];

  if (!currentCard) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="font-editorial mt-4 text-2xl font-bold text-zinc-900">
          Review queue cleared!
        </h3>
        <p className="mt-2 text-sm text-zinc-600">
          You reviewed {reviewedInSession} {reviewedInSession === 1 ? 'word' : 'words'} this session. Spaced intervals have been scheduled automatically.
        </p>
        <button
          type="button"
          onClick={onExitPractice}
          className="mt-6 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
        >
          Back to Vocabulary Deck
        </button>
      </div>
    );
  }

  const handleRate = (rating: SrsRating) => {
    onRateCard(currentCard.id, rating);
    setReviewedInSession((n) => n + 1);
    setFlipped(false);
    setShowContextHint(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
        <span>{cards.length} remaining in queue</span>
        <span>Reviewed this session: {reviewedInSession}</span>
      </div>

      {/* Card Surface */}
      <div className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between">
          <Badge tone="indigo">{currentCard.partOfSpeech}</Badge>
          {currentCard.passageTitle && (
            <span className="max-w-[220px] truncate text-xs text-zinc-400">
              From: {currentCard.passageTitle}
            </span>
          )}
        </div>

        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-3">
            <h2 className="font-editorial text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
              {currentCard.word}
            </h2>
            <button
              type="button"
              onClick={() => onSpeakWord(currentCard.word)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-700 transition hover:bg-indigo-100"
              aria-label={`Pronounce ${currentCard.word}`}
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>
          {currentCard.phonetic && (
            <p className="mt-2 font-mono text-sm text-zinc-500">
              {currentCard.phonetic}
            </p>
          )}
        </div>

        {!flipped ? (
          <div className="mt-8 space-y-4">
            {showContextHint && currentCard.contextSentence && (
              <div className="rounded-2xl bg-[#FAF8F5] p-4 text-center text-sm italic text-zinc-700">
                “{currentCard.contextSentence}”
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              {!showContextHint && currentCard.contextSentence && (
                <button
                  type="button"
                  onClick={() => setShowContextHint(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                >
                  <Eye className="h-4 w-4" />
                  Show Context Sentence
                </button>
              )}
              <button
                type="button"
                onClick={() => setFlipped(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800"
              >
                <RotateCw className="h-4 w-4" />
                Reveal Definition
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-5 border-t border-zinc-100 pt-6">
            <div>
              <p className="text-xs font-bold tracking-wider text-zinc-400 uppercase">
                Definition
              </p>
              <p className="mt-1 text-base leading-relaxed text-zinc-900">
                {currentCard.definition}
              </p>
            </div>

            {currentCard.contextSentence && (
              <div className="rounded-2xl bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-zinc-700">
                <span className="font-semibold text-zinc-900">Context: </span>“
                {currentCard.contextSentence}”
              </div>
            )}

            {currentCard.synonyms.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {currentCard.synonyms.map((syn) => (
                  <Badge key={syn} tone="slate">
                    {syn}
                  </Badge>
                ))}
              </div>
            )}

            <div className="pt-2">
              <p className="mb-2.5 text-center text-xs font-semibold text-zinc-500">
                How effortlessly did you recall this meaning?
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {RATING_OPTIONS.map((opt) => (
                  <button
                    key={opt.rating}
                    type="button"
                    onClick={() => handleRate(opt.rating)}
                    className={`rounded-2xl border px-3 py-2.5 text-center transition ${opt.style}`}
                  >
                    <p className="text-sm font-bold">{opt.label}</p>
                    <p className="text-[11px] opacity-80">{opt.hint}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
