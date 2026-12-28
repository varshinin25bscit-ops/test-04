import { BookMarked, BookmarkCheck, BookmarkPlus, Volume2 } from 'lucide-react';
import type { FlashcardItem, Passage, VocabTerm } from '../../types';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';

interface PassageVocabPanelProps {
  passage: Passage;
  flashcards: FlashcardItem[];
  onSaveTerm: (term: VocabTerm) => void;
  onSpeakWord: (word: string) => void;
}

export function PassageVocabPanel({
  passage,
  flashcards,
  onSaveTerm,
  onSpeakWord,
}: PassageVocabPanelProps) {
  const savedSet = new Set(flashcards.map((c) => c.word.toLowerCase()));
  const unsavedTerms = passage.vocabulary.filter(
    (v) => !savedSet.has(v.word.toLowerCase())
  );

  if (passage.vocabulary.length === 0) {
    return (
      <EmptyState
        icon={<BookMarked className="h-5 w-5" />}
        title="Custom Passage Vocabulary"
        description="Curated word cards appear automatically for built-in readings. You can add custom flashcards anytime in the Vocabulary tab."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl bg-[#FAF8F5] px-4 py-3">
        <span className="text-xs font-medium text-zinc-600">
          {passage.vocabulary.length} key academic terms
        </span>
        {unsavedTerms.length > 0 && (
          <button
            type="button"
            onClick={() => unsavedTerms.forEach(onSaveTerm)}
            className="text-xs font-semibold text-indigo-700 hover:text-indigo-900"
          >
            + Save all ({unsavedTerms.length})
          </button>
        )}
      </div>

      <div className="space-y-3">
        {passage.vocabulary.map((term) => {
          const isSaved = savedSet.has(term.word.toLowerCase());
          return (
            <div
              key={term.id}
              className="rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-editorial text-lg font-bold text-zinc-900">
                      {term.word}
                    </h4>
                    <button
                      type="button"
                      onClick={() => onSpeakWord(term.word)}
                      className="rounded-full p-1 text-indigo-600 hover:bg-indigo-50"
                      aria-label={`Pronounce ${term.word}`}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    {term.phonetic} · <span className="italic">{term.partOfSpeech}</span>
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isSaved}
                  onClick={() => onSaveTerm(term)}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                    isSaved
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                  }`}
                >
                  {isSaved ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5" />
                      Saved
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="h-3.5 w-3.5" />
                      Save
                    </>
                  )}
                </button>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-zinc-700">
                {term.definition}
              </p>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {term.synonyms.map((s) => (
                  <Badge key={s} tone="slate">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
