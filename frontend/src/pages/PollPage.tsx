import React, { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import VotePanel from "../components/VotePanel"; // default export 기준

export default function PollPage() {
    const { agendaId: idStr } = useParams();
    const agendaId = Number(idStr);
    const params = new URLSearchParams(useLocation().search);
    const isAdmin = params.get("role") === "admin";

    // 입력으로 받을 값들 상태 관리
    const [meetingId, setMeetingId] = useState<number>(1);
    const [memberId, setMemberId] = useState<number>(2);
    const [voteCount, setVoteCount] = useState<number>(1);

    if (Number.isNaN(agendaId)) return <div>잘못된 안건 ID</div>;

    return (
        <div style={{ maxWidth: 560, margin: "24px auto" }}>
            <h2>실시간 투표</h2>

            {/* 입력 폼: memberId, 투표 수, (선택) meetingId */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "120px 1fr",
                    gap: 8,
                    border: "1px solid #eee",
                    padding: 12,
                    borderRadius: 8,
                    marginBottom: 16,
                }}
            >
                <label style={{ alignSelf: "center" }}>Meeting ID</label>
                <input
                    type="number"
                    min={1}
                    value={meetingId}
                    onChange={(e) => setMeetingId(Math.max(1, Number(e.target.value) || 1))}
                    style={{ padding: "6px 8px" }}
                />

                <label style={{ alignSelf: "center" }}>Member ID</label>
                <input
                    type="number"
                    min={1}
                    value={memberId}
                    onChange={(e) => setMemberId(Math.max(1, Number(e.target.value) || 1))}
                    style={{ padding: "6px 8px" }}
                />

                <label style={{ alignSelf: "center" }}>투표 수</label>
                <input
                    type="number"
                    min={1}
                    value={voteCount}
                    onChange={(e) => setVoteCount(Math.max(1, Number(e.target.value) || 1))}
                    style={{ padding: "6px 8px" }}
                />
            </div>

            {/* VotePanel에 입력값 전달 */}
            <VotePanel
                meetingId={meetingId}
                agendaId={agendaId}
                memberId={memberId}
                isAdmin={isAdmin}
                voteCount={voteCount} // 새로 추가한 prop
            />
        </div>
    );
}
