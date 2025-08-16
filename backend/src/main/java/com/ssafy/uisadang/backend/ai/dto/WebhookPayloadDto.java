package com.ssafy.uisadang.backend.ai.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class WebhookPayloadDto {

    // [핵심] "webhook"이라는 이름의 중첩 객체를 받기 위한 필드
    private LivekitEventDto webhook;

    @JsonProperty("event_id")
    private String eventId;
}
