package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.Member;
import jakarta.persistence.*; // Spring Boot 3+ (Jakarta EE 9+)
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

@Entity
@Table(name = "additional_documents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdditionalDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // PostgreSQL SERIAL 타입에 매핑
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY) // 지연 로딩
    @JoinColumn(name = "meeting_id", referencedColumnName = "id", nullable = false) // NOT NULL이므로 nullable = false 추가
    private Meeting meeting; // Meeting 엔티티와의 연관 관계

    @ManyToOne(fetch = FetchType.LAZY) // 지연 로딩
    @JoinColumn(name = "member_id", referencedColumnName = "id", nullable = false) // member_id는 NOT NULL이므로 nullable = false
    private Member member; // Member 엔티티와의 연관 관계

    @Column(name = "file_name", length = 255)
    private String fileName;

    @Column(name = "file_path", length = 2048)
    private String filePath;

    @Column(name = "created_at", updatable = false) // 생성 시간은 한 번 저장되면 업데이트되지 않도록 설정
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
