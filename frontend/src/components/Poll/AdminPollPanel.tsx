import React, { useEffect, useState } from 'react';
import { endPoll, fetchPollState, startPoll } from './api';
import { usePoll } from './PollContext';
import { usePollSSE } from './usePollSSE';

interface Props {
  agendaId: number;
}

export default function AdminPollPanel({ agendaId }: Props) {
  const { state, dispatch } = usePoll();
  const [quorum, setQuorum] = useState<number | ''>('');
  const [attendStocks, setAttendStocks] = useState<number | ''>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  usePollSSE(agendaId);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await fetchPollState(agendaId);
        dispatch({ type: 'hydrate', payload: data });
      } catch (e: any) {
        setError(e?.message || '상태 조회 실패');
      } finally {
        setLoading(false);
      }
    })();
  }, [agendaId]);

  async function onStart() {
    setError(null);
    try {
      await startPoll(agendaId);
      // server will broadcast start via SSE; optimistic UI:
      // dispatch({ type: 'start', payload: { agendaId } });
    } catch (e: any) {
      setError(e?.message || '시작 실패');
    }
  }

  async function onEnd() {
    setError(null);
    try {
      await endPoll(agendaId, quorum === '' ? undefined : Number(quorum), attendStocks === '' ? undefined : Number(attendStocks));
      // server will broadcast end via SSE
    } catch (e: any) {
      setError(e?.message || '종료 실패');
    }
  }

  return (
    <div className="card p-4 gap-3">
      <h3>투표 제어 (안건 #{agendaId})</h3>
      {loading && <p>불러오는 중…</p>}
      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <div>
        <strong>상태:</strong> {state.status}
      </div>
      <div>
        <strong>결과:</strong> <code>{JSON.stringify(state.result)}</code>
      </div>

      <div className="row" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button onClick={onStart} disabled={state.status === 'running'}>시작</button>
        <input
          type="number"
          placeholder="정족수(quorum)"
          value={quorum}
          onChange={(e) => setQuorum(e.target.value === '' ? '' : Number(e.target.value))}
          style={{ width: 160 }}
        />
        <input
          type="number"
          placeholder="참석주식수(attendStocks)"
          value={attendStocks}
          onChange={(e) => setAttendStocks(e.target.value === '' ? '' : Number(e.target.value))}
          style={{ width: 200 }}
        />
        <button onClick={onEnd} disabled={state.status !== 'running'}>종료</button>
      </div>
    </div>
  );
}