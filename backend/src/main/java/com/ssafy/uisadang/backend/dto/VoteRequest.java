package com.ssafy.uisadang.backend.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.Map;

@Getter
@Setter
public class VoteRequest {
    Long meetingId;
    Long agendaId;
    Long memberId;
    Map<String, Long> votes;
}
