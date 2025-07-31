package com.ssafy.uisadang.backend.dto;

import com.ssafy.uisadang.backend.domain.MeetingJuju;
import lombok.*;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Builder
public class MeetingJujuDto {
    private Long id;
    private Long memberId;
    private Long meetingId;
    private String jujuNum;
    private Long stocks;
    private Long voting;
    private Boolean voice;
    private String name;

    public MeetingJujuDto(MeetingJuju meetingJuju) {
        this.meetingId = meetingJuju.getId();
        this.memberId = meetingJuju.getMember().getId();
        this.meetingId = meetingJuju.getMember().getId();
        this.jujuNum = meetingJuju.getJuju_num();
        this.stocks = meetingJuju.getStocks();
        this.voting = meetingJuju.getVoting();
        this.voice = meetingJuju.getVoice();
        this.name = meetingJuju.getName();
    }
}
