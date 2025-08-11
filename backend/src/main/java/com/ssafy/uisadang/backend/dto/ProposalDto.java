package com.ssafy.uisadang.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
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
    private Long proposerId;    // 제안자 ID (추가된 필드)

    private String jujuNum;
    private String proposalTitle;
    private String proposalSummary;
    private String fileName;
    private String filePath;
}
