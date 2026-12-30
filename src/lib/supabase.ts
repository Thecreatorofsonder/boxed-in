import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Defensive: the managed database may not have public env vars in every
// environment. When keys are absent, stats persistence is silently skipped
// and the game remains fully playable offline.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null;

export interface GameResultRow {
  puzzle_date: string;
  mode: string;
  outcome: string;
  turns_used: number;
  score: number;
  answer: string;
}

export async function saveResult(row: GameResultRow): Promise<void> {
  if (!supabase) return;
  try {
    const { error } = await supabase.from('game_results').insert(row);
    if (error) console.warn('Failed to save result:', error.message);
  } catch (e) {
    console.warn('Failed to save result:', e);
  }
}

export interface StatsRow {
  games_played: number;
  wins: number;
  best_score: number;
  current_streak: number;
}

export async function fetchStats(): Promise<StatsRow> {
  const empty: StatsRow = {
    games_played: 0,
    wins: 0,
    best_score: 0,
    current_streak: 0,
  };
  if (!supabase) return empty;
  try {
    const { data, error } = await supabase
      .from('game_results')
      .select('outcome, score')
      .order('created_at', { ascending: true });
    if (error || !data) return empty;
    let wins = 0;
    let best = 0;
    let streak = 0;
    let checking = true;
    for (const row of data) {
      if (row.outcome === 'won') {
        wins++;
        best = Math.max(best, row.score ?? 0);
        if (checking) streak++;
      } else {
        checking = false;
        streak = 0;
      }
    }
    return { games_played: data.length, wins, best_score: best, current_streak: streak };
  } catch {
    return empty;
  }
}
