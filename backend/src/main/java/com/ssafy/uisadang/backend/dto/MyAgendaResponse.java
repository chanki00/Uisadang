package com.ssafy.uisadang.backend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MyAgendaResponse {
    private String title;
    private Long approval;
    private Long opposite;
    private Long abstain;
}
