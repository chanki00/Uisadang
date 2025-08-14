import React, {useEffect, useMemo, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import axiosInstance from '../../hooks/axiosInstance';
import '../../styles/Schedule.css';

type Status = 'ongoing' | 'upcoming' | 'ended';

interface Props {
    status: Status;
}

interface Meeting {
    meetingId?: number;
    id?: number;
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

// 첫 글자 추출
const initialOf = (name?: string) => (name?.trim()?.[0] ?? '주').toUpperCase();

// 랜덤 색상 + 중간 밝기 팔레트 (아바타는 조금 더 어둡게)
const toneFromString = (s?: string) => {
    const str = (s ?? 'default') + 'seed';
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    const hue = hash % 360;                       // 전 범위 랜덤
    const saturation = 40 + (hash % 11);          // 40~50%
    return {hue, saturation};
};

// 카드 등 다른 곳에 쓸 기본 톤 (밝기 60~65 유지)
export const colorFromString = (s?: string) => {
    const {hue, saturation} = toneFromString(s);
    const lightness = 60 + (s ? (s.length % 6) : 0); // 60~65%
    return `hsl(${hue}deg ${saturation}% ${lightness}%)`;
};

// ✅ 아바타 전용: 살짝 더 어둡게 해서 흰색 글자와 잘 어울리게
export const avatarBgFromString = (s?: string) => {
    const {hue, saturation} = toneFromString(s);
    const lightness = 52; // ← 핵심: 60~65 대신 52%로 내려 콘트라스트 확보
    return `hsl(${hue}deg ${saturation}% ${lightness}%)`;
};


const SchedulePage: React.FC<Props> = ({status}) => {
    const nav = useNavigate();
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState('');
    const [sortKey, setSortKey] = useState<'datetime' | 'companyName'>('datetime');

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        axiosInstance
            .get(`/v1/meeting/status/${status}`, {withCredentials: true})
            .then((res) => {
                if (mounted) setMeetings(res.data ?? []);
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });
        return () => {
            mounted = false;
        };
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
            <div className="schedule-toolbar schedule-toolbar--stack">
                <h2 className="schedule-title">{titleMap[status]}</h2>

                <form
                    className="sb-bar"
                    onSubmit={(e) => e.preventDefault()}
                >
                    <input
                        className="sb-input"
                        type="text"
                        placeholder="회사명 또는 주총명 검색"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        aria-label="검색어"
                    />
                    <button className="sb-button" type="submit">검색</button>
                    <select
                        className="sb-select"
                        value={sortKey}
                        onChange={(e) => setSortKey(e.target.value as 'datetime' | 'companyName')}
                        aria-label="정렬 기준"
                    >
                        <option value="datetime">일시</option>
                        <option value="companyName">회사명</option>
                    </select>
                </form>
            </div>


            {loading ? (
                <div className="schedule-loading">목록을 불러오는 중...</div>
            ) : filtered.length === 0 ? (
                <div className="schedule-empty">표시할 주주총회가 없습니다.</div>
            ) : (
                <div className="schedule-list two-col">
                    {filtered.map((m) => {
                        const key = (m.meetingId ?? m.id)!;
                        const mid = m.meetingId ?? m.id;
                        const initial = initialOf(m.title || m.companyName);
                        const dateObj = new Date(m.datetime);

                        const dateText = dateObj.toLocaleDateString('ko-KR', {
                            year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
                        });
                        const timeText = dateObj.toLocaleTimeString('ko-KR', {
                            hour: 'numeric', minute: '2-digit'
                        });

                        return (
                            <div
                                key={key}
                                className="dial-card"
                                role="button"
                                tabIndex={0}
                                onClick={() => nav(`/schedule/detail/${mid}`)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') nav(`/schedule/detail/${mid}`);
                                }}
                            >
                                {/* 우상단 아바타 */}
                                <div
                                    className="dial-avatar"
                                    style={{backgroundColor: avatarBgFromString(m.title || m.companyName)}}
                                    aria-hidden
                                >
                                    {initial}
                                </div>


                                {/* 본문(세 줄) */}
                                <div className="dial-body">
                                    <div className="dial-title" title={m.title}>{m.title}</div>
                                    <div className="dial-sub" title={m.location || '온라인/미정'}>
                                        {m.location || '온라인/미정'}
                                    </div>
                                    <div className="dial-time">
                                        <span>{dateText}</span>
                                        <br/>
                                        <span>{timeText}</span>
                                    </div>
                                </div>

                                {/* 하단 CTA */}
                                <button
                                    className="dial-cta"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        nav(`/schedule/detail/${mid}`);
                                    }}
                                >
                                    상세보기
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default SchedulePage;
