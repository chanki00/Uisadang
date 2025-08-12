package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.constants.ProposalStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.type.SqlTypes;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "proposal")
public class Proposal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Meeting meeting;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proposer_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Member proposer;

    @Column(name = "juju_num", length = 100)
    private String jujuNum;

    @Column(name = "proposal_title", nullable = false)
    private String proposalTitle;

    @Column(name = "proposal_summary", columnDefinition = "TEXT")
    private String proposalSummary;

    @Column(name = "file_name")
    private String fileName;

    @Column(name = "file_path")
    private String filePath;


    @Enumerated(EnumType.STRING) // Enum의 이름을 DB에 문자열로 저장
    @Column(name = "status", nullable = false)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Builder.Default
    private ProposalStatus status = ProposalStatus.대기; // JPA 엔티티 생성 시 기본값 설정

    @Column(name = "reject_reason", columnDefinition = "TEXT")
    private String rejectReason;
}

