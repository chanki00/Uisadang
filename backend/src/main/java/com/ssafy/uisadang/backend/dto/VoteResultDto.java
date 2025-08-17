package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.domain.VoteResult;
import jakarta.persistence.Column;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VoteResultDto {
    private Long agendaId;
    private Long approval;
    private Long opposite;
    private Long abstain;
    private Long quorum;
    private Long attendStocks;
    private Long voteStocks;

    public VoteResultDto (VoteResult voteResult) {
        this.agendaId = voteResult.getAgendaId();
        this.approval = voteResult.getApproval();
        this.opposite = voteResult.getOpposite();
        this.abstain = voteResult.getAbstain();
        this.quorum = voteResult.getQuorum();
        this.attendStocks = voteResult.getAttendStocks();
        this.voteStocks = voteResult.getVoteStocks();
    }
}
