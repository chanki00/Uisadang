package com.ssafy.uisadang.backend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MeetingQuorumRequest {
    private Long meetingId;
    private String jujuNum;
    private Long quorum;
}