package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.constants.SplitVoteStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "split_vote")
public class SplitVote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Agenda 엔티티와 다대일 관계 설정 (수정됨)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agenda_id", nullable = false) // NOT NULL 제약 조건 추가
    @OnDelete(action = OnDeleteAction.CASCADE) // ON DELETE CASCADE 정책 추가
    private Agenda agenda;

    // Meeting 엔티티와 다대일 관계 설정 (수정됨)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id", nullable = false) // NOT NULL 제약 조건 추가
    @OnDelete(action = OnDeleteAction.CASCADE) // ON DELETE CASCADE 정책 추가
    private Meeting meeting;

    // Member 엔티티와 다대일 관계 (신청자 정보)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requester_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Member requester; // 'members' 테이블과 매핑되는 Member 엔티티

    @Column(name = "juju_num", length = 100, nullable = false)
    private String jujuNum;

    @Column(name = "stocks")
    private Long stocks;

    @Column(name = "status")
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private SplitVoteStatus status;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "requested_at")
    private LocalDateTime requestedAt;

    @Column(name = "approved_at")
    private LocalDateTime approvedAt;

    @Column(name = "file_name", length = 255)
    private String fileName;

    @Column(name = "file_path", length = 255)
    private String filePath;
}
