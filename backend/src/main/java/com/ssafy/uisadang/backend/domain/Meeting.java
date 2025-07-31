package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "meetings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Meeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "meeting_id")
    private Long meetingId;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(name = "company_name")
    private String companyName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "is_offline", nullable = false)
    private Boolean isOffline;

    private String location;

    @Column(name = "is_public", nullable = false)
    private Boolean isPublic;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MeetingStatus status;

    @Column(name = "issued_shares")
    private Long totalIssuedShares;

    @Column(name = "video_url", length = 2048)
    private String resultVideoUrl;

    @Column(name = "host_id")
    private String hostId;

    @Column(nullable = false)
    private LocalDateTime datetime;

    @OneToMany(mappedBy = "meeting")
    private List<MeetingJuju> meetingJujuList = new ArrayList<>();

}
