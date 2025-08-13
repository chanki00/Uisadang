import { useEffect, useRef, useState } from 'react';

export function useEventSource(
  url: string | null,
  { onMessage }: { onMessage?: (event: MessageEvent) => void } = {}
) {
  const [connected, setConnected] = useState(false);
  const [lastEventId, setLastEventId] = useState<string | null>(null);
  const esRef = useRef<EventSource | null>(null);
  const retriesRef = useRef(0);

  useEffect(() => {
    if (!url) return;

    let cancelled = false;

    function connect() {
      if (cancelled) return;
      // If you need credentials/cookies for SSE, switch to EventSourcePolyfill with headers.
      const es = new EventSource(url as string, { withCredentials: true });
      esRef.current = es;

      es.onopen = () => {
        retriesRef.current = 0;
        setConnected(true);
      };

      es.onmessage = (evt) => {
        setLastEventId(evt.lastEventId || null);
        onMessage?.(evt);
      };

      es.onerror = () => {
        setConnected(false);
        es.close();
        // simple backoff
        const delay = Math.min(30000, 1000 * Math.pow(2, retriesRef.current++));
        setTimeout(connect, delay);
      };
    }

    connect();

    return () => {
      cancelled = true;
      esRef.current?.close();
      esRef.current = null;
    };
  }, [url]);

  return { connected, lastEventId };
}