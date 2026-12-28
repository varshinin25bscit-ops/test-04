# Readora

**Readora** is a modern, responsive reading comprehension and active learning studio built with **React**, **TypeScript**, **Tailwind CSS**, and **Vite**.

## Features

- **Landing Experience**: Branded navigation bar, interactive hero preview, learning benefits overview, featured reading cards, and prominent Get Started entry flow.
- **User Authentication & Profile Management**:
  - Sign-up, login, logout, persistent or session-scoped sign-in, and an instant Demo Account option.
  - Salted PBKDF2 password hashing via Web Crypto API (`crypto.subtle`) with live password strength evaluation.
  - Two-step password reset flow with time-limited 6-digit verification codes.
  - Profile management view for updating display name, reading bio, preferred level, avatar theme, changing password, or deleting an account.
  - Per-user scoped reading progress, highlights, and flashcards stored in `localStorage`.
- **Today Dashboard**: Daily reading goal progress ring, streak tracking, comprehension accuracy by cognitive skill, and personalized reading recommendations.
- **Curated Library & Custom Text Importer**: Eight reading categories (**Science**, **Technology**, **History**, **Literature**, **Environment**, **Culture**, **Health**, and **General Knowledge**) with themed card layouts, difficulty meters, reading time filters, grid/list views, and a custom text importer with readability analysis.
- **Interactive Studio Reader**:
  - Customizable reading themes (`Paper`, `Light`, `Sepia`, `Dark`), fonts (`Editorial`, `Modern`, `Spaced`), text sizing, line spacing, column widths, and paragraph **Focus Mode**.
  - Live reading timer, WPM calculation, browser Speech Synthesis read-aloud, color-coded text highlights with margin notes and `.md` export, and clickable inline vocabulary lookups.
- **Comprehension & Summary Lab**: Multi-format assessments (Multiple Choice & Claim Verification) with **Show Evidence** paragraph jumping, plus Feynman active recall summary checking.
- **Spaced Repetition Vocabulary Deck & Progress Analytics**: Adaptive flashcard intervals (`Again`, `Hard`, `Good`, `Easy`), 7-day activity chart, skill mastery breakdown, milestones, and JSON backup export.

## Project Structure

```text
src/
├── components/
│   ├── auth/            # Sign-up, login, password reset modal & strength meter
│   ├── common/          # ReadoraLogo, UserAvatar, Badge, and EmptyState
│   ├── dashboard/       # Today overview and skill mastery bars
│   ├── landing/         # Responsive marketing & onboarding landing page
│   ├── layout/          # Responsive Sidebar, MobileNav, and PageHeader
│   ├── library/         # Passage explorer and Custom Text Importer modal
│   ├── profile/         # Learner profile editor, password update, and account removal
│   ├── progress/        # Analytics charts, milestones, and study settings
│   ├── reader/          # Interactive canvas, toolbar, vocab card, quiz, summary, and notes
│   └── vocabulary/      # Flashcard deck and SRS practice view
├── data/                # Curated passages, vocabulary, questions, and starter deck
├── hooks/               # Auth hook, scoped localStorage, store, and speech synthesis hooks
├── types/               # Domain & auth TypeScript interfaces
└── utils/               # Crypto helpers, auth service, readability metrics, SRS scheduler, and export
```

## Development

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm test
```
