// components/Openvidu/organisms/ConferenceRoom.tsx
import { useEffect, useState } from "react";
import axios from "axios";
import {
  createLocalAudioTrack,
  LocalAudioTrack,
  RoomEvent,
} from "livekit-client";

import { ConferenceRoomProps } from "../../../types/openvidutype";
import VideoComponent from "../molecules/VideoComponent";
import AudioComponent from "../molecules/AudioComponent";
import AgendaCard from "../molecules/AgendaCard";
import VoteModal from "../molecules/VoteModal";
import VoteResult from "../molecules/VoteResult";
import FlipVideo from "../atoms/FoldVideo";
import "./ConferenceRoom.css";
import { P } from "framer-motion/dist/types.d-Cjd591yU";

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

// ----- 타입 -----
type VoteStatus = "대기중" | "진행중" | "완료";
type VoteType = "보통결의" | "특별결의";

type ApiAgenda = {
  id: number;
  roomId: number;
  title: string;
  description: string;
  type: VoteType;
};

type AgendaUI = {
  id: number;
  title: string;
  description: string;
  voteType: VoteType;
  status: VoteStatus;
};

type VoteStatusMap = Record<number, VoteStatus>;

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

// ----- 컴포넌트 -----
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
  const [activeTab, setActiveTab] =
    useState<"전체" | VoteStatus>("전체");
  const [localAudioTrack, setLocalAudioTrack] = useState<LocalAudioTrack>();

  const [isVoteModalOpen, setVoteModalOpen] = useState(false);
  const [isVoteResultOpen, setVoteResultOpen] = useState(false);

  const [selectedAgenda, setSelectedAgenda] = useState<AgendaUI | null>(null);
  const [activeVotingAgendaId, setActiveVotingAgendaId] = useState<number | null>(null);

  // (예시) 내 보유 주식 수가 필요하면 저장소/프로필 등에서 읽어옴
  const myShares = Number(localStorage.getItem("myShares") ?? 0);

  // ─────────────────────────────
  // 1) 안건 목록(DB) + 투표상태(REDIS) 초기화
  // ─────────────────────────────
  useEffect(() => {
    if (!roomId) return;
    let alive = true;

    (async () => {
      try {
        // DB에서 안건 목록
        const { data } = await axios.get<ApiAgenda[]>(
          `${BASE_URL}/v1/agenda/meeting/${roomId}`,
          { withCredentials: true, timeout: 15000 }
        );

        const agendas: AgendaUI[] = (Array.isArray(data) ? data : []).map((a) => ({
          id: a.id,
          title: a.title,
          description: a.description,
          voteType: a.type,
          status: "대기중",
        }));

        // REDIS의 투표상태 맵 조회(있으면 병합)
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

        const merged = agendas.map((ag) => ({
          ...ag,
          status: map?.[ag.id] ?? "대기중",
        }));

        if (!alive) return;
        setAgendaData(merged);
      } catch (e) {
        console.error("안건/투표상태 초기화 실패:", e);
      }
    })();

    return () => {
      alive = false;
    };
  }, [roomId, setAgendaData]);
  // 늦게 들어와도 발언 목록 반영
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const { data } = await axios.get<SpeakingRequest[]>(
          `${BASE_URL}/v1/speaking-request/${roomId}`,
          { withCredentials: true, timeout: 15000 }
        );

        const list = Array.isArray(data) ? data : [];

        // 상태 문자열 방어(서버가 '대기중' 등으로 줄 수도 있어서)
        const norm = (s?: string) =>
          String(s ?? "").trim().replace(/\s/g, "");

        const queue = list
          .filter(r => {
            const s = norm((r as any).status);
            return s === "대기" || s === "대기중" || s === "WAITING";
          })
          .map(r => {
            // 이름/ID 키가 응답마다 다를 수 있어 안전하게 매핑
            const name =
              (r as any).shareholderName ??
              (r as any).memberName ??
              `#${(r as any).shareholderId ?? (r as any).memberId ?? ""}`;
            return name as string;
          });

        if (alive) setSpeakingRequests(queue);
      } catch (e) {
        console.error("초기 대기열 로드 실패:", e);
      }
    })();

    return () => { alive = false; };
  }, [roomId, setSpeakingRequests]);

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

  // ✅ 현재 발언자 초기 로드(늦게 들어와도 보이게)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data } = await axios.get<SpeakingRequest[]>(
          `${BASE_URL}/v1/speaking-request/${roomId}`,
          { withCredentials: true, timeout: 15000 }
        );
        const list = Array.isArray(data) ? data : [];
        const norm = (s?: string) => String(s ?? "").trim().replace(/\s/g, "");

        const approvedNames = list
          .filter(r => {
            const s = norm((r as any).status);
            return s === "승인" || s === "APPROVED";
          })
          .map(r =>
            (r as any).shareholderName ??
            (r as any).memberName ??
            `#${(r as any).shareholderId ?? (r as any).memberId ?? ""}`
          );

        if (alive) {
          setApprovedSpeakers(prev => {
            const merged = new Set<string>([...prev, ...approvedNames]);
            return Array.from(merged);
          });
        }
      } catch (e) {
        console.error("초기 현재 발언자 로드 실패:", e);
      }
    })();
    return () => { alive = false; };
  }, [roomId, setApprovedSpeakers]);


  // ─────────────────────────────
  // 3) 발언 승인 상태에 따른 마이크 ON/OFF
  // ─────────────────────────────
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

  // ─────────────────────────────
  // 4) 발언 요청
  // ─────────────────────────────
  const requestSpeaking = async () => {
    if (!roomId || !roomId) return;

    setSpeakingRequests(prev =>
      prev.includes(participantName) ? prev : [...prev, participantName]
    );

    const message = {
      type: "speaking-request",
      participant: participantName,
      time: new Date().toISOString(),
    };
    const encoder = new TextEncoder();
    await room.localParticipant.publishData(
      encoder.encode(JSON.stringify(message)),
      { reliable: true } // destinationSids 생략 → 전체 방송
    );
    console.log("📨 발언 요청 전송:", message);

    try {
      await axios.post<SpeakingRequest>(
        `${BASE_URL}/v1/speaking-request/${roomId}`,
        { shareholderId: userId },
        { withCredentials: true, timeout: 15000 }
      );
      alert("발언 요청이 접수되었습니다.");
    } catch (e: any) {
      console.error("발언 요청 실패:", e);
      alert(e?.response?.data?.message ?? "발언 요청 중 오류가 발생했습니다.");
    }
  }; 

  // ─────────────────────────────
  // 5) 모달 핸들러
  // ─────────────────────────────
  const openVoteModal = (ag: AgendaUI) => {
    setSelectedAgenda(ag);
    setVoteModalOpen(true);
  };

  const openVoteResult = (ag: AgendaUI) => {
    setSelectedAgenda(ag);
    setVoteResultOpen(true);
  };

  const submitVote = async (
    agendaId: number,
    voteData: { 찬성: number; 반대: number; 기권: number }
  ) => {
    try {
      // TODO: 실제 투표 제출 API 스펙에 맞게 교체
      // await axios.post(`/v1/vote/${meetingId}/${agendaId}`, voteData, { withCredentials: true });
    } finally {
      setVoteModalOpen(false);
    }
  };

  // ─────────────────────────────
  // 6) 렌더
  // ─────────────────────────────
  const filteredAgenda = (agendaData as AgendaUI[]).filter((a) => {
    if (activeTab === "전체") return true;
    return a.status === activeTab;
  });

  return (
    <div className="conf-container">
      <div id="room" style={{ display: "flex", gap: "2rem" }}>
        {/* 좌측: 영상 + 안건 */}
        <div className="left-panel">
          <FlipVideo>
            {remoteAdminTrack && (
              <VideoComponent track={remoteAdminTrack} participantIdentity={"admin"} />
            )}
          </FlipVideo>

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
              <button className="exitBtn"
                onClick={() => {
                room?.removeAllListeners();
                room?.disconnect();
                setRoom?.(undefined);
                }}>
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
                  // status={ag.status}
                  status="진행중"
                  voteType={ag.voteType}
                  isActive={ag.id === activeVotingAgendaId}
                  quorumStatus={0}
                  mode="user"                 // 정족수 퍼센트가 있으면 매핑
                  handleVote={() => openVoteModal(ag)}
                  openResultModal={() => openVoteResult(ag)}
                  isDelegate={false}
                />
              ))}
            </div>
          </div>
        </div>

        {/* 우측: 발언 요청/오디오 */}
        <div className="right-panel">
          <div className="request-panel">
            <h3>발언 요청</h3>
            <div className="request-button-wrapper">
              <button onClick={requestSpeaking}>발언 요청</button>

              {approvedSpeakers.includes(participantName) && (
                <>
                  <p>🎤 발언 중입니다</p>
                  {localAudioTrack && (
                    <AudioComponent
                      track={localAudioTrack}
                      participantIdentity={participantName}
                    />
                  )}
                </>
              )}
            </div>
            
            <div>
              <h4>현재 발언자</h4>
              {/* 현재 발언자 */}
              {approvedSpeakers.length > 0 ? (
                <>
                  <ul>
                    {approvedSpeakers.map((n, i) => (
                      <li key={`ap-${i}`}>🔊 {n}</li>
                    ))}
                  </ul>
                </>
              ): (
                <p>아무도 발언 중이 아닙니다.</p>
              )}
            </div>

            <hr className="admin-divider" />
            <div>
              <h4>발언 요청 목록</h4>
              {speakingRequests.length > 0 ? (
                <>
                  <ul>
                    {speakingRequests.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                </>
              ) : (
                <p>요청 없음</p>
            )}
            </div>
          </div>
        </div>
      </div>

      {/* 모달들 */}
      {isVoteModalOpen && selectedAgenda && (
        <VoteModal
          totalShares={myShares}
          // 컴포넌트 주석: false=통일, true=불통일 → 필요 시 규칙에 맞춰 조정
          isUninomial={selectedAgenda.voteType === "특별결의"}
          onSubmit={(vote) => submitVote(selectedAgenda.id, vote)}
          onClose={() => setVoteModalOpen(false)}
          activeVotingAgendaId = {activeVotingAgendaId}           // ✅ 총회 ID
          agendaID={selectedAgenda.id}   // ✅ 안건 ID 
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
          onReportClick={() => {
            // TODO: 보고서 다운로드/상세 보기
          }}
          onClose={() => setVoteResultOpen(false)}
        />
      )}
    </div>
  );
}

export default ConferenceRoom;
