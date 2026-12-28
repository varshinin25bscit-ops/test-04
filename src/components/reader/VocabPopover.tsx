import { BookmarkCheck, BookmarkPlus, Volume2, X } from 'lucide-react';
import type { VocabTerm } from '../../types';
import { Badge } from '../common/Badge';

interface VocabPopoverProps {
  term: VocabTerm;
  isSaved: boolean;
  onSave: (term: VocabTerm) => void;
  onSpeak: (word: string) => void;
  onClose: () => void;
}

export function VocabPopover({
  term,
  isSaved,
  onSave,
  onSpeak,
  onClose,
}: VocabPopoverProps) {
  return (
    <div
      className="fixed inset-x-4 bottom-20 z-40 mx-auto max-w-md rounded-3xl border border-indigo-200 bg-white p-5 shadow-2xl md:inset-x-auto md:right-8 md:bottom-8 md:w-96"
      role="dialog"
      aria-label={`Vocabulary card for ${term.word}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-editorial text-2xl font-bold text-zinc-900">
              {term.word}
            </h3>
            <button
              type="button"
              onClick={() => onSpeak(term.word)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-indigo-700 transition hover:bg-indigo-100"
              aria-label={`Pronounce ${term.word}`}
              title="Listen to pronunciation"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">
            <span className="font-mono">{term.phonetic}</span> ·{' '}
            <span className="italic">{term.partOfSpeech}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
          aria-label="Close vocabulary card"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-zinc-800">{term.definition}</p>

      <div className="mt-3 rounded-xl bg-[#FAF8F5] p-3 text-xs leading-relaxed text-zinc-600">
        <span className="font-semibold text-zinc-700">In context: </span>“
        {term.contextSentence}”
      </div>

      {term.synonyms.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {term.synonyms.map((syn) => (
            <Badge key={syn} tone="slate">
              {syn}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-4">
        <button
          type="button"
          disabled={isSaved}
          onClick={() => onSave(term)}
          className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            isSaved
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-indigo-700 text-white shadow-sm hover:bg-indigo-800'
          }`}
        >
          {isSaved ? (
            <>
              <BookmarkCheck className="h-4 w-4" />
              Saved in Flashcard Deck
            </>
          ) : (
            <>
              <BookmarkPlus className="h-4 w-4" />
              Save to Flashcards
            </>
          )}
        </button>
      </div>
    </div>
  );
}
