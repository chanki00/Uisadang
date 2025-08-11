package com.ssafy.uisadang.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VoteDto {

    @NotNull
    private Long meetingId;

    @NotNull
    private Long agendaId;

    @NotNull
    private Long memberId;

    @NotNull
    @Min(0)
    private Long approval;

    @NotNull
    @Min(0)
    private Long opposite;

    @NotNull
    @Min(0)
    private Long abstain;
}
