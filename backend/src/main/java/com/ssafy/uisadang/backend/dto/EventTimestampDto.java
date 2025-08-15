package com.ssafy.uisadang.backend.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class EventTimestampDto {
    private long seconds;
    private int nanos;
}
