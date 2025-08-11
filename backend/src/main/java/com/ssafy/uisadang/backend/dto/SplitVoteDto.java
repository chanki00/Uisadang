package com.ssafy.uisadang.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SplitVoteDto {
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long id;

    private Long agendaId;        // 엔티티의 Agenda 객체 대신 ID를 사용
    private Long meetingId;       // 엔티티의 Meeting 객체 대신 ID를 사용

    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long requesterId;
    private String jujuNum;
    private LocalDateTime requestedAt;
    private Long stocks;

    @Builder.Default
    private SplitVoteStatus status = SplitVoteStatus.대기;

    private String rejectionReason;
    private LocalDateTime approvedAt;
    private String fileName;
    private String filePath;
}
