package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.constants.MeetingStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MeetingDto {
    private Long meetingId;
    private String title;
    private String companyName;
    private String description;
    private Boolean isOffline;
    private String location;
    private Boolean isPublic;
    private MeetingStatus status;     // Enum 타입으로 정의
    private Long totalIssuedShares;
    private String resultVideoUrl;
    private String hostId;
    private LocalDateTime datetime;
}
