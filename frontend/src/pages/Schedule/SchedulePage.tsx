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
    const hue = hash % 360;
    const saturation = 40 + (hash % 11); // 40~50%
    return {hue, saturation};
};

export const colorFromString = (s?: string) => {
    const {hue, saturation} = toneFromString(s);
    const lightness = 60 + (s ? (s.length % 6) : 0); // 60~65%
    return `hsl(${hue}deg ${saturation}% ${lightness}%)`;
};

// ✅ 아바타 전용
export const avatarBgFromString = (s?: string) => {
    const {hue, saturation} = toneFromString(s);
    const lightness = 52;
    return `hsl(${hue}deg ${saturation}% ${lightness}%)`;
};

const ITEMS_PER_PAGE = 10; // ← 2열 × 5행

const SchedulePage: React.FC<Props> = ({status}) => {
    const nav = useNavigate();
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState('');
    const [sortKey, setSortKey] = useState<'datetime' | 'companyName'>('datetime');

    // 페이지네이션 상태
    const [currentPage, setCurrentPage] = useState(1);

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

    // 필터/정렬/상태가 바뀌면 1페이지로 리셋
    useEffect(() => {
        setCurrentPage(1);
    }, [q, sortKey, status, meetings.length]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    const pageItems = filtered.slice(startIdx, startIdx + ITEMS_PER_PAGE);

    const handlePrev = () => setCurrentPage((p) => Math.max(1, p - 1));
    const handleNext = () => setCurrentPage((p) => Math.min(totalPages, p + 1));
    const handleGoto = (n: number) => setCurrentPage(n);

    return (
        <div className="schedule-wrap">
            <div className="schedule-toolbar schedule-toolbar--stack">
                <h2 className="schedule-title">{titleMap[status]}</h2>

                <form className="sb-bar" onSubmit={(e) => e.preventDefault()}>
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
            ) : pageItems.length === 0 ? (
                <div className="schedule-empty">표시할 주주총회가 없습니다.</div>
            ) : (
                <>
                    <div className="schedule-list two-col">
                        {pageItems.map((m) => {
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
                                    <div
                                        className="dial-avatar"
                                        style={{backgroundColor: avatarBgFromString(m.title || m.companyName)}}
                                        aria-hidden
                                    >
                                        {initial}
                                    </div>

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

                    {/* 페이지네이션 바 */}
                    <nav className="pagenav" aria-label="목록 페이지네이션">
                        <div className="pagenav__meta">
                            총 {filtered.length}건 · {startIdx + 1}–{Math.min(startIdx + ITEMS_PER_PAGE, filtered.length)}
                        </div>

                        <div className="pagenav__controls">
                            <button
                                type="button"
                                className="page-btn"
                                onClick={handlePrev}
                                disabled={currentPage === 1}
                                aria-label="이전 페이지"
                            >
                                ‹
                            </button>

                            {/* 페이지 번호(최대 7개 윈도우 표시) */}
                            {Array.from({length: totalPages}, (_, i) => i + 1)
                                .filter(n => {
                                    // 페이지 수가 많을 때 가운데 중심으로 7개 정도만 노출
                                    if (totalPages <= 7) return true;
                                    const min = Math.max(1, currentPage - 3);
                                    const max = Math.min(totalPages, currentPage + 3);
                                    return n >= min && n <= max;
                                })
                                .map(n => (
                                    <button
                                        key={n}
                                        type="button"
                                        className="page-btn"
                                        onClick={() => handleGoto(n)}
                                        aria-current={n === currentPage ? 'page' : undefined}
                                    >
                                        {n}
                                    </button>
                                ))
                            }

                            <button
                                type="button"
                                className="page-btn"
                                onClick={handleNext}
                                disabled={currentPage === totalPages}
                                aria-label="다음 페이지"
                            >
                                ›
                            </button>
                        </div>
                    </nav>
                </>
            )}
        </div>
    );
};

export default SchedulePage;
