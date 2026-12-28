import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckSquare,
  FileText,
  Highlighter,
  Sparkles,
} from 'lucide-react';
import { useSpeechReader } from '../../hooks/useSpeechReader';
import type {
  FlashcardItem,
  HighlightColor,
  Passage,
  PassageProgress,
  QuizAttemptRecord,
  ReaderSettings,
  SummaryDraftRecord,
  TextHighlight,
  VocabTerm,
} from '../../types';
import { AnnotationsPanel } from './AnnotationsPanel';
import { PassageCanvas } from './PassageCanvas';
import { PassageVocabPanel } from './PassageVocabPanel';
import { QuizPanel } from './QuizPanel';
import { ReaderToolbar } from './ReaderToolbar';
import { SummaryLabPanel } from './SummaryLabPanel';
import { VocabPopover } from './VocabPopover';

type StudioTab = 'quiz' | 'summary' | 'notes' | 'vocab';

interface ReaderViewProps {
  passage: Passage;
  previousPassage?: Passage;
  nextPassage?: Passage;
  onSelectPassage?: (passageId: string) => void;
  progress?: PassageProgress;
  highlights: TextHighlight[];
  quizAttempt?: QuizAttemptRecord;
  summaryDraft?: SummaryDraftRecord;
  flashcards: FlashcardItem[];
  readerSettings: ReaderSettings;
  onBackToLibrary: () => void;
  onRecordTick: (passageId: string, deltaSeconds: number) => void;
  onMarkFinished: (passage: Passage, elapsedSeconds: number) => void;
  isBookmarked: boolean;
  isFavorite: boolean;
  onToggleBookmark: (passageId: string) => void;
  onToggleFavorite: (passageId: string) => void;
  onUpdateSettings: (patch: Partial<ReaderSettings>) => void;
  onAddHighlight: (payload: {
    passageId: string;
    paragraphIndex: number;
    selectedText: string;
    color: HighlightColor;
    note?: string;
  }) => void;
  onUpdateHighlightNote: (id: string, note: string, color?: HighlightColor) => void;
  onDeleteHighlight: (id: string) => void;
  onSelectQuizAnswer: (passageId: string, questionId: string, optionIndex: number) => void;
  onSubmitQuiz: (passage: Passage) => void;
  onResetQuiz: (passageId: string) => void;
  onSaveSummaryDraft: (passageId: string, patch: Partial<SummaryDraftRecord>) => void;
  onSaveVocabToDeck: (term: VocabTerm) => void;
}

export function ReaderView({
  passage,
  previousPassage,
  nextPassage,
  onSelectPassage,
  progress,
  highlights,
  quizAttempt,
  summaryDraft,
  flashcards,
  readerSettings,
  onBackToLibrary,
  onRecordTick,
  onMarkFinished,
  isBookmarked,
  isFavorite,
  onToggleBookmark,
  onToggleFavorite,
  onUpdateSettings,
  onAddHighlight,
  onUpdateHighlightNote,
  onDeleteHighlight,
  onSelectQuizAnswer,
  onSubmitQuiz,
  onResetQuiz,
  onSaveSummaryDraft,
  onSaveVocabToDeck,
}: ReaderViewProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('quiz');
  const [mobilePane, setMobilePane] = useState<'read' | 'studio'>('read');
  const [selectedVocab, setSelectedVocab] = useState<VocabTerm | null>(null);
  const [activeEvidence, setActiveEvidence] = useState<{
    paragraphIndex: number;
    quote: string;
  } | null>(null);

  const [elapsedSeconds, setElapsedSeconds] = useState<number>(
    progress?.timeSpentSeconds ?? 0
  );
  const [timerPaused, setTimerPaused] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const pendingDeltaRef = useRef(0);

  const speech = useSpeechReader();

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      if (scrollable <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(
        Math.max(0, Math.min(100, Math.round((window.scrollY / scrollable) * 100)))
      );
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [passage.id]);

  useEffect(() => {
    setElapsedSeconds(progress?.timeSpentSeconds ?? 0);
    pendingDeltaRef.current = 0;
    setSelectedVocab(null);
    setActiveEvidence(null);
    speech.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passage.id]);

  useEffect(() => {
    if (timerPaused) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      pendingDeltaRef.current += 1;
      if (pendingDeltaRef.current >= 10) {
        onRecordTick(passage.id, pendingDeltaRef.current);
        pendingDeltaRef.current = 0;
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
      if (pendingDeltaRef.current > 0) {
        onRecordTick(passage.id, pendingDeltaRef.current);
        pendingDeltaRef.current = 0;
      }
    };
  }, [passage.id, timerPaused, onRecordTick]);

  const passageHighlights = highlights.filter((h) => h.passageId === passage.id);

  const handleJumpToEvidence = (paragraphIndex: number, quote: string) => {
    setActiveEvidence({ paragraphIndex, quote });
    setMobilePane('read');
  };

  const savedWords = new Set(flashcards.map((c) => c.word.toLowerCase()));

  const tabs: Array<{
    id: StudioTab;
    label: string;
    icon: typeof CheckSquare;
    badge?: string | number;
  }> = [
    {
      id: 'quiz',
      label: 'Quiz',
      icon: CheckSquare,
      badge: quizAttempt?.submitted
        ? `${quizAttempt.score}/${quizAttempt.total}`
        : passage.questions.length,
    },
    { id: 'summary', label: 'Summary', icon: FileText },
    {
      id: 'notes',
      label: 'Notes',
      icon: Highlighter,
      badge: passageHighlights.length || undefined,
    },
    {
      id: 'vocab',
      label: 'Vocab',
      icon: BookMarked,
      badge: passage.vocabulary.length || undefined,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Slim reading scroll progress bar */}
      <div
        className="sticky top-0 z-20 h-1 w-full overflow-hidden rounded-full bg-zinc-200/70"
        aria-label={`Reading progress ${scrollProgress}%`}
      >
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <ReaderToolbar
        onBack={() => {
          speech.stop();
          onBackToLibrary();
        }}
        elapsedSeconds={elapsedSeconds}
        timerPaused={timerPaused}
        onToggleTimer={() => setTimerPaused((p) => !p)}
        readingCompleted={progress?.readingCompleted ?? false}
        wpm={progress?.wpm}
        onMarkFinished={() => {
          if (pendingDeltaRef.current > 0) {
            onRecordTick(passage.id, pendingDeltaRef.current);
            pendingDeltaRef.current = 0;
          }
          onMarkFinished(passage, elapsedSeconds);
        }}
        isBookmarked={isBookmarked}
        isFavorite={isFavorite}
        onToggleBookmark={() => onToggleBookmark(passage.id)}
        onToggleFavorite={() => onToggleFavorite(passage.id)}
        settings={readerSettings}
        onUpdateSettings={onUpdateSettings}
        speechSupported={speech.isSupported}
        isSpeaking={speech.isSpeaking}
        speechRate={speech.rate}
        onChangeSpeechRate={(nextRate) => {
          speech.setRate(nextRate);
          if (speech.isSpeaking) {
            speech.speakParagraphs(
              passage.paragraphs,
              speech.activeParagraphIndex ?? 0,
              nextRate
            );
          }
        }}
        onToggleSpeech={() => {
          if (speech.isSpeaking) {
            speech.stop();
          } else {
            speech.speakParagraphs(passage.paragraphs, 0, speech.rate);
          }
        }}
      />

      {/* Mobile Pane Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-zinc-200 bg-white p-1 shadow-xs lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane('read')}
          className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold transition ${
            mobilePane === 'read'
              ? 'bg-indigo-700 text-white shadow-xs'
              : 'text-zinc-600'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Passage
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('studio')}
          className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold transition ${
            mobilePane === 'studio'
              ? 'bg-indigo-700 text-white shadow-xs'
              : 'text-zinc-600'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          Learning Studio
        </button>
      </div>

      {/* Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Reading Canvas */}
        <div
          className={`lg:col-span-7 ${
            mobilePane === 'read' ? 'block' : 'hidden lg:block'
          }`}
        >
          <PassageCanvas
            passage={passage}
            settings={readerSettings}
            highlights={passageHighlights}
            activeEvidence={activeEvidence}
            speakingParagraphIndex={speech.activeParagraphIndex}
            onSelectVocab={(term) => setSelectedVocab(term)}
            onCreateHighlight={(payload) =>
              onAddHighlight({
                passageId: passage.id,
                ...payload,
              })
            }
          />

          {/* Previous / Next Passage Navigation */}
          {(previousPassage || nextPassage) && onSelectPassage && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {previousPassage ? (
                <button
                  type="button"
                  onClick={() => onSelectPassage(previousPassage.id)}
                  className="group flex items-center gap-3 rounded-2xl border border-zinc-200/90 bg-white p-4 text-left shadow-xs transition hover:border-indigo-300 hover:shadow-sm"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 text-zinc-400 transition group-hover:-translate-x-0.5 group-hover:text-indigo-700" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                      Previous Passage
                    </p>
                    <p className="truncate text-sm font-semibold text-zinc-900 group-hover:text-indigo-700">
                      {previousPassage.title}
                    </p>
                  </div>
                </button>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextPassage && (
                <button
                  type="button"
                  onClick={() => onSelectPassage(nextPassage.id)}
                  className="group flex items-center justify-end gap-3 rounded-2xl border border-zinc-200/90 bg-white p-4 text-right shadow-xs transition hover:border-indigo-300 hover:shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                      Next Passage
                    </p>
                    <p className="truncate text-sm font-semibold text-zinc-900 group-hover:text-indigo-700">
                      {nextPassage.title}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-700" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Interactive Learning Studio */}
        <aside
          className={`lg:sticky lg:top-6 lg:col-span-5 ${
            mobilePane === 'studio' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="overflow-hidden rounded-3xl border border-zinc-200/90 bg-[#F7F4EE] shadow-xs">
            <div className="grid grid-cols-4 border-b border-zinc-200/80 bg-white p-1.5">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition sm:flex-row sm:gap-1.5 sm:text-xs ${
                      active
                        ? 'bg-indigo-700 text-white shadow-xs'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="p-4 sm:p-5 lg:max-h-[calc(100vh-12rem)] lg:overflow-y-auto">
              {activeTab === 'quiz' && (
                <QuizPanel
                  passage={passage}
                  attempt={quizAttempt}
                  onSelectAnswer={(qId, optIdx) =>
                    onSelectQuizAnswer(passage.id, qId, optIdx)
                  }
                  onSubmit={() => onSubmitQuiz(passage)}
                  onReset={() => onResetQuiz(passage.id)}
                  onJumpToEvidence={handleJumpToEvidence}
                />
              )}

              {activeTab === 'summary' && (
                <SummaryLabPanel
                  passage={passage}
                  draft={summaryDraft}
                  onSaveDraft={(patch) => onSaveSummaryDraft(passage.id, patch)}
                />
              )}

              {activeTab === 'notes' && (
                <AnnotationsPanel
                  passage={passage}
                  highlights={passageHighlights}
                  summaryDraft={summaryDraft}
                  onUpdateNote={onUpdateHighlightNote}
                  onDelete={onDeleteHighlight}
                  onJumpToHighlight={handleJumpToEvidence}
                />
              )}

              {activeTab === 'vocab' && (
                <PassageVocabPanel
                  passage={passage}
                  flashcards={flashcards}
                  onSaveTerm={onSaveVocabToDeck}
                  onSpeakWord={speech.speakWord}
                />
              )}
            </div>
          </div>
        </aside>
      </div>

      {selectedVocab && (
        <VocabPopover
          term={selectedVocab}
          isSaved={savedWords.has(selectedVocab.word.toLowerCase())}
          onSave={onSaveVocabToDeck}
          onSpeak={speech.speakWord}
          onClose={() => setSelectedVocab(null)}
        />
      )}
    </div>
  );
}
