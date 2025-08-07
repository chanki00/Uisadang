package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.constants.ProxyStatus;
import com.ssafy.uisadang.backend.constants.ProxyType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Entity
@Setter
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "proxy")
public class Proxy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id")
    private Meeting meeting;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id") // 회원이 삭제돼도 기록이 남도록 nullable = true (기본값)
    private Member member;

    @Column(name = "juju_num", length = 100)
    private String jujuNum;

    @Column(length = 100)
    private String nationality;

    @Column(name = "notary_office", length = 100)
    private String notaryOffice;

    @Column(name = "delegated_stocks")
    private Long delegatedStocks;

    @Enumerated(EnumType.STRING)
    @Column(name = "proxy_type", nullable = false)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private ProxyType proxyType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private ProxyStatus status;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "submitted_at", nullable = false)
    private LocalDateTime submittedAt;

    @Column(name = "approved_at")
    private LocalDateTime approvedAt;

    @Column(name = "file_name")
    private String fileName;

    @Column(name = "file_path", length = 2048)
    private String filePath;

    @PrePersist // 엔티티가 처음 저장될 때 호출
    public void onPrePersist() {
        this.status = ProxyStatus.대기; // 상태 기본값 '대기'로 설정
        this.submittedAt = LocalDateTime.now(); // 제출일시 자동 기록
    }
}
