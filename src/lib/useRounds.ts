import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { Round } from '../game/review';

export function useRounds() {
  const [session, setSession] = useState<Session | null>(null);
  const [history, setHistory] = useState<{ owner: string; rounds: Round[]; error: boolean } | null>(null);
  const [pending, setPending] = useState<Round[]>([]);
  const [revision, setRevision] = useState(0);
  const token = session?.access_token;
  const owner = session?.user.id;

  useEffect(() => {
    const subscription = supabase?.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => subscription?.data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!owner || !token) return;
    const controller = new AbortController();
    const headers = { Authorization: `Bearer ${token}` };
    const options = { headers, signal: controller.signal };
    async function sync() {
      try {
        for (const round of pending) {
          const response = await fetch('/api/rounds', {
            ...options, method: 'POST', body: JSON.stringify(round),
          });
          if (!response.ok) throw new Error('Save unavailable');
        }
        const response = await fetch('/api/rounds', options);
        if (!response.ok) throw new Error('History unavailable');
        const rounds: Round[] = await response.json();
        if (!controller.signal.aborted && owner) setHistory({ owner, rounds, error: false });
      } catch {
        if (!controller.signal.aborted && owner) setHistory(previous => ({
          owner, rounds: previous?.owner === owner ? previous.rounds : [], error: true,
        }));
      }
    }
    void sync();
    return () => controller.abort();
  }, [owner, token, pending, revision]);

  const record = useCallback((round: Round) => {
    setPending(previous => previous.some(item => item.id === round.id) ? previous : [...previous, round]);
  }, []);

  return {
    session, rounds: owner ? (history?.owner === owner ? history.rounds : []) : pending,
    loading: Boolean(owner && history?.owner !== owner),
    error: Boolean(owner && history?.owner === owner && history.error),
    record, retry: () => setRevision(value => value + 1),
    clearPending: () => setPending([]),
  };
}
