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
    private Long meetingId;          // id (PK)
    private String title;            // title
    private String companyName;      // company_name
    private String description;      // description
    private Boolean isOffline;       // is_offline
    private String location;         // location
    private Boolean isPublic;        // is_public
    private MeetingStatus status;    // status enum ('예정', '진행중', '완료')
    private Long totalStocks;        // total_stocks 컬럼명과 매핑
    private String videoUrl;         // video_url 컬럼명과 매핑
    private String hostId;           // host_id
    private LocalDateTime datetime;  // datetime
}
