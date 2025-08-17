import React, {useEffect} from "react";
import AgendaCard from "./AgendaCard";
import { useQuorumSSEByAgenda } from "../../../hooks/useQuorumSSE";

const ALOG = (...a: any[]) => console.log("[QUORUM:AGENDA]", ...a);

type VoteType = "보통결의" | "특별결의";
type VoteStatus = "대기중" | "진행중" | "완료";

type AgendaUI = {
    id: number;
    title: string;
    description: string;
    voteType: VoteType;
    status: VoteStatus;
};

type Props = {
    ag: AgendaUI;
    roomId: number;
    totalStocks: number;

    // AgendaCard로 그대로 전달할 수 있는 선택 props
    isActive?: boolean;
    voteSummary?: { 찬성: number; 반대: number; 기권: number };
    voters?: { name: string; vote: string; shares: number }[];
    handleVote?: () => void;
    openResultModal?: () => void;
    activeVotingAgendaId?: number | null;
    isDelegate?: boolean;
    handleProxyVote?: () => void;
    mode?: "admin" | "user";
    onStartVote?: () => void;
    onEndVote?: () => void;
    controlsDisabled?: boolean;
    voted?: boolean;
    voteButtonLabel?: string;
    result?: { agree?: number; disagree?: number; abstain?: number };
    voteTotal?: number;
};

const AgendaWithQuorum: React.FC<Props> = ({
                                               ag,
                                               roomId,
                                               totalStocks,
                                               isActive,
                                               voteSummary,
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
                                           }) => {
    const { state } = useQuorumSSEByAgenda(ag.id);
    const attend = state.current ?? 0;
    const ratio = totalStocks > 0 ? Math.round((attend / totalStocks) * 100) : 0;

    useEffect(() => {
        ALOG("mount", { agendaId: ag.id, totalStocks });
    }, [ag.id, totalStocks]);
    useEffect(() => {
        ALOG("state change", { agendaId: ag.id, current: state.current, ratio });
    }, [ag.id, state.current, ratio]);

    return (
        <AgendaCard
            id={ag.id}
            roomid={roomId}
            title={ag.title}
            description={ag.description}
            status={ag.status}
            voteType={ag.voteType}
            isActive={isActive}
            voteSummary={voteSummary}
            voters={voters}
            handleVote={handleVote}
            openResultModal={openResultModal}
            activeVotingAgendaId={activeVotingAgendaId}
            isDelegate={isDelegate}
            handleProxyVote={handleProxyVote}
            mode={mode}
            onStartVote={onStartVote}
            onEndVote={onEndVote}
            controlsDisabled={controlsDisabled}
            voted={voted}
            voteButtonLabel={voteButtonLabel}
            result={result}
            voteTotal={voteTotal}
            /** ⬇️ 정족수(안건 단위) 주입 */
            attendStocks={attend}
            totalStocks={totalStocks}
            quorumStatus={ratio}
        />
    );
};

export default AgendaWithQuorum;
