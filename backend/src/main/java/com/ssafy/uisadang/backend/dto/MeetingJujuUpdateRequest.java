package com.ssafy.uisadang.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class MeetingJujuUpdateRequest {
    private Long meetingId;
    private Long memberId;
    private String jujuNum;
    private Boolean voice;
}
