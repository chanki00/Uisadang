import { useEffect, useState } from "react";
import { createLocalAudioTrack, LocalAudioTrack, RoomEvent } from "livekit-client";
import axiosInstance from "../../../hooks/axiosInstance";
import { useMeetingSSE } from "../../../hooks/useMeetingSSE"; // 단일 SSE 구독 훅
import { ConferenceRoomProps } from "../../../types/openvidutype";
import VideoComponent from "../molecules/VideoComponent";
import AudioComponent from "../molecules/AudioComponent";
import AgendaCard from "../molecules/AgendaCard";
import VoteModal from "../molecules/VoteModal";
import VoteResult from "../molecules/VoteResult";
import FlipVideo from "../atoms/FoldVideo";
import "./ConferenceRoom.css";

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

type VoteStatus = "대기중" | "진행중" | "완료";
type VoteType = "보통결의" | "특별결의";

type AgendaUI = { id: number; title: string; description: string; voteType: VoteType; status: VoteStatus };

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
}: ConferenceRoomProps & { roomId: number; userId: number }) {
  const [activeTab, setActiveTab] = useState<"전체" | VoteStatus>("전체");
  const [localAudioTrack, setLocalAudioTrack] = useState<LocalAudioTrack>();
  const [isVoteModalOpen, setVoteModalOpen] = useState(false);
  const [isVoteResultOpen, setVoteResultOpen] = useState(false);
  const [selectedAgenda, setSelectedAgenda] = useState<AgendaUI | null>(null);
  const [activeVotingAgendaId, setActiveVotingAgendaId] = useState<number | null>(null);
  const [sseLogs, setSseLogs] = useState<string[]>([]);
  const pushLog = (s: string) =>
    setSseLogs((l) => [s, ...l].slice(0, 50)); 
  const [myShares, setMyShares] = useState<number>(0);
  const [myVoteInfoByAgenda, setMyVoteInfoByAgenda] =
  useState<Record<number, { voting: number; splitVoteYn: boolean; votedYn: boolean }>>({});

  useEffect(() => {
    if (!roomId) return;

    const fetchMyShares = async () => {
      try {
        const res = await axiosInstance.get(`/v1/agenda/juju/${roomId}`);
        // 응답: [{ agendaId, voting, splitVoteYn, votedYn, ... }, ...]
        if (Array.isArray(res.data)) {
          const map = Object.fromEntries(
            res.data.map((it: any) => [it.agendaId, {
              voting: Number(it.voting ?? 0),
              splitVoteYn: Boolean(it.splitVoteYn),
              votedYn: Boolean(it.votedYn),
            }])
          );
          setMyVoteInfoByAgenda(map);

          // 현재 선택된 안건(또는 진행 중인 안건)이 있으면 바로 반영
          const key = (selectedAgenda?.id ?? activeVotingAgendaId) || null;
          if (key) setMyShares(map[key]?.voting ?? 0);
        }
      } catch (err) {
        console.error("내 보유 주식 조회 실패:", err);
      }
    };

    fetchMyShares();
  }, [roomId]);

  useEffect(() => {
    const key = selectedAgenda?.id;
    if (key) {
      const mine = myVoteInfoByAgenda[key];
      if (mine) setMyShares(mine.voting);
    }
  }, [selectedAgenda, myVoteInfoByAgenda]);

  const openVoteModal = (ag: AgendaUI) => {
    const mine = myVoteInfoByAgenda[ag.id];
    setMyShares(mine?.voting ?? 0);
    setSelectedAgenda(ag);
    setVoteModalOpen(true);
  };

  // 안건/상태 초기 로드
  // useEffect(() => {
  //   if (!roomId) return;
  //   let alive = true;
  //   (async () => {
  //     try {
  //       const { data } = await axiosInstance.get<ApiAgenda[]>(`/v1/agenda/meeting/${roomId}`);
  //       const agendas: AgendaUI[] = (Array.isArray(data) ? data : []).map(a => ({
  //         id: a.id, title: a.title, description: a.description, voteType: a.type, status: "대기중",
  //       }));

  //       let map: VoteStatusMap | null = null;
  //       try {
  //         const try1 = await axiosInstance.get<VoteStatusMap>(`/v1/vote/status/meeting/${roomId}`).catch(() => null);
  //         const try2 = try1 ?? (await axiosInstance.get<VoteStatusMap>(`/v1/agenda/${roomId}/vote-status`).catch(() => null));
  //         map = try2?.data ?? null;
  //       } catch { map = null; }

  //       const merged = agendas.map(ag => ({ ...ag, status: map?.[ag.id] ?? "대기중" }));
  //       if (alive) setAgendaData(merged);
  //     } catch (e) { console.error("안건/투표상태 초기화 실패:", e); }
  //   })();
  //   return () => { alive = false; };
  // }, [roomId, setAgendaData]);

  // ✅ 총회 단일 SSE 구독 (디버그 on)
  useMeetingSSE(roomId, setAgendaData, {
    baseUrl: BASE_URL,
    createIfMissing: false,
    debug: true,          // ← 콘솔 로깅 활성화
    label: "room",        // ← 로그 라벨
    onEvent: (evt) => {
      if (typeof evt === "string") {
        pushLog(`[raw] ${evt}`);
        return;
      }
      const t = (evt as any).type ?? (evt as any).event;
      const ag = (evt as any)?.payload?.agendaId ?? (evt as any)?.agendaId;
      const st = (evt as any)?.payload?.status ?? (evt as any)?.status;
      pushLog(`[evt] type=${t ?? "-"} agenda=${ag ?? "-"} status=${st ?? "-"}`);

      // 기존 상태 표시(활성/비활성)
      if (t === "vote_opened" || st === "진행중" || st === "시작") setActiveVotingAgendaId(Number(ag));
      if (t === "vote_closed" || st === "완료" || st === "종료") setActiveVotingAgendaId(null);
    },
  });

  // ─────────────────────────────
  // 2) LiveKit 데이터 수신 (투표 제어 / 발언 승인·종료)
  // ─────────────────────────────
  useEffect(() => {
    if (!room) return;

    const handleData = (payload: Uint8Array) => {
      try {
        const message = JSON.parse(new TextDecoder().decode(payload));

        if (message.type === "vote-control") {
          const { status, agendaId } = message as {
            status: "시작" | "완료";
            agendaId: number;
          };
          setAgendaData((prev: AgendaUI[]) =>
            prev.map((a) =>
              a.id === agendaId
                ? { ...a, status: status === "시작" ? "진행중" : "완료" }
                : a
            )
          );
          setActiveVotingAgendaId(status === "시작" ? agendaId : null);
        }

        if (message.type === "speech-approved" && message.participant === participantName) {
          setApprovedSpeakers(prev =>
            prev.includes(participantName) ? prev : [...prev, participantName]
          );
        }

        if (message.type === "speech-approved") {
          const name = message.participant;
          setApprovedSpeakers(prev =>
            prev.includes(name) ? prev : [...prev, name]
          );
        }

        if (message.type === "speech-ended" && message.participant === participantName) {
          setApprovedSpeakers(prev => prev.filter(n => n !== participantName));
        }

        // ✅ 누가 종료되었든 모두가 현재 발언자 목록에서 제거
        if (message.type === "speech-ended") {
          const name = message.participant;
          setApprovedSpeakers(prev => prev.filter(n => n !== name));
        }

        if (message.type === "speaking-request") {
          setSpeakingRequests(prev =>
            prev.includes(message.participant) ? prev : [...prev, message.participant]
          );
        }

        if (message.type === "queue-remove") {
          setSpeakingRequests(prev => prev.filter(n => n !== message.participant));
        }

      } catch (e) {
        console.error("📛 DataReceived 처리 실패:", e);
      }
    };

    room.on(RoomEvent.DataReceived, handleData);
    return () => {
      room.off(RoomEvent.DataReceived, handleData); // cleanup은 void
    };
  }, [room, participantName, setSpeakingRequests, setApprovedSpeakers, setAgendaData]);


  // 발언 승인에 따른 마이크 ON/OFF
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
    setSpeakingRequests(prev => (prev.includes(participantName) ? prev : [...prev, participantName]));
    await room?.localParticipant.publishData(
      new TextEncoder().encode(JSON.stringify({ type: "speaking-request", participant: participantName, time: new Date().toISOString(), roomId })),
      { reliable: true }
    );
    try {
      await axiosInstance.post<SpeakingRequest>(`/v1/speaking-request/${roomId}`, { shareholderId: userId });
      alert("발언 요청이 접수되었습니다.");
    } catch (e: any) {
      console.error("발언 요청 실패:", e);
      alert(e?.response?.data?.message ?? "발언 요청 중 오류가 발생했습니다.");
    }
  };

  const submitVote = async (agendaId: number, voteData: { 찬성: number; 반대: number; 기권: number }) => {
    try {
      // TODO: 실제 투표 제출 API
    } finally {
      setVoteModalOpen(false);
    }
  };

  const filteredAgenda = (agendaData as AgendaUI[]).filter((a) => (activeTab === "전체" ? true : a.status === activeTab));

  return (
    <div className="conf-container">
      <div id="room" style={{ display: "flex", gap: "2rem" }}>
        <div className="left-panel">
          <FlipVideo>
            {remoteAdminTrack && (<VideoComponent track={remoteAdminTrack} participantIdentity={"admin"} />)}
          </FlipVideo>

          <div className="agenda-section">
            <div className="tabRow">
              <div className="tab-container">
                {["전체", "대기중", "진행중", "완료"].map((label) => (
                  <button key={label} className={`tab-btn ${activeTab === label ? "active" : ""}`} onClick={() => setActiveTab(label as "전체" | VoteStatus)}>{label}</button>
                ))}
              </div>
              <button className="exitBtn" onClick={() => { room?.removeAllListeners(); room?.disconnect(); setRoom?.(undefined); }}>
                회의장 나가기
              </button>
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
                  isActive={ag.id === activeVotingAgendaId}
                  quorumStatus={0}
                  mode="user"
                  handleVote={() => openVoteModal(ag)}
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
                  {localAudioTrack && <AudioComponent track={localAudioTrack} participantIdentity={participantName} />}
                </>
              )}
            </div>

            <div>
              <h4>현재 발언자</h4>
              {approvedSpeakers.length > 0 ? (
                <ul>{approvedSpeakers.map((n, i) => (<li key={`ap-${i}`}>🔊 {n}</li>))}</ul>
              ) : (<p>아무도 발언 중이 아닙니다.</p>)}
            </div>

            <hr className="admin-divider" />
            <div>
              <h4>발언 요청 목록</h4>
              {speakingRequests.length > 0 ? (
                <ul>{speakingRequests.map((n, i) => (<li key={i}>{n}</li>))}</ul>
              ) : (<p>요청 없음</p>)}
            </div>
          </div>
        </div>
      </div>

      {isVoteModalOpen && selectedAgenda && (
        <VoteModal
          title = {selectedAgenda.title}
          description={selectedAgenda.description}
          totalShares={myShares}
          isUninomial={selectedAgenda.voteType === "특별결의"}
          onSubmit={(vote) => submitVote(selectedAgenda.id, vote)}
          onClose={() => setVoteModalOpen(false)}
        />
      )}
      {isVoteResultOpen && selectedAgenda && (
        <VoteResult
          title={selectedAgenda.title}
          voteStats={{ 찬성: 0, 반대: 0, 기권: 0, total: 0 }} // TODO: 결과 API로 교체
          detail={{
            totalShares: myShares,
            participationRate: 0,
            quorumType: selectedAgenda.voteType,
            voteEndTime: new Date().toLocaleString(),
          }}
          onClose={() => setVoteResultOpen(false)}
        />
      )}
    </div>
  );
}

export default ConferenceRoom;
