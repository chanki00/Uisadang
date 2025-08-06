package com.ssafy.uisadang.backend.domain; // 실제 프로젝트 패키지 구조에 맞게 수정하세요.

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
@Table(name = "prequestion") // DB 테이블명 'prequestion'과 매핑
public class Prequestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // PostgreSQL의 SERIAL 타입과 호환
    private Long id;

    // Meeting 엔티티와 다대일(ManyToOne) 관계 설정
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id")
    @OnDelete(action = OnDeleteAction.CASCADE) // 부모(Meeting)가 삭제되면 함께 삭제됨
    private Meeting meeting;

    @Column(name = "juju_num", length = 255)
    private String jujuNum;

    @Column(name = "question_title", length = 255)
    private String questionTitle;

    @Column(name = "question_content", columnDefinition = "TEXT")
    private String questionContent;

    @Column(name = "file_name", length = 255)
    private String fileName;

    @Column(name = "file_path", nullable = false, length = 255)
    private String filePath;
}
