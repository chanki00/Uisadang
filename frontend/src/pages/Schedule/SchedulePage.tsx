import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../hooks/axiosInstance';
import '../../styles/Schedule.css';

type Status = 'ongoing' | 'upcoming' | 'ended';

interface Props { status: Status; }

interface Meeting {
  meetingId?: number; // ← API마다 다름을 대비
  id?: number;        // ← fallback
  companyName: string;
  title: string;
  datetime: string;
  location?: string;
  description?: string;
}

const titleMap: Record<Status, string> = {
  ongoing: '진행중인 주주총회',
  upcoming: '예정된 주주총회',
  ended: '끝난 주주총회',
};

const SchedulePage: React.FC<Props> = ({ status }) => {
  const nav = useNavigate();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [sortKey, setSortKey] = useState<'datetime' | 'companyName'>('datetime');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    axiosInstance
      .get(`/v1/meeting/status/${status}`, { withCredentials: true })
      .then((res) => { if (mounted) setMeetings(res.data ?? []); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [status]);

  const filtered = useMemo(() => {
    const key = q.trim().toLowerCase();
    let arr = [...meetings];
    if (key) {
      arr = arr.filter(
        (m) =>
          (m.companyName || '').toLowerCase().includes(key) ||
          (m.title || '').toLowerCase().includes(key),
      );
    }
    arr.sort((a, b) => {
      if (sortKey === 'companyName') {
        return (a.companyName || '').localeCompare(b.companyName || '');
      }
      const ta = new Date(a.datetime).getTime();
      const tb = new Date(b.datetime).getTime();
      return ta - tb;
    });
    return arr;
  }, [meetings, q, sortKey]);

  return (
    <div className="schedule-wrap">
      <div className="schedule-toolbar">
        <h2 className="schedule-title">{titleMap[status]}</h2>

        <div className="schedule-actions">
          <div className="search-group">
            <input
              className="search-input"
              placeholder="회사명 또는 주총명"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button className="search-btn" onClick={() => {/* 즉시검색이라 noop */}}>
              검색
            </button>

            <select
                className="sort-select"
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value as any)}
            >
              <option value="datetime">일시</option>
              <option value="companyName">회사명</option>
            </select>
          </div>

        </div>
      </div>

      {loading ? (
        <div className="schedule-loading">목록을 불러오는 중...</div>
      ) : filtered.length === 0 ? (
        <div className="schedule-empty">표시할 주주총회가 없습니다.</div>
      ) : (
        <div className="schedule-list">
          {filtered.map((m) => {
            const key = (m.meetingId ?? m.id)!; // 반드시 하나는 온다고 가정
            const mid = m.meetingId ?? m.id;    // ← 핵심 수정
            return (
              <button
                key={key}
                className="schedule-card"
                onClick={() => nav(`/schedule/detail/${mid}`)} // ← undefined 방지
              >
                <div className="card-left">
                  <div className="card-title">{m.title}</div>
                  <div className="card-sub">
                    {new Date(m.datetime).toLocaleString('ko-KR', {
                      year: 'numeric', month: 'long', day: 'numeric',
                      weekday: 'short', hour: 'numeric',
                    })}
                  </div>
                </div>
                <div className="card-right">
                  <div className="card-company">{m.companyName}</div>
                  <div className="card-location">{m.location || '온라인/미정'}</div>
                </div>
                <div className="card-caret">▾</div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SchedulePage;
