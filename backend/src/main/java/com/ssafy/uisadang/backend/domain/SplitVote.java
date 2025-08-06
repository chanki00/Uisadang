package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "split_vote") // DB 테이블명과 매핑
public class SplitVote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // PostgreSQL의 SERIAL 타입과 호환
    private Long id;

    // Agenda 엔티티와 다대일 관계 설정 (지연 로딩은 성능상 이점)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agenda_id") // DB의 외래 키 컬럼명
    private Agenda agenda;

    // Meeting 엔티티와 다대일 관계 설정
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id")
    private Meeting meeting;

    @Column(name = "juju_num", length = 100, nullable = false)
    private String jujuNum;

    @Column(name = "requested_at")
    private LocalDateTime requestedAt;

    @Column(name = "stocks")
    private Long stocks;

    @Builder.Default // Lombok 빌더 사용 시 기본값을 '대기'로 설정
    @Column(name = "status")
    @JdbcTypeCode(SqlTypes.NAMED_ENUM) // PostgreSQL 네이티브 ENUM 타입 처리
    private SplitVoteStatus status = SplitVoteStatus.대기;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "approved_at")
    private LocalDateTime approvedAt;

    @Column(name = "file_name", length = 255)
    private String fileName;

    @Column(name = "file_path", length = 255)
    private String filePath;
}
