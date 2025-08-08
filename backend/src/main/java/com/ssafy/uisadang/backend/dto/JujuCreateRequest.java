package com.ssafy.uisadang.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class JujuCreateRequest {
    private String jujuNum;
    private String jujuName;
    private Long stocks;
    private String stockType;
}
