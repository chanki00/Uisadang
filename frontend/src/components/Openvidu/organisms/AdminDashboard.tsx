import {useState, useEffect, useCallback} from "react";
import axios from "axios";
import {
    createLocalAudioTrack,
    createLocalVideoTrack,
    LocalAudioTrack,
    RemoteTrackPublication,
    RoomEvent,
    ConnectionState,
} from "livekit-client";
import { MeetingMeta } from "../../../api/meeting";
import axiosInstance from "../../../hooks/axiosInstance";
import { useUnifiedMeetingSSE } from "../../../hooks/useUnifiedMeetingSSE";
import { startVote as apiStartVote, endVote as apiEndVote } from "../../../api/vote"; // ✅ vote.ts 래퍼 사용
import { AdminDashboardProps } from "../../../types/openvidutype";
import VideoComponent from "../molecules/VideoComponent";
import AudioComponent from "../molecules/AudioComponent";
import VideoWrapper from "../atoms/VideoWrapper";
import AttendanceWidget from "../molecules/AttendanceWidget";
import RecordingList, { Recording } from "../molecules/RecordingList";
import VoteResult from "../molecules/VoteResult";
import AgendaCard from "../molecules/AgendaCard";
import "./AdminDashboard.css";

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;
const RECORDING_BASE =
    import.meta.env.VITE_RECORDING_BASE_URL?.replace(/\/$/, "") || "/recordings";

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
    meetingId: number;
    memberId: number;
    memberName: string;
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
  remoteTracks: RemoteItem[];
  meetingMeta: MeetingMeta | null;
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
  meetingMeta
}: Props) {
  const [activeTab, setActiveTab] = useState<"전체" | VoteStatus>("전체");
  const [isStreaming, setIsStreaming] = useState(false);
  const [localAudioTrack, setLocalAudioTrack] = useState<LocalAudioTrack>();
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [srList, setSrList] = useState<SpeakingRequest[]>([]);
  const getReqId = (r: SpeakingRequest) => r.speakingRequestId;
  const [isVoteResultOpen, setVoteResultOpen] = useState(false);
  const [resultTarget, setResultTarget] = useState<AgendaUI | null>(null);
  const [resultData, setResultData] = useState<{ 찬성: number; 반대: number; 기권: number } | null>(null);
  // ✅ 실시간 스냅샷 구독 (meetingMeta.id 준비되면 자동 연결)
  const { agendaData: liveData, connectionStatus } =
    useUnifiedMeetingSSE(meetingMeta?.id ?? 0);
  // ✅ 공용 헬퍼
  const liveSnap = (id: number) => liveData[id];
  const toNum = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };
  const liveResult = (id: number) => (liveSnap(id)?.result ?? {}) as Record<string, unknown>;
  const liveSummary = (id: number) => {
    const r = liveResult(id);
    const agree    = toNum(r["찬성"] ?? r["agree"]);
    const disagree = toNum(r["반대"] ?? r["disagree"]);
    const abstain  = toNum(r["기권"] ?? r["abstain"]);
    return { 찬성: agree, 반대: disagree, 기권: abstain, total: agree + disagree + abstain };
  };
  const liveQuorumPct = (id: number) => {
    const r = liveResult(id);
    const attend = toNum(r["attendStocks"] ?? r["attend"] ?? r["attend_shares"] ?? r["출석주식"]);
    const total  = toNum(meetingMeta?.totalStocks ?? 0);
    return total > 0 && attend > 0 ? Math.round((attend / total) * 100) : undefined;
  };
  // ── 안건/상태 초기화 ─────────────────────────────────────────────
  // const fetchAgendasAndStatus = useCallback(async () => {
  //   try {
  //     const { data } = await axiosInstance.get<Array<{ id: number; meetingId: number; title: string; description: string; type: VoteType }>
  //     >(`/v1/agenda/meeting/${roomId}`);

  //     const base: AgendaUI[] = (Array.isArray(data) ? data : []).map((a) => ({
  //       agendaId: a.id,
  //       title: a.title,
  //       description: a.description,
  //       voteType: a.type,
  //       status: "대기중",
  //     }));

  //     let map: VoteStatusMap | null = null;
  //     try {
  //       const try1 = await axiosInstance.get<VoteStatusMap>(`/v1/poll/status/${agendaId}`).catch(() => null);
  //     } catch {
  //       map = null;
  //     }

  //     const merged = base.map((ag) => ({ ...ag, status: map?.[ag.agendaId] ?? "대기중" }));
  //     setAgendaData(merged);
  //   } catch (e) {
  //     console.error("안건/투표상태 초기화 실패:", e);
  //   }
  // }, [roomId, setAgendaData]);

  // useEffect(() => { fetchAgendasAndStatus(); }, [fetchAgendasAndStatus]);

    // ── 발언 요청 목록 ─────────────────────────────────────────────
    const displayNameOf = (r: SpeakingRequest) =>
        r.memberName ?? `#${r.memberId}`;

    const fetchSpeakingRequests = useCallback(async () => {
        try {
            const {data} = await axiosInstance.get<SpeakingRequest[]>(
                `/v1/speaking-request/${roomId}`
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
            const queue = list.filter((r) => r.status === "대기").map(displayNameOf);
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

        if (Number(msgRoomId) !== Number(roomId)) return;

        if (msg.type === "speaking-request") {
          setSpeakingRequests(prev =>
            prev.includes(msg.participant) ? prev : [...prev, msg.participant]
          );
          +       // srList에도 임시 레코드 추가(옵션)
       setSrList(prev => {
         const exists = prev.some(r => (r.memberName ?? `#${r.memberId}`) === msg.participant && r.status === "대기");
         if (exists) return prev;
         const temp: SpeakingRequest = {
           speakingRequestId: -Date.now(), // 임시 ID
           meetingId: Number(roomId),
           memberId: -1,
           memberName: msg.participant,
           status: "대기",
           requestedAt: new Date().toISOString(),
         };
         return [temp, ...prev];
       });
          setTimeout(() => { fetchSpeakingRequests(); }, 500);
        }

        if (msg.type === "queue-remove") {
          setSpeakingRequests(prev => prev.filter(n => n !== msg.participant));
          setSrList(prev => prev.filter(r => (r.memberName ?? `#${r.memberId}`) !== msg.participant));
          setTimeout(() => { fetchSpeakingRequests(); }, 300);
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


  // 발언 요청 상태 변경
  const patchStatus = useCallback(
    async (requestId: number, status: "승인" | "거부" | "종료") => {
      try {
        await axiosInstance.patch(`/v1/speaking-request/${requestId}/status`, { status });
        setTimeout(() => { fetchSpeakingRequests(); }, 300);

                const req = srList.find((r) => r.speakingRequestId === requestId);
                const displayName = req?.memberName ?? `#${req?.memberId ?? ""}`;

                if (room && (status === "승인" || status === "종료")) {
                    const payload =
                        status === "승인"
                            ? {type: "speech-approved", participant: displayName}
                            : {type: "speech-ended", participant: displayName};
                    await room.localParticipant.publishData(
                        new TextEncoder().encode(JSON.stringify(payload)),
                        {reliable: true}
                    );
                }

                if (status === "승인" && displayName) {
                    setApprovedSpeakers((prev) =>
                        prev.includes(displayName) ? prev : [...prev, displayName]
                    );
                    setSpeakingRequests((prev) => prev.filter((n) => n !== displayName));
                    if (room) {
                        await room.localParticipant.publishData(
                            new TextEncoder().encode(
                                JSON.stringify({
                                    type: "queue-remove",
                                    participant: displayName,
                                })
                            ),
                            {reliable: true}
                        );
                    }
                }

                if (status === "거부" && displayName) {
                    setSpeakingRequests((prev) => prev.filter((n) => n !== displayName));
                    if (room) {
                        await room.localParticipant.publishData(
                            new TextEncoder().encode(
                                JSON.stringify({
                                    type: "queue-remove",
                                    participant: displayName,
                                })
                            ),
                            {reliable: true}
                        );
                    }
                }

                if (status === "종료" && displayName) {
                    setApprovedSpeakers((prev) => prev.filter((n) => n !== displayName));
                }
            } catch (e: any) {
                console.error("상태 변경 실패:", e);
                alert(
                    e?.response?.data?.message ?? "상태 변경 중 오류가 발생했습니다."
                );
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

    // ── 투표 시작/종료 ───────────────────────────
    const startVote = async (agendaId: number) => {
        try {
            await apiStartVote(agendaId);
        } catch (e) {
            console.warn("[poll/start] 실패:", e);
        }
        setAgendaData((prev: AgendaUI[]) =>
            prev.map((a) => (a.id === agendaId ? {...a, status: "진행중"} : a))
        );

        if (room) {
            await room.localParticipant.publishData(
                new TextEncoder().encode(
                    JSON.stringify({type: "vote-control", status: "시작", agendaId})
                ),
                {reliable: true}
            );
        }
    };

    const endVote = async (agendaId: number) => {
        try {
            await apiEndVote(agendaId, 1000, 5000);
        } catch (e) {
            console.warn("[poll/end] 실패:", e);
        }
        setAgendaData((prev: AgendaUI[]) =>
            prev.map((a) => (a.id === agendaId ? {...a, status: "완료"} : a))
        );

    if (room) {
      await room.localParticipant.publishData(
        new TextEncoder().encode(JSON.stringify({ type: "vote-control", status: "완료", agendaId })),
        { reliable: true }
      );
    }
  };

  // 결과 모달 열기
  const openResultModal = async (ag: AgendaUI) => {
    setResultTarget(ag);
    setVoteResultOpen(true);

    // ✅ 필요하면 서버에서 최신 결과 가져오기 (엔드포인트 맞게 조정)
    // try {
    //   const { data } = await axiosInstance.get(`/v1/poll/result/${ag.id}`);
    //   // 백엔드 응답 형태에 따라 data 혹은 data.result 사용
    //   setResultData(data.result ?? data);
    // } catch (e) {
    //   console.error("결과 조회 실패:", e);
    //   setResultData(null); // 실패해도 모달은 열어두고 안내 가능
    // }
  };

    // ── 스트리밍 제어 ───────────────────────────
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
            console.error("스트리밍 시작 실패:", err);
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
            console.error("스트리밍 종료 실패:", err);
        }
    };

    // ✅ 녹화 시작: 준비 대기 + 409 허용
    const ensureRecordingRunning = useCallback(async () => {
        if (!room?.name || isRecording) return;

        try {
            await waitUntilRoomIsRecordable();

            const resp = await axios.post(`${RECORDING_BASE}/start`, {
                roomName: room.name,
                meetingId: roomId,
            });

            setIsRecording(true);
            return resp;
        } catch (e: any) {
            if (e?.response?.status === 409) {
                setIsRecording(true);
                return;
            }
            console.error("자동 녹화 시작 실패:", e);
        }
    }, [room, roomId, isRecording, setIsRecording, localTrack, localAudioTrack]);

    const stopRecordingIfAny = useCallback(async () => {
        if (!room?.name || !isRecording) return;
        try {
            await axios.post(`${RECORDING_BASE}/stop`, {roomName: room.name});
            setIsRecording(false);
        } catch (e) {
            console.error("자동 녹화 종료 실패:", e);
        }
    }, [room, isRecording, setIsRecording]);

    // ── 렌더 ──────────────────────────────────────────────────────
    const requestRows = speakingRequests.map((name) => {
        const m = srList.find(
            (r) => displayNameOf(r) === name && r.status === "대기"
        );
        return {
            name,
            requestId: m?.speakingRequestId ?? null,
            status: m?.status ?? "대기",
        };
    });

    const approvedRows = approvedSpeakers.map((name) => {
        const m = srList.find(
            (r) => displayNameOf(r) === name && r.status === "승인"
        );
        return {
            name,
            requestId: m?.speakingRequestId ?? null,
            status: m?.status ?? "승인",
        };
    });

    const filteredAgenda = (agendaData as AgendaUI[]).filter((a) =>
        activeTab === "전체" ? true : a.status === activeTab
    );

    return (
        <div className="admin-dashboard">
            <header className="admin-header">
                <h2>관리자 대시보드</h2>
                <button className="btn btn-danger">총회 종료</button>
            </header>

            <section className="admin-summary-boxes">
                <div className="admin-summary-item">
                    <span className="stat-icon" aria-hidden>👥</span>
                    <div className="stat-label">전체 참석자</div>
                    <div className="stat-value">247명</div>
                </div>
                <div className="admin-summary-item">
                    <span className="stat-icon" aria-hidden>✅</span>
                    <div className="stat-label">인증 완료</div>
                    <div className="stat-value">198명</div>
                </div>
                <div className="admin-summary-item">
                    <span className="stat-icon" aria-hidden>🗣️</span>
                    <div className="stat-label">발언 요청</div>
                    <div className="stat-value">{speakingRequests.length}건</div>
                </div>
            </section>


            <main className="admin-main">
                <section className="admin-left">
                    <div className="agenda-section">
                        <div className="tabRow">
                            <div className="tab-container">
                                {["전체", "대기중", "진행중", "완료"].map((label) => (
                                    <button
                                        key={label}
                                        className={`tab-btn ${activeTab === label ? "active" : ""}`}
                                        onClick={() => setActiveTab(label as "전체" | "대기중" | "진행중" | "완료")}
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
                  quorumStatus={0}
                  mode="admin"
                  onStartVote={() => startVote(ag.id)}  // ✅ vote.ts 사용
                  onEndVote={() => endVote(ag.id)}      // ✅ vote.ts 사용
                />
              ))}
            </div>
          </div>
            <div className="admin-speaking">
              <h3>발언 요청 관리</h3>

                        {/* 대기열 */}
                        <div className="admin-subsection">
                            <h4>대기열</h4>

                            {requestRows.length === 0 ? (
                                <div className="req-empty">
                                    <span className="emoji" aria-hidden>📭</span>
                                    <div className="text">
                                        <strong>요청 없음</strong>
                                        <p>발언 요청이 들어오면 이곳에 순서대로 표시됩니다.</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="req-list">
                                    {requestRows.map((row) => {
                                        const initials = row.name?.substring(0, 2) || "발언";
                                        return (
                                            <div
                                                key={row.requestId ?? row.name}
                                                className="req-card"
                                                data-status={row.status}
                                            >
                                                <div className="req-avatar" aria-hidden>{initials}</div>

                                                <div className="req-main">
                                                    <div className="req-topline">
                                                        <strong className="req-name">{row.name}</strong>
                                                        <span
                                                            className={`pill ${
                                                                row.status === "대기"
                                                                    ? "waiting"
                                                                    : row.status === "승인"
                                                                        ? "approved"
                                                                        : row.status === "거부"
                                                                            ? "rejected"
                                                                            : ""
                                                            }`}
                                                        >
                  {row.status}
                </span>
                                                    </div>
                                                    <div className="req-subline">
                                                        <span className="req-meta">발언 요청</span>
                                                    </div>
                                                </div>

                                                <div className="req-actions">
                                                    <button
                                                        className="btn btn-primary btn-approve"
                                                        onClick={() => patchStatus(row.requestId!, "승인")}
                                                    >
                                                        ✅ 승인
                                                    </button>
                                                    <button
                                                        className="btn btn-ghost btn-reject"
                                                        onClick={() => patchStatus(row.requestId!, "거부")}
                                                    >
                                                        ✖️ 거절
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>


                        <hr className="admin-divider"/>

                        {/* 현재 발언자 */}
                        <div className="admin-subsection">
                            <h4>현재 발언자</h4>
                            {approvedRows.length === 0 ? (
                                <p>🙊 아무도 발언 중이 아닙니다.</p>
                            ) : (
                                approvedRows.map((row) => (
                                    <div
                                        key={`approved-${row.requestId ?? row.name}`}
                                        className="admin-request-row"
                                    >
                                        <div className="req-left">
                                            <strong>🔊 {row.name}</strong>
                                            <span style={{marginLeft: 8, opacity: 0.7}}>
                        [{row.status}]
                      </span>
                                        </div>
                                        {/* 현재 발언자 row 내부 */}
                                        <div className="req-actions">
                                            <button className="btn btn-danger"
                                                    onClick={() => patchStatus(row.requestId!, "종료")}>
                                                발언 종료
                                            </button>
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
                            <div className="queue-stack" role="list">
                                {speakingRequests.map((n, i) => {
                                    const initials = n?.trim().slice(0, 2) || "대기";
                                    return (
                                        <div
                                            key={i}
                                            className="queue-card"
                                            style={{ ["--i" as any]: i } as React.CSSProperties}
                                            role="listitem"
                                        >
                                            <div className="queue-avatar" aria-hidden>
                                                {initials}
                                            </div>
                                            <div className="queue-body">
                                                <div className="queue-name">{n}</div>
                                                <div className="queue-meta">발언 대기</div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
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
                <span className="dot"/>
                                {isRecording ? "녹화중" : "녹화 대기"}
              </span>
                        </div>
                        {localTrack && (
                            <div className="admin-video-preview">
                                <VideoWrapper>
                                    <VideoComponent
                                        track={localTrack}
                                        participantIdentity={participantName}
                                        local
                                    />
                                </VideoWrapper>
                            </div>
                        )}
                        {localAudioTrack && (
                            <AudioComponent
                                track={localAudioTrack}
                                participantIdentity={participantName}
                                local
                            />
                        )}
                        <div className="admin-stream-box">
                            {isStreaming ? "🟢 실시간 스트리밍 ON" : "🔴 스트리밍 OFF"}
                        </div>
                        {isStreaming ? (
                            <button className="admin-end-stream-btn" onClick={stopStreaming}>
                                스트리밍 종료
                            </button>
                        ) : (
                            <button className="admin-start-stream-btn" onClick={startStreaming}>
                                스트리밍 시작
                            </button>
                        )}

                    </div>

          <section className="admin-section">
            {/* <AttendanceWidget meetingId={roomId} /> */}
          </section>
        </aside>
      </main>
      {isVoteResultOpen && resultTarget && (
        <VoteResult
          title={resultTarget.title}
          voteStats={(() => {
            const live = liveSummary(resultTarget.id);
            return {
              찬성: live.찬성,
              반대: live.반대,
              기권: live.기권,
              total: live.total,
            };
          })()}
          detail={(() => {
            const totalShares = toNum(meetingMeta?.totalStocks ?? 0);
            const q = liveQuorumPct(resultTarget.id);
            return {
              totalShares,
              participationRate: q ?? 0,
              quorumType: resultTarget.voteType,
              voteEndTime: new Date().toLocaleString(),
            };
          })()}
          onClose={() => setVoteResultOpen(false)}
        />
      )}
    </div>
  );
}

export default AdminDashboard;
