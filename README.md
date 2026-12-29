# Readora

> A modern, responsive, production-ready **Reading Comprehension & Active Learning Studio** built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Vite 8**, and **Supabase** (with seamless offline `localStorage` fallback).

---

## Screenshots

| Landing Page & Hero | Student Dashboard |
| :---: | :---: |
| ![Readora Landing Page](./docs/screenshots/landing-preview.svg) | ![Readora Student Dashboard](./docs/screenshots/dashboard-preview.svg) |

| Categorized Reading Card Library | Interactive Studio Reader & MCQ Quiz |
| :---: | :---: |
| ![Readora Library](./docs/screenshots/library-preview.svg) | ![Readora Studio Reader](./docs/screenshots/reader-preview.svg) |

---

## Key Features

### Learning & Reading Experience
- **Landing Page & Branding**: Custom `Readora` SVG logo, sticky navigation bar, interactive hero preview, learning benefits, featured reading cards, and prominent **Get Started** onboarding flow.
- **8 Categorized Reading Topics** (+ Custom imports): **Science**, **Technology**, **History**, **Literature**, **Environment**, **Culture**, **Health**, and **General Knowledge** with themed cover cards and bespoke SVG illustrations.
- **3 Progressive Comprehension Levels**: **Beginner** (`A2–B1`), **Intermediate** (`B2`), and **Advanced** (`C1–C2`) with interactive mastery track cards across 10 curated passages.
- **Search & Discovery System**: Full-text multi-word search (titles, subtitles, paragraphs, vocabulary definitions & synonyms), suggested keyword chips, difficulty pills, reading time buckets (`≤ 4m`, `5–6m`, `7m+`), sorting, removable filter chips, and **Grid / List** layout toggle.
- **Detailed Studio Reader**:
  - 4 reading themes (`Paper`, `Light`, `Sepia`, `Dark`), 3 font families (`Editorial`, `Modern`, `Spaced`), text size, line spacing, column width, and paragraph **Focus Mode**.
  - Live reading timer, WPM calculator, slim scroll progress bar, drop-cap opening paragraph, Previous/Next navigation, and Web Speech read-aloud (`0.85x`, `1.0x`, `1.2x`).
  - Color-coded text highlighting (`Key Idea`, `Evidence`, `Concept`, `Question`) with margin notes and one-click `.md` export.
  - Inline highlighted vocabulary definitions with phonetic transcription, synonyms, and audio pronunciation.
- **4-Option Multiple-Choice Quizzes & Instant Validation**: Every single passage question offers 4 options (`A–D`) with instant correctness feedback, live progress bar, explanations, and **Show evidence in ¶X** jumps.
- **Dedicated Quiz Results Page**: Displays correct, incorrect, and skipped counts, animated percentage score ring, per-question answer breakdown, evidence quotes, and personalized improvement suggestions.
- **Interactive 3D Flip Flashcard System**: Vocabulary words, IPA phonetics, syllable count, normal & **slow (0.65x)** audio pronunciation, highlighted example sentences, synonyms, shuffle/navigation, keyboard shortcuts (`Space`, `A`, `S`, `1–4`), and SM-2 spaced repetition scheduling.
- **Bookmarks & Favourites**: Save interesting passages from cards or the reader toolbar, filter by `Bookmarked` / `Favourites`, and revisit them from the Student Dashboard.
- **Daily Reading Challenges, Streaks & Rewards**: Daily reading missions, XP levels (`Curious Reader` → `Readora Laureate`), consecutive day streaks, claimable **+100 XP Daily Sweep Bonus**, and 6 tiered achievement badges.
- **Progress Tracking & Visual Charts**: 7-day / 14-day reading activity chart, quiz performance bars, completed lessons by difficulty level, dynamic learning milestones, reading session log, and JSON backup export.

### Platform, Security & Architecture
- **User Authentication & Profile Management**: Sign-up, login, logout, 2-step password reset, instant Demo Account, salted PBKDF2 hashing via Web Crypto (`crypto.subtle`), profile editor, password change, and account deletion.
- **Admin Dashboard (Protected Route)**: Add, edit, delete, and categorize reading passages, 4-option comprehension questions, and learning milestones.
- **Supabase Database Integration**: Ready-to-use PostgreSQL schema with **Row Level Security (RLS)** in `supabase/schema.sql` plus safe automatic offline fallback to per-user scoped `localStorage`.
- **Dark Mode & Light Mode**: Global theme switcher respecting `prefers-color-scheme` with smooth transitions and cohesive color palettes.
- **Performance & Accessibility**: Route-level code splitting via `React.lazy` + `Suspense`, toast notifications (`aria-live`), accessible `ConfirmDialog` (`alertdialog`), mobile full navigation drawer, skip-to-content link, and clear `:focus-visible` outlines.

---

## Project Structure

```text
├── docs/screenshots/              # SVG interface previews
├── public/favicon.svg             # Brand favicon
├── supabase/schema.sql            # PostgreSQL schema & RLS policies
├── .env.example                   # Environment variable template
└── src/
    ├── __tests__/                 # 27 Vitest unit tests (6 suites)
    ├── components/
    │   ├── admin/                 # Protected Admin Dashboard
    │   ├── auth/                  # Sign-up, login, reset modal & strength meter
    │   ├── challenges/            # Daily missions, streaks, XP & badges
    │   ├── common/                # Logo, ThemeToggle, Toast, ConfirmDialog, ProtectedRoute
    │   ├── dashboard/             # Personalized Student Dashboard & skill bars
    │   ├── landing/               # Marketing & onboarding landing page
    │   ├── layout/                # Sidebar, MobileNav (with drawer), PageHeader
    │   ├── library/               # ReadingCard, LibraryView & ImportPassageModal
    │   ├── profile/               # Profile & account security editor
    │   ├── progress/              # Visual charts & milestone progress
    │   ├── quiz/                  # Dedicated Quiz Results & diagnostic page
    │   ├── reader/                # PassageCanvas, Illustration, Quiz, Summary, Notes, Vocab
    │   └── vocabulary/            # 3D flip FlashcardDeck & VocabularyView
    ├── data/passages.ts           # 10 curated passages across 8 categories & 3 levels
    ├── hooks/                     # useAuth, useReadoraStore, useTheme, useSpeechReader
    ├── lib/supabaseClient.ts      # Supabase client & cloud sync helpers
    ├── types/index.ts             # Shared TypeScript domain interfaces
    └── utils/                     # Crypto, auth, metrics, library, challenges, quiz, validation
```

---

## Installation & Local Setup

### Prerequisites
- **Node.js** `20+`
- **npm** `10+`

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/varshinin25bscit-ops/test-04.git
cd test-04

# 2. Install dependencies
npm install

# 3. Configure environment variables (optional for cloud sync)
cp .env.example .env

# 4. Start the development server
npm run dev
```

> **Windows PowerShell note:** If script execution policy blocks `npm.ps1`, run commands with `npm.cmd` (e.g., `npm.cmd run dev`, `npm.cmd run build`).

---

## Environment Configuration (Supabase Cloud Sync)

Readora works immediately out of the box using per-user scoped `localStorage`. To enable **Supabase PostgreSQL cloud sync**:

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run the contents of [`supabase/schema.sql`](./supabase/schema.sql).
3. Copy `.env.example` to `.env` and fill in your credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

4. Restart `npm run dev` — the sidebar storage badge will switch from `Local Browser Vault` to `Supabase Cloud Sync`.

---

## Scripts & Verification

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite local development server |
| `npm run typecheck` | Run strict TypeScript check (`tsc -b --noEmit`) |
| `npm test` | Run all 6 Vitest unit test suites (27 tests) |
| `npm run build` | Typecheck and create optimized code-split production build |
| `npm run preview` | Preview the production build locally |

### Demo Account
Click **Try Instant Demo Account** in the login modal to explore immediately with pre-filled credentials (`scholar@readora.app` / `Readora2026!`).

---

## License

Built for learning and educational use.
Edit the existing README.md file of my Readora project by adding professionally formatted Technical Workflow and Technical Stack sections, including step-by-step project workflow, frontend, backend, database, authentication, API integration, reading comprehension, quizzes, vocabulary management, testing, deployment, and GitHub technologies, using clear headings, bullet points, tables, and a Mermaid workflow diagram without modifying or deleting existing README content.
