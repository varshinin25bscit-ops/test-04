import { lazy, Suspense, useState } from 'react';
import { AuthModal } from './components/auth/AuthModal';
import { LoadingFallback } from './components/common/LoadingFallback';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ToastProvider, useToast } from './components/common/ToastProvider';
import { LandingPage } from './components/landing/LandingPage';
import { MobileBottomNav, MobileHeader } from './components/layout/MobileNav';
import { Sidebar } from './components/layout/Sidebar';
import { ImportPassageModal } from './components/library/ImportPassageModal';
import { useAuth } from './hooks/useAuth';
import { useReadoraStore } from './hooks/useReadoraStore';
import { useTheme } from './hooks/useTheme';
import type { AppView, AuthMode } from './types';

// Lazy-loaded feature routes for fast initial load and smaller bundles
const DashboardView = lazy(() =>
  import('./components/dashboard/DashboardView').then((m) => ({
    default: m.DashboardView,
  }))
);
const LibraryView = lazy(() =>
  import('./components/library/LibraryView').then((m) => ({
    default: m.LibraryView,
  }))
);
const ReaderView = lazy(() =>
  import('./components/reader/ReaderView').then((m) => ({
    default: m.ReaderView,
  }))
);
const VocabularyView = lazy(() =>
  import('./components/vocabulary/VocabularyView').then((m) => ({
    default: m.VocabularyView,
  }))
);
const ChallengesView = lazy(() =>
  import('./components/challenges/ChallengesView').then((m) => ({
    default: m.ChallengesView,
  }))
);
const QuizResultsView = lazy(() =>
  import('./components/quiz/QuizResultsView').then((m) => ({
    default: m.QuizResultsView,
  }))
);
const ProgressView = lazy(() =>
  import('./components/progress/ProgressView').then((m) => ({
    default: m.ProgressView,
  }))
);
const AdminDashboardView = lazy(() =>
  import('./components/admin/AdminDashboardView').then((m) => ({
    default: m.AdminDashboardView,
  }))
);
const ProfileView = lazy(() =>
  import('./components/profile/ProfileView').then((m) => ({
    default: m.ProfileView,
  }))
);

function ReadoraShell() {
  const auth = useAuth();
  const themeState = useTheme();
  const store = useReadoraStore(auth.user?.id);
  const { notify } = useToast();

  const [activeView, setActiveView] = useState<AppView>('landing');
  const [activePassageId, setActivePassageId] = useState<string>(
    () => store.allPassages[0]?.id ?? 'biomimicry-cities'
  );
  const [quizResultPassageId, setQuizResultPassageId] = useState<string | undefined>(
    undefined
  );
  const [showImportModal, setShowImportModal] = useState(false);
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: AuthMode }>({
    open: false,
    mode: 'login',
  });
  const [postAuthView, setPostAuthView] = useState<AppView | null>(null);

  const activePassage =
    store.allPassages.find((p) => p.id === activePassageId) ??
    store.allPassages[0];

  const handleOpenPassage = (passageId: string) => {
    setActivePassageId(passageId);
    setActiveView('reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleBookmark = (passageId: string) => {
    const wasBookmarked = (store.state.bookmarkedPassageIds ?? []).includes(
      passageId
    );
    store.toggleBookmark(passageId);
    notify(wasBookmarked ? 'Bookmark removed.' : 'Passage saved to bookmarks.', 'info');
  };

  const handleToggleFavorite = (passageId: string) => {
    const wasFavorite = (store.state.favoritePassageIds ?? []).includes(passageId);
    store.toggleFavorite(passageId);
    notify(wasFavorite ? 'Removed from favourites.' : 'Added to favourites!', 'success');
  };

  const openAuthModal = (mode: AuthMode, redirectTo?: AppView) => {
    setPostAuthView(redirectTo ?? null);
    setAuthModal({ open: true, mode });
  };

  const closeAuthModal = () => {
    setAuthModal((prev) => ({ ...prev, open: false }));
    setPostAuthView(null);
  };

  const handleAuthSuccessNavigation = () => {
    if (postAuthView) {
      setActiveView(postAuthView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (activeView === 'landing') {
      setActiveView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setPostAuthView(null);
  };

  const authModalElement = (
    <AuthModal
      isOpen={authModal.open}
      initialMode={authModal.mode}
      onClose={closeAuthModal}
      onContinueAsGuest={
        activeView === 'landing'
          ? () => {
              closeAuthModal();
              setActiveView('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          : undefined
      }
      onLogin={async (input) => {
        const res = await auth.login(input);
        if (res.ok) {
          notify(`Welcome back, ${res.user.fullName.split(' ')[0]}!`, 'success');
          handleAuthSuccessNavigation();
        }
        return res;
      }}
      onSignUp={async (input) => {
        const res = await auth.signUp(input);
        if (res.ok) {
          notify('Account created! Welcome to Readora.', 'success');
          handleAuthSuccessNavigation();
        }
        return res;
      }}
      onDemoLogin={async () => {
        const res = await auth.loginWithDemo();
        if (res.ok) {
          notify('Signed in with Demo Account.', 'success');
          handleAuthSuccessNavigation();
        }
        return res;
      }}
      onRequestReset={auth.requestPasswordReset}
      onConfirmReset={auth.resetPassword}
    />
  );

  if (activeView === 'landing') {
    return (
      <>
        <LandingPage
          featuredPassages={store.allPassages}
          user={auth.user}
          theme={themeState.theme}
          onToggleTheme={themeState.toggleTheme}
          onGetStarted={() => {
            if (auth.user) {
              setActiveView('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              openAuthModal('signup', 'dashboard');
            }
          }}
          onExploreLibrary={() => {
            setActiveView('library');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenPassage={handleOpenPassage}
          onOpenAuth={(mode) => openAuthModal(mode, 'dashboard')}
          onLogout={() => {
            auth.logout();
            notify('You have been logged out.', 'info');
          }}
        />
        {authModalElement}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-zinc-900 transition-colors duration-200 md:flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-indigo-700 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        user={auth.user}
        theme={themeState.theme}
        onToggleTheme={themeState.toggleTheme}
        onOpenAuth={(mode) => openAuthModal(mode)}
        onLogout={() => {
          auth.logout();
          notify('Signed out safely.', 'info');
          setActiveView('landing');
        }}
        dueFlashcards={store.metrics.dueFlashcards}
        todayMinutes={store.metrics.todayMinutes}
        dailyGoalMinutes={store.state.dailyGoalMinutes}
        streakDays={store.metrics.streakDays}
        activePassageTitle={activePassage?.title}
      />

      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        <MobileHeader
          streakDays={store.metrics.streakDays}
          user={auth.user}
          theme={themeState.theme}
          activeView={activeView}
          onToggleTheme={themeState.toggleTheme}
          onNavigate={setActiveView}
          onGoHome={() => setActiveView('landing')}
          onOpenProfile={() => setActiveView('profile')}
          onOpenAuth={() => openAuthModal('login')}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
        >
          <Suspense fallback={<LoadingFallback />}>
            {activeView === 'dashboard' && (
              <DashboardView
                user={auth.user}
                passages={store.allPassages}
                passageProgress={store.state.passageProgress}
                quizAttempts={store.state.quizAttempts}
                bookmarkedIds={store.state.bookmarkedPassageIds ?? []}
                favoriteIds={store.state.favoritePassageIds ?? []}
                dailyActivity={store.state.dailyActivity}
                dailyGoalMinutes={store.state.dailyGoalMinutes}
                metrics={store.metrics}
                onOpenPassage={handleOpenPassage}
                onNavigate={setActiveView}
                onOpenImport={() => setShowImportModal(true)}
              />
            )}

            {activeView === 'library' && (
              <LibraryView
                passages={store.allPassages}
                passageProgress={store.state.passageProgress}
                quizAttempts={store.state.quizAttempts}
                bookmarkedIds={store.state.bookmarkedPassageIds ?? []}
                favoriteIds={store.state.favoritePassageIds ?? []}
                onToggleBookmark={handleToggleBookmark}
                onToggleFavorite={handleToggleFavorite}
                onOpenPassage={handleOpenPassage}
                onDeleteCustomPassage={(id) => {
                  store.deleteCustomPassage(id);
                  notify('Custom passage deleted.', 'info');
                  if (activePassageId === id && store.allPassages.length > 1) {
                    const fallback = store.allPassages.find((p) => p.id !== id);
                    if (fallback) setActivePassageId(fallback.id);
                  }
                }}
                onOpenImport={() => setShowImportModal(true)}
              />
            )}

            {activeView === 'reader' && activePassage && (() => {
              const currentIdx = store.allPassages.findIndex(
                (p) => p.id === activePassage.id
              );
              const previousPassage =
                currentIdx > 0 ? store.allPassages[currentIdx - 1] : undefined;
              const nextPassage =
                currentIdx >= 0 && currentIdx < store.allPassages.length - 1
                  ? store.allPassages[currentIdx + 1]
                  : undefined;

              return (
                <ReaderView
                  passage={activePassage}
                  previousPassage={previousPassage}
                  nextPassage={nextPassage}
                  onSelectPassage={handleOpenPassage}
                  progress={store.state.passageProgress[activePassage.id]}
                  highlights={store.state.highlights}
                  quizAttempt={store.state.quizAttempts[activePassage.id]}
                  summaryDraft={store.state.summaries[activePassage.id]}
                  flashcards={store.state.flashcards}
                  readerSettings={store.state.readerSettings}
                  onBackToLibrary={() => setActiveView('library')}
                  onRecordTick={store.recordReadingTick}
                  onMarkFinished={(p, secs) => {
                    store.markPassageReadCompleted(p, secs);
                    notify('Reading completed! Progress saved.', 'success');
                  }}
                  isBookmarked={(store.state.bookmarkedPassageIds ?? []).includes(
                    activePassage.id
                  )}
                  isFavorite={(store.state.favoritePassageIds ?? []).includes(
                    activePassage.id
                  )}
                  onToggleBookmark={handleToggleBookmark}
                  onToggleFavorite={handleToggleFavorite}
                  onUpdateSettings={store.updateReaderSettings}
                  onAddHighlight={(payload) => {
                    store.addHighlight(payload);
                    notify('Highlight saved to notes.', 'success');
                  }}
                  onUpdateHighlightNote={store.updateHighlightNote}
                  onDeleteHighlight={store.deleteHighlight}
                  onSelectQuizAnswer={store.selectQuizAnswer}
                  onSubmitQuiz={(p) => {
                    store.submitQuiz(p);
                    notify('Quiz score saved! View full report in Quiz Results.', 'success');
                  }}
                  onResetQuiz={store.resetQuiz}
                  onSaveSummaryDraft={store.saveSummaryDraft}
                  onSaveVocabToDeck={(term) => {
                    store.saveVocabToDeck(term);
                    notify(`"${term.word}" added to flashcard deck.`, 'success');
                  }}
                />
              );
            })()}

            {activeView === 'vocabulary' && (
              <VocabularyView
                flashcards={store.state.flashcards}
                onSaveWord={(term) => {
                  store.saveVocabToDeck(term);
                  notify(`"${term.word}" saved to deck.`, 'success');
                }}
                onRemoveCard={store.removeFlashcard}
                onRateCard={store.reviewFlashcard}
              />
            )}

            {activeView === 'challenges' && (
              <ChallengesView
                totalPoints={store.metrics.totalPoints}
                streakDays={store.metrics.streakDays}
                learnerLevel={store.metrics.learnerLevel}
                dailyChallenges={store.metrics.dailyChallenges}
                achievementBadges={store.metrics.achievementBadges}
                claimedRewards={store.state.claimedRewards ?? {}}
                onClaimReward={(key, pts) => {
                  store.claimReward(key, pts);
                  notify(`Reward claimed! +${pts} XP added.`, 'success');
                }}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'quiz-results' && (
              <QuizResultsView
                passages={store.allPassages}
                quizAttempts={store.state.quizAttempts}
                initialPassageId={quizResultPassageId}
                onOpenPassage={handleOpenPassage}
                onRetakeQuiz={(id) => {
                  store.resetQuiz(id);
                  notify('Quiz reset — ready for a fresh attempt!', 'info');
                }}
              />
            )}

            {activeView === 'progress' && (
              <ProgressView
                state={store.state}
                passages={store.allPassages}
                milestones={store.metrics.milestones}
                metrics={store.metrics}
                onSetDailyGoal={store.setDailyGoalMinutes}
                onOpenQuizResults={(passageId) => {
                  setQuizResultPassageId(passageId);
                  setActiveView('quiz-results');
                }}
                onResetProgress={() => {
                  store.resetAllProgress();
                  notify('Study progress has been reset.', 'info');
                }}
              />
            )}

            {activeView === 'admin' && (
              <ProtectedRoute
                isAuthenticated={auth.isAuthenticated}
                title="Admin Dashboard Protected"
                description="Sign in to your Readora account to add, edit, delete, and manage reading passages, comprehension questions, and learning milestones."
                onLogin={() => openAuthModal('login', 'admin')}
                onSignUp={() => openAuthModal('signup', 'admin')}
              >
                <AdminDashboardView
                  passages={store.allPassages}
                  milestones={store.metrics.milestones}
                  onSavePassage={(p, isNew) => {
                    store.savePassageAdmin(p, isNew);
                    notify(isNew ? 'Passage created!' : 'Passage updated.', 'success');
                  }}
                  onDeletePassage={(id) => {
                    store.deletePassageAdmin(id);
                    notify('Passage deleted.', 'info');
                    if (activePassageId === id && store.allPassages.length > 1) {
                      const fallback = store.allPassages.find((p) => p.id !== id);
                      if (fallback) setActivePassageId(fallback.id);
                    }
                  }}
                  onSaveMilestone={(m) => {
                    store.saveMilestoneAdmin(m);
                    notify('Learning milestone saved.', 'success');
                  }}
                  onDeleteMilestone={(id) => {
                    store.deleteMilestoneAdmin(id);
                    notify('Milestone removed.', 'info');
                  }}
                />
              </ProtectedRoute>
            )}

            {activeView === 'profile' && (
              <ProfileView
                user={auth.user}
                metrics={store.metrics}
                onOpenAuth={(mode) => openAuthModal(mode)}
                onUpdateProfile={(patch) => {
                  const res = auth.updateProfile(patch);
                  if (res.ok) notify('Profile updated.', 'success');
                  return res;
                }}
                onChangePassword={auth.changePassword}
                onLogout={() => {
                  auth.logout();
                  notify('Logged out successfully.', 'info');
                  setActiveView('landing');
                }}
                onDeleteAccount={async (pw) => {
                  const res = await auth.deleteAccount(pw);
                  if (res.ok) {
                    notify('Account permanently deleted.', 'info');
                    setActiveView('landing');
                  }
                  return res;
                }}
              />
            )}
          </Suspense>
        </main>
      </div>

      <MobileBottomNav
        activeView={activeView}
        onNavigate={setActiveView}
        dueFlashcards={store.metrics.dueFlashcards}
        streakDays={store.metrics.streakDays}
      />

      <ImportPassageModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={(input) => {
          const created = store.importCustomPassage(input);
          notify('Custom passage imported!', 'success');
          handleOpenPassage(created.id);
        }}
      />

      {authModalElement}
    </div>
  );
}

export function App() {
  return (
    <ToastProvider>
      <ReadoraShell />
    </ToastProvider>
  );
}

export default App;
