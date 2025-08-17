import { useEffect, useMemo, useState } from "react";
import { useUnifiedMeetingSSE } from "../hooks/useUnifiedMeetingSSE";

type Choice = "찬성" | "반대" | "기권";

export default function VoteTestPage() {
    const [meetingId, setMeetingId] = useState<number>(12);
    const [agendaId, setAgendaId] = useState<number>(36);
    const [memberId, setMemberId] = useState<number>(477);

    const { agendaData, connectionStatus } = useUnifiedMeetingSSE(meetingId);
    const agenda = agendaData[agendaId];

    const baseUrl = useMemo(
        () => (import.meta.env.VITE_BACKEND_BASE_URL ?? "").replace(/\/$/, ""),
        []
    );

    // 1) 페이지/agendaId 진입 시 1회 현재 상태를 REST로 초기화
    useEffect(() => {
        if (!agendaId) return;
        let aborted = false;

        const initByRest = async () => {
            try {
                const r = await fetch(`${baseUrl}/v1/poll/state/${agendaId}`, {
                    credentials: "include",
                });
                const j = await r.json();
                if (aborted) return;

                // 상태 문자열 매핑: idle→대기중, started→진행중, ended→완료
                const map = (s?: string) =>
                    s === "started" ? "진행중" : s === "ended" ? "완료" : "대기중";

                // 브라우저 전역 상태(useUnifiedMeetingSSE가 가진 state)에 직접 넣을 수 없으므로
                // 간단히 커스텀 이벤트를 발행해 훅이 동일 로직으로 처리하게 합니다.
                // useUnifiedMeetingSSE는 "message" 이벤트 형태를 동일하게 받도록 설계되었으므로 그대로 사용
                const bootstrapEvt = new MessageEvent("message", {
                    data: JSON.stringify({
                        type: "bootstrap",
                        agendaId,
                        status: j.status, // "idle" | "started" | "ended"
                        result: j.result, // { "찬성": "0", ... } 형태 가능
                        payload: {
                            agendaId,
                            status: j.status,
                            result: j.result,
                        },
                    }),
                });

                // EventSource가 아닌 로컬 디스패치: 훅이 window에 리스너를 달지는 않으므로
                // 아래처럼 전역 디스패처를 훅과 공유하는 게 가장 깔끔합니다.
                // (아래 2) 훅 수정에서 처리)
                window.dispatchEvent(bootstrapEvt as any);
            } catch (e) {
                console.error("초기 상태 조회 실패", e);
            }
        };

        initByRest();
        return () => {
            aborted = true;
        };
    }, [baseUrl, agendaId]);

    const fetchState = async () => {
        try {
            const r = await fetch(`${baseUrl}/v1/poll/state/${agendaId}`, {
                credentials: "include",
            });
            const j = await r.json();
            console.log("state:", j);
            alert(`상태: ${j.status}\n결과: ${JSON.stringify(j.result)}`);
        } catch (e) {
            console.error(e);
            alert("상태 조회 실패");
        }
    };

    const startPoll = async () => {
        try {
            const r = await fetch(`${baseUrl}/v1/poll/start/${agendaId}`, {
                method: "POST",
                credentials: "include",
            });
            if (!r.ok) throw new Error(await r.text());
            alert("투표 시작 성공");
        } catch (e) {
            console.error(e);
            alert("투표 시작 실패");
        }
    };

    const endPoll = async () => {
        try {
            const r = await fetch(`${baseUrl}/v1/poll/end/${agendaId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    quorum: 0,
                    attendStocks: 0,
                }),
            });
            if (!r.ok) throw new Error(await r.text());
            alert("투표 종료 성공");
        } catch (e) {
            console.error(e);
            alert("투표 종료 실패");
        }
    };

    const castVote = async (choice: Choice, amount = 1) => {
        try {
            const r = await fetch(`${baseUrl}/v1/poll/vote`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    agendaId,
                    meetingId,
                    memberId,
                    votes: { [choice]: amount },
                }),
            });
            const j = await r.json();
            if (!r.ok) throw new Error(j?.error || "투표 실패");
            console.log("vote resp:", j);
            alert(`투표 성공: ${choice} ${amount}`);
        } catch (e: any) {
            console.error(e);
            alert(e?.message || "투표 실패");
        }
    };

    useEffect(() => {
        // meetingId 변경 시 SSE 재연결은 훅 내부에서 처리됨
    }, [meetingId]);

    return (
        <div style={{ padding: 16 }}>
            <h2>투표 테스트 페이지</h2>

            <section style={{ marginTop: 12 }}>
                <h3>테스트 파라미터</h3>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <label>
                        meetingId:
                        <input
                            type="number"
                            value={meetingId}
                            onChange={(e) => setMeetingId(Number(e.target.value))}
                            style={{ marginLeft: 8, width: 120 }}
                        />
                    </label>
                    <label>
                        agendaId:
                        <input
                            type="number"
                            value={agendaId}
                            onChange={(e) => setAgendaId(Number(e.target.value))}
                            style={{ marginLeft: 8, width: 120 }}
                        />
                    </label>
                    <label>
                        memberId:
                        <input
                            type="number"
                            value={memberId}
                            onChange={(e) => setMemberId(Number(e.target.value))}
                            style={{ marginLeft: 8, width: 120 }}
                        />
                    </label>
                    <button onClick={fetchState} type="button">
                        현재 상태 조회(GET /state)
                    </button>
                </div>
            </section>

            <section style={{ marginTop: 16 }}>
                <h3>SSE 연결 상태</h3>
                <div>connection: {connectionStatus}</div>
            </section>

            <section style={{ marginTop: 16 }}>
                <h3>안건 #{agendaId} 상태/집계</h3>
                <div>status: {agenda?.status ?? "대기중"}</div>
                <pre>{JSON.stringify(agenda?.result ?? {}, null, 2)}</pre>
            </section>

            <section style={{ marginTop: 16 }}>
                <h3>관리자 액션</h3>
                <button onClick={startPoll} type="button">
                    투표 시작(POST /start/{agendaId})
                </button>
                <button onClick={endPoll} type="button" style={{ marginLeft: 8 }}>
                    투표 종료(POST /end/{agendaId})
                </button>
            </section>

            <section style={{ marginTop: 16 }}>
                <h3>투표 액션</h3>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button onClick={() => castVote("찬성", 1)} type="button">
                        찬성 +1
                    </button>
                    <button onClick={() => castVote("반대", 1)} type="button">
                        반대 +1
                    </button>
                    <button onClick={() => castVote("기권", 1)} type="button">
                        기권 +1
                    </button>
                </div>
            </section>
        </div>
    );
}
