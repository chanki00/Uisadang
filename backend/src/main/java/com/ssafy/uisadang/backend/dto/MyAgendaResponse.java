package com.ssafy.uisadang.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MyAgendaResponse {
    private String title;
    private Long approval;
    private Long opposite;
    private Long abstain;

    public MyAgendaResponse(String title, Integer approval, Integer opposite, Integer abstain) {
        this.title = title;
        this.approval = approval.longValue();
        this.opposite = opposite.longValue();
        this.abstain = abstain.longValue();
    }
}
