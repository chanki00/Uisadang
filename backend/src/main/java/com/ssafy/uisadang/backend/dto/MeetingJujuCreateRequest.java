package com.ssafy.uisadang.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MeetingJujuCreateRequest {
    @JsonProperty("meeting_id")
    private Long meetingId;
    @JsonProperty("member_id")
    private Long memberId;
    @JsonProperty("juju_num")
    private String jujuNum;
}
