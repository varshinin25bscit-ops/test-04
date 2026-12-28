import { useMemo, useState } from 'react';
import {
  Layers,
  Play,
  Plus,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useSpeechReader } from '../../hooks/useSpeechReader';
import type { FlashcardItem, MasteryLevel, SrsRating, VocabTerm } from '../../types';
import { isCardDue } from '../../utils/readingMetrics';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { PageHeader } from '../layout/PageHeader';
import { FlashcardDeck } from './FlashcardDeck';

interface VocabularyViewProps {
  flashcards: FlashcardItem[];
  onSaveWord: (term: VocabTerm) => void;
  onRemoveCard: (id: string) => void;
  onRateCard: (cardId: string, rating: SrsRating) => void;
}

const MASTERY_TONES: Record<MasteryLevel, 'slate' | 'amber' | 'indigo' | 'emerald'> = {
  new: 'slate',
  learning: 'amber',
  reviewing: 'indigo',
  mastered: 'emerald',
};

export function VocabularyView({
  flashcards,
  onSaveWord,
  onRemoveCard,
  onRateCard,
}: VocabularyViewProps) {
  const [mode, setMode] = useState<'deck' | 'practice'>('deck');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'due' | MasteryLevel>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newWord, setNewWord] = useState('');
  const [newPos, setNewPos] = useState('noun');
  const [newDef, setNewDef] = useState('');
  const [newSentence, setNewSentence] = useState('');
  const [newSynonyms, setNewSynonyms] = useState('');

  const speech = useSpeechReader();

  const dueCards = useMemo(
    () => flashcards.filter((c) => isCardDue(c)),
    [flashcards]
  );

  const practiceQueue = useMemo(
    () => (dueCards.length > 0 ? dueCards : flashcards),
    [dueCards, flashcards]
  );

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return flashcards.filter((c) => {
      if (filter === 'due' && !isCardDue(c)) return false;
      if (
        filter !== 'all' &&
        filter !== 'due' &&
        c.masteryLevel !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        c.word.toLowerCase().includes(q) ||
        c.definition.toLowerCase().includes(q) ||
        c.synonyms.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [flashcards, filter, search]);

  const handleCreateCustomWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newDef.trim()) return;
    onSaveWord({
      id: `custom-word-${Date.now()}`,
      word: newWord.trim(),
      phonetic: '',
      partOfSpeech: newPos,
      definition: newDef.trim(),
      contextSentence: newSentence.trim(),
      synonyms: newSynonyms
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setNewWord('');
    setNewDef('');
    setNewSentence('');
    setNewSynonyms('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Lexicon & Spaced Repetition"
        title="Vocabulary Builder"
        description="Review words collected from your readings using adaptive intervals that prioritize unfamiliar terms."
        actions={
          <>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 shadow-xs hover:bg-zinc-50"
            >
              <Plus className="h-4 w-4 text-indigo-600" />
              Add Word
            </button>
            {flashcards.length > 0 && (
              <button
                type="button"
                onClick={() => setMode(mode === 'practice' ? 'deck' : 'practice')}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800"
              >
                <Play className="h-4 w-4" />
                {mode === 'practice'
                  ? 'Exit Practice'
                  : dueCards.length > 0
                  ? `Practice Due (${dueCards.length})`
                  : 'Practice All Cards'}
              </button>
            )}
          </>
        }
      />

      {mode === 'practice' ? (
        <FlashcardDeck
          cards={practiceQueue}
          onRateCard={onRateCard}
          onSpeakWord={speech.speakWord}
          onExitPractice={() => setMode('deck')}
        />
      ) : (
        <>
          {/* Summary Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
              <p className="text-xs font-medium text-zinc-500">Total Cards</p>
              <p className="mt-1 text-2xl font-bold text-zinc-900">{flashcards.length}</p>
            </div>
            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4">
              <p className="text-xs font-medium text-amber-800">Due for Review</p>
              <p className="mt-1 text-2xl font-bold text-amber-950">{dueCards.length}</p>
            </div>
            <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
              <p className="text-xs font-medium text-zinc-500">In Learning</p>
              <p className="mt-1 text-2xl font-bold text-zinc-900">
                {
                  flashcards.filter(
                    (c) =>
                      c.masteryLevel === 'learning' ||
                      c.masteryLevel === 'reviewing'
                  ).length
                }
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-4">
              <p className="text-xs font-medium text-emerald-800">Mastered</p>
              <p className="mt-1 text-2xl font-bold text-emerald-950">
                {flashcards.filter((c) => c.masteryLevel === 'mastered').length}
              </p>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/90 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved words, definitions, or synonyms..."
                className="w-full rounded-xl border border-zinc-200 bg-[#FAF8F5]/70 py-2 pr-4 pl-10 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'due', label: `Due (${dueCards.length})` },
                  { id: 'new', label: 'New' },
                  { id: 'learning', label: 'Learning' },
                  { id: 'mastered', label: 'Mastered' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    filter === item.id
                      ? 'bg-indigo-700 text-white'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Deck Grid */}
          {filteredCards.length === 0 ? (
            <EmptyState
              icon={<Layers className="h-6 w-6" />}
              title="No matching vocabulary cards"
              description="Click underlined words inside any passage to save them to your deck, or add your own custom terms."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredCards.map((card) => {
                const due = isCardDue(card);
                return (
                  <div
                    key={card.id}
                    className="flex flex-col justify-between rounded-3xl border border-zinc-200/90 bg-white p-5 shadow-xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge tone={MASTERY_TONES[card.masteryLevel]}>
                            {card.masteryLevel}
                          </Badge>
                          {due && <Badge tone="amber">Due now</Badge>}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveCard(card.id)}
                          className="rounded-lg p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Remove ${card.word}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <h3 className="font-editorial text-2xl font-bold text-zinc-900">
                          {card.word}
                        </h3>
                        <button
                          type="button"
                          onClick={() => speech.speakWord(card.word)}
                          className="rounded-full p-1 text-indigo-600 hover:bg-indigo-50"
                          aria-label={`Pronounce ${card.word}`}
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-zinc-500">
                        {card.phonetic ? `${card.phonetic} · ` : ''}
                        <span className="italic">{card.partOfSpeech}</span>
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-zinc-700">
                        {card.definition}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-zinc-100 pt-3">
                      {card.contextSentence && (
                        <p className="line-clamp-2 text-xs italic text-zinc-500">
                          “{card.contextSentence}”
                        </p>
                      )}
                      {card.synonyms.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {card.synonyms.slice(0, 3).map((syn) => (
                            <Badge key={syn} tone="slate">
                              {syn}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Add Word Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900">Add Vocabulary Card</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomWord} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-zinc-700">
                    Word *
                  </label>
                  <input
                    required
                    type="text"
                    value={newWord}
                    onChange={(e) => setNewWord(e.target.value)}
                    placeholder="e.g., synthesis"
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700">
                    Part of Speech
                  </label>
                  <select
                    value={newPos}
                    onChange={(e) => setNewPos(e.target.value)}
                    className="w-full rounded-xl border border-zinc-300 px-2.5 py-2 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="noun">noun</option>
                    <option value="verb">verb</option>
                    <option value="adjective">adjective</option>
                    <option value="adverb">adverb</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Definition *
                </label>
                <textarea
                  required
                  rows={2}
                  value={newDef}
                  onChange={(e) => setNewDef(e.target.value)}
                  placeholder="Clear definition in your own words..."
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Context Sentence
                </label>
                <input
                  type="text"
                  value={newSentence}
                  onChange={(e) => setNewSentence(e.target.value)}
                  placeholder="Optional sentence showing usage"
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Synonyms (comma-separated)
                </label>
                <input
                  type="text"
                  value={newSynonyms}
                  onChange={(e) => setNewSynonyms(e.target.value)}
                  placeholder="integration, combination"
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
                >
                  Save Flashcard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
