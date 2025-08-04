package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.constants.ApprovalStatus;
import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ElectronicProxyDto {
    private Long id;
    private Long meetingId; // Meeting 엔티티 대신 ID만 전달
    private Long delegateId; // Member 엔티티 대신 ID만 전달
    private String jujuNum; // 테이블의 juju_num 컬럼
    private String fileName;
    private String filePath;
    private LocalDateTime submittedAt;
    private ApprovalStatus status; // Java Enum 타입을 직접 사용
    private LocalDateTime approvedAt;
    private String rejectionReason;
    private Long ownedStocks;
    private Long delegatedStocks;
}
