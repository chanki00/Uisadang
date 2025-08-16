package com.ssafy.uisadang.backend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AgendaQuorumRequest {
    private Long meetingId;
    private Long agendaId;
    private String jujuNum;
    private Long quorum;
}