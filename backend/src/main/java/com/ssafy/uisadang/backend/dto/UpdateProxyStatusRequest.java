package com.ssafy.uisadang.backend.dto;

import lombok.Getter;
import lombok.Setter;

// 상태 변경 요청을 위한 내부 DTO
@Getter
@Setter
public class UpdateProxyStatusRequest {
    private String status;
    private String rejectionReason;
}