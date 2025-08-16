package com.ssafy.uisadang.backend.ai.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class TrackDto {
    private String sid;
    private String source; // "MICROPHONE", "SCREEN_SHARE" 등
}
