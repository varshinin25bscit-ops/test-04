import { useMemo, useState } from 'react';
import { FilePlus2, X } from 'lucide-react';
import type { PassageCategory } from '../../types';
import { analyzeReadability, estimateReadMinutes } from '../../utils/readingMetrics';

interface ImportPassageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (input: {
    title: string;
    author?: string;
    category: PassageCategory;
    rawText: string;
  }) => void;
}

const CATEGORIES: PassageCategory[] = [
  'Custom',
  'Science & Tech',
  'Psychology',
  'History & Economics',
  'Environment',
  'Literature & Culture',
  'Philosophy',
];

export function ImportPassageModal({
  isOpen,
  onClose,
  onImport,
}: ImportPassageModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<PassageCategory>('Custom');
  const [rawText, setRawText] = useState('');
  const [error, setError] = useState('');

  const analysis = useMemo(() => analyzeReadability(rawText), [rawText]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a title for your reading passage.');
      return;
    }
    if (analysis.wordCount < 25) {
      setError('Please paste at least 25 words so Readora can structure paragraphs and reading metrics.');
      return;
    }
    onImport({ title, author, category, rawText });
    setTitle('');
    setAuthor('');
    setCategory('Custom');
    setRawText('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-passage-title"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <FilePlus2 className="h-4 w-4" />
            </div>
            <div>
              <h2 id="import-passage-title" className="text-base font-bold text-zinc-900">
                Import Study Passage
              </h2>
              <p className="text-xs text-zinc-500">
                Paste any article, essay, or textbook excerpt to read with highlights & summary labs.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                Passage Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError('');
                }}
                placeholder="e.g., Why Sleep Consolidates Memory"
                className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PassageCategory)}
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                  Author / Source
                </label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-700">
                Reading Text * (separate paragraphs with a blank line)
              </label>
              <span className="text-xs text-zinc-500">
                {analysis.wordCount} words · ~{estimateReadMinutes(analysis.wordCount)} min ·{' '}
                {analysis.suggestedDifficulty} ({analysis.suggestedCefr})
              </span>
            </div>
            <textarea
              rows={8}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setError('');
              }}
              placeholder="Paste your reading passage here..."
              className="w-full rounded-2xl border border-zinc-300 bg-[#FAF8F5]/50 px-4 py-3 text-sm leading-relaxed text-zinc-900 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-700 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800"
            >
              Save & Open Reader
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
