// src/components/dev/VoteSseTester.tsx
import { useState } from 'react';
import { useAgendaSSE } from '../../../hooks/useSSEAgenda';
import { startVote, endVote } from '../../../api/vote';

export default function VoteSseTester() {
  const [agendaId, setAgendaId] = useState<number>(() => {
    const v = sessionStorage.getItem('agendaId');
    return v ? Number(v) : 1;
  });

  const { status, logs } = useAgendaSSE(agendaId);

  return (
    <div style={{ padding: 16, maxWidth: 640 }}>
      <h2>SSE 투표 상태 테스트</h2>

      <label>
        Agenda ID:&nbsp;
        <input
          type="number"
          value={agendaId}
          onChange={(e) => {
            const v = Number(e.target.value);
            setAgendaId(v);
            sessionStorage.setItem('agendaId', String(v));
          }}
          style={{ width: 100 }}
        />
      </label>

      <div style={{ marginTop: 12 }}>
        <button onClick={() => startVote(agendaId)} style={{ marginRight: 8 }}>
          투표 시작
        </button>
        <button onClick={() => endVote(agendaId,100,500)}>
          투표 종료
        </button>
      </div>

      <div style={{ marginTop: 16 }}>
        <strong>현재 상태:</strong> {status}
      </div>

      <div style={{ marginTop: 16 }}>
        <strong>이벤트 로그</strong>
        <pre style={{ background: '#111', color: '#eee', padding: 12, maxHeight: 240, overflow: 'auto' }}>
{logs.map((l, i) => `• ${l}`).join('\n')}
        </pre>
      </div>
    </div>
  );
}
