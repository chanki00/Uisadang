import { useEffect, useState } from "react";
import axios from "axios";
import {
  createLocalAudioTrack,
  LocalAudioTrack,
  Room,
  RoomEvent,
} from "livekit-client";
import VideoComponent from "../molecules/VideoComponent";
import AudioComponent from "../molecules/AudioComponent";
import AgendaCard from "../molecules/AgendaCard";
import VoteModal from "../molecules/VoteModal";
import VoteResult from "../molecules/VoteResult";
import FlipVideo from "../atoms/FoldVideo";
import { ConferenceRoomProps } from "../../../types/openvidutype";
import "./ConferenceRoom.css";

type ApiAgenda = {
  id: number;
  meetingId: number;
  title: string;
  description: string;
  type: "보통결의" | "특별결의";
  // DB에는 status가 없다고 했으므로 제외
};

type AgendaUI = {
  id: number;
  title: string;
  description: string;
  voteType: "보통결의" | "특별결의";
  status: "대기중" | "진행중" | "완료";
};

type VoteStatusMap = Record<number, "대기중" | "진행중" | "완료">;

type SpeakingRequest = {
  id: number;
  shareholderId: number;
  meetingId: number;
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
  meetingId,
  userId,
}: ConferenceRoomProps & { meetingId: number; userId: number }) {
  const [activeTab, setActiveTab] =
    useState<"전체" | "대기중" | "진행중" | "완료">("전체");
  const [localAudioTrack, setLocalAudioTrack] = useState<LocalAudioTrack>();
  const [isVoteModalOpen, setVoteModalOpen] = useState(false);
  const [isVoteResultOpen, setVoteResultOpen] = useState(false);

  // ─────────────────────────────
  // 1) 안건 목록(DB) + 투표상태(REDIS) 초기화
  // ─────────────────────────────
  useEffect(() => {
    if (!meetingId) return;
    let alive = true;

    async function fetchAgendasAndStatus() {
      try {
        // 1) DB에서 안건 목록
        const { data } = await axios.get<ApiAgenda[]>(
          `/v1/agenda/meeting/${meetingId}`,
          { withCredentials: true, timeout: 15000 }
        );
        const agendas: AgendaUI[] = (Array.isArray(data) ? data : []).map((a) => ({
          id: a.id,
          title: a.title,
          description: a.description,
          voteType: a.type,
          status: "대기중", // 기본값
        }));

        // 2) (선택) REDIS에 저장된 투표 상태 맵을 한 번에 조회
        //    백엔드에 다음 두 형태 중 하나가 있으면 사용:
        //    GET /v1/vote/status/meeting/{meetingId}
        //    or GET /v1/agenda/{meetingId}/vote-status
        let map: VoteStatusMap | null = null;
        try {
          const resp =
            (await axios.get<VoteStatusMap>(
              `/v1/vote/status/meeting/${meetingId}`,
              { withCredentials: true, timeout: 8000 }
            ).catch(() => null)) ||
            (await axios
              .get<VoteStatusMap>(`/v1/agenda/${meetingId}/vote-status`, {
                withCredentials: true,
                timeout: 8000,
              })
              .catch(() => null));

          map = resp?.data ?? null;
        } catch {
          map = null;
        }

        // 3) 맵이 있으면 병합, 없으면 기본값(대기중) 유지
        const merged = agendas.map((ag) => ({
          ...ag,
          status: map?.[ag.id] ?? "대기중",
        }));

        if (!alive) return;
        setAgendaData(merged);
      } catch (e) {
        console.error("안건/투표상태 초기화 실패:", e);
      }
    }

    fetchAgendasAndStatus();
    return () => {
      alive = false;
    };
  }, [meetingId, setAgendaData]);

  // ─────────────────────────────
  // 2) LiveKit 데이터 메시지 수신
  //    - 투표 상태 제어
  //    - 발언 승인/종료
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
        }

        if (
          message.type === "speech-approved" &&
          message.participant === participantName
        ) {
          if (!approvedSpeakers.includes(participantName)) {
            setApprovedSpeakers([...approvedSpeakers, participantName]);
          }
        }

        if (
          message.type === "speech-ended" &&
          message.participant === participantName
        ) {
          setApprovedSpeakers(
            approvedSpeakers.filter((n) => n !== participantName)
          );
        }
      } catch (e) {
        console.error("📛 DataReceived 처리 실패:", e);
      }
    };

    room.on(RoomEvent.DataReceived, handleData);
    return () => {
      room.off(RoomEvent.DataReceived, handleData);
    };
  }, [
    room,
    participantName,
    approvedSpeakers,
    setApprovedSpeakers,
    setAgendaData,
  ]);

  // 발언 승인 여부에 따라 마이크 ON/OFF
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

  // 발언 요청 생성
  const requestSpeaking = async () => {
    if (!meetingId || !userId) return;
    try {
      const { data } = await axios.post<SpeakingRequest>(
        `/v1/speaking-request/${meetingId}`,
        { shareholderId: userId }, // 세션 인증이면 생략 가능
        { withCredentials: true, timeout: 15000 }
      );

      if (!speakingRequests.includes(participantName)) {
        setSpeakingRequests([...speakingRequests, participantName]);
      }

      if (room) {
        const payload = {
          type: "speaking-request",
          participant: participantName,
          requestId: data.id,
          meetingId,
          shareholderId: userId,
          at: new Date().toISOString(),
        };
        await room.localParticipant.publishData(
          new TextEncoder().encode(JSON.stringify(payload)),
          { reliable: true }
        );
      }

      alert("발언 요청이 접수되었습니다.");
    } catch (e: any) {
      console.error("발언 요청 실패:", e);
      alert(e?.response?.data?.message ?? "발언 요청 중 오류가 발생했습니다.");
    }
  };

  // 탭 필터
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
              <VideoComponent
                track={remoteAdminTrack}
                participantIdentity={"admin"}
              />
            )}
          </FlipVideo>

          <div className="agenda-section">
            <div className="tabRow">
              <div className="tab-container">
                {["전체", "대기중", "진행중", "완료"].map((label) => (
                  <button
                    key={label}
                    className={`tab-btn ${
                      activeTab === label ? "active" : ""
                    }`}
                    onClick={() =>
                      setActiveTab(label as "전체" | "대기중" | "진행중" | "완료")
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="vote-actions">
                <button onClick={() => setVoteModalOpen(true)}>투표하기</button>
                <button onClick={() => setVoteResultOpen(true)}>
                  결과 확인
                </button>
              </div>
            </div>

            <div className="agenda-grid">
              {filteredAgenda.map((ag) => (
                <AgendaCard key={ag.id} agenda={ag} />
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

            {speakingRequests.length > 0 && (
              <>
                <h4>대기열</h4>
                <ul>
                  {speakingRequests.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>

      {isVoteModalOpen && (
        <VoteModal onClose={() => setVoteModalOpen(false)} />
      )}
      {isVoteResultOpen && (
        <VoteResult onClose={() => setVoteResultOpen(false)} />
      )}
    </div>
  );
}

export default ConferenceRoom;
