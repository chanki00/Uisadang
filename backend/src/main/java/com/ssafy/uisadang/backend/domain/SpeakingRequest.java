package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.constants.SpeakingStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Table(name = "speaking_requests")
@Getter
@Entity
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SpeakingRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id", nullable = false)
    private Meeting meeting;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @Column(nullable = false, length = 10)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private SpeakingStatus status = SpeakingStatus.대기;

    @CreationTimestamp
    @Column(name = "requested_at", nullable = false, updatable = false)
    private LocalDateTime requestedAt;

    @Column(name = "approved_at")
    private LocalDateTime approvedAt;

    @Column(name = "finished_at")
    private LocalDateTime finishedAt;

    public SpeakingRequest(Meeting meeting, Member member) {
        this.meeting = meeting;
        this.member = member;
    }

    public void approve() {
        this.status = SpeakingStatus.승인;
        this.approvedAt = LocalDateTime.now();
    }

    public void reject() {
        this.status = SpeakingStatus.거부;
    }

    public void finish() {
        this.status = SpeakingStatus.종료;
        this.finishedAt = LocalDateTime.now();
    }
}
