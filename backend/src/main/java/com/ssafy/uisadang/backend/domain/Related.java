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
@Table(name = "related")
public class Related {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agenda_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Agenda agenda;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Meeting meeting;

    // Member 엔티티와 다대일 관계 (제출자 정보)
    @ManyToOne(fetch = FetchType.LAZY)
    // SQL의 submitter_id 컬럼과 매핑, 필드명도 submitter로 변경
    @JoinColumn(name = "submitter_id", nullable = false)
    // SQL의 ON DELETE 정책에 따라 CASCADE로 설정
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Member submitter; // 필드명 변경: declarer -> submitter

    @Column(name = "juju_num", length = 100, nullable = false)
    private String jujuNum;

    @Column(name = "reason", columnDefinition = "TEXT")
    private String reason;

    @Column(name = "file_name", length = 255)
    private String fileName;

    @Column(name = "file_path", length = 255)
    private String filePath;
}
