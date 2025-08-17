import { useEffect, useMemo, useState } from "react";
import { useQuorumSSEByMeeting, useQuorumSSEByAgenda } from "../hooks/useQuorumSSE";

export default function QuorumTestPage() {
    const [meetingId, setMeetingId] = useState<number>(12);
    const [agendaId, setAgendaId] = useState<number>(36);
    const [jujuNum, setJujuNum] = useState<number>(1_000);
    const [quorum, setQuorum] = useState<number>(10_000);

    const { status: meetingConn, state: meeting } = useQuorumSSEByMeeting(meetingId);
    const { status: agendaConn, state: agenda } = useQuorumSSEByAgenda(agendaId);

    const baseUrl = useMemo(
        () => (import.meta.env.VITE_BACKEND_BASE_URL ?? "").replace(/\/$/, ""),
        []
    );

    const fmt = (n?: number) => (typeof n === "number" ? n.toLocaleString() : "-");

    // 증가(기존과 동일)
    const incMeeting = async () => {
        try {
            const r = await fetch(`${baseUrl}/v1/quorum/increase/meeting`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ meetingId, jujuNum, quorum }),
            });
            if (!r.ok) throw new Error(await r.text());
            alert("회의 정족수 증가 요청 성공");
        } catch (e) {
            console.error(e);
            alert("회의 정족수 증가 실패");
        }
    };

    const incAgenda = async () => {
        try {
            const r = await fetch(`${baseUrl}/v1/quorum/increase/agenda`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ agendaId, jujuNum, quorum }),
            });
            if (!r.ok) throw new Error(await r.text());
            alert("안건 정족수 증가 요청 성공");
        } catch (e) {
            console.error(e);
            alert("안건 정족수 증가 실패");
        }
    };

    // 강제 초기화(총회 시작 시 1회 호출)
    const initMeeting = async () => {
        try {
            const r = await fetch(`${baseUrl}/v1/quorum/init/meeting/${meetingId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
            });
            if (!r.ok) throw new Error(await r.text());
            alert(`회의 초기화 완료 (meetingId=${meetingId})`);
            // 필요시 초기 스냅샷 강제 반영을 위해 state API를 1회 조회하여도 됩니다.
            // await fetch(`${baseUrl}/v1/quorum/state/meeting/${meetingId}`, { credentials: "include" });
        } catch (e) {
            console.error(e);
            alert("회의 초기화 실패");
        }
    };

    const initAgenda = async () => {
        try {
            const r = await fetch(`${baseUrl}/v1/quorum/init/agenda/${agendaId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
            });
            if (!r.ok) throw new Error(await r.text());
            alert(`안건 초기화 완료 (agendaId=${agendaId})`);
            // 필요 시:
            // await fetch(`${baseUrl}/v1/quorum/state/agenda/${agendaId}`, { credentials: "include" });
        } catch (e) {
            console.error(e);
            alert("안건 초기화 실패");
        }
    };

    // 입력값 NaN/음수 방지(선택)
    useEffect(() => {
        if (!Number.isFinite(meetingId) || meetingId <= 0) setMeetingId(1);
        if (!Number.isFinite(agendaId) || agendaId <= 0) setAgendaId(1);
    }, [meetingId, agendaId]);

    return (
        <div style={{ padding: 16 }}>
            <h2>Quorum Test Page</h2>

            <section style={{ marginTop: 12 }}>
                <h3>파라미터</h3>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                    <label>
                        meetingId:
                        <input
                            type="number"
                            value={meetingId}
                            onChange={(e) => {
                                const v = Number(e.target.value);
                                if (Number.isFinite(v) && v > 0) setMeetingId(v);
                            }}
                            style={{ marginLeft: 8, width: 120 }}
                        />
                    </label>
                    <label>
                        agendaId:
                        <input
                            type="number"
                            value={agendaId}
                            onChange={(e) => {
                                const v = Number(e.target.value);
                                if (Number.isFinite(v) && v > 0) setAgendaId(v);
                            }}
                            style={{ marginLeft: 8, width: 120 }}
                        />
                    </label>
                    <label>
                        jujuNum(+):
                        <input
                            type="number"
                            value={jujuNum}
                            onChange={(e) => setJujuNum(Number(e.target.value))}
                            style={{ marginLeft: 8, width: 140 }}
                        />
                    </label>
                    <label>
                        quorum 기준치:
                        <input
                            type="number"
                            value={quorum}
                            onChange={(e) => setQuorum(Number(e.target.value))}
                            style={{ marginLeft: 8, width: 140 }}
                        />
                    </label>
                </div>
            </section>

            <section style={{ marginTop: 16 }}>
                <h3>SSE 연결 상태</h3>
                <div>meeting quorum: {meetingConn}</div>
                <div>agenda quorum: {agendaConn}</div>
            </section>

            <section style={{ marginTop: 16 }}>
                <h3>회의 정족수</h3>
                <div>필요치(quorum): {fmt(meeting.quorum)}</div>
                <div>현재(current): {fmt(meeting.current)}</div>
                <div>진행률(ratio): {typeof meeting.ratio === "number" ? `${meeting.ratio}%` : "-"}</div>

                <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button onClick={incMeeting} type="button">
                        회의 정족수 증가(POST /v1/quorum/increase/meeting)
                    </button>
                    <button onClick={initMeeting} type="button">
                        회의 초기화(POST /v1/quorum/init/meeting/{meetingId})
                    </button>
                </div>
            </section>

            <section style={{ marginTop: 16 }}>
                <h3>안건 정족수 #{agendaId}</h3>
                <div>필요치(quorum): {fmt(agenda.quorum)}</div>
                <div>현재(current): {fmt(agenda.current)}</div>
                <div>진행률(ratio): {typeof agenda.ratio === "number" ? `${agenda.ratio}%` : "-"}</div>

                <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button onClick={incAgenda} type="button">
                        안건 정족수 증가(POST /v1/quorum/increase/agenda)
                    </button>
                    <button onClick={initAgenda} type="button">
                        안건 초기화(POST /v1/quorum/init/agenda/{agendaId})
                    </button>
                </div>
            </section>
        </div>
    );
}
