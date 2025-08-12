package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.constants.SpeakingStatus;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor // JSON 역직렬화를 위해 기본 생성자 필요
public class UpdateStatusRequestDto {
    private SpeakingStatus status;
}
