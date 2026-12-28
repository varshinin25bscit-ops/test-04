import { useState } from 'react';
import { Download, Highlighter, LocateFixed, Pencil, Trash2 } from 'lucide-react';
import type {
  HighlightColor,
  Passage,
  SummaryDraftRecord,
  TextHighlight,
} from '../../types';
import { buildPassageNotesMarkdown, triggerDownload } from '../../utils/exportNotes';
import { EmptyState } from '../common/EmptyState';

interface AnnotationsPanelProps {
  passage: Passage;
  highlights: TextHighlight[];
  summaryDraft?: SummaryDraftRecord;
  onUpdateNote: (id: string, note: string, color?: HighlightColor) => void;
  onDelete: (id: string) => void;
  onJumpToHighlight: (paragraphIndex: number, selectedText: string) => void;
}

const COLOR_LABELS: Record<HighlightColor, { label: string; border: string; dot: string }> = {
  amber: { label: 'Key Idea', border: 'border-l-amber-400', dot: 'bg-amber-400' },
  emerald: { label: 'Evidence', border: 'border-l-emerald-500', dot: 'bg-emerald-500' },
  indigo: { label: 'Concept', border: 'border-l-indigo-500', dot: 'bg-indigo-500' },
  rose: { label: 'Question', border: 'border-l-rose-500', dot: 'bg-rose-500' },
};

export function AnnotationsPanel({
  passage,
  highlights,
  summaryDraft,
  onUpdateNote,
  onDelete,
  onJumpToHighlight,
}: AnnotationsPanelProps) {
  const [filterColor, setFilterColor] = useState<'all' | HighlightColor>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');

  const visibleHighlights = highlights.filter((h) =>
    filterColor === 'all' ? true : h.color === filterColor
  );

  const handleExport = () => {
    const md = buildPassageNotesMarkdown(passage, highlights, summaryDraft);
    const slug = passage.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    triggerDownload(`${slug || 'readora-notes'}.md`, md, 'text/markdown;charset=utf-8');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilterColor('all')}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              filterColor === 'all'
                ? 'bg-zinc-900 text-white'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
            }`}
          >
            All ({highlights.length})
          </button>
          {(Object.keys(COLOR_LABELS) as HighlightColor[]).map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setFilterColor(color)}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                filterColor === color
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${COLOR_LABELS[color].dot}`} />
              {COLOR_LABELS[color].label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
        >
          <Download className="h-3.5 w-3.5" />
          Export .md
        </button>
      </div>

      {visibleHighlights.length === 0 ? (
        <EmptyState
          icon={<Highlighter className="h-5 w-5" />}
          title="No highlights yet"
          description="Drag to select any phrase inside the passage to save color-coded highlights and margin notes."
        />
      ) : (
        <div className="space-y-3">
          {visibleHighlights.map((hl) => {
            const meta = COLOR_LABELS[hl.color];
            const isEditing = editingId === hl.id;

            return (
              <div
                key={hl.id}
                className={`rounded-2xl border border-zinc-200/90 border-l-4 ${meta.border} bg-white p-3.5 shadow-xs`}
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500">
                  <span>
                    ¶{hl.paragraphIndex + 1} · {meta.label}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        onJumpToHighlight(hl.paragraphIndex, hl.selectedText)
                      }
                      className="rounded-lg p-1 text-zinc-500 hover:bg-indigo-50 hover:text-indigo-700"
                      title="Locate in passage"
                    >
                      <LocateFixed className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(hl.id);
                        setDraftNote(hl.note);
                      }}
                      className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                      title="Edit note"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(hl.id)}
                      className="rounded-lg p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Remove highlight"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <blockquote className="mt-1.5 text-xs italic leading-relaxed text-zinc-700">
                  “{hl.selectedText}”
                </blockquote>

                {isEditing ? (
                  <div className="mt-2.5 space-y-2">
                    <textarea
                      rows={2}
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      placeholder="Add your interpretation or margin note..."
                      className="w-full rounded-xl border border-zinc-300 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="text-xs text-zinc-500 hover:text-zinc-800"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateNote(hl.id, draftNote);
                          setEditingId(null);
                        }}
                        className="rounded-lg bg-indigo-700 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-800"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                ) : (
                  hl.note && (
                    <p className="mt-2 rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs text-zinc-800">
                      {hl.note}
                    </p>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
