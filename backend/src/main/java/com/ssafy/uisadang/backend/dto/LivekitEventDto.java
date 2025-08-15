package com.ssafy.uisadang.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor // Jackson이 JSON을 객체로 변환할 때 필요합니다.
public class LivekitEventDto {
    private String event;
    private RoomDto room;
    private ParticipantDto participant;
    private TrackDto track;
    private String id;
    @JsonProperty("createdAt")
    private long createdAt;
}
