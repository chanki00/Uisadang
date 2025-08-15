// components/AgendaCard.tsx
import './AgendaCard.css';
import { useState } from 'react';
import VoteModal from './VoteModal';

type VoteType = '보통결의' | '특별결의';
type VoteStatus = '대기중' | '진행중' | '완료' | '전체'

interface Props {
  id: number;
  title: string;
  description: string;
  status?: VoteStatus;
  voteType?: VoteType;
  isActive?: boolean;
  voteSummary?: { 찬성: number; 반대: number; 기권: number };
  quorumStatus?: number;
  voters?: { name: string; vote: string; shares: number }[];
  handleVote?: () => void;
  openResultModal?: () => void;
  activeVotingAgendaId?: number | null;
  isDelegate?: boolean;
  handleProxyVote?: () => void; 
  mode?: "admin" | "user";
  resultRevealed?: boolean;
  onStartVote?: () => void;
  onEndVote?: () => void;
  onRevealResults?: () => void;
  onHideResults?: () => void;
  controlsDisabled?: boolean;
}

const AgendaCard = ({
  id,
  title,
  description,
  status,
  voteType,
  isActive,
  voteSummary,
  quorumStatus,
  voters,
  handleVote,
  openResultModal,
  activeVotingAgendaId,
  isDelegate,
  handleProxyVote,

  // ⬇️ 관리자용 props를 추가로 구조분해 (기존 동작 변경 없음)
  mode,
  resultRevealed,
  onStartVote,
  onEndVote,
  onRevealResults,
  onHideResults,
  controlsDisabled,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const isWaiting = status === '대기중';
  const isVoting = status === '진행중';
  const isFinished = status === '완료';

  return (
    <div className={`conf-agenda-card ${isActive ? 'active' : ''}`}>
      <div className="agenda-card-header">
        <div className="agenda-title">{title}</div>
        <div className="badge-group">
            {status && <span className="agenda-badge">{status}</span>}
            <button 
            className="detail-button"
            onClick={() => setIsOpen(!isOpen)}>
            ⌄
            </button>
        </div>
      </div>
      <div className="agenda-status">
        <div className="agenda-description">{description}</div>
        {voteType && <span className="conf-agenda-type">{voteType}</span>}
      </div>

      {/* 👇 여기부터 추가된 조건부 상세 정보 */}
      {isOpen && (
        <>
          {mode === "user" && (
            <div className="agenda-detail">
              {status === "대기중" && (
                <p>해당 안건은 투표 예정 시간에 진행될 예정입니다.</p>
              )}

              {status === "진행중" && (
                <div>
                  <p>정족수 현황: {quorumStatus ?? 0}% 충족</p>
                  <button onClick={handleVote}>투표하기</button>
                  {isDelegate && (
                    <button
                      onClick={handleProxyVote}
                      style={{ marginLeft: 8 }}
                    >
                      대리인 투표하기
                    </button>
                  )}
                </div>
              )}

              {status === "완료" && (
                <div>
                  <h4>투표 결과 요약</h4>
                  <ul>
                    <li>찬성: {voteSummary?.찬성 ?? 0}%</li>
                    <li>반대: {voteSummary?.반대 ?? 0}%</li>
                    <li>기권: {voteSummary?.기권 ?? 0}%</li>
                  </ul>
                  <button onClick={openResultModal}>투표 결과 보기</button>
                  <div className="vote-history">
                    {voters?.map((v, i) => (
                      <div key={i} className="voter-row">
                        <span>{v.name}</span>
                        <span>{v.vote}</span>
                        <span>{v.shares}주</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ⬇️ 추가: 관리자 상세 제어 버튼 묶음 */}
          {mode === "admin" && (
            <div
              className="admin-controls"
              style={{
                marginTop: 12,
                display: "flex",
                gap: 8,
                flexWrap: "wrap"
              }}
            >
              <button
                onClick={onStartVote}
                disabled={!!controlsDisabled || !isWaiting}
              >
                투표 시작
              </button>
              <button
                onClick={onEndVote}
                disabled={!!controlsDisabled || !isVoting}
              >
                투표 종료
              </button>

              {/* 구분선 */}
              <span
                style={{
                  width: 1,
                  background: "#e5e7eb",
                  alignSelf: "stretch"
                }}
              />

              {resultRevealed ? (
                <button
                  onClick={onHideResults}
                  disabled={!!controlsDisabled}
                >
                  결과 숨기기
                </button>
              ) : (
                <button
                  onClick={onRevealResults}
                  disabled={!!controlsDisabled || !isFinished}
                >
                  결과 공개
                </button>
              )}

              <button onClick={openResultModal}>결과 보기</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};


export default AgendaCard;
