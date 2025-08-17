// components/AgendaCard.tsx
import './AgendaCard.css';
import {useState} from 'react';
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
        <article
            className={[
                'conf-agenda-card',
                'v2',
                isActive ? 'active' : '',
                status ? `status-${status}` : ''
            ].join(' ').trim()}
        >
            {/* 헤더 */}
            <header className="ac-header">
                <div className="ac-titles">
                    <h4 className="agenda-title">{title}</h4>
                    <div className="ac-meta">
                        {voteType && <span className="conf-agenda-type">{voteType}</span>}
                        <span className="ac-dot"/>
                        <span className="ac-sub">안건 {id}</span>
                    </div>
                </div>

                <div className="ac-right">
                    {status && (
                        <span
                            className={[
                                'status-badge',
                                isVoting ? 'primary' : isFinished ? 'success' : 'slate'
                            ].join(' ')}
                        >
              {status}
            </span>
                    )}
                    <button
                        className="detail-button"
                        aria-expanded={isOpen}
                        aria-label="상세 열기"
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        ▾
                    </button>
                </div>
            </header>

            {/* 설명 */}
            {description && <p className="ac-desc" title={description}>{description}</p>}

            {/* 펼침 영역 */}
            {isOpen && (
                <div className="ac-detail">
                    {/* 사용자 뷰 */}
                    {mode === "user" && (
                        <div className="user-section">
                            {status === "대기중" && (
                                <p>해당 안건은 투표 예정 시간에 진행될 예정입니다.</p>
                            )}

                            {status === "진행중" && (
                                <div className="user-actions">
                                    <p>정족수 현황: {quorumStatus ?? 0}% 충족</p>
                                    <button onClick={handleVote}>투표하기</button>
                                    {isDelegate && (
                                        <button onClick={handleProxyVote} style={{marginLeft: 8}}>
                                            대리인 투표하기
                                        </button>
                                    )}
                                </div>
                            )}

                            {status === "완료" && (
                                <div>
                                    <h4>투표 결과 요약</h4>
                                    <ul className="result-summary">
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

                    {/* 관리자 뷰 */}
                    {mode === "admin" && (
                        <div className="ac-actions">
                            <button onClick={onStartVote} disabled={!!controlsDisabled || !isWaiting}>
                                투표 시작
                            </button>
                            <button onClick={onEndVote} disabled={!!controlsDisabled || !isVoting}>
                                투표 종료
                            </button>

                            {/* 구분선(기존 인라인 스타일 유지) */}
                            <span
                                style={{width: 1, background: "#e5e7eb", alignSelf: "stretch"}}
                            />

                            {resultRevealed ? (
                                <button onClick={onHideResults} disabled={!!controlsDisabled}>
                                    결과 숨기기
                                </button>
                            ) : (
                                <button onClick={onRevealResults} disabled={!!controlsDisabled || !isFinished}>
                                    결과 공개
                                </button>
                            )}

                            <button onClick={openResultModal}>결과 보기</button>
                        </div>
                    )}
                </div>
            )}
        </article>
    );
};

export default AgendaCard;