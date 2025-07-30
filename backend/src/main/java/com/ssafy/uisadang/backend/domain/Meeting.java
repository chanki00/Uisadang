package com.ssafy.uisadang.backend.domain;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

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
    private String companyName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private Boolean isOffline;

    private String location;

    @Column(nullable = false)
    private Boolean isPublic;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private MeetingStatus status;

    private Long totalIssuedShares;

    @Column(length = 2048)
    private String resultVideoUrl;

    private String hostId;

    @Column(nullable = false)
    private LocalDateTime datetime;

}
