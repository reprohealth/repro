'use client';

import { useState } from 'react';

export type Status = { type: 'ok' | 'err' | 'info'; text: string } | null;

/** Tiny helper for JSON POST forms: tracks busy state and the server's message. */
export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  async function post(url: string, payload: unknown) {
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setStatus({ type: 'err', text: data.message || 'Something went wrong. Please try again.' });
        return null;
      }
      if (data.message) setStatus({ type: 'ok', text: data.message });
      return data;
    } catch {
      setStatus({ type: 'err', text: 'We could not reach the server. Check your connection and try again.' });
      return null;
    } finally {
      setBusy(false);
    }
  }

  return { busy, status, setStatus, post };
}
