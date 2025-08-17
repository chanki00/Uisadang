import { useEffect, useState, useRef } from "react";
import {
  createLocalAudioTrack,
  LocalAudioTrack,
  RoomEvent,
  RemoteAudioTrack,
  RemoteTrack,
  RemoteTrackPublication,
  Track,
} from "livekit-client";
import { MeetingMeta } from "../../../api/meeting";
import axiosInstance from "../../../hooks/axiosInstance";
import { useUnifiedMeetingSSE } from "../../../hooks/useUnifiedMeetingSSE";
import { ConferenceRoomProps } from "../../../types/openvidutype";
import VideoComponent from "../molecules/VideoComponent";
import AudioComponent from "../molecules/AudioComponent";
import AgendaWithQuorum from "../molecules/AgendaWithQuorum";
import AttendanceWidget from "../molecules/AttendanceWidget";
import VoteModal from "../molecules/VoteModal";
import VoteResult from "../molecules/VoteResult";
import FlipVideo from "../atoms/FoldVideo";
import "./ConferenceRoom.css";
import { useNavigate } from "react-router-dom";

type VoteStatus = "대기중" | "진행중" | "완료";
type VoteType = "보통결의" | "특별결의";
type AgendaUI = {
  id: number;
  title: string;
  description: string;
  voteType: VoteType;
  status: VoteStatus;
};

type SpeakingRequest = {
  id: number;
  shareholderId: number;
  roomId: number;
  status: "대기" | "승인" | "거부" | "종료";
  requestedAt: string;
  approvedAt?: string | null;
  finishedAt?: string | null;
  shareholderName?: string;
};

// SDK 버전 차이 흡수: 원격 참가자 배열 얻기
function enumerateRemoteParticipants(room: any): any[] {
  if (!room) return [];
  if (typeof room.getParticipants === "function") {
    return room.getParticipants(); // v2 API 권장
  }
  const map = room.participants as Map<string, any> | undefined;
  if (map && typeof map.forEach === "function") {
    const arr: any[] = [];
    map.forEach((p) => arr.push(p));
    return arr;
  }
  return [];
}

function ConferenceRoom({
                          room,
                          participantName,
                          remoteAdminTrack,
                          speakingRequests,
                          setSpeakingRequests,
                          approvedSpeakers,
                          setApprovedSpeakers,
                          setRoom,
                          agendaData,
                          setAgendaData,
                          roomId,
                          userId,
                          meetingMeta,
                        }: ConferenceRoomProps & {
  roomId: number;
  userId: number;
  meetingMeta: MeetingMeta | null;
}) {
  const [activeTab, setActiveTab] = useState<"전체" | VoteStatus>("전체");
  const [localAudioTrack, setLocalAudioTrack] = useState<LocalAudioTrack>();
  const [isVoteModalOpen, setVoteModalOpen] = useState(false);
  const [isVoteResultOpen, setVoteResultOpen] = useState(false);
  const [selectedAgenda, setSelectedAgenda] = useState<AgendaUI | null>(null);
  const [activeVotingAgendaId, setActiveVotingAgendaId] = useState<number | null>(null);
  const [resultTarget, setResultTarget] = useState<AgendaUI | null>(null);
  const navigate = useNavigate();

  // 현재 재생 중인 원격 오디오 트랙들(trackSid -> RemoteAudioTrack)
  const [audioTracksState, setAudioTracksState] = useState<Map<string, RemoteAudioTrack>>(
      () => new Map()
  );

  // 오디오 언락 상태(한 번만 수행)
  const audioUnlockedRef = useRef(false);

  // 내 의결권 표시/모달용
  const [myShares, setMyShares] = useState<number>(0);
  const [meetingIncreaseSent, setMeetingIncreaseSent] = useState(false);
  const [agendaIncreaseSent, setAgendaIncreaseSent] = useState(false);
  const [meetingVoting, setMeetingVoting] = useState<number | null>(null);
  const [meetingJujuNum, setMeetingJujuNum] = useState<string>("");
  const [agendaVotingById, setAgendaVotingById] = useState<Record<number, number>>({});
  const [showEndToast, setShowEndToast] = useState(false);
  const confirmed = true;
  const { agendaData: liveData } = useUnifiedMeetingSSE(meetingMeta?.id ?? 0);

  const toNum = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };
  const liveSnap = (id: number) => liveData[id];
  const liveResult = (id: number) => liveSnap(id)?.result ?? {};
  const liveSummary = (id: number) => {
    const r = liveResult(id) as Record<string, unknown>;
    const agree = toNum(r["찬성"] ?? r["agree"]);
    const disagree = toNum(r["반대"] ?? r["disagree"]);
    const abstain = toNum(r["기권"] ?? r["abstain"]);
    return { 찬성: agree, 반대: disagree, 기권: abstain, total: agree + disagree + abstain };
  };

  const meetingIdNum = Number(meetingMeta?.id ?? 0);

  // 0) 글로벌: 첫 사용자 상호작용으로 오디오 언락(클릭/키/휠/터치 등)
  useEffect(() => {
    if (!room) return;

    const unlock = async () => {
      if (audioUnlockedRef.current) return;
      audioUnlockedRef.current = true;

      try {
        const Ctx: any = (window as any).AudioContext || (window as any).webkitAudioContext;
        if (Ctx) {
          const ctx = new Ctx();
          if (ctx?.state === "suspended") {
            await ctx.resume().catch(() => {});
          }
        }
      } catch {}

      try {
        // @ts-ignore
        if (room?.startAudio) {
          // @ts-ignore
          await room.startAudio();
        }
      } catch {}

      // 리스너 제거
      detach();
    };

    const opts = { capture: true, passive: true } as AddEventListenerOptions;

    const handler = () => unlock();
    const keysHandler = () => unlock();

    const attach = () => {
      window.addEventListener("pointerdown", handler, opts); // 클릭/탭/펜
      window.addEventListener("keydown", keysHandler, opts); // 키 입력
      window.addEventListener("wheel", handler, opts); // 휠 스크롤
      window.addEventListener("touchstart", handler, opts); // iOS Safari 대응
    };
    const detach = () => {
      window.removeEventListener("pointerdown", handler, opts as any);
      window.removeEventListener("keydown", keysHandler, opts as any);
      window.removeEventListener("wheel", handler, opts as any);
      window.removeEventListener("touchstart", handler, opts as any);
    };

    attach();
    return detach;
  }, [room]);

  // 1) 입장 직후: 이미 존재하는 "본인 제외" 모든 원격 오디오 트랙 수집
  useEffect(() => {
    if (!room) return;
    const next = new Map<string, RemoteAudioTrack>();
    const remotes = enumerateRemoteParticipants(room);
    remotes.forEach((p) => {
      const identity = p?.identity as string | undefined;
      if (!identity || identity === participantName) return; // 본인 제외
      p?.audioTracks?.forEach((pub: RemoteTrackPublication) => {
        const t = pub.audioTrack;
        if (t && t instanceof RemoteAudioTrack) {
          next.set(pub.trackSid, t);
        }
      });
    });
    setAudioTracksState(next);
  }, [room, participantName]);

  // 2) 새로 퍼블리시/언퍼블리시되는 오디오 동기화(본인 제외)
  useEffect(() => {
    if (!room) return;

    const onSub = (track: RemoteTrack, pub: RemoteTrackPublication, participant: any) => {
      if (track?.kind !== Track.Kind.Audio) return;
      if (!(track instanceof RemoteAudioTrack)) return;
      const identity = participant?.identity as string | undefined;
      if (!identity || identity === participantName) return; // 본인 제외
      setAudioTracksState((prev) => {
        if (prev.has(pub.trackSid)) return prev;
        const next = new Map(prev);
        next.set(pub.trackSid, track);
        return next;
      });
    };

    const onUnsub = (track: RemoteTrack, pub: RemoteTrackPublication) => {
      if (track?.kind !== Track.Kind.Audio) return;
      setAudioTracksState((prev) => {
        if (!prev.has(pub.trackSid)) return prev;
        const next = new Map(prev);
        next.delete(pub.trackSid);
        return next;
      });
    };

    room.on(RoomEvent.TrackSubscribed, onSub);
    room.on(RoomEvent.TrackUnsubscribed, onUnsub);
    return () => {
      room.off(RoomEvent.TrackSubscribed, onSub);
      room.off(RoomEvent.TrackUnsubscribed, onUnsub);
    };
  }, [room, participantName]);

  // 3) 초기 표시: init 없이 state(GET)만
  useEffect(() => {
    const list = (agendaData as { id: number }[] | undefined) ?? [];
    const ids = list.map((a) => a.id).filter(Boolean);
    if (!meetingIdNum || ids.length === 0) return;

    let cancelled = false;
    (async () => {
      try {
        await Promise.allSettled([
          axiosInstance.get(`/v1/quorum/state/meeting/${meetingIdNum}`),
          ...ids.map((id) => axiosInstance.get(`/v1/quorum/state/agenda/${id}`)),
        ]);
      } catch {}
      if (cancelled) return;
    })();
    return () => {
      cancelled = true;
    };
  }, [meetingIdNum, (agendaData as any[] | undefined)?.map((a) => a.id).join(",")]);

  // 4) MeetingJuju
  useEffect(() => {
    const id = Number(meetingMeta?.id ?? 0);
    if (!id) return;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axiosInstance.get(`/v1/meeting/juju/${id}`);
        if (cancelled) return;
        setMeetingVoting(Number(data?.voting ?? 0));
        setMeetingJujuNum(String(data?.jujuNum ?? "").trim().toLowerCase());
      } catch {
        if (!cancelled) {
          setMeetingVoting(0);
          setMeetingJujuNum(String(userId).trim().toLowerCase());
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [meetingMeta?.id, userId]);

  // 5) AgendaJuju
  useEffect(() => {
    const id = Number(meetingMeta?.id ?? 0);
    if (!id) return;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axiosInstance.get(`/v1/agenda/juju/${id}`);
        if (cancelled) return;
        const map = Object.fromEntries(
            (Array.isArray(data) ? data : []).map((it: any) => [
              Number(it.agendaId),
              Number(it.voting ?? 0),
            ])
        );
        setAgendaVotingById(map);
      } catch {
        if (!cancelled) setAgendaVotingById({});
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [meetingMeta?.id]);

  // 6) 참여 확정 시 증가 로직(필요시 유지)
  useEffect(() => {
    // ...
  }, []);

  // 7) 선택된 안건 기준 내 의결권 표시
  useEffect(() => {
    const key = selectedAgenda?.id;
    if (key) setMyShares(Number(agendaVotingById[key] ?? 0));
  }, [selectedAgenda, agendaVotingById]);

  const openVoteModal = (ag: AgendaUI) => {
    setMyShares(Number(agendaVotingById[ag.id] ?? 0));
    setSelectedAgenda(ag);
    setVoteModalOpen(true);
  };

  // 8) LiveKit Data 수신
  useEffect(() => {
    if (!room) return;
    const handleData = (payload: Uint8Array) => {
      try {
        const message = JSON.parse(new TextDecoder().decode(payload));
        if (message.type === "vote-control") {
          const { status, agendaId } = message as { status: "시작" | "완료"; agendaId: number };
          setAgendaData((prev: AgendaUI[]) =>
              prev.map((a) => (a.id === agendaId ? { ...a, status: status === "시작" ? "진행중" : "완료" } : a))
          );
          setActiveVotingAgendaId(status === "시작" ? agendaId : null);
        }
        if (message.type === "speech-approved" && message.participant === participantName) {
          setApprovedSpeakers((prev) => (prev.includes(participantName) ? prev : [...prev, participantName]));
        }
        if (message.type === "speech-approved") {
          const name = message.participant;
          setApprovedSpeakers((prev) => (prev.includes(name) ? prev : [...prev, name]));
        }
        if (message.type === "speech-ended" && message.participant === participantName) {
          setApprovedSpeakers((prev) => prev.filter((n) => n !== participantName));
        }
        if (message.type === "speech-ended") {
          const name = message.participant;
          setApprovedSpeakers((prev) => prev.filter((n) => n !== name));
        }
        if (message.type === "speaking-request") {
          setSpeakingRequests((prev) => (prev.includes(message.participant) ? prev : [...prev, message.participant]));
        }
        if (message.type === "queue-remove") {
          setSpeakingRequests((prev) => prev.filter((n) => n !== message.participant));
        }
      } catch {}
    };
    room.on(RoomEvent.DataReceived, handleData);
    return () => {
      room.off(RoomEvent.DataReceived, handleData);
    };
  }, [room, participantName, setSpeakingRequests, setApprovedSpeakers, setAgendaData]);

    /* ⬇⬇⬇ [추가] "총회 종료" 데이터 패킷 전용 리스너 (topic 또는 type으로 감지) */
  useEffect(() => {
    if (!room) return;

    const onMeetingEnd = (payload: Uint8Array, _p?: any, _k?: any, topic?: string) => {
      try {
        const text = new TextDecoder().decode(payload);
        const msg = JSON.parse(text || "{}");
        const isEnd =
          topic === "meeting-end" ||
          msg?.type === "meeting-end";

        if (!isEnd) return;

        // 토스트 노출
        setShowEndToast(true);

        // 잠깐 보여준 뒤 정리하고 이동
        setTimeout(() => {
          try {
            room.removeAllListeners();
            room.disconnect();
            setRoom?.(undefined);
          } catch {}
          const redirect = msg?.redirect ?? `/meeting/result/${meetingIdNum}`;
          navigate(redirect, { replace: true });
        }, 1000); // 1초 후 이동
      } catch {}
    };

    // topic 인자를 받는 시그니처를 그대로 사용
    room.on(RoomEvent.DataReceived, onMeetingEnd);
    return () => {
      room.off(RoomEvent.DataReceived, onMeetingEnd);
    };
  }, [room, navigate, meetingIdNum, setRoom]);

  // 9) 발언 승인에 따른 내 마이크 ON/OFF (로컬 재생은 하지 않음)
  useEffect(() => {
    async function syncMic() {
      const approved = approvedSpeakers.includes(participantName);
      if (room && approved && !localAudioTrack) {
        const mic = await createLocalAudioTrack();
        await room.localParticipant.publishTrack(mic);
        setLocalAudioTrack(mic);
      }
      if (room && !approved && localAudioTrack) {
        room.localParticipant.unpublishTrack(localAudioTrack);
        localAudioTrack.stop();
        setLocalAudioTrack(undefined);
      }
    }
    syncMic();
  }, [room, approvedSpeakers, participantName, localAudioTrack]);

  const requestSpeaking = async () => {
    if (!roomId) return;
    await room?.localParticipant.publishData(
        new TextEncoder().encode(
            JSON.stringify({
              type: "speaking-request",
              participant: participantName,
              time: new Date().toISOString(),
              roomId,
            })
        ),
        { reliable: true }
    );
    try {
      await axiosInstance.post<SpeakingRequest>(`/v1/speaking-request/${roomId}`, { shareholderId: userId });
      alert("발언 요청이 접수되었습니다.");
    } catch (e: any) {
      alert(e?.response?.data?.message ?? "발언 요청 중 오류가 발생했습니다.");
    }
  };

  const submitVote = async (agendaId: number, voteData: { 찬성: number; 반대: number; 기권: number }) => {
    try {
      await axiosInstance.post("/v1/poll/vote", {
        meetingId: meetingIdNum,
        agendaId,
        memberId: userId,
        votes: {
          찬성: Number(voteData.찬성 ?? 0),
          반대: Number(voteData.반대 ?? 0),
          기권: Number(voteData.기권 ?? 0),
        },
      });
      localStorage.setItem(`voted:${meetingIdNum}:${agendaId}:${userId}`, "1");
      setVoteModalOpen(false);
    } catch (e: any) {
      alert(e?.response?.data?.message ?? "투표 제출 중 오류가 발생했습니다.");
    }
  };

  const filteredAgenda = (agendaData as AgendaUI[]).filter((a) => (activeTab === "전체" ? true : a.status === activeTab));
  const sortedAgenda = [...filteredAgenda].sort((a, b) => a.id - b.id);
  return (
      <div className="conf-container" id="conf-root">
                {/* ⬇ [추가] 종료 토스트 */}
        {showEndToast && (
          <div
            className="toast-end"
            style={{
              position: "fixed",
              top: "20px",
              left: "50%",
              transform: "translateX(-50%)",
              background: "rgba(0,0,0,0.8)",
              color: "#fff",
              padding: "10px 14px",
              borderRadius: "8px",
              zIndex: 9999,
              fontSize: 14,
            }}
          >
            총회가 종료되었습니다.
          </div>
        )}
        {/* ⬆ [추가 끝] */}
        <div id="room" style={{ display: "flex", gap: "2rem" }}>
          <div className="left-panel">
            <FlipVideo>
              {remoteAdminTrack && <VideoComponent track={remoteAdminTrack} participantIdentity={"admin"} />}
            </FlipVideo>

            {/* 본인 제외 모든 원격 오디오 트랙 재생 */}
            {[...audioTracksState.entries()].map(([sid, track]) => (
                <AudioComponent key={sid} track={track} participantIdentity={"remote"} />
            ))}

            <div className="agenda-section">
              <div className="tabRow">
                <div className="tab-container">
                  {["전체", "대기중", "진행중", "완료"].map((label) => (
                      <button
                          key={label}
                          className={`tab-btn ${activeTab === label ? "active" : ""}`}
                          onClick={() => setActiveTab(label as "전체" | VoteStatus)}
                      >
                        {label}
                      </button>
                  ))}
                </div>
                <button
                    className="exitBtn"
                    onClick={() => {
                      room?.removeAllListeners();
                      room?.disconnect();
                      setRoom?.(undefined);
                      navigate("/");
                    }}
                >
                  회의장 나가기
                </button>
              </div>

              <div className="agenda-list">
                {(sortedAgenda as AgendaUI[]).map((ag) => (
                    <AgendaWithQuorum
                        key={ag.id}
                        ag={{
                          id: ag.id,
                          title: ag.title,
                          description: ag.description,
                          voteType: ag.voteType,
                          status: (liveSnap(ag.id)?.status ?? ag.status) as VoteStatus,
                        }}
                        roomId={Number(meetingMeta?.id ?? 0)}
                        totalStocks={Number(meetingMeta?.totalStocks ?? 0)}
                        isActive={ag.id === activeVotingAgendaId}
                        voteSummary={{
                          찬성: liveSummary(ag.id).찬성,
                          반대: liveSummary(ag.id).반대,
                          기권: liveSummary(ag.id).기권,
                        }}
                        mode="user"
                        handleVote={() => {
                          if (false) return;
                          openVoteModal(ag);
                        }}
                        voted={false}
                        voteButtonLabel={"투표하기"}
                        openResultModal={() => setResultTarget(ag)}
                    />
                ))}
              </div>
            </div>
          </div>

          <div className="right-panel">
            <div className="request-panel">
              <h3>발언 요청</h3>
              <div className="request-button-wrapper">
                <button onClick={requestSpeaking}>발언 요청</button>
                {approvedSpeakers.includes(participantName) && (
                    <>
                      <p>🎤 발언 중입니다</p>
                      {/* 본인(local) 목소리 로컬 재생 금지: 아래 블록은 렌더하지 않음
                  {localAudioTrack && (
                    <AudioComponent track={localAudioTrack} participantIdentity={participantName} />
                  )} */}
                    </>
                )}
              </div>

              <div>
                <h4>현재 발언자</h4>
                {approvedSpeakers.length > 0 ? (
                    <ul>
                      {approvedSpeakers.map((n, i) => (
                          <li key={`ap-${i}`}>🔊 {n}</li>
                      ))}
                    </ul>
                ) : (
                    <p>아무도 발언 중이 아닙니다.</p>
                )}
              </div>

              <hr className="admin-divider" />
              <div>
                <h4>발언 요청 목록</h4>
                {speakingRequests.length > 0 ? (
                    <ul>
                      {speakingRequests.map((n, i) => (
                          <li key={i}>{n}</li>
                      ))}
                    </ul>
                ) : (
                    <p>요청 없음</p>
                )}
              </div>
              <div>
                <AttendanceWidget meetingId={meetingMeta?.id ?? 0} totalStocks={meetingMeta?.totalStocks ?? 0} />
              </div>
            </div>
          </div>
        </div>

        {isVoteModalOpen && selectedAgenda && (
            <VoteModal
                agendaId={selectedAgenda.id}
                title={selectedAgenda.title}
                description={selectedAgenda.description}
                totalShares={myShares}
                isUninomial={selectedAgenda.voteType === "특별결의"}
                onSubmit={(vote) => {
                  // 필요 시 서버 제출 로직 연결
                  setVoteModalOpen(false);
                }}
                onClose={() => setVoteModalOpen(false)}
            />
        )}
      </div>
  );
}

export default ConferenceRoom;
