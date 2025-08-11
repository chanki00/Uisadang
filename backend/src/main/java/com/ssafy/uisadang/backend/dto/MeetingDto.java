package com.ssafy.uisadang.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.uisadang.backend.constants.MeetingStatus;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MeetingDto {
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long id;          // id (PK)
    private String title;            // title
    private String companyName;      // company_name
    private String description;      // description
    private Boolean isOffline;       // is_offline
    private String location;         // location
    private Boolean isPublic;        // is_public
    private MeetingStatus status;    // status enum ('예정', '진행중', '완료')
    private Long totalStocks;        // total_stocks 컬럼명과 매핑
    private String videoUrl;         // video_url 컬럼명과 매핑
    private Long hostId;           // host_id
    private LocalDateTime datetime;  // datetime
}
