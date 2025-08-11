package com.ssafy.uisadang.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AgendaJujuCreateRequest {
    private Long meetingId;
    private Long memberId;
    private String jujuNum;
}
