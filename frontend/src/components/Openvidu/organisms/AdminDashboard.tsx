// components/Openvidu/organisms/AdminDashboard.tsx
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  createLocalAudioTrack,
  createLocalVideoTrack,
  LocalAudioTrack,
  RemoteTrackPublication,
  RemoteAudioTrack,
  RoomEvent,
  Track
} from "livekit-client";

import { AdminDashboardProps } from "../../../types/openvidutype";
import VoteModal from "../molecules/VoteModal";
import VideoComponent from "../molecules/VideoComponent";
import AudioComponent from "../molecules/AudioComponent";
import VideoWrapper from "../atoms/VideoWrapper";
import AttendanceWidget from "../molecules/AttendanceWidget";
import RecordingList, { Recording } from "../molecules/RecordingList";
import AgendaCard from "../molecules/AgendaCard";
import "./AdminDashboard.css";

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

// 녹화 서버(프록시) 베이스 경로: 환경변수로 오버라이드 가능, 기본은 Nginx 프록시(/recordings)
const RECORDING_BASE =
  (import.meta.env.VITE_RECORDING_BASE_URL?.replace(/\/$/, "")) || "/recordings";

// ----- 타입 -----
type VoteStatus = "대기중" | "진행중" | "완료";
type VoteType = "보통결의" | "특별결의";

type AgendaUI = {
  id: number;
  title: string;
  description: string;
  voteType: VoteType;
  status: VoteStatus;
};

type VoteStatusMap = Record<number, VoteStatus>;

type SpeakingRequest = {
  speakingRequestId: number;
  meetingId: number;           // 서버 표기 그대로
  memberId: number;            // 주주/회원 PK
  memberName: string;          // 표시용 이름
  status: "대기" | "승인" | "거부" | "종료";
  requestedAt: string;
  approvedAt?: string | null;
  finishedAt?: string | null;
};

type RemoteItem = {
  trackPublication: RemoteTrackPublication;
  participantIdentity: string;
};

type Props = AdminDashboardProps & {
  roomId: number;
  remoteTracks: RemoteItem[]; // OpenviduRoom에서 넘겨주세요
};

function AdminDashboard({
  room,
  participantName,
  localTrack,
  setLocalTrack,
  speakingRequests,
  setSpeakingRequests,
  approvedSpeakers,
  setApprovedSpeakers,
  setRoom,
  agendaData,
  setAgendaData,
  isRecording,
  setIsRecording,
  roomId,
  remoteTracks,
}: Props) {
  const [activeTab, setActiveTab] =
    useState<"전체" | VoteStatus>("전체");
  const [isStreaming, setIsStreaming] = useState(false);
  const [localAudioTrack, setLocalAudioTrack] = useState<LocalAudioTrack>();
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [srList, setSrList] = useState<SpeakingRequest[]>([]);
  const getReqId = (r: SpeakingRequest) => r.speakingRequestId;

  // ─────────────────────────────
  // 1) 안건 목록(DB) + 투표상태(REDIS)
  // ─────────────────────────────
  const fetchAgendasAndStatus = useCallback(async () => {
    try {
      const { data } = await axios.get<
        Array<{ id: number; meetingId: number; title: string; description: string; type: VoteType }>
      >(`${BASE_URL}/v1/agenda/meeting/${roomId}`, {
        withCredentials: true,
        timeout: 15000,
      });

      const base: AgendaUI[] = (Array.isArray(data) ? data : []).map((a) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        voteType: a.type,
        status: "대기중",
      }));

      let map: VoteStatusMap | null = null;
      try {
        const try1 = await axios
          .get<VoteStatusMap>(`${BASE_URL}/v1/vote/status/meeting/${roomId}`, {
            withCredentials: true,
            timeout: 8000,
          })
          .catch(() => null);
        const try2 =
          try1 ??
          (await axios
            .get<VoteStatusMap>(`${BASE_URL}/v1/agenda/${roomId}/vote-status`, {
              withCredentials: true,
              timeout: 8000,
            })
            .catch(() => null));
        map = try2?.data ?? null;
      } catch {
        map = null;
      }

      const merged = base.map((ag) => ({
        ...ag,
        status: map?.[ag.id] ?? "대기중",
      }));

      setAgendaData(merged);
    } catch (e) {
      console.error("안건/투표상태 초기화 실패:", e);
    }
  }, [roomId, setAgendaData]);

  useEffect(() => {
    fetchAgendasAndStatus();
  }, [fetchAgendasAndStatus]);

  // ─────────────────────────────
  // 2) 발언 요청 API
  // ─────────────────────────────
  const displayNameOf = (r: SpeakingRequest) => r.memberName ?? `#${r.memberId}`;

  const fetchSpeakingRequests = useCallback(async () => {
    try {
      const { data } = await axios.get<SpeakingRequest[]>(
        `${BASE_URL}/v1/speaking-request/${roomId}`,
        { withCredentials: true, timeout: 15000 }
      );
      const list = Array.isArray(data) ? data : [];
      setSrList(list);
      return list;
    } catch (e) {
      console.error("발언 요청 목록 조회 실패:", e);
      setSrList([]);
      return [];
    }
  }, [roomId]);

  useEffect(() => {
    (async () => {
      const list = await fetchSpeakingRequests();
      const queue = list
        .filter(r => r.status === "대기")
        .map(displayNameOf);
      setSpeakingRequests(queue);
    })();
  }, [fetchSpeakingRequests, setSpeakingRequests]);

  // LiveKit 데이터 수신(참가자 요청)
  useEffect(() => {
    if (!room) return;

    const onData = async (payload: Uint8Array) => {
      try {
        const msg = JSON.parse(new TextDecoder().decode(payload));
        const msgRoomId = msg.roomId ?? msg.meetingId;
        if (msg.type === "speaking-request" && msgRoomId === roomId) {
          setSpeakingRequests(prev =>
            prev.includes(msg.participant) ? prev : [...prev, msg.participant]
          );
          await fetchSpeakingRequests();
        }

        if (msg.type === "queue-remove") {
          setSpeakingRequests(prev => prev.filter(n => n !== msg.participant));
          await fetchSpeakingRequests();
        }
      } catch (e) {
        console.error("📛 DataReceived 처리 실패:", e);
      }
    };

    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [room, roomId, setSpeakingRequests, fetchSpeakingRequests]);

  // ─────────────────────────────
  // 3) 발언 요청 상태 변경
  // ─────────────────────────────
  const patchStatus = useCallback(
    async (requestId: number, status: "승인" | "거부" | "종료") => {
      try {
        await axios.patch(
          `${BASE_URL}/v1/speaking-request/${requestId}/status`,
          { status },
          { withCredentials: true, timeout: 15000 }
        );
        await fetchSpeakingRequests();

        const req = srList.find((r) => r.speakingRequestId === requestId);
        const displayName = req?.memberName ?? `#${req?.memberId ?? ""}`;

        if (room && (status === "승인" || status === "종료")) {
          const payload =
            status === "승인"
              ? { type: "speech-approved", participant: displayName }
              : { type: "speech-ended", participant: displayName };
          await room.localParticipant.publishData(
            new TextEncoder().encode(JSON.stringify(payload)),
            { reliable: true }
          );
        }

        // 🔹 승인 → 로컬 업데이트 + 전체에 대기열 제거 통지
        if (status === "승인") {
          if (displayName) {
            setApprovedSpeakers(prev =>
              prev.includes(displayName) ? prev : [...prev, displayName]
            );
            setSpeakingRequests(prev => prev.filter(n => n !== displayName));
            if (room) {
              await room.localParticipant.publishData(
                new TextEncoder().encode(JSON.stringify({
                  type: "queue-remove",
                  participant: displayName
                })),
                { reliable: true } // ← broadcast
              );
            }
          }
        }

        // 🔹 거절 → 로컬 업데이트 + 전체에 대기열 제거 통지
        if (status === "거부") {
          if (displayName) {
            setSpeakingRequests(prev => prev.filter(n => n !== displayName));
            if (room) {
              await room.localParticipant.publishData(
                new TextEncoder().encode(JSON.stringify({
                  type: "queue-remove",
                  participant: displayName
                })),
                { reliable: true }
              );
            }
          }
        }

        // 🔹 종료 → 현재 발언자 목록에서 제거
        if (status === "종료") {
          if (displayName) {
            setApprovedSpeakers(prev => prev.filter(n => n !== displayName));
          }
        }
      } catch (e: any) {
        console.error("상태 변경 실패:", e);
        alert(e?.response?.data?.message ?? "상태 변경 중 오류가 발생했습니다.");
      }
    },
    [
      room,
      srList,
      setApprovedSpeakers,
      setSpeakingRequests,
      fetchSpeakingRequests,
    ]
  );

  // ─────────────────────────────
  // 4) 투표 시작/종료 (REDIS 업데이트 + 브로드캐스트)
  // ─────────────────────────────
  const updateVoteStatusRedis = async (agendaId: number, status: VoteStatus) => {
    try {
      await axios
        .patch(
          `${BASE_URL}/v1/vote/status/${agendaId}`,
          { status },
          { withCredentials: true, timeout: 8000 }
        )
        .catch(async () => {
          await axios.post(
            `${BASE_URL}/v1/vote/status`,
            { agendaId, status },
            { withCredentials: true, timeout: 8000 }
          );
        });
    } catch (e) {
      console.warn("vote-status 저장 실패(무시):", e);
    }
  };

  const startVote = async (agendaId: number) => {
    if (!room) return;
    await updateVoteStatusRedis(agendaId, "진행중");
    setAgendaData((prev: AgendaUI[]) =>
      prev.map((a) => (a.id === agendaId ? { ...a, status: "진행중" } : a))
    );
    const payload = { type: "vote-control", status: "시작", agendaId };
    await room.localParticipant.publishData(
      new TextEncoder().encode(JSON.stringify(payload)),
      { reliable: true }
    );
  };

  const endVote = async (agendaId: number) => {
    if (!room) return;
    await updateVoteStatusRedis(agendaId, "완료");
    setAgendaData((prev: AgendaUI[]) =>
      prev.map((a) => (a.id === agendaId ? { ...a, status: "완료" } : a))
    );
    const payload = { type: "vote-control", status: "완료", agendaId };
    await room.localParticipant.publishData(
      new TextEncoder().encode(JSON.stringify(payload)),
      { reliable: true }
    );
  };

  // ─────────────────────────────
  // 5) 스트리밍 제어
  // ─────────────────────────────
  const startStreaming = async () => {
    if (!room || localTrack) return;
    try {
      const cam = await createLocalVideoTrack();
      const mic = await createLocalAudioTrack();
      await room.localParticipant.publishTrack(cam);
      await room.localParticipant.publishTrack(mic);
      setLocalTrack(cam);
      setLocalAudioTrack(mic);
      setIsStreaming(true);

      ensureRecordingRunning();
    } catch (err) {
      console.error("🎥 스트리밍 시작 실패:", err);
    }
  };

  const stopStreaming = async () => {
    if (!room) return;
    try {
      if (localTrack) {
        room.localParticipant.unpublishTrack(localTrack);
        localTrack.stop();
      }
      if (localAudioTrack) {
        room.localParticipant.unpublishTrack(localAudioTrack);
        localAudioTrack.stop();
      }
      setLocalTrack(undefined);
      setLocalAudioTrack(undefined);
      setIsStreaming(false);

      stopRecordingIfAny();
    } catch (err) {
      console.error("🎥 스트리밍 종료 실패:", err);
    }
  };

  const ensureRecordingRunning = useCallback(async () => {
    if (!room?.name || isRecording) return;
    try {
      // 스트리밍 시작 직후 트랙 publish가 settle 되도록 아주 짧게 대기(선택)
      await new Promise((r) => setTimeout(r, 300));
      await axios.post(`${RECORDING_BASE}/start`, {
        roomName: room.name,
        meetingId: roomId,
      });
      setIsRecording(true);
      console.log("🎥 자동 녹화 시작");
    } catch (e) {
      console.error("자동 녹화 시작 실패:", e);
    }
  }, [room, roomId, isRecording, setIsRecording]);

  const stopRecordingIfAny = useCallback(async () => {
    if (!room?.name || !isRecording) return;
    try {
      await axios.post(`${RECORDING_BASE}/stop`, {
        roomName: room.name,
      });
      setIsRecording(false);
      console.log("🛑 자동 녹화 종료");
    } catch (e) {
      console.error("자동 녹화 종료 실패:", e);
    }
  }, [room, isRecording, setIsRecording]);



  // ─────────────────────────────
  // 6) 렌더
  // ─────────────────────────────
  const requestRows = speakingRequests.map((name) => {
    const m = srList.find(r => displayNameOf(r) === name && r.status === "대기");
    return { name, requestId: m?.speakingRequestId ?? null, status: m?.status ?? "대기" };
  });

  const approvedRows = approvedSpeakers.map((name) => {
    const m = srList.find(r => displayNameOf(r) === name && r.status === "승인");
    return {
      name,
      requestId: m?.speakingRequestId ?? null,
      status: m?.status ?? "승인",
    };
  });

  const filteredAgenda = (agendaData as AgendaUI[]).filter((a) => {
    if (activeTab === "전체") return true;
    return a.status === activeTab;
  });
  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h2>관리자 대시보드</h2>
        <button>총회 종료</button>
      </header>

      <section className="admin-summary-boxes">
        <div className="admin-summary-item">전체 참석자<br /><strong>247명</strong></div>
        <div className="admin-summary-item">인증 완료<br /><strong>198명</strong></div>
        <div className="admin-summary-item">발언 요청<br /><strong>{speakingRequests.length}건</strong></div>
      </section>

      <main className="admin-main">
        {/* {총회 안건 제어} */}
        <section className="admin-left">
          <div className="agenda-section">
            <div className="tabRow">
              <div className="tab-container">
                {["전체", "대기중", "진행중", "완료"].map((label) => (
                  <button
                    key={label}
                    className={`tab-btn ${activeTab === label ? "active" : ""}`}
                    onClick={() =>
                      setActiveTab(label as "전체" | VoteStatus)
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="agenda-list">
              {(filteredAgenda as AgendaUI[]).map((ag) => (
                <AgendaCard
                  key={ag.id}
                  id={ag.id}
                  title={ag.title}
                  description={ag.description}
                  status={ag.status}
                  voteType={ag.voteType}
                  // isActive={ag.id === activeVotingAgendaId}
                  quorumStatus={0}

                  mode="admin"
                  // resultRevealed={revealedIds.includes(ag.id)}
                  onStartVote={() => startVote(ag.id)}
                  onEndVote={() => endVote(ag.id)}
                  // onRevealResults={() => revealResults(ag.id)}
                  // onHideResults={() => hideResults(ag.id)}
                  // openResultModal={() => openVoteResult(ag)}
                />
              ))}
            </div>
          </div>

            <div className="admin-speaking">
              <h3>발언 요청 관리</h3>

              {/* ───────── 대기열 ───────── */}
              <div className="admin-subsection">
                <h4>대기열</h4>
                {requestRows.length === 0 ? (
                  <p>📭 요청 없음</p>
                ) : (
                  requestRows.map((row) => (
                    <div key={row.requestId ?? row.name} className="admin-request-row">
                      <div className="req-left">
                        <strong>{row.name}</strong>
                        <span style={{ marginLeft: 8, opacity: 0.7 }}>[{row.status}]</span>
                      </div>
                      <div className="req-actions">
                        {!row.requestId ? (
                          <button disabled>동기화 중…</button>
                        ) : (
                          <>
                            <button onClick={() => patchStatus(row.requestId!, "승인")}>승인</button>
                            <button onClick={() => patchStatus(row.requestId!, "거부")}>거절</button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <hr className="admin-divider" />

              {/* ───────── 현재 발언자 ───────── */}
              <div className="admin-subsection">
                <h4>현재 발언자</h4>
                {approvedRows.length === 0 ? (
                  <p>🙊 아무도 발언 중이 아닙니다.</p>
                ) : (
                  approvedRows.map((row) => (
                    <div key={`approved-${row.requestId ?? row.name}`} className="admin-request-row">
                      <div className="req-left">
                        <strong>🔊 {row.name}</strong>
                        <span style={{ marginLeft: 8, opacity: 0.7 }}>[{row.status}]</span>
                      </div>
                      <div className="req-actions">
                          <button onClick={() => patchStatus(row.requestId!, "종료")}>발언 종료</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          {/* (보조) 기존 이름 기반 큐 표시 */}
          {speakingRequests.length > 0 && (
            <div className="admin-section">
              <h4>대기열(이름기반)</h4>
              <ul className="admin-wait-list">
                {speakingRequests.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          )}

          {approvedSpeakers.length > 0 && (
            <div className="admin-section">
              <h4>현재 발언자</h4>
              <ul className="admin-approved-list">
                {approvedSpeakers.map((n, i) => (
                  <li key={i}>🔊 {n}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <aside className="admin-right">
          <div className="admin-section">
            <div className="streaming-header">
              <h3>스트리밍 제어</h3>
              <span className={`recording-pill ${isRecording ? "on" : "off"}`}>
                <span className="dot" />
                {isRecording ? "녹화중" : "녹화 대기"}
              </span>
            </div>
            {localTrack && (
              <div className="admin-video-preview">
                <VideoWrapper>
                  <VideoComponent track={localTrack} participantIdentity={participantName} local />
                </VideoWrapper>
              </div>
            )}
            {localAudioTrack && (
              <AudioComponent track={localAudioTrack} participantIdentity={participantName} local/>
            )}
            <div className="admin-stream-box">
              {isStreaming ? "🟢 실시간 스트리밍 ON" : "🔴 스트리밍 OFF"}
            </div>
            {isStreaming ? (
              <button className="admin-end-stream-btn" onClick={stopStreaming}>스트리밍 종료</button>
            ) : (
              <button className="admin-start-stream-btn" onClick={startStreaming}>스트리밍 시작</button>
            )}
          </div>
          <section className="admin-section">
            <AttendanceWidget meetingId={roomId} />
          </section>
        </aside>
      </main>
    </div>
  );
}

export default AdminDashboard;
