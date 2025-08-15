import { useMemo, useState } from "react";
import { useMeetingSSE, VoteStatus } from "../../../hooks/useMeetingSSE";
// ✅ 관리자는 별도 대시보드에서 누르고, 여기선 테스트/확인용
import { startVote, endVote } from "../../../api/vote"; // 필요시 endVoteRedis로 교체

type Item = { id: number; title?: string; status?: VoteStatus };

export default function VoteStatusSSE() {
  const [meetingId, setMeetingId] = useState<number>(() => {
    const v = sessionStorage.getItem("meetingId");
    return v ? Number(v) : 0;
  });

  const [agendaId, setAgendaId] = useState<number>(() => {
    const v = sessionStorage.getItem("agendaId");
    return v ? Number(v) : 0;
  });

  const [agendas, setAgendas] = useState<Item[]>([]);
  const [logs, setLogs] = useState<string[]>([]);

  // 로그 헬퍼
  const log = (s: string) => setLogs((l) => [s, ...l].slice(0, 300));

  // 회의 단일 SSE 구독 (한 번만)
  useMeetingSSE(
    meetingId,
    setAgendas,
    useMemo(
      () => ({
        onEvent: (evt) => {
          if (typeof evt === "string") {
            log(`[raw] ${evt}`);
          } else {
            const t = (evt.type ?? (evt as any).event) as string | undefined;
            const ag = (evt as any)?.payload?.agendaId ?? (evt as any)?.agendaId;
            const st = (evt as any)?.payload?.status ?? (evt as any)?.status;
            log(`[evt] ${t ?? "unknown"} agenda=${ag ?? "-"} status=${st ?? "-"}`);
          }
        },
        // 기본 매핑으로 충분하면 생략 가능
        // mapStatus: (evt) => null,
        baseUrl: import.meta.env.VITE_BACKEND_BASE_URL as string,
        createIfMissing: true,
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [meetingId]
    )
  );

  const doStart = async () => {
    if (!agendaId) return alert("agendaId 입력");
    try {
      await startVote(agendaId);
      log(`[action] startVote(${agendaId}) OK`);
    } catch (e) {
      log(`[action] startVote(${agendaId}) FAIL: ${(e as Error).message}`);
    }
  };

  const doEnd = async () => {
    if (!agendaId) return alert("agendaId 입력");
    try {
      // ⚠️ 서버가 Redis에서 정족수/출석주식수를 읽어 처리한다면
      // endVote 대신 endVoteRedis(agendaId)를 사용하세요.
      // 여기서는 기존 래퍼 유지:
      await endVote(agendaId, 0, 0);
      log(`[action] endVote(${agendaId}) OK`);
    } catch (e) {
      log(`[action] endVote(${agendaId}) FAIL: ${(e as Error).message}`);
    }
  };

  return (
    <div style={{ padding: 16, maxWidth: 800 }}>
      <h2>회의 단일 SSE (투표 상태)</h2>

      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <label>
          Meeting ID:&nbsp;
          <input
            type="number"
            value={meetingId}
            onChange={(e) => {
              const v = Number(e.target.value);
              setMeetingId(v);
              sessionStorage.setItem("meetingId", String(v));
            }}
            style={{ width: 120 }}
          />
        </label>

        <label>
          Agenda ID:&nbsp;
          <input
            type="number"
            value={agendaId}
            onChange={(e) => {
              const v = Number(e.target.value);
              setAgendaId(v);
              sessionStorage.setItem("agendaId", String(v));
            }}
            style={{ width: 120 }}
          />
        </label>

        <button onClick={doStart}>투표 시작</button>
        <button onClick={doEnd}>투표 종료</button>
      </div>

      <hr style={{ margin: "16px 0" }} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div>
          <strong>안건 상태</strong>
          <ul style={{ marginTop: 8 }}>
            {agendas.map((a) => (
              <li key={a.id}>
                #{a.id} {a.title ?? ""} — <b>{a.status ?? "대기중"}</b>
              </li>
            ))}
          </ul>
          {agendas.length === 0 && <p>아직 수신한 안건 이벤트가 없습니다.</p>}
        </div>

        <div>
          <strong>이벤트 로그</strong>
          <pre
            style={{
              background: "#111",
              color: "#eee",
              padding: 12,
              maxHeight: 320,
              overflow: "auto",
              borderRadius: 8,
            }}
          >
            {logs.map((l, i) => `• ${l}`).join("\n")}
          </pre>
        </div>
      </div>
    </div>
  );
}
