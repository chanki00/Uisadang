import React, { useEffect, useMemo, useState } from 'react';
import { submitVote, fetchPollState } from './api';
import { usePoll } from './PollContext';
import type { VoteChoice } from './types';
import { usePollSSE } from './usePollSSE';

interface Props {
  agendaId: number;
  meetingId: number;
  memberId: number;
  open: boolean;
  onClose: () => void;
}

export default function VoteModal({ agendaId, meetingId, memberId, open, onClose }: Props) {
  const { state, dispatch } = usePoll();
  const [choice, setChoice] = useState<VoteChoice | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  usePollSSE(agendaId);

  useEffect(() => {
    if (!open) return;
    (async () => {
      try {
        const data = await fetchPollState(agendaId);
        dispatch({ type: 'hydrate', payload: data });
      } catch (e: any) {
        setError(e?.message || '상태 조회 실패');
      }
    })();
  }, [open, agendaId]);

  async function onSubmit() {
    if (!choice) return setError('선택을 해주세요.');
    setError(null);
    setSubmitting(true);
    const body = {
      agendaId,
      meetingId,
      memberId,
      votes: { main: choice },
    } as const;

    const key = `voted:${agendaId}:${memberId}`;
    if (localStorage.getItem(key)) {
      setSubmitting(false);
      setError('이미 투표했습니다.');
      return;
    }

    try {
      const res = await submitVote(body);
      localStorage.setItem(key, '1');
      // Server will broadcast updated tally; optimistic update (optional):
      // dispatch({ type: 'update', payload: { result: res.result } });
      onClose();
    } catch (e: any) {
      const msg = e?.message || '';
      if (msg.includes('이미 투표')) setError('이미 투표했습니다.');
      else setError('투표에 실패했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setSubmitting(false);
    }
  }

  const disabled = state.status !== 'running';

  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-box" style={{ minWidth: 360 }}>
        <h3>투표하기</h3>
        <p>안건 #{agendaId}</p>
        {state.status === 'idle' && <p>아직 투표가 시작되지 않았습니다.</p>}
        {state.status === 'ended' && <p>이 안건은 종료되었습니다.</p>}

        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          {(['찬성', '반대', '기권'] as VoteChoice[]).map((v) => (
            <button key={v} onClick={() => setChoice(v)} aria-pressed={choice === v} disabled={disabled}>
              {v}
            </button>
          ))}
        </div>

        {error && <p style={{ color: 'crimson' }}>{error}</p>}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
          <button onClick={onClose}>닫기</button>
          <button onClick={onSubmit} disabled={disabled || submitting}>제출</button>
        </div>
      </div>
    </div>
  );
}