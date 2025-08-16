package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.domain.Meeting;
import com.ssafy.uisadang.backend.domain.MeetingJuju;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MeetingResponse {
    private Long meetingId;
    private String title;
    private String companyName;
    private String videoUrl;
    private LocalDateTime dateTime;

    public MeetingResponse(Meeting meeting) {
        this.meetingId = meeting.getId();
        this.title = meeting.getTitle();
        this.companyName = meeting.getCompanyName();
        this.videoUrl = meeting.getVideoUrl();
        this.dateTime = meeting.getDatetime();
    }
}
