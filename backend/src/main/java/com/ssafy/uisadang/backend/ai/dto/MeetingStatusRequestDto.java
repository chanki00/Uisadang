package com.ssafy.uisadang.backend.ai.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor // JSON 역직렬화를 위해 기본 생성자 필요
public class MeetingStatusRequestDto {
    private String roomName;
}
