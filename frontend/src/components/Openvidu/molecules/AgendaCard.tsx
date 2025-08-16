// components/AgendaCard.tsx
import './AgendaCard.css';
import { useMemo, useState } from 'react';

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
  controlsDisabled?: boolean;
  voted?: boolean;
  voteButtonLabel?: string;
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
  mode,
  onStartVote,
  onEndVote,
  controlsDisabled,
  voted,
  voteButtonLabel
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const isWaiting = status === '대기중';
  const isVoting  = status === '진행중';
  const isFinished = status === '완료';

  // ✅ 퍼센트/절대값 같이 보여주기 위한 가공
  const { sum, agreePct, disagreePct, abstainPct } = useMemo(() => {
    const agree    = voteSummary?.찬성 ?? 0;
    const disagree = voteSummary?.반대 ?? 0;
    const abstain  = voteSummary?.기권 ?? 0;
    const s = Math.max(agree + disagree + abstain, 0);
    const pct = (v: number) => (s > 0 ? Math.round((v / s) * 100) : 0);
    return {
      sum: s,
      agreePct: pct(agree),
      disagreePct: pct(disagree),
      abstainPct: pct(abstain),
    };
  }, [voteSummary]);

  return (
    <div className={`conf-agenda-card ${isActive ? 'active' : ''}`}>
      <div className="agenda-card-header">
        <div className="agenda-title">{title}</div>
        <div className="badge-group">
          {status && <span className="agenda-badge">{status}</span>}
          <button
            className="detail-button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="자세히 보기"
          >
            ⌄
          </button>
        </div>
      </div>

      <div className="agenda-status">
        <div className="agenda-description">{description}</div>
        {voteType && <span className="conf-agenda-type">{voteType}</span>}
      </div>

      {/* 👇 상세 정보 */}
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
                  <button
                    onClick={handleVote}
                    disabled={!!voted || !!controlsDisabled}
                  >
                    {voteButtonLabel ?? "투표하기"}
                  </button>
                  {isDelegate && (
                    <button
                      onClick={handleProxyVote}
                      style={{ marginLeft: 8 }}
                      disabled={!!controlsDisabled}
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
                    <li>
                      찬성: {agreePct}% <small>({(voteSummary?.찬성 ?? 0).toLocaleString()}주)</small>
                    </li>
                    <li>
                      반대: {disagreePct}% <small>({(voteSummary?.반대 ?? 0).toLocaleString()}주)</small>
                    </li>
                    <li>
                      기권: {abstainPct}% <small>({(voteSummary?.기권 ?? 0).toLocaleString()}주)</small>
                    </li>
                  </ul>
                  <button onClick={openResultModal}>투표 결과 보기</button>

                  {/* 선택: 투표자 히스토리 */}
                  {!!voters?.length && (
                    <div className="vote-history">
                      {voters.map((v, i) => (
                        <div key={i} className="voter-row">
                          <span>{v.name}</span>
                          <span>{v.vote}</span>
                          <span>{v.shares.toLocaleString()}주</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ⬇️ 관리자 제어 영역 */}
          {mode === "admin" && (
            <div
              className="admin-controls"
              style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}
            >
              <button onClick={onStartVote} disabled={!isWaiting || !!controlsDisabled}>
                투표 시작
              </button>
              <button onClick={onEndVote} disabled={!isVoting || !!controlsDisabled}>
                투표 종료
              </button>

              <span style={{ width: 1, background: "#e5e7eb", alignSelf: "stretch" }} />

              <button onClick={openResultModal} disabled={!isFinished}>
                결과 보기
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AgendaCard;
