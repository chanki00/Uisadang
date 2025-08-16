// src/hooks/useAgendaSSE.ts
import { useEffect, useState, useRef } from 'react';

type RealtimeEvent =
  | { type: 'vote_opened'; v: number; payload: { agendaId: number; status: '진행중' } }
  | { type: 'vote_closed'; v: number; payload: { agendaId: number; status: '완료' } }
  | { type: 'connected'; v?: number; payload?: any }
  | { type: string; v?: number; payload?: any };

export function useAgendaSSE(agendaId: number) {
  const [status, setStatus] = useState<'대기중' | '진행중' | '완료'>('대기중');
  const [logs, setLogs] = useState<string[]>([]);
  const versionRef = useRef<number>(0);

  useEffect(() => {
    if (!agendaId) return;

    const base = import.meta.env.VITE_BACKEND_BASE_URL?.replace(/\/$/, '') ?? '';
    const es = new EventSource(`${base}/v1/stream/${agendaId}`, { withCredentials: true });

    es.addEventListener('connected', () => {
      setLogs(l => [`[SSE] connected`, ...l]);
    });

    es.onmessage = (e) => {
      try {
        const evt = JSON.parse(e.data) as RealtimeEvent;
        // 버전 중복/역순 필터 (백엔드가 v 제공한다고 가정)
        if (typeof evt.v === 'number' && evt.v <= versionRef.current) return;
        if (typeof evt.v === 'number') versionRef.current = evt.v;

        if (evt.type === 'vote_opened') {
          setStatus('진행중');
          setLogs(l => [`[event] vote_opened → 진행중`, ...l]);
        } else if (evt.type === 'vote_closed') {
          setStatus('완료');
          setLogs(l => [`[event] vote_closed → 완료`, ...l]);
        } else {
          setLogs(l => [`[event] ${evt.type}`, ...l]);
        }
      } catch {
        // e.data가 JSON이 아니면 로그만
        setLogs(l => [`[raw] ${e.data}`, ...l]);
      }
    };

    es.onerror = () => {
      setLogs(l => [`[SSE] error (auto-reconnect by browser)`, ...l]);
    };

    return () => es.close();
  }, [agendaId]);

  return { status, logs };
}
