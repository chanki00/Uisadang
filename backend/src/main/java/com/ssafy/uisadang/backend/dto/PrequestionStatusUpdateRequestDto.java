package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.constants.PrequestionStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PrequestionStatusUpdateRequestDto {

    @Schema(description = "변경할 사전 질문 상태", example = "승인")
    private PrequestionStatus status;

    @Schema(description = "반려 시, 그 사유")
    private String rejectReason;
}
