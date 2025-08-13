import React, { useMemo, useState } from "react";
import { pollApi } from "../lib/api";
import { useSSEVote } from "../hooks/useSSEVote";

const CANDIDATES = ["찬성", "반대", "기권"] as const;

type Props = {
    meetingId: number;
    agendaId: number;
    memberId: number;
    isAdmin?: boolean;
    voteCount?: number; // 외부에서 투표 수 입력
};

export default function VotePanel({
                                      meetingId,
                                      agendaId,
                                      memberId,
                                      isAdmin,
                                      voteCount = 1, // 기본값 1표
                                  }: Props) {
    const { status, result, connected, canVote } = useSSEVote(agendaId);
    const [selection, setSelection] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const totals = useMemo(
        () => CANDIDATES.map((k) => ({ key: k, value: Number(result?.[k] ?? 0) })),
        [result]
    );

    const startPoll = async () => {
        await pollApi.start({ agendaId });
    };

    const endPoll = async () => {
        const quorumStr = prompt("정족수(없으면 그냥 Enter):");
        const attendStocksStr = prompt("출석 주식 수(없으면 그냥 Enter):");

        const payload = {
            agendaId,
            quorum: quorumStr ? Number(quorumStr) : undefined,
            attendStocks: attendStocksStr ? Number(attendStocksStr) : undefined,
        };

        await pollApi.end(payload);
    };

    const submitVote = async () => {
        if (!selection || !canVote) return;
        setLoading(true);
        try {
            const votes: Record<string, number> = { 찬성: 0, 반대: 0, 기권: 0 };
            votes[selection] = Math.max(1, Number(voteCount) || 1);

            await pollApi.vote({
                meetingId,
                agendaId,
                memberId,
                votes,
            });
            // 서버가 update 이벤트를 SSE로 전송 → 화면 자동 갱신
        } catch (e: any) {
            const msg = e?.response?.data?.error || "투표 중 오류가 발생했습니다.";
            alert(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8 }}>
            <div style={{ marginBottom: 8 }}>
                <strong>SSE 연결:</strong> {connected ? "연결됨" : "연결 대기"}
            </div>
            <div style={{ marginBottom: 8 }}>
                <strong>투표 상태:</strong>{" "}
                {status === "idle" ? "대기중" : status === "started" ? "진행중" : "종료"}
            </div>

            {isAdmin && (
                <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                    <button onClick={startPoll} disabled={status === "started"}>
                        투표 시작
                    </button>
                    <button onClick={endPoll} disabled={status !== "started"}>
                        투표 종료
                    </button>
                </div>
            )}

            <div style={{ marginBottom: 12 }}>
                <div style={{ marginBottom: 6 }}>집계</div>
                {totals.map((row) => (
                    <div
                        key={row.key}
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: 4,
                        }}
                    >
                        <span>{row.key}</span>
                        <span>{row.value}</span>
                    </div>
                ))}
            </div>

            <div>
                <div style={{ marginBottom: 6 }}>선택</div>
                <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                    {CANDIDATES.map((c) => (
                        <button
                            key={c}
                            onClick={() => setSelection(c)}
                            disabled={!canVote}
                            style={{
                                padding: "8px 12px",
                                borderRadius: 6,
                                border: selection === c ? "2px solid #333" : "1px solid #bbb",
                                background: selection === c ? "#eef" : "#fff",
                                cursor: canVote ? "pointer" : "not-allowed",
                            }}
                        >
                            {c}
                        </button>
                    ))}
                </div>

                <div style={{ marginBottom: 8, color: "#555" }}>
                    선택: {selection ?? "-"} / 투표 수: {voteCount}
                </div>

                <button onClick={submitVote} disabled={!canVote || !selection || loading}>
                    {loading ? "제출 중..." : "투표 제출"}
                </button>
            </div>
        </div>
    );
}
