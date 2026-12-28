import { useState } from 'react';
import { AdminDashboardView } from './components/admin/AdminDashboardView';
import { AuthModal } from './components/auth/AuthModal';
import { ChallengesView } from './components/challenges/ChallengesView';
import { DashboardView } from './components/dashboard/DashboardView';
import { LandingPage } from './components/landing/LandingPage';
import { MobileBottomNav, MobileHeader } from './components/layout/MobileNav';
import { Sidebar } from './components/layout/Sidebar';
import { ImportPassageModal } from './components/library/ImportPassageModal';
import { LibraryView } from './components/library/LibraryView';
import { ProfileView } from './components/profile/ProfileView';
import { ProgressView } from './components/progress/ProgressView';
import { QuizResultsView } from './components/quiz/QuizResultsView';
import { ReaderView } from './components/reader/ReaderView';
import { VocabularyView } from './components/vocabulary/VocabularyView';
import { useAuth } from './hooks/useAuth';
import { useReadoraStore } from './hooks/useReadoraStore';
import { useTheme } from './hooks/useTheme';
import type { AppView, AuthMode } from './types';

export function App() {
  const auth = useAuth();
  const themeState = useTheme();
  const store = useReadoraStore(auth.user?.id);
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
        if (res.ok) handleAuthSuccessNavigation();
        return res;
      }}
      onSignUp={async (input) => {
        const res = await auth.signUp(input);
        if (res.ok) handleAuthSuccessNavigation();
        return res;
      }}
      onDemoLogin={async () => {
        const res = await auth.loginWithDemo();
        if (res.ok) handleAuthSuccessNavigation();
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
          onLogout={auth.logout}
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
              onToggleBookmark={store.toggleBookmark}
              onToggleFavorite={store.toggleFavorite}
              onOpenPassage={handleOpenPassage}
              onDeleteCustomPassage={(id) => {
                store.deleteCustomPassage(id);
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
                onMarkFinished={store.markPassageReadCompleted}
                isBookmarked={(store.state.bookmarkedPassageIds ?? []).includes(activePassage.id)}
                isFavorite={(store.state.favoritePassageIds ?? []).includes(activePassage.id)}
                onToggleBookmark={store.toggleBookmark}
                onToggleFavorite={store.toggleFavorite}
                onUpdateSettings={store.updateReaderSettings}
                onAddHighlight={store.addHighlight}
                onUpdateHighlightNote={store.updateHighlightNote}
                onDeleteHighlight={store.deleteHighlight}
                onSelectQuizAnswer={store.selectQuizAnswer}
                onSubmitQuiz={store.submitQuiz}
                onResetQuiz={store.resetQuiz}
                onSaveSummaryDraft={store.saveSummaryDraft}
                onSaveVocabToDeck={store.saveVocabToDeck}
              />
            );
          })()}

          {activeView === 'vocabulary' && (
            <VocabularyView
              flashcards={store.state.flashcards}
              onSaveWord={store.saveVocabToDeck}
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
              onClaimReward={store.claimReward}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'quiz-results' && (
            <QuizResultsView
              passages={store.allPassages}
              quizAttempts={store.state.quizAttempts}
              initialPassageId={quizResultPassageId}
              onOpenPassage={handleOpenPassage}
              onRetakeQuiz={(id) => store.resetQuiz(id)}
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
              onResetProgress={store.resetAllProgress}
            />
          )}

          {activeView === 'admin' && (
            <AdminDashboardView
              passages={store.allPassages}
              milestones={store.metrics.milestones}
              onSavePassage={store.savePassageAdmin}
              onDeletePassage={(id) => {
                store.deletePassageAdmin(id);
                if (activePassageId === id && store.allPassages.length > 1) {
                  const fallback = store.allPassages.find((p) => p.id !== id);
                  if (fallback) setActivePassageId(fallback.id);
                }
              }}
              onSaveMilestone={store.saveMilestoneAdmin}
              onDeleteMilestone={store.deleteMilestoneAdmin}
            />
          )}

          {activeView === 'profile' && (
            <ProfileView
              user={auth.user}
              metrics={store.metrics}
              onOpenAuth={(mode) => openAuthModal(mode)}
              onUpdateProfile={auth.updateProfile}
              onChangePassword={auth.changePassword}
              onLogout={() => {
                auth.logout();
                setActiveView('landing');
              }}
              onDeleteAccount={async (pw) => {
                const res = await auth.deleteAccount(pw);
                if (res.ok) setActiveView('landing');
                return res;
              }}
            />
          )}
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
          handleOpenPassage(created.id);
        }}
      />

      {authModalElement}
    </div>
  );
}

export default App;
