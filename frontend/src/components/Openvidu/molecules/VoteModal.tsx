// VoteModal.tsx
// - 초기 동기화 시 status 보정 강화(idle 오표시 방지)
// - 제출 시 서버 DTO에 맞게 memberId로 전송
// - 숫자 입력에 음수 방지(최소 0), NaN 방지
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { usePollSocket } from '../../../hooks/usePollSocket';
import axiosInstance from "../../../hooks/axiosInstance";

type VoteFormData = { 찬성: number; 반대: number; 기권: number };
type Props = {
    agendaId: number;
    totalShares: number;
    isUninomial: boolean;
    userId: number;
    onClose: () => void;
};
type PollState = 'idle' | 'started' | 'ended';

export default function VoteModal({
                                      agendaId,
                                      totalShares,
                                      isUninomial,
                                      userId,
                                      onClose,
                                  }: Props) {
    const [selected, setSelected] = useState<keyof VoteFormData | null>(null);
    const [manualVotes, setManualVotes] = useState<VoteFormData>({ 찬성: 0, 반대: 0, 기권: 0 });
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<Record<string, string>>({});
    const [status, setStatus] = useState<PollState>('idle');

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                // 상태 + 집계 동기화
                const { data } = await axiosInstance.get(`/v1/poll/state/${agendaId}`);
                if (!mounted) return;
                // 상태가 누락되거나 ended/idle로 오는데 집계가 존재하면 started로 보정
                const hasResult = data?.result && Object.keys(data.result).length > 0;
                const rawStatus = (data?.status as PollState) ?? 'idle';
                const fallbackStatus: PollState =
                    rawStatus === 'idle' && hasResult ? 'started' : rawStatus;
                setStatus(fallbackStatus);
                setResult((data?.result ?? {}) as Record<string, string>);
            } catch {
                try {
                    const { data } = await axiosInstance.get(`/v1/poll/${agendaId}`);
                    if (!mounted) return;
                    setResult(data);
                    if (data && Object.keys(data).length > 0) setStatus('started');
                } catch {}
            }
        })();
        return () => {
            mounted = false;
        };
    }, [agendaId]);

    usePollSocket(agendaId, {
        onUpdate: (r) => setResult(r),
        onStarted: () => {
            setStatus('started');
            setResult({ 찬성: '0', 반대: '0', 기권: '0' });
        },
        onEnded: () => setStatus('ended'),
    });

    const handleChange = (k: keyof VoteFormData, v: number) => {
        const safe = Number.isFinite(v) ? Math.max(0, v) : 0;
        const updated = { ...manualVotes, [k]: safe };
        const sum = updated.찬성 + updated.반대 + updated.기권;
        setError(sum > totalShares ? `총 투표 수가 보유 주식 수(${totalShares}주)를 초과할 수 없습니다.` : null);
        setManualVotes(updated);
    };

    const buildVoteData = (): VoteFormData =>
        !isUninomial
            ? {
                찬성: selected === '찬성' ? totalShares : 0,
                반대: selected === '반대' ? totalShares : 0,
                기권: selected === '기권' ? totalShares : 0,
            }
            : manualVotes;

    const validateBeforeSubmit = (): boolean => {
        if (!isUninomial) {
            if (!selected) {
                setError('항목을 선택해주세요.');
                return false;
            }
            return true;
        }
        const total = manualVotes.찬성 + manualVotes.반대 + manualVotes.기권;
        if (total !== totalShares) {
            setError(`총 투표 수는 보유 주식 수(${totalShares}주)와 같아야 합니다.`);
            return false;
        }
        return true;
    };

    const handleSubmit = async () => {
        setError(null);
        if (!validateBeforeSubmit()) return;
        const votes = buildVoteData();
        try {
            // 서버가 memberId를 기대하므로 키명 교체
            await axiosInstance.post('/v1/poll/vote', { memberId: userId, agendaId, votes });
            onClose();
        } catch (e: any) {
            if (e.response?.status === 409) setError('이미 해당 안건에 투표하셨습니다.');
            else if (e.code === 'ERR_NETWORK') setError('서버에 연결할 수 없습니다.');
            else setError('투표 제출 중 오류가 발생했습니다.');
        }
    };

    return (
        <div style={{ padding: 16 }}>
            <h3>제1호 안건 투표</h3>
            <div style={{ marginBottom: 8 }}>
                상태: <b>{status === 'started' ? '투표 진행중' : status === 'ended' ? '투표 종료' : '대기 중'}</b>
            </div>
            <div>보유 주식 수: <b>{totalShares}주</b></div>

            {!isUninomial ? (
                <div style={{ marginTop: 12 }}>
                    {(['찬성', '반대', '기권'] as (keyof VoteFormData)[]).map((opt) => (
                        <button
                            key={opt}
                            onClick={() => setSelected(opt)}
                            style={{ marginRight: 8, background: selected === opt ? '#e3f2fd' : '#fff' }}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            ) : (
                <div style={{ marginTop: 12 }}>
                    {(['찬성', '반대', '기권'] as (keyof VoteFormData)[]).map((k) => (
                        <div key={k} style={{ marginBottom: 8 }}>
                            <label style={{ width: 48, display: 'inline-block' }}>{k}</label>
                            <input
                                type="number"
                                min={0}
                                value={manualVotes[k]}
                                onChange={(e) => handleChange(k, Number(e.target.value))}
                                style={{ width: 120 }}
                            />
                            <span> 주</span>
                        </div>
                    ))}
                </div>
            )}

            {error && <div style={{ color: 'red', marginTop: 8 }}>{error}</div>}

            <div style={{ marginTop: 16 }}>
                <button onClick={onClose} style={{ marginRight: 8 }}>취소</button>
                <button onClick={handleSubmit}>투표 제출</button>
            </div>

            <hr style={{ marginTop: 24, marginBottom: 12 }} />
            <div>
                <h4>현재 집계</h4>
                <div>찬성: {result?.찬성 ?? 0}</div>
                <div>반대: {result?.반대 ?? 0}</div>
                <div>기권: {result?.기권 ?? 0}</div>
            </div>
        </div>
    );
}



// const handleSubmit = async () => {
//   setError(null);

//   // 통일 투표
//   if (!isUninomial) {
//     if (!selectedOption) {
//       setError("항목을 선택해주세요.");
//       return;
//     }

//     const vote: VoteFormData = {
//       찬성: selectedOption === "찬성" ? totalShares : 0,
//       반대: selectedOption === "반대" ? totalShares : 0,
//       기권: selectedOption === "기권" ? totalShares : 0,
//     };

//     try {
//       await axios.post("/api/votes", {
//         userId: 1,        // 실제 사용자 ID로 대체
//         agendaId: 3,      // 실제 안건 ID로 대체
//         ...vote
//       });

//       alert("투표가 정상적으로 제출되었습니다.");
//       onSubmit(vote);  // 상태 업데이트 및 모달 닫기 등
//     } catch (err: any) {
//       if (err.response?.status === 409) {
//         setError("이미 해당 안건에 투표하셨습니다.");
//       } else {
//         setError("투표 제출 중 오류가 발생했습니다.");
//       }
//     }

//   } else {
//     // 불통일 투표 유효성 검사
//     const total = manualVotes.찬성 + manualVotes.반대 + manualVotes.기권;

//     if (total > totalShares) {
//       setError(`총 투표 수가 보유 주식 수(${totalShares}주)를 초과할 수 없습니다.`);
//       return;
//     }

//     try {
//       await axios.post("/api/votes", {
//         userId: 1,
//         agendaId: 3,
//         ...manualVotes
//       });

//       alert("투표가 정상적으로 제출되었습니다.");
//       onSubmit(manualVotes);
//     } catch (err: any) {
//       if (err.response?.status === 409) {
//         setError("이미 해당 안건에 투표하셨습니다.");
//       } else {
//         setError("투표 제출 중 오류가 발생했습니다.");
//       }
//     }
//   }
// };