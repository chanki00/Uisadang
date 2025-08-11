package com.ssafy.uisadang.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.uisadang.backend.constants.ProxyStatus;
import com.ssafy.uisadang.backend.constants.ProxyType;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProxyDto {
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long proxyId;

    private Long meetingId;
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private Long memberId;

    private String jujuNum;
    private String nationality;
    private String notaryOffice;
    private Long delegatedStocks;
    private ProxyType proxyType;
    private ProxyStatus status;
    private String rejectionReason;
    private LocalDateTime submittedAt;
    private LocalDateTime approvedAt;
    private String fileName;
    private String filePath;
}
