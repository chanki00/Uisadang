package com.ssafy.uisadang.backend.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "proposal") // DB 테이블명 'proposal'과 매핑
public class Proposal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // PostgreSQL의 SERIAL 타입과 호환
    private Long id;

    // Meeting 엔티티와 다대일(ManyToOne) 관계 설정
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id")
    @OnDelete(action = OnDeleteAction.CASCADE) // 부모(Meeting)가 삭제되면 함께 삭제됨 (ON DELETE CASCADE)
    private Meeting meeting;

    @Column(name = "juju_num", length = 100)
    private String jujuNum;

    @Column(name = "proposal_title", length = 255)
    private String proposalTitle;

    @Column(name = "proposal_summary", columnDefinition = "TEXT")
    private String proposalSummary;

    @Column(name = "file_name", length = 255)
    private String fileName;

    @Column(name = "file_path", nullable = false, length = 255)
    private String filePath;
}
