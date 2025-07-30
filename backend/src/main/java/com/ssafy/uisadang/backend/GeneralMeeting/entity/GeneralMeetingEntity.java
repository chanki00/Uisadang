package com.ssafy.uisadang.backend.GeneralMeeting.entity;

import com.ssafy.uisadang.backend.GeneralMeeting.config.GeneralMeetingConfig;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "general_meeting")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GeneralMeetingEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "general_meeting_id")
    private Long generalMeetingId;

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
    private GeneralMeetingConfig.Status status;

    private Long totalIssuedShares;

    @Column(length = 2048)
    private String resultVideoUrl;

    private String hostId;

    @Column(nullable = false)
    private LocalDateTime datetime;

}
