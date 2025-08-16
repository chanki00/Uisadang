package com.ssafy.uisadang.backend.ai.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class LivekitEventDto {
    private String event;
    private RoomDto room;
    private ParticipantDto participant;
    private TrackDto track;

    @JsonProperty("event_id")
    private String id;

    // [수정] long 타입이 아닌, EventTimestamp 객체로 받아야 함
    @JsonProperty("created_at")
    private EventTimestampDto createdAt;
}
