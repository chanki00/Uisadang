// ConferenceRoom.tsx
// - 서버 상태 동기화 훅 추가(syncPollState): 늦게 입장해도 각 안건 상태를 '진행중/완료/대기중'으로 보정
// - activeVotingAgendaId 자동 설정
import React, { useEffect, useState } from "react";
import { ConferenceRoomProps } from "../../../types/openvidutype";
import { createLocalAudioTrack, RoomEvent, LocalAudioTrack } from "livekit-client";
import axios from "axios";
import VideoComponent from "../molecules/VideoComponent";
import AudioComponent from "../molecules/AudioComponent";
import AgendaCard from '../molecules/AgendaCard';
import VoteModal from '../molecules/VoteModal';
import VoteResult from '../molecules/VoteResult';
import "./ConferenceRoom.css";
import axiosInstance from '../../../hooks/axiosInstance';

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
    delegatedStocks: number;
    approvedAt?: string | null;
  }>(null);
  const [voteMode, setVoteMode] = useState<null | 'owner' | 'proxy'>(null);
  const [localAudioTrack, setLocalAudioTrack] = useState<LocalAudioTrack>();

  const handleOpenVoteModal = (mode: 'owner' | 'proxy' = 'owner') => {
    setVoteMode(mode);
    setVoteModalOpen(true);
  };

  useEffect(() => {
    if (!room) return;


    const handleData = async (payload: Uint8Array) => {
      try {
        const decoded = new TextDecoder().decode(payload);
        const message = JSON.parse(decoded);

        if (message.type === "vote-control") {
          if (message.status === "진행중") {
            setAgendaData(prev =>
                prev.map((agenda) =>
                    agenda.id === message.agendaId ? { ...agenda, status: "진행중" } : agenda
                )
            );
            setActiveVotingAgendaId(message.agendaId);
          }
          if (message.status === "완료") {
            setAgendaData(prev =>
                prev.map((agenda) =>
                    agenda.id === message.agendaId ? { ...agenda, status: "완료" } : agenda
                )
            );
            if (activeVotingAgendaId === message.agendaId) setActiveVotingAgendaId(null);
          }
        }

        if (message.type === "speech-approved" && message.participant === participantName) {
          setApprovedSpeakers((prev) =>
              prev.includes(message.participant) ? prev : [...prev, message.participant]
          );
        }

        if (message.type === "speech-ended" && message.participant === participantName) {
          setApprovedSpeakers((prev) => prev.filter((n: string) => n !== participantName));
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
  }, [room, participantName, setAgendaData, localAudioTrack, setApprovedSpeakers, activeVotingAgendaId]);

  useEffect(() => {
    async function fetchProxyList() {
      try {
        if (!meetingId || !userId) return;
        const res = await axiosInstance.get(`/v1/electronic-proxy/meeting/${meetingId}`);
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
  }, [approvedSpeakers, participantName, room, localAudioTrack]);

  // 서버 상태 조회로 투표 상태 동기화
  useEffect(() => {
    let cancelled = false;

    async function syncPollState() {
      try {
        const updates = await Promise.all(
            (agendaData ?? []).map(async (a) => {
              try {
                const { data } = await axiosInstance.get(`/v1/poll/state/${a.id}`);
                const serverStatus = (data?.status as 'idle' | 'started' | 'ended') ?? 'idle';
                const mapped =
                    serverStatus === 'started' ? '진행중' :
                        serverStatus === 'ended'   ? '완료'   :
                            '대기중';
                return { id: a.id, status: mapped as '대기중' | '진행중' | '완료' };
              } catch {
                return { id: a.id, status: a.status };
              }
            })
        );

        if (cancelled) return;

        setAgendaData((prev) =>
            prev.map((a) => {
              const found = updates.find(u => u.id === a.id);
              if (!found) return a;
              if (a.status !== found.status) {
                return { ...a, status: found.status };
              }
              return a;
            })
        );

        const active = updates.find(u => u.status === '진행중');
        setActiveVotingAgendaId(active ? active.id : null);
      } catch (e) {
        console.error('투표 상태 동기화 실패:', e);
      }
    }

    if (agendaData && agendaData.length > 0) {
      syncPollState();
      return () => { cancelled = true; };
    }
  }, [agendaData, setAgendaData]);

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
  };

  const voteResultTitle = "제1호 의안 - 제41기 재무제표 승인 의 건";
  const voteStats = { 찬성: 987, 반대: 201, 기권: 47, total: 1235 };
  const voteDetail = {
    totalShares: 1235000,
    participationRate: 100,
    quorumType: "과반수 출석",
    voteEndTime: "2025-01-15 14:32:15",
  };

  return (
      <div className="conf-container">
        <div id="room" style={{ display: "flex", flexDirection: "row", gap: "2rem" }}>
          <div className="left-panel">
            <div className="video-wrapper">
              <div className="video-container">
                {remoteAdminTrack && (
                    <VideoComponent track={remoteAdminTrack} participantIdentity="관리자" />
                )}
              </div>
            </div>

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

                {isVoteModalOpen && (
                    <VoteModal
                        // 주: VoteModal에 agendaId를 넘겨 서버 호출에 사용할 수 있게 함
                        agendaId={activeVotingAgendaId ?? 0}
                        totalShares={voteMode === 'proxy' ? (delegateInfo?.delegatedStocks ?? 0) : 900}
                        isUninomial={true}
                        userId={userId}
                        onClose={() => {
                          setVoteModalOpen(false);
                          setVoteMode(null);
                        }}
                        // onSubmit 콜백은 선택사항(현재 서버 내부에서 처리하면 생략 가능)
                    />
                )}

                {isVoteResultOpen && (
                    <VoteResult
                        title={voteResultTitle}
                        voteStats={voteStats}
                        detail={voteDetail}
                        onClose={() => setVoteResultOpen(false)}
                        onReportClick={() => console.log("상세 보고서 클릭됨")}
                    />
                )}
              </div>
            </div>
          </div>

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
                  <li><span className="name">① 박영희 주주</span><span className="request-time">14:20</span></li>
                  <li><span className="name">② 이민수 주주</span><span className="request-time">14:25</span></li>
                  <li><span className="name">③ 정수민 주주</span><span className="request-time">14:27</span></li>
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
  );
}

export default ConferenceRoom;
