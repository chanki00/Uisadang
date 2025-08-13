import { useEffect } from 'react';
import { useEventSource } from './useEventSource';
import { usePoll, applyIncomingEvent } from './PollContext';
import type { PollEventPayload } from './types';
import { BASE_URL } from './api';

export function usePollSSE(agendaId: number | null | undefined) {
  const { dispatch } = usePoll();
  const url = agendaId ? `${BASE_URL}/v1/poll/stream/${agendaId}` : null; // << adjust to your real SSE mapping

  const { connected } = useEventSource(url, {
    onMessage: (evt) => {
      try {
        const payload = JSON.parse(evt.data) as PollEventPayload;
        applyIncomingEvent(dispatch, payload);
      } catch (err) {
        console.warn('Bad SSE payload', err);
      }
    },
  });

  useEffect(() => {
    // no-op, but you could expose `connected` to UI
  }, [connected]);
}
