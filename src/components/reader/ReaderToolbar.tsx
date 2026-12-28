import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Eye,
  Heart,
  Pause,
  Play,
  Square,
  Type,
  Volume2,
} from 'lucide-react';
import type { ReaderFont, ReaderSettings, ReaderTheme, ReaderWidth } from '../../types';

interface ReaderToolbarProps {
  onBack: () => void;
  elapsedSeconds: number;
  timerPaused: boolean;
  onToggleTimer: () => void;
  readingCompleted: boolean;
  wpm?: number;
  onMarkFinished: () => void;
  isBookmarked: boolean;
  isFavorite: boolean;
  onToggleBookmark: () => void;
  onToggleFavorite: () => void;
  settings: ReaderSettings;
  onUpdateSettings: (patch: Partial<ReaderSettings>) => void;
  speechSupported: boolean;
  isSpeaking: boolean;
  speechRate: number;
  onChangeSpeechRate: (rate: number) => void;
  onToggleSpeech: () => void;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ReaderToolbar({
  onBack,
  elapsedSeconds,
  timerPaused,
  onToggleTimer,
  readingCompleted,
  wpm,
  onMarkFinished,
  isBookmarked,
  isFavorite,
  onToggleBookmark,
  onToggleFavorite,
  settings,
  onUpdateSettings,
  speechSupported,
  isSpeaking,
  speechRate,
  onChangeSpeechRate,
  onToggleSpeech,
}: ReaderToolbarProps) {
  const [showAppearance, setShowAppearance] = useState(false);
  const appearanceContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showAppearance) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        appearanceContainerRef.current &&
        !appearanceContainerRef.current.contains(event.target as Node)
      ) {
        setShowAppearance(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowAppearance(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showAppearance]);

  return (
    <div
      ref={appearanceContainerRef}
      className="relative flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-zinc-200/90 bg-white/95 px-3.5 py-2.5 shadow-xs backdrop-blur-xs"
    >
      {/* Left: Back + Timer */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Library</span>
        </button>

        <div className="h-5 w-px bg-zinc-200" />

        <div className="flex items-center gap-1.5 rounded-xl bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-800">
          <span className="font-mono tabular-nums">{formatClock(elapsedSeconds)}</span>
          <button
            type="button"
            onClick={onToggleTimer}
            className="rounded-md p-0.5 text-zinc-600 hover:bg-white hover:text-zinc-950"
            aria-label={timerPaused ? 'Resume reading timer' : 'Pause reading timer'}
            title={timerPaused ? 'Resume timer' : 'Pause timer'}
          >
            {timerPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
        </div>

        <button
          type="button"
          onClick={onMarkFinished}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            readingCompleted
              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {readingCompleted
            ? wpm
              ? `Read · ${wpm} WPM`
              : 'Finished'
            : 'Finish Reading'}
        </button>
      </div>

      {/* Right: Bookmark + Favourite + Speech + Focus + Typography */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleBookmark}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            isBookmarked
              ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
          aria-pressed={isBookmarked}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark passage'}
          title={isBookmarked ? 'Bookmarked' : 'Save bookmark'}
        >
          <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
          <span className="hidden xl:inline">{isBookmarked ? 'Saved' : 'Save'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleFavorite}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            isFavorite
              ? 'border-rose-300 bg-rose-50 text-rose-600'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-rose-50/60 hover:text-rose-600'
          }`}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
          title={isFavorite ? 'Favourited' : 'Add to favourites'}
        >
          <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
          <span className="hidden xl:inline">{isFavorite ? 'Liked' : 'Like'}</span>
        </button>

        {speechSupported && (
          <div className="flex items-center rounded-xl border border-zinc-200 bg-zinc-50/70 p-0.5">
            <button
              type="button"
              onClick={onToggleSpeech}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                isSpeaking
                  ? 'bg-indigo-700 text-white'
                  : 'text-zinc-700 hover:bg-white'
              }`}
              title={isSpeaking ? 'Stop audio read-aloud' : 'Listen to passage'}
            >
              {isSpeaking ? (
                <>
                  <Square className="h-3 w-3 fill-current" />
                  <span className="hidden sm:inline">Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Listen</span>
                </>
              )}
            </button>
            <select
              aria-label="Audio playback speed"
              value={speechRate}
              onChange={(e) => onChangeSpeechRate(Number(e.target.value))}
              className="bg-transparent px-1.5 py-1 text-[11px] font-semibold text-zinc-600 outline-none"
            >
              <option value={0.85}>0.85x</option>
              <option value={1}>1.0x</option>
              <option value={1.2}>1.2x</option>
            </select>
          </div>
        )}

        <button
          type="button"
          onClick={() => onUpdateSettings({ focusMode: !settings.focusMode })}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            settings.focusMode
              ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
          title="Dim non-focused paragraphs while reading"
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Focus</span>
        </button>

        <button
          type="button"
          onClick={() => setShowAppearance((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
            showAppearance
              ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
          aria-expanded={showAppearance}
          title="Customize typography and reading theme"
        >
          <Type className="h-3.5 w-3.5" />
          <span>Aa</span>
        </button>
      </div>

      {/* Appearance Popover */}
      {showAppearance && (
        <div className="absolute top-full right-0 z-30 mt-2 w-80 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xl">
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold text-zinc-500 uppercase">
                Reading Surface
              </p>
              <div className="grid grid-cols-4 gap-2">
                {(
                  [
                    { id: 'paper', label: 'Paper', bg: 'bg-[#FAF8F5] text-zinc-900' },
                    { id: 'light', label: 'Light', bg: 'bg-white text-zinc-900' },
                    { id: 'sepia', label: 'Sepia', bg: 'bg-[#F4ECD8] text-amber-950' },
                    { id: 'dark', label: 'Dark', bg: 'bg-zinc-900 text-zinc-100' },
                  ] as Array<{ id: ReaderTheme; label: string; bg: string }>
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onUpdateSettings({ theme: t.id })}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${t.bg} ${
                      settings.theme === t.id
                        ? 'border-indigo-600 ring-2 ring-indigo-200'
                        : 'border-zinc-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-zinc-500 uppercase">
                Typeface
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'serif', label: 'Editorial' },
                    { id: 'sans', label: 'Modern' },
                    { id: 'readable', label: 'Spaced' },
                  ] as Array<{ id: ReaderFont; label: string }>
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onUpdateSettings({ font: f.id })}
                    className={`rounded-xl border py-1.5 text-xs font-semibold transition ${
                      settings.font === f.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 uppercase">
                  Text Size
                </span>
                <span className="text-xs font-semibold text-zinc-800">
                  {settings.fontSize}px
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={22}
                step={1}
                value={settings.fontSize}
                onChange={(e) =>
                  onUpdateSettings({ fontSize: Number(e.target.value) })
                }
                className="w-full accent-indigo-600"
              />
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-zinc-500 uppercase">
                Line Spacing
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { value: 1.55, label: 'Tight' },
                    { value: 1.75, label: 'Balanced' },
                    { value: 1.95, label: 'Airy' },
                  ] as const
                ).map((spacing) => (
                  <button
                    key={spacing.value}
                    type="button"
                    onClick={() => onUpdateSettings({ lineHeight: spacing.value })}
                    className={`rounded-xl border py-1.5 text-xs font-semibold transition ${
                      Math.abs(settings.lineHeight - spacing.value) < 0.05
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    {spacing.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-zinc-500 uppercase">
                Column Width
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'compact', label: 'Compact' },
                    { id: 'balanced', label: 'Balanced' },
                    { id: 'wide', label: 'Wide' },
                  ] as Array<{ id: ReaderWidth; label: string }>
                ).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onUpdateSettings({ width: w.id })}
                    className={`rounded-xl border py-1.5 text-xs font-semibold transition ${
                      settings.width === w.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between border-t border-zinc-100 pt-3">
              <span className="text-xs font-medium text-zinc-700">
                Underline key vocabulary
              </span>
              <input
                type="checkbox"
                checked={settings.showVocabUnderlines}
                onChange={(e) =>
                  onUpdateSettings({ showVocabUnderlines: e.target.checked })
                }
                className="h-4 w-4 rounded accent-indigo-600"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
