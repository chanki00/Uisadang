package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SplitVoteDto {

    private Long id;
    private Long agendaId;        // 엔티티의 Agenda 객체 대신 ID를 사용
    private Long meetingId;       // 엔티티의 Meeting 객체 대신 ID를 사용
    private String jujuNum;
    private LocalDateTime requestedAt;
    private Long stocks;

    @Builder.Default // Lombok 빌더 사용 시 기본값을 '대기'로 설정
    private SplitVoteStatus status = SplitVoteStatus.대기;

    private String rejectionReason;
    private LocalDateTime approvedAt;
    private String fileName;
    private String filePath;
}
