package com.ssafy.uisadang.backend.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "juju_list_file")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JujuListFile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // SERIAL과 매핑
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)  // meetings 테이블과 ManyToOne 관계
    @JoinColumn(name = "meeting_id", foreignKey = @ForeignKey(name = "fk_meeting"))
    private Meeting meeting;

    @Column(name = "registrant_id", length = 36)
    private String registrantId;

    @Column(name = "file_name", length = 255)
    private String fileName;

    @Column(name = "file_path", length = 2048)
    private String filePath;
}
