package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.constants.ApprovalStatus;
import com.ssafy.uisadang.backend.constants.MeetingStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "meetings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Meeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(name = "company_name", length = 255)
    private String companyName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "is_offline", nullable = false)
    private Boolean isOffline;

    @Column(length = 255)
    private String location;

    @Column(name = "is_public", nullable = false)
    private Boolean isPublic;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private MeetingStatus status;

    @Column(name = "total_stocks")  // DB 컬럼명과 일치, 변수명은 totalStocks로 간결하게
    private Long totalStocks;

    @Column(name = "video_url", length = 2048)
    private String videoUrl;  // 컬럼명과 변수명 쉽게 매핑

    @Column(name = "host_id", length = 50)
    private String hostId;

    @Column(nullable = false)
    private LocalDateTime datetime;

    @OneToMany(mappedBy = "meeting")
    private List<MeetingJuju> meetingJujuList = new ArrayList<>();
}
