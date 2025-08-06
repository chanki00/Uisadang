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
@Table(name = "declaration_of_interest") // DB 테이블명과 매핑
public class DeclarationOfInterest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // PostgreSQL의 SERIAL 타입과 호환
    private Long id;

    // Agenda 엔티티와 다대일 관계 설정
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agenda_id")
    @OnDelete(action = OnDeleteAction.CASCADE) // 부모(Agenda)가 삭제되면 함께 삭제됨
    private Agenda agenda;

    // Meeting 엔티티와 다대일 관계 설정
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id")
    @OnDelete(action = OnDeleteAction.CASCADE) // 부모(Meeting)가 삭제되면 함께 삭제됨
    private Meeting meeting;

    @Column(name = "juju_num", length = 100, nullable = false)
    private String jujuNum;

    @Column(name = "reason", columnDefinition = "TEXT")
    private String reason;

    @Column(name = "file_name", length = 255)
    private String fileName;
}
