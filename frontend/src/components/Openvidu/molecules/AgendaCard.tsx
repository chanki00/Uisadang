// components/AgendaCard.tsx
import "./AgendaCard.css";
import { useState, useMemo } from "react";
import Badge from "../atoms/resultBadge";

type VoteType = "보통결의" | "특별결의";
type VoteStatus = "대기중" | "진행중" | "완료" | "전체";

interface Props {
    id: number;
    roomid: number;
    title: string;
    description: string;
    status?: VoteStatus;
    voteType?: VoteType;
    isActive?: boolean;

    // (구 흐름) 한국어 키
    voteSummary?: { 찬성: number; 반대: number; 기권: number };
    // (신 흐름) 영어 키
    result?: { agree?: number; disagree?: number; abstain?: number };
    voteTotal?: number;

    /** 실시간 정족수 계산을 위해 부모가 주는 값(있으면 사용) */
    attendStocks?: number; // 출석 주식수
    totalStocks?: number;  // 총 의결 주식수

    /** 백분율만 알고 있을 때 폴백 (0~100) */
    quorumStatus?: number;

    voters?: { name: string; vote: string; shares: number }[];

    // 사용자/관리자 액션
    handleVote?: () => void;
    openResultModal?: () => void; // 유지 (사용 안 해도 OK)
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

const Gauge: React.FC<{
    label: string;
    percent?: number;       // 0~1
    threshold: number;      // 0~1
    detail?: string;
    stack?: Array<{ value: number; color: string; label: string }>; // value는 0~1
}> = ({ label, percent = 0, threshold, detail, stack }) => {
    const main = stack?.[0]?.value ?? percent;
    const pct = Math.round(Math.max(0, Math.min(1, main)) * 100);
    const thr = Math.round(Math.max(0, Math.min(1, threshold)) * 100);

    let accLeft = 0;
    const segments =
        stack?.map((s, i) => {
            const v = Math.max(0, Math.min(1, s.value));
            const w = v * 100;
            const seg = { left: accLeft, width: w, color: s.color, label: s.label, key: i };
            accLeft += w;
            return seg;
        }) ?? [];

    return (
        <div style={{ marginTop: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, alignItems: "center" }}>
                <strong>{label}</strong>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {detail && <span style={{ fontSize: 12, color: "#6b7280" }}>{detail}</span>}
                    {stack ? (
                        <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: "#374151" }}>
                            {stack.map((s, i) => (
                                <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: s.color }} />
                                    {s.label}
                </span>
                            ))}
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: "#111827" }} />
                기준 {thr}%
              </span>
                        </div>
                    ) : (
                        <span style={{ fontSize: 12, color: "#6b7280" }}>기준 {thr}%</span>
                    )}
                </div>
            </div>

            <div style={{ position: "relative", height: 10, borderRadius: 6, background: "#f3f4f6", overflow: "hidden" }}>
                {stack ? (
                    segments.map((seg) => (
                        <div
                            key={seg.key}
                            style={{
                                position: "absolute",
                                left: `${seg.left}%`,
                                width: `${seg.width}%`,
                                height: "100%",
                                background: seg.color,
                                transition: "left .3s, width .3s",
                            }}
                        />
                    ))
                ) : (
                    <div style={{ width: `${pct}%`, height: "100%", background: "#3b82f6", transition: "width .3s" }} />
                )}
                <div
                    style={{
                        position: "absolute",
                        left: `${Math.min(100, thr)}%`,
                        top: 0,
                        bottom: 0,
                        width: 2,
                        background: "#111827",
                    }}
                />
            </div>

            <div style={{ marginTop: 4, fontSize: 12, color: "#374151" }}>{pct}%</div>
        </div>
    );
};

const AgendaCard = ({
                        id,
                        roomid,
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
                        voteButtonLabel,
                        result,
                        voteTotal,
                        attendStocks,
                        totalStocks,
                    }: Props) => {
    const [isOpen, setIsOpen] = useState(false);

    // 상태 플래그
    const isWaiting = status === "대기중";
    const isVoting = status === "진행중";
    const isFinished = status === "완료";

    // ✅ 결과값 통합(한글/영문 키 모두 수용)
    const agree = (result?.agree ?? voteSummary?.찬성 ?? 0) | 0;
    const disagree = (result?.disagree ?? voteSummary?.반대 ?? 0) | 0;
    const abstain = (result?.abstain ?? voteSummary?.기권 ?? 0) | 0;
    const totalVoteCount =
        (typeof voteTotal === "number" ? voteTotal : agree + disagree + abstain) | 0;

    // ✅ 정족수(출석률) 계산: 주식수 기반 → 없으면 퍼센트 기반(quorumStatus)로 폴백
    const aStocks = attendStocks ?? 0;
    const tStocks = totalStocks ?? 0;
    const attendanceRateNum = useMemo(() => {
        if (tStocks > 0) return aStocks / tStocks;                   // 0~1
        if (typeof quorumStatus === "number") return quorumStatus / 100;
        return 0;
    }, [aStocks, tStocks, quorumStatus]);

    // ✅ 의결(찬성률)
    const decisionRate = useMemo(
        () => (totalVoteCount > 0 ? agree / totalVoteCount : 0),
        [agree, totalVoteCount]
    );

    // ✅ 기준치
    const attendanceThreshold = voteType === "특별결의" ? 1 / 3 : 1 / 4;
    const decisionThreshold = voteType === "특별결의" ? 2 / 3 : 1 / 2;

    // ✅ 버튼 비활성화 조건 (중복투표/관리자 제어 방지)
    const voteDisabled = !!voted || !!controlsDisabled || !isVoting;

    return (
        <div className={`conf-agenda-card ${isActive ? "active" : ""}`}>
            <div className="agenda-card-header">
                <div className="agenda-title">{title}</div>
                <div className="badge-group">
                    {status && <span className="agenda-badge">{status}</span>}
                    <button className="detail-button" onClick={() => setIsOpen(!isOpen)}>⌄</button>
                </div>
            </div>

            <div className="agenda-status">
                <div className="agenda-description">{description}</div>
                {voteType && <span className="conf-agenda-type">{voteType}</span>}
            </div>

            {isOpen && (
                <>
                    {mode === "user" && (
                        <div className="agenda-detail">
                            {isWaiting && <p>해당 안건은 투표 예정 시간에 진행될 예정입니다.</p>}

                            {isVoting && (
                                <div>
                                    <div style={{ marginTop: 8 }}>
                                        <Gauge
                                            label="의사 정족수"
                                            percent={attendanceRateNum}
                                            threshold={attendanceThreshold}
                                            detail={
                                                tStocks > 0
                                                    ? `출석 ${aStocks.toLocaleString()} / 의결 ${tStocks.toLocaleString()}주`
                                                    : `출석률 ${(attendanceRateNum * 100).toFixed(0)}%`
                                            }
                                        />
                                        <Gauge
                                            label="의결 정족수"
                                            threshold={decisionThreshold}
                                            detail={`찬성 ${agree.toLocaleString()} / 총 ${totalVoteCount.toLocaleString()}`}
                                            stack={[
                                                { value: totalVoteCount > 0 ? agree / totalVoteCount : 0, color: "#3b82f6", label: "찬성" },
                                                { value: totalVoteCount > 0 ? disagree / totalVoteCount : 0, color: "#ef4444", label: "반대" },
                                                { value: totalVoteCount > 0 ? abstain / totalVoteCount : 0, color: "#9ca3af", label: "기권" },
                                            ]}
                                        />
                                    </div>

                                    <ul style={{ marginTop: 8 }}>
                                        <li>찬성: {agree.toLocaleString()}주</li>
                                        <li>반대: {disagree.toLocaleString()}주</li>
                                        <li>기권: {abstain.toLocaleString()}주</li>
                                        <li>총투표: {totalVoteCount.toLocaleString()}주</li>
                                    </ul>

                                    <button onClick={handleVote} disabled={voteDisabled}>
                                        {voteButtonLabel ?? (voted ? "투표 완료" : "투표하기")}
                                    </button>
                                    {isDelegate && (
                                        <button onClick={handleProxyVote} style={{ marginLeft: 8 }} disabled={!!controlsDisabled}>
                                            대리인 투표하기
                                        </button>
                                    )}
                                </div>
                            )}

                            {isFinished && (
                                <div>
                                    <h4>
                                        투표 결과
                                        {attendanceRateNum >= attendanceThreshold && totalVoteCount > 0 && agree / totalVoteCount >= decisionThreshold ? (
                                            <Badge label="가결" color="#16a34a" /> // 초록색
                                        ) : (
                                            <Badge label="부결" color="#ef4444" /> // 빨간색
                                        )}
                                    </h4>
                                    <div style={{ marginTop: 8 }}>
                                        <Gauge
                                            label="의사 정족수"
                                            percent={attendanceRateNum}
                                            threshold={attendanceThreshold}
                                            detail={
                                                tStocks > 0
                                                    ? `출석 ${aStocks.toLocaleString()} / 의결 ${tStocks.toLocaleString()}주`
                                                    : `출석률 ${(attendanceRateNum * 100).toFixed(0)}%`
                                            }
                                        />
                                        <Gauge
                                            label="의결 정족수"
                                            threshold={decisionThreshold}
                                            detail={`찬성 ${agree.toLocaleString()} / 총 ${totalVoteCount.toLocaleString()}`}
                                            stack={[
                                                { value: totalVoteCount > 0 ? agree / totalVoteCount : 0, color: "#3b82f6", label: "찬성" },
                                                { value: totalVoteCount > 0 ? disagree / totalVoteCount : 0, color: "#ef4444", label: "반대" },
                                                { value: totalVoteCount > 0 ? abstain / totalVoteCount : 0, color: "#9ca3af", label: "기권" },
                                            ]}
                                        />
                                    </div>

                                    <ul style={{ marginTop: 8 }}>
                                        <li>찬성: {agree.toLocaleString()}주</li>
                                        <li>반대: {disagree.toLocaleString()}주</li>
                                        <li>기권: {abstain.toLocaleString()}주</li>
                                        <li>총투표: {totalVoteCount.toLocaleString()}주</li>
                                    </ul>

                                    {/* 결과 모달은 사용하지 않고, 토글로 보여주는 구조 유지 */}
                                    {/* <button onClick={openResultModal}>투표 결과 보기</button> */}

                                    {!!voters?.length && (
                                        <div className="vote-history" style={{ marginTop: 8 }}>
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

                    {mode === "admin" && (
                        <>
                            <div className="agenda-detail">
                                {isWaiting && <p>해당 안건은 투표 예정 시간에 진행될 예정입니다.</p>}

                                {isVoting && (
                                    <div>
                                        <div style={{ marginTop: 8 }}>
                                            <Gauge
                                                label="의사 정족수"
                                                percent={attendanceRateNum}
                                                threshold={attendanceThreshold}
                                                detail={
                                                    tStocks > 0
                                                        ? `출석 ${aStocks.toLocaleString()} / 의결 ${tStocks.toLocaleString()}주`
                                                        : `출석률 ${(attendanceRateNum * 100).toFixed(0)}%`
                                                }
                                            />
                                            <Gauge
                                                label="의결 정족수"
                                                threshold={decisionThreshold}
                                                detail={`찬성 ${agree.toLocaleString()} / 총 ${totalVoteCount.toLocaleString()}`}
                                                stack={[
                                                    { value: totalVoteCount > 0 ? agree / totalVoteCount : 0, color: "#3b82f6", label: "찬성" },
                                                    { value: totalVoteCount > 0 ? disagree / totalVoteCount : 0, color: "#ef4444", label: "반대" },
                                                    { value: totalVoteCount > 0 ? abstain / totalVoteCount : 0, color: "#9ca3af", label: "기권" },
                                                ]}
                                            />
                                        </div>

                                        {typeof quorumStatus === "number" && (
                                            <p>정족수 현황: {Math.round(attendanceRateNum * 100)}% 충족</p>
                                        )}

                                        <button onClick={handleVote} disabled={voteDisabled}>
                                            {voteButtonLabel ?? (voted ? "투표 완료" : "투표하기")}
                                        </button>
                                        {isDelegate && (
                                            <button onClick={handleProxyVote} style={{ marginLeft: 8 }} disabled={!!controlsDisabled}>
                                                대리인 투표하기
                                            </button>
                                        )}
                                    </div>
                                )}

                                {isFinished && (
                                    <div>
                                        <h4>
                                            투표 결과
                                            {attendanceRateNum >= attendanceThreshold && totalVoteCount > 0 && agree / totalVoteCount >= decisionThreshold ? (
                                                <Badge label="가결" color="#16a34a" /> // 초록색
                                            ) : (
                                                <Badge label="부결" color="#ef4444" /> // 빨간색
                                            )}
                                        </h4>
                                        <div style={{ marginTop: 8 }}>
                                            <Gauge
                                                label="의사 정족수"
                                                percent={attendanceRateNum}
                                                threshold={attendanceThreshold}
                                                detail={
                                                    tStocks > 0
                                                        ? `출석 ${aStocks.toLocaleString()} / 의결 ${tStocks.toLocaleString()}주`
                                                        : `출석률 ${(attendanceRateNum * 100).toFixed(0)}%`
                                                }
                                            />
                                            <Gauge
                                                label="의결 정족수"
                                                threshold={decisionThreshold}
                                                detail={`찬성 ${agree.toLocaleString()} / 총 ${totalVoteCount.toLocaleString()}`}
                                                stack={[
                                                    { value: totalVoteCount > 0 ? agree / totalVoteCount : 0, color: "#3b82f6", label: "찬성" },
                                                    { value: totalVoteCount > 0 ? disagree / totalVoteCount : 0, color: "#ef4444", label: "반대" },
                                                    { value: totalVoteCount > 0 ? abstain / totalVoteCount : 0, color: "#9ca3af", label: "기권" },
                                                ]}
                                            />
                                        </div>

                                        <ul style={{ marginTop: 8 }}>
                                            <li>찬성: {agree.toLocaleString()}주</li>
                                            <li>반대: {disagree.toLocaleString()}주</li>
                                            <li>기권: {abstain.toLocaleString()}주</li>
                                            <li>총투표: {totalVoteCount.toLocaleString()}주</li>
                                        </ul>

                                        {!!voters?.length && (
                                            <div className="vote-history" style={{ marginTop: 8 }}>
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

                            <div className="admin-controls" style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                                <button onClick={onStartVote} disabled={!isWaiting || !!controlsDisabled}>투표 시작</button>
                                <button onClick={onEndVote} disabled={!isVoting || !!controlsDisabled}>투표 종료</button>
                                <span style={{ width: 1, background: "#e5e7eb", alignSelf: "stretch" }} />
                                <button onClick={openResultModal} disabled={!isFinished}>결과 보기</button>
                            </div>
                        </>
                    )}
                </>
            )}


        </div>
    );
};

export default AgendaCard;
