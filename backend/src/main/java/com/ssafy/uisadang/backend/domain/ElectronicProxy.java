package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.constants.ApprovalStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.Type;
import org.hibernate.dialect.PostgreSQLEnumJdbcType;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "electronic_proxy")
public class ElectronicProxy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id")
    private Meeting meeting;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "delegate_id")
    private Member delegate;

    @Column(name = "juju_num", length = 100)
    private String jujuNum;

    @Column(name = "file_name", length = 255)
    private String fileName;

    @Column(name = "file_path", length = 2048)
    private String filePath;

    @Column(name = "submitted_at", nullable = false)
    private LocalDateTime submittedAt;

    @Builder.Default
    @Column(name = "status")
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private ApprovalStatus status = ApprovalStatus.대기;

    @Column(name = "approved_at")
    private LocalDateTime approvedAt;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "owned_stocks")
    private Long ownedStocks;

    @Column(name = "delegated_stocks")
    private Long delegatedStocks;

    @OneToOne(mappedBy = "electronicProxy", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private ProxyRelationship proxyRelationship;
}
