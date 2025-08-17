package com.ssafy.uisadang.backend.ai.dto;


import lombok.*;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ParticipantCountDto {
    private int totalParticipantCount; // 유니크한 전체 참여자 수
    private int authenticatedParticipantCount; // 인증된 참여자 수
    private int unauthenticatedParticipantCount; // 인증되지 않은 참여자 수
}
