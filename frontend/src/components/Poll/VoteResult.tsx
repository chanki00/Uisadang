import React from 'react';
import { usePoll } from './PollContext';

export default function PollResult() {
  const { state } = usePoll();
  const total = Object.values(state.result || {}).reduce((acc: number, n: any) => acc + (typeof n === 'number' ? n : (n?.count ?? 0)), 0);

  return (
    <div className="card p-3">
      <h4>실시간 집계</h4>
      <ul>
        {Object.entries(state.result || {}).map(([k, v]) => (
          <li key={k}>
            <strong>{k}</strong>: {typeof v === 'number' ? v : v?.count ?? 0}
          </li>
        ))}
      </ul>
      <div style={{ marginTop: 8 }}>총 표수: {total}</div>
      {state.status === 'ended' && <div style={{ marginTop: 8, color: 'green' }}>투표가 종료되었습니다.</div>}
    </div>
  );
}