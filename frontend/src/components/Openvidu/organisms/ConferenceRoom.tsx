import { useEffect, useState } from "react";
import { createLocalAudioTrack, LocalAudioTrack, RoomEvent } from "livekit-client";
import { MeetingMeta } from "../../../api/meeting";
import axiosInstance from "../../../hooks/axiosInstance";
import { useUnifiedMeetingSSE } from "../../../hooks/useUnifiedMeetingSSE";
import { usePollState } from "../../../hooks/useAttendanceRate";
import { ConferenceRoomProps } from "../../../types/openvidutype";
import VideoComponent from "../molecules/VideoComponent";
import AudioComponent from "../molecules/AudioComponent";
import AgendaWithQuorum from "../molecules/AgendaWithQuorum";
import AttendanceWidget from "../molecules/AttendanceWidget";
import VoteModal from "../molecules/VoteModal";
import VoteResult from "../molecules/VoteResult";
import FlipVideo from "../atoms/FoldVideo";
import "./ConferenceRoom.css";

function injectStateToSSE(agendaId: number, status: string, result: any) {
  const evt = {
    type: "bootstrap",              // 자유로운 라벨 (mapStatus가 status로 판단)
    payload: {
      agendaId,                     // 숫자/문자 모두 허용
      status,                       // "started" | "ended" | "시작" | "종료" 등
      result,                       // { 찬성/반대/기권 ... } 형태
    },
  };
  window.dispatchEvent(
    new MessageEvent("message", { data: JSON.stringify(evt) })
  );
}

const votedKey = (meetingId: number|undefined|null, agendaId: number, userId: number) =>
  `voted:${meetingId ?? 0}:${agendaId}:${userId}`;
const getLocalVoted = (meetingId: number|undefined|null, agendaId: number, userId: number) =>
  localStorage.getItem(votedKey(meetingId, agendaId, userId)) === "1";
const setLocalVoted = (meetingId: number|undefined|null, agendaId: number, userId: number) =>
  localStorage.setItem(votedKey(meetingId, agendaId, userId), "1");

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
  meetingMeta 
}: ConferenceRoomProps & { roomId: number; userId: number; meetingMeta: MeetingMeta | null; }) {
  const [activeTab, setActiveTab] = useState<"전체" | VoteStatus>("전체");
  const [localAudioTrack, setLocalAudioTrack] = useState<LocalAudioTrack>();
  const [isVoteModalOpen, setVoteModalOpen] = useState(false);
  const [isVoteResultOpen, setVoteResultOpen] = useState(false);
  const [selectedAgenda, setSelectedAgenda] = useState<AgendaUI | null>(null);
  const [activeVotingAgendaId, setActiveVotingAgendaId] = useState<number | null>(null);
  const [resultTarget, setResultTarget] = useState<AgendaUI | null>(null);
  const [resultData, setResultData] = useState<{ 찬성: number; 반대: number; 기권: number } | null>(null);
  const [sseLogs, setSseLogs] = useState<string[]>([]);
  const pushLog = (s: string) =>
    setSseLogs((l) => [s, ...l].slice(0, 50)); 
  const [myShares, setMyShares] = useState<number>(0);
  const [myVoteInfoByAgenda, setMyVoteInfoByAgenda] =
  useState<Record<number, { voting: number; splitVoteYn: boolean; votedYn: boolean }>>({});
  const { agendaData: liveData, connectionStatus } = useUnifiedMeetingSSE(meetingMeta?.id ?? 0);
  
  // ✅ 공용 헬퍼
  const liveSnap = (id: number) => liveData[id];
  const toNum = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };
  const liveResult = (id: number) => liveSnap(id)?.result ?? {};
  const liveSummary = (id: number) => {
    const r = liveResult(id) as Record<string, unknown>;
    const agree    = toNum(r["찬성"] ?? r["agree"]);
    const disagree = toNum(r["반대"] ?? r["disagree"]);
    const abstain  = toNum(r["기권"] ?? r["abstain"]);
    return { 찬성: agree, 반대: disagree, 기권: abstain, total: agree + disagree + abstain };
  };
  const liveQuorumPct = (id: number) => {
    const r = liveResult(id) as Record<string, unknown>;
    const attend = toNum(r["attendStocks"] ?? r["attend"] ?? r["attend_shares"] ?? r["출석주식"]);
    const total  = toNum(meetingMeta?.totalStocks ?? 0);
    return total > 0 && attend > 0 ? Math.round((attend / total) * 100) : undefined;
  };

  useEffect(() => {
    const list = (agendaData as AgendaUI[]) ?? [];
    if (!list.length) return;

    let cancelled = false;
    (async () => {
      try {
        await Promise.all(
          list.map(async (ag) => {
            try {
              const { data } = await axiosInstance.get(`/v1/poll/state/${ag.id}`);
              // 예시 응답: { agendaId: 35, status: "started", result: { "찬성": "180000", ... } }
              if (!cancelled) {
                injectStateToSSE(ag.id, data?.status, data?.result);
              }
            } catch (e) {
              console.warn("[bootstrap] state fetch failed for", ag.id, e);
            }
          })
        );
      } catch {}
    })();

    return () => {
      cancelled = true;
    };
    // meetingMeta.id, agendaData(배열) 변경 시에만
  }, [meetingMeta?.id, agendaData]);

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
  const isVoted = (agendaId: number) =>
    !!myVoteInfoByAgenda[agendaId]?.votedYn ||
    getLocalVoted(meetingMeta?.id, agendaId, userId);

  const submitVote = async (
    agendaId: number,
    voteData: { 찬성: number; 반대: number; 기권: number }
  ) => {
    try {
      // ✅ 서버 제출은 이미 VoteModal에서 끝났으므로 여기서는 상태만 즉시 반영
      setMyVoteInfoByAgenda((prev) => ({
        ...prev,
        [agendaId]: {
          ...(prev[agendaId] ?? { voting: myShares, splitVoteYn: false }),
          votedYn: true, // ← 버튼 라벨/비활성화에 쓰일 값
        },
      }));
      setLocalVoted(meetingMeta?.id, agendaId, userId);
    } finally {
      // 모달은 VoteModal에서 onClose로 닫으니, 아래는 선택(중복 닫힘 방지 위해 제거 권장)
      // setVoteModalOpen(false);
    }
  };

  const filteredAgenda = (agendaData as AgendaUI[]).filter((a) => (activeTab === "전체" ? true : a.status === activeTab));
  const { data: poll } = usePollState(resultTarget?.id);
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
                            if (myVoteInfoByAgenda[ag.id]?.votedYn) return;
                            openVoteModal(ag);
                        }}
                        voted={Boolean(myVoteInfoByAgenda[ag.id]?.votedYn)}
                        voteButtonLabel={myVoteInfoByAgenda[ag.id]?.votedYn ? "투표 완료" : "투표하기"}
                        openResultModal={() => openResultModal(ag)}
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
              <div>
                  <AttendanceWidget
                      meetingId={meetingMeta?.id ?? 0}
                      totalStocks={meetingMeta?.totalStocks ?? 0}
                  />
              </div>
          </div>
        </div>
      </div>

      {isVoteModalOpen && selectedAgenda && (
        <VoteModal
          agendaId = {selectedAgenda.id}
          title = {selectedAgenda.title}
          description={selectedAgenda.description}
          totalShares={myShares}
          isUninomial={selectedAgenda.voteType === "특별결의"}
          onSubmit={(vote) => submitVote(selectedAgenda.id, vote)}
          onClose={() => setVoteModalOpen(false)}
        />
      )}
      {isVoteResultOpen && resultTarget && (
        <VoteResult
          title={resultTarget.title}
          voteStats={(() => {
            const live = liveSummary(resultTarget.id);
            const fallback = {
              찬성: toNum(poll?.counts.agree),
              반대: toNum(poll?.counts.disagree),
              기권: toNum(poll?.counts.abstain),
              total: toNum(poll?.total),
            };
            return {
              찬성: live.찬성 || fallback.찬성,
              반대: live.반대 || fallback.반대,
              기권: live.기권 || fallback.기권,
              total: (live.total || fallback.total),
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

export default ConferenceRoom;
