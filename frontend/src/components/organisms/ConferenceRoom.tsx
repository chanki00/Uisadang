import { useEffect, useState } from "react";
import { ConferenceRoomProps } from "../../types/openvidutype";
import { createLocalAudioTrack, RoomEvent } from "livekit-client";
import axios from "axios";
import VideoComponent from "../molecules/VideoComponent";
import AudioComponent from "../molecules/AudioComponent";
import AgendaCard from '../molecules/AgendaCard';
import VoteModal from '../molecules/VoteModal';
import VoteResult from '../molecules/VoteResult';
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

  const handleOpenVoteModal = (mode: 'owner' | 'proxy' = 'owner') => {
    setVoteMode(mode);
    setVoteModalOpen(true);
  };

  useEffect(() => {
    async function publishAudio() {
      if (room && approvedSpeakers.includes(participantName)) {
        const audioTrack = await createLocalAudioTrack();
        await room.localParticipant.publishTrack(audioTrack);
        console.log("🎤 마이크 트랙 publish 완료");
      }
    }
    publishAudio();
  }, [approvedSpeakers]);

  useEffect(() => {
    if (!room) return;

    const handleData = (payload: Uint8Array) => {
      try {
        const decoded = new TextDecoder().decode(payload);
        const message = JSON.parse(decoded);

        if (message.type === "vote-control") {
          if (message.status === "진행중") {
            console.log(`📩 안건 ${message.agendaId} 투표 시작 수신`);

            // 상태를 '진행중'으로 변경
            setAgendaData(prev =>
              prev.map((agenda) =>
                agenda.id === message.agendaId
                  ? { ...agenda, status: "진행중" }
                  : agenda
              )
            );

            // 투표 버튼 활성화
            setActiveVotingAgendaId(message.agendaId);
          }

          if (message.status === "완료") {
            console.log(`📩 안건 ${message.agendaId} 투표 종료 수신`);

            // 상태를 '완료'로 변경
            setAgendaData(prev =>
              prev.map((agenda) =>
                agenda.id === message.agendaId
                  ? { ...agenda, status: "완료" }
                  : agenda
              )
            );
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
  }, [room, setAgendaData]);

  useEffect(() => {
    async function fetchProxyList() {
      try {
        console.log("✅ useEffect triggered:", { meetingId, userId });
        if (!meetingId || !userId) return;
        const res = await axios.get(`/v1/electronic-proxy/meeting/${meetingId}`);
        const list: any[] = res.data ?? [];
        console.log(res.data);
        // 현재 로그인 사용자가 대리인으로 등록된 위임장(승인 완료)을 찾음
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


  const voteResultTitle = "제1호 의안 - 제41기 재무제표 승인 의 건";
  const voteStats = {
    찬성: 987,
    반대: 201,
    기권: 47,
    total: 1235,
  };
  const voteDetail = {
    totalShares: 1235000,
    participationRate: 100,
    quorumType: "과반수 출석",
    voteEndTime: "2025-01-15 14:32:15",
  };

  return (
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
                    {...agenda} isActive={idx === 0} 
                    handleVote={() => handleOpenVoteModal('owner')}
                    isDelegate = {isDelegate} 
                    handleProxyVote={() => handleOpenVoteModal('proxy')}
                    openResultModal={() => setVoteResultOpen(true)}
                    activeVotingAgendaId={activeVotingAgendaId}
                  />
              ))}
              {isVoteModalOpen && (
                <VoteModal
                  totalShares={
                    voteMode === 'proxy'
                      ? (delegateInfo?.delegatedStocks ?? 0)
                      : 900
                  }
                  isUninomial={true}
                  onClose={() => {
                    setVoteModalOpen(false);
                    setVoteMode(null);
                  }}
                  onSubmit={(votes) => {
                    console.log('제출된 투표:', votes);
                    const payload = {
                      mode: voteMode,
                      proxyId: voteMode === 'proxy' ? delegateInfo?.proxyId : undefined,
                      meetingId,
                      agendaId: activeVotingAgendaId,
                      votes,
                    };
                    console.log('제출된 투표:',payload);

                    setVoteModalOpen(false);
                    setVoteResultOpen(true);
                    setVoteMode(null);
                  }}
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

        {/* 오른쪽: 회의장 텍스트/버튼 영역 */}
        <div className="control-panel">
          {/* 🔴 실시간 정보 영역 */}
          <div className="live-info">
            <h4>실시간 정보</h4>

            {/* 회의 기본 정보 */}
            <div className="meeting-summary">
              <p>제24회 정기 주주총회</p>
              <span>500명 시청중 · 00:30:28 스트리밍 중</span>
            </div>

            {/* 참여율 박스 */}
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
            {/* 현재 발언자 */}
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

            {/* 발언 대기열 */}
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

            {/* 참가자용 요청 버튼 */}
            <div className="request-button-wrapper">
              {!approvedSpeakers.includes(participantName) && (
                <button
                  className="request-btn"
                  onClick={() => {
                    setSpeakingRequests((prev) => {
                      if (prev.includes(participantName)) {
                        // 요청 취소
                        return prev.filter(name => name !== participantName);
                      } else {
                        // 요청 추가
                        return [...prev, participantName];
                      }
                    });
                    console.log(speakingRequests);
                  }}
                >
                  {speakingRequests.includes(participantName) ? "요청 취소" : "요청하기"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConferenceRoom;