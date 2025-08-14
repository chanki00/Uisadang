package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.constants.PrequestionStatus; // 위에서 생성한 Enum 임포트
import jakarta.persistence.*;
import lombok.*;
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
@Table(name = "prequestion")
public class Prequestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Meeting 엔티티와 다대일 관계 (ON DELETE CASCADE)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Meeting meeting;

    // Member 엔티티와 다대일 관계 (ON DELETE SET NULL)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submitter_id", nullable = false)
    @OnDelete(action = OnDeleteAction.SET_NULL)
    private Member submitter;

    @Column(name = "juju_num", length = 255)
    private String jujuNum;

    @Column(name = "question_title", nullable = false)
    private String questionTitle;

    @Column(name = "question_content", columnDefinition = "TEXT")
    private String questionContent;

    @Column(name = "file_name")
    private String fileName;

    @Column(name = "file_path")
    private String filePath;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Builder.Default // Builder 사용 시 기본값을 '대기'로 설정하여 not-null 에러 방지
    private PrequestionStatus status = PrequestionStatus.대기;

    @Column(name = "reject_reason", columnDefinition = "TEXT")
    private String rejectReason;
}
