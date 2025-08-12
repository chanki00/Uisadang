import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../hooks/axiosInstance';
import { Meeting } from '../../types/Meeting';

interface Props {
  onPick: (meetingId: number) => void;
}

const MeetingPickerInline: React.FC<Props> = ({ onPick }) => {
  const [ongoing, setOngoing] = useState<Meeting[]>([]);
  const [upcoming, setUpcoming] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<'auth' | 'net' | null>(null);
  const [q, setQ] = useState('');
  const nav = useNavigate();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [a, b] = await Promise.all([
          axiosInstance.get('/v1/meeting/status/ongoing', { withCredentials: true }),
          axiosInstance.get('/v1/meeting/status/upcoming', { withCredentials: true }),
        ]);
        if (!mounted) return;
        setOngoing(a.data || []);
        setUpcoming(b.data || []);
      } catch (e: any) {
        if (!mounted) return;
        setError(e?.response?.status === 401 ? 'auth' : 'net');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const list = useMemo(() => {
    const data = [...ongoing, ...upcoming];
    if (!q.trim()) return data;
    const key = q.trim().toLowerCase();
    return data.filter(m =>
      (m.title?.toLowerCase() ?? '').includes(key) ||
      (m.companyName?.toLowerCase() ?? '').includes(key)
    );
  }, [ongoing, upcoming, q]);

  if (loading) return <div className="picker-card">총회 목록을 불러오는 중...</div>;
  if (error === 'auth') {
    return (
      <div className="picker-card">
        <div className="picker-title">로그인이 필요합니다</div>
        <div className="picker-desc">총회 목록을 보려면 먼저 로그인하세요.</div>
        <div style={{ marginTop: 12 }}>
          <button className="picker-choose" onClick={() => nav('/login')}>로그인 하러가기</button>
        </div>
      </div>
    );
  }
  if (error === 'net') {
    return <div className="picker-card">목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</div>;
  }

  return (
    <div className="picker-card">
      <div className="picker-header">
        <div className="picker-title">총회 선택</div>
        <div className="picker-desc">문서를 제출할 총회를 먼저 선택하세요.</div>
      </div>

      <div className="picker-search">
        <input
          className="form-input"
          placeholder="회사명 또는 주총명 검색"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="picker-list">
        {list.length === 0 && <div className="picker-empty">검색 결과가 없습니다.</div>}
        {list.map((m) => {
          const key = (m as any).meetingId ?? (m as any).id; // ← key 경고 방지
          const meetingId = (m as any).meetingId ?? (m as any).id;
          return (
            <div key={key} className="picker-item">
              <div className="picker-info">
                <div className="picker-line1">{m.companyName} — {m.title}</div>
                <div className="picker-line2">{m.datetime} · {m.location || '온라인/미정'}</div>
              </div>
              <button className="picker-choose" onClick={() => onPick(Number(meetingId))}>선택</button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MeetingPickerInline;
