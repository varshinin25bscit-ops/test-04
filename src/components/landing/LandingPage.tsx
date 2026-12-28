import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  Eye,
  FilePlus2,
  Highlighter,
  Layers,
  LogIn,
  LogOut,
  Menu,
  SearchCheck,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { AppTheme } from '../../hooks/useTheme';
import type { AuthMode, Passage, UserProfile } from '../../types';
import { getPassageWordCount } from '../../utils/readingMetrics';
import { Badge } from '../common/Badge';
import { ReadoraLogo } from '../common/ReadoraLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { UserAvatar } from '../common/UserAvatar';

interface LandingPageProps {
  featuredPassages: Passage[];
  user: UserProfile | null;
  theme: AppTheme;
  onToggleTheme: () => void;
  onGetStarted: () => void;
  onExploreLibrary: () => void;
  onOpenPassage: (passageId: string) => void;
  onOpenAuth: (mode: AuthMode) => void;
  onLogout: () => void;
}

const LEARNING_BENEFITS = [
  {
    icon: SearchCheck,
    title: 'Evidence-Linked Comprehension',
    description:
      'Test main ideas, inference, logic, and tone—then jump directly to the exact supporting sentence inside the passage.',
    tone: 'bg-indigo-50 text-indigo-700',
  },
  {
    icon: BookOpen,
    title: 'Inline Vocabulary Lookups',
    description:
      'Tap dotted academic terms mid-sentence for phonetic guides, audio pronunciation, synonyms, and one-click flashcard capture.',
    tone: 'bg-amber-50 text-amber-700',
  },
  {
    icon: Brain,
    title: 'Guided Active Recall Lab',
    description:
      'Summarize complex essays in your own words with instant rubric concept coverage before comparing against an expert model.',
    tone: 'bg-emerald-50 text-emerald-700',
  },
  {
    icon: Highlighter,
    title: 'Color-Coded Margin Notes',
    description:
      'Highlight key claims, evidence, and open questions in four semantic colors and export clean Markdown study notes anytime.',
    tone: 'bg-rose-50 text-rose-700',
  },
  {
    icon: Eye,
    title: 'Calm, Adaptive Reading Canvas',
    description:
      'Switch effortlessly between Paper, Light, Sepia, and Dark themes with paragraph Focus Mode and browser read-aloud.',
    tone: 'bg-indigo-50 text-indigo-700',
  },
  {
    icon: Layers,
    title: 'Spaced Repetition Deck & Importer',
    description:
      'Retain collected vocabulary with adaptive review intervals and import your own articles with automatic readability scoring.',
    tone: 'bg-amber-50 text-amber-700',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Read with Deep Focus',
    description:
      'Choose a curated cross-disciplinary essay or paste your own study material into an uncluttered, customizable reading surface.',
  },
  {
    step: '02',
    title: 'Interrogate & Verify',
    description:
      'Highlight core arguments, inspect vocabulary in context, and challenge your understanding with multi-format comprehension checks.',
  },
  {
    step: '03',
    title: 'Synthesize & Retain',
    description:
      'Distill key takeaways in the Feynman Summary Lab and reinforce unfamiliar words through spaced repetition flashcards.',
  },
];

export function LandingPage({
  featuredPassages,
  user,
  theme,
  onToggleTheme,
  onGetStarted,
  onExploreLibrary,
  onOpenPassage,
  onOpenAuth,
  onLogout,
}: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const spotlightCards = featuredPassages.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-zinc-900">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#FAF8F5]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <a href="#top" className="focus:outline-none">
            <ReadoraLogo size="md" showTagline darkText={theme !== 'dark'} />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-8 text-sm font-semibold text-zinc-600 md:flex"
          >
            <a href="#benefits" className="transition hover:text-indigo-700">
              Learning Benefits
            </a>
            <a href="#featured" className="transition hover:text-indigo-700">
              Featured Readings
            </a>
            <a href="#workflow" className="transition hover:text-indigo-700">
              How It Works
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
            <button
              type="button"
              onClick={onExploreLibrary}
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-200/60 hover:text-zinc-950"
            >
              Browse Library
            </button>

            {user ? (
              <>
                <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white py-1 pr-3 pl-1.5">
                  <UserAvatar
                    name={user.fullName}
                    color={user.avatarColor}
                    size="sm"
                  />
                  <span className="max-w-[110px] truncate text-xs font-semibold text-zinc-800">
                    {user.fullName.split(' ')[0]}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-200/60 hover:text-zinc-950"
                  title="Log out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log Out
                </button>
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800"
                >
                  Open Studio
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
                >
                  <LogIn className="h-4 w-4 text-indigo-600" />
                  Log In
                </button>
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-xl border border-zinc-200 bg-white p-2 text-zinc-700"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-zinc-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col space-y-3 text-sm font-semibold text-zinc-700">
              <a
                href="#benefits"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-zinc-50"
              >
                Learning Benefits
              </a>
              <a
                href="#featured"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-zinc-50"
              >
                Featured Readings
              </a>
              <a
                href="#workflow"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 hover:bg-zinc-50"
              >
                How It Works
              </a>
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-zinc-100">
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLogout();
                    }}
                    className="rounded-xl border border-zinc-300 px-3 py-2.5 text-center text-sm font-semibold text-zinc-800"
                  >
                    Log Out
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth('login');
                    }}
                    className="rounded-xl border border-zinc-300 px-3 py-2.5 text-center text-sm font-semibold text-zinc-800"
                  >
                    Log In
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onGetStarted();
                  }}
                  className="rounded-xl bg-indigo-700 px-3 py-2.5 text-center text-sm font-semibold text-white"
                >
                  {user ? 'Open Studio' : 'Get Started'}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section
        id="top"
        className="relative overflow-hidden border-b border-zinc-200/70 bg-gradient-to-b from-[#FAF8F5] via-[#F6F2EA] to-[#FAF8F5]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-indigo-200/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -left-20 h-80 w-80 rounded-full bg-amber-200/35 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-indigo-800 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Active Reading &amp; Comprehension Studio
            </div>

            <h1 className="font-editorial mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-zinc-950 sm:text-5xl lg:text-6xl">
              Read deeper.{' '}
              <span className="text-indigo-700">Remember</span> what actually matters.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
              Readora transforms passive reading into active mastery. Annotate arguments inline, unlock instant contextual vocabulary, verify claims against paragraph evidence, and retain ideas through guided summary recall.
            </p>

            {/* Prominent Get Started CTA */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-indigo-700 px-8 py-4 text-base font-bold text-white shadow-lg shadow-indigo-700/25 transition hover:-translate-y-0.5 hover:bg-indigo-800 focus:ring-4 focus:ring-indigo-200"
              >
                Get Started
                <ArrowRight className="h-5 w-5" />
              </button>

              <a
                href="#featured"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-zinc-300 bg-white px-6 py-4 text-sm font-semibold text-zinc-800 shadow-xs transition hover:border-zinc-400 hover:bg-zinc-50"
              >
                Explore Featured Passages
              </a>
            </div>

            {/* Credibility / Feature Highlights */}
            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-zinc-200/80 pt-6 sm:grid-cols-3">
              <div>
                <p className="text-lg font-bold text-zinc-900">5 Pillars</p>
                <p className="text-xs text-zinc-500">Main idea to rhetoric</p>
              </div>
              <div>
                <p className="text-lg font-bold text-zinc-900">4 Themes</p>
                <p className="text-xs text-zinc-500">Paper, Light, Sepia, Dark</p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-lg font-bold text-zinc-900">SRS Deck</p>
                <p className="text-xs text-zinc-500">Adaptive vocab memory</p>
              </div>
            </div>
          </div>

          {/* Right Interactive Studio Preview */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl border border-zinc-200/90 bg-white p-5 shadow-xl sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-4">
                <div className="flex items-center gap-2">
                  <Badge tone="indigo">Science</Badge>
                  <Badge tone="slate">B2 · 5 min</Badge>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Evidence Linked
                </span>
              </div>

              <h2 className="font-editorial mt-4 text-xl font-bold text-zinc-900 sm:text-2xl">
                How Biomimicry Designs Tomorrow’s Cities
              </h2>

              <p className="font-editorial mt-3 text-[15px] leading-relaxed text-zinc-700">
                <span className="mr-1.5 font-sans-ui text-[11px] font-bold text-zinc-400">
                  ¶1
                </span>
                This discipline, known as{' '}
                <span className="border-b-2 border-dotted border-indigo-500 font-semibold text-indigo-800">
                  biomimicry
                </span>
                , does not merely borrow visual motifs from leaves or shells; instead,{' '}
                <mark className="rounded bg-amber-200/75 px-1 text-zinc-950">
                  it translates functional strategies refined by living organisms into human engineering.
                </mark>
              </p>

              {/* Inline Vocab Card Mockup */}
              <div className="mt-4 rounded-2xl border border-indigo-100 bg-[#FAF8F5] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-editorial text-lg font-bold text-zinc-900">
                      biomimicry
                    </span>
                    <span className="font-mono text-xs text-zinc-500">
                      /ˌbaɪ.oʊˈmɪm.ɪ.kri/
                    </span>
                  </div>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                    <Volume2 className="h-3.5 w-3.5" />
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                  The design of materials and structures modeled on biological entities and processes.
                </p>
              </div>

              {/* Comprehension Check Preview */}
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3">
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-emerald-800 uppercase">
                    Comprehension Check · Main Idea
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-zinc-800">
                    Answer verified against ¶1 supporting quote
                  </p>
                </div>
                <span className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 shadow-xs">
                  100% Match
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Benefits Section */}
      <section id="benefits" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-wider text-indigo-600 uppercase">
            Built for Deep Comprehension
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
            Every tool an active reader needs in one calm workspace
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
            Move beyond skimming headlines. Readora pairs distraction-free reading ergonomics with cognitive learning techniques backed by research.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LEARNING_BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${benefit.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-zinc-900">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Reading Cards Section */}
      <section
        id="featured"
        className="border-y border-zinc-200/80 bg-[#F4F0E8]/70 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-wider text-indigo-600 uppercase">
                Curated Reading Library
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
                Featured Passages Ready to Explore
              </h2>
              <p className="mt-2 max-w-xl text-sm text-zinc-600">
                Jump straight into any reading below—complete with contextual definitions, multi-format checks, and summary rubrics.
              </p>
            </div>
            <button
              type="button"
              onClick={onExploreLibrary}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 shadow-xs transition hover:border-indigo-300 hover:text-indigo-700 sm:self-auto"
            >
              View All {featuredPassages.length} Passages
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {spotlightCards.map((passage) => {
              const words = getPassageWordCount(passage);
              return (
                <article
                  key={passage.id}
                  className="group flex flex-col justify-between rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone="indigo">{passage.category}</Badge>
                      <Badge
                        tone={
                          passage.difficulty === 'Beginner'
                            ? 'emerald'
                            : passage.difficulty === 'Intermediate'
                            ? 'amber'
                            : 'rose'
                        }
                      >
                        {passage.difficulty} · {passage.cefr}
                      </Badge>
                    </div>

                    <h3 className="font-editorial mt-4 text-2xl font-bold leading-snug text-zinc-900 group-hover:text-indigo-700">
                      {passage.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                      {passage.subtitle}
                    </p>

                    {passage.vocabulary.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {passage.vocabulary.slice(0, 3).map((v) => (
                          <span
                            key={v.id}
                            className="rounded-lg bg-[#FAF8F5] px-2.5 py-1 text-xs font-medium text-zinc-600 border border-zinc-200/70"
                          >
                            {v.word}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 border-t border-zinc-100 pt-4">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {passage.estimatedMinutes} min · {words} words
                      </span>
                      <span>{passage.questions.length} checks</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenPassage(passage.id)}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition group-hover:bg-indigo-700"
                    >
                      Read This Passage
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-wider text-indigo-600 uppercase">
            Simple Learning Loop
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
            From first paragraph to long-term mastery
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs"
            >
              <span className="font-editorial text-3xl font-bold text-indigo-700">
                {item.step}
              </span>
              <h3 className="mt-3 text-lg font-bold text-zinc-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom Prominent CTA Banner */}
        <div className="mt-14 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 p-8 text-white shadow-xl sm:p-12">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-100">
                <FilePlus2 className="h-3.5 w-3.5 text-amber-300" />
                Curated library + custom text importer included
              </div>
              <h2 className="font-editorial mt-4 text-3xl font-bold leading-tight sm:text-4xl">
                Ready to elevate how you read and retain ideas?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-indigo-100/90 sm:text-base">
                Open your reading studio right away—no sign-up barriers, instant local progress tracking, and distraction-free focus tools.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onGetStarted}
                className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-white px-8 py-4 text-base font-bold text-indigo-950 shadow-lg transition hover:bg-indigo-50"
              >
                Get Started Now
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200/80 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <ReadoraLogo size="sm" showTagline />
          <p className="text-xs text-zinc-500">
            Readora — Reading Comprehension &amp; Active Learning Studio
          </p>
          <div className="flex items-center gap-5 text-xs font-semibold text-zinc-600">
            <a href="#benefits" className="hover:text-indigo-700">
              Benefits
            </a>
            <a href="#featured" className="hover:text-indigo-700">
              Readings
            </a>
            <button
              type="button"
              onClick={onGetStarted}
              className="text-indigo-700 hover:text-indigo-900"
            >
              Open Studio →
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
