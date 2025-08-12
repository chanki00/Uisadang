package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.constants.ProposalStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProposalStatusUpdateRequestDto {

    @Schema(description = "변경할 제안 상태", example = "승인")
    private ProposalStatus status;

    @Schema(description = "반려 시, 그 사유")
    private String rejectReason;
}
