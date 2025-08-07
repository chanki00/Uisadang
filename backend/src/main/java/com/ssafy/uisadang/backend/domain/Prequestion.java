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
@Table(name = "prequestion")
public class Prequestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Meeting 엔티티와 다대일(ManyToOne) 관계 설정 (수정됨)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id", nullable = false) // NOT NULL 제약 조건 추가
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Meeting meeting;

    // Member 엔티티와 다대일 관계 (제출자 정보)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submitter_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Member submitter; // 'members' 테이블과 매핑되는 Member 엔티티

    @Column(name = "juju_num", length = 255)
    private String jujuNum;

    @Column(name = "question_title", length = 255, nullable = false) // NOT NULL 제약 조건 추가
    private String questionTitle;

    @Column(name = "question_content", columnDefinition = "TEXT")
    private String questionContent;

    @Column(name = "file_name", length = 255)
    private String fileName;

    @Column(name = "file_path", length = 255) // NOT NULL 제약 조건 제거
    private String filePath;
}
