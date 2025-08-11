package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.domain.AgendaJuju;
import lombok.*;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Builder
public class AgendaJujuDto {

    private Long memberId;
    private Long meetingId;
    private Long agendaId;
    private String jujuNum;
    private Long stocks;
    private Long voting;
    private Boolean splitVoteYn;
    private Boolean votedYn;

    public AgendaJujuDto(AgendaJuju agendaJuju) {
        this.memberId = agendaJuju.getMember().getId();
        this.meetingId = agendaJuju.getMeeting().getId();
        this.agendaId = agendaJuju.getAgenda().getId();
        this.jujuNum = agendaJuju.getJujuNum();
        this.stocks = agendaJuju.getStocks();
        this.voting = agendaJuju.getVoting();
        this.splitVoteYn = agendaJuju.getSplitVoteYn();
        this.votedYn = agendaJuju.getVotedYn();
    }
}
