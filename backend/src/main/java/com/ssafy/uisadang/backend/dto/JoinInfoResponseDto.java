package com.ssafy.uisadang.backend.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class JoinInfoResponseDto {

    private Long roomId; // [수정] meetingId -> roomId
    private String roomName;
    private Long userId;
    private String displayName;
    private String userType;
    private String livekitToken;
    private String participantIdentity;

}
