import { useEffect, useState } from "react";
import { ConferenceRoomProps } from "../../../types/openvidutype";
import { createLocalAudioTrack, RoomEvent, LocalAudioTrack } from "livekit-client";
import axios from "axios";

// [STEP 1] PollKit import (Provider/Context/SSE/API/결과뷰)
import { PollProvider, usePoll } from '../../Poll/PollContext';
import { usePollSSE } from '../../Poll/usePollSSE';
import { fetchPollState, submitVote } from '../../Poll/api';
// (참고) PollResult를 쓰고 싶으면 import 해서 우측 패널에 렌더해도 됩니다.
// import PollResult from '../../Poll/components/PollResult';

import VideoComponent from "../molecules/VideoComponent";
import AudioComponent from "../molecules/AudioComponent";
import AgendaCard from '../molecules/AgendaCard';
import VoteModal from '../../Poll/VoteModal';
import VoteResult from '../../Poll/VoteResult';
import "./ConferenceRoom.css";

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
  userId
}: ConferenceRoomProps & { meetingId: number; userId: number }) {
  const [activeTab, setActiveTab] = useState<'전체' | '대기중' | '진행중' | '완료'>('전체');
  const [roomName, setRoomName] = useState("TestRoom");
  const [isVoteModalOpen, setVoteModalOpen] = useState(false);
  const [isVoteResultOpen, setVoteResultOpen] = useState(false);
  const [activeVotingAgendaId, setActiveVotingAgendaId] = useState<number | null>(null);
  const [isDelegate, setIsDelegate] = useState(false);
  const [delegateInfo, setDelegateInfo] = useState<null | {
    proxyId: number;
    delegatedStocks: number;   // 위임받은 주식수
    approvedAt?: string | null; // 승인일(승인 여부 판단용)
  }>(null);
  const [voteMode, setVoteMode] = useState<null | 'owner' | 'proxy'>(null);
  const [localAudioTrack, setLocalAudioTrack] = useState<LocalAudioTrack>();

  const handleOpenVoteModal = (mode: 'owner' | 'proxy' = 'owner') => {
    setVoteMode(mode);
    setVoteModalOpen(true);
  };

  // [STEP 2] PollContext 사용
  const { dispatch, state: pollState } = usePoll();

  // [STEP 3] 진행 중인 안건에 대해 SSE 구독
  usePollSSE(activeVotingAgendaId ?? undefined);

  // [STEP 4] 모달이 열릴 때 1회 상태 동기화 (hydrate)
  useEffect(() => {
    if (!isVoteModalOpen || !activeVotingAgendaId) return;
    (async () => {
      const data = await fetchPollState(activeVotingAgendaId);
      dispatch({ type: 'hydrate', payload: data });
    })();
  }, [isVoteModalOpen, activeVotingAgendaId, dispatch]);

  // [STEP 5] (SSE 방식으로 전환) — DataPacket로 받던 vote-control 제거
  //          발언(speech) 관련 DataPacket은 유지
  useEffect(() => {
    if (!room) return;

    const handleData = async (payload: Uint8Array) => {
      try {
        const decoded = new TextDecoder().decode(payload);
        const message = JSON.parse(decoded);

        // ✅ (투표 제어는 SSE로 전환했으므로 제거)
        // if (message.type === "vote-control") { ... }  ← 전부 삭제

        // 🔸 발언 승인 처리 (유지)
        if (message.type === "speech-approved" && message.participant === participantName) {
          console.log(`🎤 ${participantName} 발언 승인 수신 → 마이크 켜기`);
          setApprovedSpeakers([...approvedSpeakers, message.participant]);
        }

        if (message.type === "speech-ended" && message.participant === participantName) {
          console.log(`🛑 ${participantName} 발언 종료 수신 → 마이크 끄기`);
          setApprovedSpeakers(approvedSpeakers.filter(n => n !== participantName));

          if (localAudioTrack instanceof LocalAudioTrack) {
            await room.localParticipant.unpublishTrack(localAudioTrack);
            localAudioTrack.stop();
            setLocalAudioTrack(undefined);
          }
        }
      } catch (err) {
        console.error("📛 데이터 수신 오류", err);
      }
    };

    room.on(RoomEvent.DataReceived, handleData);
    return () => {
      room.off(RoomEvent.DataReceived, handleData);
    };
  }, [room, participantName, approvedSpeakers, setApprovedSpeakers, localAudioTrack]);

  // [STEP 6] (핵심) SSE로 받은 pollState를 UI 상태에 반영
  //   - start 수신 시: 해당 agendaId를 '진행중'으로, activeVotingAgendaId 설정
  //   - update 수신 시: 집계는 PollContext에 들어있고, 필요 시 파생 UI만 업데이트
  //   - end 수신 시: 해당 agendaId를 '완료'로, activeVotingAgendaId 해제(원하면 유지)
  useEffect(() => {
    const id = pollState.agendaId;
    if (!id) return;

    if (pollState.status === 'running') {
      // 진행중 반영
      setActiveVotingAgendaId(id);
      setAgendaData(prev =>
        prev.map(ag => ag.id === id ? { ...ag, status: '진행중' } : ag)
      );
    }

    if (pollState.status === 'ended') {
      setAgendaData(prev =>
        prev.map(ag => ag.id === id ? { ...ag, status: '완료' } : ag)
      );
      // 진행 중 안건 종료시 선택: 해제하거나 유지
      setActiveVotingAgendaId(null);
    }
  }, [pollState.status, pollState.agendaId, setAgendaData]);

  // 기존: 전자위임장 목록 (그대로 유지)
  useEffect(() => {
    async function fetchProxyList() {
      try {
        if (!meetingId || !userId) return;
        const res = await axios.get(`/v1/electronic-proxy/meeting/${meetingId}`);
        const list: any[] = res.data ?? [];
        const myProxy = list.find((p) => p?.delegateId === userId && (p?.approvedAt ?? null));
        if (myProxy) {
          setIsDelegate(true);
          setDelegateInfo({
            proxyId: myProxy.id,
            delegatedStocks: Number(myProxy.delegatedStocks ?? 0),
            approvedAt: myProxy.approvedAt,
          });
        } else {
          setIsDelegate(false);
          setDelegateInfo(null);
        }
      } catch (e) {
        console.error("전자위임장 조회 실패:", e);
      }
    }
    fetchProxyList();
  }, [meetingId, userId]);

  // 🧠 발언 승인된 경우 마이크 자동 켜기 (그대로 유지)
  useEffect(() => {
    async function handleMic() {
      const isApproved = approvedSpeakers.includes(participantName);
      if (room && isApproved && !localAudioTrack) {
        const micTrack = await createLocalAudioTrack();
        await room.localParticipant.publishTrack(micTrack);
        setLocalAudioTrack(micTrack);
      }

      if (room && !isApproved && localAudioTrack) {
        room.localParticipant.unpublishTrack(localAudioTrack);
        localAudioTrack.stop();
        setLocalAudioTrack(undefined);
      }
    }
    handleMic();
  }, [approvedSpeakers, room, participantName, localAudioTrack]);

  const requestSpeaking = async () => {
    if (!room) return;
    const message = {
      type: "speaking-request",
      participant: participantName,
      time: new Date().toISOString(),
    };
    const encoder = new TextEncoder();
    const encoded = encoder.encode(JSON.stringify(message));
    await room.localParticipant.publishData(encoded, { reliable: true });
    console.log("📨 발언 요청 전송:", message);
  };

  const voteResultTitle = "제1호 의안 - 제41기 재무제표 승인 의 건";
  const voteStats = { 찬성: 987, 반대: 201, 기권: 47, total: 1235 };
  const voteDetail = {
    totalShares: 1235000,
    participationRate: 100,
    quorumType: "과반수 출석",
    voteEndTime: "2025-01-15 14:32:15",
  };

  // [STEP 7] 페이지 루트를 PollProvider로 감싼다 (이미 적용되어 있었음)
  return (
    <PollProvider>
      <div className="conf-container">
        <div id="room" style={{ display: "flex", flexDirection: "row", gap: "2rem" }}>
          {/* 왼쪽: 영상 + 안건 */}
          <div className="left-panel">
            {/* 영상 */}
            <div className="video-wrapper">
              <div className="video-container">
                {remoteAdminTrack && (
                  <VideoComponent track={remoteAdminTrack} participantIdentity="관리자" />
                )}
              </div>
            </div>

            {/* 탭 + 안건 카드 */}
            <div className="agenda-section">
              <div className="tabRow">
                <div className="tab-container">
                  {["전체", "대기중", "진행중", "완료"].map((label) => (
                    <button
                      key={label}
                      className={`tab-btn ${activeTab === label ? "active" : ""}`}
                      onClick={() => setActiveTab(label as typeof activeTab)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button className="exitBtn">회의장 나가기</button>
              </div>

              <div className="agenda-list">
                {agendaData
                  .filter((agenda) => activeTab === '전체' || agenda.status === activeTab)
                  .map((agenda, idx) => (
                    <AgendaCard 
                      key={agenda.id}
                      {...agenda}
                      isActive={idx === 0}
                      handleVote={() => handleOpenVoteModal('owner')}
                      isDelegate={isDelegate}
                      handleProxyVote={() => handleOpenVoteModal('proxy')}
                      openResultModal={() => setVoteResultOpen(true)}
                      activeVotingAgendaId={activeVotingAgendaId}
                    />
                ))}

                {/* [STEP 8] 투표 모달에서 submitVote 사용 */}
                {isVoteModalOpen && activeVotingAgendaId && (
                  <VoteModal
                    agendaId={activeVotingAgendaId}
                    meetingId={meetingId}
                    memberId={userId}
                    open={isVoteModalOpen}
                    onClose={() => {
                      setVoteModalOpen(false);
                      setVoteMode(null);
                    }}
                  />
                )}

                {isVoteResultOpen && (
                  <div style={{ marginTop: 16 }}>
                    <VoteResult />
                    <div style={{ marginTop: 8, textAlign: 'right' }}>
                      <button onClick={() => setVoteResultOpen(false)}>닫기</button>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>

          {/* 오른쪽: 회의장 텍스트/버튼 영역 */}
          <div className="control-panel">
            <div className="live-info">
              <h4>실시간 정보</h4>
              <div className="meeting-summary">
                <p>제24회 정기 주주총회</p>
                <span>500명 시청중 · 00:30:28 스트리밍 중</span>
              </div>

              <div className="attendance-box">
                <h5>실시간 참여 현황</h5>
                <div className="stat-row">
                  <span>참여율</span>
                  <span className="percent">76.5%</span>
                </div>
                <div className="stat-row">
                  <span className="subtext">출석 주식 수</span>
                  <span className="subtext">765,000 / 1,000,000주</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: "76.5%" }}></div>
                </div>
              </div>

              {/* 원하면 여기 PollResult를 붙여 실시간 집계 UI로 대체 가능 */}
              {/* <div style={{ marginTop: 16 }}><PollResult /></div> */}
            </div>

            <div className="speaker-control">
              <h4>발언 요청</h4>
              <div className="current-speaker">
                <div className="section-header">
                  <h4>현재 발언자</h4>
                  <span className="section-badge">🔴 발언 중</span>
                </div>
                <div className="current-speaker-info">
                  <strong>김철수 대표이사</strong><br />
                  발언 시작: 14:23 | 경과 시간: 5분 12초
                </div>
              </div>

              <div className="waiting-list">
                <div className="section-header">
                  <h4>발언 대기열</h4>
                  <span className="section-badge">3명 대기</span>
                </div>
                <ul className="waiting-list">
                  <li>
                    <span className="name">① 박영희 주주</span>
                    <span className="request-time">14:20</span>
                  </li>
                  <li>
                    <span className="name">② 이민수 주주</span>
                    <span className="request-time">14:25</span>
                  </li>
                  <li>
                    <span className="name">③ 정수민 주주</span>
                    <span className="request-time">14:27</span>
                  </li>
                </ul>
              </div>

              <div className="request-button-wrapper">
                <button onClick={requestSpeaking}>발언 요청</button>
                {approvedSpeakers.includes(participantName) && (
                  <>
                    <p>🎤 발언 중입니다</p>
                    {localAudioTrack && (
                      <AudioComponent track={localAudioTrack} participantIdentity={participantName} />
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PollProvider>
  );
}

export default ConferenceRoom;
