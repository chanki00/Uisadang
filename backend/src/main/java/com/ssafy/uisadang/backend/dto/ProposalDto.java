package com.ssafy.uisadang.backend.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProposalDto {

    private Long id;
    private Long meetingId;     // Meeting 엔티티 객체 대신 ID를 사용
    private Long proposerId;    // 제안자 ID (추가된 필드)
    private String jujuNum;
    private String proposalTitle;
    private String proposalSummary;
    private String fileName;
    private String filePath;
}
