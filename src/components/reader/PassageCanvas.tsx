import { useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  Clock,
  FileText,
  Highlighter,
  MessageSquarePlus,
  Sparkles,
  Target,
} from 'lucide-react';
import type {
  HighlightColor,
  Passage,
  ReaderSettings,
  TextHighlight,
  VocabTerm,
} from '../../types';
import { getPassageWordCount } from '../../utils/readingMetrics';
import { PassageIllustration } from './PassageIllustration';

interface PassageCanvasProps {
  passage: Passage;
  settings: ReaderSettings;
  highlights: TextHighlight[];
  activeEvidence: { paragraphIndex: number; quote: string } | null;
  speakingParagraphIndex: number | null;
  onSelectVocab: (term: VocabTerm) => void;
  onCreateHighlight: (payload: {
    paragraphIndex: number;
    selectedText: string;
    color: HighlightColor;
    note?: string;
  }) => void;
}

const THEME_CLASSES = {
  paper: 'bg-[#FAF8F5] text-zinc-900 border-zinc-200/90',
  light: 'bg-white text-zinc-900 border-zinc-200/90',
  sepia: 'bg-[#F4ECD8] text-[#3B2F23] border-amber-200/80',
  dark: 'bg-[#14161B] text-zinc-100 border-zinc-800',
};

const FONT_CLASSES = {
  serif: 'font-editorial',
  sans: 'font-sans-ui',
  readable: 'font-readable',
};

const WIDTH_CLASSES = {
  compact: 'max-w-xl',
  balanced: 'max-w-2xl',
  wide: 'max-w-3xl',
};

const HIGHLIGHT_STYLES: Record<HighlightColor, string> = {
  amber: 'bg-amber-200/75 text-zinc-950 rounded px-0.5',
  emerald: 'bg-emerald-200/75 text-zinc-950 rounded px-0.5',
  indigo: 'bg-indigo-200/75 text-zinc-950 rounded px-0.5',
  rose: 'bg-rose-200/75 text-zinc-950 rounded px-0.5',
};

const HIGHLIGHT_SWATCHES: Array<{ color: HighlightColor; label: string; dot: string }> = [
  { color: 'amber', label: 'Key Idea', dot: 'bg-amber-400' },
  { color: 'emerald', label: 'Evidence', dot: 'bg-emerald-500' },
  { color: 'indigo', label: 'Concept', dot: 'bg-indigo-500' },
  { color: 'rose', label: 'Question', dot: 'bg-rose-500' },
];

interface SelectionDraft {
  paragraphIndex: number;
  text: string;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function PassageCanvas({
  passage,
  settings,
  highlights,
  activeEvidence,
  speakingParagraphIndex,
  onSelectVocab,
  onCreateHighlight,
}: PassageCanvasProps) {
  const [focusedParagraph, setFocusedParagraph] = useState<number>(0);
  const [selectionDraft, setSelectionDraft] = useState<SelectionDraft | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [showNoteBox, setShowNoteBox] = useState(false);
  const paragraphRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (!activeEvidence) return;
    const target = paragraphRefs.current[activeEvidence.paragraphIndex];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setFocusedParagraph(activeEvidence.paragraphIndex);
    }
  }, [activeEvidence]);

  const handleParagraphMouseUp = (paragraphIndex: number) => {
    const selection = window.getSelection();
    const text = selection?.toString().trim() ?? '';
    if (text.length >= 4) {
      setSelectionDraft({ paragraphIndex, text });
    }
  };

  const applyHighlight = (color: HighlightColor) => {
    if (!selectionDraft) return;
    onCreateHighlight({
      paragraphIndex: selectionDraft.paragraphIndex,
      selectedText: selectionDraft.text,
      color,
      note: showNoteBox ? noteInput : '',
    });
    window.getSelection()?.removeAllRanges();
    setSelectionDraft(null);
    setNoteInput('');
    setShowNoteBox(false);
  };

  const isDark = settings.theme === 'dark';

  const renderParagraphContent = (text: string, paragraphIndex: number) => {
    const paragraphHighlights = highlights.filter(
      (h) => h.passageId === passage.id && h.paragraphIndex === paragraphIndex
    );

    const evidenceMatch =
      activeEvidence && activeEvidence.paragraphIndex === paragraphIndex
        ? activeEvidence.quote
        : null;

    type Segment = {
      text: string;
      highlight?: TextHighlight;
      vocab?: VocabTerm;
      isEvidence?: boolean;
    };

    let segments: Segment[] = [{ text }];

    // 1. Apply evidence quote first if active
    if (evidenceMatch) {
      const next: Segment[] = [];
      segments.forEach((seg) => {
        if (seg.highlight || seg.isEvidence) {
          next.push(seg);
          return;
        }
        const idx = seg.text.toLowerCase().indexOf(evidenceMatch.toLowerCase());
        if (idx === -1) {
          next.push(seg);
        } else {
          if (idx > 0) next.push({ text: seg.text.slice(0, idx) });
          next.push({
            text: seg.text.slice(idx, idx + evidenceMatch.length),
            isEvidence: true,
          });
          if (idx + evidenceMatch.length < seg.text.length) {
            next.push({ text: seg.text.slice(idx + evidenceMatch.length) });
          }
        }
      });
      segments = next;
    }

    // 2. Apply user highlights
    paragraphHighlights.forEach((hl) => {
      const next: Segment[] = [];
      segments.forEach((seg) => {
        if (seg.highlight || seg.isEvidence) {
          next.push(seg);
          return;
        }
        const idx = seg.text.indexOf(hl.selectedText);
        if (idx === -1) {
          next.push(seg);
        } else {
          if (idx > 0) next.push({ text: seg.text.slice(0, idx) });
          next.push({
            text: seg.text.slice(idx, idx + hl.selectedText.length),
            highlight: hl,
          });
          if (idx + hl.selectedText.length < seg.text.length) {
            next.push({ text: seg.text.slice(idx + hl.selectedText.length) });
          }
        }
      });
      segments = next;
    });

    // 3. Apply highlighted vocabulary links if enabled
    if (settings.showVocabUnderlines && passage.vocabulary.length > 0) {
      const vocabMap = new Map(
        passage.vocabulary.map((v) => [v.word.toLowerCase(), v])
      );
      const pattern = new RegExp(
        `\\b(${passage.vocabulary.map((v) => escapeRegExp(v.word)).join('|')})\\b`,
        'gi'
      );

      const next: Segment[] = [];
      segments.forEach((seg) => {
        if (seg.vocab) {
          next.push(seg);
          return;
        }
        let lastIndex = 0;
        let match: RegExpExecArray | null;
        pattern.lastIndex = 0;
        while ((match = pattern.exec(seg.text)) !== null) {
          if (match.index > lastIndex) {
            next.push({
              ...seg,
              text: seg.text.slice(lastIndex, match.index),
            });
          }
          const matchedWord = match[0];
          next.push({
            ...seg,
            text: matchedWord,
            vocab: vocabMap.get(matchedWord.toLowerCase()),
          });
          lastIndex = match.index + matchedWord.length;
        }
        if (lastIndex < seg.text.length) {
          next.push({
            ...seg,
            text: seg.text.slice(lastIndex),
          });
        }
      });
      segments = next;
    }

    return segments.map((seg, i) => {
      const highlightClass = seg.highlight
        ? HIGHLIGHT_STYLES[seg.highlight.color]
        : '';
      const evidenceClass = seg.isEvidence
        ? 'bg-indigo-200/80 text-indigo-950 rounded px-0.5 ring-2 ring-indigo-500/60'
        : '';

      if (seg.vocab) {
        const vocabBase = isDark
          ? 'bg-indigo-500/20 text-indigo-200 border-b-2 border-dotted border-indigo-400 hover:bg-indigo-500/35'
          : 'bg-indigo-50 text-indigo-950 border-b-2 border-dotted border-indigo-400 hover:bg-indigo-100';

        return (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectVocab(seg.vocab!);
            }}
            className={`inline cursor-pointer rounded-md px-1 py-0.5 font-semibold transition ${
              highlightClass || evidenceClass ? `${highlightClass} ${evidenceClass}` : vocabBase
            }`}
            title={`Click to view definition of "${seg.vocab.word}"`}
          >
            {seg.text}
          </button>
        );
      }

      if (seg.highlight || seg.isEvidence) {
        return (
          <mark
            key={i}
            className={`${highlightClass} ${evidenceClass}`}
            title={seg.highlight?.note || undefined}
          >
            {seg.text}
          </mark>
        );
      }

      return <span key={i}>{seg.text}</span>;
    });
  };

  const wordCount = getPassageWordCount(passage);

  return (
    <article
      className={`rounded-3xl border px-5 py-6 shadow-xs transition-colors sm:px-10 sm:py-9 ${THEME_CLASSES[settings.theme]}`}
    >
      <div className={`mx-auto ${WIDTH_CLASSES[settings.width]}`}>
        {/* Bespoke Editorial Illustration */}
        <PassageIllustration category={passage.category} title={passage.title} />

        {/* Title & Subtitle */}
        <div
          className={`flex flex-wrap items-center gap-2 text-xs font-semibold ${
            isDark ? 'text-indigo-300' : 'text-indigo-700'
          }`}
        >
          <span>{passage.difficulty}</span>
          <span>·</span>
          <span>CEFR {passage.cefr}</span>
          <span>·</span>
          <span>By {passage.author}</span>
        </div>

        <h1 className="font-editorial mt-2.5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          {passage.title}
        </h1>
        <p
          className={`mt-3 text-base leading-relaxed sm:text-lg ${
            isDark ? 'text-zinc-300' : 'text-zinc-600'
          }`}
        >
          {passage.subtitle}
        </p>

        {/* Detailed Reading Metrics Strip */}
        <div
          className={`mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border px-4 py-3 text-xs font-medium ${
            isDark
              ? 'border-zinc-800 bg-zinc-900/70 text-zinc-300'
              : 'border-zinc-200/80 bg-black/[0.025] text-zinc-600'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Clock className="h-3.5 w-3.5 text-indigo-500" />
            Est. {passage.estimatedMinutes} min read
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-indigo-500" />
            {wordCount} words · {passage.paragraphs.length} paragraphs
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookMarked className="h-3.5 w-3.5 text-amber-500" />
            {passage.vocabulary.length} highlighted terms
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5 text-emerald-500" />
            {passage.questions.length} checks
          </span>
        </div>

        <p
          className={`mt-3 border-b pb-4 text-xs ${
            isDark ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200/80 text-zinc-500'
          }`}
        >
          Tip: Click any highlighted vocabulary word for its definition &amp; pronunciation, or drag to select text to add color-coded notes.
        </p>

        {/* Selection Highlight Bar */}
        {selectionDraft && (
          <div className="sticky top-3 z-20 mt-4 rounded-2xl border border-indigo-200 bg-white p-3 text-zinc-900 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
                <Highlighter className="h-4 w-4 text-indigo-600" />
                <span className="max-w-[200px] truncate italic text-zinc-500">
                  “{selectionDraft.text}”
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {HIGHLIGHT_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.color}
                    type="button"
                    onClick={() => applyHighlight(swatch.color)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-800 transition hover:bg-zinc-100"
                    title={`Highlight as ${swatch.label}`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${swatch.dot}`} />
                    {swatch.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowNoteBox((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    showNoteBox
                      ? 'bg-indigo-600 text-white'
                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                  }`}
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  Note
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectionDraft(null);
                    setShowNoteBox(false);
                    setNoteInput('');
                  }}
                  className="px-2 py-1 text-xs text-zinc-400 hover:text-zinc-700"
                >
                  Cancel
                </button>
              </div>
            </div>

            {showNoteBox && (
              <div className="mt-2.5 flex gap-2 border-t border-zinc-100 pt-2.5">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Write a margin note before choosing a highlight color..."
                  className="flex-1 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
                />
              </div>
            )}
          </div>
        )}

        {/* Structured Paragraphs */}
        <div
          className={`mt-7 space-y-6 ${FONT_CLASSES[settings.font]}`}
          style={{
            fontSize: `${settings.fontSize}px`,
            lineHeight: settings.lineHeight,
          }}
        >
          {passage.paragraphs.map((paragraph, index) => {
            const isFocused = focusedParagraph === index;
            const isSpeakingThis = speakingParagraphIndex === index;
            const isEvidenceTarget = activeEvidence?.paragraphIndex === index;
            const dimmed =
              settings.focusMode && !isFocused && speakingParagraphIndex !== index;

            return (
              <div
                key={index}
                ref={(el) => {
                  paragraphRefs.current[index] = el;
                }}
                onClick={() => setFocusedParagraph(index)}
                onMouseUp={() => handleParagraphMouseUp(index)}
                onTouchEnd={() =>
                  window.setTimeout(() => handleParagraphMouseUp(index), 50)
                }
                className={`group relative -mx-3 rounded-2xl border border-transparent px-4 py-2.5 transition-all duration-300 ${
                  dimmed ? 'opacity-35 hover:opacity-80' : 'opacity-100'
                } ${
                  isFocused && !isSpeakingThis
                    ? isDark
                      ? 'border-zinc-800/80 bg-white/[0.02]'
                      : 'border-zinc-200/50 bg-white/55'
                    : ''
                } ${
                  isSpeakingThis
                    ? isDark
                      ? 'bg-indigo-950/60 ring-1 ring-indigo-500/50'
                      : 'bg-indigo-50/70 ring-1 ring-indigo-200'
                    : ''
                } ${isEvidenceTarget ? 'evidence-pulse' : ''}`}
              >
                <span
                  className={`mr-2.5 inline-flex h-5 items-center rounded-md px-1.5 align-middle font-sans-ui text-[10px] font-bold select-none ${
                    isDark
                      ? 'bg-zinc-800 text-zinc-400'
                      : 'bg-zinc-200/70 text-zinc-500'
                  }`}
                >
                  ¶{index + 1}
                </span>
                <span
                  className={
                    index === 0
                      ? 'first-letter:float-left first-letter:mr-2 first-letter:font-editorial first-letter:text-4xl first-letter:font-bold first-letter:leading-[0.9] first-letter:text-indigo-700'
                      : ''
                  }
                >
                  {renderParagraphContent(paragraph, index)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Highlighted Vocabulary Quick Strip */}
        {passage.vocabulary.length > 0 && (
          <div
            className={`mt-9 rounded-2xl border p-5 ${
              isDark
                ? 'border-zinc-800 bg-zinc-900/60'
                : 'border-indigo-100 bg-indigo-50/45'
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-indigo-600 uppercase">
                <BookMarked className="h-3.5 w-3.5" />
                Key Vocabulary in This Passage
              </div>
              <span
                className={`text-[11px] font-medium ${
                  isDark ? 'text-zinc-400' : 'text-zinc-500'
                }`}
              >
                Tap any word to study
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {passage.vocabulary.map((term) => (
                <button
                  key={term.id}
                  type="button"
                  onClick={() => onSelectVocab(term)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    isDark
                      ? 'border-zinc-700 bg-zinc-800 text-indigo-200 hover:border-indigo-400'
                      : 'border-indigo-200/80 bg-white text-indigo-900 shadow-xs hover:border-indigo-400 hover:bg-indigo-50'
                  }`}
                >
                  <span>{term.word}</span>
                  <span
                    className={`font-normal italic ${
                      isDark ? 'text-zinc-400' : 'text-zinc-500'
                    }`}
                  >
                    {term.partOfSpeech}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Key Takeaways Footer */}
        {passage.keyTakeaways.length > 0 && (
          <div
            className={`mt-6 rounded-2xl border p-5 ${
              isDark
                ? 'border-zinc-800 bg-zinc-900/70'
                : 'border-zinc-200/80 bg-black/[0.025]'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-indigo-600 uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Core Takeaways
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              {passage.keyTakeaways.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  <span className={isDark ? 'text-zinc-300' : 'text-zinc-700'}>
                    {point}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}
