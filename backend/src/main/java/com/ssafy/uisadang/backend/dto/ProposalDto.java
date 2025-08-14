package com.ssafy.uisadang.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.uisadang.backend.constants.ProposalStatus; // ProposalStatus enum 임포트
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProposalDto {

    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long id;

    private Long meetingId;

    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long proposerId;

    private String jujuNum;
    private String proposalTitle;
    private String proposalSummary;
    private String fileName;
    private String filePath;
    private ProposalStatus status;
    private String rejectReason;
}
