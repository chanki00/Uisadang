package com.ssafy.uisadang.backend.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Table(name = "juju_list_file")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JujuListFile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Meeting 엔티티와 다대일 관계 설정 (수정됨)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id", nullable = false) // NOT NULL 제약 조건 추가
    @OnDelete(action = OnDeleteAction.CASCADE) // ON DELETE CASCADE 정책 추가
    private Meeting meeting;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submitter_id") // DB 컬럼명과 매핑 (아래 참고사항 확인)
    @OnDelete(action = OnDeleteAction.SET_NULL) // ON DELETE SET NULL 정책 추가
    private Member submitter; // 제출자를 나타내는 Member 엔티티 객체

    @Column(name = "file_name", nullable = false, length = 255) // NOT NULL 제약 조건 추가
    private String fileName;

    @Column(name = "file_path", nullable = false, length = 2048) // NOT NULL 제약 조건 추가
    private String filePath;
}
