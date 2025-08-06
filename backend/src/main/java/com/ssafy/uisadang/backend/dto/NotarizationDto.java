package com.ssafy.uisadang.backend.dto; // 패키지 경로는 프로젝트에 맞게 조정

import com.ssafy.uisadang.backend.constants.NotarizationStatus;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotarizationDto {

    private Long id;
    private Long meetingId;         // Meeting 엔티티 대신 ID만 전달
    private Long memberId;          // Member 엔티티 대신 ID만 전달
    private String delegatorName;
    private String shareholderNumber; // 테이블의 juju_num 컬럼
    private String nationality;
    private String notaryOffice;
    private Long delegatedSharesCount;
    private String fileName;
    private String filePath;
    private String downloadUrl;     // 파일 다운로드 경로 (서비스에서 생성)

    @Builder.Default
    private NotarizationStatus status = NotarizationStatus.제출; // 기본값 설정

    private LocalDateTime approvedAt;
    private String rejectionReason;

    // 만약 엔티티에 생성/수정 시간이 있다면 여기에 추가
    // private LocalDateTime createdAt;
    // private LocalDateTime updatedAt;
}

