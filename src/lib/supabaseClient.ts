import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  Passage,
  PassageProgress,
  QuizAttemptRecord,
  UserProfile,
} from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      supabaseUrl.startsWith('http') &&
      supabaseAnonKey.length > 20
  );
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return cachedClient;
}

export async function syncProfileToCloud(
  profile: UserProfile,
  extra?: { bonusPoints?: number; dailyGoalMinutes?: number }
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from('profiles').upsert({
      id: profile.id,
      full_name: profile.fullName,
      email: profile.email,
      bio: profile.bio,
      preferred_level: profile.preferredLevel,
      avatar_color: profile.avatarColor,
      bonus_points: extra?.bonusPoints ?? 0,
      daily_goal_minutes: extra?.dailyGoalMinutes ?? 20,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Graceful offline / local fallback
  }
}

export async function syncPassageToCloud(
  passage: Passage,
  ownerId?: string | null
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from('passages').upsert({
      id: passage.id,
      owner_id: ownerId ?? null,
      title: passage.title,
      subtitle: passage.subtitle,
      author: passage.author,
      category: passage.category,
      difficulty: passage.difficulty,
      cefr: passage.cefr,
      estimated_minutes: passage.estimatedMinutes,
      paragraphs: passage.paragraphs,
      vocabulary: passage.vocabulary,
      questions: passage.questions,
      key_takeaways: passage.keyTakeaways,
      summary_rubric: passage.summaryRubric,
      model_summary: passage.modelSummary,
      is_custom: Boolean(passage.isCustom),
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Graceful offline / local fallback
  }
}

export async function syncProgressToCloud(
  userId: string,
  progress: PassageProgress
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from('passage_progress').upsert({
      user_id: userId,
      passage_id: progress.passageId,
      status: progress.status,
      time_spent_seconds: progress.timeSpentSeconds,
      reading_completed: progress.readingCompleted,
      wpm: progress.wpm ?? null,
      last_read_at: progress.lastReadAt,
    });
  } catch {
    // Graceful offline / local fallback
  }
}

export async function syncQuizAttemptToCloud(
  userId: string,
  attempt: QuizAttemptRecord
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from('quiz_attempts').upsert({
      user_id: userId,
      passage_id: attempt.passageId,
      answers: attempt.answers,
      submitted: attempt.submitted,
      score: attempt.score,
      total: attempt.total,
      completed_at: attempt.completedAt ?? null,
    });
  } catch {
    // Graceful offline / local fallback
  }
}

export async function syncSavedPassageToCloud(
  userId: string,
  passageId: string,
  flags: { isBookmarked: boolean; isFavorite: boolean }
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from('saved_passages').upsert({
      user_id: userId,
      passage_id: passageId,
      is_bookmarked: flags.isBookmarked,
      is_favorite: flags.isFavorite,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Graceful offline / local fallback
  }
}
